// script.js: character art, navigation, species / background / class / ability pages
const ch = (o, vb = "0 0 300 340") => {
  const v = {
      skin: "#f1c9a5",
      hair: "#5a3a22",
      eye: "#4a7a3a",
      robe: "#6b4a8a",
      ears: 0,
      horns: 0,
      hs: 0,
      horn: "#3a2a2a",
      ...o,
    },
    sk = v.skin;
  let s = `<svg data-art viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><path d="M66 340Q70 230 150 222Q230 230 234 340Z" fill="${v.robe}"/><path d="M118 224Q150 266 182 224Z" fill="#0004"/><path d="M150 226V340" stroke="#0002" stroke-width="3"/>`;
  if (v.hs == 1)
    s += `<path d="M60 150Q58 36 150 36Q242 36 240 150L252 268Q222 286 206 240H94Q78 286 48 268Z" fill="${v.hair}"/>`;
  if (v.hs == 3)
    for (let a = 0; a < 9; a++)
      s += `<circle cx="${150 + 86 * Math.cos(Math.PI * (1 + a / 8))}" cy="${140 + 80 * Math.sin(Math.PI * (1 + a / 8))}" r="24" fill="${v.hair}"/>`;
  if (v.horns == 2)
    s += `<path d="M96 94Q60 60 70 20Q104 44 118 86Z M204 94Q240 60 230 20Q196 44 182 86Z" fill="${v.horn}"/>`;
  if (v.horns == 3)
    s += `<path d="M84 104Q22 96 36 48Q74 40 74 78Q54 80 62 96Q80 100 100 90Z M216 104Q278 96 264 48Q226 40 226 78Q246 80 238 96Q220 100 200 90Z" fill="${v.horn}"/>`;
  if (v.horns == 1)
    s += `<path d="M104 86Q96 58 112 48Q116 70 128 82Z M196 86Q204 58 188 48Q184 70 172 82Z" fill="${v.horn}"/>`;
  if (v.ears)
    s += `<path d="M76 146L${v.ears == 2 ? 14 : 38} 120L80 186Z M224 146L${v.ears == 2 ? 286 : 262} 120L220 186Z" fill="${sk}"/>`;
  else
    s += `<circle cx="72" cy="162" r="13" fill="${sk}"/><circle cx="228" cy="162" r="13" fill="${sk}"/>`;
  s += `<ellipse cx="150" cy="152" rx="80" ry="74" fill="${sk}"/>`;
  if (v.scales)
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 7; c++)
        s += `<circle cx="${96 + c * 18 + (r % 2) * 9}" cy="${96 + r * 18}" r="7" fill="none" stroke="#0003" stroke-width="2"/>`;
  if (v.beard)
    s += `<path d="M76 168Q76 276 150 296Q224 276 224 168Q204 224 150 226Q96 224 76 168Z" fill="${v.beard}"/>`;
  if (v.snout)
    s += `<ellipse cx="150" cy="196" rx="44" ry="28" fill="${v.snout}"/><circle cx="138" cy="190" r="3.5" fill="#0006"/><circle cx="162" cy="190" r="3.5" fill="#0006"/>`;
  if (v.mark)
    s += `<path d="M92 180Q104 196 96 208M208 180Q196 196 204 208M150 82V104" stroke="${v.mark}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  for (const x of [114, 186])
    s += `<ellipse cx="${x}" cy="150" rx="15" ry="19" fill="#231510"/><ellipse cx="${x}" cy="152" rx="11" ry="15" fill="${v.eye}"/><circle cx="${x - 4}" cy="144" r="5" fill="#fff"/><circle cx="${x + 4}" cy="158" r="2.5" fill="#fff"/>`;
  if (!v.snout)
    s += `<ellipse cx="94" cy="184" rx="13" ry="8" fill="#ff7a8a" opacity=".35"/><ellipse cx="206" cy="184" rx="13" ry="8" fill="#ff7a8a" opacity=".35"/><path d="M140 198Q150 208 160 198" stroke="#3a1a14" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (v.tusk)
    s += `<path d="M128 200L124 184L136 198ZM172 200L176 184L164 198Z" fill="#fff"/>`;
  if (v.hs != 2 && !v.hat)
    s += `<path d="M70 142Q76 58 150 58Q224 58 230 142Q204 100 170 104Q150 80 128 106Q96 100 70 142Z" fill="${v.hair}"/>`;
  if (v.halo)
    s += `<ellipse cx="150" cy="48" rx="58" ry="13" fill="none" stroke="#ffe08a" stroke-width="8"/><ellipse cx="150" cy="48" rx="58" ry="13" fill="none" stroke="#fff6d0" stroke-width="3"/>`;
  if (v.hat)
    s += `<path d="M82 108Q150 -40 218 108Q150 84 82 108Z" fill="${v.hat}"/><circle cx="150" cy="-4" r="10" fill="#fff"/>`;
  return s + "</svg>";
};
const AB = ["STR", "DEX", "CON", "INT", "WIS", "CHA"],
  // t step, row the open dropdown (null = the first unfinished one, "" = none),
  // s/c/b what the pickers show, p what has actually been chosen, seen steps
  // that have been opened (those never lock again), q search text
  S = {
    t: 1,
    row: null,
    s: 0,
    c: 0,
    b: 0,
    p: {},
    seen: { 1: 1 },
    q: "",
    lv: 1,
    sel: {},
    sk: 0,
    sf: "all",
    sl: "all",
    pg: {},
    ks: {},
    eq: 0,
    own: {},
    bq: 0,
    o: {},
    forms: [],
    fh: {},
    tk: {},
    ab: {
      s: { STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8 },
      m: 21,
      p2: null,
      p1: null,
    },
    l: {},
    d: {},
  },
  // S.d = name and backstory: nm name, names suggestions, st style, pr pronouns,
  // r story picks, bs backstory text once the player has edited it, plus PERS
  rnd = (n) => Math.floor(Math.random() * n),
  shuffle = (a) =>
    a
      .map((x) => [Math.random(), x])
      .sort((x, y) => x[0] - y[0])
      .map((x) => x[1]),
  esc = (t) =>
    String(t || "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
  $ = (i) => document.getElementById(i),
  // step number by name, and jumping to a step (and one of its dropdowns)
  at = (n) => ST.indexOf(n) + 1,
  to = (n, row = null) => {
    // something you only looked at doesn't replace what you chose
    for (const k in S.p) S[k] = S.p[k];
    S.t = at(n);
    S.seen[S.t] = 1;
    show(row);
    sm();
    scrollTo(0, 0);
  },
  show = (row) => {
    S.row = row;
    S.q = "";
    S.sk = 0;
    rd();
    if (PHONE.matches) scrollTo(0, 0);
  };
const look = (i = S.s, rb) => {
  const x = SP[i],
    l = x.L[S.l[i] || 0];
  return { ...x.v, ...(l ? l.v : {}), ...(rb ? { robe: rb } : {}) };
};
const q = (t) =>
  `<i class="q" tabindex="0">?<i class="tip"><b>${t}</b>${GL[t]}</i></i>`;
const box = (b, l, c) =>
  `<div class="bx" style="--c:${c}"><b>${b}</b><span>${l}${GL[l] ? q(l) : ""}</span></div>`;
const spName = (i = S.s) => {
  const x = SP[i],
    l = x.L[S.l[i] || 0];
  return l ? l.n + (/Elf|Gnome|Giant/.test(l.n) ? "" : " " + x.n) : x.n;
};
// The drawn characters, redrawn on a coarse grid so they match the tavern. The
// SVG stays in place (so all its styles do too) with one small picture inside
const PIXELS = {};
function pixelate() {
  document.querySelectorAll(":is(#v, #m2b) svg[data-art]:not(.page *, .pix)").forEach((e) => {
    const key = e.outerHTML,
      [x, y, w, h] = e.getAttribute("viewBox").split(" ").map(Number),
      swap = () => {
        e.classList.add("pix");
        e.innerHTML = `<image href="${PIXELS[key]}" x="${x}" y="${y}" width="${w}" height="${h}" style="image-rendering:pixelated"/>`;
      };
    if (PIXELS[key]) return swap();
    const im = new Image(),
      cv = document.createElement("canvas"),
      unit = w > 250 ? 4 : 5;
    cv.width = w / unit;
    cv.height = h / unit;
    im.onload = () => {
      const g = cv.getContext("2d");
      g.drawImage(im, 0, 0, cv.width, cv.height);
      // hard edges, and a dark outline around them
      const d = g.getImageData(0, 0, cv.width, cv.height),
        on = d.data.filter((_, i) => i % 4 == 3).map((a) => +(a > 110)),
        W = cv.width;
      on.forEach((o, i) => {
        const edge = !o && ((i % W && on[i - 1]) || (i % W < W - 1 && on[i + 1]) || on[i - W] || on[i + W]);
        if (edge) d.data.set([26, 14, 18, 255], i * 4);
        else d.data[i * 4 + 3] = o * 255;
      });
      g.putImageData(d, 0, 0);
      PIXELS[key] = cv.toDataURL();
      swap();
    };
    im.src = "data:image/svg+xml," + encodeURIComponent(key.replace("<svg ", `<svg width="${w * 2}" height="${h * 2}" `));
  });
}
["v", "m2b"].forEach((id) => new MutationObserver(pixelate).observe(document.getElementById(id), { childList: true, subtree: true }));
// what an ability is for: shown when you point at it or tap it
const abTip = (a) => `<div class="tip"><b>${AN2[a][0]}</b>${USE[a]}</div>`;
const rg = (a, c) => {
  const k = c[3].indexOf(a);
  return `<div tabindex="0" class="ring ${k == 0 ? "a" : k == 1 ? "b" : ""}" style="--p:${k == 0 ? 100 : k == 1 ? 72 : 20}"><i>${a}<small>${k == 0 ? "Primary" : k == 1 ? "Support" : ""}</small></i>${abTip(a)}</div>`;
};
const many = (n, one, more) => `${n} more ${n == 1 ? one : more || one + "s"}`;
const hero = () => `<div class="hero">${ch(look(S.s, S.p.c == null && S.t < 2 ? null : CL[S.c][5]))}</div>`;

// ---- steps ----
// Every step is one page of dropdowns. Each dropdown is
// { id, t title, v what's been picked, left what's still needed, draw } and
// draw() returns { side, body, on }: left column, contents, handlers.
const PK = { Species: "s", Class: "c", Background: "b" };
// Working out a step drops picks that no longer fit, so put them back: only
// what's open on screen may change them
function safe(f) {
  const was = [S.s, S.c, S.b, S.o, S.ks, S.sel];
  S.ks = { ...S.ks };
  const r = f();
  [S.s, S.c, S.b, S.o, S.ks, S.sel] = was;
  return r;
}
// Phones show one dropdown at a time as a page of its own
const PHONE = matchMedia("(max-width: 900px), (max-height: 499px)");
PHONE.addEventListener("change", () => rd());
const looking = (n) => PK[n] && S.p[PK[n]] !== S[PK[n]];
const picker = (n, v, draw) => ({ id: "pick", t: n, v: S.p[PK[n]] == null ? "" : v, left: S.p[PK[n]] == null ? [`a ${n.toLowerCase()}`] : [], draw });
const ROWS = {
  Species: () => [picker("Species", spName(), sp), asks("traits", "Traits and languages", () => chOf("Species")), spells("Species")],
  Class: () => [picker("Class", `${cls()} · Level ${S.lv}`, cl), asks("feat", "Class features", () => chOf("Class")), wilds(), spells("Class")],
  Background: () => [
    picker("Background", BG[S.b][0], bg),
    asks("skills", "Skills", () => [...skAsk(), ...chOf("Skills")]),
    asks("extra", "Feat and tools", () => chOf("Background")),
    spells("Background"),
    {
      id: "story",
      t: "Name and backstory",
      v: esc(S.d.nm),
      left: [["pl", "your player name"], ["nm", "a character name"]].filter(([k]) => !(S.d[k] || "").trim()).map((x) => x[1]),
      draw: story,
    },
  ],
  Portrait: () => [{ id: "pic", t: "Your portrait", v: S.img ? (S.made ? "Made by you" : "Your image") : "Optional", left: [], draw: portraitStep }],
  Abilities: () => [
    { id: "scores", t: "Ability scores", v: spent() ? AB.map((a) => `${a} ${fin(a)}`).join(" · ") : "", left: spent() < 27 ? [many(27 - spent(), "ability point") + " to spend"] : [], draw: abl },
    asks("feats", "Level-up feats", () => chOf("Abilities")),
    spells("Abilities"),
  ],
  Gear: gearRows,
  Summary: () => [],
};
// until you choose, a picker is all there is: the rest depends on it
const rows = (n) => safe(() => ROWS[n]().filter(Boolean).slice(0, looking(n) ? 1 : 9));
// What a step still needs, going by what was chosen and not what's being looked at
const need = (n) =>
  safe(() => {
    for (const k in S.p) S[k] = S.p[k];
    return rows(n).flatMap((r) => r.left);
  });
let quiet;
const hush = () => document.querySelectorAll(".say").forEach((e) => e.classList.remove("on"));
function tell(t, id = "say") {
  hush();
  $(id).textContent = t;
  $(id).classList.add("on");
  clearTimeout(quiet);
  quiet = setTimeout(hush, 5000);
}
const still = (l) => `Still needed: ${l.slice(0, 3).join(", ")}${l.length > 3 ? ` and ${l.length - 3} more` : ""}.`;
// Moving on only asks for the step you're on. The summary asks for all of them,
// and takes you to whatever is missing
function goTo(n) {
  const miss = n == "Summary" && ST.find((x) => need(x).length);
  if (!miss) return to(n);
  to(miss);
  tell(`${miss}: ${still(need(miss)).toLowerCase()}`);
}
function steps() {
  const ok = ST.map((n) => !need(n).length),
    all = ok.every(Boolean),
    // changing a finished hero: the species stays, unless something there needs an answer
    skip = !!S.edit && S.t > 1 && ok[0];
  return `<div class="p sts"><div class="k">Character creation${PHONE.matches ? '<button class="nav" data-tav>◀ Tavern</button>' : ""}</div><div class="bar"><i style="width:${(ST.filter((_, i) => S.seen[i + 1] && ok[i] && (i < ST.length - 1 || all)).length / ST.length) * 100}%"></i></div><div class="st">${ST.map((n, i) => {
    if (skip && !i) return "";
    const k = i + 1,
      seen = !!S.seen[k],
      fine = ok[i] && (n != "Summary" || all);
    return `<button class="s ${k == S.t ? "on" : ""} ${seen && fine ? "dn" : ""} ${seen && !fine && k != S.t ? "todo" : ""}" data-st="${k}" ${seen ? "" : "disabled"} title="${!seen ? "Not there yet" : fine ? n : n == "Summary" ? "Finish the other steps to see it" : still(need(n))}"><b>${seen && !fine && k != S.t ? "!" : k - skip}</b>${n}</button>`;
  }).join("")}</div></div>`;
}
// The big button: choose, then the next dropdown, then the next step
function onward(R, r) {
  const n = ST[S.t - 1];
  if (looking(n)) return [`Choose ${[spName(), cls(), BG[S.b][0]][S.t - 1]}`, choose];
  const then = (r && R[R.indexOf(r) + 1]) || R.find((x) => x != r && x.left.length),
    label = then ? `Next: ${then.t} ▶` : `Continue to ${ST[S.t].toLowerCase()} ▶`;
  const more = r && r.next && r.next();
  if (more) return ["Next choice ▶", more];
  if (r && r.left.length)
    return [label, () => {
      // empty boxes only turn red once you try to move on
      $("v").classList.add("tried");
      tell(still(r.left), "say2");
    }, 1];
  return [label, () => (then ? show(then.id) : goTo(ST[S.t]))];
}
function choose() {
  const k = PK[ST[S.t - 1]];
  S.p[k] = S[k];
  sm();
  const next = rows(ST[S.t - 1])[1];
  next ? show(next.id) : goTo(ST[S.t]);
}
// Phones: back one page, into the step before if need be
function back() {
  const R = rows(ST[S.t - 1]),
    i = R.findIndex((r) => r.id == S.row);
  if (i > 0) return show(R[i - 1].id);
  if (S.edit && S.t == 2) return goTo("Summary");
  const n = ST[S.t - 2];
  to(n, rows(n).at(-1).id);
}
// Anywhere past the first choice there's something to lose, so ask
const tavern = () => (S.p.s == null || confirm("Go back to the tavern? This hero isn't saved, so save the PDF first if you want to keep it.")) && location.reload();
// where the keyboard was, so a redraw doesn't lose it
const spot = (e) => {
  if (!e || !$("v").contains(e)) return "";
  if (e.id) return "#" + e.id;
  const a = [...e.attributes].find((x) => x.name.startsWith("data-"));
  return a ? `[${a.name}="${CSS.escape(a.value)}"]` : "";
};
function page() {
  const y = scrollY,
    was = spot(document.activeElement),
    caret = was == "#find" && $("find").selectionStart,
    inner = document.querySelector(".ab"),
    top = inner && inner.dataset.of == S.t + S.row ? inner.scrollTop : 0,
    R = rows(ST[S.t - 1]);
  if (S.row == null || (!S.row && PHONE.matches) || (S.row && !R.some((r) => r.id == S.row))) S.row = (R.find((r) => r.left.length) || R[0]).id;
  const r = R.find((x) => x.id == S.row),
    d = r ? r.draw(r) : { body: "" },
    body = d.body,
    [label, go, wait] = onward(R, r);
  $("v").innerHTML = `<div class="spw"><div class="col">${steps()}${d.side || hero()}</div>
<div class="p acc">${PHONE.matches ? `<section class="ac open"><h2>${r.t}</h2><div class="ab">${body}</div></section>` : R.map((x) => `<section class="ac ${x == r ? "open" : ""}"><h3><button class="ah" data-row="${x.id}" aria-expanded="${x == r}"><b>${x.t}</b><span>${x.v || ""}</span><em class="${x.left.length ? "" : "ok"}">${x.left.length ? "To do" : "✔"}</em></button></h3>${x == r ? `<div class="ab" data-of="${S.t + S.row}">${body}</div>` : ""}</section>`).join("")}
<div class="foot">${PHONE.matches && (S.t > 1 || r != R[0]) ? '<button class="nav" id="bk" aria-label="Back one page">◀ Back</button>' : ""}<div class="abv"><div class="say" id="say2" role="alert"></div><button class="cta ${wait ? "wait" : ""}" id="go">${label}</button></div></div></div></div>`;
  $("go").onclick = go;
  if ($("bk")) $("bk").onclick = back;
  document.querySelectorAll("[data-row]").forEach(
    (b) =>
      (b.onclick = () => show(b.dataset.row == S.row ? "" : b.dataset.row)),
  );
  fillPages();
  if (d.on) d.on();
  if ($("find")) {
    $("find").oninput = (e) => {
      S.q = e.target.value;
      S.pg = {};
      if (!e.isComposing) rd();
    };
    $("find").onkeydown = (e) => {
      const first = e.key == "Enter" && document.querySelector(".ab [data-i]");
      if (first) first.click();
    };
  }
  const f = was && document.querySelector(was);
  if (f) f.focus({ preventScroll: true });
  if (caret !== false && $("find")) $("find").setSelectionRange(caret, caret);
  if (top) document.querySelector(".ab").scrollTop = top;
  scrollTo(0, y);
}
// ---- search ----
const find = (what) => `<input class="in find" id="find" type="search" placeholder="Search ${what}" aria-label="Search ${what}" autocomplete="off" value="${esc(S.q)}">`;
// every word has to turn up somewhere in the text
const hits = (...t) => {
  const s = t.flat(9).join(" ").toLowerCase().replace(/’/g, "'");
  return S.q.toLowerCase().replace(/’/g, "'").split(/\s+/).every((w) => s.includes(w));
};
const each = (q, f) => document.querySelectorAll(q).forEach((b) => (b.onclick = () => (f(b.dataset), rd())));
// a searchable grid on the left, what you're looking at on the right
function grid(what, k, list, text, tile, info, on) {
  const show = list.map((x, i) => [x, i]).filter(([x]) => hits(...text(x)));
  return {
    body: `<div class="pick"><div>${find(what)}<div class="cl ${k == "s" ? "faces" : ""}">${show.map(([x, i]) => `<button class="ci ${i == S[k] ? "on" : ""}" data-i="${i}" aria-pressed="${i == S[k]}">${tile(x, i)}</button>`).join("") || `<p class="note none">No ${what} match “${esc(S.q)}”.</p>`}</div></div>${PHONE.matches ? hero() : ""}<div class="info">${info}</div></div>`,
    on() {
      each(".ab [data-i]", (d) => (S[k] = +d.i));
      if (on) on();
    },
  };
}
function sp() {
  const x = SP[S.s],
    li = S.l[S.s] || 0,
    l = x.L[li],
    dv = l && l.dv !== undefined ? l.dv : x.dv,
    spd = (l && l.sp) || x.sp,
    res = (l && l.r) || x.r || "—";
  return {
    ...grid(
      "species", "s", SP,
      (q) => [q.n, q.s, q.tr, q.L.map((z) => [z.n, z.d, z.r]), q.r],
      (q, i) => `${ch(look(i), "40 30 220 220")}<b>${q.n}</b>`,
      `<h2>${x.n}</h2><p>${x.s}</p>${x.L.length ? `<div class="k">${x.lh}</div><div class="chips">${x.L.map((q, i) => `<button class="chip ${i == li ? "on" : ""}" aria-pressed="${i == li}" data-l="${i}">${q.n}</button>`).join("")}</div>${l.d ? `<p>${l.d}</p>` : ""}` : ""}<div class="boxes">${box(spd + " ft", "Speed", "#f3c26b")}${box(x.z.replace(" or ", " / "), "Size", "#e0793a")}${box(dv ? dv + " ft" : "—", "Darkvision", "#9fe0d0")}${box(res, "Resist", "#e58fb6")}</div><ul class="tr">${[...x.tr, ...((l && l.x) || [])].map((t) => `<li><b>${t[0]}</b>${t[1] ? " · " + t[1] : ""}</li>`).join("")}</ul>`,
      () => each("[data-l]", (d) => ((S.l[S.s] = +d.l), sm())),
    ),
    side: `${hero()}<button class="nav back" data-tav>◀ Want a different start? Back to the tavern</button>`,
  };
}
const icon = (q) => `${px(q[1], "big")}<b>${q[0]}</b>`;
function bg() {
  const b = BG[S.b];
  return grid(
    "backgrounds", "b", BG,
    (q) => [q[0], q[2], q[3], q[3].map((a) => AN2[a][0]), q[4], q[5], q[6]],
    icon,
    `<h2>${b[0]}</h2><p>${b[2]}</p><div class="k">Ability score bonuses · +2/+1 or +1/+1/+1${q("Ability bonus")}</div><div class="boxes three">${b[3].map((a) => `<div class="bx abx" tabindex="0"><b>${a}</b><span>${AN2[a][0]}</span>${abTip(a)}</div>`).join("")}</div>
<ul class="tr"><li><b>Origin Feat</b>${q("Origin Feat")} · ${b[4]}. ${(ORIGIN.find((f) => f[0] == bgFeat()) || ["", ""])[1]}</li><li><b>Skills</b> · ${b[5].join(", ")}</li><li><b>Tool</b> · ${b[6]}</li></ul>`,
  );
}
function cl() {
  const c = CL[S.c],
    f = F[c[0]],
    [die, role] = c[4].split(" · ");
  return grid(
    "classes", "c", CL,
    (q) => [q[0], q[2], q[4], q[3].map((a) => AN2[a][0]), F[q[0]].map((t) => t[2]), (SUB[q[0]] || []).map((z) => z[0]), CSK[q[0]][1], CAST[q[0]] ? "spells magic spellcaster caster" : ""],
    icon,
    `<div class="k">${role}</div><h2>${c[0]}</h2><p>${c[2]}</p><div class="row"><div class="lvl"><button id="lm" aria-label="Lower level">−</button><span>Level ${S.lv}</span><button id="lp" aria-label="Higher level">+</button></div><button class="nav" id="lu">View level up traits</button></div>
<div class="k gap">Class features</div><div class="ft">${f.map((t) => `<div class="fi ${t[0] > S.lv ? "lk" : ""}" tabindex="0"><span>${px(t[1])}</span><div class="tip"><b>${t[2]}</b><em>Level ${t[0]}</em>${t[3]}</div></div>`).join("")}</div>
<div class="pill">Hit Point Die: ${die.toUpperCase()}${q("Hit Point Die")}</div><div class="k">Recommended stat distribution</div><div class="rings">${AB.map((a) => rg(a, c)).join("")}</div>`,
    () => {
      each("#lm", () => ((S.lv = Math.max(1, S.lv - 1)), sm()));
      each("#lp", () => ((S.lv = Math.min(12, S.lv + 1)), sm()));
      $("lu").onclick = levels;
    },
  );
}
// Pop-up: what each level brings
function levels() {
  const c = CL[S.c];
  $("m2t").textContent = c[0] + " · Level-up traits";
  $("m2b").innerHTML = `<div class="lrs">${Array.from({ length: 12 }, (_, i) => i + 1)
    .map((l) => {
      const g = F[c[0]].filter((t) => t[0] == l).map((t) => `<li>${px(t[1])} <b>${t[2]}</b> · ${t[3]}</li>`);
      if (l == 3) g.push(`<li>${px("🌟")} <b>Subclass</b> · Choose your specialty under Class features.</li>`);
      if (ASIL(c[0]).includes(l)) g.push(`<li>${px("📈")} <b>Feat</b> · +2 to one ability score, +1 to two, or another feat.</li>`);
      if (l == 5 || l == 9) g.push(`<li>${px("🎓")} <b>Proficiency Bonus +${l == 5 ? 3 : 4}</b></li>`);
      return `<div class="lr ${l <= S.lv ? "on" : ""}"><b>Level ${l}</b><ul>${g.join("")}</ul></div>`;
    })
    .join("")}</div>`;
  $("m2").classList.add("on");
}
function sm() {
  const p = S.p,
    has = (k, t) => `<b>${p[k] == null ? "…" : t()}</b>`;
  $("sum").innerHTML = `Your hero: ${S.d.nm ? `<b>${esc(S.d.nm)}</b> · ` : ""}${has("s", () => spName(p.s))} · ${has("c", () => `${CL[p.c][0]} ${S.lv}`)} · ${has("b", () => BG[p.b][0])}${((n) => (n ? ` · <b>${n} spells</b>` : ""))(known().length)}`;
}
function rd() {
  $("say").classList.remove("on");
  document.body.classList.toggle("onsheet", S.t == ST.length);
  $("sum").hidden = S.t == ST.length;
  S.t == ST.length ? sheet() : page();
}
$("x2").onclick = () => $("m2").classList.remove("on");
$("v").addEventListener("click", (e) => {
  const b = e.target.closest("[data-st]");
  if (b?.matches("[data-edit]")) S.edit = true;
  if (b) goTo(ST[b.dataset.st - 1]);
  if (e.target.closest("[data-tav]")) tavern();
});
const AN2 = {
    STR: ["Strength", "Athletics · melee power"],
    DEX: ["Dexterity", "Acrobatics, Stealth · AC"],
    CON: ["Constitution", "Hit points · concentration"],
    INT: ["Intelligence", "Arcana, History · lore"],
    WIS: ["Wisdom", "Perception, Insight"],
    CHA: ["Charisma", "Persuasion, Deception"],
  },
  COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const spent = () => AB.reduce((t, a) => t + COST[S.ab.s[a]], 0);
function bon() {
  const o = S.ab,
    L = BG[S.b][3];
  if (!L.includes(o.p2)) o.p2 = L[0];
  if (!L.includes(o.p1) || o.p1 == o.p2) o.p1 = L.find((a) => a != o.p2);
  return (a) =>
    o.m == 111 ? +L.includes(a) : a == o.p2 ? 2 : a == o.p1 ? 1 : 0;
}
const pri = () => {
  const r = [...CL[S.c][3], "CON", "DEX", "WIS", "CHA", "INT", "STR"];
  return r.filter((a, i) => r.indexOf(a) == i);
};
// The standard scores (15, 14, 13, 12, 10, 8), arranged so the totals come out
// best once the background bonus is in. Bonuses the player picked stay put
const WEIGHT = [12, 7, 5, 3, 2, 1];
function recAb() {
  const o = S.ab,
    P = pri(),
    L = BG[S.b][3],
    best = P.filter((a) => L.includes(a));
  if (o.own !== S.b) {
    o.m = 21;
    [o.p2, o.p1] = best;
  }
  const plus = bon();
  let top = -1;
  (function place(left, got) {
    if (left.length) return left.forEach((n) => place(left.filter((x) => x != n), [...got, n]));
    // what counts is the modifier; the score itself only settles ties
    const v = got.reduce((t, n, i) => t + WEIGHT[i] * (Math.floor((n + plus(P[i])) / 2) + (n + plus(P[i])) / 100), 0);
    if (v > top) {
      top = v;
      P.forEach((a, i) => (o.s[a] = got[i]));
    }
  })([15, 14, 13, 12, 10, 8], []);
}
function abl() {
  const o = S.ab,
    b = bon(),
    L = BG[S.b][3],
    left = 27 - spent(),
    c = CL[S.c],
    // background bonus plus anything from feats
    up = (a) => fin(a) - o.s[a];
  const card = (a) => {
    const k = c[3].indexOf(a);
    return `<div class="ar ${k >= 0 ? "rec" : ""}"><h4>${AN2[a][0]}${k >= 0 ? `<em>★ ${k ? "Support" : "Primary"}</em>` : ""}</h4><p>${USE[a]}</p><div class="sp"><button data-d="${a}-" aria-label="Lower ${AN2[a][0]}" ${o.s[a] <= 8 ? "disabled" : ""}>−</button><span>${o.s[a]}</span><button data-d="${a}+" aria-label="Raise ${AN2[a][0]}" ${o.s[a] >= 15 || COST[o.s[a] + 1] - COST[o.s[a]] > left ? "disabled" : ""}>+</button></div><small>score ${fin(a)}${up(a) ? `<i>+${up(a)} bonus</i>` : ""}</small><strong>${sg(md(a))}</strong></div>`;
  };
  const chip = (d, on, t) => `<button class="chip ${on ? "on" : ""}" aria-pressed="${!!on}" ${d}>${t}</button>`,
    to2 = (k) => `<div class="chips"><span class="note">+${k} to</span>${L.map((a) => chip(`data-p="${k}:${a}"`, o["p" + k] == a, a)).join("")}</div>`;
  return {
    side: `${hero()}<div class="p"><div class="boxes three">${box(maxHP(), "Hit points", "#e58fb6")}${box(acOf(myKit()), "Armor class", "#f3c26b")}${box(sg(initiative()), "Initiative", "#9fe0d0")}</div></div>`,
    body: `<div class="abs"><div class="abt"><div class="chips"><span class="k">${BG[S.b][0]} bonus${q("Ability bonus")}</span>${chip('data-m="21"', o.m == 21, "+2 / +1")}${chip('data-m="111"', o.m == 111, "+1 / +1 / +1")}</div>${o.m == 21 ? to2(2) + to2(1) : `<p>+1 to ${L.join(", ")}</p>`}</div>
<div class="abt"><div class="chips"><span class="k">Points remaining</span><button class="nav" id="rc">★ Recommended</button><button class="nav" id="rs">Reset</button></div><p><b>${left}</b> of 27 · scores go from 8 to 15 before bonuses</p><div class="pips">${Array.from({ length: 27 }, (_, i) => `<i class="${i < 27 - left ? "u" : ""}"></i>`).join("")}</div></div>
${AB.map(card).join("")}</div>`,
    on() {
      each("[data-d]", ({ d }) => (o.s[d.slice(0, 3)] += d[3] == "+" ? 1 : -1));
      each("[data-m]", (d) => ((o.m = +d.m), (o.own = S.b)));
      each("[data-p]", ({ p }) => {
        const [k, a] = p.split(":");
        o.own = S.b;
        if (k == 2) o.p2 = a;
        else {
          if (a == o.p2) o.p2 = o.p1;
          o.p1 = a;
        }
      });
      each("#rc", recAb);
      each("#rs", () => AB.forEach((a) => (o.s[a] = 8)));
    },
  };
}
// ---- Skills ----
function skSrc() {
  const c = CL[S.c][0],
    [n, from, rec] = CSK[c],
    x = SP[S.s],
    a = [{ k: "cl", t: c + " skills", n, from, rec }];
  if (x.n == "Human")
    a.push({ k: "hu", t: "Human · Skillful", n: 1, from: [], rec: ["Perception", "Insight"] });
  if (x.n == "Elf")
    a.push({ k: "el", t: "Elf · Keen Senses", n: 1, from: ["Insight", "Perception", "Survival"], rec: ["Perception", "Insight"] });
  if (c == "Barbarian" && S.lv >= 3)
    a.push({ k: "pk", t: "Primal Knowledge", n: 1, from, rec: ["Survival", "Intimidation", "Nature"] });
  return a;
}
// Drop picks that no longer fit (class changed, now from background…); returns every proficient skill
function skFix() {
  const taken = [...BG[S.b][5]];
  for (const a of skSrc()) {
    S.ks[a.k] = (S.ks[a.k] || [])
      .filter((n) => (!a.from.length || a.from.includes(n)) && !taken.includes(n))
      .slice(0, a.n);
    taken.push(...S.ks[a.k]);
  }
  return taken;
}
function recSkills(rand) {
  const taken = [...BG[S.b][5]];
  // narrow lists first, so a broad one can't use up their only options
  const src = skSrc().sort((x, y) => (x.from.length || 99) - (y.from.length || 99));
  for (const a of src) {
    const pool = a.from.length ? a.from : SKL.map((x) => x[0]);
    S.ks[a.k] = (rand ? shuffle(pool) : [...a.rec, ...pool])
      .filter((n, i, r) => r.indexOf(n) == i && !taken.includes(n))
      .slice(0, a.n);
    taken.push(...S.ks[a.k]);
  }
}
// Skill picks, in the same shape as the other choices
function skAsk() {
  const taken = [...skFix(), ...extraSkills()],
    own = BG[S.b][5];
  return skSrc().map((a) => {
    const lock = taken.filter((n) => !S.ks[a.k].includes(n)),
      opts = SKL.filter((x) => !a.from.length || a.from.includes(x[0]) || own.includes(x[0])).map((x) => [x[0], x[2]]);
    return { id: "ks" + a.k, k: a.k, t: a.t, n: Math.min(a.n, opts.filter((o) => !lock.includes(o[0])).length), opts, rec: a.rec, lock, own, why: `Skills are what you're good at outside of combat. Your background already gave you ${own.join(" and ")}.` };
  });
}
// ---- choices: every question a step asks, in one dropdown ----
// Skills go with the background, because by then nothing can clash with them.
// Level-up feats go with the ability scores they raise
const stepOf = (id) =>
  /^a\d/.test(id) ? "Abilities" : /^(size|lang|kin)$/.test(id) ? "Species" : /^(exp|lore|bms|fws)$/.test(id) ? "Skills" : /^(tool|bg.|h[fu].?|lf|lo[lacms])$/.test(id) ? "Background" : "Class";
const chOf = (n) => chFix().filter((c) => stepOf(c.id) == n);
const got = (c) => (c.k ? S.ks[c.k] || [] : O(c.id)),
  give = (c, l) => ((c.k ? S.ks : S.o)[c.k || c.id] = l),
  full = (c) => got(c).length >= c.n,
  // languages are a matter of taste: a random pick, not a recommended one
  tongue = (c) => /lang/.test(c.id),
  // what's picked, topped up with the recommended ones
  fill = (c, l) => {
    const all = c.opts.map((o) => o[0]).filter((n) => !(c.lock || []).includes(n));
    return [...new Set([...l, ...c.rec, ...(tongue(c) ? shuffle(all) : all)])].filter((n) => all.includes(n)).slice(0, c.n);
  };
function asks(id, t, list) {
  const L = list();
  if (!L.length) return;
  return {
    id,
    t,
    v: [...new Set(L.flatMap(got))].join(", "),
    left: L.filter((c) => !full(c)).map((c) => (c.n > 1 ? `${c.t} (${c.n - got(c).length} more)` : c.t)),
    draw: () => ask(list),
    next() {
      const l = list(),
        i = l.findIndex((c) => c.id == S.ch),
        n = i >= 0 && full(l[i]) && (l.slice(i).find((c) => !full(c)) || l.find((c) => !full(c)));
      return n && (() => ((S.ch = n.id), rd()));
    },
  };
}
function ask(list) {
  const L = list(),
    left = L.filter((c) => !full(c)).length;
  if (!L.some((c) => c.id == S.ch)) S.ch = (L.find((c) => !full(c)) || L[0]).id;
  const c = L.find((x) => x.id == S.ch),
    sel = got(c),
    big = c.opts.some((o) => o[1].length > 110),
    tag = (n) => (c.lock && c.lock.includes(n) ? (c.own.includes(n) ? "✔ Background" : "✔ Taken") : c.rec.slice(0, c.k ? 9 : c.n).includes(n) ? "★" : "");
  return {
    body: `<div class="qs ${L.length > 1 ? "" : "one"} ${L.length > 10 ? "many" : ""}">${L.length > 1 ? `<div class="list">${L.map((x) => `<button class="cq ${x == c ? "on" : ""} ${full(x) ? "ok" : ""}" data-ch="${x.id}"><span>${x.t}${L.length < 11 && got(x).length ? `<i>${got(x).join(", ")}</i>` : ""}</span><b>${full(x) ? "✔" : got(x).length + "/" + x.n}</b></button>`).join("")}<button class="nav" id="ra" ${left ? "" : "disabled"}>★ Recommend the rest</button></div>` : ""}
<div><div class="tools"><h4>${c.t} <span class="pill">${sel.length}/${c.n}</span></h4><button class="nav" id="r1">${tongue(c) ? `${DIE} Random language${c.n > 1 ? "s" : ""}` : "★ Recommended"}</button></div>${c.why ? `<p>${c.why}</p>` : ""}
<div class="sg ${big ? "wide2" : ""}" data-pages="ft${c.id}">${c.opts.map(([n, d]) => `<button class="sc qa ${sel.includes(n) ? "on" : sel.length >= c.n && c.n > 1 ? "full" : ""} ${c.lock && c.lock.includes(n) ? "lock" : ""}" data-op="${esc(n)}" aria-pressed="${sel.includes(n)}"><div class="sh"><b>${n}</b><em>${tag(n)}</em></div>${d ? `<p>${d}</p>` : ""}</button>`).join("")}</div></div></div>`,
    on() {
      each("[data-ch]", (d) => (S.ch = d.ch));
      each("[data-op]", ({ op: n }) => {
        if (sel.includes(n)) give(c, sel.filter((x) => x != n));
        else if (c.lock && c.lock.includes(n)) return;
        else if (c.n == 1) give(c, [n]);
        else if (sel.length < c.n) give(c, [...sel, n]);
      });
      each("#r1", () => give(c, fill(c, [])));
      each("#ra", () => {
        // an answer can bring new questions, so go round until none are open
        for (let i = 0; i < 8; i++) {
          const open = list().filter((x) => !full(x));
          if (!open.length) break;
          const x = open[0];
          give(x, fill(x, got(x)));
          for (const y of open.slice(1)) if (!y.k) give(y, fill(y, got(y)));
        }
      });
    },
  };
}
// ---- Story: name, details and backstory ----
// Family lists follow the species; drow have their own
const nameSet = () => {
  const x = SP[S.s],
    l = x.L[S.l[S.s] || 0];
  return NM[l && l.n == "Drow" ? "Drow" : x.n];
};
const DIE = `<svg class="die" viewBox="0 0 14 13" aria-hidden="true"><path d="M6 0h2v1h-2zM4 1h2v1h-2zM8 1h2v1h-2zM2 2h2v1h-2zM10 2h2v1h-2zM0 3h2v1h-2zM6 3h2v1h-2zM12 3h2v1h-2zM0 4h1v1h-1zM5 4h1v1h-1zM8 4h1v1h-1zM13 4h1v1h-1zM0 5h1v1h-1zM5 5h1v1h-1zM8 5h1v1h-1zM13 5h1v1h-1zM0 6h1v1h-1zM4 6h1v1h-1zM9 6h1v1h-1zM13 6h1v1h-1zM0 7h1v1h-1zM3 7h1v1h-1zM10 7h1v1h-1zM13 7h1v1h-1zM0 8h1v1h-1zM2 8h10v1h-10zM13 8h1v1h-1zM0 9h2v1h-2zM4 9h1v1h-1zM9 9h1v1h-1zM12 9h2v1h-2zM2 10h2v1h-2zM5 10h1v1h-1zM8 10h1v1h-1zM10 10h2v1h-2zM4 11h6v1h-6zM6 12h2v1h-2z"/></svg>`;
const pick = (a) => a[rnd(a.length)];
function oneName() {
  const N = nameSet(),
    cut = (t) => t.split(" ").map((p) => p.split("/")),
    [s, sp, sm] = pick(cut(N.s)),
    [e, ep, em] = pick(cut(N[S.d.st] || `${N.f} ${N.m} ${N.n}`));
  return { n: `${s}${e} ${pick(N.l.split(" "))}`, p: `${sp}-${ep}`, m: `${cap(sm)} ${em}` };
}
// New suggestions; locked ones stay put
function rollNames() {
  const keep = (S.d.names || []).filter((x) => x.lock),
    out = [...keep];
  while (out.length < 6) {
    const x = oneName();
    if (!out.some((y) => y.n.split(" ")[0] == x.n.split(" ")[0])) out.push(x);
  }
  S.d.names = out;
  S.d.nk = nameSet().s;
}
// The backstory is written from the background, class, name and pronouns, so
// it stays in step with them until the player edits it themselves
function tale() {
  const d = S.d;
  if (d.bs != null) return d.bs;
  if (!d.r) return "";
  const b = BSTORY[BG[S.b][0]],
    at = (a, i) => a[d.r[i] % a.length],
    [they, them, their, themself] = PRON[d.pr || "They/them"],
    w = { n: (d.nm || "").trim().split(" ")[0] || "Our hero", they, them, their, themself };
  return [at(b.a, 0), at(b.b, 1), at(CSTORY[CL[S.c][0]], 2), at(WHY, 3)]
    .map((t) => t.replace(/\{(\w+)\}/g, (_, k) => w[k] || cap(w[k.toLowerCase()])))
    .join(" ");
}
const rollTale = () => {
  S.d.r = [rnd(60), rnd(60), rnd(60), rnd(80)];
  S.d.bs = null;
};
// Fill in the whole step at random
function rollStory() {
  S.d = { st: S.d.st, pr: S.d.pr, pl: S.d.pl };
  rollNames();
  S.d.nm = S.d.names[0].n;
  S.d.al = pick(ALIGN.slice(0, 6));
  for (const [k, , ideas] of PERS) S.d[k] = pick(ideas);
  rollTale();
}
function story(row) {
  const d = S.d;
  // species changed since the last roll: fresh suggestions
  if (d.nk != nameSet().s) {
    d.names = [];
    rollNames();
  }
  const pick1 = (id, t, list, v, none) => `<div><label class="k" for="${id}">${t}</label><select class="in" id="${id}">${none ? `<option value="">${none}</option>` : ""}${list.map((a) => `<option ${a == v ? "selected" : ""}>${a}</option>`).join("")}</select></div>`;
  return {
    side: `${hero()}<div class="p" style="text-align:center"><h2 id="who">${esc(d.nm) || "Unnamed hero"}</h2><p>${spName()} ${cls()} · ${BG[S.b][0]}</p></div>`,
    body: `<button class="nav" id="rall">${DIE} Randomize everything here</button><div class="tale"><div><label class="k" for="pl">Player name <small>(needed)</small></label><input class="in" id="pl" required pattern=".*\\S.*" maxlength="40" value="${esc(d.pl)}" placeholder="Your own name, printed on the sheet" autocomplete="off">
<label class="k gap" for="nm">Character name <small>(needed)</small></label><input class="in" id="nm" required pattern=".*\\S.*" maxlength="60" value="${esc(d.nm)}" placeholder="Type one, or pick below" autocomplete="off">
<div class="row"><span class="k">${nameSet() == NM.Drow ? "Drow" : SP[S.s].n}</span>${[["", "Any"], ["f", "Feminine"], ["m", "Masculine"], ["n", "Neutral"]].map(([v, t]) => `<button class="chip ${(d.st || "") == v ? "on" : ""}" aria-pressed="${(d.st || "") == v}" data-ns="${v}">${t}</button>`).join("")}</div>
<div class="names">${d.names.map((x, i) => `<div class="nc ${x.n == d.nm ? "on" : ""}"><button data-nm="${i}"><b>${x.n}</b><small>${x.p}</small><small>“${x.m}”</small></button><button class="lkb" data-lk="${i}" aria-pressed="${!!x.lock}" title="Keep this name when rolling new ones">${x.lock ? "Locked" : "Lock"}</button></div>`).join("")}</div>
<button class="nav wide" id="rnm">${DIE} New names</button></div>
<div><div class="duo">${pick1("pr", "Pronouns", Object.keys(PRON), d.pr || "They/them")}${pick1("al", "Alignment", ALIGN, d.al, "Undecided")}</div>
${PERS.map(([k, t]) => `<div class="fr"><label class="k" for="f-${k}">${t}</label><input class="in" id="f-${k}" data-f="${k}" maxlength="140" value="${esc(d[k])}"><button class="nav" data-rf="${k}" aria-label="Random ${t.toLowerCase()}" title="Random ${t.toLowerCase()}">${DIE}</button></div>`).join("")}
<div class="fr top"><label class="k" for="bs">Backstory</label><button class="nav" id="rbs">${DIE} Randomize backstory</button></div>
<textarea class="in" id="bs" maxlength="3000" placeholder="Write your own, or randomize one based on your ${BG[S.b][0]} background.">${esc(tale())}</textarea></div></div>`,
    on() {
      // typing only stores the text; redrawing would steal the cursor
      const showTale = () => d.bs == null && ($("bs").value = tale());
      const ready = () => {
        const R = rows("Background"),
          r = R.find((x) => x.id == "story"),
          [label, go, wait] = onward(R, r);
        $("go").onclick = go;
        $("go").textContent = label;
        $("go").classList.toggle("wait", !!wait);
        const h = document.querySelector('[data-row="story"]');
        if (!wait) hush();
        if (!h) return;
        h.children[1].textContent = d.nm || "";
        h.children[2].textContent = wait ? "To do" : "✔";
        h.children[2].classList.toggle("ok", !wait);
      };
      $("nm").oninput = (e) => {
        d.nm = e.target.value;
        ready();
        $("who").textContent = d.nm || "Unnamed hero";
        showTale();
        sm();
      };
      $("pl").oninput = (e) => {
        d.pl = e.target.value;
        ready();
      };
      $("bs").oninput = (e) => (d.bs = e.target.value || (d.r ? "" : null));
      $("al").onchange = (e) => (d.al = e.target.value);
      $("pr").onchange = (e) => ((d.pr = e.target.value), showTale());
      document.querySelectorAll("[data-f]").forEach((e) => (e.oninput = () => (d[e.dataset.f] = e.value)));
      each("[data-nm]", (e) => ((d.nm = d.names[e.nm].n), sm()));
      each("[data-lk]", (e) => (d.names[e.lk].lock ^= 1));
      each("[data-rf]", ({ rf }) => (d[rf] = pick(PERS.find((p) => p[0] == rf)[2].filter((t) => t != d[rf]))));
      each("[data-ns]", (e) => ((d.st = e.ns), rollNames()));
      each("#rnm", rollNames);
      each("#rbs", rollTale);
      each("#rall", () => (rollStory(), sm()));
    },
  };
}
// ---- Ready-made characters ----
function exm() {
  $("m2t").textContent = "Start from a ready-made character";
  $("m2b").innerHTML =
    `<p class="note">Pick one and every step is filled in for you. You can still go back and change anything.</p><div class="grid">${EX.map((e, i) => {
      const x = SP.find((s) => s.n == e[1]),
        l = x.L[e[2]],
        c = CL.find((k) => k[0] == e[4]);
      return `<button class="tile" data-x="${i}">${ch({ ...x.v, ...(l ? l.v : {}), robe: c[5] }, "40 30 220 220")}${e[0]}<small class="note" style="display:block;padding:0 8px">${l ? l.n.replace(/ ·.*| Elf$/, "") + " " : ""}${e[1]} ${e[4]}<br>${e[5]}</small></button>`;
    }).join("")}</div>`;
  document.querySelectorAll("[data-x]").forEach(
    (b) =>
      (b.onclick = () => {
        const e = EX[+b.dataset.x];
        askLevel("", exm, (lv) =>
          build(
            SP.findIndex((s) => s.n == e[1]),
            e[2],
            BG.findIndex((k) => k[0] == e[3]),
            CL.findIndex((k) => k[0] == e[4]),
            lv,
          ),
        );
      }),
  );
  $("m2").classList.add("on");
}
// Fill every step with recommended picks and jump to the summary
function build(si, li, bi, ci, lv = 1, rand = false) {
  S.lv = lv;
  S.s = si;
  S.l[si] = li;
  S.b = bi;
  S.c = ci;
  S.sel = {};
  S.ks = {};
  S.o = {};
  S.rand = rand;
  S.img = null;
  S.ab.own = null;
  S.eq = rand ? rnd(EQ[CL[ci][0]].k.length) : 0;
  S.bq = 0;
  S.own = {};
  // order matters: features look at scores and skills, spells look at features
  recAb();
  recSkills(rand);
  recChoices(rand);
  recForms(rand);
  recSpells(rand);
  S.p = { s: si, c: ci, b: bi };
  S.tk = {};
  S.hp = S.ws = null;
  S.rage = false;
  S.cast = {};
  S.tp = S.hd = 0;
  rollStory();
  S.seen = Object.fromEntries(ST.map((_, i) => [i + 1, 1]));
  $("m2").classList.remove("on");
  // the sheet needs a player name, so stop there if we don't have one yet
  need("Background").length ? to("Background", "story") : to("Summary");
}
// Randomized Character: everything is a surprise except the ability scores,
// which still suit the class so the hero is playable
function askRandom() {
  $("m2t").textContent = "Randomized Character";
  askLevel("", null, (lv) => {
    S.lv = lv;
    randomHero();
  });
}
// Dealt like cards: nothing comes up again until everything has had a turn
function deal(what, n) {
  let left;
  try {
    left = JSON.parse(localStorage["origin " + what]);
  } catch (e) {}
  if (!Array.isArray(left) || !left.length || left.some((i) => !(i >= 0 && i < n))) left = shuffle([...Array(n).keys()]);
  const got = left.pop();
  try {
    localStorage["origin " + what] = JSON.stringify(left);
  } catch (e) {}
  return got;
}
function randomHero() {
  const si = deal("species", SP.length);
  build(si, rnd(SP[si].L.length || 1), deal("backgrounds", BG.length), deal("classes", CL.length), S.lv, true);
}
// Bardic Inspiration: a few questions, then a character built from the answers
function quiz(i = 0, ans = []) {
  const n = QZ.length + 1,
    head = `<div class="note">Question ${i + 1} of ${n}</div><div class="bar"><i style="width:${(i / n) * 100}%"></i></div>`;
  $("m2t").textContent = "Bardic Inspiration";
  if (i == QZ.length)
    return askLevel(head, () => quiz(i - 1, ans.slice(0, -1)), (lv) => build(...fromQuiz(ans), lv));
  const [q, opts] = QZ[i];
  $("m2b").innerHTML =
    `${head}<h3 class="qq">${q}</h3><div class="sg">${opts.map((o, k) => `<button class="sc qa" data-q="${k}"><div class="sh"><b>${o.t}</b></div>${o.h ? `<p>${o.h}</p>` : ""}</button>`).join("")}</div>${i ? '<button class="nav" id="qb" style="margin-top:14px">◀ Back</button>' : ""}`;
  document.querySelectorAll("[data-q]").forEach(
    (b) => (b.onclick = () => quiz(i + 1, [...ans, +b.dataset.q])),
  );
  if (i) $("qb").onclick = () => quiz(i - 1, ans.slice(0, -1));
  $("m2").classList.add("on");
}
// Last question before a character is made for you: who's playing, and the level
function askLevel(head, back, done) {
  let lv = 1;
  $("m2b").innerHTML =
    `${head}<label class="k" for="rnm">Your name</label><input class="in" id="rnm" maxlength="40" autocomplete="given-name" placeholder="Who's playing?" value="${esc(S.d.pl || "")}"><span class="k rlk">Character level</span><div class="lvls">${Array.from({ length: 12 }, (_, i) => `<button class="sc qa" data-lv="${i + 1}"><b>${i + 1}</b></button>`).join("")}</div><p class="note">New to D&amp;D or starting a new campaign? Pick level 1. If you're joining a game already underway, ask your DM.</p><button class="cta" id="rgo">${DIE} Create my hero</button>${back ? '<button class="nav" id="qb" style="margin-top:14px">◀ Back</button>' : ""}`;
  const all = document.querySelectorAll("[data-lv]"),
    mark = () => {
      all.forEach((b) => (b.classList.toggle("on", b.dataset.lv == lv), b.setAttribute("aria-pressed", b.dataset.lv == lv)));
      $("rgo").disabled = !$("rnm").value.trim();
    };
  all.forEach((b) => (b.onclick = () => ((lv = +b.dataset.lv), mark())));
  $("rnm").oninput = mark;
  // no short form here: a handler that returns false swallows the key
  $("rnm").onkeydown = (e) => {
    if (e.key == "Enter") $("rgo").click();
  };
  $("rgo").onclick = () => {
    S.d.pl = $("rnm").value.trim();
    done(lv);
  };
  if (back) $("qb").onclick = back;
  mark();
  $("m2").classList.add("on");
  $("rnm").focus();
}
// Answers -> [species, lineage, background, class] indexes
function fromQuiz(ans) {
  const pick = ans.map((k, i) => QZ[i][1][k]),
    pts = {},
    r = (n) => Math.floor(Math.random() * n);
  // some questions count more (party role); ties go to the earlier answer
  pick.forEach((o, i) => {
    for (const c in o.c || {}) pts[c] = (pts[c] || 0) + o.c[c] * (QZ[i][2] || 1);
  });
  const cn = Object.keys(pts).sort((x, y) => pts[y] - pts[x])[0],
    ci = CL.findIndex((c) => c[0] == cn),
    bs = pick.find((o) => o.b).b,
    bn = bs.find((n) => BG.find((b) => b[0] == n)[3].includes(CL[ci][3][0])) || bs[0],
    ss = pick.find((o) => o.s).s,
    sn = ss.length ? ss[r(ss.length)] : SP[r(SP.length)].n,
    si = SP.findIndex((x) => x.n == sn);
  return [si, r(SP[si].L.length || 1), BG.findIndex((b) => b[0] == bn), ci];
}
// Scale the desktop layout (see styles.css) to fill the window
const fit = () =>
  document.documentElement.style.setProperty("--z", Math.min(innerWidth / 1280, innerHeight / 680));
let sized;
// the pages depend on the room there is, and on the size of the letters
const repage = () => {
  clearTimeout(sized);
  sized = setTimeout(() => !PHONE.matches && document.querySelector("[data-pages]") && rd(), 120);
};
addEventListener("resize", () => (fit(), repage()));
document.fonts?.addEventListener("loadingdone", repage);
fit();
rd();

// ---- help pop-ups ----
// One shared bubble that opens below whatever you point at. It lives outside the
// panels, so nothing can cut it off, and it stays inside the window.
function help(e) {
  const o = e.target.closest && e.target.closest(".q, .fi, .ring, .abx, .ic[data-t], [data-tip]"),
    tip = $("tip"),
    // a feature whose whole text is already on screen needs no bubble
    txt = o && o.matches(".nor") && o.querySelector("small"),
    show = o && !(txt && txt.scrollHeight <= txt.clientHeight + 1);
  tip.classList.toggle("on", !!show);
  if (!show) return;
  const t = o.querySelector(".tip");
  tip.classList.toggle("lg", !!o.dataset.tip);
  if (t) tip.innerHTML = t.innerHTML;
  else if (o.dataset.tip) tip.innerHTML = TIPS[o.dataset.tip];
  else tip.textContent = o.dataset.t;
  const r = o.getBoundingClientRect(),
    w = tip.offsetWidth,
    h = tip.offsetHeight,
    under = r.bottom + 8,
    over = r.top - h - 8;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  tip.style.top = (under + h > innerHeight - 8 && over >= 8 ? over : under) + "px";
}
["pointerover", "focusin", "click"].forEach((n) => document.addEventListener(n, help));
document.addEventListener("scroll", () => $("tip").classList.remove("on"), true);
