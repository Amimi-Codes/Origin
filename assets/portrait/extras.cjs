// Draws the markings and accessories that weren't painted, and tidies the hair.
// node extras.cjs <folder with parts.js>   (needs playwright; run it after human.py)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const DIR = process.argv[2] || __dirname, C = 511;
const f = (n) => +n.toFixed(1), R = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const both = (s) => s + `<g transform="translate(${2 * C},0) scale(-1,1)">${s}</g>`;
const at = (x, y, s, turn = 0, k = 1) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(turn)}) scale(${k})">${s}</g>`;
const P = (d, a = "") => `<path d="${d}" ${a}/>`, O = (x, y, r, a = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${a}/>`;
const star = (x, y, r, n = 4, inner = 0.28, turn = 0) => P("M" + Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + turn, q = i % 2 ? r * inner : r; return f(x + Math.sin(a) * q) + "," + f(y - Math.cos(a) * q); }).join("L") + "Z");
const range = (n) => [...Array(n).keys()];
// a line that is thick in the middle and thin at the ends, through points
const taper = (p, w) => { const q = []; for (let i = 0; i < p.length - 1; i++) for (let t = 0; t < 1; t += 0.1) { const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]]; q.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } q.push(p.at(-1)); const s = (side) => q.map(([x, y], i) => { const [u, v] = [q[Math.max(0, i - 1)], q[Math.min(q.length - 1, i + 1)]], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, h = (side * w * Math.sin((Math.PI * (i + 0.6)) / (q.length + 0.2)) ** 0.7) / 2; return f(x - ((v[1] - u[1]) / l) * h) + "," + f(y + ((v[0] - u[0]) / l) * h); }); return P("M" + [...s(1), ...s(-1).reverse()].join("L") + "Z"); };

// ---- markings: one flat grey, the ink colour is added later ----
const eyeX = 74, eyeY = 459;
const MARKS = {
  Sun: O(C, 352, 12) + `<circle cx="${C}" cy="352" r="19" fill="none" stroke="#808080" stroke-width="3"/>` + range(16).map((i) => at(C, 352, P(i % 2 ? "M-2.4,-25L0,-38L2.4,-25Z" : "M-4,-25Q3,-38 -1,-52Q8,-38 4,-25Z"), i * 22.5)).join("") + both(range(5).map((i) => { const a = -0.75 + i * 0.375; return at(C - eyeX + Math.sin(a) * 40, eyeY + 6 + Math.cos(a) * 34, P("M-3,0L0,17L3,0Z"), (-a * 180) / Math.PI); }).join("")),
  "Tear lines": both([[-17, 62], [-2, 128], [13, 84]].map(([x, l]) => P(`M${C - eyeX + x - 3.4},${eyeY + 21}Q${C - eyeX + x - 2.5},${eyeY + 21 + l * 0.6} ${C - eyeX + x - 3.6},${eyeY + 16 + l}a3.8,5.5 0 0 0 7.4,0Q${C - eyeX + x + 2.6},${eyeY + 21 + l * 0.6} ${C - eyeX + x + 3.4},${eyeY + 21}Z`)).join("")) + P(`M${C - 3},640L${C},690L${C + 3},640Z`),
  Constellation: (() => { const p = [[389, 548], [420, 518], [452, 536], [484, 506], [C, 482], [541, 508], [575, 526], [606, 497], [634, 520]], q = [[606, 497], [634, 452], [622, 404], [590, 372], [556, 352]]; return [p, q].map((l) => `<polyline points="${l}" fill="none" stroke="#808080" stroke-width="1.5" stroke-dasharray="9 5"/>`).join("") + [...p, ...q].map(([x, y], i) => star(x, y, i % 3 ? 9 : 16)).join("") + [[405, 570], [440, 562], [560, 556], [596, 545], [610, 430], [570, 390], [530, 372]].map(([x, y]) => O(x, y, 1.8)).join(""); })(),
  Flames: both([[384, 566, 62, 1.15, 2], [398, 622, 92, 1.3, 14], [424, 662, 84, 1.25, 20], [456, 690, 58, 1.05, 30], [410, 560, 30, 0.7, 14], [440, 600, 26, 0.6, 24]].map(([x, y, l, k, a]) => at(x, y, P(`M-9,4C-19,${-l * 0.2} -10,${-l * 0.42} -4,${-l * 0.55}C2,${-l * 0.7} 0,${-l * 0.86} -7,${-l}C10,${-l * 0.86} 15,${-l * 0.58} 11,${-l * 0.36}C20,${-l * 0.42} 20,${-l * 0.5} 19,${-l * 0.6}C27,${-l * 0.3} 20,-4 7,6C12,-8 9,${-l * 0.24} 2,${-l * 0.32}C2,${-l * 0.2} -5,-12 -9,4Z`), a, k)).join("")) + at(C, 372, P("M-2,0C-24,-8 -26,-34 -11,-48C-10,-40 -7,-37 -4,-36C-8,-54 0,-68 11,-78C8,-62 25,-48 24,-24C23,-9 13,0 2,0C10,-8 11,-20 2,-30C1,-20 -9,-14 -2,0Z")),
  Waves: both([[372, 520, 1], [384, 566, 0.92], [402, 612, 0.8]].map(([x, y, k]) => at(x, y, taper([[-8, 34], [2, 10], [24, -8], [50, -6], [62, 12], [54, 26], [40, 24], [39, 13], [46, 10]], 10) + taper([[0, 42], [12, 24], [27, 14], [31, 30], [48, 38], [70, 28]], 5), 0, k)).join("") + taper([[C - 4, 352], [C - 14, 338], [C - 34, 332], [C - 52, 344], [C - 47, 357], [C - 38, 352]], 7)) + P(`M${C},318C${C + 12},326 ${C + 11},346 ${C},350C${C - 11},346 ${C - 12},326 ${C},318Z`) + [368, 380].map((y, i) => O(C, y, 3.6 - i)).join(""),
  Thorns: (() => { const p = [[584, 300], [604, 366], [634, 404], [652, 456], [628, 512], [638, 560], [604, 600], [612, 648], [574, 690], [590, 748], [562, 812]]; return taper(p, 9) + p.slice(1, -1).map(([x, y], i) => at(x, y, P("M-6,2C-2,-6 2,-10 6,-19C7,-9 8,-3 6,3Z"), i % 2 ? -75 : 70, 1.15) + at((x + p[i][0]) / 2, (y + p[i][1]) / 2, P("M-5,2C-2,-5 1,-8 4,-15C6,-7 7,-2 5,3Z"), i % 2 ? 95 : -95)).join("") + [[646, 486, 60], [598, 622, 40]].map(([x, y, a]) => at(x, y, P("M0,0C-12,-8 -12,-24 0,-34C12,-24 12,-8 0,0Z"), a, 0.72)).join(""); })(),
  "Third eye": P(`M${C - 40},352Q${C},318 ${C + 40},352Q${C},386 ${C - 40},352ZM${C - 30},352Q${C},377 ${C + 30},352Q${C},327 ${C - 30},352Z`, 'fill-rule="evenodd"') + `<circle cx="${C}" cy="352" r="11" fill="none" stroke="#808080" stroke-width="3.4"/>` + O(C, 352, 5) + range(7).map((i) => at(C, 366, P("M-2.2,-44L0,-62L2.2,-44Z"), (i - 3) * 19)).join("") + [388, 400, 411].map((y, i) => O(C, y, 4 - i)).join("") + both([0, 1, 2].map((i) => O(C - eyeX, 492 + i * 13, 4 - i)).join("")),
  Handprint: (() => { const fin = (x, y, l, a, w) => at(x, y, P(`M${-w},0C${-w - 2},${-l * 0.4} ${-w + 1},${-l * 0.6} ${-w},${-l + 12}C${-w},${-l - 5} ${w},${-l - 5} ${w},${-l + 12}C${w - 1},${-l * 0.6} ${w + 2},${-l * 0.4} ${w},0Z`), a); return at(613, 560, P("M-46,-2C-44,-20 40,-24 46,-4C50,34 38,74 4,78C-28,76 -48,40 -46,-2Z") + fin(-37, 6, 146, -15, 10) + fin(-13, -2, 172, -5, 11) + fin(12, -2, 164, 5, 10.5) + fin(36, 6, 122, 15, 9) + fin(-30, 46, 76, -52, 12.5), 5, 0.86); })(),
  "Eye band": P(`M348,430C400,418 460,428 ${C},424C566,430 620,416 674,430L676,488C640,500 618,486 604,494L602,528L597,494C560,500 540,486 ${C},490C482,488 464,502 436,494L432,548L426,496L418,494L415,520L410,494C384,500 366,488 346,490Z`),
  Dots: both(range(7).map((i) => { const a = -1.25 + i * 0.42; return O(C - eyeX + Math.sin(a) * 45, eyeY + 6 + Math.cos(a) * 38, i % 2 ? 2.6 : 4); }).join("") + range(6).map((i) => O(C - 34 - i * 17, 400 - Math.sin((i / 5) * Math.PI) * 13 + i * 2, 3.6 - i * 0.25)).join("")) + [306, 322, 340, 360, 382].map((y, i) => O(C, y, 2.4 + i * 0.8)).join("") + [658, 672, 687].map((y, i) => O(C, y, 4.2 - i)).join(""),
  Frost: at(C, 346, range(6).map((i) => at(0, 0, P("M-1.8,0L-1.8,-38L0,-46L1.8,-38L1.8,0Z") + P("M0,-14L-11,-25L-9,-27L0,-18L9,-27L11,-25Z") + P("M0,-26L-8,-34L-6,-36L0,-30L6,-36L8,-34Z"), i * 60)).join("")) + both([[366, 408, 70, 62], [370, 500, 66, 104], [378, 536, 64, 122], [390, 572, 48, 140]].map(([x, y, l, a]) => at(x, y, P(`M-2.6,0L0,${-l}L2.6,0Z`) + [0.3, 0.52, 0.72].map((t) => P(`M0,${f(-l * t)}L${f(-l * 0.2 * (1.2 - t))},${f(-l * (t + 0.2))}L0,${f(-l * (t + 0.05))}L${f(l * 0.2 * (1.2 - t))},${f(-l * (t + 0.2))}Z`)).join(""), a)).join("")),
  Skull: both(P("M400,452C396,420 420,404 450,408C478,410 492,428 488,456C486,486 466,500 440,498C414,496 402,480 400,452Z") + P("M506,538C498,546 490,560 494,572C500,572 506,566 508,558Z") + P("M382,540C400,556 420,574 428,604C414,606 396,590 388,572Z") + P(`M${C},606L436,601C428,600 420,596 414,590C420,604 428,608 436,609L${C},614Z`) + range(5).map((i) => P(`M${C - 8 - i * 17},${582 + i}L${C - 6 - i * 17},${634 - i * 3}L${C - 4 - i * 17},${582 + i}Z`)).join("")),
  Web: (() => { const o = [664, 424], A = [118, 140, 162, 184, 206].map((d) => (d * Math.PI) / 180), L = [150, 148, 128, 118, 100], pt = (i, t) => [f(o[0] + Math.cos(A[i]) * L[i] * t), f(o[1] + Math.sin(A[i]) * L[i] * t)]; return A.map((_, i) => `<path d="M${o}L${pt(i, 1)}" stroke="#808080" stroke-width="2.4"/>`).join("") + [0.28, 0.48, 0.68, 0.9].map((t) => range(4).map((i) => { const [a, b, m] = [pt(i, t), pt(i + 1, t), [0, 1].map((k) => (pt(i, t * 0.82)[k] + pt(i + 1, t * 0.82)[k]) / 2)]; return `<path d="M${a}Q${m} ${b}" fill="none" stroke="#808080" stroke-width="2"/>`; }).join("")).join("") + `<path d="M594,556L594,606" stroke="#808080" stroke-width="1.4"/>` + `<ellipse cx="594" cy="618" rx="6" ry="8"/>` + O(594, 607, 4) + both("").concat([-1, 1].map((s) => [[-6, -9], [-1, -13], [5, -12], [11, -8]].map(([y, w]) => `<path d="M594,${612 + y * 0.6}q${s * -w * 0.6},${-6 + y * 0.6} ${s * -w * 1.2},${y}" fill="none" stroke="#808080" stroke-width="1.5"/>`).join("")).join("")); })(),
};

// ---- things made of something ----
const INK = 'stroke="#25170f" stroke-width="1.5" stroke-linejoin="round"', G = 'fill="url(#gold)" ' + INK, thin = INK.replace("1.5", "1");
const DEFS = `<defs>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc98"/><stop offset=".35" stop-color="#c79a4c"/><stop offset=".7" stop-color="#84602a"/><stop offset="1" stop-color="#4f3718"/></linearGradient>
<radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fbeab4"/><stop offset=".4" stop-color="#c0934a"/><stop offset="1" stop-color="#4a3215"/></radialGradient>
<radialGradient id="pearl" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf6"/><stop offset=".5" stop-color="#e2d8c6"/><stop offset=".85" stop-color="#a39580"/><stop offset="1" stop-color="#7b6c5a"/></radialGradient>
<radialGradient id="wood" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#b07c48"/><stop offset=".5" stop-color="#74492a"/><stop offset="1" stop-color="#321d10"/></radialGradient>
<linearGradient id="bone" x1="0" x2="1" y2=".4"><stop offset="0" stop-color="#f4ead0"/><stop offset=".6" stop-color="#d2bf98"/><stop offset="1" stop-color="#8d7752"/></linearGradient>
<linearGradient id="gem" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2a8f2"/><stop offset=".4" stop-color="#8a4fc4"/><stop offset="1" stop-color="#3a1a62"/></linearGradient>
<linearGradient id="plume" x1="0" x2="1"><stop offset="0" stop-color="#16505a"/><stop offset=".5" stop-color="#3f97a0"/><stop offset="1" stop-color="#1b5f69"/></linearGradient>
<linearGradient id="cloth" x1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8343a"/><stop offset=".45" stop-color="#8a2430"/><stop offset="1" stop-color="#4c101c"/></linearGradient>
<linearGradient id="hide" x1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5e3a"/><stop offset=".5" stop-color="#64401f"/><stop offset="1" stop-color="#3a2210"/></linearGradient>
<linearGradient id="glass" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#53606c" stop-opacity=".72"/><stop offset=".5" stop-color="#1c222b" stop-opacity=".9"/><stop offset="1" stop-color="#0f1218" stop-opacity=".94"/></linearGradient>
<linearGradient id="clear" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f4f2" stop-opacity=".5"/><stop offset=".5" stop-color="#a9cfd0" stop-opacity=".16"/><stop offset="1" stop-color="#6fa0a8" stop-opacity=".3"/></linearGradient>
<filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence baseFrequency=".09" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.8" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="worn" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence baseFrequency=".035" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".09 .16" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.9"/><feComposite in="d" operator="in"/></filter>
<filter id="grain" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency=".05" numOctaves="2" seed="2" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="8"/><feColorMatrix values=".5 0 0 0 .72 .5 0 0 0 .72 .5 0 0 0 .72 0 0 0 0 1"/><feBlend in="d" mode="multiply"/><feComposite in2="d" operator="in"/></filter></defs>`;
const ball = (x, y, r, kind = "ball") => O(x, y, r, `fill="url(#${kind})" ${r > 4 ? INK : thin}`);
// links along a curve: q(t) gives the point
const along = (q, n, how) => range(n + 1).map((i) => { const [x, y] = q(i / n), [a, b] = [q(Math.max(0, i / n - 0.01)), q(Math.min(1, i / n + 0.01))]; return how(x, y, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, i); }).join("");
const chain = (q, n, k = 1) => along(q, n, (x, y, a, i) => at(x, y, `<ellipse rx="${4.6 * k}" ry="${(i % 2 ? 1.3 : 2.9) * k}" fill="${i % 2 ? "#b98d45" : "none"}" stroke="#2b1b10" stroke-width="${2.9 * k}"/><ellipse rx="${4.6 * k}" ry="${(i % 2 ? 1.3 : 2.9) * k}" fill="none" stroke="#cfa556" stroke-width="${1.7 * k}"/>`, a));
const line = (q, w, col = "#5a361d") => { const d = "M" + range(41).map((i) => q(i / 40).map(f)).join("L"); return `<path d="${d}" fill="none" stroke="#25170f" stroke-width="${w + 2.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="${w * 0.35}" stroke-dasharray="3 4" transform="translate(-1,-1)"/>`; };
const feather = (l, w, id = "plume") => { const s = range(15).map((i) => { const t = i / 14, y = 8 + t * (l - 12), h = w * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) ** 0.75; return [-1, 1].map((k) => `<path d="M0,${f(y - 5)}Q${f(k * h * 0.6)},${f(y + 1)} ${f(k * h)},${f(y + 9)}" fill="none" stroke="#0c2b31" stroke-opacity=".5" stroke-width=".9"/>`).join(""); }).join(""); return P(`M0,4C${-w * 1.2},${l * 0.22} ${-w * 1.15},${l * 0.7} 0,${l}C${w * 1.15},${l * 0.72} ${w * 1.2},${l * 0.26} 0,4ZM${-w * 0.9},${l * 0.52}L${-w * 0.35},${l * 0.5}L${-w * 0.86},${l * 0.6}Z`, `fill="url(#${id})" fill-rule="evenodd" ${thin}`) + s + `<path d="M0,0L0,${l - 4}" stroke="#e9dcba" stroke-width="1.6"/><path d="M1,0L1,${l - 4}" stroke="#25170f" stroke-width=".6"/>`; };
const shard = (w, l) => P(`M0,0L${w},${l * 0.22}L${w * 0.86},${l * 0.74}L0,${l}L${-w * 0.9},${l * 0.7}L${-w},${l * 0.2}Z`, `fill="url(#gem)" ${INK}`) + P(`M0,0L${-w * 0.28},${l * 0.26}L${-w * 0.2},${l * 0.72}L0,${l}L${-w * 0.9},${l * 0.7}L${-w},${l * 0.2}Z`, 'fill="#e3c8f8" fill-opacity=".42"') + P(`M${-w * 0.28},${l * 0.26}L${w * 0.4},${l * 0.28}L${w},${l * 0.22}M${w * 0.4},${l * 0.28}L${w * 0.34},${l * 0.72}L0,${l}M${-w * 0.2},${l * 0.72}L${w * 0.34},${l * 0.72}L${w * 0.86},${l * 0.74}`, 'fill="none" stroke="#25103c" stroke-opacity=".7" stroke-width="1"');
const cap = (w) => P(`M${-w},0Q0,-9 ${w},0L${w * 0.8},7Q0,2 ${-w * 0.8},7Z`, G) + `<circle cy="-8" r="3.6" fill="none" stroke="#25170f" stroke-width="3.6"/><circle cy="-8" r="3.6" fill="none" stroke="#d3a957" stroke-width="1.9"/>`;
const ring = (x, y, r, w, from = 0, to = 360) => { const p = (a) => [f(x + Math.cos((a * Math.PI) / 180) * r), f(y + Math.sin((a * Math.PI) / 180) * r)], d = to - from >= 360 ? `M${p(0)}A${r},${r} 0 1 1 ${p(180)}A${r},${r} 0 1 1 ${p(0)}` : `M${p(from)}A${r},${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`; return `<path d="${d}" fill="none" stroke="#25170f" stroke-width="${w + 1.8}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c0934a" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f7e3a6" stroke-width="${w * 0.36}" stroke-linecap="round" transform="translate(-.5,-.5)"/>`; };

const EL = 351, EY = 541, ears = (s) => both(at(EL, EY, s));
const EARRINGS = {
  Feathers: ears(ball(0, 0, 4.5) + ring(0, 9, 5, 1.6) + at(0, 18, feather(104, 11), 7) + at(1, 18, feather(82, 9), -9) + at(0, 20, cap(6))),
  "Pearl drops": ears(ball(0, 0, 5, "pearl") + P("M-1,5L-1,26L1,26L1,5Z", G) + ball(0, 20, 4.2, "pearl") + P("M-1,24L-1,42L1,42L1,24Z", G) + at(0, 41, cap(6)) + P("M0,42C10,56 13,64 13,71A13,13 0 0 1 -13,71C-13,64 -10,56 0,42Z", `fill="url(#pearl)" ${INK}`)),
  Daggers: ears(ball(0, 0, 4.5) + ring(0, 9, 4.6, 1.6) + ball(0, 18, 4) + P("M-2.8,21L2.8,21L2.4,38L-2.4,38Z", `fill="url(#hide)" ${thin}`) + P("M-14,38Q0,33 14,38L12,43Q0,40 -12,43Z", G) + P("M-5.4,42L5.4,42L4.6,86L0,100L-4.6,86Z", G) + P("M0,42L0,98", 'stroke="#3a2812" stroke-width="1.2"')),
  Crystals: ears(ball(0, 0, 4.5) + ring(0, 9, 4.6, 1.6) + at(0, 24, shard(9.5, 58) + cap(8))),
  "Long chains": ears(ball(0, 0, 5) + P("M-10,8Q0,3 10,8L9,12Q0,8 -9,12Z", G) + [[-7, 58], [0, 96], [7, 74]].map(([x, l]) => chain((t) => [x, 13 + t * l], Math.round(l / 5), 0.52) + ball(x, 17 + l, 4)).join("")),
  Fangs: ears(ball(0, 0, 4.5) + ring(0, 9, 5, 1.6) + at(0, 24, P("M-8,2C-10,26 -4,46 7,58C10,40 11,20 8,2Z", `fill="url(#bone)" ${INK}`) + P("M-3,8C-4,26 0,40 5,50", 'fill="none" stroke="#7d6845" stroke-opacity=".7" stroke-width="1.1"') + cap(9))),
};
// necklaces are drawn for the Rounded neck and fitted to the others
const hangs = (deep, x = 128, top = 698) => [(t) => [C - x + x * (1 - (1 - t) ** 1.5) * 1, top + deep * t ** 0.86], (t) => [C + x - x * (1 - (1 - t) ** 1.5), top + deep * t ** 0.86]];
const swag = (deep, x = 128, top = 698) => (t) => [C - x * Math.cos(Math.PI * t), top + deep * Math.sin(Math.PI * t) ** 0.8];
const NECKWEAR = {
  Pearls: along(swag(150), 25, (x, y, _, i) => ball(x, y, 7 + 4 * Math.sin((Math.PI * i) / 25), "pearl")),
  "Crystal shard": hangs(136).map((q) => line(q, 3)).join("") + at(C, 842, shard(17, 88) + P("M-19,14Q0,24 18,12M-18,26Q2,36 17,22", 'fill="none" stroke="#25170f" stroke-width="4.6"') + P("M-19,14Q0,24 18,12M-18,26Q2,36 17,22", 'fill="none" stroke="#cfa556" stroke-width="2.6"') + cap(11)),
  "Wooden beads": along(swag(160), 23, (x, y, a, i) => (i % 4 == 2 ? at(x, y, P("M-6,-9L6,-9L7,9L-7,9Z", G) + P("M-6,-3L6,-3M-6.4,3L6.4,3", 'stroke="#3a2812" stroke-width="1.2"'), a + 90) : ball(x, y, 9, "wood"))),
  Key: hangs(134).map((q) => chain(q, 30, 0.8)).join("") + at(C, 838, ring(0, 0, 6, 2) + P("M0,6C-20,4 -24,26 -10,32L-4,37L-4,92L4,92L4,37L10,32C24,26 20,4 0,6ZM0,13C11,12 13,24 5,27L0,31L-5,27C-13,24 -11,12 0,13Z", G + ' fill-rule="evenodd"') + P("M4,72L18,72L18,78L12,78L12,82L18,82L18,89L4,89Z", G) + P("M-7,42L7,42L7,47L-7,47Z", G)),
  "Layered chains": chain(swag(74, 116, 700), 46, 0.62) + chain(swag(122, 126, 698), 54, 0.8) + chain(swag(176, 128, 696), 60, 0.95) + along(swag(122, 126, 698), 10, (x, y, a, i) => (i > 1 && i < 9 ? ball(x, y + 10, 6.5) : "")) + at(C, 878, ball(0, 12, 15) + star(0, 12, 11, 8, 0.45).replace("/>", ` fill="#5b3f1b"/>`)),
  "Small skull": hangs(134).map((q) => line(q, 3, "#3f2817")).join("") + hangs(134).map((q) => [0.8, 0.88].map((t) => ball(...q(t), 6.5)).join("")).join("") + at(C, 842, cap(8) + P("M0,2C-24,2 -30,22 -25,38C-23,46 -16,46 -15,52L-13,64Q0,70 13,64L15,52C16,46 23,46 25,38C30,22 24,2 0,2Z", `fill="url(#bone)" ${INK}`) + both("").concat(P("M-17,28C-17,20 -4,20 -5,31C-6,40 -17,39 -17,28ZM17,28C17,20 4,20 5,31C6,40 17,39 17,28ZM0,38L-4,47L4,47Z", 'fill="#2a1a12"')) + P("M-9,54L-9,65M-3,54L-3,67M3,54L3,67M9,54L9,65M-14,54Q0,58 14,54", 'fill="none" stroke="#2a1a12" stroke-width="1.5"')),
  "Ribbon choker": (() => { const e = (y) => `C424,${y + 40} 470,${y + 52} ${C},${y + 52}C552,${y + 52} 598,${y + 40} 640,${y}`; return P(`M382,672${e(672)}L640,692C598,732 552,744 ${C},744C470,744 424,732 382,692Z`, `fill="url(#cloth)" ${INK}`) + P(`M382,677${e(677)}M382,688${e(688)}`, 'fill="none" stroke="#e0a8a0" stroke-opacity=".4" stroke-width="1"') + at(C, 734, P("M-6,4L-22,54L-13,48L-7,58L2,8ZM6,4L22,52L13,48L8,58L-2,8Z", `fill="url(#cloth)" ${INK}`) + P("M0,0C-14,-20 -36,-18 -36,-2C-36,14 -14,16 0,2C14,16 36,14 36,-2C36,-18 14,-20 0,0Z", `fill="url(#cloth)" ${INK}`) + P("M-6,0C-16,-6 -24,-8 -30,-4M6,0C16,-6 24,-8 30,-4", 'fill="none" stroke="#3a0a14" stroke-width="1.4"') + ball(0, 1, 8)); })(),
};
const arc = (x, up = 0) => 322 - up + 58 * ((x - C) / 163) ** 2, round = (up, n = 40, w = 163) => range(n + 1).map((i) => { const x = C - w + (2 * w * i) / n; return f(x) + "," + f(arc(x, up)); });
const strip = (a, b) => "M" + round(a).join("L") + "L" + round(b).reverse().join("L") + "Z";
const HAIRPIECE = {
  Headband: P(strip(14, -14), `fill="url(#cloth)" ${INK}`) + P("M" + round(9).join("L") + "M" + round(-9).join("L"), 'fill="none" stroke="#e8c98a" stroke-width="1.6" stroke-dasharray="7 5"') + range(9).map((i) => { const x = C - 144 + i * 36; return at(x, arc(x), i % 2 ? P("M0,-7L7,0L0,7L-7,0Z", G) : ball(0, 0, 6.5)); }).join(""),
  "Thorn crown": [[0, 9, 0], [2, 9, 2.1], [-1, 8, 4.2]].map(([o, a, ph], k) => line((t) => { const x = C - 163 + 326 * t; return [x, arc(x) + o + Math.sin(t * 24 + ph) * a]; }, 6.5 - k * 0.8, ["#5d3f24", "#7a5531", "#4c3119"][k])).join("") + range(19).map((i) => { const x = C - 160 + i * 17.8; return at(x, arc(x) + (i % 2 ? 8 : -8), P("M-4,2C-1,-6 1,-12 5,-21C6,-10 6,-3 4,3Z", `fill="url(#wood)" ${thin}`), (i % 2 ? 165 : 0) + (R() - 0.5) * 50, 0.9 + R() * 0.5); }).join(""),
  "Jewel chain": chain((t) => { const x = C - 163 + 326 * t; return [x, arc(x, 8)]; }, 72, 0.55) + both(chain((t) => [C - 140 + 140 * t, arc(C - 140 + 140 * t, 8) + 24 * Math.sin(Math.PI * t)], 32, 0.45) + [36, 70, 104].map((x) => at(C - x, arc(C - x, 8) + 24 * Math.sin(Math.PI * (1 - x / 140)) + 7, P("M0,-5C5,3 5,8 0,10C-5,8 -5,3 0,-5Z", `fill="url(#gem)" ${thin}`))).join("")) + at(C, 316, ball(0, 0, 6) + chain((t) => [0, 6 + t * 20], 5, 0.5) + ring(0, 45, 14, 3) + `<ellipse cy="45" rx="10" ry="12" fill="url(#gem)" ${thin}/><ellipse cx="-3" cy="40" rx="3" ry="4" fill="#f6e8ff" fill-opacity=".8"/>` + P("M0,60C6,69 6,76 0,79C-6,76 -6,69 0,60Z", `fill="url(#gem)" ${thin}`)),
  "Feather band": at(636, 350, at(0, 0, feather(150, 17), 196) + at(8, 4, feather(128, 15), 216) + at(-8, -2, feather(116, 14), 176)) + P(strip(7, -7), `fill="url(#hide)" ${INK}`) + P("M" + round(0).join("L"), 'fill="none" stroke="#d9b06a" stroke-width="1.5" stroke-dasharray="5 6"') + at(634, 352, ball(0, 0, 12) + star(0, 0, 9, 8, 0.4).replace("/>", ' fill="#5b3f1b"/>')),
  "Star tiara": P(strip(8, -6), G) + range(7).map((i) => { const x = C + (i - 3) * 42, h = [30, 40, 54, 78][3 - Math.abs(i - 3)]; return P(`M${x - 5},${f(arc(x))}Q${x - 1.5},${f(arc(x) - h * 0.4)} ${x - 1.5},${f(arc(x) - h + 14)}L${x + 1.5},${f(arc(x) - h + 14)}Q${x + 1.5},${f(arc(x) - h * 0.4)} ${x + 5},${f(arc(x))}Z`, G) + (i == 3 ? P(`M${C - 20},${arc(C) - h - 6}A21,21 0 1 0 ${C + 20},${arc(C) - h - 6}A17,17 0 1 1 ${C - 20},${arc(C) - h - 6}Z`, G) : star(x, arc(x) - h + 8, 16 - Math.abs(i - 3) * 1.4, 5, 0.42).replace("/>", ` ${G}/>`)); }).join("") + range(14).map((i) => { const x = C - 156 + i * 24; return ball(x, arc(x), 3); }).join("") + at(C, arc(C) - 6, P("M0,-9L8,0L0,11L-8,0Z", `fill="url(#gem)" ${thin}`)) + star(C, arc(C) - 78, 11, 5, 0.42).replace("/>", ` ${G}/>`),
};
const LX = 76, LY = 468, temple = (y, w) => both(P(`M${C - LX - w},${y - 3}L346,${y - 14}L345,${y - 9}L${C - LX - w},${y + 3}Z`, G));
const EYEWEAR = {
  "Dark glasses": temple(462, 42) + `<path d="M${C - 36},462Q${C},446 ${C + 36},462" fill="none" stroke="#25170f" stroke-width="5.6"/><path d="M${C - 36},462Q${C},446 ${C + 36},462" fill="none" stroke="#c79a4c" stroke-width="3.2"/>` + both(O(C - LX, LY, 43, 'fill="url(#glass)"') + P(`M${C - LX - 28},${LY - 14}Q${C - LX - 16},${LY - 32} ${C - LX + 4},${LY - 33}Q${C - LX - 14},${LY - 22} ${C - LX - 20},${LY - 6}Z`, 'fill="#dfeaf2" fill-opacity=".34"') + ring(C - LX, LY, 43, 3.6)),
  "Half-moon glasses": temple(474, 44) + `<path d="M${C - 32},476Q${C},462 ${C + 32},476" fill="none" stroke="#25170f" stroke-width="5"/><path d="M${C - 32},476Q${C},462 ${C + 32},476" fill="none" stroke="#c79a4c" stroke-width="2.8"/>` + both(P(`M${C - LX - 44},474L${C - LX + 44},474A44,38 0 0 1 ${C - LX - 44},474Z`, 'fill="url(#clear)" stroke="#25170f" stroke-width="5.4" stroke-linejoin="round"') + P(`M${C - LX - 44},474L${C - LX + 44},474A44,38 0 0 1 ${C - LX - 44},474Z`, 'fill="none" stroke="#cfa556" stroke-width="3" stroke-linejoin="round"')),
  Goggles: both(P(`M${C - LX - 40},440L354,425L353,480L${C - LX - 40},496Z`, `fill="url(#hide)" ${INK}`) + P(`M${C - LX - 42},447L355,433M${C - LX - 42},489L354,474`, 'stroke="#e0b878" stroke-width="1.4" stroke-dasharray="6 4"')) + P(`M${C - 30},458Q${C},448 ${C + 30},458L${C + 30},476Q${C},468 ${C - 30},476Z`, `fill="url(#hide)" ${INK}`) + both(O(C - LX, LY, 53, G) + O(C - LX, LY, 42, `fill="#2c1c10" ${thin}`) + O(C - LX, LY, 40, 'fill="#8fc0bd"') + O(C - LX, LY, 40, 'fill="url(#clear)"') + P(`M${C - LX - 30},${LY - 8}Q${C - LX - 22},${LY - 30} ${C - LX + 2},${LY - 33}Q${C - LX - 14},${LY - 18} ${C - LX - 20},${LY + 2}Z`, 'fill="#fff" fill-opacity=".62"') + range(8).map((i) => ball(C - LX + Math.cos(i * 0.785 + 0.39) * 47.5, LY + Math.sin(i * 0.785 + 0.39) * 47.5, 2.8)).join("")),
  Blindfold: P(`M352,424C400,412 460,416 ${C},420C562,416 622,412 670,424L671,486C620,500 566,498 ${C},504C456,498 402,500 351,486Z`, `fill="url(#cloth)" ${INK}`) + P(`M352,438C420,430 470,446 ${C},438C560,428 620,446 670,436M350,456C400,462 450,448 500,458C560,468 620,452 672,460M350,474C420,480 470,470 ${C},482C570,472 620,484 672,474`, 'fill="none" stroke="#33080f" stroke-opacity=".75" stroke-width="2"') + P(`M356,431C420,423 470,436 520,430M540,450C590,456 630,444 668,449M362,465C410,470 440,460 486,467`, 'fill="none" stroke="#f0b8b0" stroke-opacity=".38" stroke-width="2.4"'),
  "Domino mask": P(`M${C},432C540,408 590,398 632,404C652,408 666,420 670,436C664,474 640,506 600,512C566,514 540,500 ${C},484C482,500 456,514 422,512C382,506 358,474 352,436C356,420 370,408 390,404C432,398 482,408 ${C},432Z` + [-1, 1].map((k) => `M${C + k * 112},452C${C + k * 100},432 ${C + k * 58},430 ${C + k * 40},464C${C + k * 60},484 ${C + k * 100},484 ${C + k * 112},452Z`).join(""), `fill="#2b2430" fill-rule="evenodd" stroke="#1a1218" stroke-width="6"`) + P(`M${C},432C540,408 590,398 632,404C652,408 666,420 670,436C664,474 640,506 600,512C566,514 540,500 ${C},484C482,500 456,514 422,512C382,506 358,474 352,436C356,420 370,408 390,404C432,398 482,408 ${C},432Z`, 'fill="none" stroke="#c79a4c" stroke-width="2.6"') + both(P(`M${C - 14},446C468,424 420,414 386,424M${C - 20},478C478,492 450,502 420,500`, 'fill="none" stroke="#cfa556" stroke-width="1.8"') + P("M380,424c-14,2 -18,16 -8,22c8,4 14,-6 6,-10", 'fill="none" stroke="#cfa556" stroke-width="1.8"')) + at(C, 440, P("M0,-9L6,0L0,11L-6,0Z", G)),
};
// drawn at the first mouth's lip; the page moves the ones that belong to the lips
const PIERCING = {
  "Nostril ring": ring(541, 554, 9, 2.8, -105, 165),
  "Bridge bar": both(ball(C - 15, 458, 4.4)),
  "Labret stud": ball(C, 646, 4.8),
  "Snake bites": both(ring(C - 27, 627, 8, 2.8, -55, 235)),
  "Nose chain": ring(541, 554, 8, 2.6, -105, 165) + chain((t) => [547 + 114 * t, 560 + 34 * Math.sin(Math.PI * t * 0.94) - 12 * t], 34, 0.42) + ball(664, 541, 4),
  "Cheek studs": both(ball(C - 88, 574, 4.4)),
};
const GROUPS = { mark: [MARKS, 5], earrings: [EARRINGS, 4], neckwear: [NECKWEAR, 6], hairpiece: [HAIRPIECE, 4], eyewear: [EYEWEAR, 3], piercing: [PIERCING, 4] };

(async () => {
  const b = await chromium.launch(), p = await b.newPage(), file = path.join(DIR, "parts.js");
  p.on("pageerror", (e) => console.log("ERR", e.message));
  let t = fs.readFileSync(file, "utf8");
  const part = (k) => { const i = t.indexOf(k), j = t.indexOf("\n", i) < 0 ? t.length : t.indexOf("\n", i), s = t.slice(i + k.length, j), e = s.lastIndexOf("}") + 1; return { v: JSON.parse(s.slice(0, e)), put: (v) => (t = t.slice(0, i + k.length) + JSON.stringify(v) + t.slice(i + k.length + e)) }; };
  let PARTS = part("const PARTS=").v, BOX = part("BOX=").v, FIT = part("FIT=").v;
  const draw = (svg) => p.evaluate(async (svg) => {
    const m = new Image(); m.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await m.decode();
    const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(m, 0, 0, 1024, 1024);
    const d = g.getImageData(0, 0, 1024, 1024).data; let [x0, y0, x1, y1] = [1024, 1024, 0, 0];
    for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) if (d[(y * 1024 + x) * 4 + 3] > 6) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    const o = document.createElement("canvas"); o.width = x1 - x0 + 3; o.height = y1 - y0 + 3; o.getContext("2d").drawImage(c, 1 - x0, 1 - y0);
    return { box: [x0 - 1, y0 - 1, o.width, o.height], u: o.toDataURL("image/webp", 0.92) };
  }, svg);
  for (const [g, [set, painted]] of Object.entries(GROUPS)) {
    PARTS[g] = PARTS[g].slice(0, painted);
    for (const [name, s] of Object.entries(set)) {
      const n = g + (PARTS[g].push(name)), how = g != "mark" ? "grain" : ["Handprint", "Eye band"].includes(name) ? "worn" : "rough";
      const r = await draw(`<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" viewBox="0 0 1024 1024">${DEFS}<g fill="#808080" filter="url(#${how})">${s}</g></svg>`);
      BOX[n] = r.box;
      fs.writeFileSync(path.join(DIR, n + ".webp"), Buffer.from(r.u.split(",")[1], "base64"));
      if (g == "neckwear") FIT[n.slice(8)] = FIT[name == "Ribbon choker" ? 6 : 1];
    }
  }
  // three hairstyles came with the ends of someone's eyebrows
  for (const [n, holes] of [["top19", [[[428, 405], [600, 405], [600, 435], [428, 435]]]], ["top25", [[[431, 405], [600, 405], [600, 436], [431, 436]]]], ["top26", [[[447, 411], [455, 409], [495, 420], [495, 442], [440, 442], [437, 425]], [[581, 411], [570, 409], [535, 420], [535, 442], [588, 442], [592, 427]]]]]) {
    const u = await p.evaluate(async ([src, [x, y], holes]) => { const m = new Image(); m.src = src; await m.decode(); const c = document.createElement("canvas"); c.width = m.width; c.height = m.height; const g = c.getContext("2d"); g.drawImage(m, 0, 0); g.globalCompositeOperation = "destination-out"; g.filter = "blur(.6px)"; for (const h of holes) { g.beginPath(); h.forEach(([a, b]) => g.lineTo(a - x, b - y)); g.fill(); } return c.toDataURL("image/webp", 0.95); }, ["data:image/webp;base64," + fs.readFileSync(path.join(DIR, n + ".webp")).toString("base64"), BOX[n], holes]);
    fs.writeFileSync(path.join(DIR, n + ".webp"), Buffer.from(u.split(",")[1], "base64"));
  }
  // and any hair picture may have lashes or brow hairs left floating on their own over the face
  for (const n of Object.keys(BOX).filter((n) => /^(top|bangs|sides)\d+(_r)?$/.test(n))) {
    const u = await p.evaluate(async ([src, [bx, by]]) => {
      const m = new Image(); m.src = src; await m.decode();
      const c = document.createElement("canvas"), W = (c.width = m.width), H = (c.height = m.height), g = c.getContext("2d");
      g.drawImage(m, 0, 0);
      const px = g.getImageData(0, 0, W, H), d = px.data, seen = new Uint8Array(W * H);
      let hit = 0;
      for (let s = 0; s < W * H; s++) {
        if (seen[s] || d[s * 4 + 3] <= 8) continue;
        const all = [s];
        let [x0, y0, x1, y1] = [W, H, 0, 0];
        seen[s] = 1;
        for (let i = 0; i < all.length; i++) {
          const x = all[i] % W, y = (all[i] / W) | 0;
          (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
          for (let v = Math.max(0, y - 1); v <= Math.min(H - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(W - 1, x + 1); u++) if (!seen[v * W + u] && d[(v * W + u) * 4 + 3] > 8) (seen[v * W + u] = 1), all.push(v * W + u);
        }
        if (all.length < 3000 && x0 + bx > 385 && x1 + bx < 640 && y0 + by > 370 && y1 + by < 720) (hit = 1), all.forEach((i) => (d[i * 4 + 3] = 0));
      }
      return hit && (g.putImageData(px, 0, 0), c.toDataURL("image/webp", 0.95));
    }, ["data:image/webp;base64," + fs.readFileSync(path.join(DIR, n + ".webp")).toString("base64"), BOX[n]]);
    if (u) fs.writeFileSync(path.join(DIR, n + ".webp"), Buffer.from(u.split(",")[1], "base64")), console.log("cleaned", n);
  }
  part("const PARTS=").put(PARTS); part("BOX=").put(BOX); part("FIT=").put(FIT);
  fs.writeFileSync(file, t);
  console.log(Object.keys(GROUPS).map((g) => g + " " + PARTS[g].length).join(", "));
  await b.close();
})();
