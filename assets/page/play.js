// The page of the game: it brings the engine and the match (assets/game, made by Games/Soccery/tools/web.sh), says
// how much has arrived, and steps aside when the first picture is on the screen.
const base = new URL("../game/", import.meta.url);
const $ = (id) => document.getElementById(id);
const come = $("come"), how = $("how"), arriving = $("arriving");
const say = (text) => { how.textContent = text; };

window.soccery = {
  ready() {                                   // the game calls this after its first picture (scripts/demo.gd)
    arriving.classList.add("gone");
    setTimeout(() => arriving.remove(), 800);
    $("canvas").focus();
    const said = () => $("words").classList.add("said");
    setTimeout(said, 14000);
    for (const touch of ["pointerdown", "keydown"]) addEventListener(touch, said, { once: true, capture: true });
  },
};

async function bring() {
  const made = await (await fetch(new URL("game.json", base), { cache: "no-cache" })).json();
  await new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = new URL(`soccery.js?v=${made.version}`, base); s.onload = ok; s.onerror = () => no(new Error("the engine didn't arrive"));
    document.head.append(s);
  });
  const missing = Engine.getMissingFeatures({ threads: false });
  if (missing.length) return say(`This browser can't play it: ${missing.join(", ")}.`);
  const exe = new URL("soccery", base).href, pack = `${exe}.pck?v=${made.version}`;
  const engine = new Engine({
    canvas: $("canvas"), executable: exe, mainPack: pack, args: [], canvasResizePolicy: 2, ensureCrossOriginIsolationHeaders: false,
    experimentalVK: false, focusCanvas: true, unloadAfterInit: false, fileSizes: { [`${exe}.wasm`]: made.wasm, [pack]: made.pck },
    onProgress(now, all) {
      const part = all > 0 ? Math.min(1, now / all) : 0;
      come.style.strokeDashoffset = 1 - part;
      say(part < 1 ? `${Math.floor(part * 100)}% is here` : "All of it is here. The players are coming out.");
    },
  });
  await engine.startGame();
}

const wide = $("wide");
if (document.fullscreenEnabled) {
  wide.hidden = false;
  wide.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {});
    $("canvas").focus();
  });
}
bring().catch((e) => say(`The game didn't start: ${e.message || e}. Try again in a moment.`));
