import "./style.css";
import { App, type AppState } from "./app";
import { AudioManager } from "./audio/audio";
import { SplashScreen } from "./ui/splash";
import { NoticeScreen } from "./ui/notice";
import { LobbyScreen } from "./ui/lobby";

const root = document.querySelector<HTMLDivElement>("#app")!;

const app = new App();
const audio = new AudioManager();
const splash = new SplashScreen(root);
const notice = new NoticeScreen(root, audio);
const lobby = new LobbyScreen(root);

async function boot(): Promise<void> {
    await splash.show("studio");
    app.setState("warning");

    await splash.show("warning");
    app.setState("title");

    await splash.show("title");
    app.setState("notice");

    notice.show(() => {
        app.setState("menu");
        showMainMenu();
        audio.playMusic("/assets/audio/menu.ogg", 0.45);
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

    root.querySelector<HTMLButtonElement>("#create-room")!.addEventListener("click", () => {
        app.setState("lobby");
        lobby.showCreate("X7K4QP", () => {
            app.setState("menu");
            showMainMenu();
        });
    });

    root.querySelector<HTMLButtonElement>("#join-room")!.addEventListener("click", () => {
        app.setState("lobby");
        lobby.showJoin(code => {
            console.log("JOIN CODE:", code);
        }, () => {
            app.setState("menu");
            showMainMenu();
        });
    });

    root.querySelector<HTMLButtonElement>("#settings")!.addEventListener("click", () => {
        console.log("SETTINGS");
    });
}

app.subscribe((state: AppState) => {
    console.log(`[S.U.D.O.] state → ${state}`);
});

boot();
