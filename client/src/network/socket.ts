export type ClientMessage =
    | { type: "create_room" }
    | { type: "join_room"; code: string }
    | { type: "move"; dx: number; dy: number };

export type ServerMessage =
    | { type: "welcome"; player_id: string }
    | { type: "room_created"; code: string }
    | { type: "room_joined"; code: string }
    | { type: "snapshot"; players: PlayerState[] }
    | { type: "player_left"; player_id: string }
    | { type: "error"; message: string };

export interface PlayerState {
    id: string;
    x: number;
    y: number;
}

type MessageListener = (message: ServerMessage) => void;
type ConnectionListener = () => void;

export class SudoSocket {
    private socket: WebSocket | null = null;
    private messageListeners: MessageListener[] = [];
    private openListeners: ConnectionListener[] = [];
    private closeListeners: ConnectionListener[] = [];

    constructor(private readonly url = `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws`) {}

    connect(): Promise<void> {
        if (this.socket?.readyState === WebSocket.OPEN) return Promise.resolve();

        return new Promise((resolve, reject) => {
            const socket = new WebSocket(this.url);
            this.socket = socket;

            socket.addEventListener("open", () => {
                for (const listener of this.openListeners) listener();
                resolve();
            }, { once: true });

            socket.addEventListener("message", event => {
                try {
                    const message = JSON.parse(event.data) as ServerMessage;
                    for (const listener of this.messageListeners) listener(message);
                } catch (error) {
                    console.error("[S.U.D.O.] Invalid server message:", error);
                }
            });

            socket.addEventListener("close", () => {
                this.socket = null;
                for (const listener of this.closeListeners) listener();
            });

            socket.addEventListener("error", () => {
                reject(new Error("Unable to connect to the S.U.D.O. server."));
            }, { once: true });
        });
    }

    disconnect(): void {
        this.socket?.close();
        this.socket = null;
    }

    createRoom(): void {
        this.send({ type: "create_room" });
    }

    joinRoom(code: string): void {
        this.send({ type: "join_room", code: code.trim().toUpperCase() });
    }

    move(dx: number, dy: number): void {
        this.send({ type: "move", dx, dy });
    }

    onMessage(listener: MessageListener): () => void {
        this.messageListeners.push(listener);

        return () => {
            this.messageListeners = this.messageListeners.filter(item => item !== listener);
        };
    }

    onOpen(listener: ConnectionListener): () => void {
        this.openListeners.push(listener);

        return () => {
            this.openListeners = this.openListeners.filter(item => item !== listener);
        };
    }

    onClose(listener: ConnectionListener): () => void {
        this.closeListeners.push(listener);

        return () => {
            this.closeListeners = this.closeListeners.filter(item => item !== listener);
        };
    }

    private send(message: ClientMessage): void {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            console.warn("[S.U.D.O.] WebSocket is not connected.");
            return;
        }

        this.socket.send(JSON.stringify(message));
    }
}
