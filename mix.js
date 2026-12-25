// mix.js: Mimi's Custom 5/5.5e. The 2024 rules, with the parts of 2014 that play better put
// back in. Loaded after srd2014.js and ed2014.js, whose tables it borrows from.
// One line per class on the class page: which rules it follows, and why.
const MIXED = {
  Barbarian: "Follows 2024: more ways to use Rage, weapon mastery, and a Berserker who isn't punished with exhaustion.",
  Bard: "Follows 2024, but Magical Secrets is the 2014 one: two spells from any class, instead of three whole extra spell lists.",
  Cleric: "Follows 2024, with the 2014 Spirit Guardians (it no longer hurts everyone you run past) and the Knowledge, Nature and Tempest domains brought back.",
  Druid: "Follows 2024, but Wild Shape is the 2014 one: you take on the beast's own AC and hit points. Your subclass still starts at level 3, so early Moon Druids don't outshine everyone.",
  Fighter: "Follows 2024: weapon mastery, more Second Winds, and an Action Surge that can't double a caster's biggest spell.",
  Monk: "Follows 2024: bigger dice, free Dash and Disengage, and Deflect Attacks against melee too. The 2014 Monk falls behind.",
  Paladin: "Follows 2024, but Divine Smite costs no action, like in 2014. It keeps the 2024 limit of one a turn, so it can't end a fight in one round.",
  Ranger: "Follows 2024: free castings of Hunter's Mark, Expertise and weapon mastery. The 2014 features depend on where you happen to be.",
  Rogue: "Follows 2024: weapon mastery, Steady Aim and Cunning Strike give a Rogue more to do than Sneak Attack.",
  Sorcerer: "Follows 2024: far more spells known, Innate Sorcery, and a Twinned Spell that can't double the strongest buffs.",
  Warlock: "Follows 2024: invocations from level 1, any pact you like, and Magical Cunning for days with few short rests.",
  Wizard: "Follows 2024, with the Conjuration, Enchantment, Necromancy and Transmutation schools of 2014 brought back.",
};
// 2014 subclasses that 2024 left out, starting at level 3 like the others. What their class
// already gives at level 7 or 8 in 2024 is left out
const revive = (rows, name = (n) => n) =>
  rows.map(([n, t, s]) => {
    const early = [t[1], t[2]].filter(Boolean).join(" ");
    const spells = s && n.endsWith("Domain") ? { 3: [...s[1], ...s[3]], 5: s[5], 7: s[7], 9: s[9] } : s;
    return [name(n), { 3: early, 6: t[6], ...(t[10] && { 10: t[10] }) }, spells];
  });
const SCHOOLS = { "School of Conjuration": "Conjurer", "School of Enchantment": "Enchanter", "School of Necromancy": "Necromancer", "School of Transmutation": "Transmuter" };
function useMix() {
  MIX = true;
  // --- species ---
  const from14 = (n) => SP14.find((x) => x.n == n);
  SP.push({ ...from14("Half-Elf"), ab: undefined, ch: 0 }, { ...from14("Half-Orc"), ab: undefined });
  SP.sort((a, b) => (a.n < b.n ? -1 : 1));
  S.l = { [SP.findIndex((x) => x.n == "Dragonborn")]: 7 };
  NM["Half-Elf"] = NM.Elf;
  NM["Half-Orc"] = NM.Orc;
  for (const [, o] of QZ)
    for (const a of o) {
      if (a.s?.[0] == "Goliath") Object.assign(a, { h: "A towering Goliath, a fierce Orc or a half-orc.", s: ["Goliath", "Orc", "Half-Orc"] });
      if (a.s?.[0] == "Elf") Object.assign(a, { h: "An elf or half-elf, touched by old magic.", s: ["Elf", "Half-Elf"] });
    }
  for (const n of ["Skill Versatility", "Menacing", "Heavy Armor", "Acolyte of Nature", "Blessings of Knowledge"]) SKIP.add(n);
  // --- subclasses ---
  SUB.Cleric.push(...revive(SUB14.Cleric.filter((s) => /Knowledge|Nature|Tempest/.test(s[0]))));
  SUB.Wizard.push(
    ...revive(SUB14.Wizard.filter((s) => SCHOOLS[s[0]]), (n) => SCHOOLS[n]).map(([n, t, s]) => {
      const school = Object.keys(SCHOOLS).find((k) => SCHOOLS[k] == n).slice(10);
      t[3] = `${school} Savant: free ${school.toLowerCase()} spells in your book. ` + t[3].replace(SAVANT14(school) + " ", "");
      return [n, t, s];
    }),
  );
  Object.assign(SAVANT, { Conjurer: "con", Enchanter: "enc", Necromancer: "nec", Transmuter: "trs" });
  // --- Druid: the beast's own body ---
  BEAST.splice(0, BEAST.length, ...BEAST14);
  for (const k in BSK) delete BSK[k];
  Object.assign(BSK, BSK14);
  Object.assign(BRIEF, BRIEF14);
  for (const l of [FIGHTERS, FORMREC]) l.splice(0, l.length, ...l.filter(beast));
  const wild = F.Druid.find((t) => t[2] == "Wild Shape");
  wild[3] = "Bonus action: become a Beast you know for hours equal to half your level, with its AC and hit points. When those run out you turn back, and any damage left over is yours. Two uses (three at level 6), and one comes back on a short rest.";
  const m = SUB.Druid.find((s) => s[0] == "Circle of the Moon")[1];
  m[3] = "Circle Forms: stronger beasts, up to a third of your level, each with its own AC and hit points.";
  // --- Bard: two secrets instead of every list ---
  F.Bard.find((t) => t[2] == "Magical Secrets")[3] = "Two extra spells from any class.";
  // --- Paladin: smites cost no action, once a turn ---
  F.Paladin.find((t) => t[2] == "Paladin's Smite")[3] = "Divine Smite is always prepared, costs no action, and works once per turn. It's free once per long rest.";
  spell("Divine Smite")[8] = "On a hit";
  STXT["Divine Smite"] = "When you hit with a melee weapon or an unarmed strike, once per turn and without using an action, the target takes" + STXT["Divine Smite"].slice("The target takes".length);
  BRIEF_TXT["Divine Smite"] = "Once per turn when you hit in melee, no action needed. | 2d8 extra Radiant damage, plus 1d8 against a Fiend or Undead. | ^ +1d8 damage per level above 1.";
  // --- spells ---
  STXT["Spirit Guardians"] = STXT14["Spirit Guardians"];
  BRIEF_TXT["Spirit Guardians"] = "A 15-ft aura. Creatures you don't exempt move at half Speed, and save when they first enter it on a turn or start their turn there. | Fail: 3d8 Radiant damage (Necrotic if you're evil). Save: half. | ^ +1d8 damage per level above 3.";
  // two that only a 2014 domain gives
  for (const n of ["Grasping Vine", "Destructive Wave"]) {
    const s = [...SPL14.find((x) => x[0] == n)];
    s[2] = "";
    SPL.push(s);
    STXT[n] = STXT14[n];
  }
  Object.assign(GF, GF14);
  const say = sayNow;
  sayNow = () => ({
    ...say(),
    "Wild Shape": `Bonus action: become one of your known forms for ${Math.floor(S.lv / 2)} hour${S.lv < 4 ? "" : "s"}, with its AC and hit points. ${times(uses()["Wild Shape"])}. Regain one on a short rest.`,
  });
  const use = uses;
  uses = () => ({ ...use(), "Wrath of the Storm": least1("WIS"), "Benign Transposition": 1, Shapechanger: 1 });
  const from = srcs;
  srcs = () => {
    const out = from();
    if (cls() == "Bard" && S.lv >= 10) {
      // the 2014 rule replaces the 2024 one, so the rest stay Bard spells
      const own = out.find((x) => x.k == "cls"),
        f = own.f;
      own.f = (x) => x[2].includes("B") && f(x);
      const has = new Set([...always().map((x) => x.n), ...(S.sel.cls || []), ...(S.sel.disc || [])]);
      out.push({ k: "ms", t: "Magical Secrets", w: "any", c: 0, s: 2, lab: "Spells", a: "CHA", note: "Two spells from any class.", f: (x) => x[1] && x[2] && x[1] <= maxSlot() && !has.has(x[0]) });
    }
    if (sub() == "Nature Domain") out.push({ k: "nd", t: "Acolyte of Nature", w: "D", c: 1, s: 0, lab: "", a: "WIS", note: "One Druid cantrip.", f: (x) => !x[1] && x[2].includes("D") });
    return out;
  };
  REC.any = REC14.any;
  const ask0 = choices;
  choices = () => {
    const out = ask0(),
      free = (id, list) => SKL.filter((k) => list.includes(k[0]) && !allSkills(id).includes(k[0])).map((k) => [k[0], k[2]]),
      add = (id, t, n, opts, rec, why = "") => opts.length && out.push({ g: "Class", id, t, n: Math.min(n, opts.length), opts, rec, why });
    if (sub() == "Knowledge Domain") {
      add("know", "Blessings of Knowledge: skills", 2, free("know", ["Arcana", "History", "Nature", "Religion"]), ["Arcana", "History"], "Your proficiency bonus counts double in these.");
      add("klang", "Blessings of Knowledge: languages", 2, [...LANGS, ...RARE].filter((l) => !O("lang").includes(l)).map((l) => [l, ""]), []);
    }
    if (sub() == "Nature Domain") add("nat", "Acolyte of Nature: skill", 1, free("nat", ["Animal Handling", "Nature", "Survival"]), ["Survival"]);
    return out;
  };
  const talk = languages;
  languages = () => [...talk(), ...O("klang")];
  const src = skSrc;
  skSrc = () => [...src(), ...(SP[S.s].n == "Half-Elf" ? [{ k: "he", t: "Half-Elf · Skill Versatility", n: 2, from: [], rec: ["Perception", "Insight", "Persuasion"] }] : [])];
  const trained = armorTraining,
    use1 = wields;
  armorTraining = () => ({ ...trained(), ...(/Nature|Tempest/.test(sub()) && { heavy: true }) });
  wields = (n) => use1(n) || sub() == "Tempest Domain";
  rd();
}
