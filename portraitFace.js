// portraitFace.js: the eyes and the makeup, drawn from curves. Every eye shape
// has its pupil in the same place; only the lids around it change.
const EYE = { x: 74, y: 459 }, // from the middle of the face, and down the page
  // corners, top and bottom of the opening (from the pupil, outward is +x), iris size,
  // how far the fold is above the lid, how heavy the lash line is
  LIDS = [
    ["Almond", [-27, 5], [31, 0], [-1, -12.5], [4, 9.5], 13, 8, 3.6],
    ["Upturned", [-27, 6], [34, -8], [4, -13], [0, 9], 13, 7, 3.8],
    ["Hooded", [-27, 4], [31, 2], [0, -9.5], [3, 9], 13, 4, 3.8],
    ["Doe", [-27, 6], [31, 2], [0, -16], [2, 12.5], 15, 8, 4.0],
    ["Sly", [-29, 6], [34, -7], [6, -8.5], [0, 7], 12.6, 6, 3.8],
    ["Tired", [-26, 4], [31, 5], [-2, -8.5], [3, 10], 13, 10, 3.4],
    ["Soft", [-26, 3], [30, 2], [0, -11], [2, 9], 13, 0, 3.8],
    ["Fierce", [-29, 8], [34, -5], [10, -10.5], [-2, 8], 13, 5, 4.6],
    ["Gentle", [-26, 2], [31, 7], [-2, -12.5], [6, 11], 13.4, 9, 3.4],
    ["Wide", [-27, 4], [31, 1], [0, -17], [2, 13.5], 13, 7, 3.6],
    ["Narrow", [-28, 3], [33, -2], [2, -7.5], [2, 6.5], 12.6, 5, 3.6],
    ["Wise", [-26, 4], [31, 5], [-1, -10.5], [3, 9.5], 13, 10, 3.2],
  ];
PARTS.eyes = LIDS.map((e) => e[0]);
Object.assign(PARTS, {
  shadow: ["Soft lid", "Smoky", "Winged", "Cut crease", "Sunset", "Under-eye"],
  liner: ["Thin", "Wing", "Cat eye", "Kohl", "Graphic", "Fae dots"],
  lash: ["Light", "Long", "Doll"],
  lips: ["Sheer", "Matte", "Glossy", "Dark edge"],
  blush: ["Cheeks", "Sun-kissed", "Draped", "Contour", "Cold nose"],
});
const lerp = (a, b, k) => a + (b - a) * k,
  lift = ([x, y], dx, dy) => [x + dx, y + dy];
// both eyes: f draws the one on the right, and again mirrored on the left
const both = (c, f) => {
  for (const z of [1, -1]) {
    c.save();
    c.translate(512 + z * EYE.x, EYE.y);
    c.scale(z, 1);
    f(z);
    c.restore();
  }
};
// one lid, corner to corner through its highest (or lowest) point
const arc = (c, a, m, b) => {
  const t = Math.sign(b[0] - a[0]);
  c.bezierCurveTo(lerp(a[0], m[0], 0.3), lerp(a[1], m[1], 0.72), m[0] - 9 * t, m[1], m[0], m[1]);
  c.bezierCurveTo(m[0] + 11 * t, m[1], lerp(b[0], m[0], 0.32), lerp(b[1], m[1], 0.66), b[0], b[1]);
};
const opening = (c, [, a, b, up, lo]) => {
  c.beginPath();
  c.moveTo(...a);
  arc(c, a, up, b);
  arc(c, b, lo, a);
  c.closePath();
};
// a line that is thick in the middle and thin at both ends
const crescent = (c, a, m, b, thick) => {
  const P = [],
    seg = (p, q, r, s, t) => [0, 1].map((i) => (1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * q[i] + 3 * (1 - t) * t * t * r[i] + t ** 3 * s[i]);
  for (let i = 0; i <= 12; i++) P.push(seg(a, [lerp(a[0], m[0], 0.3), lerp(a[1], m[1], 0.72)], [m[0] - 9, m[1]], m, i / 12));
  for (let i = 1; i <= 12; i++) P.push(seg(m, [m[0] + 11, m[1]], [lerp(b[0], m[0], 0.32), lerp(b[1], m[1], 0.66)], b, i / 12));
  c.beginPath();
  P.forEach((p) => c.lineTo(...p));
  P.reverse().forEach(([x, y], i) => c.lineTo(x, y - thick * Math.sin((Math.PI * Math.min(1, (24 - i) / 24 + 0.02)) ** 1) ** 0.6 * (0.55 + 0.45 * ((24 - i) / 24))));
  c.closePath();
  c.fill();
};
// soft brushwork: only the shadow of a shape that is itself off the page
const airbrush = (c, colour, blur, f) => {
  const k = Math.abs(c.getTransform().d),
    z = Math.sign(c.getTransform().a);
  c.save();
  Object.assign(c, { fillStyle: "#000", strokeStyle: "#000", shadowColor: colour, shadowBlur: blur * k * 1.5, shadowOffsetX: 6000 });
  const m = c.getTransform();
  c.setTransform(m.a, m.b, m.c, m.d, m.e - 6000, m.f);
  f(c, z);
  c.restore();
};
const rgba = (c, a) => `rgba(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))},${a})`,
  oval = (c, x, y, rx, ry, turn = 0) => (c.beginPath(), c.ellipse(x, y, rx, ry, turn, 0, 7), c.fill());
// the shape of the skin round the eye, as light and shade on the grey face
function lids(c, n) {
  const e = LIDS[n - 1],
    [, a, b, up, lo, , fold] = e;
  c.save();
  c.globalCompositeOperation = "source-atop";
  both(c, () => {
    const dark = (k) => `rgba(20,20,20,${k})`;
    airbrush(c, dark(0.42), 8, () => oval(c, -33, -14, 11, 16, 0.3));
    airbrush(c, dark(0.3), 6, () => crescent(c, lift(a, -4, -6), lift(up, 0, -fold - 2), lift(b, 10, -6), 9));
    airbrush(c, dark(0.3), 5, () => crescent(c, lift(a, 0, 5), lift(lo, 0, 9), lift(b, 2, 6), 5));
    airbrush(c, "rgba(255,255,255,.35)", 3, () => crescent(c, lift(a, 6, 4), lift(lo, 0, 6), lift(b, -6, 4), 2.5));
    if (fold) {
      airbrush(c, dark(0.35), 2.2, () => crescent(c, lift(a, 2, -3), lift(up, 0, -fold), lift(b, 5, -fold * 0.5), 3));
      c.fillStyle = dark(0.72);
      crescent(c, lift(a, 4, -3), lift(up, 0, -fold), lift(b, 4, -fold * 0.55), 1.5);
    }
    c.fillStyle = dark(0.55);
    crescent(c, a, lift(lo, 0, 1.6), b, 1.5);
    if (n == 12) {
      // laughter lines
      c.strokeStyle = dark(0.4);
      c.lineWidth = 1.1;
      c.lineCap = "round";
      for (const [y, q] of [[-4, -8], [2, 0], [8, 7]]) {
        c.beginPath();
        c.moveTo(38, y);
        c.quadraticCurveTo(45, y + q * 0.3, 52, y + q);
        c.stroke();
      }
    }
  });
  c.restore();
}
// what is painted on the skin round the eyes and cheeks
function makeup(c, v) {
  const [, a, b, up, lo, , fold] = LIDS[v.eyes - 1],
    k = v.shadowc,
    deep = mix(k, "#000000", 0.45),
    lid = (more, side = 0) => crescent(c, lift(a, 0, -1), lift(up, 0, 0), lift(b, 3 + side, -2 - side * 0.7), fold + more);
  if (v.blush) {
    const col = v.blushc || mix(v.skin, "#e0303c", 0.5),
      at = (x, y, rx, ry, turn, al, blur) => airbrush(c, rgba(col, al), blur, () => oval(c, x, y, rx, ry, turn));
    for (const z of [-1, 1]) {
      if (v.blush == 1) at(512 + z * 97, 553, 30, 13, z * -0.4, 0.5, 15);
      if (v.blush == 2) at(512 + z * 70, 540, 40, 11, z * -0.1, 0.45, 13);
      if (v.blush == 3) at(512 + z * 118, 505, 13, 42, z * 0.6, 0.5, 14);
      if (v.blush == 4) at(512 + z * 112, 590, 12, 38, z * 0.75, 0.5, 12);
    }
    if (v.blush == 2) at(512, 536, 22, 9, 0, 0.45, 9);
    if (v.blush == 5) at(512, 556, 15, 10, 0, 0.55, 8);
  }
  both(c, () => {
    if (v.shadow == 1) airbrush(c, rgba(k, 0.8), 3, () => lid(5));
    if (v.shadow == 2) {
      airbrush(c, rgba(k, 0.75), 8, () => lid(13, 5));
      airbrush(c, rgba(k, 0.6), 5, () => crescent(c, lift(a, 0, 2), lift(lo, 0, 9), lift(b, 5, 1), 7));
      airbrush(c, rgba(deep, 0.75), 3.5, () => lid(3, 2));
    }
    if (v.shadow == 3) airbrush(c, rgba(k, 0.85), 4, () => {
      c.beginPath();
      c.moveTo(...a);
      arc(c, a, up, b);
      c.quadraticCurveTo(46, b[1] - 6, 60, -26);
      c.quadraticCurveTo(28, -30, up[0], up[1] - fold - 8);
      c.quadraticCurveTo(-18, up[1] - 5, ...a);
      c.fill();
    });
    if (v.shadow == 4) {
      airbrush(c, rgba(deep, 0.7), 4, () => crescent(c, lift(a, 2, -4), lift(up, 0, -fold), lift(b, 9, -6), 8));
      airbrush(c, rgba(k, 0.95), 0.8, () => lid(0.5));
    }
    if (v.shadow == 5) {
      airbrush(c, rgba(mix(k, "#ffd9a0", 0.5), 0.55), 8, () => lid(17, 8));
      airbrush(c, rgba(k, 0.8), 4, () => lid(6, 4));
    }
    if (v.shadow == 6) airbrush(c, rgba(k, 0.75), 4, () => crescent(c, lift(a, 0, 3), lift(lo, 0, 11), lift(b, 4, 2), 9));
    if (v.liner == 6) {
      c.fillStyle = v.linerc;
      [[-9, 19, 1.7], [0, 21.5, 2.4], [9, 20.5, 1.9], [17.5, 17, 1.4]].forEach(([x, y, r]) => oval(c, x, y + lo[1] - 9, r, r));
    }
    // one dark bag under a tired eye
  });
}
// the bag is part of the skin, so it goes under the light and shade
function bags(c, v) {
  const [, a, b, , lo] = LIDS[v.eyes - 1];
  if (v.eyes == 6) both(c, () => airbrush(c, rgba(mix(v.skin, "#43203f", 0.72), 0.9), 5, () => crescent(c, lift(a, 3, 5), lift(lo, -2, 14), lift(b, -3, 4), 11)));
}
// whites and iris
function eyeballs(c, v) {
  const e = LIDS[v.eyes - 1],
    [, a, , up, lo, r] = e;
  both(c, (z) => {
    opening(c, e);
    c.save();
    c.clip();
    c.fillStyle = v.white == COL.white[0] ? "#dccfbe" : v.white;
    c.fillRect(-60, -40, 120, 80);
    // the ball is round: darker towards the corners
    airbrush(c, "rgba(90,60,70,.5)", 5, () => (oval(c, a[0] - 3, a[1], 9, 12), oval(c, e[2][0] + 4, e[2][1], 9, 12)));
    airbrush(c, "rgba(190,90,80,.55)", 2.5, () => oval(c, a[0] + 1, a[1], 4, 3));
    const col = z < 0 ? v.eye : v.eye2 || v.eye,
      g = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
    g.addColorStop(0, mix(col, "#000000", 0.25));
    g.addColorStop(0.55, col);
    g.addColorStop(0.78, mix(col, "#ffffff", 0.12));
    g.addColorStop(0.9, mix(col, "#0a0608", 0.45));
    g.addColorStop(1, mix(col, "#0a0608", 0.8));
    c.fillStyle = g;
    oval(c, 0, 0, r, r);
    // strokes of light and dark round the pupil
    c.lineWidth = 0.8;
    for (let i = 0; i < 26; i++) {
      const t = (i / 26) * 6.283 + (i % 3) * 0.05,
        far = r * (0.68 + (i % 4) * 0.05);
      c.strokeStyle = i % 2 ? rgba(mix(col, "#ffffff", 0.6), 0.5) : rgba(mix(col, "#000000", 0.6), 0.4);
      c.beginPath();
      c.moveTo(Math.cos(t) * r * 0.36, Math.sin(t) * r * 0.36);
      c.lineTo(Math.cos(t) * far, Math.sin(t) * far);
      c.stroke();
    }
    airbrush(c, rgba(mix(col, "#ffffff", 0.7), 0.5), 1.6, () => crescent(c, [-r * 0.6, r * 0.35], [0, r * 0.75], [r * 0.6, r * 0.35], r * 0.2));
    c.restore();
  });
}
// the lid's shadow on the eye, the lash line, and any liner and lashes on it
function lashes(c, v) {
  const e = LIDS[v.eyes - 1],
    [, a, b, up, lo, , fold, line] = e;
  both(c, () => {
    c.save();
    opening(c, e);
    c.clip();
    airbrush(c, "rgba(30,12,20,.75)", 2.4, () => crescent(c, lift(a, -4, 0), lift(up, 0, 3.5), lift(b, 4, 0), 9));
    c.restore();
    c.fillStyle = "#1e1312";
    crescent(c, lift(a, -1, 0.5), up, lift(b, 2, -0.5), line);
    c.fillStyle = v.linerc;
    if (v.liner && v.liner < 6) crescent(c, lift(a, -1, 0.5), lift(up, 0, 0.6), lift(b, 3, -1), [0, 3.6, 4, 5, 4.2, 4][v.liner]);
    const wing = (x, y, low) => {
      c.beginPath();
      c.moveTo(b[0] - 11, lerp(b[1], up[1], 0.42) - 1.5);
      c.quadraticCurveTo(b[0] - 1, b[1] - 4, b[0] + x, b[1] - y);
      c.quadraticCurveTo(b[0] + 3, b[1] + low, b[0] - 5, b[1] + low);
      c.fill();
    };
    if (v.liner == 2) wing(12, 9, 0.5);
    if (v.liner == 3) {
      wing(18, 14, 1.5);
      c.beginPath();
      c.moveTo(a[0] - 8, a[1] + 4);
      c.quadraticCurveTo(a[0] + 2, a[1] - 3, a[0] + 9, a[1] - 5);
      c.lineTo(a[0] + 5, a[1] + 1);
      c.fill();
    }
    if (v.liner == 4) {
      airbrush(c, rgba(v.linerc, 0.85), 2, () => crescent(c, lift(a, -1, 0), lift(up, 0, 0), lift(b, 5, -1), 6));
      airbrush(c, rgba(v.linerc, 0.85), 1.6, () => crescent(c, lift(a, 0, 1), lift(lo, 0, 4), lift(b, 4, 0), 3.5));
    }
    if (v.liner == 5) {
      wing(16, 12, 0.5);
      crescent(c, lift(a, 8, -fold - 3), lift(up, 3, -fold - 3), lift(b, 15, -20), 2);
    }
    if (v.lash) {
      const n = [0, 9, 12, 13][v.lash],
        long = [0, 5, 8.5, 9][v.lash],
        hair = (x, y, dx, dy, w) => {
          c.beginPath();
          c.moveTo(x - w, y);
          c.quadraticCurveTo(x + dx * 0.25, y + dy * 0.7, x + dx, y + dy);
          c.quadraticCurveTo(x + dx * 0.35 + w, y + dy * 0.45, x + w, y);
          c.fill();
        };
      c.fillStyle = v.lashc;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          x = lerp(-14, b[0] + 1, t),
          [p, m, q] = x < up[0] ? [a, up, (x - a[0]) / (up[0] - a[0])] : [b, up, (b[0] - x) / (b[0] - up[0])],
          y = p[1] + (m[1] - p[1]) * (1 - (1 - Math.max(0, q)) ** 2.1) - line * 0.6,
          len = long * (0.55 + 0.45 * t);
        hair(x, y, lerp(-0.1, 0.95, t) * len, -len * lerp(1, 0.75, t), 0.75);
      }
      if (v.lash == 3)
        for (let i = 0; i < 7; i++) {
          const t = i / 6,
            x = lerp(-6, b[0] - 5, t);
          hair(x, lo[1] + 1 - (Math.abs(x - lo[0]) / 26) ** 2 * (lo[1] - b[1]) * 0.75, lerp(0, 0.6, t) * 4.5, 4.2, 0.6);
        }
    }
  });
}
// lips: their own colour, or lipstick over it
function lipstick(c, v, lips, box) {
  c.drawImage(lips, box[0], box[1]);
  if (v.lips < 3 || !v.lips) return;
  const [x, y, w, h] = box;
  c.globalCompositeOperation = "source-atop";
  if (v.lips == 3) {
    airbrush(c, "rgba(255,255,255,.75)", 2, () => oval(c, x + w * 0.5, y + h * 0.72, w * 0.17, h * 0.05));
    airbrush(c, "rgba(255,255,255,.5)", 1.5, () => (oval(c, x + w * 0.4, y + h * 0.2, w * 0.06, h * 0.035), oval(c, x + w * 0.6, y + h * 0.2, w * 0.06, h * 0.035)));
  }
  if (v.lips == 4) airbrush(c, rgba(mix(v.lipc, "#ffd0c8", 0.55), 0.8), 6, () => oval(c, x + w / 2, y + h * 0.52, w * 0.22, h * 0.26));
  c.globalCompositeOperation = "source-over";
}
