# S.U.D.O. Web — M0

Browser-native multiplayer foundation for S.U.D.O.

## Stack

- Rust + Tokio + Axum WebSocket server
- TypeScript + Vite browser client
- Canvas renderer
- In-memory authoritative room state

## Run

Terminal 1:

```bash
cd server
cargo run
```

Terminal 2:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL in two browser tabs. Both tabs connect to the same in-memory room and can see/move the connected players.

## M0 boundary

Implemented:

- WebSocket connection
- player IDs
- shared room
- authoritative player positions
- WASD/arrow movement
- snapshots
- multiple browser clients

Not implemented yet:

- game phases
- roles
- map collision
- packets
- Rootkit
- Infection
- meetings
- persistence
