use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Deserialize)]
#[serde(tag = "type")]
pub enum ClientMessage {
    #[serde(rename = "create_room")]
    CreateRoom,
    #[serde(rename = "join_room")]
    JoinRoom { code: String },
    #[serde(rename = "move")]
    Move { dx: f32, dy: f32 },
}

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type")]
pub enum ServerMessage {
    #[serde(rename = "room_created")]
    RoomCreated { code: String },
    #[serde(rename = "room_joined")]
    RoomJoined { code: String },
    #[serde(rename = "welcome")]
    Welcome { player_id: Uuid },
    #[serde(rename = "snapshot")]
    Snapshot { players: Vec<crate::player::Player> },
    #[serde(rename = "player_left")]
    PlayerLeft { player_id: Uuid },
    #[serde(rename = "error")]
    Error { message: String },
}
