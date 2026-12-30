// spellManager.js: where a character's spells come from, and the Spells dropdowns
let slotStr = () => (cast() ? SLOTS[cast().s][S.lv - 1] : "");
let maxSlot = () => slotStr().length,
  // [level, how many] for every kind of slot this character has
  slotList = () => [...slotStr()].map((n, i) => [i + 1, +n]).filter((x) => x[1]);
const NTH = ["0", "1st", "2nd", "3rd", "4th", "5th", "6th"];
// How many more spells like x a source has room for. Some count every level by itself (room)
const space = (a, sel, x) => (a.room ? a.room(sel, x) : (x[1] ? a.s : a.c) - sel.filter((n) => !lv(n) == !x[1]).length);
// Every place spells are picked from:
// k key, t title, w list used for recommendations, f which spells qualify,
// c cantrips to pick, s levelled spells to pick, lab label, a casting ability
function srcs() {
  const out = [],
    c = cast(),
    has = new Set(always().map((x) => x.n)),
    top = maxSlot(),
    push = (k, t, w, f, c0, s0, lab, a, note) => (c0 || s0) && out.push({ k, t, w, c: c0, s: s0, lab, a, note, f: (x) => (x[1] ? s0 > 0 : c0 > 0) && f(x) });
  if (c) {
    const list = cls() == "Bard" && S.lv >= 10 ? "BCDW" : c.w,
      on = (x) => [...list].some((l) => x[2].includes(l)) && !has.has(x[0]),
      extra = O("order")[0] == "Thaumaturge" || O("porder")[0] == "Magician";
    const nc = upTo(c.c) + (extra ? 1 : 0),
      np = c.p[S.lv - 1];
    if (cls() == "Wizard") {
      push("book", "Spellbook", "W", (x) => on(x) && x[1] <= top, nc, 6 + 2 * (S.lv - 1), "Spellbook spells", "INT", "Your book holds every spell you know. You prepare some of them each day.");
      const sch = SAVANT[sub()];
      if (sch && S.lv >= 3) push("sav", `${sub()} spells`, "W", (x) => x[1] && x[2].includes("W") && x[12] == sch && x[1] <= top && !(S.sel.book || []).includes(x[0]), 0, 2 + (S.lv >= 5) + (S.lv >= 7) + (S.lv >= 9) + (S.lv >= 11), "Free spellbook spells", "INT", "Extra spells from your school, added to your book for free.");
      push("prep", "Prepared today", "W", (x) => x[1] && [...(S.sel.book || []), ...(S.sel.sav || [])].includes(x[0]), 0, np, "Prepared spells", "INT", "Pick from your spellbook. You can change these after every long rest.");
    } else push("cls", `${THIRDS[sub()] ? sub() : cls()} spells`, c.w, (x) => on(x) && x[1] <= top, nc, np, "Prepared spells", c.a);
    if (sub() == "College of Lore" && S.lv >= 6) push("disc", "Magical Discoveries", "C", (x) => /[CDW]/.test(x[2]) && x[1] <= top, 0, 2, "Spells", "CHA", "Two spells from the Cleric, Druid or Wizard lists.");
    if (cls() == "Warlock" && S.lv >= 11) push("arc", "Mystic Arcanum", "L", (x) => x[1] == 6 && x[2].includes("L"), 0, 1, "Level 6 spell", "CHA", "Cast it once per long rest without a slot.");
  }
  if (O("fs").includes("Blessed Warrior")) push("bw", "Blessed Warrior", "C", (x) => !x[1] && x[2].includes("C"), 2, 0, "", "CHA");
  if (O("fs").includes("Druidic Warrior")) push("dw", "Druidic Warrior", "D", (x) => !x[1] && x[2].includes("D"), 2, 0, "", "WIS");
  if (O("inv").includes("Pact of the Tome")) push("tome", "Book of Shadows", "W", (x) => (!x[1] || (x[1] == 1 && x[13])) && !has.has(x[0]), 3, 2, "Rituals", "CHA", "Three cantrips and two level 1 rituals from any class.");
  for (const [k, f] of originFeats())
    if (f == "Magic Initiate") {
      const L = k == "bg" ? /\((\w+)\)/.exec(BG[S.b][4])[1] : O(k + "l")[0] || "Wizard",
        w = L[0];
      push("mi" + k, `Magic Initiate · ${L}`, w, (x) => x[1] <= 1 && x[2].includes(w), 2, 1, "Level 1 spells", O(k + "a")[0] || "WIS", "Cast the level 1 spell free once per long rest.");
    }
  if (lin() == "High Elf") push("he", "High Elf cantrip", "W", (x) => !x[1] && x[2].includes("W"), 1, 0, "", O("kin")[0] || "INT", "You start with Prestidigitation, and can swap it for another Wizard cantrip after a long rest.");
  for (const [id, f] of genFeats()) {
    const a = (O(id + "a")[0] || "").slice(3);
    if (f == "Fey-Touched") push(id, f, "B", (x) => x[1] == 1 && ["div", "enc"].includes(x[12]), 0, 1, "Level 1 spells", a);
    if (f == "Shadow-Touched") push(id, f, "W", (x) => x[1] == 1 && ["ill", "nec"].includes(x[12]), 0, 1, "Level 1 spells", a);
    if (f == "Ritual Caster") push(id, f, "W", (x) => x[1] == 1 && x[13], 0, pb(), "Ritual spells", a);
  }
  return out;
}
// Spells you simply have: species, subclass, class features and feats
function always() {
  const out = [],
    add = (list, from, a, free) => (list || []).forEach((n) => out.some((x) => x.n == n) || out.push({ n, from, a, free })),
    kin = KIN[lin()] || KIN[SP[S.s].n] || {},
    ca = (cast() || {}).a;
  for (const l in kin) if (+l <= tot()) add(kin[l], lin() || SP[S.s].n, SP[S.s].n == "Aasimar" ? "CHA" : O("kin")[0], +l > 1 ? "free once per long rest" : "");
  const row = subRow();
  if (row && S.lv >= 3) {
    const m = sub() == "Circle of the Land" ? LAND[O("land")[0]] : row[2];
    for (const l in m || {}) if (+l <= S.lv) add(m[l], sub(), ca);
    if (sub() == "Warrior of the Elements") add(["Elementalism"], sub(), "WIS");
    if (sub() == "Warrior of Shadow") add(["Minor Illusion"], sub(), "WIS");
  }
  if (cls() == "Druid") add(["Speak with Animals"], "Druidic", "WIS");
  if (cls() == "Ranger") add(["Hunter's Mark"], "Favored Enemy", "WIS", `free ${upTo({ 1: 2, 5: 3, 9: 4 })} times per long rest`);
  if (cls() == "Paladin" && S.lv >= 2) add(["Divine Smite"], "Paladin's Smite", "CHA", "free once per long rest");
  if (cls() == "Paladin" && S.lv >= 5) add(["Find Steed"], "Faithful Steed", "CHA", "free once per long rest");
  if (cls() == "Warlock" && S.lv >= 9) add(["Contact Other Plane"], "Contact Patron", "CHA", "free once per long rest");
  for (const n of O("inv")) add([(INVO.find((i) => i[0] == n) || [])[4]].filter(Boolean), n, "CHA", n == "Gift of the Depths" ? "free once per long rest" : "at will");
  for (const [id, f] of genFeats()) {
    const g = { "Fey-Touched": "Misty Step", "Shadow-Touched": "Invisibility", Telekinetic: "Mage Hand", Telepathic: "Detect Thoughts" }[f];
    if (g) add([g], f, (O(id + "a")[0] || "").slice(3), g == "Mage Hand" ? "" : "free once per long rest");
  }
  return out;
}
const lv = (n) => (spell(n) || [0, 0])[1];
// Drop picks that no longer fit their source
function spFix() {
  const list = srcs(),
    now = {};
  for (const a of list) {
    eye(a.j, () => {
    const ok = (S.sel[a.k] || []).filter((n) => spell(n) && a.f(spell(n)));
    now[a.k] = [];
    for (const n of [...ok.filter((n) => !lv(n)), ...ok.filter(lv)]) if (space(a, now[a.k], spell(n)) > 0) now[a.k].push(n);
    });
  }
  S.sel = now;
  return list;
}
// Top-ups take one spell from each level in turn, not a stack of the biggest
const spread = (pool) => {
  const seen = {};
  return pool
    .map((x) => [(seen[x[1]] = (seen[x[1]] || 0) + 1), x])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
};
// Fill each spell source with the recommended picks, topped up from its list
// (or with random picks from it). With only, the other lists stay as they are
function recSpells(rand, only) {
  S.sel = only ? Object.fromEntries(Object.entries(S.sel).filter(([k]) => !only.includes(k))) : {};
  const got = Object.values(S.sel).flat();
  // later sources (prepared spells) depend on earlier ones, so look each up fresh
  for (const { k } of srcs()) S.sel[k] || step(k);
  srcs().forEach((a) => S.sel[a.k] || step(a.k));
  function step(k) {
    const a = srcs().find((x) => x.k == k);
    if (a) eye(a.j, () => fill(k, a));
  }
  function fill(k, a) {
    const pool = SPL.filter(a.f),
      fits = (k == "he" ? ["Prestidigitation"] : []).concat(a.rec || REC[a.w] || []).map((n) => pool.find((x) => x[0] == n)).filter(Boolean),
      // more favourites than room: take some from every level, so the big ones get in
      best = !a.room && fits.filter((x) => x[1]).length > a.s ? [...fits.filter((x) => !x[1]), ...spread(fits.filter((x) => x[1]))] : fits,
      order = rand
        ? shuffle(pool)
        : [...best, ...spread(pool)];
    S.sel[k] = [];
    for (const x of order)
      if ((bare(k) == "prep" || !got.includes(x[0])) && !S.sel[k].includes(x[0]) && space(a, S.sel[k], x) > 0) {
        S.sel[k].push(x[0]);
        got.push(x[0]);
      }
    // a high-level Cleric can already know every cantrip: repeats are allowed then
    for (const x of order)
      if (!S.sel[k].includes(x[0]) && space(a, S.sel[k], x) > 0) S.sel[k].push(x[0]);
    // the same spell may be prepared more than once
    if (a.dup) for (const x of order) while (space(a, S.sel[k], x) > 0) S.sel[k].push(x[0]);
  }
}
// Everything the character can cast: [name, casting ability, where it's from, free uses, which class]
function known() {
  const m = new Map();
  for (const x of always()) m.set(x.n, [x.n, x.a, x.from, x.free, x.j]);
  for (const a of srcs()) {
    const k = bare(a.k);
    if (k != "book" || a.c)
      if (k != "sav")
        for (const n of S.sel[a.k] || [])
          if (!(k == "book" && lv(n)) && !m.has(n)) m.set(n, [n, a.a, ["cls", "book", "prep"].includes(k) ? "" : a.t, /^Magic Initiate/.test(a.t) && lv(n) ? "free once per long rest" : "", a.j]);
  }
  return [...m.values()].sort((x, y) => lv(x[0]) - lv(y[0]) || x[0].localeCompare(y[0]));
}
const ord = (n) => ["Cantrip", "Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Level 6"][n];
// Long lists (marked data-pages) are cut into pages that fill the space there is
function fillPages() {
  const g = document.querySelector("[data-pages]");
  if (!g) return;
  const key = g.dataset.pages,
    ab = g.closest(".ab"),
    bar = document.createElement("div"),
    style = PHONE.matches ? null : g.style;
  let lines;
  bar.className = "pgr";
  bar.innerHTML = '<button class="nav">◀</button>';
  g.after(bar);
  ab.style.overflow = "hidden"; // no scrollbar while measuring
  // big windows zoom the page: styles are in page pixels, measurements in screen pixels
  const zoom = ab.getBoundingClientRect().height / ab.offsetHeight || 1,
    px = (e, k) => parseFloat(getComputedStyle(e)[k]) * zoom,
    space = ab.getBoundingClientRect().bottom - px(ab, "paddingBottom") - g.getBoundingClientRect().top - 1,
    barH = bar.getBoundingClientRect().height + px(bar, "marginTop"),
    // the rows of cards, as they'd be without pages
    measure = () => {
      lines = [];
      for (const e of g.children) {
        const r = e.getBoundingClientRect(),
          l = lines.at(-1),
          head = e.matches(".grp");
        if (l && !head && !l.head && Math.abs(l.top - r.top) < 4) {
          l.els.push(e);
          l.end = Math.max(l.end, r.bottom);
        } else lines.push({ head, els: [e], top: r.top, end: r.bottom });
      }
    },
    // phones scroll, so there a page is about twelve cards
    split = (room) => {
      const pages = [];
      let top, head, count;
      lines.forEach((l, i) => {
        const last = l.head && lines[i + 1] ? lines[i + 1] : l; // a heading stays with its first cards
        if (!pages.length || (PHONE.matches ? count + last.els.length > 12 : last.end - top > room)) {
          pages.push([]);
          count = 0;
          top = l.top;
          if (head && !l.head) {
            pages.at(-1).push(head);
            top -= lines[lines.indexOf(head) + 1].top - head.top;
          }
        }
        if (l.head) head = l;
        else count += l.els.length;
        pages.at(-1).push(l);
      });
      return pages;
    },
    tryIt = () => {
      measure();
      const all = split(space);
      return all.length > 1 ? split(space - barH) : all;
    };
  // a short list gets bigger text, as long as it still fits on one page
  let pages;
  if (style && key.startsWith("ft")) {
    g.classList.add("roomy");
    pages = tryIt();
    if (pages.length > 1) {
      g.classList.remove("roomy");
      pages = null;
    }
  }
  pages ||= tryIt();
  // slimmer cards, but only when that saves a page
  if (style && pages.length > 1) {
    const roomy = pages;
    g.classList.add("tight");
    pages = tryIt();
    if (pages.length >= roomy.length) {
      g.classList.remove("tight");
      pages = roomy;
    }
  }
  const n = pages.length,
    p = Math.max(0, Math.min(S.pg[key] || 0, n - 1));
  S.pg[key] = p;
  if (n) g.replaceChildren(...pages[p].flatMap((l) => l.els));
  // share out what's left, so the cards reach the page buttons
  if (style && n > 1) {
    style.height = Math.floor((space - barH) / zoom) + "px";
    style.alignContent = "start";
    if (p < n - 1) style.gridTemplateRows = pages[p].map((l) => (l.head ? "auto" : "minmax(min-content, 1fr)")).join(" ");
  }
  if (n > 1)
    bar.innerHTML = `<button class="nav" data-pg="${key}:${p - 1}" ${p ? "" : "disabled"} aria-label="Previous page">◀</button><span>Page ${p + 1}/${n}</span><button class="nav" data-pg="${key}:${p + 1}" ${p < n - 1 ? "" : "disabled"} aria-label="Next page">▶</button>`;
  else bar.remove();
  ab.style.overflow = "";
  // the side panel only talks about cards you can see
  const seen = (k) => k && [...g.children].some((e) => e.dataset.n == k);
  if (!seen(S.sd)) S.sd = null;
  if (!seen(S.fd)) S.fd = null;
  bar.querySelectorAll("[data-pg]").forEach(
    (b) =>
      (b.onclick = () => {
        S.pg[key] = +b.dataset.pg.split(":")[1];
        rd();
      }),
  );
}
// Side panel: shows the card under the pointer (or keyboard focus), otherwise a hint
function hoverInfo(key, show, hint) {
  const box = document.querySelector(".spw"),
    idle = () => {
      S[key] = null;
      $("det").innerHTML = `<p class="note">${hint}</p>`;
    },
    at = (e) => {
      const c = e.target.closest(".sc");
      if (!c) return S[key] && idle();
      if (c.dataset.n != S[key]) show(c.dataset.n);
    };
  box.onmouseover = at;
  box.addEventListener("focusin", at);
  box.onmouseleave = idle;
  S[key] ? show(S[key]) : idle();
}
// Spells have a step of their own; those from a level-up feat are picked with the feat
const spStep = (k) => (/^a\d/.test(bare(k)) ? "Abilities" : "Spells");
const spOf = (n) => spFix().filter((a) => spStep(a.k) == n);
function spells(n) {
  const L = spOf(n);
  if (!L.length) return;
  return {
    id: "spells",
    t: "Spells",
    v: [...new Set(L.flatMap((a) => S.sel[a.k]))].join(", "),
    left: L.flatMap((a) => eye(a.j, () =>
      [["cantrip", a.c, (x) => !x[1]], ["spell", a.s, (x) => x[1]]]
        .map(([w, k, f]) => [w, Math.min(k, a.dup ? k : SPL.filter((x) => a.f(x) && f(x)).length) - S.sel[a.k].filter((s) => f(spell(s))).length])
        .filter((x) => x[1] > 0)
        .map(([w, k]) => `${many(k, w)} (${a.t})`),
    )),
    draw: () => spl(n),
    // on to the next list (spellbook, then prepared) once this one is full
    next() {
      const l = spOf(n),
        more = (a) => S.sel[a.k].length < a.c + a.s,
        i = l.findIndex((a, j) => j != S.sk && more(a));
      return !more(l[S.sk] || l[0]) && i >= 0 && (() => ((S.sk = i), (S.sl = "all"), (S.q = ""), rd()));
    },
  };
}
function spl(n) {
  const A = spOf(n),
    a = A[Math.min(S.sk, A.length - 1)];
  return eye(a.j, () => spl1(A, a));
}
function spl1(A, a) {
  const
    sel = S.sel[a.k],
    rec = a.rec || REC[a.w] || [],
    cnt = (cantrip) => sel.filter((n) => !lv(n) == cantrip).length,
    full = (x) => space(a, sel, x) < 1,
    copies = (n) => sel.filter((s) => s == n).length,
    tally = () => [...new Set(sel)].map((n) => n + (copies(n) > 1 ? ` ×${copies(n)}` : "")),
    ic = (i, t, c = "", n = "") => `<span class="ic ${c}" data-t="${t}">${px(i)}${n}</span>`,
    pool = SPL.filter(a.f),
    lvls = [...new Set(pool.map((x) => x[1]))].sort((x, y) => x - y),
    named = (x) => !!S.q && x[0].toLowerCase().includes(S.q.trim().toLowerCase());
  if (S.sl != "all" && !lvls.includes(S.sl)) S.sl = "all";
  const list = pool
      .filter((x) => (S.sl == "all" || x[1] == S.sl) && (S.sf == "all" || x[6] == S.sf) && hits(x[0], x[4], x[6], x[11], GF[x[0]]))
      .sort((x, y) => named(y) - named(x) || rec.includes(y[0]) - rec.includes(x[0]) || x[1] - y[1]),
    fixed = always();
  const card = (x) => {
    const on = sel.includes(x[0]),
      r = x[3] == "Self" ? ["🧍", "Self"] : x[3] == "Touch" ? ["🤜", "Touch"] : ["🏹", "Ranged · " + x[3]];
    return `<div class="sc ${on ? "on" : ""} ${!on && full(x) ? "full" : ""}" data-n="${esc(x[0])}" tabindex="0" role="button" aria-pressed="${on}"><div class="sh"><b>${x[0]}</b><em>${rec.includes(x[0]) ? "★ " : ""}${ord(x[1])}</em></div><div class="ics">${ic(r[0], r[1])}${x[4] ? ic(EL[x[4]] || "💢", cap(x[4])) : ""}${x[5] ? ic("🎲", x[6] == "heal" ? "Healing dice" : "Damage / effect dice", "d", x[5]) : ""}${ic(TY[x[6]], cap(x[6]))}${x[7] ? ic("🌀", "Concentration") : ""}${x[13] ? ic("🕯️", "Ritual") : ""}</div><p class="ds">${x[11]}</p>${old3() ? "" : `<p class="gf"><b>Good for:</b> ${GF[x[0]] || x[11]}</p>`}<div class="inf">${px("⏱")} ${x[8]} · ${px("🎯")} ${x[9]} · ${px("⌛")} ${x[10]}</div>${a.dup && on ? `<div class="sp"><button data-less="${esc(x[0])}" aria-label="One less ${esc(x[0])}">−</button><span>${copies(x[0])}</span><button data-more="${esc(x[0])}" aria-label="One more ${esc(x[0])}" ${full(x) ? "disabled" : ""}>+</button></div>` : ""}</div>`;
  };
  const chip = (on, d, t) => `<button class="chip ${on ? "on" : ""}" aria-pressed="${on}" ${d}>${t}</button>`;
  return {
    side: `<div class="p"><div class="k">${a.t}</div>${sel.length ? `<p class="pk">${tally().join(" · ")}</p>` : ""}${a.note ? `<div class="note">${a.note}</div>` : ""}${fixed.length ? `<div class="k gap">Always ready</div><p class="pk">${fixed.map((x) => `${x.n} <i>(${x.from})</i>`).join(" · ")}</p>` : ""}</div><div class="p det" id="det"></div>`,
    body: `${A.length > 1 ? `<div class="chips">${A.map((q, i) => chip(q === a, `data-sk="${i}"`, `${q.t} ${(S.sel[q.k] || []).length}/${q.c + q.s}`)).join("")}</div>` : ""}<div class="tools">${find("spells")}<div class="row">${a.c ? `<span class="pill">Cantrips ${cnt(true)}/${a.c}${q("Cantrips")}</span>` : ""}${a.s ? `<span class="pill">${a.lab} ${cnt(false)}/${a.s}${q("Prepared spells")}</span>` : ""}<button class="nav" id="rcs">★ Recommended</button><button class="nav" id="cls" ${sel.length ? "" : "disabled"}>Clear list</button></div></div>
<div class="tools"><div class="chips">${lvls.length > 1 ? chip(S.sl == "all", 'data-sl="all"', "All") + lvls.map((l) => chip(S.sl === l, `data-sl="${l}"`, (l ? "Lv " + l : "Cantrips") + (a.per ? ` ${sel.filter((n) => lv(n) == l).length}/${a.per[l] || 0}` : ""))).join("") : ""}</div><div class="chips">${["all", "attack", "heal", "support", "defense", "control", "utility"].map((t) => chip(S.sf == t, `data-sf="${t}"`, t == "all" ? "Any type" : cap(t))).join("")}</div></div>
<div class="sg" data-pages="sp${a.k}">${list.map(card).join("") || `<p class="note none">No spells match${S.q ? ` “${esc(S.q)}”` : ""} here. Try another level or type.</p>`}</div>`,
    on() {
      // desktop cards are short, so the full text shows in the side panel
      hoverInfo(
        "sd",
        (n) => eye(a.j, () => {
          const x = spell(n);
          S.sd = n;
          $("det").innerHTML = `<div class="k">${n}</div><p>${x[11]}</p>${GF[n] ? `<p class="gf"><b>Good for:</b> ${GF[n]}</p>` : ""}<div class="inf">${px("⏱")} ${x[8]} · ${px("🎯")} ${x[9]} · ${px("⌛")} ${x[10]} · ${x[3]}</div>`;
        }),
        "Hover over a spell to see its info.",
      );
      document.querySelectorAll(".sc").forEach((e) => {
        e.onclick = (ev) => {
          if (ev?.target.closest("[data-less], [data-more]")) return;
          const n = e.dataset.n,
            i = sel.indexOf(n);
          S.sd = n;
          if (i < 0 && full(spell(n))) return tell(`You already have all your ${lv(n) ? "spells" : "cantrips"} here. Remove one to swap it.`);
          // (sel can be an old copy by now, so change the real list)
          S.sel[a.k] = i < 0 ? [...sel, n] : sel.filter((s) => s != n);
          rd();
          sm();
        };
        e.onkeydown = (k) => {
          if (k.target == e && (k.key == "Enter" || k.key == " ")) k.preventDefault(), e.onclick();
        };
      });
      each("[data-less]", ({ less: n }) => ((S.sel[a.k] = sel.filter((_, i) => i != sel.indexOf(n))), sm()));
      each("[data-more]", ({ more: n }) => ((S.sel[a.k] = [...sel, n]), sm()));
      each("[data-sk]", (b) => ((S.sk = +b.sk), (S.sl = "all")));
      each("[data-sl]", (b) => ((S.sl = b.sl == "all" ? "all" : +b.sl), (S.pg = {})));
      each("[data-sf]", (b) => ((S.sf = b.sf), (S.pg = {})));
      each("#rcs", () => (recSpells(false, A.map((x) => x.k)), sm()));
      each("#cls", () => ((S.sel[a.k] = []), sm()));
    },
  };
}
