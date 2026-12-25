// wildShape.js: Druids pick their Wild Shape forms in a dropdown of the class step
const FLY = '<svg class="mv" viewBox="0 0 16 16" role="img" aria-label="Flies"><path d="M1 7c2.500-3.500 5.500-3 7 1.500C9.500 4 12.500 3.500 15 7"/></svg>',
  SWIM = '<svg class="mv" viewBox="0 0 16 16" role="img" aria-label="Swims"><path d="M1 6c1.200-1.500 2.300-1.500 3.500 0s2.300 1.500 3.500 0 2.300-1.500 3.500 0 2.300 1.500 3.500 0M1 11c1.200-1.500 2.300-1.500 3.500 0s2.300 1.500 3.500 0 2.300-1.500 3.500 0 2.300 1.500 3.500 0"/></svg>';
const beast = (n) => BEAST.find((b) => b[0] == n),
  flies = (b) => /fly/.test(b[7]),
  swims = (b) => /swim/.test(b[7]),
  moves = (b) => (flies(b) ? FLY : "") + (swims(b) ? SWIM : ""),
  crText = (n) => ({ 0.125: "1/8", 0.25: "1/4", 0.5: "1/2" })[n] || n,
  // how strong a beast is: its hit dice in 3.x
  power = (n) => (old3() ? n + " HD" : "CR " + crText(n)),
  moon = () => cls() == "Druid" && S.lv >= subAt() && sub() == "Circle of the Moon",
  // how many forms, how strong, and whether they may fly
  formN = () => old3() ? formN35() : (cls() == "Druid" && S.lv >= 2 ? upTo({ 2: 4, 4: 6, 8: 8 }) : 0),
  formCR = () => (moon() ? Math.max(1, Math.floor(S.lv / 3)) : S.lv >= 8 ? 1 : S.lv >= 4 ? 0.5 : 0.25),
  canForm = (b) => old3() ? canForm35(b) : b[1] <= formCR() && (S.lv >= 8 || !flies(b)) && (ED == 2024 || S.lv >= 4 || !swims(b)),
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
  return [...hits, ...new Set(rest.filter(Boolean))].join(" · ");
};
// Each beast sits in one group: where it lives, then how strong it is
const HOME = { land: ["Land", ""], swim: ["Swims", SWIM], fly: ["Flies", FLY] },
  home = (b) => (flies(b) ? "fly" : swims(b) ? "swim" : "land");
function wild() {
  const sel = forms(),
    n = formN(),
    pool = BEAST.filter(canForm),
    crs = [...new Set(pool.map((b) => b[1]))].sort((a, b) => a - b),
    homes = Object.keys(HOME).filter((h) => pool.some((b) => home(b) == h)),
    cr = crs.includes(S.ff) ? S.ff : "all",
    rec = formRec(),
    chip = (on, d, t) => `<button class="chip ${on ? "on" : ""}" aria-pressed="${on}" ${d}>${t}</button>`;
  // grouped by strength, then by where they live
  const groups = crs
    .filter((c) => cr == "all" || c == cr)
    .flatMap((c) => homes.filter((h) => !S.fh[h]).map((h) => [`${power(c)} · ${HOME[h][0]} ${HOME[h][1]}`, pool.filter((b) => b[1] == c && home(b) == h)]))
    .filter(([, g]) => g.length);
  const card = (b) => `<div class="sc ${sel.includes(b[0]) ? "on" : sel.length >= n ? "full" : ""}" data-n="${b[0]}" tabindex="0" role="button" aria-pressed="${sel.includes(b[0])}"><div class="sh"><b>${b[0]} ${moves(b)}</b><em>${rec.includes(b[0]) ? "★" : ""}</em></div><p class="st1">${b[2]} · AC ${b[3]} · ${b[7]}</p><p class="br">${brief(b)}</p></div>`;
  return {
    side: `<div class="p"><div class="k">Your forms</div>${sel.length ? `<p class="pk">${sel.join(" · ")}</p>` : ""}<p class="note">${sub() ? sub() + " · " : ""}${ED == 30 ? (S.lv < 8 ? "Small and Medium animals" : S.lv < 11 ? "Small to Large animals" : "Tiny to Large animals") : `Forms up to ${power(old3() ? S.lv : formCR())}`}</p></div><div class="p det" id="det"></div>`,
    body: `<p>Which beasts can you turn into? ${old3() ? "You can become any animal you know that isn't too big or strong. Pick the ones to have ready on your sheet." : ED == 2014 ? "They have to be ones you've seen, so check with your DM. Meet more, and you can turn into those too." : "You can swap one after every long rest."}${ED == 2014 && S.lv < 4 ? " Swimming forms open up at level 4 and flying ones at level 8." : S.lv < 8 && !old3() ? " Flying forms open up at level 8." : ""}</p><div class="tools"><div class="chips">${chip(cr == "all", 'data-ff="all"', "All")}${crs.map((c) => chip(cr == c, `data-ff="${c}"`, power(c))).join("")}</div><div class="chips">${homes.map((h) => chip(!S.fh[h], `data-fh="${h}"`, `${HOME[h][0]} ${HOME[h][1]}`)).join("")}</div><div class="row"><span class="pill">Chosen ${sel.length}/${n}</span><button class="nav" id="rcf">★ Recommended</button></div></div>
<div class="sg wl" data-pages="wild">${groups.map(([t, g]) => `<h3 class="grp">${t}</h3>${g.map(card).join("")}`).join("") || '<p class="note none">Turn on Land, Swims or Flies to see beasts.</p>'}</div>`,
    on() {
      hoverInfo(
        "fd",
        (k) => {
          const b = beast(k);
          S.fd = k;
          $("det").innerHTML = `<div class="k">${b[0]} ${moves(b)}</div><p>${b[9].replace(/ <b>/g, "<br><b>")}</p><div class="inf">${b[2]} · AC ${b[3]} · STR ${sg(b[4])} · DEX ${sg(b[5])} · CON ${sg(b[6])}<br>${b[7]}${b[8] ? " · " + b[8] : ""}</div>`;
        },
        "Hover over a beast to see its info.",
      );
      const add = (k) => {
        S.forms = [...sel, k];
        rd();
      };
      document.querySelectorAll(".sc").forEach((e) => {
        const k = e.dataset.n;
        e.onclick = () => {
          S.fd = k;
          if (sel.includes(k)) {
            S.forms = sel.filter((x) => x != k);
            rd();
          } else if (sel.length >= n) tell(`You already have ${n} forms. Remove one to swap it.`);
          else if (moves(beast(k)) && !S.asked) askDM(k, add);
          else add(k);
        };
        e.onkeydown = (x) => {
          if (x.key == "Enter" || x.key == " ") x.preventDefault(), e.onclick();
        };
      });
      each("[data-ff]", (d) => ((S.ff = isNaN(d.ff) ? d.ff : +d.ff), (S.pg = {})));
      each("[data-fh]", (d) => ((S.fh[d.fh] = !S.fh[d.fh]), (S.pg = {})));
      each("#rcf", () => {
        S.forms = [];
        recForms();
      });
    },
  };
}
const wilds = () => formN() && { id: "wild", t: "Wild Shape forms", v: forms().join(", "), left: forms().length < formN() ? [many(formN() - forms().length, "Wild Shape form")] : [], draw: wild };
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
// ...in the 2024 rules. In 2014 (and Mimi's Custom) a form is the beast's own AC and hit points
const oldForm = () => ED == 2014 || MIX,
  formAC = (b) => (moon() && !oldForm() ? Math.max(b[3], 13 + md("WIS")) : b[3]);
