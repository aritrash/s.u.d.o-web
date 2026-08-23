(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const c of i.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function t(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function o(s){if(s.ep)return;s.ep=!0;const i=t(s);fetch(s.href,i)}})();class p{state="studio";listeners=[];getState(){return this.state}setState(e){this.state=e;for(const t of this.listeners)t(e)}subscribe(e){this.listeners.push(e)}}class m{context=null;music=null;async unlock(){this.context||(this.context=new AudioContext),this.context.state==="suspended"&&await this.context.resume()}playMusic(e,t=.5){this.music&&(this.music.pause(),this.music.remove()),this.music=new Audio(e),this.music.loop=!0,this.music.volume=t,this.music.play().catch(()=>{})}stopMusic(){this.music&&(this.music.pause(),this.music.currentTime=0,this.music.remove(),this.music=null)}}const b={studio:"/assets/splash/asta-epsilon.png",warning:"/assets/splash/warning.png",title:"/assets/splash/sudo.png"},y={studio:"warning",warning:"title",title:"notice"};class v{root;constructor(e){this.root=e}async show(e){this.root.className="screen splash-screen",this.root.innerHTML=`<img class="splash-image" src="${b[e]}" alt="">`,this.root.classList.add("fade-in"),await this.delay(e==="warning"?4e3:2500),this.root.classList.remove("fade-in"),this.root.classList.add("fade-out"),await this.delay(600)}getNextState(e){return y[e]}delay(e){return new Promise(t=>setTimeout(t,e))}}class f{root;audio;constructor(e,t){this.root=e,this.audio=t}show(e){this.root.className="screen notice-screen",this.root.innerHTML=`
            <section class="notice-panel">
                <h1>SYSTEM NOTICE</h1>
                <p>S.U.D.O. contains flashing lights, rapid visual transitions, intense audiovisual effects, and other anomalies that may cause discomfort in some individuals.</p>
                <p>Audio is an integral component of the S.U.D.O. experience. Please ensure your audio output is enabled and set to a comfortable volume.</p>
                <p>By selecting <strong>CONFIRM</strong>, you acknowledge this notice and confirm that you meet the applicable age requirements for the game.</p>
                <button id="notice-confirm">CONFIRM</button>
            </section>
        `,this.root.classList.add("fade-in"),this.root.querySelector("#notice-confirm").addEventListener("click",async()=>{await this.audio.unlock(),e()},{once:!0})}}class S{constructor(e){this.root=e}root;showCreate(e,t){this.root.className="lobby-page",this.root.innerHTML=`
            <section class="lobby-screen fade-in">
                <div class="lobby-panel">
                    <div class="lobby-kicker">ROOM INITIALIZED</div>
                    <h1>ROOM CREATED</h1>
                    <p class="lobby-description">Share this access code with the players you want to invite.</p>

                    <div class="room-code">${e}</div>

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
        `,this.root.querySelector("#copy-code").addEventListener("click",async()=>{await navigator.clipboard.writeText(e);const o=this.root.querySelector("#copy-code");o.textContent="COPIED",setTimeout(()=>o.textContent="COPY CODE",1500)}),this.root.querySelector("#leave-room").addEventListener("click",t)}showJoin(e,t){this.root.className="lobby-page",this.root.innerHTML=`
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
        `;const o=this.root.querySelector("#room-code");o.addEventListener("input",()=>{o.value=o.value.toUpperCase().replace(/[^A-Z0-9]/g,"")}),this.root.querySelector("#join-confirm").addEventListener("click",()=>{e(o.value)}),this.root.querySelector("#back-menu").addEventListener("click",t),o.addEventListener("keydown",s=>{s.key==="Enter"&&e(o.value)})}showError(e){const t=this.root.querySelector("#lobby-error");t&&(t.textContent=e)}}const r=document.querySelector("#app"),a=new p,h=new m,l=new v(r),g=new f(r,h),d=new S(r);async function O(){await l.show("studio"),a.setState("warning"),await l.show("warning"),a.setState("title"),await l.show("title"),a.setState("notice"),g.show(()=>{a.setState("menu"),u(),h.playMusic("/assets/audio/menu.ogg",.45)})}function u(){r.className="menu-page",r.innerHTML=`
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
    `,r.classList.add("fade-in"),r.querySelector("#create-room").addEventListener("click",()=>{a.setState("lobby"),d.showCreate("X7K4QP",()=>{a.setState("menu"),u()})}),r.querySelector("#join-room").addEventListener("click",()=>{a.setState("lobby"),d.showJoin(n=>{console.log("JOIN CODE:",n)},()=>{a.setState("menu"),u()})}),r.querySelector("#settings").addEventListener("click",()=>{console.log("SETTINGS")})}a.subscribe(n=>{console.log(`[S.U.D.O.] state → ${n}`)});O();
