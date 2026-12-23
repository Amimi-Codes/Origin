// launch.js: the tavern. Click a portal: the soul flies into it, bursts into
// scattering pixels, the screen fades to black and the builder appears beneath.
// It's all one page, so the address stays …/Origin/.
const launch = document.getElementById("launch"),
  soul = document.getElementById("soul"),
  fade = document.getElementById("fade"),
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let busy = false;
function enter(mode) {
  launch.hidden = true;
  document.body.classList.remove("tavern");
  scrollTo(0, 0);
  if (mode == "ready") exm();
  if (mode == "quick") quiz();
  if (mode == "random") askRandom();
  // Back button returns to the tavern instead of leaving the site
  // (browsers refuse history changes on file:// pages; that's fine)
  try {
    history.pushState({ builder: 1 }, "", "./");
  } catch (e) {}
  requestAnimationFrame(() => fade.classList.remove("on"));
}
addEventListener("popstate", () => launch.hidden && location.reload());
// old links like builder.html#quick land here with the hash: skip the tavern
const m = { "#build": "build", "#ready": "ready", "#quick": "quick", "#random": "random" }[location.hash];
if (m) {
  try {
    history.replaceState(null, "", "./");
  } catch (e) {}
  enter(m);
}
document.querySelectorAll(".portal").forEach((p) =>
  p.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    swirl();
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
// ---- sounds: a tune in the tavern, a shimmer over each portal, a swirl going in ----
// (made by assets/sounds/make.py)
let air, song, muted = false;
const noise = {};
try {
  muted = localStorage.getItem("origin muted") == "1";
} catch (e) {}
function play(name, vol, rate = 1) {
  if (muted || !noise[name] || air.state != "running") return;
  const src = air.createBufferSource(),
    gain = air.createGain();
  src.buffer = noise[name];
  src.playbackRate.value = rate;
  gain.gain.value = vol;
  src.connect(gain).connect(air.destination);
  if (name == "tavern") Object.assign(src, { loop: true, loopStart: 0.1, loopEnd: 38.5 });
  src.start(0, src.loopStart);
  return gain;
}
// Browsers keep a page silent until it's clicked: this waits for that
function music() {
  const note = $("music"),
    begin = () => {
      if (!busy) song ||= play("tavern", 0.3);
      note.textContent = song ? "♪ Mute" : "♪ Play music";
    };
  begin();
  if (!muted) air.resume().then(begin);
}
if (!launch.hidden && window.AudioContext) {
  air = new AudioContext();
  $("music").hidden = false;
  for (const f of ["fairy", "portal", "tavern"])
    fetch(`assets/sounds/${f}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((b) => air.decodeAudioData(b))
      .then((b) => ((noise[f] = b), music()))
      .catch(() => {});
  $("music").onclick = () => {
    muted = !!song;
    if (song) song.disconnect();
    song = null;
    try {
      localStorage.setItem("origin muted", muted ? "1" : "");
    } catch (e) {}
    music();
  };
  for (const k of ["pointerdown", "keydown"]) launch.addEventListener(k, (e) => e.target.id != "music" && music());
  document.addEventListener("visibilitychange", () => air && (document.hidden ? air.suspend() : music()));
  document.querySelectorAll(".portal").forEach((p, i) => {
    const shimmer = () => busy || play("fairy", 0.3, [1, 1.122, 0.891, 1.335][i]);
    p.addEventListener("pointerenter", (e) => e.pointerType == "mouse" && shimmer());
    p.addEventListener("focus", () => p.matches(":focus-visible") && shimmer());
  });
}
// into the portal: the swirl plays while the tune dies away
function swirl() {
  if (!air) return;
  air.resume().then(() => play("portal", 0.6));
  if (song) song.gain.setTargetAtTime(0, air.currentTime, 0.5);
  setTimeout(() => (air.close(), (air = null)), 4500);
}
if (early) early.click();
function burst(x, y, glow) {
  soul.classList.add("gone");
  const cols = ["#fff", glow, glow, "#4ac8f0", "#a8f0f0"],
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
