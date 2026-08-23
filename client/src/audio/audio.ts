export class AudioManager {
    private context: AudioContext | null = null;
    private music: HTMLAudioElement | null = null;

    async unlock(): Promise<void> {
        if (!this.context) this.context = new AudioContext();
        if (this.context.state === "suspended") await this.context.resume();
    }

    playMusic(source: string, volume = 0.5): void {
        if (this.music) {
            this.music.pause();
            this.music.remove();
        }

        this.music = new Audio(source);
        this.music.loop = true;
        this.music.volume = volume;
        this.music.play().catch(() => {});
    }

    stopMusic(): void {
        if (!this.music) return;
        this.music.pause();
        this.music.currentTime = 0;
        this.music.remove();
        this.music = null;
    }
}
