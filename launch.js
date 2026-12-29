// launch.js: the tavern. Click a portal: the soul flies into it, bursts into
// scattering pixels, the screen fades to black and the builder appears beneath.
// It's all one page, so the address stays …/Origin/.
const launch = document.getElementById("launch"),
  soul = document.getElementById("soul"),
  fade = document.getElementById("fade"),
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let busy = false,
  edition = 2024;
// what the other editions add, fetched once it's chosen, and what swaps it in
const FILES = { 2014: ["srd2014", "ed2014"], mix: ["srd2014", "ed2014", "mix"], 35: ["srd35", "ed35"], 30: ["srd35", "ed35", "ed30"] },
  START = { 2014: () => use2014(), mix: () => useMix(), 35: () => use35(), 30: () => use30() },
  got1 = {},
  fetch1 = (f) => (got1[f] ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: f + ".js?v=37", onload: ok, onerror: no })))),
  ready = () => (FILES[edition] || []).reduce((p, f) => p.then(() => fetch1(f)), Promise.resolve());
const EDITIONS = document.querySelectorAll(".ed");
// ---- the edition: its soul glides to the middle of the room and the portals open ----
function choose1(y, quick) {
  const e = [...EDITIONS].find((b) => b.dataset.ed == y && !b.disabled);
  if (!e) return;
  edition = y;
  // fetched now, so it's here by the time a portal has opened
  ready().catch(() => {});
  const st = getComputedStyle(e);
  for (const k of ["--hue", "--glow"]) soul.style.setProperty(k, st.getPropertyValue(k));
  if (!quick && !calm) {
    // start where the one you clicked is
    soul.style.transition = "none";
    soul.style.setProperty("--sx", st.getPropertyValue("--x"));
    soul.style.setProperty("--sy", st.getPropertyValue("--y") - 14);
    soul.getBoundingClientRect();
    soul.style.transition = "";
  }
  soul.style.removeProperty("--sx");
  soul.style.removeProperty("--sy");
  $("swap").textContent = `◀ ${EDS[y]} · Change`;
  $("swap").setAttribute("aria-label", `Playing ${EDS[y]}. Change edition`);
  launch.classList.remove("pick");
}
EDITIONS.forEach((e) =>
  e.addEventListener("click", () => {
    if (!launch.classList.contains("pick")) return;
    choose1(e.dataset.ed);
    remember({ ed: edition });
    // keyboards carry on from the first portal, once it's there to be focused
    if (e.matches(":focus-visible")) setTimeout(() => document.querySelector(".portal").focus(), 1000);
  }),
);
// Kept with the page's place in history, so Back and a reload know the edition
// (browsers refuse history changes on file:// pages; that's fine)
const remember = (state, how = "pushState") => {
  try {
    history[how](state, "", "./");
  } catch (e) {}
};
$("swap").onclick = () => {
  if (busy) return;
  launch.classList.add("pick");
  remember(null, "replaceState");
  [...EDITIONS].find((b) => b.dataset.ed == edition).focus({ focusVisible: false });
};
async function enter(mode) {
  try {
    await ready();
  } catch (e) {
    alert(`The ${EDS[edition]} rules didn't load. Check your connection and try again.`);
    return location.reload();
  }
  START[edition]?.();
  if (!old3()) useMulti();
  launch.hidden = true;
  document.body.classList.remove("tavern");
  scrollTo(0, 0);
  if (mode == "ready") exm();
  if (mode == "quick") quiz();
  if (mode == "random") askRandom();
  // Back button returns to the tavern instead of leaving the site
  remember({ ed: edition });
  requestAnimationFrame(() => fade.classList.remove("on"));
}
addEventListener("popstate", (e) => {
  if (launch.hidden) return location.reload();
  if (busy) return;
  e.state?.ed ? choose1(e.state.ed, 1) : launch.classList.add("pick");
});
// old links like builder.html#quick land here with the hash: skip the tavern
const m = { "#build": "build", "#ready": "ready", "#quick": "quick", "#random": "random" }[location.hash];
if (m) {
  remember({ ed: 2024 }, "replaceState");
  enter(m);
} else if (history.state?.ed) choose1(history.state.ed, 1);
document.querySelectorAll(".portal").forEach((p) =>
  p.addEventListener("click", () => {
    if (busy || launch.classList.contains("pick")) return;
    busy = true;
    swirl(p.dataset.mode);
    const st = getComputedStyle(p),
      gate = p.querySelector(".gate").getBoundingClientRect();
    soul.style.setProperty("--sx", st.getPropertyValue("--x"));
    soul.style.setProperty("--sy", +st.getPropertyValue("--y") - 12);
    soul.classList.add("go");
    if (!calm)
      setTimeout(
        () =>
          burst(
            gate.left + gate.width / 2,
            gate.top + gate.height * 0.4,
            st.getPropertyValue("--glow").trim(),
          ),
        850,
      );
    setTimeout(() => fade.classList.add("on"), calm ? 0 : 1800);
    setTimeout(() => {
      document.querySelectorAll(".bit").forEach((b) => b.remove());
      enter(p.dataset.mode);
    }, calm ? 550 : 2350);
  }),
);
// ---- sounds (made by assets/sounds/make.py): a tune in the tavern, a shimmer
// over each portal, bells going in, and then each portal's own music, a little quieter ----
const noise = {},
  LOOPS = { tavern: 38.4, adventure: 68.5714, square: 77.1429, mystery: 69.5652 }, // seconds
  BEHIND = { build: "adventure", ready: "square", quick: "mystery", random: "tavern" };
let air,
  want = m ? BEHIND[m] : "tavern",
  loud = 0.225,
  muted = false,
  song = {};
const load = (f) =>
  (noise[f] ||= fetch(`assets/sounds/${f}.mp3?v=20`)
    .then((r) => r.arrayBuffer())
    .then((b) => air.decodeAudioData(b))
    .then((b) => ((noise[f] = b), music()))
    .catch(() => {}));
function play(name, vol, rate = 1) {
  if (!noise[name]?.duration || air.state != "running") return;
  const src = air.createBufferSource(),
    gain = air.createGain();
  src.buffer = noise[name];
  src.playbackRate.value = rate;
  gain.gain.value = vol;
  src.connect(gain).connect(air.destination);
  if (LOOPS[name]) Object.assign(src, { loop: true, loopStart: 0.1, loopEnd: 0.1 + LOOPS[name] });
  src.start(0, src.loopStart);
  return { name, src, vol: gain.gain };
}
function fadeSong() {
  if (!song.src) return;
  song.vol.setTargetAtTime(0, air.currentTime, 0.5);
  song.src.stop(air.currentTime + 4);
  song = {};
}
// Makes what's playing match what's wanted
function music() {
  if (busy || !air || air.state != "running") return;
  if (muted) return fadeSong();
  load(want);
  if (song.name != want) {
    fadeSong();
    song = play(want, 0) || {};
  }
  if (song.src) song.vol.setTargetAtTime(loud, air.currentTime, 0.6);
}
if (window.AudioContext) {
  air = new AudioContext();
  load(want);
  if (!m) ["fairy", "portal"].forEach(load);
  // Browsers keep a page silent until it's clicked: these wait for that
  air.resume().then(music);
  for (const k of ["pointerdown", "keydown"])
    document.addEventListener(k, (e) => air.state != "running" && air.resume().then(() => e.target.closest?.(".portal") || music()));
  document.addEventListener("visibilitychange", () => (document.hidden ? air.suspend() : air.resume().then(music)));
  document.querySelectorAll(".portal, .ed:not(:disabled)").forEach((p, i) => {
    const shimmer = () => busy || play("fairy", 0.225, [1, 1.122, 0.891, 1.335][i % 4]);
    p.addEventListener("pointerenter", (e) => e.pointerType == "mouse" && shimmer());
    p.addEventListener("focus", () => p.matches(":focus-visible") && shimmer());
  });
}
// ---- the record player on the summary: pick a tune, or lift the needle ----
const TUNES = {
  tavern: ["The Tavern", "Lute and flute by the fire"],
  adventure: ["The Long Road", "Flute and strings for setting out"],
  square: ["Festival Square", "Tambourine dance"],
  mystery: ["A Bard's Tale", "Quick lute, dark story"],
};
const deck = () => `<i class="rec1 ${muted ? "off" : ""}" aria-hidden="true"></i>`,
  turntable = () => `<button class="tt" data-music aria-haspopup="dialog" aria-label="Music: ${muted ? "muted" : TUNES[want][0]}. Change it">${deck()}<span><small>${muted ? "Music muted" : "Now playing"}</small><b>${TUNES[want][0]}</b><small>Click to change or mute</small></span></button>`;
function jukebox() {
  pop("Bardic Tunes", `<div class="jb">${deck()}<div>${Object.entries(TUNES).map(([k, [n, d]]) => `<button class="sc ${!muted && k == want ? "on" : ""}" data-tune="${k}" aria-pressed="${!muted && k == want}"><div class="sh"><b>${n}</b></div><p>${d}</p></button>`).join("")}<button class="nav wide" id="mute" aria-pressed="${muted}">${muted ? "Play music" : "Mute music"}</button></div></div>`);
  const set = (tune, off) => {
    want = tune;
    muted = off;
    music();
    jukebox();
    document.querySelectorAll("[data-music]").forEach((e) => (e.outerHTML = turntable()));
  };
  document.querySelectorAll("[data-tune]").forEach((e) => (e.onclick = () => set(e.dataset.tune, false)));
  $("mute").onclick = () => set(want, !muted);
}
document.addEventListener("click", (e) => e.target.closest("[data-music]") && jukebox());
// into the portal: bells, while one tune gives way to the next
function swirl(mode) {
  want = BEHIND[mode];
  if (!air) return;
  load(want);
  air.resume().then(() => play("portal", 0.45));
  if (song.name != want) fadeSong();
  setTimeout(() => ((busy = false), music()), 2400);
}
if (early?.isConnected) early.click();
function burst(x, y, glow) {
  soul.classList.add("gone");
  const cols = ["#fff", glow, glow, getComputedStyle(soul).getPropertyValue("--glow").trim() || "#4ac8f0", "#ffffffcc"],
    reach = Math.max(innerWidth, innerHeight) * 0.6;
  for (let i = 0; i < 140; i++) {
    const b = document.createElement("i"),
      a = Math.random() * Math.PI * 2,
      d = reach * (0.15 + Math.random() * 0.85),
      z = 6 + Math.round(Math.random() * 3) * 4,
      c = cols[i % cols.length];
    b.className = "bit";
    b.style.cssText = `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px;background:${c};box-shadow:0 0 ${z * 1.5}px ${c}`;
    document.body.append(b);
    b.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { opacity: 1, offset: 0.6 },
        {
          transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 40}px) scale(.3)`,
          opacity: 0,
        },
      ],
      {
        duration: 1100 + Math.random() * 700,
        delay: Math.random() * 120,
        easing: "cubic-bezier(.2,.6,.35,1)",
        fill: "forwards",
      },
    );
  }
}
