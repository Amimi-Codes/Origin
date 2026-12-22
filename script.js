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
  let s = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><path d="M66 340Q70 230 150 222Q230 230 234 340Z" fill="${v.robe}"/><path d="M118 224Q150 266 182 224Z" fill="#0004"/><path d="M150 226V340" stroke="#0002" stroke-width="3"/>`;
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
  S = {
    t: 1,
    s: 0,
    c: 0,
    b: 0,
    lv: 1,
    sel: {},
    sk: 0,
    sf: "all",
    sl: "all",
    pg: {},
    kk: 0,
    ks: {},
    eq: 0,
    bq: 0,
    o: {},
    forms: [],
    done: {},
    fh: {},
    ch: 0,
    ab: {
      s: { STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8 },
      m: 21,
      p2: null,
      p1: null,
    },
    l: {},
    p: {},
    d: {},
  },
  // S.d = story step: nm name, names suggestions, st style, pr pronouns, r story
  // picks, bs backstory text once the player has edited it, plus the PERS fields
  rnd = (n) => Math.floor(Math.random() * n),
  shuffle = (a) =>
    a
      .map((x) => [Math.random(), x])
      .sort((x, y) => x[0] - y[0])
      .map((x) => x[1]),
  esc = (t) =>
    String(t || "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
  $ = (i) => document.getElementById(i),
  // step number by name, and jumping to a step
  at = (n) => ST.indexOf(n) + 1,
  to = (n) => {
    // moving forward finishes the step you were on; the summary has nothing to finish
    if (at(n) > S.t) S.done[S.t] = 1;
    if (at(n) == ST.length) S.done[ST.length] = 1;
    S.t = at(n);
    S.wild = 0;
    rd();
    sm();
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
const spName = () => {
  const x = SP[S.s],
    l = x.L[S.l[S.s] || 0];
  return l ? l.n + (/Elf|Gnome|Giant/.test(l.n) ? "" : " " + x.n) : x.n;
};
function sp() {
  const x = SP[S.s],
    li = S.l[S.s] || 0,
    l = x.L[li],
    dv = l && l.dv !== undefined ? l.dv : x.dv,
    spd = (l && l.sp) || x.sp,
    res = (l && l.r) || x.r || "—";
  const tr = [...x.tr, ...((l && l.x) || [])];
  $("v").innerHTML =
    `<div class="stage"><div class="col">${steps()}<a class="nav back" href="./">◀ Want a different start? Back to the tavern</a><div class="p" style="flex:1"><div class="k">Heritage</div><h2>${x.n}</h2><p>${x.s}</p>${l && l.d ? `<p><b style="color:var(--g)">${l.n}.</b> ${l.d}</p>` : ""}<div class="note">${x.L.length ? x.lh + ": choose one lineage →" : "No lineages. Every " + x.n + " shares the same traits."}</div></div></div>
<div class="hero">${ch(look())}</div>
<div class="col"><div class="p"><div class="k">At a glance</div><div class="boxes">${box(spd + " ft", "Speed", "#f3c26b")}${box(x.z.replace(" or ", " / "), "Size", "#e0793a")}${box(dv ? dv + " ft" : "—", "Darkvision", "#9fe0d0")}${box(res, "Resist", "#e58fb6")}</div></div>
<div class="p" style="flex:1">${x.L.length ? `<div class="k">${x.lh}</div><div class="chips">${x.L.map((q, i) => `<button class="chip ${i == li ? "on" : ""}" data-l="${i}">${q.n}</button>`).join("")}</div>` : ""}<div class="k">Traits</div><ul class="tr">${tr.map((t) => `<li><b>${t[0]}</b>${t[1] ? " · " + t[1] : ""}</li>`).join("")}</ul><button class="cta" id="pk">Choose ${l ? l.n.replace(/ Giant$/, "") : x.n}</button></div></div></div>
<div class="rail"><div class="strip">${SP.map((q, i) => `<div class="th ${i == S.s ? "on" : ""}" data-i="${i}">${ch(look(i), "40 30 220 220")}<em>${q.n}</em></div>`).join("")}</div><button class="nav" id="al">▦ View all</button></div>`;
  document.querySelectorAll("[data-l]").forEach(
    (b) =>
      (b.onclick = () => {
        S.l[S.s] = +b.dataset.l;
        sp();
      }),
  );
  document.querySelectorAll(".th").forEach(
    (b) =>
      (b.onclick = () => {
        S.s = +b.dataset.i;
        sp();
      }),
  );
  $("al").onclick = all;
  $("pk").onclick = () => {
    S.p.sp = spName();
    to("Class");
  };
  const o = document.querySelector(".th.on");
  o && o.scrollIntoView({ inline: "center", block: "nearest" });
}
const rg = (a, c) => {
  const k = c[3].indexOf(a);
  return `<div class="ring ${k == 0 ? "a" : k == 1 ? "b" : ""}" style="--p:${k == 0 ? 100 : k == 1 ? 72 : 20}"><i>${a}<small>${k == 0 ? "Primary" : k == 1 ? "Support" : ""}</small></i></div>`;
};
const hasSp = () => srcs().length > 0;
function steps() {
  // a finished step stays lit, and only finished steps can be opened
  const r = reach(),
    ready = !need(ST[r - 1]).length,
    fin = (k) => !!S.done[k] && (k < r || ready),
    far = Math.max(S.t, ...ST.map((_, i) => (fin(i + 1) ? i + 1 : 0)));
  return `<div class="p"><div class="k">Character creation</div><div class="bar"><i style="width:${(far / ST.length) * 100}%"></i></div><div class="st">${ST.map(
    (n, i) => {
      const k = i + 1,
        off = n == "Spells" && !hasSp(),
        ok = !off && fin(k),
        shut = !off && !ok && k != S.t;
      return `<button class="s ${k == S.t ? "on" : ""} ${ok ? "dn" : ""} ${off ? "off" : ""}" data-st="${k}" ${off || shut ? "disabled" : ""} title="${off ? "No spell choices for this combination" : shut ? "Not finished yet" : n}"><b>${off ? "–" : k}</b>${n}</button>`;
    },
  ).join("")}</div></div>`;
}
// icon with its name underneath, for classes and backgrounds
const blocks = (list, at) =>
  list.map((q, i) => `<button class="ci ${i == at ? "on" : ""}" data-i="${i}" aria-pressed="${i == at}"><span>${q[1]}</span><b>${q[0]}</b></button>`).join("");
function bg() {
  const b = BG[S.b];
  $("v").innerHTML =
    `<div class="stage"><div class="col" style="align-items:center">${steps()}<div class="cl">${blocks(BG, S.b)}</div></div>
<div class="hero">${ch(look())}<div class="badge">${b[1]}</div></div>
<div class="col"><div class="p"><div class="k">Background</div><h2>${b[0]}</h2><p>${b[2]}</p><div class="k">Ability scores · +2/+1 or +1/+1/+1</div><div class="boxes" style="grid-template-columns:repeat(3,1fr)">${b[3].map((a) => box(a, "Ability", "#f3c26b")).join("")}</div>
<ul class="tr" style="max-height:none"><li><b>Origin Feat</b>${q("Origin Feat")} · ${b[4]}</li><li><b>Skills</b> · ${b[5].join(", ")}</li><li><b>Tool</b> · ${b[6]}</li></ul><button class="cta" id="pk">Choose ${b[0]}</button></div></div></div>`;
  document.querySelectorAll(".ci").forEach(
    (q) =>
      (q.onclick = () => {
        S.b = +q.dataset.i;
        bg();
      }),
  );
  $("pk").onclick = () => {
    S.p.bg = b[0];
    goTo("Skills");
  };
}
function cl() {
  const c = CL[S.c],
    f = F[c[0]],
    [die, role] = c[4].split(" · ");
  $("v").innerHTML =
    `<div class="stage"><div class="col" style="align-items:center">${steps()}<div class="cl">${blocks(CL, S.c)}</div></div>
<div class="hero">${ch(look(S.s, c[5]))}<div class="badge">${c[1]}</div></div>
<div class="col"><div class="p"><div class="k">${role}</div><h2>${c[0]}</h2><div class="pill">Hit Point Die: ${die.toUpperCase()}${q("Hit Point Die")}</div><p>${c[2]}</p>
<div class="k">Class features</div><div class="ft">${f.map((t) => `<div class="fi ${t[0] > S.lv ? "lk" : ""}" tabindex="0"><span>${t[1]}</span><div class="tip"><b>${t[2]}</b><em>Level ${t[0]}</em>${t[3]}</div></div>`).join("")}</div>
<div class="k">Recommended stat distribution</div><div class="rings">${AB.map((a) => rg(a, c)).join("")}</div>
<div class="row"><div class="lvl"><button id="lm">−</button><span>Level ${S.lv}</span><button id="lp">+</button></div><button class="nav" id="lu">View level up traits</button></div>
${c[0] == "Druid" && S.lv >= 3 ? `<div class="k gap">Druid circle</div><div class="chips">${SUB.Druid.map((s) => `<button class="chip ${sub() == s[0] ? "on" : ""}" aria-pressed="${sub() == s[0]}" data-ci="${s[0]}">${s[0].replace("Circle of the ", "")}</button>`).join("")}</div><p class="note">${subRow() ? subRow()[1][3] : "Pick a circle. The Moon circle can turn into stronger beasts."}</p>` : ""}
<button class="cta" id="pk">Choose ${c[0]}</button></div></div></div>`;
  document.querySelectorAll(".ci").forEach(
    (q) =>
      (q.onclick = () => {
        S.c = +q.dataset.i;
        cl();
      }),
  );
  document.querySelectorAll("[data-ci]").forEach(
    (q) =>
      (q.onclick = () => {
        S.o.sub = [q.dataset.ci];
        cl();
      }),
  );
  $("lm").onclick = () => {
    S.lv = Math.max(1, S.lv - 1);
    cl();
  };
  $("lp").onclick = () => {
    S.lv = Math.min(12, S.lv + 1);
    cl();
  };
  $("lu").onclick = () => {
    $("m2t").textContent = c[0] + " · Level-up traits";
    $("m2b").innerHTML = `<div class="lrs">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      .map((l) => {
        const g = f
          .filter((t) => t[0] == l)
          .map((t) => `<li>${t[1]} <b>${t[2]}</b> · ${t[3]}</li>`);
        if (l == 3)
          g.push("<li>🌟 <b>Subclass</b> · Choose your specialty in the Features step.</li>");
        if (ASIL(c[0]).includes(l))
          g.push("<li>📈 <b>Feat</b> · +2 to one ability score, +1 to two, or another feat.</li>");
        if (l == 5 || l == 9)
          g.push(`<li>🎓 <b>Proficiency Bonus +${l == 5 ? 3 : 4}</b></li>`);
        return `<div class="lr ${l <= S.lv ? "on" : ""}"><b>Level ${l}</b><ul>${g.join("")}</ul></div>`;
      })
      .join("")}</div>`;
    $("m2").classList.add("on");
  };
  $("pk").onclick = () => {
    S.p.cl = c[0];
    if (needCircle()) return tell("Choose your Druid circle first.");
    // Druids pick their Wild Shape forms next
    formN() ? toWild() : goTo("Background");
  };
}
function go(d) {
  if (S.t > 3) return;
  if (S.t == 1) {
    S.s = (S.s + d + SP.length) % SP.length;
    sp();
  } else if (S.t == 3) {
    S.b = (S.b + d + BG.length) % BG.length;
    bg();
  } else {
    S.c = (S.c + d + CL.length) % CL.length;
    cl();
  }
}
function all() {
  $("gr").innerHTML = SP.map(
    (q, i) =>
      `<button class="tile ${i == S.s ? "on" : ""}" data-i="${i}">${ch(look(i), "40 30 220 220")}${q.n}</button>`,
  ).join("");
  document.querySelectorAll(".tile").forEach(
    (t) =>
      (t.onclick = () => {
        S.s = +t.dataset.i;
        $("m").classList.remove("on");
        sp();
      }),
  );
  $("m").classList.add("on");
}
function sm() {
  $("sum").innerHTML =
    `Your hero: ${S.d.nm ? `<b>${esc(S.d.nm)}</b> · ` : ""}<b>${S.p.sp || "…"}</b> · <b>${S.p.cl || "…"}</b> · <b>${S.p.bg || "…"}</b>${((n) => (n ? ` · <b>${n} spells</b>` : ""))(known().length)}`;
}
function rd() {
  [sp, S.wild ? wild : cl, bg, skl, feat, spl, abl, eqp, story, sheet][S.t - 1]();
  document.body.classList.toggle("onsheet", S.t == ST.length);
  $("sum").hidden = S.t == ST.length;
  $("say").classList.remove("on");
}
$("x2").onclick = () => $("m2").classList.remove("on");
$("v").addEventListener("click", (e) => {
  const b = e.target.closest("[data-st]");
  if (b && !b.disabled) {
    // keep the summary line in step with whatever was on screen
    if (S.p.sp) S.p.sp = spName();
    if (S.p.cl) S.p.cl = cls();
    if (S.p.bg) S.p.bg = BG[S.b][0];
    to(ST[b.dataset.st - 1]);
  }
});
$("x").onclick = () => $("m").classList.remove("on");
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
function recAb() {
  const o = S.ab,
    T = [15, 14, 13, 12, 10, 8],
    P = pri(),
    best = P.filter((a) => BG[S.b][3].includes(a));
  P.forEach((a, i) => (o.s[a] = T[i]));
  o.m = 21;
  o.p2 = best[0];
  o.p1 = best[1];
}
function abl() {
  const o = S.ab,
    y = scrollY,
    b = bon(),
    L = BG[S.b][3],
    left = 27 - spent(),
    c = CL[S.c],
    // background bonus plus anything from feats
    up = (a) => fin(a) - o.s[a];
  const row = (a) => {
    const k = c[3].indexOf(a);
    return `<div class="ar ${k >= 0 ? "rec" : ""}"><div><b>${AN2[a][0]}</b><small>${AN2[a][1]}</small>${k >= 0 ? `<em>★ ${k ? "Support" : "Primary"}</em>` : ""}</div><div class="sp"><button data-a="${a}" data-d="-1" ${o.s[a] <= 8 ? "disabled" : ""}>−</button><span>${o.s[a]}</span><button data-a="${a}" data-d="1" ${o.s[a] >= 15 || COST[o.s[a] + 1] - COST[o.s[a]] > left ? "disabled" : ""}>+</button></div><div class="bn">${up(a) ? "+" + up(a) : ""}</div><div class="fv"><b>${fin(a)}</b><small>${sg(md(a))}</small></div></div>`;
  };
  const ch2 = (k, a) =>
    `<button class="chip ${o["p" + k] == a ? "on" : ""}" data-p="${k}:${a}">${a}</button>`;
  $("v").innerHTML = `<div class="stage"><div class="col">${steps()}
<div class="p"><div class="k">Points remaining</div><div class="pips">${Array.from({ length: 27 }, (_, i) => `<i class="${i < 27 - left ? "u" : ""}"></i>`).join("")}</div><div class="note"><b style="color:var(--g)">${left}</b> of 27 · scores range 8–15 before bonuses</div></div>
<div class="p"><div class="k">${BG[S.b][0]} bonus</div><div class="chips"><button class="chip ${o.m == 21 ? "on" : ""}" data-m="21">+2 / +1</button><button class="chip ${o.m == 111 ? "on" : ""}" data-m="111">+1 / +1 / +1</button></div>${o.m == 21 ? `<div class="note">+2 to</div><div class="chips">${L.map((a) => ch2(2, a)).join("")}</div><div class="note">+1 to</div><div class="chips">${L.map((a) => ch2(1, a)).join("")}</div>` : `<div class="note">+1 to ${L.join(", ")}</div>`}</div></div>
<div class="hero">${ch(look(S.s, c[5]))}<div class="badge">${c[1]}</div></div>
<div class="col"><div class="p"><div class="k">Ability scores</div><div class="boxes" style="grid-template-columns:repeat(3,1fr)">${box(maxHP(), "Hit points", "#e58fb6")}${box(acOf(eqOpts()[S.eq]), "Armor class", "#f3c26b")}${box(sg(initiative()), "Initiative", "#9fe0d0")}</div></div>
<div class="p"><div class="row" style="margin:0 0 6px"><button class="nav" id="rc">★ Recommended for ${c[0]}</button><button class="nav" id="rs">Reset</button></div>${AB.map(row).join("")}<button class="cta" id="pk">Confirm ability scores ▶</button></div></div></div>`;
  document.querySelectorAll("[data-d]").forEach(
    (e) =>
      (e.onclick = () => {
        o.s[e.dataset.a] += +e.dataset.d;
        S.p.ab = 0;
        abl();
      }),
  );
  document.querySelectorAll("[data-m]").forEach(
    (e) =>
      (e.onclick = () => {
        o.m = +e.dataset.m;
        S.p.ab = 0;
        abl();
      }),
  );
  document.querySelectorAll("[data-p]").forEach(
    (e) =>
      (e.onclick = () => {
        const [k, a] = e.dataset.p.split(":");
        if (k == 2) o.p2 = a;
        else {
          if (a == o.p2) o.p2 = o.p1;
          o.p1 = a;
        }
        S.p.ab = 0;
        abl();
      }),
  );
  $("rc").onclick = () => {
    recAb();
    S.p.ab = 0;
    abl();
  };
  $("rs").onclick = () => {
    AB.forEach((a) => (o.s[a] = 8));
    S.p.ab = 0;
    abl();
  };
  $("pk").classList.toggle("wait", spent() < 27);
  $("pk").onclick = () => {
    // new scores can rule out a level-up increase picked earlier (nothing goes
    // past 20): swap in one that fits instead of sending the player back
    const open = spent() < 27 ? [] : chFix().filter((c) => O(c.id).length < c.n),
      swap = open.length && open.every((c) => /^a\d+a$/.test(c.id));
    if (swap) recChoices();
    goTo("Gear");
    if (swap) tell(`With these scores, ${open.map((c) => `${c.t.split(":")[0]} is now ${O(c.id)[0]}`).join(" and ")}. You can change that in Features.`);
  };
  scrollTo(0, y);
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
function skl() {
  const A = skSrc(),
    a = A[Math.min(S.kk, A.length - 1)],
    y = scrollY,
    taken = skFix(),
    sel = S.ks[a.k],
    bgs = BG[S.b][5];
  const card = ([n, ab, d]) => {
    const on = sel.includes(n),
      fb = bgs.includes(n),
      other = !on && !fb && taken.includes(n);
    if (!fb && !other && a.from.length && !a.from.includes(n)) return "";
    const tag = fb
      ? "✔ Background"
      : other
        ? "✔ Taken"
        : a.rec.includes(n)
          ? "★ Recommended"
          : "";
    return `<div class="sc ${on ? "on" : ""} ${fb || other ? "lock" : ""} ${!on && !fb && !other && sel.length >= a.n ? "full" : ""}" data-k="${n}"><div class="sh"><b>${n}</b><em>${tag}</em></div><p class="gf"><b>Used for:</b> ${d}</p><div class="inf">Uses ${AN2[ab][0]}</div></div>`;
  };
  $("v").innerHTML =
    `<div class="spw"><div class="col">${steps()}<div class="p" style="text-align:center"><div style="width:170px;margin:0 auto">${ch(look(S.s, CL[S.c][5]), "40 30 220 220")}</div><div class="k">Your skills</div><p style="margin-top:8px">${taken.join(" · ")}</p></div></div>
<div class="p"><p>Skills are what you're good at outside of combat. You add your proficiency bonus (${sg(pb())}) when you roll for one you're trained in. Your background already gave you <b style="color:var(--g)">${bgs.join(" and ")}</b>.</p><div class="tools"><div class="chips">${A.map((x, i) => `<button class="chip ${x === a ? "on" : ""}" data-kk="${i}">${x.t}</button>`).join("")}</div><div class="row" style="margin:0"><span class="pill">Chosen ${sel.length}/${a.n}${q("Proficiency")}</span><button class="nav" id="rck">★ Use recommended skills</button></div></div>
<div class="sg">${SKL.map(card).join("")}</div><button class="cta" id="gok">Continue ▶</button></div></div>`;
  document.querySelectorAll("[data-k]").forEach(
    (e) =>
      (e.onclick = () => {
        const n = e.dataset.k,
          i = sel.indexOf(n);
        if (i >= 0) sel.splice(i, 1);
        else if (!taken.includes(n) && sel.length < a.n) sel.push(n);
        skl();
      }),
  );
  document.querySelectorAll("[data-kk]").forEach(
    (b) =>
      (b.onclick = () => {
        S.kk = +b.dataset.kk;
        skl();
      }),
  );
  $("rck").onclick = () => {
    recSkills();
    skl();
  };
  next("gok", "Features");
  scrollTo(0, y);
}
// ---- Features: every other choice from species, background, class and feats ----
function feat() {
  // a Druid's circle was already picked with the class
  const L = chFix().filter((c) => c.id != "sub" || cls() != "Druid"),
    y = scrollY,
    done = (c) => O(c.id).length >= c.n,
    left = L.filter((c) => !done(c)).length;
  if (!L.some((c) => c.id == S.ch)) S.ch = (L.find((c) => !done(c)) || L[0]).id;
  const c = L.find((x) => x.id == S.ch),
    sel = O(c.id),
    big = c.opts.some((o) => o[1].length > 110),
    pg = paged("ft" + c.id, c.opts, big ? 8 : 20);
  $("v").innerHTML =
    `<div class="spw"><div class="col">${steps()}<div class="p list ${L.length > 13 ? "many" : ""}"><div class="k">Your choices · ${left ? left + " to make" : "all done"}</div>${["Species", "Background", "Class"].filter((g) => L.some((x) => x.g == g)).map((g) => `<div class="cg">${g}</div>${L.filter((x) => x.g == g).map((x) => `<button class="cq ${x === c ? "on" : ""} ${done(x) ? "ok" : ""}" data-ch="${x.id}"><span>${x.t}</span><b>${done(x) ? "✔" : O(x.id).length + "/" + x.n}</b></button>`).join("")}`).join("")}</div><button class="nav" id="ra" ${left ? "" : "disabled"}>★ Recommend all remaining features</button></div>
<div class="p"><h2>${c.t}</h2>${c.why ? `<p>${c.why}</p>` : ""}<div class="tools"><div class="row" style="margin:0"><span class="pill">Chosen ${sel.length}/${c.n}</span></div><div class="row" style="margin:0"><button class="nav" id="r1">★ Recommend ${cap(c.t.split(": ").pop())}</button></div></div>
<div class="sg ${big ? "wide2" : ""}">${pg.items.map(([n, d]) => `<button class="sc qa ${sel.includes(n) ? "on" : sel.length >= c.n && c.n > 1 ? "full" : ""}" data-op="${esc(n)}" aria-pressed="${sel.includes(n)}"><div class="sh"><b>${n}</b><em>${c.rec.slice(0, c.n).includes(n) ? "★" : ""}</em></div>${d ? `<p>${d}</p>` : ""}</button>`).join("")}</div><div class="foot">${pg.bar}<button class="cta" id="gof">${left && !(left == 1 && !done(c)) ? "Next choice ▶" : `Continue to ${hasSp() ? "spells" : "ability scores"} ▶`}</button></div></div></div>`;
  const each = (q, f) => document.querySelectorAll(q).forEach((b) => (b.onclick = () => (f(b), feat())));
  each("[data-ch]", (b) => (S.ch = b.dataset.ch));
  each("[data-op]", (b) => {
    const n = b.dataset.op;
    if (sel.includes(n)) S.o[c.id] = sel.filter((x) => x != n);
    else if (c.n == 1) S.o[c.id] = [n];
    else if (sel.length < c.n) S.o[c.id] = [...sel, n];
  });
  pagerOn(feat);
  $("r1").onclick = () => {
    const all = c.opts.map((o) => o[0]);
    S.o[c.id] = [...new Set([...c.rec, ...all])].filter((n) => all.includes(n)).slice(0, c.n);
    feat();
  };
  $("ra").onclick = () => {
    recChoices();
    feat();
  };
  const last = !L.some((x) => x.id != c.id && !done(x));
  $("gof").classList.toggle("wait", !done(c));
  $("gof").onclick = () => {
    if (!done(c)) return tell(`Choose ${many(c.n - sel.length, "option")} for ${c.t}.`);
    if (last) return goTo(hasSp() ? "Spells" : "Abilities");
    const rest = chFix().filter((x) => !done(x)),
      i = L.findIndex((x) => x.id == c.id),
      then = rest.find((x) => L.findIndex((z) => z.id == x.id) > i) || rest.find((x) => x.id != c.id);
    S.ch = then.id;
    feat();
  };
  scrollTo(0, y);
}
// ---- Gear ----
const eqOpts = () => {
  const e = EQ[cls()];
  return [...e.k, ["Gold only", `${e.g} GP to buy your own gear with your DM`, 0, [], e.g]];
};
const gold = () => eqOpts()[S.eq][4] + (S.bq ? 50 : BGEAR[BG[S.b][0]][2]);
// Swap "a gaming set" and friends for the exact one that was picked
const gearList = () => {
  const t = O("tool")[0],
    bgk = S.bq ? "" : BGEAR[BG[S.b][0]][0].replace(/Artisan's Tools|Musical Instrument|Gaming Set/, (m) => t || m),
    kit = eqOpts()[S.eq][3].length ? eqOpts()[S.eq][1].replace(/Artisan's Tools or instrument/, O("mtool")[0] || "$&").replace(/Musical Instrument/, O("inst")[0] || "$&") : "";
  return [kit, bgk].filter(Boolean).join(", ");
};
const atk = (w) =>
  `<li><b>${w.n}</b> · ${sg(w.hit)} to hit · ${w.dmg} ${w.type}${w.rng ? " · " + w.rng : ""}${w.mas ? ` · <i>${w.mas}</i>` : ""}</li>`;
function eqp() {
  const O1 = eqOpts(),
    y = scrollY,
    b = BG[S.b][0],
    G = BGEAR[b];
  S.eq = Math.min(S.eq, O1.length - 1);
  const own = (names) => attacks([0, 0, 0, names]).filter((w) => names.includes(w.n));
  $("v").innerHTML =
    `<div class="spw"><div class="col">${steps()}<div class="p" style="text-align:center"><div class="face">${ch(look(S.s, CL[S.c][5]), "40 30 220 220")}</div><div class="boxes" style="grid-template-columns:repeat(2,1fr)">${box(acOf(O1[S.eq]), "Armor class", "#f3c26b")}${box(gold() + " GP", "Gold", "#e0793a")}</div></div></div>
<div class="p"><p>Take the standard kits and you're ready to play. The numbers are already worked out from your ability scores and features.</p><div class="k">From your class</div><div class="sg">${O1.map(
      (o, i) =>
        `<button class="sc qa ${i == S.eq ? "on" : ""}" data-e="${i}"><div class="sh"><b>${o[0]}</b><em>${i == 0 ? "★ Recommended" : ""}</em></div><p>${o[1]}${o[3].length ? ` · ${o[4]} GP` : ""}</p><div class="inf">🛡️ AC ${acOf(o)}</div>${o[3].length ? `<ul class="tr" style="max-height:none">${own(o[3]).map(atk).join("")}</ul>` : ""}</button>`,
    ).join("")}</div><div class="k gap">From your ${b} background</div><div class="sg">${[[`${b} kit`, `${G[0]} · ${G[2]} GP`, G[1]], ["Gold only", "50 GP to spend with your DM", []]]
      .map((o, i) => `<button class="sc qa ${i == S.bq ? "on" : ""}" data-e="b${i}"><div class="sh"><b>${o[0]}</b><em>${i ? "" : "★ Recommended"}</em></div><p>${o[1]}</p>${o[2].length ? `<ul class="tr" style="max-height:none">${own(o[2]).map(atk).join("")}</ul>` : ""}</button>`)
      .join("")}</div><button class="cta" id="goe">Continue to your story ▶</button></div></div>`;
  document.querySelectorAll("[data-e]").forEach(
    (e) =>
      (e.onclick = () => {
        if (e.dataset.e[0] == "b") S.bq = +e.dataset.e[1];
        else S.eq = +e.dataset.e;
        eqp();
      }),
  );
  next("goe", "Story");
  scrollTo(0, y);
}
// ---- Story: name, details and backstory ----
// Family lists follow the species; drow have their own
const nameSet = () => {
  const x = SP[S.s],
    l = x.L[S.l[S.s] || 0];
  return NM[l && l.n == "Drow" ? "Drow" : x.n];
};
const DIE = `<svg class="die" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 21 6.8v10.4L12 22.5 3 17.2V6.8ZM12 6.5 17.2 15.5H6.8ZM12 1.5v5M21 6.8l-9-.3-9 .3M3 17.2l3.8-1.7L3 6.8M21 17.2l-3.8-1.7L21 6.8M12 22.5 6.8 15.5M12 22.5l5.200-7"/></svg>`;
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
function story() {
  const d = S.d,
    y = scrollY;
  // species changed since the last roll: fresh suggestions
  if (d.nk != nameSet().s) {
    d.names = [];
    rollNames();
  }
  const seg = (k, v, t, on) =>
    `<button class="chip ${on ? "on" : ""}" data-set="${k}:${v}">${t}</button>`;
  $("v").innerHTML =
    `<div class="spw tale"><div class="col">${steps()}<div class="p" style="text-align:center"><div class="face">${ch(look(S.s, CL[S.c][5]), "40 30 220 220")}</div><h2 id="who">${esc(d.nm) || "Unnamed hero"}</h2><p>${spName()} ${CL[S.c][0]} · ${BG[S.b][0]}</p><button class="nav" id="rall">${DIE} Randomize everything here</button></div></div>
<div class="p"><label class="k" for="pl">Player name <small>(needed)</small></label><input class="in" id="pl" required pattern=".*\\S.*" maxlength="40" value="${esc(d.pl)}" placeholder="Your own name, printed on the sheet" autocomplete="off">
<label class="k gap" for="nm" style="display:block">Character name <small>(needed)</small></label><input class="in" id="nm" required pattern=".*\\S.*" maxlength="60" value="${esc(d.nm)}" placeholder="Type one, or pick below" autocomplete="off">
<div class="row"><span class="k">${nameSet() == NM.Drow ? "Drow" : SP[S.s].n}</span>${[["", "Any"], ["f", "Feminine"], ["m", "Masculine"], ["n", "Neutral"]].map(([v, t]) => seg("st", v, t, (d.st || "") == v)).join("")}</div>
<div class="names">${d.names.map((x, i) => `<div class="nc ${x.n == d.nm ? "on" : ""}"><button data-nm="${i}"><b>${x.n}</b><small>${x.p}</small><small>“${x.m}”</small></button><button class="lkb" data-lk="${i}" aria-pressed="${!!x.lock}" title="Keep this name when rolling new ones">${x.lock ? "Locked" : "Lock"}</button></div>`).join("")}</div>
<button class="nav wide" id="rnm">${DIE} New names</button>
<div class="two"><div><div class="k">Pronouns</div><div class="chips">${Object.keys(PRON).map((k) => seg("pr", k, k, (d.pr || "They/them") == k)).join("")}</div></div>
<div><label class="k" for="al">Alignment</label><select class="in" id="al"><option value="">Undecided</option>${ALIGN.map((a) => `<option ${a == d.al ? "selected" : ""}>${a}</option>`).join("")}</select></div></div></div>
<div class="p">${PERS.map(([k, t]) => `<div class="fr"><label class="k" for="f-${k}">${t}</label><input class="in" id="f-${k}" data-f="${k}" maxlength="140" value="${esc(d[k])}"><button class="nav" data-rf="${k}" aria-label="Random ${t.toLowerCase()}" title="Random ${t.toLowerCase()}">${DIE}</button></div>`).join("")}
<div class="fr top"><label class="k" for="bs">Backstory · ${BG[S.b][0]}</label><button class="nav" id="rbs">${DIE} Randomize backstory</button></div>
<textarea class="in" id="bs" maxlength="3000" placeholder="Write your own, or randomize one based on your ${BG[S.b][0]} background.">${esc(tale())}</textarea>
<div class="abv"><div class="say" id="say2" role="alert"></div><button class="cta" id="gos">See my character ▶</button></div></div></div>`;
  // typing only stores the text; redrawing would steal the cursor
  const showTale = () => d.bs == null && ($("bs").value = tale());
  const ready = () => $("gos").classList.toggle("wait", !!need("Story").length) || hush();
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
  const each = (s, f) => document.querySelectorAll(s).forEach((e) => (e.onclick = () => (f(e), story(), sm())));
  document.querySelectorAll("[data-f]").forEach((e) => (e.oninput = () => (d[e.dataset.f] = e.value)));
  each("[data-nm]", (e) => (d.nm = d.names[e.dataset.nm].n));
  each("[data-lk]", (e) => (d.names[e.dataset.lk].lock ^= 1));
  each("[data-rf]", (e) => (d[e.dataset.rf] = pick(PERS.find((p) => p[0] == e.dataset.rf)[2].filter((t) => t != d[e.dataset.rf]))));
  each("[data-set]", (e) => {
    const [k, v] = e.dataset.set.split(":");
    d[k] = v;
    if (k == "st") rollNames();
  });
  each("#rnm", rollNames);
  each("#rbs", rollTale);
  each("#rall", rollStory);
  next("gos", "Summary");
  scrollTo(0, y);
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
  S.eq = rand ? rnd(EQ[CL[ci][0]].k.length) : 0;
  S.bq = 0;
  // order matters: features look at scores and skills, spells look at features
  recAb();
  recSkills(rand);
  recChoices(rand);
  recForms(rand);
  recSpells(rand);
  S.p = { sp: spName(), bg: BG[bi][0], cl: CL[ci][0], ab: 1 };
  rollStory();
  // the sheet needs a player name, so stop at Story if we don't have one yet
  S.t = need("Story").length ? at("Story") : ST.length;
  S.wild = 0;
  S.done = Object.fromEntries(ST.map((_, i) => [i + 1, 1]));
  $("m2").classList.remove("on");
  rd();
  sm();
}
// Randomized Character: everything is a surprise except the ability scores,
// which still suit the class so the hero is playable
function randomHero() {
  const si = rnd(SP.length);
  build(si, rnd(SP[si].L.length || 1), rnd(BG.length), rnd(CL.length), 1, true);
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
// Last question for quick build and ready-made characters: starting level
function askLevel(head, back, done) {
  $("m2b").innerHTML =
    `${head}<h3 class="qq">What level is your adventure starting at?</h3><p class="note">New to D&amp;D or starting a new campaign? Pick level 1. If you're joining a game already underway, ask your DM.</p><div class="lvls">${Array.from({ length: 12 }, (_, i) => `<button class="sc qa" data-lv="${i + 1}"><b>${i + 1}</b>${i ? "" : "<small>Recommended</small>"}</button>`).join("")}</div><button class="nav" id="qb" style="margin-top:14px">◀ Back</button>`;
  document.querySelectorAll("[data-lv]").forEach((b) => (b.onclick = () => done(+b.dataset.lv)));
  $("qb").onclick = back;
  $("m2").classList.add("on");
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
addEventListener("resize", fit);
fit();
addEventListener("keydown", (e) => {
  if (document.querySelector(".modal.on, body.tavern")) return;
  if (e.key == "ArrowRight") go(1);
  if (e.key == "ArrowLeft") go(-1);
});
rd();

// ---- help pop-ups ----
// One shared bubble that opens below whatever you point at. It lives outside the
// panels, so nothing can cut it off, and it stays inside the window.
function help(e) {
  const o = e.target.closest && e.target.closest(".q, .fi, .ic[data-t]"),
    tip = $("tip");
  tip.classList.toggle("on", !!o);
  if (!o) return;
  const t = o.querySelector(".tip");
  if (t) tip.innerHTML = t.innerHTML;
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
