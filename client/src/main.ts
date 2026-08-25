import "./style.css";
import { App, type AppState } from "./app";
import { AudioManager } from "./audio/audio";
import { SplashScreen } from "./ui/splash";
import { NoticeScreen } from "./ui/notice";
import { LobbyScreen } from "./ui/lobby";
import { SudoSocket, type ServerMessage } from "./network/socket";

const root = document.querySelector<HTMLDivElement>("#app")!;

const app = new App();
const audio = new AudioManager();
const splash = new SplashScreen(root);
const notice = new NoticeScreen(root, audio);
const lobby = new LobbyScreen(root);
const socket = new SudoSocket();

let lobbyMode: "create" | "join" | null = null;

socket.onMessage((message: ServerMessage) => {
    console.log("[S.U.D.O.] server →", message);

    switch (message.type) {
        case "welcome":
            console.log(`[S.U.D.O.] Player ID: ${message.player_id}`);
            break;

        case "room_created":
            console.log(`[S.U.D.O.] Room created: ${message.code}`);
            lobbyMode = "create";
            lobby.showCreate(message.code, leaveRoom);
            break;

        case "room_joined":
            console.log(`[S.U.D.O.] Joined room: ${message.code}`);
            break;

        case "snapshot":
            console.log(`[S.U.D.O.] Room snapshot:`, message.players);
            break;

        case "player_left":
            console.log(`[S.U.D.O.] Player left: ${message.player_id}`);
            break;

        case "error":
            console.error(`[S.U.D.O.] Server error: ${message.message}`);
            lobby.showError(message.message);
            break;
    }
});

socket.onClose(() => {
    console.log("[S.U.D.O.] WebSocket connection closed.");
});

async function ensureSocketConnected(): Promise<boolean> {
    try {
        await socket.connect();
        console.log("[S.U.D.O.] WebSocket connected.");
        return true;
    } catch (error) {
        console.error("[S.U.D.O.] WebSocket connection failed:", error);
        return false;
    }
}

function leaveRoom(): void {
    socket.disconnect();
    lobbyMode = null;
    app.setState("menu");
    showMainMenu();
}

async function boot(): Promise<void> {
    await splash.show("studio");
    app.setState("warning");

    await splash.show("warning");
    app.setState("title");

    await splash.show("title");
    app.setState("notice");

    notice.show(async () => {
        app.setState("menu");
        showMainMenu();
        audio.playMusic("/assets/audio/menu.ogg", 0.45);

        await ensureSocketConnected();
    });
}

function showMainMenu(): void {
    root.className = "menu-page";

    root.innerHTML = `
        <section class="hero">
            <video class="hero-video" autoplay muted loop playsinline>
                <source src="/assets/video/menu.webm" type="video/webm">
            </video>

            <div class="hero-overlay"></div>

            <div class="hero-content">
                <div class="hero-title">
                    <h1>S.U.D.O.</h1>
                    <p>System User <span>Deception</span> Override</p>
                </div>

                <div class="hero-buttons">
                    <button id="create-room">CREATE ROOM</button>
                    <button id="join-room">JOIN ROOM</button>
                    <button id="settings">SETTINGS</button>
                </div>
            </div>

            <div class="hero-footer">
                <span>S.U.D.O. // DEVELOPMENT BUILD</span>
                <span>ASTA EPSILON STUDIOS</span>
            </div>
        </section>
    `;

    root.classList.add("fade-in");

    root.querySelector<HTMLButtonElement>("#create-room")!.addEventListener("click", async () => {
        app.setState("lobby");
        lobbyMode = "create";

        const connected = await ensureSocketConnected();

        if (!connected) {
            lobby.showError("Unable to connect to the S.U.D.O. server.");
            return;
        }

        lobby.showCreate("------", leaveRoom);
        socket.createRoom();
    });

    root.querySelector<HTMLButtonElement>("#join-room")!.addEventListener("click", async () => {
        app.setState("lobby");
        lobbyMode = "join";

        const connected = await ensureSocketConnected();

        if (!connected) {
            lobby.showError("Unable to connect to the S.U.D.O. server.");
            return;
        }

        lobby.showJoin(code => {
            if (code.length !== 6) {
                lobby.showError("Access code must contain 6 characters.");
                return;
            }

            lobby.showError("");
            socket.joinRoom(code);
        }, leaveRoom);
    });

    root.querySelector<HTMLButtonElement>("#settings")!.addEventListener("click", () => {
        console.log("SETTINGS");
    });
}

app.subscribe((state: AppState) => {
    console.log(`[S.U.D.O.] state → ${state}`);
});

boot();
