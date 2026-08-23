import type { AppState } from "../app";

const splashAssets: Record<"studio" | "warning" | "title", string> = {
    studio: "/assets/splash/asta-epsilon.png",
    warning: "/assets/splash/warning.png",
    title: "/assets/splash/sudo.png"
};

const nextState: Record<"studio" | "warning" | "title", AppState> = {
    studio: "warning",
    warning: "title",
    title: "notice"
};

export class SplashScreen {
    private root: HTMLElement;

    constructor(root: HTMLElement) {
        this.root = root;
    }

    async show(state: "studio" | "warning" | "title"): Promise<void> {
        this.root.className = "screen splash-screen";
        this.root.innerHTML = `<img class="splash-image" src="${splashAssets[state]}" alt="">`;
        this.root.classList.add("fade-in");

        await this.delay(state === "warning" ? 4000 : 2500);

        this.root.classList.remove("fade-in");
        this.root.classList.add("fade-out");

        await this.delay(600);
    }

    getNextState(state: "studio" | "warning" | "title"): AppState {
        return nextState[state];
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
