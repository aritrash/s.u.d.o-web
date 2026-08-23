use crate::{player::Player, protocol::{ClientMessage, ServerMessage}};
use axum::{extract::{ws::{Message, WebSocket, WebSocketUpgrade}, State}, response::Response};
use futures_util::{SinkExt, StreamExt};
use rand::{rng, Rng};
use std::collections::HashMap;
use tokio::sync::{mpsc, Mutex};
use uuid::Uuid;

use crate::AppState;

const ROOM_ALPHABET: &[u8] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_CODE_LENGTH: usize = 6;
const MAX_PLAYERS: usize = 6;

pub struct Room {
    pub code: String,
    pub players: HashMap<Uuid, Player>,
    pub connections: HashMap<Uuid, mpsc::UnboundedSender<ServerMessage>>,
}

impl Room {
    pub fn new(code: String) -> Self {
        Self {
            code,
            players: HashMap::new(),
            connections: HashMap::new(),
        }
    }

    fn snapshot(&self) -> ServerMessage {
        ServerMessage::Snapshot {
            players: self.players.values().cloned().collect(),
        }
    }

    fn broadcast(&self, message: ServerMessage) {
        for connection in self.connections.values() {
            let _ = connection.send(message.clone());
        }
    }
}

fn generate_room_code(rooms: &HashMap<String, Room>) -> String {
    let mut random = rng();

    loop {
        let code: String = (0..ROOM_CODE_LENGTH)
            .map(|_| ROOM_ALPHABET[random.random_range(0..ROOM_ALPHABET.len())] as char)
            .collect();

        if !rooms.contains_key(&code) {
            return code;
        }
    }
}

pub async fn websocket(ws: WebSocketUpgrade, State(state): State<AppState>) -> Response {
    ws.on_upgrade(move |socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, state: AppState) {
    let (mut websocket_sender, mut receiver) = socket.split();

    let (outbound_tx, mut outbound_rx) = mpsc::unbounded_channel::<ServerMessage>();

    tokio::spawn(async move {
        while let Some(message) = outbound_rx.recv().await {
            let Ok(text) = serde_json::to_string(&message) else {
                continue;
            };

            if websocket_sender.send(Message::Text(text.into())).await.is_err() {
                break;
            }
        }
    });

    let player = Player::new();
    let id = player.id;
    let mut room_code: Option<String> = None;

    send_message(
        &outbound_tx,
        ServerMessage::Welcome { player_id: id },
    );

    while let Some(Ok(message)) = receiver.next().await {
        let Message::Text(text) = message else {
            continue;
        };

        let Ok(command) = serde_json::from_str::<ClientMessage>(&text) else {
            send_message(
                &outbound_tx,
                ServerMessage::Error {
                    message: "Invalid command.".into(),
                },
            );
            continue;
        };

        match command {
            ClientMessage::CreateRoom => {
                if room_code.is_some() {
                    send_message(
                        &outbound_tx,
                        ServerMessage::Error {
                            message: "You are already in a room.".into(),
                        },
                    );
                    continue;
                }

                let mut rooms = state.rooms.lock().await;
                let code = generate_room_code(&rooms);
                let mut room = Room::new(code.clone());

                room.players.insert(id, player.clone());
                room.connections.insert(id, outbound_tx.clone());

                rooms.insert(code.clone(), room);
                room_code = Some(code.clone());

                let snapshot = rooms.get(&code).unwrap().snapshot();

                drop(rooms);

                send_message(
                    &outbound_tx,
                    ServerMessage::RoomCreated { code: code.clone() },
                );

                send_message(
                    &outbound_tx,
                    ServerMessage::RoomJoined { code: code.clone() },
                );

                send_message(&outbound_tx, snapshot);
            }

            ClientMessage::JoinRoom { code } => {
                if room_code.is_some() {
                    send_message(
                        &outbound_tx,
                        ServerMessage::Error {
                            message: "You are already in a room.".into(),
                        },
                    );
                    continue;
                }

                let code = code.trim().to_uppercase();
                let mut rooms = state.rooms.lock().await;

                let Some(room) = rooms.get_mut(&code) else {
                    drop(rooms);

                    send_message(
                        &outbound_tx,
                        ServerMessage::Error {
                            message: "Room not found.".into(),
                        },
                    );

                    continue;
                };

                if room.players.len() >= MAX_PLAYERS {
                    drop(rooms);

                    send_message(
                        &outbound_tx,
                        ServerMessage::Error {
                            message: "Room is full.".into(),
                        },
                    );

                    continue;
                }

                room.players.insert(id, player.clone());
                room.connections.insert(id, outbound_tx.clone());

                room_code = Some(code.clone());

                let snapshot = room.snapshot();

                room.broadcast(snapshot.clone());

                drop(rooms);

                send_message(
                    &outbound_tx,
                    ServerMessage::RoomJoined { code },
                );
            }

            ClientMessage::Move { dx, dy } => {
                let Some(code) = room_code.as_ref() else {
                    send_message(
                        &outbound_tx,
                        ServerMessage::Error {
                            message: "Join a room first.".into(),
                        },
                    );

                    continue;
                };

                let mut rooms = state.rooms.lock().await;

                let Some(room) = rooms.get_mut(code) else {
                    drop(rooms);

                    send_message(
                        &outbound_tx,
                        ServerMessage::Error {
                            message: "Room no longer exists.".into(),
                        },
                    );

                    room_code = None;
                    continue;
                };

                if let Some(player) = room.players.get_mut(&id) {
                    let length = (dx * dx + dy * dy).sqrt();

                    if length > 0.0 {
                        let speed = 4.0;

                        player.x = (player.x + dx / length * speed).clamp(32.0, 768.0);
                        player.y = (player.y + dy / length * speed).clamp(32.0, 568.0);
                    }

                    let snapshot = room.snapshot();

                    room.broadcast(snapshot);
                }
            }
        }
    }

    if let Some(code) = room_code {
        let mut rooms = state.rooms.lock().await;

        if let Some(room) = rooms.get_mut(&code) {
            room.players.remove(&id);
            room.connections.remove(&id);

            let player_left = ServerMessage::PlayerLeft { player_id: id };

            room.broadcast(player_left);
            room.broadcast(room.snapshot());

            if room.players.is_empty() {
                rooms.remove(&code);
            }
        }
    }
}

fn send_message(sender: &mpsc::UnboundedSender<ServerMessage>, message: ServerMessage) {
    let _ = sender.send(message);
}
