# S.U.D.O.

**S.U.D.O. — System User Deception Override**

A browser-based multiplayer social deduction game developed by **Asta Epsilon Studios**.

S.U.D.O. is designed as a lightweight web game where players join temporary rooms, interact in a shared environment, and eventually attempt to identify and survive a series of anomalies and deceptive events.

The project is currently under active development.

---

## Development Status

S.U.D.O. is currently in its early multiplayer infrastructure stage.

### Implemented

*   Splash-screen sequence
*   Asta Epsilon Studios splash
*   Epilepsy warning
*   S.U.D.O. title splash
*   Audio playback permission notice
*   Cinematic WebM main-menu background
*   Responsive HTML/CSS main menu
*   Michroma title typography
*   Chakra Petch interface typography
*   Create Room interface
*   Join Room interface
*   Room-code copying
*   Room navigation
*   Rust/Axum WebSocket server
*   Six-character room codes
*   Multiple simultaneous rooms
*   Six-player room capacity
*   Player state synchronization
*   Player disconnect handling
*   Cloudflare Tunnel support for development

### Currently Being Developed

*   Real room creation from the frontend
*   Real room joining from the frontend
*   Multiplayer lobby
*   Player list
*   Game start flow
*   Mobile controls
*   Game-world implementation
*   S.U.D.O. anomaly mechanics
*   Social deduction systems

---

## Architecture

S.U.D.O. uses a browser-based frontend with a Rust multiplayer backend.

```text
                    S.U.D.O.
                       │
          ┌────────────┴────────────┐
          │                         │
      Frontend                  Backend
          │                         │
     TypeScript                 Rust / Axum
          │                         │
        Vite                    WebSocket
          │                         │
          └───────────┬─────────────┘
                      │
                   /ws
                      │
               Room Management
                      │
               Player State
```

### Client

The client is written in TypeScript and served during development using Vite.

```text
client/
├── src/
│   ├── main.ts
│   ├── app.ts
│   ├── style.css
│   ├── audio/
│   └── ui/
│
├── public/
│   └── assets/
│
└── package.json
```

The client currently contains the application state machine, splash sequence, audio management, menu, and lobby UI.

### Server

The multiplayer backend is written in Rust using Axum and Tokio.

```text
server/
├── src/
│   ├── main.rs
│   ├── room.rs
│   ├── protocol.rs
│   └── player.rs
│
└── Cargo.toml
```

The server maintains rooms in memory and communicates with connected clients through WebSockets.

### Room System

Rooms use six-character alphanumeric access codes. The room-code alphabet intentionally excludes ambiguous characters. 

Example: `X7K4QP`

A room can currently contain up to six players. The server maintains the following conceptual structure:

```text
Server
│
├── Room X7K4QP
│   ├── Player 1
│   ├── Player 2
│   └── Player 3
│
├── Room A9M2TR
│   ├── Player 1
│   └── Player 2
│
└── Room Q4B8ZW
    └── Player 1
```

Rooms exist in memory and are removed when their last player disconnects.

---

## Technology Stack

### Frontend
*   TypeScript
*   Vite
*   HTML5
*   CSS3
*   WebM video
*   OGG audio
*   WebSocket

### Backend
*   Rust
*   Axum
*   Tokio
*   Serde / Serde JSON
*   UUID
*   Rand

---

## Development Networking

### Cloudflare Tunnel

A Cloudflare Quick Tunnel can temporarily expose the locally running game server to the Internet without requiring port forwarding or a VPS.

### Running Locally

**Requirements**
*   Node.js
*   npm
*   Rust
*   Cargo

**Start the backend**
```bash
cd server
cargo run
```
The server listens on: `http://127.0.0.1:3000`
The WebSocket endpoint is: `ws://127.0.0.1:3000/ws`

**Start the frontend**
In another terminal:
```bash
cd client
npm install
npm run dev
```
Vite will provide a local development address, normally: `http://localhost:5173`
Open that address in a browser.

### Internet Testing

For temporary multiplayer testing outside the local network, Cloudflare Quick Tunnel can be used. With the frontend or appropriate development endpoint running:

```bash
cloudflared tunnel --url http://localhost:5173
```

Cloudflare will provide a temporary `https://<random-name>.trycloudflare.com` address. 
*Note: The tunnel process must remain running while the game is being tested. Quick Tunnels are intended for development and testing rather than permanent production hosting.*

---

## Project Structure

```text
sudo_game/
│
├── client/
│   ├── public/
│   │   └── assets/
│   ├── src/
│   │   ├── audio/
│   │   ├── ui/
│   │   ├── app.ts
│   │   ├── main.ts
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   └── tsconfig.json
│
├── server/
│   ├── src/
│   │   ├── main.rs
│   │   ├── player.rs
│   │   ├── protocol.rs
│   │   └── room.rs
│   └── Cargo.toml
│
└── README.md
```

---

## Design Philosophy

S.U.D.O. is being developed as an actual multiplayer game rather than simply a technical demonstration. The project therefore prioritizes:

*   A proper game-like presentation
*   Responsive browser support
*   Desktop and mobile compatibility
*   Real-time multiplayer networking
*   Simple room-based matchmaking
*   Minimal infrastructure requirements
*   Self-hosted game servers
*   A clean separation between client and server
*   Future support for a standalone launcher

The long-term goal is for a player to be able to host a S.U.D.O. server from their own computer while friends connect through the browser.

---

## Development Roadmap

```text
M0  Core prototype
 │
 ├── Basic player movement
 ├── WebSocket communication
 └── Shared player state
       │
       ▼
M0.1 Multiplayer synchronization
 │
 ├── Real-time player updates
 └── Disconnect handling
       │
       ▼
M0.2 Presentation layer
 │
 ├── Splash sequence
 ├── Main menu
 ├── Audio
 └── Responsive interface
       │
       ▼
M0.3 Room system
 │
 ├── Room creation
 ├── Room joining
 ├── Room codes
 └── Multiplayer lobby
       │
       ▼
M0.4 Game world
 │
 ├── Player spawning
 ├── Movement
 ├── Mobile controls
 └── Shared environment
       │
       ▼
M0.5 S.U.D.O. mechanics
 │
 ├── Anomalies
 ├── Tasks
 ├── Deduction
 └── Game rounds
       │
       ▼
Future
 │
 ├── Standalone launcher
 ├── Improved hosting
 ├── Production networking
 └── Full release
```

---

## License

Copyright © 2026 Asta Epsilon Studios. 
All rights reserved unless otherwise stated. 

This repository is currently a proprietary development project. No permission is granted to redistribute, commercially exploit, or create derivative works from the project without explicit authorization from Asta Epsilon Studios.
