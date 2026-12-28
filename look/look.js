// Valhalla / retro looks. Loaded in the <head> of index.html and commands.html, so the page never flashes the wrong one.
// The button's choice is remembered in the visitor's browser. A link ending in ?look=retro (or ?look=valhalla) opens that
// look for the visit without changing what the visitor picked before.
(() => {
  const root = document.documentElement, DIR = document.currentScript.src.replace(/[^/]*$/, "");
  const FONTS = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Jersey+10&family=Press+Start+2P&display=swap";
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  const read = (s, k) => { try { return window[s].getItem(k); } catch { return null; } };
  const save = (s, k, v) => { try { window[s].setItem(k, v); } catch {} };
  const known = v => v === "retro" || v === "valhalla" ? v : null;

  const asked = known(new URLSearchParams(location.search).get("look"));
  if (asked) save("sessionStorage", "look", asked);
  let look = asked || known(read("sessionStorage", "look")) || known(read("localStorage", "look")) || "valhalla";
  let button, scene;

  function apply() {
    const retro = look === "retro";
    if (retro) {
      root.dataset.look = "retro";
      if (!document.getElementById("retro-fonts"))
        document.head.append(Object.assign(document.createElement("link"), {id: "retro-fonts", rel: "stylesheet", href: FONTS}));
    } else delete root.dataset.look;
    if (button) {
      button.lastChild.textContent = retro ? "Valhalla" : "Retro";
      button.setAttribute("aria-label", retro ? "Switch to the Valhalla look" : "Switch to the retro look");
      button.title = button.getAttribute("aria-label");
    }
    if (scene) scene(retro);
  }

  function swap() {
    look = look === "retro" ? "valhalla" : "retro";
    save("localStorage", "look", look);
    save("sessionStorage", "look", look);
    if (calm.matches) return apply();
    wipe(look === "retro" ? ["#ff4fd8", "#5ff3ff", "#ffd23e", "#3a1c78", "#0b0620"] : ["#e8b94a", "#5c3a1f", "#3a2414", "#9a6a1c", "#070b16"]);
  }

  // The stream's block effect: squares fill the window, the look changes behind them, and they clear
  function wipe(colors) {
    if (document.querySelector(".look-wipe")) return apply();
    const c = Object.assign(document.createElement("canvas"), {className: "look-wipe"});
    c.width = Math.ceil(innerWidth / 40); c.height = Math.ceil(innerHeight / 40);
    document.body.append(c);
    const g = c.getContext("2d"), n = c.width * c.height;
    const order = [...Array(n).keys()].map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    let from = 0, done = 0, changed = false;
    (function step(now) {
      from = from || now;
      const t = Math.min(1, (now - from) / 380), upto = Math.ceil(n * t);
      for (; done < upto; done++) {
        const x = order[done] % c.width, y = Math.floor(order[done] / c.width);
        if (changed) g.clearRect(x, y, 1, 1);
        else { g.fillStyle = colors[Math.floor(Math.random() * colors.length)]; g.fillRect(x, y, 1, 1); }
      }
      if (t < 1) return requestAnimationFrame(step);
      if (changed) return c.remove();
      changed = true; done = 0; from = 0;
      apply();
      requestAnimationFrame(step);
    })(performance.now());
  }

  // The neon sunset behind the title: drawn small and shown enlarged, so it is real pixel art
  function makeScene(header) {
    const c = Object.assign(document.createElement("canvas"), {className: "scene"});
    c.setAttribute("aria-hidden", "true");
    header.prepend(c);
    const g = c.getContext("2d"), back = document.createElement("canvas"), pics = {};
    let on = false, seen = true, timer = 0, W = 0, H = 0, horizon = 0, tick = 0;
    const wide = () => header.clientWidth > 1000;
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const STOPS = [[0, 11, 6, 32], [.4, 34, 12, 74], [.72, 92, 24, 122], [1, 214, 52, 150]];

    function paintBack() {
      const block = header.clientWidth > 760 ? 4 : 3;
      W = back.width = c.width = Math.ceil(header.clientWidth / block);
      H = back.height = c.height = Math.ceil(header.clientHeight / block);
      horizon = H - Math.round(108 / block);
      const b = back.getContext("2d"), img = b.createImageData(W, H);
      for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) {
        // six flat bands per colour step, dithered into each other
        const at = Math.min(1, (Math.floor(y / horizon * 14 + (BAYER[(y % 4) * 4 + x % 4] + .5) / 16)) / 14);
        let k = 1; while (k < STOPS.length - 1 && at > STOPS[k][0]) k++;
        const p = STOPS[k - 1], q = STOPS[k], m = Math.max(0, Math.min(1, (at - p[0]) / (q[0] - p[0]))), i = (y * W + x) * 4;
        for (let j = 0; j < 3; j++) img.data[i + j] = p[j + 1] + (q[j + 1] - p[j + 1]) * m;
        img.data[i + 3] = 255;
      }
      b.putImageData(img, 0, 0);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < W * horizon / 260; i++) {
        b.fillStyle = ["#fff", "#5ff3ff", "#ff9df0", "#cfc4ff"][Math.floor(rnd() * 4)];
        const x = Math.floor(rnd() * W), y = Math.floor(rnd() * horizon * .75);
        if (y < 8 || Math.abs(x - W / 2) > Math.min(W * .47, 118)) b.fillRect(x, y, 1, 1);      // none behind the words
      }
      // striped sun, half set
      const r = Math.round(Math.min(W * .2, 42)), cx = Math.round(W / 2);
      for (let y = 0; y < r; y++) {
        const up = r - y;                                   // rows above the horizon
        if (up < r * .62 && up % 6 < Math.ceil((r * .62 - up) / 9)) continue;
        const half = Math.round(Math.sqrt(r * r - up * up)), m = y / r;
        b.fillStyle = m < .3 ? "#ffe26a" : m < .5 ? "#ffc23e" : m < .7 ? "#ff943e" : m < .86 ? "#ff6a5a" : "#ff4f8a";
        b.fillRect(cx - half, horizon - up, half * 2, 1);
      }
      b.fillStyle = "#120a2e"; b.fillRect(0, horizon, W, H - horizon);
    }

    function draw() {
      const t = calm.matches ? 4 : tick / 10;
      g.imageSmoothingEnabled = false;
      g.drawImage(back, 0, 0);
      const cx = Math.round(W / 2), deep = H - horizon;
      g.fillStyle = "#b52fa0";
      for (let y = 0; y < deep; y++) {                      // the floor: lines fanning out, and rows rolling closer
        const s = 7 + y * 1.5;
        for (let i = -Math.ceil(cx / s); i <= cx / s; i++) g.fillRect(Math.round(cx + i * s), horizon + y, 1, 1);
      }
      for (let i = 0; i < 7; i++) { const z = (i + (t * .5) % 1) / 7; g.fillRect(0, Math.round(horizon + deep * z * z), W, 1); }
      g.fillStyle = "#ff9df0"; g.fillRect(0, horizon, W, 1);
      const ship = pics.longship, raven = pics[tick % 47 < 2 && !calm.matches ? "raven_blink" : "raven_perched"], cart = pics.cartridge;
      if (ship) {
        const x = Math.round((W * .3 + t * 1.6) % (W + 60)) - 55, y = horizon - 31 + Math.round(Math.sin(t * 1.8) * .7);
        g.drawImage(ship, x, y);
        g.fillStyle = "#eaffff";
        for (let i = 0; i < 9; i++) g.fillRect(x + 5 + i * 5 + tick % 2, y + 36 + i % 2, 3, 1);
      }
      if (raven && cart && wide()) {
        const x = Math.round(Math.min(W - 72, W / 2 + 95));
        g.drawImage(cart, x + 8, H - 34); g.drawImage(raven, x, H - 34 - 43);
      }
      tick++;
    }
    function run() {
      clearInterval(timer);
      if (!on) return;
      draw();
      if (seen && !calm.matches) timer = setInterval(() => document.hidden || draw(), 100);
    }
    for (const n of ["longship", "raven_perched", "raven_blink", "cartridge"]) {
      const i = new Image(); i.onload = () => { pics[n] = i; if (on) draw(); }; i.src = DIR + n + ".png";
    }
    new ResizeObserver(() => { if (on) { paintBack(); draw(); } }).observe(header);
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }).observe(header);
    calm.addEventListener("change", run);
    return retro => { on = retro; if (on) paintBack(); run(); };
  }

  apply();
  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector("header.hero");
    button = document.createElement("button");
    button.type = "button"; button.className = "look-btn";
    button.append(document.createElement("i"), document.createElement("span"));
    button.addEventListener("click", swap);
    header.prepend(button);
    scene = makeScene(header);
    apply();
  });
})();
