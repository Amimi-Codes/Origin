// multi.js: more than one class. How 3.x adds its classes up is in ed35.js (mix35, in35).
// S.c is the class you started as, S.lv your total level and S.mc the classes added
// later: [[class, levels], …]. The rest of the code asks about one class at a time, so
// as(j, f) runs f while the hero looks like only their class j: its level, its picks, its
// spells. Outside of as(), cls() is the first class and S.lv the total.
// Picks of an added class are kept under "Wizard~sub", "Wizard~a4" and so on. In 3.x only its
// spells are: everything else is picked by the hero as a whole.
// Rules checked against the SRD 5.2.1 and 5.1
let LENS = null,
  EYE = null; // 3.x: whose spells are on screen
const eye = (j, f) => {
    const was = EYE;
    EYE = j ?? null;
    try {
      return f();
    } finally {
      EYE = was;
    }
  },
  bare = (id) => id.replace(/^.*~/, ""),
  // every class with its levels, the first one first. What no longer fits is left out,
  // not forgotten: it's back when you raise your level or look at another class
  team = () => {
    const { c, lv } = LENS ? LENS.was : S,
      more = [];
    let left = lv - 1;
    for (const [k, n] of S.mc)
      if (k != c && left > 0 && !(old3() && [[c], ...more].some(([a]) => clash35(CL[a][0], CL[k][0])))) {
        more.push([k, Math.min(n, left)]);
        left -= more.at(-1)[1];
      }
    return [[c, left + 1], ...more];
  },
  multi = () => S.mc.length > 0 && team().length > 1,
  // total level: proficiency, cantrips and what your species gives go by this
  tot = () => (LENS ? LENS.was.lv : S.lv),
  // picks that belong to the hero, not to a class
  SHARED = /^(size|lang|kin|dtool|tool|blang|hf|bg.|hu.)$/;
// j -1: no class at all. more: picks to add for the moment
function as(j, f, more) {
  const now = [S.c, S.lv, S.o, S.sel, LENS],
    was = LENS ? LENS.was : { c: S.c, lv: S.lv, o: S.o, sel: S.sel },
    [c, lv] = team()[j] || [was.c, 0],
    pre = CL[c][0] + "~",
    mine = (all, keep = () => false) =>
      j ? Object.fromEntries(Object.entries(all).flatMap(([k, v]) => (keep(k) ? [[k, v]] : j > 0 && k.startsWith(pre) ? [[k.slice(pre.length), v]] : []))) : all;
  LENS = { was, j };
  S.c = c;
  S.lv = lv;
  S.o = old3() ? was.o : mine(was.o, (k) => SHARED.test(k));
  if (more) S.o = { ...S.o, ...more };
  S.sel = mine(was.sel);
  try {
    return f(j);
  } finally {
    [S.c, S.lv, S.o, S.sel, LENS] = now;
  }
}
const every = (f) => team().map((_, j) => as(j, f)),
  any = (f) => every(f).some(Boolean),
  // "Fighter 3 / Wizard 2"
  classLine = () => (multi() ? team().map(([c, n]) => `${CL[c][0]} ${n}`).join(" / ") : cls()),
  classNames = () => team().map(([c]) => CL[c][0]).join(" / "),
  subLine = () => every(sub).filter(Boolean).join(", ");
// The scores each class asks for before you can combine it with another: 13 in one of each group
const REQ = {
  Barbarian: ["STR"], Bard: ["CHA"], Cleric: ["WIS"], Druid: ["WIS"], Fighter: ["STR or DEX"], Monk: ["DEX", "WIS"],
  Paladin: ["STR", "CHA"], Ranger: ["DEX", "WIS"], Rogue: ["DEX"], Sorcerer: ["CHA"], Warlock: ["CHA"], Wizard: ["INT"],
};
const reqs = () => (multi() && !old3() ? [...new Set(team().flatMap(([c]) => REQ[CL[c][0]]))] : []),
  // the ones that aren't met yet
  short13 = (score = fin) => reqs().filter((r) => !r.split(" or ").some((a) => score(a) >= 13));
// What an added class trains you in. It's less than starting as one
const GAINS = {
  Barbarian: "martial weapons and shields", Bard: "light armor, one skill and one instrument", Cleric: "light and medium armor, and shields", Druid: "light armor and shields",
  Fighter: "martial weapons, light and medium armor, and shields", Paladin: "martial weapons, light and medium armor, and shields", Ranger: "martial weapons, light and medium armor, shields and one skill",
  Rogue: "light armor, one skill and Thieves' Tools", Warlock: "light armor",
};
const GAINS14 = { Barbarian: "simple and martial weapons, and shields", Druid: "light and medium armor, and shields", Monk: "simple weapons and shortswords", Warlock: "light armor and simple weapons" };
// ---- the dropdown in the class step ----
const multiRow = () => S.lv > 1 && { id: "multi", t: "Multiclass", v: multi() ? classLine() : "Optional", left: [], draw: multiStep };
function multiStep() {
  const T = team(),
    main = T[0][1],
    put = (l) => (S.mc = l, sm()),
    more = T.slice(1),
    row = ([c, n], i) => `<div class="mcr">${px(CL[c][1])}<div><b>${CL[c][0]}</b><small>${i ? `${old3() ? "Brings its features and everything it's trained in" : gains(c) ? `Trains you in ${gains(c)}` : "Brings its features, but no armor or weapon training"}.` : "Your first class. It gets the levels you don't give away."}</small></div>${i ? `<div class="sp"><button data-ml="${c}" aria-label="${n > 1 ? "One level less of" : "Remove"} ${CL[c][0]}">−</button><span>${n}</span><button data-mm="${c}" aria-label="One more level of ${CL[c][0]}" ${main > 1 ? "" : "disabled"}>+</button></div>` : `<div class="sp"><span>${n}</span></div>`}</div>`,
    gains = (c) => (ED == 2014 && GAINS14[CL[c][0]]) || GAINS[CL[c][0]],
    miss = short13(),
    // 3.x: classes no hero can combine with the ones there are
    bars = (c) => old3() && T.map((t) => CL[t[0]][0]).find((n) => clash35(n, CL[c][0]));
  return {
    body: `<p>Mix in another class by giving it some of your ${S.lv} levels. This is optional, and a single class is easier to play.</p><div class="mct">${T.map(row).join("")}</div>${multi() && old3() ? note35() : multi() ? `<p class="note">This mix needs ${reqs().map((r) => `<b>${r} 13</b>`).join(", ")}.${miss.length ? " You set your scores in the Abilities step, and ★ Recommended there takes care of it." : " ✔ Your scores are high enough."}</p>` : ""}
<div class="k gap">Add a class</div>${main > 1 ? "" : `<p class="note">All your levels are given out. Take one back, or raise your level in the Class dropdown.</p>`}<div class="sg mcg">${CL.map((q, c) => (T.some((t) => t[0] == c) ? "" : `<button class="sc qa ${main > 1 && !bars(c) ? "" : "full"}" data-mc="${c}" ${main > 1 && !bars(c) ? "" : "disabled"}><div class="sh"><b>${px(q[1])}${q[0]}</b>${old3() ? "" : `<em>${REQ[q[0]].join(", ")} 13</em>`}</div><p>${bars(c) ? `Can't go with ${bars(c)}: no alignment suits both.` : q[2]}</p></button>`)).join("")}</div>`,
    on() {
      each("[data-mc]", (d) => put([...more, [+d.mc, 1]]));
      each("[data-mm]", (d) => put(more.map(([c, n]) => [c, n + (c == d.mm)])));
      each("[data-ml]", (d) => put(more.map(([c, n]) => [c, n - (c == d.ml)]).filter((t) => t[1])));
    },
  };
}
function note35() {
  const late = late35(),
    own = favored35();
  return `<p class="note">Your levels count in this order, first to last, so each feat only uses what you have by then.${in35("Monk", "Paladin") ? " That also keeps a Monk or Paladin legal: they can't come back to the class once they've left it." : ""}</p><p class="note">${late.length ? `By the book you'd earn ${20 * late.length}% less experience, because ${late.join(" and ")} ${late.length > 1 ? "are" : "is"} two or more levels behind. ${own ? `${own} doesn't count, as your race's own class` : "Your highest class doesn't count"}. Ask your DM, since many skip this rule.` : "✔ No experience penalty for this mix."}</p>`;
}
// can class j cast from these spells per day? (p: which class they're for, if there are two)
const opens35 = (j, p) => !old3() || !multi() || as(j || 0, () => open35() && (!p || p == cls()));
// ---- the numbers ----
// Once the edition's own rules are in, wrap everything that depends on class. With one
// class each of these is just the original
let OWNER = {}, // feature heading -> which class it's from
  ALIAS = {}, // class -> { feature: the name it got because another class has one too }
  TRACK = {}; // feature -> uses
const plain = (k) => k.replace(/ \([A-Z][a-z]+\)$/, "");
function useMulti() {
  const wrap = (one, f) => (...a) => (multi() ? f(one, ...a) : one(...a)),
    at0 = () => (LENS ? Math.max(0, LENS.j) : 0), // the class being looked at
    named = (j, id) => (j ? CL[team()[j][0]][0] + "~" + id : id),
    // every class's list in one
    union = (one) => wrap(one, () => [...new Set(every(() => one()).flat())]),
    most = (one) => wrap(one, (_, ...a) => Math.max(...every(() => one(...a)))),
    // what everyone gets, plus what each class adds to it. most: only the best one counts
    sum = (one, best) => wrap(one, (_, ...a) => {
      const base = as(-1, () => one(...a)),
        more = every(() => one(...a) - base);
      return base + (best ? Math.max(...more) : more.reduce((x, y) => x + y));
    }),
    druid = (one) => wrap(one, (_, ...a) => {
      const j = team().findIndex(([c]) => CL[c][0] == "Druid");
      return j < 0 ? one(...a) : as(j, () => one(...a));
    }),
    first = (one) => wrap(one, (_, ...a) => as(0, () => one(...a)));
  // --- scores ---
  pri = wrap(pri, () => {
    const all = team().map(([c]) => CL[c]),
      must = reqs().filter((r) => r.length == 3),
      either = reqs().filter((r) => r.length > 3).map((r) => r.split(" or ")).filter((r) => ![all[0][3][0], ...must].some((a) => r.includes(a))).map((r) => r[0]);
    return [...new Set([all[0][3][0], ...must, ...either, ...all.flatMap((c) => c[3]), "CON", "DEX", "WIS", "CHA", "INT", "STR"])];
  });
  // --- spells ---
  casts = wrap(casts, (one) => every(one).find(Boolean));
  srcs = wrap(srcs, (one) => (LENS ? one() : every((j) => one().filter((a) => !(j && a.k == "he")).map((a) => ({ ...a, k: named(j, a.k), j, f: (x) => as(j, () => a.f(x)) }))).flat()));
  always = wrap(always, (one) => {
    const seen = new Set();
    return every((j) => one().map((x) => ({ ...x, j }))).flat().filter((x) => !seen.has(x.n) && seen.add(x.n));
  });
  tune = wrap(tune, (one, x, ...a) => as(x[4] || 0, () => one(x, ...a)));
  // --- Wild Shape ---
  moon = druid(moon);
  formN = druid(formN);
  formCR = druid(formCR);
  canForm = druid(canForm);
  forms = druid(forms);
  formRec = druid(formRec);
  recForms = druid(recForms);
  wild = druid(wild);
  pickForm = druid(pickForm);
  if (old3()) {
    // these are the hero's, whichever class is being looked at
    added = (a, below = 99) => ASIL().filter((l) => l <= tot() && l < below && O(`a${l}a`)[0] == `+1 ${a}`).length;
    maxSlot = most(maxSlot);
    // spells per day stay with their class
    slotList = wrap(slotList, (one) => {
      const l = every(() => one().map(([L, n]) => [L, n, cls()])).filter((x) => x.length);
      return l.length > 1 ? l.flat() : l.flat().map(([L, n]) => [L, n]);
    });
    magic = wrap(magic, (one) => {
      const l = [...new Set(every(() => caster35([cls(), S.lv]) && cast().a).filter(Boolean))];
      return l.length < 2 ? one(l[0] || "INT") : [...l.map((a) => [`${a} save DC`, one(a)[0][1]]), ...one(l[0]).slice(1)];
    });
    return;
  }
  // the first class's raises count first, so a later one is what gives way at 20
  added = wrap(added, (one, a, below = 99) => {
    const now = at0();
    return every((j) => (j == now ? one(a, below) : j < now || below == 99 ? one(a) : 0)).reduce((x, y) => x + y);
  });
  ASIL = ((one) => (...a) => one(...a).filter((l) => l > 1 || !(LENS?.j > 0)))(ASIL); // the Variant Human feat isn't a class's
  // --- feats and picks ---
  originFeats = wrap(originFeats, (one) => {
    const own = (j) => one().filter(([k]) => !j || k == "lo");
    return LENS ? own(LENS.j) : every((j) => own(j).map(([k, f]) => [named(j, k), f])).flat();
  });
  genFeats = wrap(genFeats, (one) => (LENS ? one() : every((j) => one().map(([k, f]) => [named(j, k), f])).flat()));
  hasFeat = wrap(hasFeat, (one, n) => any(() => one(n)));
  extraSkills = wrap(extraSkills, (one, skip) => {
    const now = at0();
    return every((j) => one(j == now || SHARED.test(skip) ? skip : undefined)).flat();
  });
  // an added class brings one skill at most
  skSrc = wrap(skSrc, (one) => every((j) => (j ? one().filter((a) => a.k == "pk" || (a.k == "cl" && ["Bard", "Ranger", "Rogue"].includes(cls()))).map((a) => (a.k == "cl" ? { ...a, k: named(j, "cl"), t: `${cls()} skill`, n: 1 } : a)) : one())).flat());
  choices = wrap(choices, (one) => {
    if (LENS) return one();
    const taken = {};
    return every((j) =>
      one().flatMap((c) => {
        if (SHARED.test(c.id)) return j ? [] : [c];
        if (j && c.id == "mtool") return [];
        if (j && c.id == "inst") Object.assign(c, { n: 1, t: "Musical instrument" });
        // no picking the same thing for two classes
        const kind = { wm: "wm", fs: "fs", exp: "exp", rlang: "rlang", rlang2: "rlang" }[c.id] || (/^a\d+$/.test(c.id) && "feat");
        if (kind) {
          const gone = (taken[kind] ||= []).filter((n) => ![GEN[0][0], "Elemental Adept"].includes(n));
          c.opts = c.opts.filter((o) => !gone.includes(o[0]));
          c.n = Math.min(c.n, c.opts.length);
          taken[kind].push(...O(c.id));
        }
        return c.n ? [{ ...c, id: named(j, c.id), t: `${cls()} · ${c.t}` }] : [];
      }),
    ).flat();
  });
  // --- training ---
  armorTraining = wrap(armorTraining, (one) => {
    const l = every((j) => {
      const t = { ...one() };
      if (j && ["Fighter", "Paladin"].includes(cls())) t.heavy = hasFeat("Heavily Armored");
      if (j && cls() == "Barbarian") t.light = t.medium = false;
      if (j && cls() == "Druid" && ED == 2024) t.medium = O("porder")[0] == "Warden";
      return t;
    });
    return Object.fromEntries(["heavy", "medium", "light", "shield"].map((k) => [k, l.some((t) => t[k])]));
  });
  // these don't pass their weapons on, though a subclass or feat still can
  const FEW = ED == 2014 ? ["Bard", "Cleric", "Druid", "Rogue", "Sorcerer", "Wizard"] : ["Monk", "Rogue"];
  wields = wrap(wields, (one, n) => any((j) => (j && FEW.includes(cls()) ? (ED == 2014 && [...WAR14, "College of Valor"].includes(sub())) || ASIL().some((l) => O(`a${l}w`).includes(n)) : one(n))));
  tools = wrap(tools, (one) => [...new Set(every((j) => one().filter((t) => !(j && cls() == "Druid" && t == "Herbalism Kit"))).flat())]);
  languages = union(languages);
  experts = wrap(experts, (one) => new Set(every(() => [...one()]).flat()));
  // saving throws come from the first class; the rest is features
  saveProfs = wrap(saveProfs, (one) => every((j) => one().slice(j ? 2 : 0)).flat());
  saveMod = sum(saveMod);
  skillMod = sum(skillMod, ED == 2014);
  initiative = sum(initiative, ED == 2014);
  speed = sum(speed);
  attacksPer = most(attacksPer);
  // one way to work out AC at a time, the best. In 2014 you never learn Unarmored Defense twice
  acOf = wrap(acOf, (one, ...a) => {
    let bare1 = 0;
    return Math.max(...every(() => (ED == 2014 && ["Barbarian", "Monk"].includes(cls()) && bare1++ ? 0 : one(...a))));
  });
  // a Monk's fists with a Fighter's style: everything that touches weapons at once
  attacks = wrap(attacks, (one, o = myKit()) => {
    const all = (f) => every(f).flat();
    return as(Math.max(0, team().findIndex(([c]) => CL[c][0] == "Monk")), () => one(o), {
      fs: all(() => O("fs")),
      inv: all(() => O("inv")),
      wm: all(() => [...O("wm"), ...ASIL().flatMap((l) => O(`a${l}w`))]),
    });
  });
  maxHP = wrap(maxHP, () => {
    const con = md("CON"),
      per = (ED == 2014 ? lin() == "Hill Dwarf" : SP[S.s].n == "Dwarf") + 2 * hasFeat("Tough"),
      l = every((j) => {
        const die = hitDie();
        return (j ? 0 : Math.max(1, die + con)) + (S.lv - !j) * Math.max(1, die / 2 + 1 + con) + (/^Draconic/.test(sub()) ? S.lv : 0);
      });
    return l.reduce((x, y) => x + y) + per * tot();
  });
  hitDice = wrap(hitDice, (one) => {
    const n = {};
    for (const [d, k] of every(one).flat()) n[d] = (n[d] || 0) + k;
    return Object.entries(n).map(([d, k]) => [+d, k]).sort((a, b) => b[0] - a[0]);
  });
  unmet = wrap(unmet, (one) => [...short13().map((r) => `this mix of classes needs ${r} 13`), ...every(() => one()).flat()]);
  // starting gear is the first class's
  mine = first(mine);
  eqOpts = first(eqOpts);
  // Spell slots pool the levels of every class that casts; a Warlock's stay apart
  slotList = wrap(slotList, (one) => {
    const pact = [],
      rest = [];
    every(() => {
      const c = cast();
      if (c && slotStr()) (c.s == "pact" ? pact : rest).push([c.s, S.lv, one()]);
    });
    if (!rest.length) return pact.flatMap((x) => x[2]);
    const n = rest.reduce((t, [s, l]) => t + (s == "full" ? l : s == "third" ? Math.floor(l / 3) : Math[ED == 2014 ? "floor" : "ceil"](l / 2)), 0),
      slots = rest.length == 1 ? rest[0][2] : [...SLOTS.full[n - 1]].map((k, i) => [i + 1, +k]);
    return [...slots, ...pact.flatMap((x) => x[2].map(([L, k]) => [L, k, "Pact"]))];
  });
  // two casting abilities: a line for each
  magic = wrap(magic, (one, a) => {
    const l = [...new Set(every(() => (cast() || {}).a).filter(Boolean))];
    return l.length < 2 ? one(a) : l.flatMap((b) => one(b).map(([t, v]) => [`${b} ${t.replace("Save", "save").replace("Spell a", "a")}`, v]));
  });
  // --- features on the sheet ---
  abilities = wrap(abilities, (one) => {
    if (LENS) return one();
    const out = [],
      last = [],
      names = new Set();
    OWNER = {};
    ALIAS = {};
    TRACK = {};
    every((j) => {
      const U = uses();
      for (const [h, r] of one()) {
        const kin = h == `${spName()} traits`;
        // the same for every class, so once is enough
        if (j && (kin || h == "Weapon mastery")) continue;
        const l = r.flatMap(([n, t]) => {
          let to = n;
          if (names.has(n)) {
            if (!U[n]) return [];
            // 2014: two classes share their Channel Divinity. 2024: each has its own
            if (ED != 2014) to = (ALIAS[j] ||= {})[n] = `${n} (${cls()})`;
          }
          names.add(to);
          if (U[n]) TRACK[to] = Math.max(TRACK[to] || 0, U[n]);
          return [[to, t]];
        });
        const to = kin || h == "Feats" ? last : out,
          same = to.find((g) => g[0] == h);
        OWNER[h] ??= j;
        if (same) same[1].push(...l);
        else if (l.length) to.push([h, l]);
      }
    });
    return [...out, ...last.sort((a, b) => (b[0] == "Feats") - (a[0] == "Feats"))];
  });
  uses = wrap(uses, (one) => (LENS ? one() : (abilities(), { ...as(0, one), ...TRACK })));
  cost = wrap(cost, (one, h, ...a) => {
    const c = one(h, ...a);
    return c && [ALIAS[OWNER[h]]?.[c[0]] || c[0], c[1]];
  });
  trades = wrap(trades, (one, h, ...a) => as(OWNER[h] || 0, () => one(h, ...a)));
  restAll = wrap(restAll, (one) => [...every(one).flat().filter((k) => !/slot$/.test(k)), ...slotList().filter((x) => x[2] || every(cast).every((c) => !c || c.s == "pact")).map(([L, , p]) => slotKey(L, p))]);
}
