// portraitInk.js: the look of every portrait. The finished picture is redrawn as sepia ink
// and cross-hatching over weathered watercolour, on old cream paper.
const PAPER = [241, 227, 199],
  SEPIA = [58, 36, 24];
// smooth random hills, the same every time; size: distance between them on the page
const hills = (seed) => {
  const at = (x, y) => {
      let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    },
    s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = s(x - i),
      v = s(y - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
};
const step = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x));
// blur by running averages, twice each way
const soft = (src, w, h, r) => {
  r = Math.max(1, Math.round(r));
  let a = src,
    b;
  for (let pass = 0; pass < 2; pass++)
    for (const [n, m, dn, dm] of [[h, w, w, 1], [w, h, 1, w]]) {
      b = new Float32Array(w * h);
      for (let i = 0; i < n; i++) {
        const o = i * dn,
          last = o + (m - 1) * dm;
        let sum = a[o] * (r + 1);
        for (let j = 1; j <= r; j++) sum += a[o + Math.min(j, m - 1) * dm];
        for (let j = 0; j < m; j++) {
          b[o + j * dm] = sum / (2 * r + 1);
          sum += (j + r + 1 < m ? a[o + (j + r + 1) * dm] : a[last]) - (j > r ? a[o + (j - r) * dm] : a[o]);
        }
      }
      a = b;
    }
  return a;
};
// the paper and the pen strokes for one size of picture; made once
const SHEETS = {};
const paperFor = (N, k, cx, cy) =>
  (SHEETS[[N, k, cx, cy]] ||= (() => {
    const make = () => new Float32Array(N * N),
      [wash, grain, pen, cross, worn] = [make(), make(), make(), make(), make()],
      [a, b, c, d, e] = [1, 2, 3, 4, 5].map(hills),
      line = (x, y, turn, gap) => {
        const p = (x * Math.cos(turn) + y * Math.sin(turn) + a(x / 90, y / 90) * 7) / gap,
          q = Math.abs(p - Math.floor(p) - 0.5) * 2; // 0 in the middle of a stroke
        return q + (b(x / 26 + Math.floor(p) * 7, y / 26) - 0.4) * 0.5; // strokes swell, thin and break off
      };
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = cx + i / k,
          y = cy + j / k,
          o = j * N + i;
        wash[o] = a(x / 130, y / 130) * 0.5 + b(x / 47, y / 47) * 0.32 + c(x / 15, y / 15) * 0.18 - 0.5;
        grain[o] = (d(x / 0.9, y / 0.9) - 0.5) * 0.7 + (e(x / 3, y / 3) - 0.5) * 0.3;
        pen[o] = line(x, y, 0.72, 3.6);
        cross[o] = line(x + 400, y, 2.15, 4);
        // edges rubbed back to the paper, and small scuffs
        const rim = Math.min(x, y, 1024 - x, 1024 - y) + (a(x / 60, y / 60) - 0.5) * 24 + (b(x / 19 + y / 60, y / 19 - x / 60) - 0.5) * 20 + (c(x / 6 + y / 11, y / 6 - x / 11) - 0.5) * 15 + (d(x / 2.2, y / 2.2) - 0.5) * 9;
        worn[o] = step(9, 1, rim) + 0.3 * step(46, 4, rim) + 0.5 * step(150, 30, rim) * step(0.8, 0.92, e(x / 9 + y / 14, y / 9 - x / 14) * 0.62 + d(x / 2.6, y / 2.6) * 0.38);
      }
    return { wash, grain, pen, cross, worn };
  })());
// a big picture is done in bits, with the page free to answer clicks in between
async function inkAndWash(cv, k, cx, cy) {
  const g = cv.getContext("2d"),
    N = cv.width,
    p = g.getImageData(0, 0, N, N),
    d = p.data,
    n = N * N,
    { wash, grain, pen, cross, worn } = paperFor(N, k, cx, cy),
    L = new Float32Array(n),
    breathe = () => N > 700 && new Promise((ok) => setTimeout(ok));
  await breathe();
  for (let i = 0, o = 0; i < n; i++, o += 4) L[i] = d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11;
  const fine = soft(L, N, N, 0.6 * k);
  await breathe();
  const near = soft(L, N, N, 2.4 * k),
    // the wide blur is made on a quarter-size copy
    Q = Math.ceil(N / 4),
    small = new Float32Array(Q * Q);
  for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) small[j * Q + i] = near[Math.min(N - 1, j * 4 + 2) * N + Math.min(N - 1, i * 4 + 2)];
  const wide = soft(small, Q, Q, 11.5 * k);
  for (let i = 0, o = 0; i < n; i++, o += 4) {
    if (i % (N * 300) == 0) await breathe();
    const l = Math.max(4, L[i]),
      crisp = 1 + ((l - near[i]) / (near[i] + 40)) * 0.35, // a little sharper than it was painted
      round = wide[((i / N) >> 2) * Q + ((i % N) >> 2)],
      w = wash[i],
      // washes: a few flat tones that run into each other, with a darker rim where one dries
      t = (near[i] + w * 34) / 34,
      f = t - Math.floor(t),
      tone = (Math.floor(t) + step(0.32, 0.68, f)) * 34 - w * 34,
      dry = Math.max(0, 1 - Math.abs(f - 0.34) / 0.12) * 0.035,
      flat = 1 + (tone / Math.max(8, near[i]) - 1) * 0.2,
      // how much darker than its surroundings: that's where the hatching goes
      shade = (round * 0.97 - near[i]) / (round + 30),
      h1 = step(0.05, 0.4, shade) * 0.95,
      h2 = step(0.2, 0.5, shade) * 0.85,
      hatch = Math.max(h1 && step(h1 + 0.12, h1 - 0.12, pen[i]) * 0.4, h2 && step(h2 + 0.12, h2 - 0.12, cross[i]) * 0.36),
      line = step(3, 30, near[i] - fine[i]) * 0.5,
      ink = Math.min(0.94, Math.max(line, hatch * step(6, 60, near[i]))),
      pale = Math.min(0.9, 0.05 + Math.max(0, w) * 0.3 + worn[i] * 0.55), // thin paint lets the paper through
      m = Math.min(1.25, flat) * crisp * (1 - dry) * (1 + grain[i] * 0.12);
    for (let c = 0; c < 3; c++) {
      let x = (l + (d[o + c] - l) * 0.68) * m; // muted
      x = (x * (PAPER[c] + 14)) / 255 + 9;
      x += (PAPER[c] * (1 + grain[i] * 0.08) - x) * pale;
      d[o + c] = x + (SEPIA[c] - x) * ink;
    }
  }
  g.putImageData(p, 0, 0);
}
