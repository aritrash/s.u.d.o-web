import { AudioManager } from "../audio/audio";

export class NoticeScreen {
    private root: HTMLElement;
    private audio: AudioManager;

    constructor(root: HTMLElement, audio: AudioManager) {
        this.root = root;
        this.audio = audio;
    }

    show(onConfirm: () => void): void {
        this.root.className = "screen notice-screen";
        this.root.innerHTML = `
            <section class="notice-panel">
                <h1>SYSTEM NOTICE</h1>
                <p>S.U.D.O. contains flashing lights, rapid visual transitions, intense audiovisual effects, and other anomalies that may cause discomfort in some individuals.</p>
                <p>Audio is an integral component of the S.U.D.O. experience. Please ensure your audio output is enabled and set to a comfortable volume.</p>
                <p>By selecting <strong>CONFIRM</strong>, you acknowledge this notice and confirm that you meet the applicable age requirements for the game.</p>
                <button id="notice-confirm">CONFIRM</button>
            </section>
        `;

        this.root.classList.add("fade-in");

        const button = this.root.querySelector<HTMLButtonElement>("#notice-confirm")!;

        button.addEventListener("click", async () => {
            await this.audio.unlock();
            onConfirm();
        }, { once: true });
    }
}
