// choices.js: works out every choice the 2024 rules give this character, what
// has been picked, and the numbers that follow from it.
// S.o = { choice id: [picked names] }. Ids for repeatable things carry their
// source: "bg" background feat, "hu" human feat, "lo" invocation feat, "a4" the
// level 4 feat, and so on.
const cls = () => CL[S.c][0],
  lin = () => (SP[S.s].L[S.l[S.s] || 0] || {}).n,
  O = (id) => S.o[id] || [],
  sub = () => O("sub")[0],
  subRow = () => (SUB[cls()] || []).find((x) => x[0] == sub()),
  cast = () => (S.lv >= 3 && THIRDS[sub()]) || CAST[cls()],
  // the level a class picks its subclass at
  subAt = (c = cls()) => old3() ? 0 : (ED == 2014 && { Cleric: 1, Sorcerer: 1, Warlock: 1, Druid: 2, Wizard: 2 }[c]) || 3,
  bgFeat = () => BG[S.b][4].replace(/ \(.*/, ""),
  spell = (n) => SPL.find((x) => x[0] == n) || (old3() ? twin35(n) : undefined),
  SKN = SKL.map((x) => x[0]),
  ALLTOOLS = [...new Set([...ARTISAN, ...MUSIC, ...GAMES, ...KITS])],
  prof2 = () => 2 + Math.floor((tot() - 1) / 4);
// how this hero casts, if they do (2014: a level 1 Ranger doesn't yet)
let casts = () => (ED == 2014 && !slotStr() ? undefined : cast());
// Origin feats this character has: [source id, feat]
let originFeats = () => [
  ...(ED != 2024 ? [] : [["bg", bgFeat()]]),
  ...(O("hf")[0] ? [["hu", O("hf")[0]]] : []),
  ...(O("lf")[0] ? [["lo", O("lf")[0]]] : []),
];
let genFeats = () => ASIL().filter((l) => l <= S.lv && O("a" + l)[0]).map((l) => ["a" + l, O("a" + l)[0]]);
let hasFeat = (n) => [...originFeats(), ...genFeats()].some((x) => x[1] == n) || O("fs").includes(n);
// Skills from anything other than the class and species skill picks
let extraSkills = (skip) =>
  ["bgs", "hus", "los", "lore", "bms", "fws", "know", "nat", ...ASIL().flatMap((l) => [`a${l}s`, `a${l}k`])]
    .filter((id) => id != skip)
    .flatMap(O)
    .concat(S.lv >= 3 && sub() == "Warrior of Mercy" ? ["Insight", "Medicine"] : [])
    .concat(ED == 2014 && O("inv").includes("Beguiling Influence") ? ["Deception", "Persuasion"] : [])
    .filter((n) => SKN.includes(n));
const allSkills = (skip) => [...new Set([...skFix(), ...extraSkills(skip)])];
let armorTraining = () => {
  if (ED == 2014) return train14();
  const c = cls(),
    heavy = ["Fighter", "Paladin"].includes(c) || O("order")[0] == "Protector",
    medium = heavy || ["Barbarian", "Cleric", "Ranger"].includes(c) || O("porder")[0] == "Warden" || sub() == "College of Valor";
  return { heavy, medium, light: medium || ["Bard", "Druid", "Rogue", "Warlock"].includes(c), shield: medium || c == "Druid" };
};
const canWield = (n) => {
  const t = WPN[n][4],
    c = cls();
  if (c == "Barbarian") return !t.includes("r");
  if (c == "Rogue") return t[0] == "s" || t.includes("l") || WPN[n][2] == "F";
  return true;
};
function choices() {
  const c = cls(),
    lv = S.lv,
    x = SP[S.s],
    b = BG[S.b],
    ab = (CAST[c] || {}).a || ["INT", "WIS", "CHA"].sort((p, q) => S.ab.s[q] - S.ab.s[p])[0],
    kit = myKit()[3],
    out = [],
    add = (g, id, t, n, opts, rec, why) => {
      opts = opts.map((o) => (Array.isArray(o) ? o : [o, ""]));
      n = Math.min(n, opts.length);
      if (n > 0) out.push({ g, id, t, n, opts, rec: rec || [], why: why || "" });
    },
    ability = (g, id, t, rec, why, list = ["INT", "WIS", "CHA"]) =>
      add(g, id, t, 1, list.map((a) => [a, AN2[a][0]]), [rec, ab], why),
    // choices inside an origin feat
    origin = (g, k, feat) => {
      if (feat == "Magic Initiate") {
        if (k != "bg") add(g, k + "l", "Magic Initiate: spell list", 1, [["Cleric", "Healing and blessings."], ["Druid", "Nature magic."], ["Wizard", "Arcane tricks."]], [{ WIS: "Cleric", INT: "Wizard", CHA: "Wizard" }[ab]], "You pick the spells under Spells below.");
        ability(g, k + "a", "Magic Initiate: spellcasting ability", ab, "The ability you use for this feat's spells.");
      }
      if (feat == "Crafter") add(g, k + "c", "Crafter: artisan's tools", 3, CRAFTS, ["Smith's Tools", "Carpenter's Tools", "Tinker's Tools"]);
      if (feat == "Musician") add(g, k + "m", "Musician: instruments", 3, MUSIC, ["Lute", "Flute", "Drum"]);
      if (feat == "Skilled") {
        const known = allSkills(k + "s");
        add(g, k + "s", "Skilled: skills or tools", 3, [...SKL.filter((s) => !known.includes(s[0])).map((s) => [s[0], s[2]]), ...ALLTOOLS.map((t) => [t, "Tool"])], ["Perception", "Insight", "Persuasion", "Stealth", "Investigation"]);
      }
    };
  // ---- species ----
  if (/ or /.test(x.z)) add("Species", "size", "Size", 1, [["Medium", "About 4 to 7 feet tall."], ["Small", "About 2 to 4 feet tall."]], ["Medium"]);
  if (["Elf", "Gnome", "Tiefling"].includes(x.n)) ability("Species", "kin", `${x.lh}: spellcasting ability`, ab, `The ability you use for your ${lin()} spells.`);
  if (x.n == "Human") {
    add("Species", "hf", "Versatile: origin feat", 1, ORIGIN.filter((f) => f[0] != bgFeat() || ["Skilled", "Magic Initiate"].includes(f[0])), CAST[c] ? ["Lucky", "Tough", "Alert"] : ["Tough", "Alert", "Lucky"], "Humans get a second origin feat on top of their background's.");
    if (O("hf")[0]) origin("Species", "hu", O("hf")[0]);
  }
  add("Species", "lang", "Languages", 2, LANGS, [], "You know Common plus two more.");
  // ---- background ----
  const tool = { "One Artisan’s Tools": ARTISAN, "One Musical Instrument": MUSIC, "One Gaming Set": GAMES }[b[6]];
  if (tool) add("Background", "tool", `${b[0]}: ${b[6].slice(4).toLowerCase()}`, 1, tool, [tool == ARTISAN ? "Smith's Tools" : tool[0]], "You're proficient with it, and it comes with your gear.");
  origin("Background", "bg", bgFeat());
  // ---- class ----
  if (c == "Bard") add("Class", "inst", "Musical instruments", 3, MUSIC, ["Lute", "Flute", "Drum"]);
  if (c == "Monk") add("Class", "mtool", "Artisan's tools or instrument", 1, [...ARTISAN, ...MUSIC], ["Flute"]);
  if (c == "Cleric") add("Class", "order", "Divine Order", 1, [["Protector", "Martial weapons and heavy armor."], ["Thaumaturge", "One more cantrip, and add your WIS modifier (at least +1) to Arcana and Religion checks."]], ["Thaumaturge"]);
  if (c == "Druid") add("Class", "porder", "Primal Order", 1, [["Magician", "One more cantrip, and add your WIS modifier (at least +1) to Arcana and Nature checks."], ["Warden", "Martial weapons and medium armor."]], ["Magician"]);
  if (c == "Rogue") add("Class", "rlang", "Extra language", 1, [...LANGS, ...RARE].filter((l) => !O("lang").includes(l)));
  const stN = c == "Fighter" ? 1 + (sub() == "Champion" && lv >= 7) : ["Paladin", "Ranger"].includes(c) && lv >= 2 ? 1 : 0;
  add("Class", "fs", "Fighting Style", stN, [...STYLES, ...(c == "Paladin" ? [["Blessed Warrior", "Two Cleric cantrips, cast with Charisma."]] : []), ...(c == "Ranger" ? [["Druidic Warrior", "Two Druid cantrips, cast with Wisdom."]] : [])], c == "Ranger" || (kit || []).includes("Longbow") ? ["Archery", "Defense"] : ["Defense", "Great Weapon Fighting"]);
  const wm = { Barbarian: { 1: 2, 4: 3, 10: 4 }, Fighter: { 1: 3, 4: 4, 10: 5 }, Paladin: { 1: 2 }, Ranger: { 1: 2 }, Rogue: { 1: 2 } }[c];
  const mastery = Object.keys(WPN).filter(canWield).map((w) => [w, `${WPN[w][3]}: ${MAST[WPN[w][3]]}.`]);
  if (wm) add("Class", "wm", "Weapon Mastery", upTo(wm), mastery, [...(kit || []), ...(S.bq ? [] : BGEAR[b[0]][1]), "Greatsword", "Longsword", "Handaxe", "Shortsword", "Dagger"], "The special move you can use with these weapons. You can change them after a long rest.");
  if (lv >= 3) {
    add("Class", "sub", "Subclass", 1, SUB[c].map((s) => [s[0], s[1][3]]), { Barbarian: ["Path of the Berserker"], Bard: ["College of Lore"], Cleric: ["Life Domain"], Druid: ["Circle of the Moon"], Fighter: ["Champion"], Monk: ["Warrior of the Open Hand"], Paladin: ["Oath of Devotion"], Ranger: ["Hunter"], Rogue: ["Thief"], Sorcerer: ["Draconic Sorcery"], Warlock: ["Fiend Patron"], Wizard: ["Evoker"] }[c], "Your specialty. It shapes the rest of your class.");
    const s = sub(),
      free = (id) => SKL.filter((k) => !allSkills(id).includes(k[0])).map((k) => [k[0], k[2]]);
    if (s == "College of Lore") add("Class", "lore", "College of Lore: skills", 3, free("lore"), ["Arcana", "History", "Insight", "Stealth"]);
    if (s == "Battle Master") {
      add("Class", "man", "Maneuvers", upTo({ 3: 3, 7: 5, 10: 7 }), MANEUVERS, ["Precision Attack", "Trip Attack", "Riposte", "Menacing Attack", "Parry", "Rally", "Pushing Attack"]);
      add("Class", "bms", "Student of War: skill", 1, free("bms").filter((k) => CSK.Fighter[1].includes(k[0])), ["Perception", "Insight"]);
      add("Class", "bmt", "Student of War: artisan's tools", 1, ARTISAN, ["Smith's Tools"]);
    }
    if (s == "Circle of the Land") add("Class", "land", "Circle of the Land: land", 1, [["Arid", "Blur, Burning Hands and Fire Bolt, then bigger fire."], ["Polar", "Fog Cloud, Hold Person and Ray of Frost, then ice storms."], ["Temperate", "Misty Step, Shocking Grasp and Sleep, then lightning."], ["Tropical", "Acid Splash, Ray of Sickness and Web, then swarms."]], ["Arid"], "You can change it after a long rest.");
    if (s == "Hunter") {
      add("Class", "prey", "Hunter's Prey", 1, [["Colossus Slayer", "Once per turn, +1d8 damage to a creature that's already hurt."], ["Horde Breaker", "Once per turn, attack a second creature next to the first."]], ["Colossus Slayer"]);
      if (lv >= 7) add("Class", "dtac", "Defensive Tactics", 1, [["Escape the Horde", "Opportunity attacks against you have Disadvantage."], ["Multiattack Defense", "After a creature hits you, its other attacks this turn have Disadvantage."]], ["Multiattack Defense"]);
    }
    if (s == "Fey Wanderer") add("Class", "fws", "Otherworldly Glamour: skill", 1, free("fws").filter((k) => ["Deception", "Performance", "Persuasion"].includes(k[0])), ["Persuasion"]);
    if (s == "Draconic Sorcery" && lv >= 6) add("Class", "aff", "Elemental Affinity", 1, ["Acid", "Cold", "Fire", "Lightning", "Poison"], ["Fire"]);
  }
  if (c == "Cleric" && lv >= 7) add("Class", "bstr", "Blessed Strikes", 1, [["Divine Strike", "Once per turn, a weapon hit deals 1d8 extra necrotic or radiant damage."], ["Potent Spellcasting", "Add your WIS modifier to Cleric cantrip damage."]], ["Potent Spellcasting"]);
  if (c == "Druid" && lv >= 7) add("Class", "fury", "Elemental Fury", 1, [["Potent Spellcasting", "Add your WIS modifier to Druid cantrip damage."], ["Primal Strike", "Once per turn, a weapon or beast hit deals 1d8 extra elemental damage."]], [sub() == "Circle of the Moon" ? "Primal Strike" : "Potent Spellcasting"]);
  if (c == "Sorcerer" && lv >= 2) add("Class", "meta", "Metamagic", upTo({ 2: 2, 10: 4 }), META, ["Quickened Spell", "Empowered Spell", "Twinned Spell", "Subtle Spell"]);
  if (c == "Warlock") {
    const pick = O("inv");
    add("Class", "inv", "Eldritch Invocations", upTo({ 1: 1, 2: 3, 5: 5, 7: 6, 9: 7, 12: 8 }), INVO.filter((i) => i[2] <= lv && (!i[3] || pick.includes(i[3]))), ["Pact of the Tome", "Agonizing Blast", "Repelling Blast", "Devil's Sight", "Eldritch Mind", "Fiendish Vigor", "Mask of Many Faces", "Armor of Shadows"], "Some need a certain level or a Pact first, and appear once you qualify.");
    if (pick.includes("Lessons of the First Ones")) {
      add("Class", "lf", "Lessons of the First Ones: origin feat", 1, ORIGIN.filter((f) => f[0] != bgFeat() && f[0] != O("hf")[0]), ["Tough", "Alert"]);
      if (O("lf")[0]) origin("Class", "lo", O("lf")[0]);
    }
  }
  // Expertise needs skills you're already proficient in
  const exN = { Bard: { 2: 2, 9: 4 }, Rogue: { 1: 2, 6: 4 }, Ranger: { 2: 1, 9: 3 }, Wizard: { 2: 1 } }[c];
  if (exN)
    add("Class", "exp", c == "Wizard" ? "Scholar: Expertise" : "Expertise", upTo(exN), allSkills().filter((n) => c != "Wizard" || ["Arcana", "History", "Investigation", "Medicine", "Nature", "Religion"].includes(n)).map((n) => [n, SKL.find((s) => s[0] == n)[2]]), { Bard: ["Persuasion", "Performance", "Deception", "Perception"], Rogue: ["Stealth", "Sleight of Hand", "Perception", "Acrobatics"], Ranger: ["Perception", "Stealth", "Survival"], Wizard: ["Arcana", "Investigation"] }[c], "Your proficiency bonus counts double in these skills.");
  if (c == "Ranger" && lv >= 2) add("Class", "rlang2", "Deft Explorer: languages", 2, [...LANGS, ...RARE].filter((l) => !O("lang").includes(l)));
  // Feats at the Ability Score Improvement levels
  const tr = armorTraining(),
    taken = genFeats();
  for (const l of ASIL()) {
    if (l > lv) break;
    const id = "a" + l;
    add("Class", id, `Level ${l} feat`, 1, GEN.filter((f) => !(f[0] != GEN[0][0] && f[0] != "Elemental Adept" && taken.some((t) => t[0] != id && t[1] == f[0])) && !(f[3] == "spellcasting" && !casts()) && !(f[3] == "heavy armor" && !tr.heavy) && !(f[3] == "medium armor" && !tr.medium) && !(f[3] == "light armor" && !tr.light) && !(f[3] == "shield" && !tr.shield)).map((f) => [f[0], f[2] + (f[1] ? ` +1 ${f[1].replace(/ /g, " or ").replace(/^(.*) or (.*) or/, "$1, $2 or")}.` : "") + (/13/.test(f[3] || "") ? ` Needs ${f[3]}.` : "")]), [GEN[0][0]], "Raise your ability scores, or take a feat that also adds +1.");
    const f = O(id)[0],
      row = GEN.find((g) => g[0] == f);
    if (!row) continue;
    const base = (a) => scoreBefore(a, l),
      [p1, p2] = CL[S.c][3];
    if (f == GEN[0][0]) {
      const o = [...AB.filter((a) => base(a) <= 18).map((a) => [`+2 ${a}`, `${AN2[a][0]} ${base(a)} → ${base(a) + 2}`])];
      AB.forEach((a, i) => AB.slice(i + 1).forEach((q) => base(a) < 20 && base(q) < 20 && o.push([`+1 ${a} +1 ${q}`, `${a} ${base(a) + 1}, ${q} ${base(q) + 1}`])));
      const pair = (a, q) => (AB.indexOf(a) < AB.indexOf(q) ? `+1 ${a} +1 ${q}` : `+1 ${q} +1 ${a}`);
      add("Class", id + "a", `Level ${l}: ability scores`, 1, o, [base(p1) <= 18 ? `+2 ${p1}` : base(p1) == 19 ? pair(p1, p2) : `+2 ${p2}`, `+2 ${p2}`, "+2 CON"]);
    } else {
      const list = row[1].split(" ").filter((a) => base(a) < 20);
      add("Class", id + "a", `${f}: +1 to an ability`, 1, list.map((a) => [`+1 ${a}`, `${AN2[a][0]} ${base(a)} → ${base(a) + 1}`]), [`+1 ${p1}`, `+1 ${p2}`]);
    }
    const others = SKL.filter((k) => !allSkills(id + "s").includes(k[0])).map((k) => [k[0], k[2]]);
    if (f == "Skill Expert") {
      add("Class", id + "s", "Skill Expert: new skill", 1, others, ["Perception", "Insight", "Stealth"]);
      add("Class", id + "e", "Skill Expert: Expertise", 1, allSkills().filter((n) => !O("exp").includes(n)), ["Perception", "Stealth", "Athletics"]);
    }
    if (f == "Keen Mind") add("Class", id + "k", "Keen Mind: skill", 1, ["Arcana", "History", "Investigation", "Nature", "Religion"], ["Arcana"], "If you already have it, you gain Expertise in it.");
    if (f == "Observant") add("Class", id + "k", "Observant: skill", 1, ["Insight", "Investigation", "Perception"], ["Perception"], "If you already have it, you gain Expertise in it.");
    if (f == "Elemental Adept") add("Class", id + "t", "Elemental Adept: damage type", 1, ["Acid", "Cold", "Fire", "Lightning", "Thunder"], ["Fire"]);
    if (f == "Weapon Master") add("Class", id + "w", "Weapon Master: weapon", 1, mastery.filter((w) => !O("wm").includes(w[0])), kit || []);
  }
  return out;
}
// Drop picks that no longer apply (class changed, prerequisite gone…)
function chFix() {
  for (let i = 0; i < 12; i++) {
    const was = JSON.stringify(S.o),
      now = {};
    for (const c of choices()) now[c.id] = [...new Set(O(c.id))].filter((n) => c.opts.some((o) => o[0] == n)).slice(0, c.n);
    S.o = now;
    if (JSON.stringify(now) == was) break;
  }
  return choices();
}
// Fill whatever is still open with the recommended picks (or random ones)
function recChoices(rand) {
  for (let i = 0; i < (old3() ? 60 : multi() ? 14 : 8); i++) {
    const open = chFix().filter((c) => O(c.id).length < c.n);
    if (!open.length) return;
    for (const c of open) {
      // ability scores, feats and casting abilities stay sensible even for a random hero
      const all = c.opts.map((o) => o[0]),
        pool = /lang/.test(c.id) || (rand && !/^a\d|^kin$/.test(bare(c.id)) && !c.t.endsWith("spellcasting ability")) ? shuffle(all) : [...c.rec, ...all];
      S.o[c.id] = [...new Set([...O(c.id), ...pool.filter((n) => all.includes(n))])].slice(0, c.n);
      if (old3() && /^a/.test(c.id)) break; // each feat can depend on the one before
    }
  }
}
// ---- numbers ----
let added = (a, below = 99) =>
  ASIL()
    .filter((l) => l <= S.lv && l < below)
    .reduce((t, l) => t + [...(O(`a${l}a`)[0] || "").matchAll(/\+(\d) (\w{3})/g)].reduce((n, m) => n + (m[2] == a ? +m[1] : 0), 0), 0);
const scoreBefore = (a, l) => S.ab.s[a] + bon()(a) + added(a, l);
let fin = (a) => Math.min(20, S.ab.s[a] + bon()(a) + added(a));
const md = (a) => Math.floor((fin(a) - 10) / 2),
  sg = (n) => (n >= 0 ? "+" : "") + n,
  pb = prof2;
// Expertise: chosen, plus Keen Mind / Observant in a skill already known
let experts = () => {
  const e = new Set([...O("exp"), ...O("know")]);
  for (const l of ASIL()) {
    O(`a${l}e`).forEach((n) => e.add(n));
    O(`a${l}k`).forEach((n) => allSkills(`a${l}k`).includes(n) && e.add(n));
  }
  return e;
};
function skillMod(n) {
  const a = SKL.find((s) => s[0] == n)[1],
    know = allSkills().includes(n);
  let v = md(a) + (know ? pb() * (experts().has(n) ? 2 : 1) : ED == 2014 ? dabble14(a) : cls() == "Bard" && S.lv >= 2 ? Math.floor(pb() / 2) : 0);
  if ((O("order")[0] == "Thaumaturge" && ["Arcana", "Religion"].includes(n)) || (O("porder")[0] == "Magician" && ["Arcana", "Nature"].includes(n))) v += Math.max(1, md("WIS"));
  if (sub() == "Fey Wanderer" && a == "CHA") v += Math.max(1, md("WIS"));
  return v;
}
let saveProfs = () => [
  ...CX[cls()][0],
  ...genFeats().filter((f) => f[1] == "Resilient").map((f) => (O(f[0] + "a")[0] || "").slice(3)),
  ...(sub() == "Gloom Stalker" && S.lv >= 7 ? ["WIS"] : []),
];
let saveMod = (a) => md(a) + (saveProfs().includes(a) ? pb() : 0) + (cls() == "Paladin" && S.lv >= 6 ? Math.max(1, md("CHA")) : 0);
const hitDie = () => +CL[S.c][4].slice(1, 3);
// [die, how many]
let hitDice = () => [[hitDie(), S.lv]];
function maxHP() {
  const die = hitDie(),
    lv = S.lv,
    per = (ED == 2014 ? lin() == "Hill Dwarf" : SP[S.s].n == "Dwarf") + 2 * hasFeat("Tough") + /^Draconic/.test(sub());
  // full die at level 1, then the average (half + 1); never less than 1 a level
  return Math.max(1, die + md("CON")) + (lv - 1) * Math.max(1, die / 2 + 1 + md("CON")) + per * lv;
}
function speed() {
  const x = SP[S.s],
    l = x.L[S.l[S.s] || 0],
    o = myKit(),
    worn = Array.isArray(o[2]) && o[2][0] != 10,
    heavy = worn && !o[2][1],
    // chain mail, splint and plate slow you down if you're not strong enough
    drag = heavy && !(ED == 2014 && x.n == "Dwarf") && fin("STR") < ({ 16: 13, 17: 15, 18: 15 }[o[2][0]] || 0);
  return ((l && l.sp) || x.sp) + (cls() == "Barbarian" && S.lv >= 5 && !heavy) * 10 + (cls() == "Monk" && !worn && !(o[2] || [])[2] ? upTo({ 2: 10, 6: 15, 10: 20 }) : 0) + (ED == 2024 && cls() == "Ranger" && S.lv >= 6 && !heavy) * 10 + (hasFeat("Speedy") || hasFeat("Mobile")) * 10 - drag * 10;
}
let initiative = () => md("DEX") + (old3() ? hasFeat("Improved Initiative") * 4 : ED == 2014 ? hasFeat("Alert") * 5 + dabble14("DEX") : hasFeat("Alert") * pb()) + (sub() == "Gloom Stalker" ? Math.max(0, md("WIS")) : 0);
function acOf(o) {
  const c = cls(),
    ar = o[2],
    dex = md("DEX"),
    worn = Array.isArray(ar) && ar[0] != 10;
  let ac = 10 + dex;
  if (c == "Barbarian") ac = 10 + dex + md("CON");
  if (c == "Monk") ac = 10 + dex + md("WIS");
  if (sub() == "Draconic Bloodline") ac = 13 + dex;
  if (sub() == "Draconic Sorcery" || sub() == "College of Dance") ac = 10 + dex + md("CHA");
  // a shield works without armor too, but not with a Monk's or dancer's style
  const sh = (Array.isArray(ar) && ar[2]) || 0;
  if (!worn) return sh && (c == "Monk" || sub() == "College of Dance") ? Math.max(ac, 10 + dex + sh) : ac + sh;
  const cap = ar[1] == 2 && hasFeat("Medium Armor Master") ? 3 : ar[1],
    suit = ar[0] + (cap ? Math.min(dex, cap) : 0) + O("fs").includes("Defense") + ar[2];
  // unarmored defense beats light armor for some subclasses
  return c == "Bard" || c == "Sorcerer" ? Math.max(suit, ac) : suit;
}
// What a weapon mastery does, with this character's numbers in it
const effect = (mas, mod, type) =>
  ({
    Cleave: "On a hit: attack a second creature within 5 ft of the first. Once a turn; add no ability modifier to that damage.",
    Graze: `On a miss: it still takes ${Math.max(0, mod)} ${type}.`,
    Nick: "Your extra attack with a second Light weapon is part of this action, not a bonus action.",
    Push: "On a hit: push it up to 10 ft away, if it's Large or smaller.",
    Sap: "On a hit: it has Disadvantage on its next attack before your next turn.",
    Slow: "On a hit: its speed drops 10 ft until your next turn.",
    Topple: `On a hit: CON save, DC ${8 + mod + pb()}, or it falls Prone.`,
    Vex: "On a hit: Advantage on your next attack against it, before the end of your next turn.",
  })[mas];
// Weapon attacks from the class kit and the background kit
function attacks(o = myKit()) {
  const c = cls(),
    names = [...new Set([...o[3], ...(S.bq ? [] : BGEAR[BG[S.b][0]][1])])],
    known = [...O("wm"), ...ASIL().flatMap((l) => O(`a${l}w`))],
    new5 = ED == 2024,
    mDie = upTo({ 1: 6, 5: 8, 11: 10 }) - (new5 ? 0 : 2);
  const list = names.map((n) => {
    const [dmg, type, st, mas, tag] = WPN[n],
      ranged = tag.includes("r"),
      monk = c == "Monk" && !ranged && (new5 ? tag[0] == "s" || tag.includes("l") : (tag[0] == "s" && !tag.includes("2")) || n == "Shortsword"),
      pact = O("inv").includes("Pact of the Blade") && !ranged,
      best = (...a) => Math.max(...a.map(md)),
      mod = pact ? best("CHA", "STR") : st == "D" ? md("DEX") : st == "F" || monk ? best("STR", "DEX") : md("STR"),
      hit = mod + (wields(n) ? pb() : 0) + (ranged && O("fs").includes("Archery") ? 2 : 0),
      plus = mod + (O("fs").includes("Dueling") && !ranged && !tag.includes("2") ? 2 : 0) + (O("fs").includes("Thrown Weapon Fighting") && tag.includes("t") ? 2 : 0) + (new5 && hasFeat("Great Weapon Master") && tag.includes("h") ? pb() : 0),
      die = monk && +dmg.slice(2) < mDie ? "1d" + mDie : dmg;
    return { n, hit, dmg: die + (plus ? sg(plus) : ""), type, rng: RNG[n] || "", mas: new5 && known.includes(n) ? mas : "", fx: new5 && known.includes(n) ? effect(mas, mod, type) : "" };
  });
  if (c == "Monk") list.unshift({ n: "Unarmed Strike", hit: Math.max(md("STR"), md("DEX")) + pb(), dmg: `1d${mDie}${sg(Math.max(md("STR"), md("DEX")))}`, type: "bludgeoning", rng: "", mas: "" });
  return list;
}
let attacksPer = () => (cls() == "Fighter" && S.lv >= 11 ? 3 : (["Barbarian", "Fighter", "Monk", "Paladin", "Ranger"].includes(cls()) && S.lv >= 5) || (sub() == "College of Valor" && S.lv >= 6) || O("inv").includes("Thirsting Blade") ? 2 : 1);
let tools = () => old3() ? [] : ED == 2014 ? tools14() : [
  ...new Set(
    [
      ...(/^One /.test(BG[S.b][6]) ? O("tool") : [BG[S.b][6].replace(/’/g, "'")]),
      ...["bgc", "huc", "loc", "bgm", "hum", "lom", "inst", "mtool", "bmt"].flatMap(O),
      ...["bgs", "hus", "los"].flatMap(O).filter((n) => !SKN.includes(n)),
      ...(cls() == "Rogue" ? ["Thieves' Tools"] : []),
      ...(cls() == "Druid" || sub() == "Warrior of Mercy" ? ["Herbalism Kit"] : []),
      ...(sub() == "Assassin" ? ["Disguise Kit", "Poisoner's Kit"] : []),
      ...(hasFeat("Chef") ? ["Cook's Utensils"] : []),
      ...(hasFeat("Poisoner") ? ["Poisoner's Kit"] : []),
    ].filter(Boolean),
  ),
];
let languages = () => ED == 2014 ? langs14() : ["Common", ...O("lang"), ...O("rlang"), ...O("rlang2"), ...(cls() == "Druid" ? ["Druidic"] : []), ...(cls() == "Rogue" ? ["Thieves' Cant"] : [])];
// What you notice without looking: 10 + Perception
const passive = (m = skillMod("Perception")) => 10 + m + 5 * (ED == 2014 && hasFeat("Observant"));
// Feats whose ability requirement isn't met: a gentle warning, not a block
let unmet = () =>
  (old3() ? [] : genFeats())
    .map(([id, n]) => [id, GEN.find((g) => g[0] == n)])
    .filter(([id, g]) => /13/.test(g[3] || "") && !AB.some((a) => g[3].includes(a) && scoreBefore(a, +id.slice(1)) >= 13))
    .map(([, g]) => `${g[0]} needs ${g[3]}`);
