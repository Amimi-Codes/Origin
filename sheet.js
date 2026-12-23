// sheet.js: the Summary step. On screen it's one page you can point at and click;
// printing gives the full character sheet (US Letter pages) based on Amy's
// "DnD Easy Character Sheet" design: big modifiers, sums done, plain-language
// features and bubbles to fill in.
const dots = (n) => (n > 0 ? (n <= 8 ? ` <span class="dot">${"○".repeat(n)}</span>` : ` ___ / ${n}`) : "");
// Things that run out: feature name -> uses
function uses() {
  const cha = Math.max(1, md("CHA")),
    p = pb();
  return {
    Rage: upTo({ 1: 2, 3: 3, 6: 4, 12: 5 }),
    "Bardic Inspiration": cha,
    "Channel Divinity": cls() == "Paladin" ? upTo({ 3: 2, 11: 3 }) : upTo({ 2: 2, 6: 3 }),
    "Wild Shape": upTo({ 2: 2, 6: 3 }),
    "Second Wind": upTo({ 1: 2, 4: 3, 10: 4 }),
    "Action Surge": 1, Indomitable: 1, "Uncanny Metabolism": 1, "Divine Intervention": 1,
    "Monk's Focus": S.lv, "Lay on Hands": 5 * S.lv, "Font of Magic": S.lv,
    "Innate Sorcery": 2, "Sorcerous Restoration": 1, "Magical Cunning": 1, "Mystic Arcanum": 1, "Arcane Recovery": 1,
    Tireless: Math.max(1, md("WIS")),
    "Breath Weapon": p, "Healing Hands": 1, Stonecunning: p, "Adrenaline Rush": p, "Relentless Endurance": 1, "Large Form": S.lv >= 5 ? 1 : 0, "Draconic Flight": S.lv >= 5 ? 1 : 0, "Celestial Revelation": S.lv >= 3 ? 1 : 0,
    Lucky: p,
    ...subUses(),
  };
}
// Left off the sheet: already in the numbers, the spell list or the proficiencies
const SKIP = new Set(
  "Crafter|Hunter's Prey|Defensive Tactics|Spellcasting|Unarmored Defense|Weapon Mastery|Fast Movement|Expertise|Jack of All Trades|Magical Secrets|Divine Order|Druidic|Primal Order|Fighting Style|Two Extra Attacks|Unarmored Movement|Paladin's Smite|Faithful Steed|Favored Enemy|Deft Explorer|Thieves' Cant|Metamagic|Eldritch Invocations|Pact Magic|Contact Patron|Scholar|Memorize Spell|Blessed Strikes|Elemental Fury|Bonus Proficiencies|Martial Training|Magical Discoveries|Student of War|Additional Fighting Style|Improved Combat Superiority|Draconic Resilience|Iron Mind|Otherworldly Glamour|Archery|Defense|Dueling|Thrown Weapon Fighting|Blessed Warrior|Druidic Warrior|Ability Score Improvement|Magic Initiate|Skilled|Tough|Heavily Armored|Lightly Armored|Moderately Armored|Medium Armor Master|Martial Weapon Training|Weapon Master|Resilient|Skill Expert|Fey-Touched|Shadow-Touched|Ritual Caster|Light Bearer|Celestial Resistance|Damage Resistance|Dwarven Toughness|Keen Senses|Speed 35 ft|Potent Spellcasting|Empowered Evocation|Potent Cantrip|Disciple of Life|Circle Forms|Otherworldly Presence|Skillful|Versatile".split("|"),
);
// Part of these is in the numbers too: only the part you use at the table is kept
const SAY = {
  "Primal Knowledge": "While raging, use Strength for Acrobatics, Intimidation, Perception, Stealth and Survival checks.",
  Roving: "Climb and swim at your full speed.",
  "Dazzling Footwork": "Unarmed strikes use your Inspiration die, and you get a free one when you inspire someone.",
  "Dread Ambusher": "+10 ft speed on your first turn. Once per turn, a weapon hit can deal an extra 2d6 psychic damage.",
  "Know Your Enemy": "Learn a creature's resistances and weaknesses.",
  "Hand of Healing and Hand of Harm": "Spend focus to heal or to add necrotic damage.",
  Alert: "Swap your initiative with a willing ally.",
  Chef: "Better short rests, and treats that give temporary HP.",
  Speedy: "Opportunity attacks against you have Disadvantage.",
  "Keen Mind": "Study as a bonus action.",
  Observant: "Search as a bonus action.",
  "Great Weapon Master": "Attack again as a bonus action after a critical hit or a kill.",
  Telepathic: "Speak into minds within 60 ft.",
  Telekinetic: "Bonus action: shove a creature with your mind.",
  "Gift of the Depths": "Breathe underwater, and swim at your full speed.",
};
// Subclass features that run out
function subUses() {
  const m = (a) => Math.max(1, md(a)),
    psi = upTo({ 1: 4, 5: 6, 9: 8 });
  return {
    "Warrior of the Gods": upTo({ 1: 4, 6: 5, 12: 6 }), "Zealous Presence": 1,
    "Mantle of Majesty": 1, "Warding Flare": m("WIS"), "War Priest": m("WIS"),
    "Natural Recovery": 1, "Star Map": m("WIS"), "Cosmic Omen": m("WIS"), "Moonlight Step": m("WIS"),
    "Combat Superiority": S.lv >= 7 ? 5 : 4, "Know Your Enemy": 1, "Psionic Power": psi,
    "Wholeness of Body": m("WIS"), "Dread Ambusher": m("WIS"),
    "Restore Balance": m("CHA"), "Tides of Chaos": 1,
    "Steps of the Fey": m("CHA"), "Healing Light": S.lv + 1, "Dark One's Own Luck": m("CHA"), "Clairvoyant Combatant": 1,
    "Arcane Ward": 2 * S.lv + md("INT"), Portent: 2, "Illusory Self": 1,
  };
}
const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six"],
  times = (n) => `${NUM[n] || n} use${n == 1 ? "" : "s"}`,
  least1 = (a) => Math.max(1, md(a));
// Fill a feature's text in with this character's own numbers
const filled = (t) =>
  t
    .replace(/(STR|DEX|CON|INT|WIS|CHA) modifier times/g, (_, a) => (least1(a) == 1 ? "once" : least1(a) == 2 ? "twice" : least1(a) + " times"))
    .replace(/ \+ (STR|DEX|CON|INT|WIS|CHA)\b/g, (_, a) => (md(a) ? ` ${md(a) < 0 ? "−" : "+"} ${Math.abs(md(a))}` : ""))
    .replace("5 HP per level", `${5 * S.lv} HP`)
    .replace("proficiency bonus d4s", `${pb()}d4`)
    .replace("+ your proficiency bonus", `+ ${pb()}`);
// Features that grow with level: only what applies right now
function sayNow() {
  const U = uses(),
    L = S.lv,
    u = (n) => times(U[n]) + ".",
    plus = (n) => (n ? ` ${n < 0 ? "−" : "+"} ${Math.abs(n)}` : ""),
    ma = upTo({ 1: 6, 5: 8, 11: 10 });
  return {
    "Bardic Inspiration": `Bonus action: give a creature within 60 ft a d${upTo({ 1: 6, 5: 8, 10: 10 })} to add to a failed d20 roll. ${u("Bardic Inspiration")}`,
    "Channel Divinity": `${u("Channel Divinity")} Regain one on a short rest. ${cls() == "Paladin" ? "Divine Sense finds celestials, fiends and undead; your oath adds more." : `Divine Spark heals or harms with ${L >= 7 ? 2 : 1}d8${plus(md("WIS"))}; Turn Undead scares undead away.`}`,
    "Sear Undead": `Undead that fail against Turn Undead also take ${least1("WIS")}d8 radiant damage.`,
    "Wild Shape": `Bonus action: become one of your known forms for ${Math.floor(L / 2)} hour${L < 4 ? "" : "s"}. You keep your own HP and gain ${L * (moon() ? 3 : 1)} temporary HP. ${u("Wild Shape")} Regain one on a short rest.`,
    "Improved Circle Forms": `Your attacks in beast form can deal radiant damage, and you add ${sg(least1("WIS"))} to CON saves while transformed.`,
    "Second Wind": `Bonus action: regain 1d10 + ${L} HP. ${u("Second Wind")} Regain one on a short rest.`,
    Indomitable: `Once per long rest, reroll a failed save and add ${L}.`,
    "Relentless Rage": `If you drop to 0 HP while raging, a DC 10 CON save leaves you with ${2 * L} HP. The DC rises by 5 each time until you rest.`,
    Rage: `${F.Barbarian.find((t) => t[2] == "Rage")[3].replace("deal extra damage", `deal +${L >= 9 ? 3 : 2} damage`)} ${u("Rage")} Regain one on a short rest.`,
    "Martial Arts": `Use DEX for unarmed strikes and Monk weapons, roll a d${ma} for their damage, and make an unarmed strike as a bonus action.`,
    "Monk's Focus": `${L} focus points, back on a short rest. Fuel Flurry of Blows, Patient Defense and Step of the Wind.`,
    "Uncanny Metabolism": `Once per long rest when you roll initiative, regain all focus points and heal 1d${ma} + ${L}.`,
    "Deflect Attacks": `Reaction: reduce a weapon hit by 1d10${plus(md("DEX") + L)}. At 0 damage, spend a focus point to throw it back.`,
    "Slow Fall": `Reaction: reduce falling damage by ${5 * L}.`,
    "Lay on Hands": `Bonus action: heal from a pool of ${5 * L} HP, or spend 5 HP to end Poisoned.`,
    "Abjure Foes": `Channel Divinity: frighten up to ${least1("CHA")} creature${least1("CHA") == 1 ? "" : "s"} within 60 ft and limit what they can do.`,
    Tireless: `Magic action for 1d8${plus(least1("WIS"))} temporary HP. ${u("Tireless")} A short rest removes a level of exhaustion.`,
    "Sneak Attack": `Once per turn, ${Math.ceil(L / 2)}d6 extra damage with a finesse or ranged weapon if you have Advantage or an ally is next to the target.`,
    "Font of Magic": `${L} sorcery points. Turn them into spell slots and back.`,
    "Sorcerous Restoration": `Once per long rest, a short rest returns up to ${Math.floor(L / 2)} sorcery points.`,
    "Arcane Recovery": `Once per day on a short rest, regain spell slots worth up to ${Math.ceil(L / 2)} level${L > 2 ? "s" : ""}.`,
    // subclasses
    Frenzy: `Rage and attack recklessly, and your first hit each turn deals ${L >= 9 ? 3 : 2}d6 extra damage.`,
    "Divine Fury": `Your first hit each turn while raging deals 1d6 + ${Math.floor(L / 2)} extra damage.`,
    "Warrior of the Gods": `A pool of ${U["Warrior of the Gods"]}d12 to heal yourself.`,
    "Healing Light": `A pool of ${L + 1}d6 to heal as a bonus action.`,
    "Dark One's Blessing": `${Math.max(1, md("CHA") + L)} temporary HP when an enemy near you drops.`,
    "Combat Superiority": `${NUM[U["Combat Superiority"]]} d${L >= 10 ? 10 : 8} superiority dice to fuel your maneuvers, back on a short rest.`,
    "Elemental Affinity": O("aff")[0] && `Resist ${O("aff")[0].toLowerCase()} damage.`,
    "Radiant Soul": "Resist radiant damage.",
    "Empowered Spell": `1 point. Reroll up to ${least1("CHA")} damage ${least1("CHA") == 1 ? "die" : "dice"}.`,
    Graze: `Deal ${Math.max(0, md("STR"))} damage on a miss.`,
    "Two-Weapon Fighting": `Add ${Math.max(0, md("STR"), md("DEX"))} to the extra attack's damage.`,
    Lucky: `${pb()} luck points: give yourself Advantage, or an attacker Disadvantage. Back on a long rest.`,
    Musician: `After a rest, your song gives Heroic Inspiration to ${pb()} allies.`,
    // species
    "Adrenaline Rush": `Dash as a bonus action and gain ${pb()} temporary HP. ${times(pb())} per short rest.`,
  };
}
// ---- spells with everything already added in ----
const BLASTS = ["Agonizing Blast", "Repelling Blast", "Eldritch Spear"],
  hurts = (z) => !z[1] && z[5] && z[6] == "attack";
// The cantrip those invocations change: Eldritch Blast, or another Warlock one
const blast = () => {
  const k = cls() == "Warlock" ? known().filter((x) => !x[2] && info(x[0]) && hurts(info(x[0]))) : [];
  return (k.find((x) => x[0] == "Eldritch Blast") || k.find((x) => far(x[0])) || k[0] || [])[0];
};
// Eldritch Spear needs a cantrip that reaches at least 10 ft
const far = (n) => parseInt(info(n)[3]) >= 10;
// x is a row of known(). Returns its text, range, and what page 1 adds to the dice
function tune(x, a0) {
  const [n, a, from] = x,
    z = info(n),
    m = md(a || a0),
    more = S.lv >= 11 ? 3 : S.lv >= 5 ? 2 : 1,
    out = { add: 0, heal: 0, range: z[3] },
    notes = [],
    inv = (k) => n == blast() && O("inv").includes(k),
    own = !from || from == sub() || from == `Magic Initiate · ${cls()}`;
  let t = STXT[n] || `${z[11] || ""} The full text is in the Player's Handbook.`;
  // cantrips grow with level: show today's dice, not the whole table
  if (!z[1]) {
    t = t.replace(/\n<b>Cantrip Upgrade\.<\/b>.*/, "");
    if (n == "Shillelagh") t = t.replace(/\bd8\b/, `d${upTo({ 1: 8, 5: 10, 11: 12 })}`);
    else if (n == "Spare the Dying") out.range = `${15 * [1, 2, 4][more - 1]} ft`;
    else if (n == "Eldritch Blast") more > 1 && notes.push(`You fire ${more == 2 ? "two" : "three"} beams, at the same target or different ones, with a separate attack roll for each.`);
    else if (n == "True Strike") more > 1 && notes.push(`The attack deals an extra ${more - 1}d6 Radiant damage.`);
    else if (hurts(z)) t = t.replace(/\b1(d\d+)\b/, `${more}$1`);
  }
  t = t
    .replace("5 feet plus a number of feet equal to five times your spellcasting ability modifier", `${5 + 5 * Math.max(0, m)} feet`)
    .replace(/(plus|equals|equal to) your spellcasting ability modifier/g, (_, w) => (w == "plus" ? (m < 0 ? "minus " : "plus ") + Math.abs(m) : `${w} ${Math.max(n == "Animate Objects" ? 1 : 0, m)}`))
    .replace(/(\d*d\d+) (plus|minus) (\d+)/g, (_, d, s, v) => (+v ? `${d} ${s == "plus" ? "+" : "−"} ${v}` : d));
  if (sub() == "Life Domain" && z[1] && z[6] == "heal") {
    // Disciple of Life: 2 + the slot's level
    const e = 2 + z[1],
      was = t;
    t = t.replace(/(\d+d\d+) \+ (\d+)/, (_, d, v) => `${d} + ${+v + e}`).replace("restoring 70 Hit", `restoring ${70 + e} Hit`);
    if (t != was) {
      out.heal = e;
      t = t.replace(/(The healing increases by \S+)/, "$1 + 1");
    }
  }
  // add a modifier to the first dice of that damage type, or say so in words
  // when only one of several rolls gets it
  const put = (v, type, single, words) => {
    if (v <= 0) return;
    const re = new RegExp(`(\\d*d\\d+)( \\+ \\d+)?(?= ${type ? cap(type) : "\\w+"}\\b)`);
    if (single && re.test(t)) {
      t = t.replace(re, (_, d, p) => `${d} + ${+(p || "0").replace(/\D/g, "") + v}`);
      out.add += v;
    } else notes.push(words);
  };
  const once = z[10] == "Instant" && !["Scorching Ray", "Magic Missile"].includes(n),
    typed = (k) => (z[4] == k ? k : z[4] != "varies" && new RegExp(`d\\d+ ${cap(k)} damage`).test(t) ? k : "");
  if (hurts(z)) {
    const L = { Cleric: "C", Druid: "D" }[cls()];
    if (L && own && (z[2].includes(L) || from == sub()) && [...O("bstr"), ...O("fury")].includes("Potent Spellcasting")) put(md("WIS"), "", true, "");
    if (inv("Agonizing Blast")) put(md("CHA"), "", true, "");
    if (inv("Repelling Blast")) notes.push("On a hit, you can push a Large or smaller target up to 10 feet away from you.");
    if (sub() == "Evoker" && own) notes.push(`${z[9] == "Attack roll" ? "On a miss" : "On a successful save"}, the target still takes half the damage.`);
  }
  if (inv("Eldritch Spear") && far(n)) out.range = `${parseInt(z[3]) + 30 * S.lv} ft`;
  const roll = (v, w = "") => `${w}Add ${v} to one of this spell's damage rolls.`;
  if (sub() == "Draconic Sorcery" && S.lv >= 6 && O("aff")[0]) {
    const k = O("aff")[0].toLowerCase(),
      v = md("CHA");
    if (z[4] == "varies" && z[5] && new RegExp(cap(k)).test(t)) notes.push(`If you choose ${k}, add ${v} to one of this spell's damage rolls.`);
    else if (typed(k)) put(v, k, once, roll(v));
  }
  if (sub() == "Evoker" && S.lv >= 10 && own && z[12] == "evo" && /d\d+( \+ \d+)? \w+ damage/.test(t)) put(md("INT"), "", once, roll(md("INT")));
  if (sub() == "Celestial Patron" && S.lv >= 6) {
    const k = typed("radiant") || typed("fire");
    if (k) put(md("CHA"), k, once && z[9] == "Attack roll", `Once per turn, add ${md("CHA")} to the damage against one target.`);
  }
  // notes go before "with a bigger slot"
  const [first, ...rest] = t.trim().split(/\n(?=<b>Using a Higher)/);
  out.text = [[first, ...notes].join(notes.length && first.includes("\n") ? "\n" : " "), ...rest].join("\n");
  return out;
}
// What the character can do, grouped: [heading, [[name, text]]]. Only what gets
// used in a fight or while roleplaying: actions, resistances, things to track.
function abilities() {
  const x = SP[S.s],
    l = x.L[S.l[S.s] || 0] || {},
    row = subRow(),
    text = (list, n) => (list.find((o) => o[0] == n) || ["", ""])[1],
    from = (id, list) => O(id).map((n) => [n, text(list, n)]),
    chosen = (id) => from(id, (choices().find((c) => c.id == id) || { opts: [] }).opts),
    out = [],
    say = {
      ...SAY,
      ...sayNow(),
      "Aura of Protection": `Allies within 10 ft add ${sg(Math.max(1, md("CHA")))} to their saving throws.`,
      "Breath Weapon": `Swap one attack for a 15-ft cone or 30-ft line: ${upTo({ 1: 1, 5: 2, 11: 3 })}d10 ${(l.r || "").toLowerCase()} damage, DC ${8 + pb() + md("CON")} DEX save for half.`,
    },
    add = (h, r) => {
      r = r
        .filter(([n, t]) => t && !SKIP.has(n) && !(BLASTS.includes(n) && blast() && (n != "Eldritch Spear" || far(blast()))) && !/^Level \d|Savant$/.test(n) && !/^Attack twice when/.test(t))
        .map(([n, t]) => [n, say[n] || filled(t).replace(/ (You gain|You know|Extra (psionic|dragon)?\s?spells)[^.]*\./g, "")]);
      if (r.length) out.push([h, r]);
    };
  add(`${cls()} features`, [
    ...F[cls()].filter((t) => t[0] <= S.lv).map((t) => [t[2], t[3]]),
    ...chosen("bstr"),
    ...chosen("fury"),
  ]);
  if (row && S.lv >= 3)
    add(row[0], [
      ...Object.keys(row[1]).filter((k) => +k <= S.lv).flatMap((k) => row[1][k].split(/(?<=\.) (?=[A-Z][\w' -]+: )/).map((t) => { const m = /^([^:]+): (.*)$/s.exec(t); return m ? [m[1], cap(m[2])] : [`Level ${k}`, t]; })),
      ["Your land", O("land")[0]],
      ...from("prey", [["Colossus Slayer", "Once per turn, +1d8 damage to a creature that's already hurt."], ["Horde Breaker", "Once per turn, attack a second creature next to the first."]]),
      ...from("dtac", [["Escape the Horde", "Opportunity attacks against you have Disadvantage."], ["Multiattack Defense", "After a creature hits you, its other attacks this turn have Disadvantage."]]),
    ]);
  add("Fighting style", from("fs", STYLES));
  add("Metamagic", from("meta", META));
  add("Eldritch invocations", from("inv", INVO));
  add("Maneuvers", from("man", MANEUVERS));
  const mas = [...new Set(attacks().map((w) => w.mas).filter(Boolean))];
  add("Weapon mastery", mas.map((m) => [m, cap(MAST[m]) + "."]));
  add("Feats", [...originFeats().map(([, f]) => [f, text(ORIGIN, f)]), ...genFeats().map(([k, f]) => [f, GEN.find((g) => g[0] == f)[2] + (f == "Elemental Adept" && O(k + "t")[0] ? ` Yours is ${O(k + "t")[0].toLowerCase()}.` : "")])]);
  const res = x.n == "Dwarf" ? "" : x.r || (/Dragonborn|Tiefling/.test(x.n) && l.r) || "",
    dark = l.n == "Drow" ? 120 : x.dv;
  add(`${spName()} traits`, [
    ["Resistance", res && `Half damage from ${res.toLowerCase().replace(", ", " and ")}.`],
    ["Darkvision", dark && `${dark} ft.`],
    ...[...x.tr, ...(l.x || [])]
      .filter(([n, t]) => !/^Darkvision/.test(n) && +(/^Level (\d+)/.exec(t) || [0, 1])[1] <= S.lv && !/^(Cantrip|Always prepared|Level \d+$)/.test(t))
      .map(([n, t]) => [n.replace(/’/g, "'"), t && cap(t.replace(/^Level \d+: /, "")).replace(/([^.])$/, "$1.")]),
  ]);
  return out;
}
const LETTER = [816, 1056];
// Spell symbols: black outlines, drawn so they print the same everywhere.
// The order is also the order of spells within a level.
const SYM = {
  attack: ["Damage", '<circle cx="5.500" cy="10.500" r="3.800"/><path d="M7 4.800 10.500 1.500M9.500 7 14.500 2M11.200 9 14.500 6"/>'],
  heal: ["Healing", '<path d="M6 2h4v4h4v4h-4v4H6v-4H2V6h4z"/>'],
  support: ["Enhancement", '<path d="M14 2 5.800 10.200M3.300 8 8 12.700M5.200 10.800 2 14"/>'],
  defense: ["Defense", '<path d="M8 1.500 13.500 3.500V8c0 3.200-2.200 5.300-5.500 6.500C4.700 13.300 2.500 11.200 2.500 8V3.500z"/>'],
  control: ["Control", '<rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5.200 7V4.800a2.800 2.800 0 0 1 5.600 0V7"/>'],
  utility: ["Utility", '<circle cx="8" cy="8" r="3.600"/><path d="M8 1.300v3.100M8 11.600v3.100M1.300 8h3.100M11.600 8h3.100M3.300 3.300l2.200 2.200M10.500 10.500l2.200 2.200M12.700 3.300l-2.200 2.200M5.500 10.500l-2.200 2.200"/>'],
};
const sym = (t) => `<svg class="sy" viewBox="0 0 16 16" role="img" aria-label="${SYM[t][0]}">${SYM[t][1]}</svg>`;
// Spells outside the free rules: same columns as SPL, facts only
const PHB = Object.fromEntries(
  [
    ["Mind Sliver", 0, "", "60 ft", "psychic", "1d6", "attack", 0, "Action", "INT save", "1 round"],
    ["Arms of Hadar", 1, "", "Self", "necrotic", "2d6", "attack", 0, "Action", "STR save", "Instant"],
    ["Summon Beast", 2, "", "90 ft", "", "", "utility", 1, "Action", "—", "1 hr"],
    ["Crusader's Mantle", 3, "", "Self", "", "", "support", 1, "Action", "—", "1 min"],
    ["Hunger of Hadar", 3, "", "150 ft", "varies", "2d6", "attack", 1, "Action", "DEX save", "1 min"],
    ["Summon Fey", 3, "", "90 ft", "", "", "utility", 1, "Action", "—", "1 hr"],
    ["Fount of Moonlight", 4, "", "Self", "", "", "support", 1, "Action", "—", "10 min"],
    ["Summon Aberration", 4, "", "90 ft", "", "", "utility", 1, "Action", "—", "1 hr"],
    ["Summon Construct", 4, "", "90 ft", "", "", "utility", 1, "Action", "—", "1 hr"],
    ["Steel Wind Strike", 5, "", "30 ft", "force", "6d10", "attack", 0, "Action", "Attack roll", "Instant"],
    ["Summon Celestial", 5, "", "90 ft", "", "", "utility", 1, "Action", "—", "1 hr"],
  ].map((z) => [z[0], z]),
);
const info = (n) => spell(n) || PHB[n];
// by level, then type, then the ones without concentration first
const rank = ([n]) => info(n)[1] * 100 + Object.keys(SYM).indexOf(info(n)[6]) * 10 + info(n)[7];
// Dice stand out in bold, with the damage type when there is one
const boldDice = (t) => t.replace(/\b\d*d\d+(?: ?[+−-] ?\d+)?(?: (?:acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder)\b)?/gi, "<strong>$&</strong>");
function sheet() {
  chFix();
  spFix();
  const d = S.d,
    c = CL[S.c],
    kit = eqOpts()[S.eq],
    PB = pb(),
    U = uses(),
    who = `${spName().replace(/ · \w+/, "")} ${c[0]}`,
    list = known().filter((x) => info(x[0])).sort((x, y) => rank(x) - rank(y) || x[0].localeCompare(y[0])),
    ca = cast(),
    a0 = (ca && ca.a) || (list[0] && list[0][1]) || "INT",
    dc = (a) => 8 + PB + md(a),
    hit = (a) => sg(PB + md(a)),
    head = (n) => `<header class="ph"><h2 style="font-size:${Math.min(27, 960 / ((d.nm || "Your hero").length + who.length + 3))}px">${esc(d.nm) || "Your hero"} · ${who}</h2><span>Page ${n}/<u class="tot"></u></span></header>`,
    more = S.lv >= 11 ? 3 : S.lv >= 5 ? 2 : 1,
    dice = (z) => (z[1] || z[0] == "Eldritch Blast" || !z[5] || ["Guidance", "Resistance", "Shillelagh"].includes(z[0]) ? z[5] : z[5].replace(/^\d+/, (n) => n * more)),
    pots = S.lv;
  const cap1 = (n) => (/^[a-z]/.test(n) ? cap(n) : n);
  // one line per spell: name, then the numbers you need
  const line = (x) => {
    const [n, a, , free] = x,
      z = info(n),
      tn = tune(x, a0),
      plus = tn.add ? sg(tn.add) : "",
      bits = [
        z[9] == "Attack roll" ? hit(a || a0) : / save/.test(z[9]) ? `DC ${dc(a || a0)} ${z[9].replace(" save", "")}` : "",
        z[0] == "Eldritch Blast" && more > 1 ? `${more} × 1d10${plus} force` : `${z[6] == "heal" && z[5] ? "heal " + dice(z) + sg(md(a || a0) + tn.heal) : dice(z) + plus} ${z[4] == "varies" ? "" : z[4]}`.trim(),
        tn.range,
      ].filter(Boolean);
    return `<li><span><b>${n}</b>${z[7] ? " ★" : ""}${z[8] == "Bonus" ? " <i>(bonus action)</i>" : z[8] == "Reaction" ? " <i>(reaction)</i>" : ""}${/^free/.test(free) ? ` <i>(free${dots(+(/free (\d)/.exec(free) || [0, 1])[1])})</i>` : free ? ` <i>(${free})</i>` : ""}</span><em>${boldDice(bits.join(" · "))}</em></li>`;
  };
  const slots = [...slotStr()].map((n, i) => (+n ? `${["1st", "2nd", "3rd", "4th", "5th", "6th"][i]}${dots(+n)}` : "")).filter(Boolean).join(" &nbsp; ");
  const names = (g) => `<p class="fe">${g.map((x) => { const z = info(x[0]); return "<span class=\"nb\">" + x[0] + (z[7] ? " ★" : "") + (/^free/.test(x[3]) ? dots(+(/free (\d)/.exec(x[3]) || [0, 1])[1]) : "") + "</span>"; }).join(", ")}</p>`;
  const spellBox = (short) =>
    list.length
      ? `<section class="cbx sp1"><h3>${ca ? `Spellcasting (${AN2[a0][0]})` : "Magic"}</h3><p class="two2"><span>Save DC <b>${dc(a0)}</b></span><span>Spell attack <b>${hit(a0)}</b></span></p>${slots ? `<p>${cls() == "Warlock" ? "Pact slots (short rest)" : "Slots"}: ${slots}</p>` : ""}${[0, 1, 2, 3, 4, 5, 6].map((L) => [L, list.filter((x) => info(x[0])[1] == L)]).filter((g) => g[1].length).map(([L, g]) => `<h4>${L ? ord(L) : "Cantrips"}</h4>${short ? names(g) : `<ul class="ln">${g.map(line).join("")}</ul>`}`).join("")}</section>`
      : "";
  const groups = abilities(),
    brief = groups.map(([h, r]) => `<p class="fe"><b>${h}.</b> ${r.map((x) => x[0] + dots(U[x[0]] || 0)).join(", ")}</p>`).join(""),
    // classes with their own list of picks get a page for them
    picks = (cls() == "Druid" && S.lv >= 2) || ["inv", "meta", "man"].some((id) => O(id).length),
    longer = groups.flatMap(([, r]) => r).map(([n, t]) => `<p class="fe"><b>${n}${dots(U[n] || 0)}.</b> ${boldDice(t)}</p>`).join("");
  const picture = S.img ? `<img src="${S.img}" alt="Portrait of ${esc(d.nm) || "your hero"}">` : S.blank ? "<i>Draw your hero</i>" : ch(look(S.s, c[5]), "30 -10 240 262");
  const p1 = `<div class="in1"><header class="top"><div><p class="kick1">Origin · 2024 rules · Page 1/<u class="tot"></u></p><h1>${who}</h1><p class="sub1">Level ${S.lv} · ${BG[S.b][0]} background${sub() ? " · " + sub() : ""}</p><p class="nm1">Hero name: <b>${esc(d.nm) || "________________"}</b> &nbsp; Player: <b>${esc(d.pl) || "____________"}</b></p></div><div class="pic">${picture}</div></header>
<div class="six1">${AB.map((a) => `<div class="cbx"><h3>${a}</h3><strong>${sg(md(a))}</strong><span>score ${fin(a)}</span></div>`).join("")}</div>
<div class="cols"><div><div class="tri">${[[acOf(kit), "Armor Class"], [sg(initiative()), "Initiative"], [speed(), "Speed (ft)"]].map((b) => `<div class="cbx"><strong>${b[0]}</strong><span>${b[1]}</span></div>`).join("")}</div>
<section class="cbx"><h3>Hit points</h3><p>Max <b>${maxHP()}</b> &nbsp; Temporary: ______</p><div class="cur">Current</div><p>Hit dice (d${c[4].slice(1, 3).trim()})${dots(S.lv) || ""}${S.lv > 8 ? "" : ""}</p></section>
<section class="cbx"><h3>Death saves</h3><p>Successes <span class="dot">○○○</span><br>Failures &nbsp;<span class="dot">○○○</span></p></section>
<section class="cbx"><p>Proficiency bonus <b>${sg(PB)}</b><br>Passive Perception <b>${10 + skillMod("Perception")}</b><br>Heroic Inspiration <span class="dot">☐</span><br>Potions of Healing <span class="dot">○○○</span></p></section>
<section class="cbx"><h3>Weapons</h3>${attacks(kit).map((w) => `<p class="wp"><b>${w.n}</b> ${sg(w.hit)} · <strong>${w.dmg} ${w.type}</strong>${w.rng ? ` (${w.rng})` : ""}${w.mas ? ` · <i>${w.mas}</i>` : ""}</p>`).join("") || "<p>________________</p>"}${attacksPer() > 1 ? `<p class="key">${attacksPer()} attacks per Attack action</p>` : ""}</section></div>
<section class="cbx mid"><h3>Saving throws</h3><ul class="ln">${AB.map((a) => `<li><span><u>${saveProfs().includes(a) ? "●" : "○"}</u> ${a}</span><b>${sg(saveMod(a))}</b></li>`).join("")}</ul><h3>Skills</h3><ul class="ln">${SKL.map(([n]) => `<li><span><u>${experts().has(n) ? "◆" : allSkills().includes(n) ? "●" : "○"}</u> ${n}</span><b>${sg(skillMod(n))}</b></li>`).join("")}</ul><p class="key">○ Untrained: ability modifier only.<br>● Proficient: you're trained, so ${sg(PB)} is added.${experts().size ? `<br>◆ Expertise: ${sg(PB * 2)} is added.` : ""}<br>Bonuses are already in the numbers.</p></section>
<div class="rt">${spellBox()}<section class="cbx ft1"><h3>Class &amp; species features</h3><div class="fbody">${longer}</div></section></div></div></div>`;
  $("v").innerHTML =
    `<div class="spw shw"><div class="col noprint">${steps()}<div class="p acts"><div class="idh"><div class="face">${picture}</div><div><h2>${esc(d.nm) || "Unnamed hero"}</h2><p>Level ${S.lv} ${who}<br>${BG[S.b][0]}${sub() ? " · " + sub() : ""}<br>Played by ${esc(d.pl)}</p></div></div>
<button class="cta" id="prt">Print or save as PDF</button><p class="note">Prints the full sheet, with every spell and feature explained.</p>
<div class="k gap">Portrait</div><div class="chips"><button class="chip ${!S.img && !S.blank ? "on" : ""}" data-pic="art">Origin art</button><button class="chip ${S.img ? "on" : ""}" id="upl">Upload an image</button><button class="chip ${!S.img && S.blank ? "on" : ""}" data-pic="blank">Leave blank to draw</button><input type="file" id="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></div><p class="note" id="pmsg" role="status">${S.img ? "Using your image. It stays on your device." : ""}</p>
${unmet().length ? `<p class="note">Check with your DM: ${unmet().join("; ")}.</p>` : ""}<div class="row end">${S.rand ? `<button class="nav" id="again">${DIE} Another hero</button>` : ""}<button class="nav" id="tav">◀ Back to the tavern</button></div></div></div>
<div class="dash noprint" id="dash"></div><div class="pages" id="pages" aria-hidden="true"></div></div>`;
  dash(list, a0, groups, U);
  // ---- lay out the pages ----
  const box1 = $("pages");
  box1.innerHTML = "";
  // Kept out of sight at their printed size, so what fits here fits on paper:
  // undo the app's zoom
  box1.style.zoom = matchMedia("(min-width: 901px) and (min-height: 500px)").matches ? 1 / (+getComputedStyle(document.documentElement).getPropertyValue("--z") || 1) : 1;
  const page = (html) => {
    const e = document.createElement("article");
    e.className = "page";
    e.innerHTML = html;
    const w = document.createElement("div");
    w.className = "pw";
    w.append(e);
    box1.append(w);
    return e;
  };
  const first = page(p1),
    fits = (e) => e.scrollHeight <= e.clientHeight + 1;
  // page 1: full feature text if it fits, otherwise names only (details follow)
  const rt = first.querySelector(".rt"),
    ft = first.querySelector(".fbody"),
    cols = first.querySelector(".cols"),
    [left, mid] = cols.children;
  // each column shrinks its own text a little until it fits
  const squeeze = (e, min) => {
    for (let k = 1; k >= min; k -= 0.02) {
      e.style.setProperty("--k", k.toFixed(2));
      if (fits(e)) return true;
    }
    return false;
  };
  squeeze(left, 0.66);
  squeeze(mid, 0.8);
  if (picks || !squeeze(rt, 0.94)) {
    ft.dataset.short = 1;
    ft.innerHTML = brief + '<p class="key">Details on the next pages.</p>';
    // a very long spell list: levelled spells become names only (the spell
    // pages have the details), and as a last resort the features move over too
    if (!squeeze(rt, 0.86)) {
      const sp = first.querySelector(".sp1");
      if (sp) sp.outerHTML = spellBox(true);
      if (!squeeze(rt, 0.76)) {
        first.querySelector(".ft1").remove();
        squeeze(rt, 0.7);
      }
    }
  }
  const flow = [];
  const para = ([n, t]) => `<p class="fe"><b>${n}${dots(U[n] || 0)}.</b> ${boldDice(t)}</p>`;
  // no need to repeat what page 1 already has in full
  const mine = (h) => picks && !/^(Weapon mastery|Feats)$| traits$/.test(h),
    put = (g, fresh) => g.forEach(([h, r], i) => flow.push([h, r.map(para), fresh && !i]));
  if (ft.dataset.short) put(groups.filter((g) => !mine(g[0])));
  const bio = [tale() ? `<p class="fe">${esc(tale())}</p>` : "", `<div class="bio">${PERS.filter(([k]) => d[k]).map(([k, t]) => `<p class="fe"><b>${t}.</b> ${esc(d[k])}</p>`).join("")}${[["Alignment", d.al], ["Pronouns", d.pr]].filter((x) => x[1]).map(([t, v]) => `<p class="fe"><b>${t}.</b> ${v}</p>`).join("")}</div>`].filter((t) => t.includes("<p"));
  if (bio.length) flow.push(["Who you are", bio]);
  flow.push(
    ["Equipment", [[gearList() || "________________", ""], [tools().join(", "), "Tools"], [languages().join(", "), "Languages"]].filter((x) => x[0]).map(([v, t]) => `<p class="fe">${t && `<b>${t}.</b> `}${v}.</p>`).concat(`<p class="fe"><b>Gold.</b> ${gold()} + ______</p>`)],
    ["Bag", ['<div class="bag"></div>']],
  );
  put(groups.filter((g) => mine(g[0])), true);
  if (formN()) {
    const mine = forms().map(beast),
      f = (b) => `<div class="form"><p class="two2"><b>${b[0]} ${moves(b)}</b><span>CR ${crText(b[1])} · ${b[2]}</span></p><div class="fst">${[["STR", sg(b[4])], ["DEX", sg(b[5])], ["CON", sg(b[6])], ["AC", formAC(b)]].map(([t, v]) => `<i>${t}<b>${v}</b></i>`).join("")}</div><p><b>Speed.</b> ${b[7]}${b[8] ? `. <b>Senses.</b> ${b[8]}` : ""}</p>${b[9].split(/ (?=<b>)/).map((t) => `<p>${boldDice(t)}</p>`).join("")}</div>`,
      key = [[flies, FLY, "Flies"], [swims, SWIM, "Swims"]].filter(([t]) => mine.some(t)).map(([, i, t]) => ` &nbsp; ${i} ${t}`).join("");
    flow.push(["Known forms", [`<p class="fe">You keep your own HP, INT, WIS and CHA in every form, and gain <b>${S.lv * (moon() ? 3 : 1)}</b> temporary HP.${key}</p>`, ...mine.flatMap((b, i) => (i % 2 ? [] : [`<div class="forms">${f(b) + (mine[i + 1] ? f(mine[i + 1]) : "")}</div>`]))]]);
  }
  const block = (x, i) => {
    const n = x[0],
      z = info(n),
      tn = tune(x, a0),
      t = tn.text
        .trim()
        .replace("<b>Using a Higher-Level Spell Slot.</b>", '<b class="up">With a bigger slot:</b>')
        .split("\n")
        .map((p) => (/^<b>/.test(p) && !/class="up"/.test(p) ? "• " + p : p))
        .map((p) => `<p class="${p[0] == "•" ? "opt" : / \| /.test(p) ? "opt tb" : ""}">${boldDice(p.replace(" | ", ": "))}</p>`)
        .join(""),
      time = { Action: "action", Bonus: "bonus action", Reaction: "reaction" }[z[8]] || z[8] + " to cast",
      m = [z[1] ? "level " + z[1] : "cantrip", time + (z[13] ? " (or ritual)" : ""), tn.range.toLowerCase(), (z[7] ? "concentration, " : "") + (z[10] == "Instant" ? "instant" : "lasts " + z[10].toLowerCase())].join(" · ");
    // a heading and a line start each new spell level
    return `${!i || info(list[i - 1][0])[1] != z[1] ? `<h4 class="lvh">${z[1] ? ord(z[1]) + " spells" : "Cantrips"}</h4>` : ""}<div class="spd"><p>${sym(z[6])} <b>${n}</b>${z[7] ? " ★" : ""} <i>(${m})</i></p>${t}</div>`;
  };
  if (list.length) {
    const has = (t) => list.some((x) => info(x[0])[6] == t),
      key = `<p class="glos">${Object.keys(SYM).filter(has).map((t) => `<span>${sym(t)} ${SYM[t][0]}</span>`).join("")}${list.some((x) => info(x[0])[7]) ? "<span>★ Concentration</span>" : ""}</p>`;
    flow.push(["Spell symbols", [key], true], [`Spell details (DC ${dc(a0)} · attack ${hit(a0)})`, list.map(block)]);
  }
  if (cls() == "Wizard") {
    const rest = [...(S.sel.book || []), ...(S.sel.sav || [])].filter((n) => lv(n) && !(S.sel.prep || []).includes(n));
    if (rest.length) flow.push(["Also in your spellbook", [`<p class="fe">${rest.map((n) => `${n} <i>(${ord(lv(n)).toLowerCase()}${spell(n)[13] ? ", ritual" : ""})</i>`).join(", ")}.</p>`]]);
  }
  let no = 1,
    cur = null,
    body = null;
  const next = () => {
    cur = page(head(++no) + '<div class="flow"></div>');
    body = cur.querySelector(".flow");
  };
  next();
  for (const [h, blocks, fresh] of flow) {
    if (fresh && body.children.length) next();
    let sec = null;
    const open = (t) => {
      sec = document.createElement("section");
      sec.className = "cbx";
      sec.innerHTML = `<h3>${t}</h3>`;
      body.append(sec);
    };
    open(h);
    for (const b of blocks) {
      const w = document.createElement("div");
      w.innerHTML = b;
      sec.append(w);
      if (fits(body)) continue;
      w.remove();
      const empty = sec.children.length == 1;
      if (empty) sec.remove();
      next();
      open(empty ? h : h + " (continued)");
      sec.append(w);
    }
  }
  box1.querySelectorAll(".tot").forEach((e) => (e.textContent = box1.children.length));
  // ---- actions ----
  $("prt").onclick = () => print();
  $("upl").onclick = () => $("file").click();
  $("file").onchange = (e) => e.target.files[0] && portrait(e.target.files[0]);
  document.querySelectorAll("[data-pic]").forEach((b) => (b.onclick = () => ((S.img = null), (S.blank = b.dataset.pic == "blank"), sheet())));
  $("tav").onclick = () => confirm("Go back to the tavern? This hero isn't saved, so print it first if you want to keep it.") && location.reload();
  if (S.rand) $("again").onclick = randomHero;
}
// ---- the one-page summary: point at anything to see what it means, click to
// roll it, tick off what you use. Ticks and hit points last until you leave.
let TIPS = [];
const tip = (html) => `data-tip="${TIPS.push(html) - 1}"`;
const d20 = (what, mod) => {
  const r = rnd(20) + 1;
  tell(`${what}: ${r} ${mod < 0 ? "−" : "+"} ${Math.abs(mod)} = ${r + mod}${r == 20 ? " · Natural 20!" : r == 1 ? " · Natural 1" : ""}`);
};
// "2d6+3" -> a total, with twice the dice on a critical hit
const rollDice = (t, crit) => {
  const [, n, s, m] = /(\d*)d(\d+)([+-]\d+)?/.exec(t);
  return Math.max(0, Array.from({ length: (+n || 1) * (crit ? 2 : 1) }, () => rnd(+s) + 1).reduce((a, b) => a + b, 0) + +(m || 0));
};
// something that runs out: bubbles to tick, or a counter when there are many
function track(k, n) {
  if (!n) return "";
  const used = Math.min(S.tk[k] || 0, n);
  return n > 8
    ? `<span class="trk"><button data-tk="${esc(k)}" data-to="${Math.min(n, used + 1)}" aria-label="Use one ${esc(k)}">−</button>${n - used}/${n}<button data-tk="${esc(k)}" data-to="${Math.max(0, used - 1)}" aria-label="Get one ${esc(k)} back">+</button></span>`
    : `<span class="trk">${Array.from({ length: n }, (_, i) => `<button class="bub ${i < used ? "used" : ""}" data-tk="${esc(k)}" data-to="${i < used ? i : i + 1}" aria-label="${esc(k)} ${i + 1} of ${n}" aria-pressed="${i < used}"></button>`).join("")}</span>`;
}
function dash(list, a0, groups, U) {
  TIPS = [];
  const PB = pb(),
    max = maxHP(),
    hp = Math.min(S.hp == null ? max : S.hp, max),
    kit = eqOpts()[S.eq],
    known = allSkills(),
    ex = experts(),
    // where a number comes from: ability, training, and anything left over
    sum = (a, total, train, word) => {
      const rest = total - md(a) - train;
      return `<em>${AN2[a][0]} ${sg(md(a))}${train ? ` · ${word} ${sg(train)}` : ""}${rest ? ` · features ${sg(rest)}` : ""}</em>`;
    },
    roll = (what, mod, html) => `data-roll="${esc(what)}" data-mod="${mod}" ${tip(`<b>${what} ${sg(mod)}</b>${html}<small>Click to roll</small>`)}`,
    stat = (t, v, html, r) => `<${r == null ? 'div tabindex="0"' : "button"} class="dbx" ${r == null ? tip(`<b>${t}</b>${html}`) : roll(t, r, html)}><strong>${v}</strong><span>${t}</span></${r == null ? "div" : "button"}>`,
    line = (n, v, mark, r) => `<li><button ${r}><u>${mark}</u><span>${n}</span><b>${v}</b></button></li>`,
    slots = [...slotStr()].map((n, i) => (+n ? `<span class="slot">${["1st", "2nd", "3rd", "4th", "5th", "6th"][i]}${track(`Level ${i + 1} slot`, +n)}</span>` : "")).join(""),
    spellRow = (x) => {
      const [n, a, , free] = x,
        z = info(n),
        m = a || a0,
        tn = tune(x, a0),
        how = z[9] == "Attack roll" ? `${sg(PB + md(m))} to hit` : / save/.test(z[9]) ? `DC ${8 + PB + md(m)} ${z[9].replace(" save", "")}` : tn.range;
      return `<li><button data-sp="${esc(n)}" ${tip(`<b>${n}${z[7] ? " ★" : ""}</b><em>${z[1] ? "Level " + z[1] : "Cantrip"} · ${z[8]} · ${tn.range} · ${z[10]}</em>${z[11] || ""}<small>Click to read the full spell</small>`)}><span>${n}${z[7] ? " ★" : ""}</span><em>${how}</em></button>${/^free/.test(free) ? track("Free " + n, +(/free (\d)/.exec(free) || [0, 1])[1]) : ""}</li>`;
    };
  $("dash").innerHTML = `<div class="dab">${AB.map((a) => `<button class="dbx" ${roll(AN2[a][0], md(a), `<em>Score ${fin(a)}</em>${AN2[a][1]}`)}><h3>${a}</h3><strong>${sg(md(a))}</strong><span>score ${fin(a)}</span></button>`).join("")}</div>
<div class="dvi">${stat("Armor Class", acOf(kit), GL["Armor class"])}${stat("Initiative", sg(initiative()), GL.Initiative, initiative())}${stat("Speed", speed() + " ft", GL.Speed)}${stat("Proficiency", sg(PB), "Added to every roll you're trained in. It's already in the numbers here.")}${stat("Passive Perception", 10 + skillMod("Perception"), "What you notice without looking for it. Your DM uses this one.")}
<div class="dbx dhp" ${tip(`<b>Hit points</b>${GL["Hit points"]}`)}><button id="hm" aria-label="Lose a hit point">−</button><div><strong><input id="hp" inputmode="numeric" aria-label="Current hit points" value="${hp}"><i>/ ${max}</i></strong><span>Hit points</span></div><button id="hu" aria-label="Regain a hit point">+</button></div></div>
<div class="dco"><section class="cbx"><h3>Saving throws</h3><ul class="dl two3">${AB.map((a) => { const on = saveProfs().includes(a); return line(a, sg(saveMod(a)), on ? "●" : "○", roll(`${AN2[a][0]} save`, saveMod(a), sum(a, saveMod(a), on ? PB : 0, "trained"))); }).join("")}</ul><h3>Skills</h3><ul class="dl">${SKL.map(([n, a, t]) => { const e = ex.has(n), k = known.includes(n); return line(n, sg(skillMod(n)), e ? "◆" : k ? "●" : "○", roll(n, skillMod(n), sum(a, skillMod(n), k ? PB * (e ? 2 : 1) : 0, e ? "expertise" : "trained") + t)); }).join("")}</ul><p class="key">● trained${ex.size ? " &nbsp; ◆ expertise" : ""}</p></section>
<div class="dmd"><section class="cbx"><h3>Weapons</h3><ul class="dl">${attacks(kit).map((w) => `<li><button data-hit="${w.hit}" data-dmg="${w.dmg} ${w.type}" data-roll="${w.n}" ${tip(`<b>${w.n}</b><em>${sg(w.hit)} to hit · ${w.dmg} ${w.type}${w.rng ? " · " + w.rng : ""}</em>${w.mas ? `${w.mas}: ${MAST[w.mas]}.` : ""}<small>Click to roll the attack and damage</small>`)}><span>${w.n}</span><em>${sg(w.hit)} · ${w.dmg}</em></button></li>`).join("") || "<li>No weapons yet</li>"}</ul>${attacksPer() > 1 ? `<p class="key">${attacksPer()} attacks per Attack action</p>` : ""}</section>
<section class="cbx trs"><h3>Keep track</h3><p><span>Hit dice (${CL[S.c][4].split(" ")[0]})</span>${track("Hit dice", S.lv)}</p><p ${tip("<b>Death saves</b>At 0 HP, roll a d20 each turn. 10 or more is a success. Three successes and you're stable, three failures and you die.")}><span>Death successes</span>${track("Death successes", 3)}</p><p><span>Death failures</span>${track("Death failures", 3)}</p><p><span>Heroic Inspiration</span>${track("Heroic Inspiration", 1)}</p><button class="lrb" id="rest">Long rest</button></section>
<section class="cbx"><h3>Gear</h3><p class="dge">${gearList() || "Gold only"}. ${gold()} GP.</p></section></div>
${list.length ? `<section class="cbx dsp"><h3>${cast() ? "Spells" : "Magic"}</h3><p class="key">Save DC <b>${8 + PB + md(a0)}</b> · attack <b>${sg(PB + md(a0))}</b></p>${slots ? `<p class="slots">${slots}</p>` : ""}${[0, 1, 2, 3, 4, 5, 6].map((L) => [L, list.filter((x) => info(x[0])[1] == L)]).filter((g) => g[1].length).map(([L, g]) => `<h4>${L ? ord(L) : "Cantrips"}</h4><ul class="dl">${g.map(spellRow).join("")}</ul>`).join("")}</section>` : ""}
<section class="cbx dfe"><h3>Features</h3>${groups.map(([h, r]) => `<h4>${h}</h4><ul class="dl">${r.map(([n, t]) => `<li><button class="nor" ${tip(`<b>${n}</b>${boldDice(t)}`)}><span>${n}</span></button>${track(n, U[n] || 0)}</li>`).join("")}</ul>`).join("")}${formN() ? `<h4>Wild Shape forms</h4><ul class="dl">${forms().map(beast).map((b) => `<li><button class="nor" ${tip(`<b>${b[0]}</b><em>CR ${crText(b[1])} · AC ${formAC(b)} · ${b[7]}</em>${b[9]}`)}><span>${b[0]} ${moves(b)}</span></button></li>`).join("")}</ul>` : ""}</section></div>`;
  const redo = () => {
      const top = [...document.querySelectorAll(".dsp, .dfe")].map((e) => e.scrollTop),
        f = document.activeElement,
        i = [...$("dash").querySelectorAll("button, input")].indexOf(f);
      dash(list, a0, groups, U);
      document.querySelectorAll(".dsp, .dfe").forEach((e, j) => (e.scrollTop = top[j]));
      if (i >= 0) $("dash").querySelectorAll("button, input")[i].focus({ preventScroll: true });
    },
    setHP = (n) => {
      if (!isNaN(n)) S.hp = Math.max(0, Math.min(max, n));
      redo();
    };
  const on = (q, f) => $("dash").querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset)));
  on("[data-roll]", ({ roll: n, mod, hit, dmg }) => {
    if (mod) return d20(n, +mod);
    const r = rnd(20) + 1;
    tell(`${n}: ${r + +hit} to hit, ${rollDice(dmg, r == 20)} ${dmg.split(" ")[1]} damage${r == 20 ? " · Critical hit!" : r == 1 ? " · Natural 1, a miss" : ""}`);
  });
  on("[data-tk]", ({ tk, to: n }) => ((S.tk[tk] = +n), redo()));
  on("[data-sp]", ({ sp: n }) => {
    const x = list.find((y) => y[0] == n),
      z = info(n),
      tn = tune(x, a0);
    $("m2t").textContent = n;
    $("m2b").innerHTML = `<p class="note">${z[1] ? "Level " + z[1] : "Cantrip"} · ${z[8]} · ${tn.range} · ${z[7] ? "concentration, " : ""}${z[10]}</p><div class="full">${tn.text.trim().split("\n").map((p) => `<p>${boldDice(p.replace(" | ", ": "))}</p>`).join("")}</div>`;
    $("m2").classList.add("on");
  });
  $("hm").onclick = () => setHP(hp - 1);
  $("hu").onclick = () => setHP(hp + 1);
  $("hp").onchange = (e) => setHP(parseInt(e.target.value));
  $("rest").onclick = () => {
    S.tk = {};
    S.hp = null;
    redo();
    tell("Long rest: hit points, spell slots and uses are all back.");
  };
}
// Shrink the chosen picture in the browser; it never leaves the device
function portrait(file) {
  const url = URL.createObjectURL(file),
    im = new Image();
  im.onload = () => {
    const k = Math.min(1, 900 / Math.max(im.width, im.height)),
      cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(im.width * k));
    cv.height = Math.max(1, Math.round(im.height * k));
    const g = cv.getContext("2d");
    g.fillStyle = "#f8eedb";
    g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(im, 0, 0, cv.width, cv.height);
    S.img = cv.toDataURL("image/jpeg", 0.88);
    URL.revokeObjectURL(url);
    sheet();
  };
  im.onerror = () => {
    URL.revokeObjectURL(url);
    $("pmsg").textContent = "That file couldn't be opened as an image. Try a PNG or JPG.";
  };
  im.src = url;
}
// fonts change where lines break
if (document.fonts)
  Promise.all(['400 14px "EB Garamond"', '700 14px "EB Garamond"', 'italic 400 14px "EB Garamond"', '700 14px Cinzel', '600 14px Cinzel'].map((f) => document.fonts.load(f))).then(() => typeof S != "undefined" && S.t == ST.length && $("pages") && sheet(), () => {});
