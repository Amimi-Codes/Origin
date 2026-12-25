// ed30.js: D&D 3.0 (2000). Loaded after ed35.js, and only holds what's different: 3.5 was
// a revision of these rules. Open Game Content, used under the license in OGL.txt.
const GIVEN30 = {
    Bard: { 1: ["S", "L", "D", "B"] }, Rogue: { 1: ["L"] }, Ranger: { 1: ["S", "M", "L", "D", "B", "Track", "Ambidexterity", "Two-Weapon Fighting"] },
    Monk: { 1: ["Improved Unarmed Strike"], 2: ["Deflect Arrows"], 6: ["Improved Trip"] },
  },
  ARMS30 = {
    Bard: [], Druid: ["Club", "Dagger", "Dart", "Halfspear", "Longspear", "Quarterstaff", "Scimitar", "Sickle", "Shortspear", "Sling"], Monk: ARMS35.Monk.filter((n) => n != "Sai"),
    Rogue: ["Hand Crossbow", "Light Crossbow", "Heavy Crossbow", "Dagger", "Dart", "Light Mace", "Heavy Mace", "Sap", "Shortbow", "Composite Shortbow", "Shortsword", "Club", "Morningstar", "Quarterstaff", "Rapier"],
  },
  // a Bard knows just one of these
  BARM30 = ["Longsword", "Rapier", "Shortsword", "Longbow", "Composite Longbow", "Shortbow", "Composite Shortbow", "Sap", "Whip"],
  // Perform ranks a song needs
  SONG30 = { Countersong: 3, Fascinate: 3, "Inspire Courage": 3, "Inspire Competence": 6, Suggestion: 9, "Inspire Greatness": 12 },
  FAM30 = { Bat: "a scout that finds its way in total darkness", Cat: "+2 on Move Silently", Hawk: "a scout with very sharp eyes", Owl: "+2 on Move Silently", Rat: "+2 on Fortitude saves", Raven: "a companion that can talk", Snake: "a guard with a poisonous bite", Toad: "+2 Constitution", Weasel: "+2 on Reflex saves" };
// ---- features: the 3.5 list, with some taken out, moved or added ----
const drop30 = (c, ...names) => F35[c].filter((f) => !names.includes(f[2])),
  F30 = {
    Barbarian: [...drop30("Barbarian", "Trap Sense", "Improved Uncanny Dodge", "Damage Reduction", "Greater Rage"), [5, "🛡", "Can't Be Flanked", "Two foes on either side of you get no bonus, unless one is a Rogue four levels higher than you."], [10, "🚫", "Trap Sense", ""], [11, "💪", "Damage Reduction", "Take 1 less damage from every weapon or natural attack."]],
    Bard: drop30("Bard", "Song of Freedom"),
    Druid: [
      ...drop30("Druid", "Animal Companion", "Nature Sense", "Wild Empathy", "Spontaneous Summoning", "Wild Shape", "Plant Shape"),
      [1, "🐾", "Animal Companion", "A wild animal you've befriended, which travels with you."], [1, "🌿", "Nature Sense", "You always recognize plants and animals, and know whether water is safe to drink."],
      [5, "🐻", "Wild Shape", "Turn into a Small or Medium animal. Large ones come at level 8, Tiny ones at 11 and dire ones at 12."],
    ],
    Monk: [...drop30("Monk", "Bonus Feats", "Ki Strike", "Greater Flurry", "Evasion"), [1, "💫", "Stunning Attack", "Stun a foe with your bare hands."], [1, "💨", "Evasion", "When a Reflex save would halve the damage, you take none."], [2, "🥋", "Bonus Feats", "Deflect Arrows at level 2 and Improved Trip at 6."], [7, "🏃", "Leap of the Clouds", "However short you are, there's no limit to how far you can jump."], [10, "✨", "Ki Strike", ""]],
    Paladin: [
      ...drop30("Paladin", "Aura of Good", "Smite Evil", "Divine Grace", "Lay on Hands", "Aura of Courage", "Divine Health", "Turn Undead", "Remove Disease"),
      [1, "🕊", "Divine Grace", "Add CHA to every saving throw."], [1, "🙌", "Lay on Hands", "Heal by touch, from a pool that refills every day."], [1, "🌿", "Divine Health", "No disease can touch you."], [2, "⚔", "Smite Evil", "Once a day, hit an evil creature with extra accuracy and force."],
      [2, "🦁", "Aura of Courage", "You can't be frightened, and friends within 10 ft get +4 against fear."], [3, "💚", "Remove Disease", "Cure a disease by touch, a few times a week."], [3, "☀", "Turn Undead", "Drive undead away like a Cleric two levels lower."],
    ],
    Ranger: [[1, "🎯", "Favored Enemy", "Bonuses to fight, track and read a kind of creature you've studied. More kinds at levels 5 and 10."], [1, "🐾", "Track", "Follow tracks with Wilderness Lore."], [1, "⚔", "Two Blades", "Fight with two weapons as if you had Ambidexterity and Two-Weapon Fighting, as long as you wear light armor or none."], [4, "🐺", "Animal Companion", "Animal Friendship lets you keep a loyal animal."], [4, "📖", "Spellcasting", "Prepare a few Ranger spells every day."]],
    Rogue: [...drop30("Rogue", "Trap Sense", "Uncanny Dodge", "Improved Uncanny Dodge"), [3, "👁", "Uncanny Dodge", "You keep your Dexterity bonus to AC even when caught off guard."], [6, "🛡", "Can't Be Flanked", "Two foes on either side of you get no bonus, unless one is a Rogue four levels higher than you."], [11, "🚫", "Trap Sense", ""]],
  };
const sayNow30 = () => ({
  "Trap Sense": "+1 on Reflex saves and AC against traps.",
  "Damage Reduction": "Take 1 less damage from every weapon or natural attack.",
  Fascinate: "Hold one creature within 90 ft spellbound. Your Perform check is what it has to beat on a Will save.",
  "Inspire Courage": "Allies who hear you get +1 on attacks and weapon damage, and +2 on saves against fear and charms, until 5 rounds after you stop.",
  "Wild Shape": `Turn into an animal for ${S.lv} hours. You heal ${S.lv} hit points when you do.`,
  "Flurry of Blows": `On a full attack, strike once more, with every attack at −2. Unarmed: ${is35("Monk") ? flurry35() : ""}.`,
  "Stunning Attack": `Say so before you hit unarmed: DC ${10 + Math.floor(S.lv / 2) + md("WIS")} FORT save or stunned for a round.`,
  "Slow Fall": `Beside a wall, a fall counts as ${upTo({ 4: 20, 6: 30, 8: 50 })} ft shorter.`,
  "Ki Strike": "Your fists hurt creatures that only +1 magic weapons can.",
  "Favored Enemy": O("fav").map((n, i, l) => `+${l.length - i} against ${n.toLowerCase()}`).join(", ") + ": on damage, and on Bluff, Listen, Sense Motive, Spot and Wilderness Lore.",
});
// ---- what a specialist gives up ----
function banned30(s) {
  const big = ["Conjuration", "Evocation", "Transmutation"],
    small = ["Abjuration", "Enchantment", "Illusion"],
    list = /Div|Nec/.test(s)
      ? Object.keys(SCHOOL35)
      : big.includes(s)
        ? [...big, "Abjuration and Enchantment", "Abjuration and Illusion", "Enchantment and Illusion"]
        : [...big, ...small, "Divination and Necromancy"];
  return list.filter((n) => n != s).map((n) => [n, n.split(" and ").map((x) => SCHOOL35[x][1].replace(/ You give up.*/, "")).join(" ")]);
}
// ---- skills ----
const SKL30 = [
    ["Alchemy", "INT", "Mixing acid, alchemist's fire and other brews."], ["Animal Empathy", "CHA", "Calming and befriending animals."], ["Innuendo", "WIS", "Passing secret messages in plain talk."], ["Intuit Direction", "WIS", "Always knowing which way is north."],
    ["Pick Pocket", "DEX", "Lifting a purse, and hiding small things.", 0, 1], ["Read Lips", "INT", "Understanding someone too far away to hear."], ["Scry", "INT", "Seeing more through magic that spies from afar.", 1], ["Wilderness Lore", "WIS", "Finding food, your way, and tracks.", 1],
  ],
  // points a level, and what comes in and goes out of the class skills
  CSK30 = {
    Barbarian: [4, "Intuit Direction, Wilderness Lore", "Survival"], Bard: [4, "Alchemy, Intuit Direction, Pick Pocket, Scry", "Sleight of Hand"], Cleric: [2, "Scry", "Knowledge (history), Knowledge (the planes)"],
    Druid: [4, "Animal Empathy, Intuit Direction, Scry, Wilderness Lore", "Listen, Ride, Spot, Survival"], Fighter: [2, "", "Intimidate"], Monk: [4, "", "Knowledge (religion), Sense Motive, Spot"], Paladin: [2, "", "Knowledge (nobility), Sense Motive"],
    Ranger: [4, "Animal Empathy, Intuit Direction, Wilderness Lore", "Knowledge (dungeoneering), Knowledge (geography), Survival"], Rogue: [8, "Innuendo, Intuit Direction, Pick Pocket, Read Lips", "Knowledge (local), Sleight of Hand"], Sorcerer: [2, "Alchemy, Scry", "Bluff"], Wizard: [2, "Alchemy, Scry", "Decipher Script"],
  },
  // the ones to raise first, where 3.5's list doesn't fit
  TOP30 = {
    Barbarian: ["Listen", "Wilderness Lore", "Climb", "Jump"], Druid: ["Concentration", "Animal Empathy", "Wilderness Lore", "Knowledge (nature)", "Heal"], Fighter: ["Climb", "Jump", "Ride", "Swim"], Monk: ["Tumble", "Listen", "Move Silently", "Hide", "Jump"],
    Paladin: ["Diplomacy", "Ride", "Heal"], Ranger: ["Wilderness Lore", "Spot", "Listen", "Hide", "Move Silently"], Cleric: ["Concentration", "Knowledge (religion)", "Heal"], Sorcerer: ["Concentration", "Spellcraft", "Knowledge (arcana)"],
  };
// ---- feats ----
const NOFEAT30 = ["Augment Summoning", "Combat Expertise", "Diehard", "Eschew Materials", "Greater Spell Focus", "Greater Spell Penetration", "Greater Two-Weapon Fighting", "Greater Weapon Focus", "Greater Weapon Specialization", "Improved Counterspell", "Improved Familiar", "Improved Feint", "Improved Grapple", "Improved Overrun", "Improved Precise Shot", "Improved Shield Bash", "Improved Sunder", "Improved Turning", "Manyshot", "Natural Spell", "Rapid Reload", "Snatch Arrows", "Tower Shield Proficiency", "Two-Weapon Defense", "Widen Spell"],
  FEAT30 = [
    ["Ambidexterity", "F", "Your off hand is as good as your main one.", "DEX 15"], ["Expertise", "F", "Trade up to 5 points of attack bonus for AC.", "INT 13"], ["Sunder", "F", "Smash weapons and shields without opening yourself up.", "STR 13, Power Attack"],
    ["Two-Weapon Fighting", "F", "Fight with a weapon in each hand at a smaller penalty. Ambidexterity takes away the rest."], ["Improved Two-Weapon Fighting", "F", "A second attack with your off hand, at −5.", "BAB 9, Two-Weapon Fighting, Ambidexterity"],
    ["Weapon Finesse", "F+:w", "Use DEX instead of STR to hit with one light weapon.", "BAB 1"], ["Spell Focus", "+:c", "+2 to the save DC of one school of magic.", "spells"], ["Skill Focus", "+:s", "+2 with one skill."], ["Power Attack", "F", "Trade attack bonus for the same amount of damage.", "STR 13"],
    ["Improved Disarm", "F", "Knock weapons away without opening yourself up.", "INT 13, Expertise"], ["Improved Trip", "F", "Trip a foe, then attack it on the ground right away.", "INT 13, Expertise"], ["Improved Bull Rush", "F", "Push foes back without opening yourself up.", "STR 13, Power Attack"],
    ["Whirlwind Attack", "F", "Hit every foe in reach with one full attack.", "DEX 13, INT 13, BAB 4, Expertise, Spring Attack"], ["Track", "", "Follow tracks with Wilderness Lore."],
  ];
// ---- spells: only in 3.0, or quite different there. Same columns as SPL35, then the full text ----
const buff30 = (n, a, on, dom = 0) => [n, on, dom, "Touch", "", "", "support", 0, "Standard", "—", "1 hr/level", `Adds 1d4+1 ${a} for an hour a level.`, "trs", 0, 0, `Touch a creature. It gains 1d4+1 ${a} for one hour per caster level, and everything that comes with the higher score.`],
  SPL30 = [
    buff30("Bull's Strength", "Strength", "B2C2W2", { Strength: 2 }), buff30("Cat's Grace", "Dexterity", "B2W2"), buff30("Endurance", "Constitution", "C2W2"),
    ["Animal Friendship", "D1R1", { Animal: 1 }, "Close", "", "", "utility", 0, "Standard", "WILL save", "Instant", "An animal becomes your friend for good.", "enc", 0, 0, "If you truly mean it no harm, an animal comes to see you as a friend and follows you. You can teach it a few tricks. All the animals you befriend this way can have up to 2 hit dice for each of your caster levels, added together."],
    ["Haste", "B3W3", 0, "Close", "", "", "support", 0, "Standard", "—", "1 round/level", "One creature gets an extra partial action every round and +4 AC.", "trs", 0, 0, "One creature speeds up. Every round it gets an extra partial action, before or after its normal turn. It also gets a +4 haste bonus to AC, which it loses whenever it would lose its Dexterity bonus, and it can jump half again as far. Haste and Slow cancel each other."],
    ["Harm", "C6D7", { Destruction: 6 }, "Touch", "negative", "", "attack", 0, "Standard", "Attack roll", "Instant", "A touch that leaves the target with 1d4 hit points.", "nec", "m", 0, "Make a melee touch attack. The target loses all but 1d4 hit points, with no saving throw. An undead creature is healed instead, as if by Heal."],
    ["Heal", "C6D7", { Healing: 6 }, "Touch", "", "", "heal", 0, "Standard", "—", "Instant", "Cures all damage, diseases and mental conditions.", "con", 0, 0, "The creature you touch is healed completely. All its wounds, diseases, blindness, deafness, poison, confusion and lost ability points are gone. It doesn't bring back lost levels. Used against an undead creature, it works like Harm."],
    ["Fly", "W3", { Travel: 3 }, "Touch", "", "", "support", 0, "Standard", "—", "10 min/level", "Someone flies at a speed of 90 ft.", "trs", 0, 0, "The creature you touch can fly at 90 ft (60 ft in medium or heavy armor), as easily as walking. When the spell ends in midair, it floats down for 1d6 rounds before it falls."],
    ["Call Lightning", "D3", 0, "Long", "electricity", (L) => `${Math.min(10, L)}d10`, "attack", 0, "10 min", "REF save", "10 min/level", "During a storm, call one bolt every 10 minutes.", "evo", 0, 1, "You need to be outside in stormy weather. Once every 10 minutes you can call down a bolt of lightning that strikes straight down for 1d10 damage per caster level, up to 10d10. A Reflex save halves it."],
    ["Shield", "W1", 0, "Self", "", "", "defense", 0, "Standard", "—", "1 min/level", "+7 AC against foes on one side of you, and it stops Magic Missile.", "abj", 0, 0, "An invisible disk hovers in front of you. It gives three-quarters cover, +7 AC and +3 on Reflex saves, against attacks from one side that you choose, and you can move it once a round. It stops Magic Missile completely."],
    ["Shocking Grasp", "W1", 0, "Touch", "electricity", (L) => `1d8+${Math.min(20, L)}`, "attack", 0, "Standard", "Attack roll", "Instant", "Your touch delivers a strong jolt.", "trs", "m", 0, "Make a melee touch attack. It deals 1d8 electricity damage, plus 1 per caster level (up to +20). You get +3 to hit if the target is wearing or holding metal."],
    ["Barkskin", "D2", { Plant: 2 }, "Touch", "", "", "defense", 0, "Standard", "—", "10 min/level", "Tough skin: +3 natural armor, more at higher levels.", "trs", 0, 0, "The creature's skin turns as tough as bark. Its natural armor becomes +3, or +4 from caster level 6 and +5 from caster level 12."],
    ["Invisibility", "B2W2", { Trickery: 2 }, "Touch", "", "", "defense", 0, "Standard", "—", "10 min/level", "Someone vanishes from sight until they attack.", "ill", 0, 0],
    ["Improved Invisibility", "B4W4", 0, "Touch", "", "", "defense", 0, "Standard", "—", "1 min/level", "Stay invisible, even while attacking.", "ill", 0, 0],
    ["Disintegrate", "W6", { Destruction: 7 }, "Medium", "", "", "attack", 0, "Standard", "Attack roll", "Instant", "A thin green ray turns one thing to dust.", "trs", "r", 0, "Make a ranged touch attack. A creature you hit has to make a Fortitude save. If it fails it turns to dust, and if it succeeds it takes 5d6 damage. The ray also destroys an object, or a 10-ft cube of something bigger, such as a wall. It even breaks a Wall of Force."],
    ["Endure Elements", "C1D1P1W1", { Strength: 1, Sun: 1 }, "Touch", "", "", "defense", 0, "Standard", "—", "24 hr", "Ignore 5 points a round from one kind of energy.", "abj", 0, 0, "Pick acid, cold, electricity, fire or sound. Every round, the first 5 points of that damage do nothing to the creature you touched, and it's comfortable in weather of that kind."],
    ["Resist Elements", "C2D2P2R1W2", { Fire: 3 }, "Touch", "", "", "defense", 0, "Standard", "—", "1 min/level", "Ignore 12 points a round from one kind of energy.", "abj", 0, 0, "Pick acid, cold, electricity, fire or sound. Every round, the first 12 points of that damage do nothing to the creature you touched."],
    ["Enlarge", "W1", 0, "Close", "", "", "utility", 0, "Standard", "FORT save", "1 min/level", "A creature or object grows by a tenth for each level, up to half.", "trs", 0, 0, "One creature or object grows 10% taller for each of your caster levels, up to 50%, and weighs far more. For every 20% it also gets +1 Strength. An unwilling creature makes a Fortitude save. It and Reduce cancel each other."],
    ["Reduce", "W1", 0, "Close", "", "", "utility", 0, "Standard", "FORT save", "1 min/level", "A creature or object shrinks by a tenth for each level, up to half.", "trs", 0, 0, "One creature or object shrinks by 10% for each of your caster levels, down to half its height. For every 20% it also loses 1 Strength. An unwilling creature makes a Fortitude save. It and Enlarge cancel each other."],
    ["Emotion", "B3W4", 0, "Medium", "", "", "control", 1, "Standard", "WILL save", "Concentration", "Fill a small crowd with one strong feeling.", "enc", 0, 0, "Everyone in a 15-ft radius feels what you pick. Despair: −2 on saves, attacks, checks and damage. Fear: they run. Friendship: they get along. Hate: they turn on each other. Hope: +2 on saves, attacks, checks and damage. Rage: +2 Strength and Constitution, +1 on Will saves, −1 AC. It lasts as long as you concentrate."],
    ["Negative Energy Protection", "C3", 0, "Touch", "", "", "defense", 0, "Standard", "—", "1 round/level", "Shrugs off level drain and other negative energy.", "abj", 0, 0, "Whenever a negative energy attack hits the creature you touched, such as a level drain, it rolls 1d20 plus your caster level against 11 plus the attacker's level. If it wins, nothing happens. If it loses, the attack works as normal."],
    ["Polymorph Self", "R4W4", 0, "Self", "", "", "utility", 0, "Standard", "—", "1 hr/level", "Take on another creature's body, again and again.", "trs", 0, 0, "Turn into another kind of creature, from Diminutive up to one size bigger than you. You get its body: Strength, Dexterity, Constitution, natural armor, movement and natural attacks. Your mind, level, hit points and class stay your own. You heal as if you'd rested a day, and you can change shape again whenever you like while it lasts."],
    ["Polymorph Other", "W4", 0, "Medium", "", "", "control", 0, "Standard", "FORT save", "Instant", "Turn someone else into another creature for good.", "trs", 0, 0, "The target turns into another kind of creature, body and all, and stays that way. It gets the new form's Strength, Dexterity, Constitution, movement and natural attacks. After a day it risks losing its own mind to the new form as well. Dispel Magic can undo it."],
    ["Mass Haste", "B6W6", 0, "Close", "", "", "support", 0, "Standard", "—", "1 round/level", "Haste for one creature a level.", "trs", 0, 0, "Works like Haste, for one creature per caster level, no two more than 30 ft apart."],
    ["Undetectable Aura", "W1", 0, "Touch", "", "", "utility", 0, "Standard", "—", "1 day/level", "Hides that an item is magic.", "ill", 0, 0, "A magic item you touch looks like an ordinary one to Detect Magic. Someone who handles it and casts Identify can still find out."],
    ["Control Weather", "C7D7W6", { Air: 7 }, "2 miles", "", "", "utility", 0, "10 min", "—", "4d12 hours", "Change the weather around you.", "trs", 0, 0, "Change the weather within 2 miles into something that suits the climate and season, from calm and clear to a thunderstorm. It takes 10 minutes to cast and another 10 to arrive. You choose the general trend, but not exactly where the lightning strikes."],
    ["Ethereal Jaunt", "C5", 0, "Self", "", "", "utility", 0, "Standard", "—", "1 round/level", "Become ethereal and walk through walls.", "trs", 0, 0, "You and what you carry slip onto the Ethereal Plane. You're invisible, and you can move in any direction, through walls and floors, at half speed. You see and hear about 60 ft of the normal world, but can't affect it. If you come back inside something solid, you're pushed out and hurt."],
    ["Etherealness", "C6", 0, "Touch", "", "", "utility", 0, "Standard", "—", "1 min/level", "Ethereal Jaunt for you and your friends.", "trs", 0, 0, "Works like Ethereal Jaunt, for you and one more willing creature for every three caster levels, all joined by hand."],
    ["Greater Shadow Conjuration", "W5", 0, "See text", "", "", "utility", 0, "Standard", "WILL save", "See text", "Copies a conjuring spell of up to 4th level, 40% real.", "ill", 0, 0, "Works like Shadow Conjuration, but copies Sorcerer and Wizard conjuring spells of up to 4th level, and what you make is 40% as strong as the real thing for those who see through it."],
    ["Greater Shadow Evocation", "W6", 0, "See text", "", "", "utility", 0, "Standard", "WILL save", "See text", "Copies an evocation of up to 5th level, 40% real.", "ill", 0, 0, "Works like Shadow Evocation, but copies Sorcerer and Wizard evocations of up to 5th level, and it's 40% as strong as the real thing for those who see through it."],
    ["Shades", "W6", 0, "See text", "", "", "utility", 0, "Standard", "WILL save", "See text", "Copies a conjuring spell of up to 5th level, 60% real.", "ill", 0, 0, "Works like Shadow Conjuration, but copies Sorcerer and Wizard conjuring spells of up to 5th level, and what you make is 60% as strong as the real thing for those who see through it."],
  ];
function use30() {
  const swap = (a, b) => a.splice(0, a.length, ...b),
    without = (o, ...k) => k.forEach((n) => delete o[n]);
  // races
  const dwarf = SP35.find((x) => x.n == "Dwarf"),
    half = SP35.find((x) => x.n == "Half-Elf"),
    gnome = SP35.find((x) => x.n == "Gnome");
  dwarf.tr = dwarf.tr.filter(([n]) => !/Dwarven Weapons|Stability|Sure Steps/.test(n));
  delete half.sk;
  half.tr = half.tr.filter(([n]) => !/Keen|Good with/.test(n));
  gnome.sk.Alchemy = 2;
  gnome.tr = gnome.tr.map(([n, t]) => [n, n == "Illusionist's Blood" ? "+2 on saves against illusions" : t.replace("Craft checks for alchemy", "Alchemy").replace("CHA 10", "INT 10")]);
  for (const x of SP35) if (x.z == "Small") x.tr = x.tr.map(([n, t]) => [n, t.replace("smaller weapons", "smaller two-handed weapons")]);
  // classes
  DIE35.Ranger = 10;
  Object.assign(GIVEN35, GIVEN30);
  Object.assign(ARMS35, ARMS30);
  Object.assign(F35, F30);
  for (const k in MONK35) delete MONK35[k];
  for (const t of [FAM35, FAMSK35]) without(t, ...Object.keys(t));
  Object.assign(FAM35, FAM30);
  Object.assign(FAMSK35, { Cat: "Move Silently", Owl: "Move Silently" });
  DOM35.Animal = ["Animal Friendship once a day, and Knowledge (nature) is a class skill."];
  // skills
  swap(SKL35, [...SKL35.filter((s) => !["Survival", "Sleight of Hand", "Knowledge (dungeoneering)"].includes(s[0])), ...SKL30].sort((a, b) => a[0].localeCompare(b[0])));
  swap(KN35, KN35.filter((n) => n != "Knowledge (dungeoneering)"));
  for (const c in CSK30) {
    const [n, more, gone] = CSK30[c],
      out = [...gone.split(", "), "Knowledge (dungeoneering)"],
      list = [...CSK35[c][1].filter((s) => !out.includes(s)), ...more.split(", ").filter(Boolean)];
    CSK35[c] = [n, list, [...new Set([...(TOP30[c] || CSK35[c][2])])].filter((s) => list.includes(s))];
  }
  without(SYN35, "Knowledge (arcana)", "Knowledge (local)", "Knowledge (nobility)", "Survival");
  SYN35.Bluff = ["Diplomacy", "Intimidate", "Pick Pocket"];
  // feats: the pairs of skills went in with 3.5, all but Alertness
  const mine = new Set(FEAT30.map((f) => f[0]));
  swap(FEAT35, [...FEAT35.filter((f) => !mine.has(f[0]) && !NOFEAT30.includes(f[0]) && (f[0] == "Alertness" || !PLUS35[f[0]])), ...FEAT30].sort((a, b) => a[0].localeCompare(b[0])));
  for (const k in PLUS35) if (k != "Alertness") delete PLUS35[k];
  for (const c in RECF35) RECF35[c] = RECF35[c].map((n) => (n == "Improved Sunder" ? "Sunder" : n)).filter((n) => FEAT35.some((f) => f[0] == n));
  RECF35.Rogue.push("Alertness", "Lightning Reflexes");
  // gear
  const name = (t) => t.replace(/Light (Wooden|Steel) Shield/g, "Small $1 Shield").replace(/Heavy (Wooden|Steel) Shield/g, "Large $1 Shield"),
    spear = (t) => name(t).replace(/Shortspear/g, "Halfspear");
  for (const [n, row] of Object.entries(SHIELD35)) delete SHIELD35[n], n != "Tower Shield" && (SHIELD35[name(n)] = row);
  for (const c in EQ35) EQ35[c].k = JSON.parse(spear(JSON.stringify(EQ35[c].k)), (k, v) => (k === "1" && v === null ? 99 : v));
  // spells: moved levels and old names, some gone, some of their own
  const own = new Set(SPL30.map((r) => r[0]));
  swap(
    SPL35,
    [
      ...SPL35.filter((r) => !GONE30.includes(r[0])).map((r) => {
        const [n, on, dom] = LV30[r[0]] || [0, r[1], r[2]];
        if (n) STXT35[n] = STXT35[r[0]];
        return [n || r[0], on, dom, ...r.slice(3)];
      }).filter((r) => (r[1] || r[2]) && !own.has(r[0])),
      ...SPL30.map((r) => r.slice(0, 15)),
    ].sort((a, b) => a[0].localeCompare(b[0])),
  );
  for (const r of SPL30) if (r[15]) STXT35[r[0]] = r[15];
  const now = (n) => (LV30[n] && LV30[n][0]) || n;
  for (const k in REC35) REC35[k] = REC35[k].map(now);
  REC35.D.splice(8, 0, "Animal Friendship", "Magic Fang");
  REC35.R.unshift("Animal Friendship");
  REC35.W.push("Endurance", "Bull's Strength", "Cat's Grace", "Polymorph Self", "Mass Haste");
  REC35.B.push("Mage Armor", "Emotion", "Cat's Grace");
  use35(30);
  // weapons: another name for two spears, and a few that were stranger then
  const old = { Shortspear: ["Halfspear", "×3"], Spear: ["Shortspear", "×3"] };
  arm35(
    W35.split(";")
      .filter((w) => !/^(Sai|Dwarven Urgrosh)\|/.test(w))
      .map((w) => {
        const r = w.split("|"),
          o = old[r[0]];
        if (o) [r[0], r[4]] = o;
        if (r[0] == "Kukri") r[5] = "xl";
        if (r[0] == "Longspear") r[5] = "m2";
        if (r[0] == "Lance") r[5] = "m";
        if (r[0] == "Whip") r[1] = "1d2";
        if (r[0] == "Shuriken") r[1] = "1";
        return r.join("|");
      })
      .join(";"),
  );
  Object.assign(LIKE, { Halfspear: "Spear", Shortspear: "Spear", ...Object.fromEntries(Object.keys(SHIELD).map((n) => [n, "Shield"])) });
  // friends in the wild: they don't grow, so what counts is how big a one will follow you
  beasts35 = () => keeper35() && ANIMAL35.filter((r) => r[8].length && r[1] <= 2 * keeper35()).map((r) => r[0]);
  pet35 = (n) => alone35(animal35(n));
  canForm35 = (b) => bigEnough35(b) && (S.lv >= 12 || !/^Dire/.test(b[0]));
  choices = () => {
    const out = choices35().filter((c) => c.id != "style"),
      comp = out.find((c) => c.id == "comp");
    if (comp) {
      comp.why = `Won over with Animal Friendship, which works on up to ${2 * keeper35()} hit dice of animals at your level.`;
      comp.rec = [...["Tiger", "Lion", "Black Bear"].filter((n) => animal35(n)[1] <= keeper35()), "Wolf", "Riding Dog"];
    }
    if (is35("Bard")) out.unshift({ id: "barm", t: "Your weapon", n: 1, opts: BARM30.map((n) => [n, ""]), rec: ["Rapier"], why: "Besides the simple ones, a Bard is trained with one of these." });
    return out;
  };
  const knew = knows35;
  knows35 = (n) => knew(n) || (is35("Bard") && O("barm").includes(n));
  const use1 = uses;
  uses = () => ({ ...use1(), "Stunning Attack": S.lv, "Animal domain": 1 });
}
