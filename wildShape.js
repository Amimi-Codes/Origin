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
// What a beast can do, in a few words: "Bite 1d6+2 (knocks down) · advantage near allies"
const BRIEF = {
  "Pack Tactics": "advantage near allies", Flyby: "swoops past safely", Agile: "slips away safely", Amphibious: "breathes air and water",
  "Spider Climb": "climbs walls", "Web Walker": "walks on webs", "Standing Leap": "leaps far", "Running Leap": "leaps far", "Bloodied Fury": "fiercer when hurt",
  Jumper: "leaps far", "Beast of Burden": "carries heavy loads", Compression: "squeezes through gaps", Mimicry: "copies sounds", "Nimble Escape": "quick escape",
  Illumination: "glows", "Water Breathing": "only breathes underwater", "Hold Breath": "holds its breath", Rampage: "bonus Bite after wounding", "Bubble Dash": "underwater dash",
  "Ink Cloud": "sprays ink to escape", Web: "shoots webs", Roar: "frightening roar", Swallow: "swallows prey",
};
const brief = (b) => {
  const hits = [],
    rest = [];
  for (const [, n, t] of b[9].matchAll(/<b>([^<]+?)(?: \([^)]*\))?\.<\/b> (.*?)(?= <b>|$)/g)) {
    const dice = (/(?:to hit.*?, |save(?: or|,) )(\d.*?) damage/.exec(t) || [])[1];
    if (n == "Multiattack") rest.unshift(`${/^Two \w+ attacks and one/.test(t) ? 3 : 2} attacks a turn`);
    else if (dice) {
      const does = [[/Restrained/, "holds"], [/Grappled/, "grabs"], [/Prone/, "knocks down"], [/Poisoned/, "poisons"]].find(([r]) => n != "Trample" && r.test(t));
      hits.push(`<b>${n}</b> ${dice.replace(/ ([+−]) /g, "$1").replace(/ (piercing|slashing|bludgeoning)/, "").replace(" plus ", " + ")}${does ? ` (${does[1]})` : ""}`);
    } else if (BRIEF[n] != "only breathes underwater" || b[0] != "Giant Octopus") rest.push(BRIEF[n]);
  }
  return [...hits, ...new Set(rest)].join(" · ");
};
// Each beast sits in one group: where it lives, then how strong it is
const HOME = { land: ["Land", ""], swim: ["Swims", SWIM], fly: ["Flies", FLY] },
  home = (b) => (flies(b) ? "fly" : swims(b) ? "swim" : "land");
function wild() {
  const y = scrollY,
    sel = forms(),
    n = formN(),
    pool = BEAST.filter(canForm),
    crs = [...new Set(pool.map((b) => b[1]))].sort((a, b) => a - b),
    homes = Object.keys(HOME).filter((h) => pool.some((b) => home(b) == h)),
    cr = crs.includes(S.ff) ? S.ff : "all",
    rec = formRec(),
    chip = (on, d, t) => `<button class="chip ${on ? "on" : ""}" aria-pressed="${on}" ${d}>${t}</button>`;
  // fill pages group by group: a page holds four rows of cards, headings included
  const pages = [];
  let room = 0;
  for (const c of crs.filter((c) => cr == "all" || c == cr))
    for (const h of homes.filter((h) => !S.fh[h])) {
      const g = pool.filter((b) => b[1] == c && home(b) == h);
      for (let i = 0; i < g.length; i += 4) {
        const fresh = room < (i ? 1 : 1.3);
        if (fresh) {
          pages.push([]);
          room = 4.7;
        }
        if (fresh || !i) {
          pages.at(-1).push([`CR ${crText(c)} · ${HOME[h][0]} ${HOME[h][1]}`, []]);
          room -= 0.3;
        }
        pages.at(-1).at(-1)[1].push(...g.slice(i, i + 4));
        room -= 1;
      }
    }
  const pg = paged("wild", pages, 1),
    card = (b) => `<div class="sc ${sel.includes(b[0]) ? "on" : sel.length >= n ? "full" : ""}" data-n="${b[0]}" tabindex="0" role="button" aria-pressed="${sel.includes(b[0])}"><div class="sh"><b>${b[0]} ${moves(b)}</b><em>${rec.includes(b[0]) ? "★" : ""}</em></div><p class="st1">${b[2]} · AC ${b[3]} · ${b[7]}</p><p class="br">${brief(b)}</p></div>`;
  $("v").innerHTML =
    `<div class="spw"><div class="col">${steps()}<div class="p"><div class="k">Your forms</div><p class="pk">${sel.length ? sel.join(" · ") : "Pick your forms →"}</p><p class="note">${sub() ? sub() + " · " : ""}Forms up to CR ${crText(formCR())}</p></div><div class="p det" id="det"></div></div>
<div class="p"><h2>Wild Shape</h2><p>Which beasts can you turn into? You can swap one after every long rest.${S.lv < 8 ? " Flying forms open up at level 8." : ""}</p><div class="tools"><div class="chips">${chip(cr == "all", 'data-ff="all"', "All")}${crs.map((c) => chip(cr == c, `data-ff="${c}"`, "CR " + crText(c))).join("")}</div><div class="row" style="margin:0"><span class="pill">Chosen ${sel.length}/${n}</span><button class="nav" id="rcf">★ Recommended</button></div></div>
<div class="tools"><div class="chips">${homes.map((h) => chip(!S.fh[h], `data-fh="${h}"`, `${HOME[h][0]} ${HOME[h][1]}`)).join("")}</div></div>
<div class="sg wl">${pg.items.flat().map(([t, g]) => `<h3 class="grp">${t}</h3>${g.map(card).join("")}`).join("") || '<p class="note">Turn on Land, Swims or Flies to see beasts.</p>'}</div><div class="foot">${pg.bar}<button class="cta" id="gow">Continue to background ▶</button></div></div></div>`;
  const detail = (k) => {
    const b = beast(k);
    S.fd = k;
    $("det").innerHTML = `<div class="k">${b[0]} ${moves(b)}</div><p>${b[9].replace(/ <b>/g, "<br><b>")}</p><div class="inf">${b[2]} · AC ${b[3]} · STR ${sg(b[4])} · DEX ${sg(b[5])} · CON ${sg(b[6])}<br>${b[7]}${b[8] ? " · " + b[8] : ""}</div>`;
  };
  if (S.fd && !document.querySelector(`.sc[data-n="${S.fd}"]`)) S.fd = null;
  hoverInfo("fd", detail, "Hover over a beast to see its info.");
  const add = (k) => {
    S.forms = [...sel, k];
    wild();
  };
  document.querySelectorAll(".sc").forEach((e) => {
    const k = e.dataset.n;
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
  each("[data-fh]", (d) => ((S.fh[d.fh] = !S.fh[d.fh]), (S.pg = {})));
  each("#rcf", () => {
    S.forms = [];
    recForms();
  });
  pagerOn(wild);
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
    return [...(needCircle() ? ["your Druid circle"] : []), ...(n ? [many(n, "Wild Shape form")] : [])];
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
  Story: () => [["pl", "your player name"], ["nm", "a character name"]].filter(([k]) => !(S.d[k] || "").trim()).map((x) => x[1]),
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
const hush = () => document.querySelectorAll(".say").forEach((e) => e.classList.remove("on"));
function tell(t, id = "say") {
  hush();
  $(id).textContent = t;
  $(id).classList.add("on");
  clearTimeout(quiet);
  quiet = setTimeout(hush, 5000);
}
// a Druid's circle is part of the class step, from level 3
const needCircle = () => cls() == "Druid" && S.lv >= 3 && !subRow();
// Every "continue" button goes through here
function goTo(n) {
  const r = reach();
  if (r >= at(n)) return to(n);
  const miss = need(ST[r - 1]),
    // in Story the message sits above the button, clear of the name boxes
    near = S.t == r && ST[r - 1] == "Story";
  // names left empty only turn red once you try to move on
  if (near) $("v").classList.add("tried");
  if (S.t != r) ST[r - 1] == "Class" && S.p.cl && !needCircle() ? toWild() : to(ST[r - 1]);
  tell(`Still needed before you continue: ${miss.slice(0, 3).join(", ")}${miss.length > 3 ? ` and ${miss.length - 3} more` : ""}.`, near ? "say2" : "say");
}
function next(id, n) {
  $(id).classList.toggle("wait", reach() < at(n));
  $(id).onclick = () => goTo(n);
}
