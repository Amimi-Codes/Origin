// wildShape.js: Druids pick their Wild Shape forms right after the class step
// (a step of its own, but not counted in the progress bar), plus the rules for
// what each step needs before the player can move on.
const FLY = '<svg class="mv" viewBox="0 0 16 16" role="img" aria-label="Flies"><path d="M1 7c2.500-3.500 5.500-3 7 1.500C9.500 4 12.500 3.500 15 7"/></svg>',
  SWIM = '<svg class="mv" viewBox="0 0 16 16" role="img" aria-label="Swims"><path d="M1 6c1.200-1.500 2.300-1.500 3.500 0s2.300 1.500 3.500 0 2.300-1.500 3.500 0 2.300 1.500 3.500 0M1 11c1.200-1.500 2.300-1.500 3.500 0s2.300 1.500 3.500 0 2.300-1.500 3.500 0 2.300 1.500 3.500 0"/></svg>';
const beast = (n) => BEAST.find((b) => b[0] == n),
  flies = (b) => /fly/.test(b[7]),
  swims = (b) => /swim/.test(b[7]),
  moves = (b) => (flies(b) ? FLY : "") + (swims(b) ? SWIM : ""),
  crText = (n) => ({ 0.125: "1/8", 0.25: "1/4", 0.5: "1/2" })[n] || n,
  moon = () => cls() == "Druid" && S.lv >= 3 && sub() == "Circle of the Moon",
  // how many forms, how strong, and whether they may fly
  formN = () => (cls() == "Druid" && S.lv >= 2 ? upTo({ 2: 4, 4: 6, 8: 8 }) : 0),
  formCR = () => (moon() ? Math.floor(S.lv / 3) : S.lv >= 8 ? 1 : S.lv >= 4 ? 0.5 : 0.25),
  canForm = (b) => b[1] <= formCR() && (S.lv >= 8 || !flies(b)),
  // picks that still fit; the others come back if the class or level does
  forms = () => S.forms.filter((n) => canForm(beast(n))).slice(0, formN());
// Useful everywhere, then the best fighters allowed. None fly or swim, since
// those need the DM's word first
const FORMREC = ["Rat", "Spider", "Riding Horse"],
  FIGHTERS = ["Elephant", "Giant Scorpion", "Ankylosaurus", "Saber-Toothed Tiger", "Allosaurus", "Rhinoceros", "Dire Wolf", "Brown Bear", "Giant Spider", "Lion", "Tiger", "Ape", "Warhorse", "Wolf", "Panther", "Giant Badger"];
const formRec = () => [...FIGHTERS.filter((n) => canForm(beast(n))).slice(0, formN() - 3), ...FORMREC];
function recForms(rand) {
  const land = BEAST.filter((b) => canForm(b) && !flies(b) && !swims(b)).map((b) => b[0]);
  S.forms = [...new Set([...(rand ? shuffle(land) : [...forms(), ...formRec(), ...land])])].slice(0, formN());
}
function toWild() {
  S.t = at("Class");
  S.wild = 1;
  rd();
  sm();
}
function wild() {
  const y = scrollY,
    sel = forms(),
    n = formN(),
    f = S.ff || "all",
    pool = BEAST.filter(canForm).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    crs = [...new Set(pool.map((b) => b[1]))],
    ok = { all: () => 1, land: (b) => !flies(b) && !swims(b), swim: swims, fly: flies },
    list = pool.filter(ok[f] || ((b) => b[1] == f)),
    pg = paged("wild", list, 16),
    rec = formRec(),
    chip = (v, t) => `<button class="chip ${f == v ? "on" : ""}" data-ff="${v}">${t}</button>`;
  $("v").innerHTML =
    `<div class="spw"><div class="col">${steps()}<div class="p"><div class="k">Your forms</div><p class="pk">${sel.length ? sel.join(" · ") : "Pick your forms →"}</p>${S.lv >= 3 ? `<div class="k gap">Druid circle</div><div class="chips">${SUB.Druid.map((s) => `<button class="chip ${sub() == s[0] ? "on" : ""}" data-ci="${s[0]}">${s[0].replace("Circle of the ", "")}</button>`).join("")}</div><p class="note">${sub() ? subRow()[1][3] : "Pick a circle first. The Moon circle can become stronger beasts."}</p>` : ""}</div><div class="p det" id="det"><p class="note">Point at a beast to read what it does.</p></div></div>
<div class="p"><h2>Wild Shape</h2><p>Which beasts can you turn into? You can swap one after every long rest.${S.lv < 8 ? " Flying forms open up at level 8." : ""}</p><div class="tools"><div class="chips">${chip("all", "All")}${crs.length > 1 ? crs.map((c) => chip(c, "CR " + crText(c))).join("") : ""}${chip("land", "Land only")}${chip("swim", SWIM + " Swims")}${S.lv >= 8 ? chip("fly", FLY + " Flies") : ""}</div><div class="row" style="margin:0"><span class="pill">Chosen ${sel.length}/${n}</span><button class="nav" id="rcf">★ Recommended</button></div></div>
<div class="sg">${pg.items.map((b) => `<div class="sc ${sel.includes(b[0]) ? "on" : sel.length >= n ? "full" : ""}" data-n="${b[0]}" tabindex="0" role="button" aria-pressed="${sel.includes(b[0])}"><div class="sh"><b>${b[0]} ${moves(b)}</b><em>${rec.includes(b[0]) ? "★ " : ""}CR ${crText(b[1])}</em></div><p class="gf">${b[2]} · AC ${b[3]} · ${b[7]}</p><p class="ds">${b[9]}</p></div>`).join("") || '<p class="note">Nothing here with this filter.</p>'}</div><div class="foot"><button class="nav" id="pv">◀ Class</button>${pg.bar}<button class="cta" id="gow">Continue to background ▶</button></div></div></div>`;
  const detail = (k) => {
    const b = beast(k);
    S.fd = k;
    $("det").innerHTML = `<div class="k">${b[0]} ${moves(b)}</div><p>${b[9].replace(/ <b>/g, "<br><b>")}</p><div class="inf">${b[2]} · AC ${b[3]} · STR ${sg(b[4])} · DEX ${sg(b[5])} · CON ${sg(b[6])}<br>${b[7]}${b[8] ? " · " + b[8] : ""}</div>`;
  };
  if (S.fd && canForm(beast(S.fd))) detail(S.fd);
  const add = (k) => {
    S.forms = [...sel, k];
    wild();
  };
  document.querySelectorAll(".sc").forEach((e) => {
    const k = e.dataset.n;
    e.onmouseenter = e.onfocus = () => detail(k);
    e.onclick = () => {
      S.fd = k;
      if (sel.includes(k)) {
        S.forms = sel.filter((x) => x != k);
        wild();
      } else if (sel.length >= n) tell(`You already have ${n} forms. Remove one to swap it.`);
      else if (moves(beast(k)) && !S.asked) askDM(k, add);
      else add(k);
    };
    e.onkeydown = (x) => (x.key == "Enter" || x.key == " ") && (x.preventDefault(), e.onclick());
  });
  const each = (q, g) => document.querySelectorAll(q).forEach((b) => (b.onclick = () => (g(b.dataset), wild())));
  each("[data-ff]", (d) => ((S.ff = isNaN(d.ff) ? d.ff : +d.ff), (S.pg = {})));
  each("[data-ci]", (d) => ((S.o.sub = [d.ci]), (S.pg = {})));
  each("#rcf", () => {
    S.forms = [];
    recForms();
  });
  pagerOn(wild);
  $("pv").onclick = () => to("Class");
  next("gow", "Background");
  scrollTo(0, y);
}
// Shown once, before the first flying or swimming form is added
function askDM(k, add) {
  $("say").classList.remove("on");
  const b = beast(k);
  $("m2t").textContent = "Check with your DM first";
  $("m2b").innerHTML = `<p>The ${k} ${flies(b) && swims(b) ? "can fly and swim" : flies(b) ? "can fly" : "can swim"}. Some campaigns limit flying and swimming forms, so ask your Dungeon Master whether you're allowed to use them.</p><div class="row"><button class="cta" id="dmy" style="margin:0;width:auto;height:auto;padding:10px 18px">Got it, add the ${k}</button><button class="nav" id="dmn">Pick something else</button></div>`;
  $("m2").classList.add("on");
  $("dmn").onclick = () => $("m2").classList.remove("on");
  $("dmy").onclick = () => {
    S.asked = 1;
    $("m2").classList.remove("on");
    add(k);
  };
  $("dmy").focus();
}
// Moon druids are tougher than the beast they turn into
const formAC = (b) => (moon() ? Math.max(b[3], 13 + md("WIS")) : b[3]);

// ---- what each step still needs ----
const many = (n, one, more) => `${n} more ${n == 1 ? one : more || one + "s"}`;
const NEED = {
  Species: () => (S.p.sp ? [] : ["a species"]),
  Class() {
    if (!S.p.cl) return ["a class"];
    if (!formN()) return [];
    const n = formN() - forms().length;
    return [...(S.lv >= 3 && !subRow() ? ["your Druid circle"] : []), ...(n ? [many(n, "Wild Shape form")] : [])];
  },
  Background: () => (S.p.bg ? [] : ["a background"]),
  Skills() {
    const taken = skFix();
    return skSrc()
      .map((a) => [a.t, Math.min(a.n - S.ks[a.k].length, (a.from.length ? a.from : SKN).filter((n) => !taken.includes(n)).length)])
      .filter((x) => x[1] > 0)
      .map(([t, n]) => `${many(n, "skill")} (${t})`);
  },
  Features: () => chFix().filter((c) => O(c.id).length < c.n).map((c) => c.t),
  Spells: () =>
    spFix().flatMap((a) =>
      [["cantrip", a.c, (x) => !x[1]], ["spell", a.s, (x) => x[1]]]
        .map(([w, n, f]) => [w, Math.min(n, SPL.filter((x) => a.f(x) && f(x)).length) - S.sel[a.k].filter((s) => f(spell(s))).length])
        .filter((x) => x[1] > 0)
        .map(([w, n]) => `${many(n, w)} (${a.t})`),
    ),
  Abilities: () => (spent() < 27 ? [many(27 - spent(), "ability point") + " to spend"] : []),
  Story: () => ((S.d.nm || "").trim() ? [] : ["a character name"]),
};
// Checking prunes picks that no longer fit, so put them back afterwards:
// looking at another class for a moment shouldn't lose anything
function need(n) {
  const was = [S.o, { ...S.ks }, S.sel],
    r = NEED[n] ? NEED[n]() : [];
  [S.o, S.ks, S.sel] = was;
  return r;
}
// The first step that isn't finished: nothing after it opens
const reach = () => (ST.findIndex((n) => need(n).length) + 1 || ST.length);
let quiet;
function tell(t) {
  $("say").textContent = t;
  $("say").classList.add("on");
  clearTimeout(quiet);
  quiet = setTimeout(() => $("say").classList.remove("on"), 5000);
}
// Every "continue" button goes through here
function goTo(n) {
  const r = reach();
  if (r >= at(n)) return to(n);
  const miss = need(ST[r - 1]);
  if (S.t != r) ST[r - 1] == "Class" && S.p.cl ? toWild() : to(ST[r - 1]);
  tell(`Still needed before you continue: ${miss.slice(0, 3).join(", ")}${miss.length > 3 ? ` and ${miss.length - 3} more` : ""}.`);
}
function next(id, n) {
  $(id).classList.toggle("wait", reach() < at(n));
  $(id).onclick = () => goTo(n);
}
