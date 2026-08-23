export type LobbyMode = "create" | "join";

export class LobbyScreen {
    constructor(private readonly root: HTMLElement) {}

    showCreate(code: string, onLeave: () => void): void {
        this.root.className = "lobby-page";

        this.root.innerHTML = `
            <section class="lobby-screen fade-in">
                <div class="lobby-panel">
                    <div class="lobby-kicker">ROOM INITIALIZED</div>
                    <h1>ROOM CREATED</h1>
                    <p class="lobby-description">Share this access code with the players you want to invite.</p>

                    <div class="room-code">${code}</div>

                    <div class="lobby-status">
                        <span class="status-indicator"></span>
                        WAITING FOR OPERATIVES
                    </div>

                    <div class="lobby-actions">
                        <button id="copy-code">COPY CODE</button>
                        <button id="leave-room">LEAVE ROOM</button>
                    </div>
                </div>
            </section>
        `;

        this.root.querySelector<HTMLButtonElement>("#copy-code")!.addEventListener("click", async () => {
            await navigator.clipboard.writeText(code);
            const button = this.root.querySelector<HTMLButtonElement>("#copy-code")!;
            button.textContent = "COPIED";
            setTimeout(() => button.textContent = "COPY CODE", 1500);
        });

        this.root.querySelector<HTMLButtonElement>("#leave-room")!.addEventListener("click", onLeave);
    }

    showJoin(onJoin: (code: string) => void, onBack: () => void): void {
        this.root.className = "lobby-page";

        this.root.innerHTML = `
            <section class="lobby-screen fade-in">
                <div class="lobby-panel">
                    <div class="lobby-kicker">MULTIPLAYER ACCESS</div>
                    <h1>JOIN ROOM</h1>
                    <p class="lobby-description">Enter the six-character access code provided by the host.</p>

                    <input
                        id="room-code"
                        class="room-code-input"
                        type="text"
                        maxlength="6"
                        autocomplete="off"
                        spellcheck="false"
                        placeholder="XXXXXX"
                    >

                    <div class="lobby-error" id="lobby-error"></div>

                    <div class="lobby-actions">
                        <button id="join-confirm">JOIN ROOM</button>
                        <button id="back-menu">BACK</button>
                    </div>
                </div>
            </section>
        `;

        const input = this.root.querySelector<HTMLInputElement>("#room-code")!;

        input.addEventListener("input", () => {
            input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
        });

        this.root.querySelector<HTMLButtonElement>("#join-confirm")!.addEventListener("click", () => {
            onJoin(input.value);
        });

        this.root.querySelector<HTMLButtonElement>("#back-menu")!.addEventListener("click", onBack);

        input.addEventListener("keydown", event => {
            if (event.key === "Enter") onJoin(input.value);
        });
    }

    showError(message: string): void {
        const error = this.root.querySelector<HTMLElement>("#lobby-error");
        if (error) error.textContent = message;
    }
}
