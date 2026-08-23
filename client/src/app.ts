export type AppState = "studio" | "warning" | "title" | "notice" | "menu" | "lobby" | "game";

type StateListener = (state: AppState) => void;

export class App {
    private state: AppState = "studio";
    private listeners: StateListener[] = [];

    getState(): AppState {
        return this.state;
    }

    setState(state: AppState): void {
        this.state = state;
        for (const listener of this.listeners) listener(state);
    }

    subscribe(listener: StateListener): void {
        this.listeners.push(listener);
    }
}
