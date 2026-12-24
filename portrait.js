// portrait.js: the portrait maker. Pictures and their positions come from
// assets/portrait (made by assets/portrait/make.py). Every part is painted on
// the same 1024 x 1024 page, so stacking them in order lines them up.
const $ = (id) => document.getElementById(id),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  // colours: the skins go from everyday to fantasy
  COL = {
    skin: "#f8dcc6 #f0c8a6 #e3ae84 #cf9468 #b9794f #9a5d3b #7b4630 #5b3529 #442822 #c9b79a #a8b08a #86a06a #5f7f52 #a9b7c4 #7f93a6 #6f7391 #8f80ad #5c5478 #c9584f #9c3a40 #d98a5a #c9a24a #5a9a8a #e8e4e6 #3c4048 #3f66b0".split(" "),
    hair: "#24212a #4a2a1e #6b3a24 #8f4628 #b8532c #d98a3a #e8b860 #f2dcae #d9d4d2 #8f909c #7a3550 #a8485a #3d5a86 #3f7a6a #6a4a92 #e59ab0".split(" "),
    eye: "#7a4a2a #a87030 #d9a23c #6f9a4a #3f8a62 #4f9fc0 #3a62b0 #8a68c4 #c4405a #d9d9e4 #f0d060 #1c1820".split(" "),
    horn: "#4a4048 #7a6656 #b59a78 #e0d2b4 #6e2f34 #3c4a5a #c9a24a".split(" "),
    ink: "#2c3350 #1f1a1e #6e2028 #f2e6d2 #d9a83e #3f7f8a #4e7a3e #7a4a96".split(" "),
    white: "#e2cdb8 #17101a #7d1d24 #d9a83e #8fc4d6 #b58ad0".split(" "),
    cloth: [0, 40, 90, 140, 190, 230, 270, 315],
  },
  // [part, heading, can be left off, colour, crop: x, y, size]
  TABS = {
    Species: [["species"], ["head", "Face shape", 0, "", 225, 150, 560], ["ears", "Ears", 0, "", 60, 210, 420], ["horns", "Horns", 1, "horn", 90, 0, 830], ["dragon", "Dragon head", 1, "", 90, 60, 900], ["tusks", "Tusks", 1, "", 380, 500, 250], ["aura", "Halo and magic", 1, "", 0, 0, 1024]],
    Skin: [["detail", "Skin", 1, "skin", 270, 180, 470], ["mark", "Markings", 1, "ink", 270, 180, 500], ["scar", "Scars", 1, "", 270, 250, 420]],
    Face: [["eyes", "Eyes", 0, "", 322, 345, 190], ["iris", "Pupils and eye colour", 0, "eye", 550, 390, 110], ["brows", "Eyebrows", 1, "", 320, 270, 370], ["nose", "Nose", 0, "", 385, 400, 240], ["mouth", "Mouth", 0, "", 405, 520, 200]],
    Hair: [["top", "Top", 1, "hair", 40, 0, 930], ["bangs", "Fringe", 1, "", 220, 90, 560], ["sides", "Side locks", 1, "", 130, 250, 750], ["back", "Back", 1, "", 0, 10, 1014], ["braids", "Braids", 1, "", 140, 280, 740], ["beard", "Beard", 1, "", 270, 480, 470]],
    Extras: [["earrings", "Earrings", 1, "", 200, 460, 230], ["piercing", "Piercings", 1, "", 400, 490, 210], ["eyewear", "Eyewear", 1, "", 270, 290, 470], ["hairpiece", "Hair pieces", 1, "", 190, 90, 640], ["neckwear", "Necklaces", 1, "", 320, 600, 390]],
    Outfit: [["cloth", "Clothes", 1, "cloth", 100, 200, 824], ["armor", "Armor", 1, "", 100, 200, 824], ["neck", "Build", 0, "", 100, 200, 824], ["bg", "Backdrop", 1, "", 0, 0, 1024]],
  },
  BG = { Map: "", Parchment: "#e6d5ae", Dusk: "#3d3a5c", Forest: "#5d7258", Ember: "#8a4634", Slate: "#8795a0" },
  BASE = { head: 1, ears: 1, neck: 1, eyes: 1, iris: 1, brows: 2, nose: 1, mouth: 1, top: 2, back: 0, cloth: 1, bg: 1, skin: COL.skin[2], hair: COL.hair[2], eye: COL.eye[3], horn: COL.horn[0], ink: COL.ink[0], white: COL.white[0], clothc: 0 },
  // what a species usually looks like. A list means any one of them
  KIN = {
    Human: { skin: [3, 0, 1, 2, 4, 5, 6, 7, 8], head: [5, 1, 2, 3, 6], top: [3, 1, 2, 4, 5, 7], beard: [0, 1, 0, 2, 3, 4, 5] },
    Elf: { ears: [3, 6, 4], skin: [1, 0, 2, 4, 5, 6], head: [4, 1, 3], eyes: [2, 1, 6, 9, 4], brows: [1, 4, 5], nose: [2, 1, 5], mouth: [5, 1, 2, 4], neck: 1, top: [5, 4, 1, 2, 7], back: [5, 2], hair: [0, 1, 2, 3, 6, 7], hairpiece: [3, 0, 0], beard: 0, cloth: 3 },
    Drow: { ears: [4, 6, 3], skin: [15, 16, 17, 24], head: [4, 1, 3], eyes: [6, 1, 9], brows: [1, 4], hair: [8, 7, 9], eye: [8, 9, 7], nose: [2, 5], mouth: [2, 5], neck: 1, top: [4, 5, 7, 1], back: [5, 2, 6], beard: 0, cloth: 3 },
    Dwarf: { head: [7, 6], skin: [2, 1, 3, 4, 6], nose: [7, 3], brows: [3, 2], eyes: [3, 10, 2], neck: 3, beard: [5, 6, 5, 3], hair: [4, 2, 3, 5, 9], top: [2, 1, 5, 4], back: [3, 1], braids: [2, 0, 3], armor: [3, 2, 0] },
    Halfling: { ears: [2], head: [2, 1], skin: [2, 1, 3, 5, 6], nose: [4, 1], eyes: [8, 4, 5], mouth: [4, 1, 8], detail: [1, 2, 0], top: [1, 2, 3], back: [3, 1, 0], hair: [2, 1, 3, 5], beard: 0, cloth: 2 },
    Gnome: { ears: [3, 6], head: [2, 3], skin: [1, 2, 3, 5], nose: [7, 4], eyes: [8, 4, 12], brows: [3, 5], hair: [8, 4, 12, 13, 15], top: [2, 3, 6], mouth: [8, 4], beard: [2, 0, 6, 4], eyewear: [2, 0, 0] },
    Goliath: { head: [6, 7], skin: [13, 14, 9, 23], detail: [0, 0, 6], mark: [4, 1, 0], ink: [1, 0], nose: [3, 2], brows: [2, 3], eyes: [3, 2], mouth: [2, 5], neck: 3, top: [0, 0, 8, 6], beard: [0, 1, 6], armor: [1, 0] },
    Orc: { ears: [2, 3], head: [6, 7], skin: [11, 10, 12, 13], tusks: [2, 1, 3], nose: [6, 3], brows: [3, 2], eyes: [3, 10, 7], neck: 3, mark: [0, 2, 1], scar: [1, 0, 2, 3], ink: [1, 2, 3], hair: [0, 1, 9], mouth: [2, 5], top: [6, 5, 8], back: 0, beard: [1, 0, 4], armor: [1, 0] },
    Tiefling: { ears: [3, 6], horns: [2, 4, 3, 5, 1], head: [4, 1, 3, 5], skin: [18, 19, 16, 22, 14, 4], eye: [10, 2, 8, 9], iris: [4, 7, 1], white: [1, 1, 0, 2], horn: [0, 1, 4], hair: [0, 1, 10, 14], mouth: [9, 1, 2], brows: [1, 2], eyes: [6, 1, 9], top: [7, 5, 2, 4], back: [5, 2, 0] },
    Dragonborn: { dragon: [1, 2, 3], skin: [25, 19, 22, 12, 24, 21, 23, 14, 5], horn: [0, 1, 3], eye: [2, 8, 10, 5], cloth: 2 },
    Aasimar: { aura: [1, 2, 3], mark: [8, 0, 5], ink: [4], skin: [4, 0, 1, 6, 7, 23], eye: [10, 9, 5], iris: [7, 1, 7], hair: [6, 7, 8], head: [1, 3, 4], top: [4, 2, 7, 1], back: [2, 5, 3], beard: 0, mouth: [5, 4] },
  },
  img = {},
  made = new Map();
let s = BASE,
  past = [],
  next = [],
  tab = "Species";
PARTS.bg = Object.keys(BG);
PARTS.species = Object.keys(KIN);

const load = (n) => (img[n] ||= new Promise((ok, no) => Object.assign(new Image(), { onload: (e) => ok(e.target), onerror: no, src: (window.PACK?.[n]) || `assets/portrait/${n}.webp` }))),
  sheet = (w, h = w) => Object.assign(document.createElement("canvas"), { width: w, height: h });
// painted once, then kept while it's in use
function keep(key, f) {
  const v = made.get(key) || f();
  made.delete(key);
  made.set(key, v);
  if (made.size > 90) made.delete(made.keys().next().value);
  return v;
}
// a grey shape filled with a colour, its light and shade on top
const tint = (n, c) =>
  keep(n + c, async () => {
    const [x, y, w, h] = BOX[n + "_f"],
      l = BOX[n],
      [f, line] = await Promise.all([load(n + "_f"), l && load(n)]),
      X = Math.min(x, l?.[0] ?? x),
      Y = Math.min(y, l?.[1] ?? y),
      o = sheet(Math.max(x + w, l ? l[0] + l[2] : 0) - X, Math.max(y + h, l ? l[1] + l[3] : 0) - Y),
      g = o.getContext("2d");
    g.drawImage(f, x - X, y - Y);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = c;
    g.fillRect(0, 0, o.width, o.height);
    g.globalCompositeOperation = "source-over";
    if (line) g.drawImage(line, l[0] - X, l[1] - Y);
    // shadows take on the colour they fall on, not grey
    const shape = sheet(o.width, o.height);
    shape.getContext("2d").drawImage(o, 0, 0);
    g.globalCompositeOperation = "color";
    g.globalAlpha = 0.45;
    g.fillRect(0, 0, o.width, o.height);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in";
    g.drawImage(shape, 0, 0);
    return { i: o, x: X, y: Y };
  });
const flat = (n) => load(n).then((i) => ({ i, x: BOX[n][0], y: BOX[n][1] }));
// one colour through a white shape (tattoos)
const dye = (n, c) =>
  keep(n + c, async () => {
    const a = await flat(n),
      o = sheet(a.i.width, a.i.height),
      g = o.getContext("2d");
    g.drawImage(a.i, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = c;
    g.fillRect(0, 0, o.width, o.height);
    return { ...a, i: o };
  });
// new cloth colours: turn every hue except the gold, leather and linen
const turn = (n, deg) =>
  !deg
    ? flat(n)
    : keep(n + deg, async () => {
        const a = await flat(n),
          o = sheet(a.i.width, a.i.height),
          g = o.getContext("2d", { willReadFrequently: true });
        g.drawImage(a.i, 0, 0);
        const p = g.getImageData(0, 0, o.width, o.height),
          d = p.data;
        for (let k = 0; k < d.length; k += 4) {
          if (!d[k + 3]) continue;
          const [r, gr, b] = [d[k], d[k + 1], d[k + 2]],
            hi = Math.max(r, gr, b),
            c = hi - Math.min(r, gr, b);
          if (!c) continue;
          const h = 60 * (hi == r ? ((gr - b) / c + 6) % 6 : hi == gr ? (b - r) / c + 2 : (r - gr) / c + 4),
            // no hard edge between cloth and trim
            m = h > 180 || h < 8 ? 1 : h < 16 ? (16 - h) / 8 : h > 75 ? 1 : h > 60 ? (h - 60) / 15 : 0;
          if (!m) continue;
          const H = ((h + deg) % 360) / 60,
            f = (n) => {
              const q = (n + H) % 6;
              return hi - c * Math.max(0, Math.min(q, 4 - q, 1));
            },
            t = [f(5), f(3), f(1)];
          for (let j = 0; j < 3; j++) d[k + j] += (t[j] - d[k + j]) * m;
        }
        g.putImageData(p, 0, 0);
        return { ...a, i: o };
      });
// a beard was painted for one jaw: slide it onto the jaw it's on now
const fit = (n, c, head) =>
  keep(n + c + head, async () => {
    const a = await tint(n, c),
      from = sheet(1024),
      o = sheet(1024),
      g = from.getContext("2d", { willReadFrequently: true }),
      R = HEADS.src,
      T = HEADS[PARTS.head[head - 1]];
    g.drawImage(a.i, a.x, a.y);
    const S = g.getImageData(0, 0, 1024, 1024).data,
      out = new ImageData(1024, 1024),
      D = out.data;
    for (let y = 480; y < 1024; y++)
      for (let x = 200; x < 820; x++) {
        const dx = x - 512,
          dy = y - 470,
          r = Math.hypot(dx, dy) || 1,
          q = ((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * (R.length - 1),
          w = q | 0,
          e = q - w,
          at = (L) => L[w] * (1 - e) + (L[w + 1] ?? L[w]) * e,
          t = at(T);
        let k = Math.min(1, Math.max(0, (r / t - 0.55) / 0.45));
        k = (r + (at(R) - t) * k * k * (3 - 2 * k)) / r;
        const X = 512 + dx * k,
          Y = 470 + dy * k,
          u = X | 0,
          v = Y | 0;
        if (u < 0 || v < 0 || u > 1022 || v > 1022) continue;
        const fx = X - u,
          fy = Y - v,
          i = (v * 1024 + u) * 4,
          W = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy],
          I = [i, i + 4, i + 4096, i + 4100],
          z = (y * 1024 + x) * 4;
        let A = 0;
        const C = [0, 0, 0];
        for (let j = 0; j < 4; j++) {
          const al = S[I[j] + 3] * W[j];
          A += al;
          for (let c = 0; c < 3; c++) C[c] += S[I[j] + c] * al;
        }
        if (A) for (let c = 0; c < 3; c++) D[z + c] = C[c] / A;
        D[z + 3] = A;
      }
    o.getContext("2d").putImageData(out, 0, 0);
    return { i: o, x: 0, y: 0 };
  });

// Draw a character. Everything is loaded first, so nothing flickers.
async function draw(cv, v, [cx, cy, size] = [0, 0, 1024], live = () => true) {
  const k = cv.width / size,
    L = (part, how) => v[part] && how(part + v[part]),
    // a dragon's head replaces the whole face and hair
    F = (part, how) => !v.dragon && L(part, how),
    eye = (n, how) => !v.dragon && how(`eyes${v.eyes}_${n}`),
    on = (c) => (n) => tint(n, c),
    jobs = {
      map: v.bg == 1 && load("map"),
      aura: L("aura", flat),
      back: F("back", on(v.hair)),
      collar: v.cloth && turn(`cloth${v.cloth}_b`, v.clothc),
      neck: v.dragon ? tint("scruff", v.skin) : L("neck", on(v.skin)),
      cloth: L("cloth", (n) => turn(n, v.clothc)),
      armor: L("armor", flat),
      neckwear: L("neckwear", flat),
      dragon: L("dragon", async (n) => {
        // four colours in one picture, so the ink goes on last
        const parts = await Promise.all([dye(n + "_f", v.skin), dye(n + "_h_f", v.horn), dye(n + "_e_f", v.eye), flat(n)]);
        return parts;
      }),
      head: F("head", on(v.skin)),
      detail: F("detail", flat),
      mark: F("mark", (n) => dye(n, v.ink)),
      scar: F("scar", flat),
      ears: F("ears", on(v.skin)),
      earrings: v.ears < 7 && F("earrings", flat),
      mouth: F("mouth", flat),
      nose: F("nose", flat),
      white: eye("w", flat),
      irisL: eye("i", (n) => tint(n, v.eye)),
      irisR: eye("i", (n) => tint(n, v.eye2 || v.eye)),
      iris: eye("p" + v.iris, flat),
      eyes: F("eyes", flat),
      brows: F("brows", on(v.hair)),
      tusks: F("tusks", on("#ead9b8")),
      beard: F("beard", (n) => fit(n, v.hair, v.head)),
      piercing: F("piercing", flat),
      eyewear: F("eyewear", flat),
      sides: F("sides", on(v.hair)),
      top: F("top", on(v.hair)),
      horns: F("horns", on(v.horn)),
      tuck: !v.dragon && v.horns && v.top && v.top != 8 && flat(`horns${v.horns}_t`),
      bangs: F("bangs", on(v.hair)),
      braids: F("braids", on(v.hair)),
      hairpiece: F("hairpiece", flat),
    },
    P = Object.fromEntries(await Promise.all(Object.entries(jobs).map(async ([n, p]) => [n, await p])));
  if (!live()) return;
  const g = cv.getContext("2d"),
    layer = () => {
      const c = sheet(cv.width).getContext("2d");
      c.setTransform(k, 0, 0, k, -cx * k, -cy * k);
      return c;
    },
    put = (c, ...names) => names.forEach((n) => P[n] && c.drawImage(P[n].i, P[n].x, P[n].y)),
    stamp = (c) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(c.canvas, 0, 0);
      g.setTransform(k, 0, 0, k, -cx * k, -cy * k);
    };
  g.setTransform(k, 0, 0, k, -cx * k, -cy * k);
  g.clearRect(0, 0, 1024, 1024);
  if (P.map) g.drawImage(P.map, 0, 0, 1024, 1024);
  else if (v.bg) {
    g.fillStyle = BG[PARTS.bg[v.bg - 1]];
    g.fillRect(0, 0, 1024, 1024);
  }
  put(g, "aura", "back", "collar", "neck", "neckwear", "cloth", "armor");
  if (v.armor) put(g, "neckwear");
  // tattoos, scales and scars stay on the skin
  const face = layer();
  put(face, "head");
  face.globalCompositeOperation = "source-atop";
  put(face, "detail");
  face.globalAlpha = 0.82;
  put(face, "mark");
  face.globalAlpha = 1;
  put(face, "scar");
  // so do stubble and a shaved head
  if (v.beard == 1) put(face, "beard");
  if (v.top == 8) put(face, "top");
  stamp(face);
  for (const a of P.dragon || []) g.drawImage(a.i, a.x, a.y);
  put(g, "ears", "earrings", "mouth", "nose");
  const eyes = layer();
  put(eyes, "white");
  if (v.white != COL.white[0]) {
    eyes.globalCompositeOperation = "source-atop";
    eyes.globalAlpha = 0.86;
    eyes.fillStyle = v.white;
    eyes.fillRect(0, 0, 1024, 1024);
    eyes.globalAlpha = 1;
    eyes.globalCompositeOperation = "source-over";
  }
  for (const [n, x] of [["irisL", 0], ["irisR", 512]]) {
    eyes.save();
    eyes.beginPath();
    eyes.rect(x, 0, 512, 1024);
    eyes.clip();
    put(eyes, n);
    eyes.restore();
  }
  put(eyes, "iris");
  stamp(eyes);
  put(g, "eyes", "brows", v.beard == 1 ? "" : "beard", "tusks", "piercing", "eyewear", "sides");
  // a circlet goes under loose hair, over smooth hair
  const under = v.hairpiece == 3 && v.top < 7 && v.top != 4;
  if (under) put(g, "hairpiece");
  put(g, v.top == 8 ? "" : "top", "horns");
  if (P.tuck) {
    // a little hair falls back over the root of each horn
    const h = layer();
    put(h, "top");
    h.globalCompositeOperation = "destination-in";
    put(h, "tuck");
    stamp(h);
  }
  put(g, "bangs", "braids");
  if (!under) put(g, "hairpiece");
}

// a random character of a species, or its plainest version
const born = (kin, wild) => {
  const v = { ...BASE, species: PARTS.species.indexOf(kin) + 1 },
    one = (a) => (Array.isArray(a) ? (wild ? pick(a) : a[0]) : a),
    any = (p, off = 0) => (Math.random() < off ? 0 : 1 + Math.floor(Math.random() * PARTS[p].length));
  if (wild) {
    Object.assign(v, { top: any("top", 0.06), back: any("back", 0.3), sides: any("sides", 0.5), bangs: any("bangs", 0.6), braids: any("braids", 0.85), beard: any("beard", 0.75), eyes: any("eyes"), brows: any("brows"), nose: any("nose"), mouth: any("mouth"), neck: any("neck"), detail: pick([0, 0, 1, 1, 2]), scar: any("scar", 0.85), mark: any("mark", 0.85), earrings: any("earrings", 0.5), piercing: any("piercing", 0.85), eyewear: any("eyewear", 0.92), hairpiece: any("hairpiece", 0.8), neckwear: any("neckwear", 0.5), cloth: any("cloth"), armor: any("armor", 0.8), clothc: pick(COL.cloth) });
    for (const c of ["hair", "eye", "ink"]) v[c] = pick(COL[c].slice(0, c == "hair" ? 9 : 8));
  }
  for (const [p, a] of Object.entries(KIN[kin])) v[p] = COL[p] && p != "cloth" ? COL[p][one(a)] : one(a);
  if (!v.top) v.bangs = v.sides = v.hairpiece = v.back = 0;
  if (v.top == 6 || v.top == 8) v.sides = v.bangs = v.back = v.hairpiece = 0; // shaved sides
  if (v.top > 3) v.bangs = 0; // these have their own
  return v;
};

let turnNo = 0;
function show(first) {
  const n = ++turnNo;
  draw($("art"), s, undefined, () => n == turnNo);
  $("undo").disabled = !past.length;
  $("redo").disabled = !next.length;
  try {
    localStorage.portrait2 = JSON.stringify(s);
  } catch {}
  options(first);
}
function set(v, keepPast) {
  if (!keepPast) (past.push(s), (next = []));
  s = v;
  show();
}
// thumbnails hide whatever would cover the part being chosen
const CLEAR = { dragon: [], head: ["beard", "braids", "sides", "back"], ears: ["sides", "braids", "eyewear"], horns: [], tusks: ["beard"], detail: ["bangs", "sides", "beard", "eyewear", "braids"], mark: ["bangs", "sides", "top", "beard", "eyewear", "braids", "hairpiece"], scar: ["bangs", "sides", "beard", "eyewear", "braids"], eyes: ["bangs", "eyewear"], iris: ["bangs", "eyewear"], brows: ["bangs", "eyewear", "sides"], nose: ["beard", "eyewear"], mouth: ["beard"], neck: ["cloth", "armor", "neckwear", "beard", "back"], cloth: ["armor", "beard"], neckwear: ["beard"], earrings: ["sides", "braids"], back: ["braids"], hairpiece: [] };
let optNo = 0;
async function options(top) {
  const box = $("opts"),
    y = box.scrollTop,
    f = document.activeElement?.dataset?.k,
    mine = ++optNo,
    thumbs = [];
  if (s.dragon && tab == "Hair") tab = "Species"; // dragons have none
  $("tabs").innerHTML = Object.keys(TABS).filter((t) => t != "Hair" || !s.dragon).map((t) => `<button class="chip ${t == tab ? "on" : ""}" data-tab="${t}" aria-pressed="${t == tab}">${t}</button>`).join("");
  const swatch = (c) =>
      c == "cloth"
        ? `<div class="sw">${COL.cloth.map((d) => `<button class="${s.clothc == d ? "on" : ""}" data-c="clothc" data-v="${d}" data-k="c${d}" aria-label="Cloth colour ${COL.cloth.indexOf(d) + 1}" style="background:hsl(${[168, 5, 232][(s.cloth || 2) - 1 ? (s.cloth == 2 ? 0 : 2) : 1] + d} 38% 32%)"></button>`).join("")}</div>`
        : `<div class="sw">${COL[c].map((x, i) => `<button class="${s[c] == x ? "on" : ""}" data-c="${c}" data-v="${x}" data-k="${c + x}" aria-label="${c} colour ${i + 1}" style="background:${x}"></button>`).join("")}<label title="Any colour"><input type="color" data-any="${c}" value="${s[c]}" aria-label="Any ${c} colour"></label></div>`,
    whites = `<h3>Eye whites</h3>${swatch("white")}`,
    eyes = `<label class="chips"><input type="checkbox" id="odd" ${s.eye2 ? "checked" : ""}> Two different eye colours</label>${s.eye2 ? swatch("eye").replace(/data-c="eye"/g, 'data-c="eye2"').replace(/class="on"/g, "").replace('data-any="eye"', 'data-any="eye2"') : ""}`;
  // a dragon's head has its own eyes, horns and scales: only their colours are left to choose
  const hidden = (p) => s.dragon && !["species", "dragon", "aura", "cloth", "armor", "neckwear", "bg"].includes(p);
  box.innerHTML = TABS[tab]
    .map(([p, name, off, c, ...crop]) => {
      if (hidden(p)) return ["skin", "horn", "eye"].includes(c) ? `<div class="grp"><h3>${{ skin: "Scale", horn: "Horn", eye: "Eye" }[c]} colour</h3>${swatch(c)}</div>` : "";
      const none = off ? `<button class="${s[p] ? "" : "on"}" data-p="${p}" data-n="0" data-k="${p}0" aria-pressed="${!s[p]}"><i>✕</i><span>None</span></button>` : "";
      return `<div class="grp"><h3>${name || "Species"}</h3>${c ? swatch(c) : ""}${c == "eye" ? eyes + (s.dragon ? "" : whites) : ""}<div class="opt">${none}${PARTS[p]
        .map((n, i) => {
          thumbs.push([p, i + 1, crop.length ? crop : [70, 0, 900]]);
          return `<button class="${s[p] == i + 1 ? "on" : ""}" data-p="${p}" data-n="${i + 1}" data-k="${p}${i + 1}" aria-pressed="${s[p] == i + 1}"><canvas width="200" height="200" aria-hidden="true"></canvas><span>${n}</span></button>`;
        })
        .join("")}</div></div>`;
    })
    .join("") || `<p>A dragon head has no ${tab.toLowerCase()} to change. Pick None under Species, Dragon head, to bring them back.</p>`;
  box.scrollTop = top ? 0 : y;
  if (f) box.querySelector(`[data-k="${f}"]`)?.focus({ preventScroll: true });
  const cv = [...box.querySelectorAll("canvas")];
  for (let i = 0; i < thumbs.length; i++) {
    const [p, n, crop] = thumbs[i];
    if (mine != optNo) return;
    const v = p == "species" ? born(PARTS.species[n - 1]) : { ...s, bg: p == "bg" ? n : 0, [p]: n };
    if (p == "species") v.bg = 0;
    for (const q of CLEAR[p] || []) v[q] = 0;
    await draw(cv[i], v, crop, () => mine == optNo);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { tab: t, p, n, c, v } = b.dataset;
  if (t) ((tab = t), options(true));
  else if (p == "species") set(born(PARTS.species[n - 1]));
  else if (p) set({ ...s, [p]: +n });
  else if (c) set({ ...s, [c]: c == "clothc" ? +v : v });
});
document.addEventListener("change", (e) => {
  const c = e.target.dataset.any;
  if (c) set({ ...s, [c]: e.target.value });
  if (e.target.id == "odd") set({ ...s, eye2: e.target.checked ? pick(COL.eye.filter((x) => x != s.eye)) : "" });
});
$("undo").onclick = () => (next.push(s), set(past.pop(), true));
$("redo").onclick = () => (past.push(s), set(next.pop(), true));
$("rand").onclick = () => set(born(pick(PARTS.species), true));
$("reset").onclick = () => set({ ...born("Human") });
$("save").onclick = async () => {
  const c = sheet(1024);
  await draw(c, s);
  c.toBlob((b) => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(b), download: "portrait.png" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
};
try {
  s = { ...BASE, ...JSON.parse(localStorage.portrait2) };
} catch {
  s = born("Elf");
}
show(true);
