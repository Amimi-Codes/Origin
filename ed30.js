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
  "Wild Shape": `Turn into an animal for ${S.lv} hours. You heal ${tot()} hit points when you do.`,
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
        ? [...big, "Abjuration and Enchantment", "Abjuration and Illusion", "Enchantment and Illusion", ...small.map((n) => `Divination and Necromancy and ${n}`)]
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
    ["Animal Friendship", "D1R1", 0, "Close", "", "", "utility", 0, "Standard", "WILL save", "Instant", "An animal becomes your friend for good.", "enc", 0, 0, "If you truly mean it no harm, an animal comes to see you as a friend and follows you. You can teach it a few tricks. All the animals you befriend this way can have up to 2 hit dice for each of your caster levels, added together."],
    ["Haste", "B3W3", 0, "Close", "", "", "support", 0, "Standard", "—", "1 round/level", "One creature gets an extra partial action every round and +4 AC.", "trs", 0, 0, "One creature speeds up. Every round it gets an extra partial action, before or after its normal turn. It also gets a +4 haste bonus to AC, which it loses whenever it would lose its Dexterity bonus, and it can jump half again as far. Haste and Slow cancel each other."],
    ["Harm", "C6D7", { Destruction: 6 }, "Touch", "negative", "", "attack", 0, "Standard", "Attack roll", "Instant", "A touch that leaves the target with 1d4 hit points.", "nec", "m", 0, "Make a melee touch attack. The target loses all but 1d4 hit points, with no saving throw. An undead creature is healed instead, as if by Heal."],
    ["Heal", "C6D7", { Healing: 6 }, "Touch", "", "", "heal", 0, "Standard", "—", "Instant", "Cures all damage, diseases and mental conditions.", "con", 0, 0, "The creature you touch is healed completely. All its wounds, diseases, blindness, deafness, poison, confusion and lost ability points are gone. It doesn't bring back lost levels. Used against an undead creature, it works like Harm."],
    ["Fly", "W3", { Travel: 3 }, "Touch", "", "", "support", 0, "Standard", "—", "10 min/level", "Someone flies at a speed of 90 ft.", "trs", 0, 0, "The creature you touch can fly at 90 ft (60 ft in medium or heavy armor), as easily as walking. When the spell ends in midair, it floats down for 1d6 rounds before it falls."],
    ["Call Lightning", "D3", 0, "Long", "electricity", (L) => `${Math.min(10, L)}d10`, "attack", 0, "10 min", "REF save", "10 min/level", "During a storm, call one bolt every 10 minutes.", "evo", 0, 1, "You need to be outside in stormy weather. Once every 10 minutes you can use your action to call down a bolt on a spot in range. Everyone within 10 ft of it takes 1d10 damage per caster level, up to 10d10, and a Reflex save halves it."],
    ["Shield", "W1", 0, "Self", "", "", "defense", 0, "Standard", "—", "1 min/level", "+7 AC against foes on one side of you, and it stops Magic Missile.", "abj", 0, 0, "An invisible disk hovers in front of you. It gives three-quarters cover, +7 AC and +3 on Reflex saves, against attacks from one side that you choose, and you can move it once a round. It stops Magic Missile completely."],
    ["Shocking Grasp", "W1", 0, "Touch", "electricity", (L) => `1d8+${Math.min(20, L)}`, "attack", 0, "Standard", "Attack roll", "Instant", "Your touch delivers a strong jolt.", "trs", "m", 0, "Make a melee touch attack. It deals 1d8 electricity damage, plus 1 per caster level (up to +20). You get +3 to hit if the target is wearing or holding metal."],
    ["Barkskin", "D2", { Plant: 2 }, "Touch", "", "", "defense", 0, "Standard", "—", "10 min/level", "Tough skin: +3 natural armor, more at higher levels.", "trs", 0, 0, "The creature's skin turns as tough as bark. Its natural armor becomes +3, or +4 from caster level 6 and +5 from caster level 12."],
    ["Invisibility", "B2W2", { Trickery: 2 }, "Touch", "", "", "defense", 0, "Standard", "—", "10 min/level", "Someone vanishes from sight until they attack.", "ill", 0, 0],
    ["Improved Invisibility", "B4W4", 0, "Touch", "", "", "defense", 0, "Standard", "—", "1 min/level", "Stay invisible, even while attacking.", "ill", 0, 0],
    ["Disintegrate", "W6", { Destruction: 7 }, "Medium", "", "", "attack", 0, "Standard", "Attack roll", "Instant", "A thin green ray turns one thing to dust.", "trs", "r", 0, "Make a ranged touch attack. A creature you hit has to make a Fortitude save. If it fails it turns to dust, and if it succeeds it takes 5d6 damage. The ray also destroys an object, or a 10-ft cube of something bigger, such as a wall. It even breaks magical things like a Wall of Force, but not a Globe of Invulnerability."],
    ["Endure Elements", "C1D1P1W1", { Strength: 1, Sun: 1 }, "Touch", "", "", "defense", 0, "Standard", "—", "24 hr", "Ignore 5 points a round from one kind of energy.", "abj", 0, 0, "Pick acid, cold, electricity, fire or sound. Every round, the first 5 points of that damage do nothing to the creature you touched, and it's comfortable in weather of that kind."],
    ["Resist Elements", "C2D2P2R1W2", { Fire: 3 }, "Touch", "", "", "defense", 0, "Standard", "—", "1 min/level", "Ignore 12 points a round from one kind of energy.", "abj", 0, 0, "Pick acid, cold, electricity, fire or sound. Every round, the first 12 points of that damage do nothing to the creature you touched."],
    ["Enlarge", "W1", 0, "Close", "", "", "utility", 0, "Standard", "FORT save", "1 min/level", "A creature or object grows by a tenth for each level, up to half.", "trs", 0, 0, "One creature or object grows 10% taller for each of your caster levels, up to 50%, and weighs far more. For every 20% it also gets +1 Strength. An unwilling creature makes a Fortitude save. It and Reduce cancel each other."],
    ["Reduce", "W1", 0, "Close", "", "", "utility", 0, "Standard", "FORT save", "1 min/level", "A creature or object shrinks by a tenth for each level, up to half.", "trs", 0, 0, "One creature or object shrinks by 10% for each of your caster levels, down to half its height. For every 10% it also loses 1 Strength. An unwilling creature makes a Fortitude save. It and Enlarge cancel each other."],
    ["Emotion", "B3W4", 0, "Medium", "", "", "control", 1, "Standard", "WILL save", "Concentration", "Fill a small crowd with one strong feeling.", "enc", 0, 0, "Everyone in a 15-ft radius feels what you pick. Despair: −2 on saves, attacks, checks and damage. Fear: they run. Friendship: they get along. Hate: they like each other less. Hope: +2 on saves, attacks, checks and damage. Rage: +2 Strength and Constitution, +1 on Will saves, −1 AC. It lasts as long as you concentrate."],
    ["Negative Energy Protection", "C3", 0, "Touch", "", "", "defense", 0, "Standard", "—", "1 round/level", "Shrugs off level drain and other negative energy.", "abj", 0, 0, "Whenever a negative energy attack hits the creature you touched, such as a level drain, it rolls 1d20 plus your caster level against 11 plus the attacker's hit dice. If it wins, it only takes the hit point damage, and an undead attacker takes 2d6 damage. If it loses, the attack works as normal."],
    ["Polymorph Self", "R4W4", 0, "Self", "", "", "utility", 0, "Standard", "—", "1 hr/level", "Take on another creature's body, again and again.", "trs", 0, 0, "Turn into another kind of creature, from Diminutive up to one size bigger than you. You get its body: Strength, Dexterity, Constitution, natural armor, movement and natural attacks. Your mind, level, hit points and class stay your own. You heal as if you'd rested a day, and you can change shape again whenever you like while it lasts."],
    ["Polymorph Other", "W4", 0, "Medium", "", "", "control", 0, "Standard", "FORT save", "Permanent", "Turn someone else into another creature for good.", "trs", 0, 0, "The target turns into another kind of creature, body and all, and stays that way. It gets the new form's Strength, Dexterity, Constitution, movement and natural attacks, but keeps its own mind, level and hit points. In a fight or under stress it makes a DC 19 Will save or gets −2 on attacks, saves and checks, because the new body feels strange. Dispel Magic can undo it."],
    ["Mass Haste", "B6W6", 0, "Close", "", "", "support", 0, "Standard", "—", "1 round/level", "Haste for one creature a level.", "trs", 0, 0, "Works like Haste, for one creature per caster level, no two more than 30 ft apart."],
    ["Undetectable Aura", "W1", { Magic: 1 }, "Touch", "", "", "utility", 0, "Standard", "—", "1 day/level", "Hides that an item is magic.", "ill", 0, 0, "A magic item you touch looks like an ordinary one to Detect Magic. Someone who casts Identify on it finds out if they make a Will save."],
    ["Control Weather", "B6C7D7W6", { Air: 7 }, "2 miles", "", "", "utility", 0, "10 min", "—", "4d12 hours", "Change the weather around you.", "trs", 0, 0, "Change the weather within 2 miles into something that suits the climate and season, from calm and clear to a thunderstorm. It takes 10 minutes to cast and another 10 to arrive. You choose the general trend, but not exactly where the lightning strikes. A Druid reaches 3 miles, for twice as long."],
    ["Ethereal Jaunt", "C5", 0, "Self", "", "", "utility", 0, "Standard", "—", "1 round/level", "Become ethereal and walk through walls.", "trs", 0, 0, "You and what you carry slip onto the Ethereal Plane. You're invisible, and you can move in any direction, through walls and floors. You see and hear about 60 ft of the normal world, but can't affect it. If you come back inside something solid, you're pushed out and take 1d6 damage for every 5 ft."],
    ["Etherealness", "C6", 0, "Touch", "", "", "utility", 0, "Standard", "—", "1 min/level", "Ethereal Jaunt for you and your friends.", "trs", 0, 0, "Works like Ethereal Jaunt, for you and one more willing creature for every three caster levels, all joined by hand."],
    ["Greater Shadow Conjuration", "W5", 0, "See text", "", "", "utility", 0, "Standard", "WILL save", "See text", "Copies a conjuring spell of up to 4th level, 40% real.", "ill", 0, 0, "Works like Shadow Conjuration, but copies Sorcerer and Wizard conjuring spells of up to 4th level, and what you make is 40% as strong as the real thing for those who see through it."],
    ["Greater Shadow Evocation", "W6", 0, "See text", "", "", "utility", 0, "Standard", "WILL save", "See text", "Copies an evocation of up to 5th level, 40% real.", "ill", 0, 0, "Works like Shadow Evocation, but copies Sorcerer and Wizard evocations of up to 5th level, and it's 40% as strong as the real thing for those who see through it."],
    ["Shades", "W6", 0, "See text", "", "", "utility", 0, "Standard", "WILL save", "See text", "Copies a conjuring spell of up to 5th level, 60% real.", "ill", 0, 0, "Works like Shadow Conjuration, but copies Sorcerer and Wizard conjuring spells of up to 5th level, and what you make is 60% as strong as the real thing for those who see through it."],
  ],
  // where 3.0 differs: school, range, casting time, save, how long
  STAT30 = {
    "Analyze Dweomer": [0, 0, "8 hr"], "Animal Growth": [0, 0, 0, "—"], "Augury": [0, 0, "Standard"], "Bestow Curse": ["trs"], "Black Tentacles": [0, 0, 0, 0, "1 hr/level"], "Blade Barrier": [0, 0, "1 round", 0, "10 min/level"],
    "Blindness/Deafness": ["trs"], "Burning Hands": ["trs", "10 ft"], "Cause Fear": [0, 0, 0, 0, "1d4 rounds"], "Chaos Hammer": [0, 0, 0, 0, "Instant"], "Circle of Doom": [0, "20 ft", 0, "FORT save"],
    "Clairaudience/Clairvoyance": [0, 0, "Standard"], "Color Spray": [0, "Close"], "Cone of Cold": [0, "Close"], "Control Plants": [0, 0, 0, 0, "1 min/level"], "Curse Water": ["trs"], "Death Ward": [0, 0, 0, 0, "10 min/level"],
    "Deathwatch": [0, "Close"], "Detect Magic": ["misc"], "Detect Scrying": [0, "120 ft"], "Dimension Door": ["trs"], "Diminish Plants": [0, "See text"], "Dominate Animal": [0, "Medium", "Standard"],
    "Dominate Person": [0, "Medium", "Standard"], "Doom": ["enc"], "Enervation": [0, "Medium"], "Eyebite": ["trs"], "False Vision": [0, "Close", 0, 0, "1 min/level"], "Fear": [0, "Close", 0, 0, "1 round/level"],
    "Find Traps": [0, "Medium"], "Fire Seeds": [0, 0, 0, "REF save"], "Flame Arrow": ["con", "Medium", 0, 0, "Instant"], "Forceful Hand": [0, "Medium", "Standard", 0, "1 round/level"], "Geas/Quest": [0, 0, "Standard"],
    "Greater Command": [0, 0, 0, 0, "1 round"], "Greater Scrying": [0, "See text"], "Guards and Wards": [0, "See text"], "Gust of Wind": [0, "Medium"], "Healing Circle": [0, "20 ft"], "Helping Hand": [0, "5 miles"],
    "Heroes' Feast": ["evo"], "Hideous Laughter": [0, 0, 0, 0, "1d3 rounds"], "Holy Smite": [0, 0, 0, "REF save", "Instant"], "Hypnotism": [0, 0, "Standard"], "Ice Storm": [0, 0, 0, 0, "Instant"], "Identify": [0, 0, "8 hr"],
    "Invisibility Sphere": [0, 0, 0, 0, "10 min/level"], "Lesser Geas": [0, 0, "Standard"], "Levitate": [0, 0, 0, 0, "10 min/level"], "Lightning Bolt": [0, "Medium"], "Mark of Justice": ["trs"],
    "Mirage Arcana": [0, "Long", 0, "WILL save"], "Mislead": [0, 0, 0, 0, "1 round/level"], "Modify Memory": [0, 0, "Standard"], "Neutralize Poison": [0, 0, 0, 0, "Instant"], "Obscuring Mist": [0, "30 ft"],
    "Order's Wrath": [0, 0, 0, "REF save", "Instant"], "Pass without Trace": [0, 0, 0, 0, "10 min/level"], "Passwall": [0, "Close"], "Permanency": [0, "See text"], "Plane Shift": ["trs"], "Plant Growth": [0, "See text"],
    "Prayer": ["con", "30 ft"], "Produce Flame": [0, 0, 0, 0, "1 round/level"], "Protection from Arrows": [0, 0, 0, 0, "10 min/level or until discharged"], "Prying Eyes": [0, "1 mile"], "Purify Food and Drink": ["misc"],
    "Random Action": [0, 0, "Standard", "WILL save"], "Ray of Frost": ["con"], "Read Magic": ["misc"], "Repel Wood": [0, "Medium"], "Scare": [0, 0, 0, 0, "1 round/level"], "Scrying": [0, "See text"],
    "Secret Chest": [0, "See text"], "See Invisibility": [0, "Medium"], "Sending": [0, "See text"], "Shadow Conjuration": [0, "See text"], "Shadow Evocation": [0, "See text"], "Shout": [0, "Close"], "Sleep": [0, 0, "Standard"],
    "Sleet Storm": [0, 0, 0, "REF save"], "Solid Fog": [0, "Medium", "Standard"], "Sound Burst": [0, 0, 0, "WILL save"], "Summon Monster II": [0, "Close", 0, 0, "1 round/level"],
    "Summon Monster III": [0, "Close", 0, 0, "1 round/level"], "Summon Monster IV": [0, "Close", 0, 0, "1 round/level"], "Summon Monster V": [0, "Close", 0, 0, "1 round/level"],
    "Summon Monster VI": [0, "Close", 0, 0, "1 round/level"], "Teleport": ["trs"], "Transport via Plants": ["trs"], "Tree Stride": ["trs"], "Unholy Blight": [0, 0, 0, "FORT save", "Instant"],
    "Wall of Force": [0, 0, 0, 0, "1 min/level"], "Whispering Wind": [0, "1 mile/level"], "Word of Recall": ["trs"],
  },
  // the same spell, with another effect: summary, full text, dice
  TEXT30 = [
    ["Sleep", "Puts 2d4 hit dice of creatures into a deep sleep.", "Roll 2d4: that many hit dice of creatures within 15 ft of a point fall asleep, weakest first. A Will save resists. Creatures with 5 or more hit dice aren't affected, and neither are undead or constructs. Sleepers are helpless. Noise doesn't wake them, but a slap or a wound does."],
    ["Daze", "A humanoid of 4 HD or less loses its next turn.", "A humanoid of Medium size or smaller can't do anything for one round unless it makes a Will save. Those with 5 or more hit dice aren't affected."],
    ["Expeditious Retreat", "Doubles your speed.", "Your speed doubles, and so does how far you can jump."],
    ["Identify", "Finds the most basic power of each magic item you touch.", "Touch up to one item for each caster level. You learn each item's most basic power, how to use it, and how many charges it has left. Casting it takes 8 hours and uses up 100 gp of materials."],
    ["Hypnotic Pattern", "Fascinates 2d4 hit dice of creatures, plus 1 a level.", "Shifting colors hold everyone within 15 ft of a point. Roll 2d4 and add your caster level (up to +10): that many hit dice of creatures stare at the lights and ignore everything else, weakest first. A Will save resists. It lasts as long as you concentrate, plus 2 rounds."],
    ["Levitate", "You, a friend or an object move up or down 20 ft a round.", "You, a willing creature or an object of up to 100 lb a caster level float up or down as you direct, up to 20 ft a round. You can't push it sideways. Attacking while floating gets harder: −1 to hit the first time, −2 the next, down to −5. A full round of steadying yourself starts that over."],
    ["Scare", "Frightens every creature under 6 HD in a 15-ft radius.", "Creatures within a 15-ft radius run from you as best they can, with −2 on attacks, damage and saves. A Will save resists. Creatures with 6 or more hit dice aren't affected."],
    ["Silence", "No sound at all in a 15-ft radius.", "Nothing within 15 ft can make or hear a sound, so spells with spoken words can't be cast there. Cast it on a point, an object or a creature, and it moves along with the object or creature. A Will save lets an unwilling creature resist."],
    ["Hideous Laughter", "The target falls down laughing for 1d3 rounds.", "The target falls over laughing and can't do anything for 1d3 rounds. A Will save resists, with +4 if it isn't your kind of creature. Creatures with 2 or less Intelligence don't get the joke."],
    ["Darkness", "Magical darkness in a 20-ft radius that even darkvision can't pierce.", "An object you touch gives off darkness in a 20-ft radius. Even creatures that see in the dark can't see through it, and normal lights and weaker light spells don't work in it. Covering the object blocks it."],
    ["Deeper Darkness", "Complete darkness in a 60-ft radius.", "An object you touch gives off complete darkness in a 60-ft radius, which even creatures that see in the dark can't see through. Covering the object blocks it. Where it meets Daylight, the two cancel out."],
    ["Confusion", "Creatures in a 15-ft radius act at random.", "Everyone in a 15-ft radius acts at random unless they make a Will save. Each round, roll 1d10 for each of them. On 1, it wanders off for a minute. On 2 to 6, it does nothing. On 7 to 9, it attacks the nearest creature. On 10, it acts normally. If someone attacks it, it fights back on its next turn."],
    ["Greater Magic Weapon", "A weapon gets +1 for every three levels, up to +5.", "One weapon, or a bundle of 50 arrows, bolts or bullets, gets +1 to attack and damage for every three caster levels, up to +5. It doesn't add to a masterwork weapon's own +1."],
    ["Slow", "One creature a level loses half its turn, with −2 to AC and in melee.", "One creature for each caster level, no two more than 30 ft apart, can only take a partial action each round. They also get −2 to AC, Reflex saves, and melee attacks and damage. A Will save resists. Slow and Haste cancel each other."],
    ["Dimension Door", "Jumps you and 50 lb a level to a spot in range.", "You arrive at exactly the spot you want within range, along with willing creatures and objects you touch, up to 50 lb a caster level. You can't do anything else until your next turn. If something solid is already there, you're stuck between worlds until you make a DC 25 Will save."],
    ["Neutralize Poison", "Cleans all poison from a creature or object.", "The poison in a creature or object you touch is gone. It can't do any more harm, but it doesn't bring back hit points or ability points already lost. A venomous creature makes new venom at its normal rate."],
    ["Rainbow Pattern", "Holds 24 hit dice of creatures spellbound.", "Colorful lights hold up to 24 hit dice of creatures within 15 ft of a point, weakest first. They can't move away or do anything but defend themselves. A Will save resists, and attacking one of them frees it. You can move the lights 30 ft a round, and those held follow."],
    ["Shout", "A cone of noise: 2d6 damage, and deafened for 2d6 rounds.", "Everything in the cone takes 2d6 damage and is deaf for 2d6 rounds. A Fortitude save halves the damage and stops the deafness. Crystal creatures and brittle objects take 1d6 per caster level instead, up to 15d6.", "2d6"],
    ["Healing Circle", "Heals 1d8 +1 a level for every ally within 20 ft.", "Every living ally within 20 ft of you heals 1d8 hit points, plus 1 per caster level (up to +20). Undead there are hurt instead.", (L) => `1d8+${Math.min(20, L)}`],
    ["Circle of Doom", "1d8 +1 a level to every living enemy within 20 ft.", "Every living enemy within 20 ft of you takes 1d8 damage, plus 1 per caster level (up to +20). A Fortitude save halves it. Undead there are healed instead.", (L) => `1d8+${Math.min(20, L)}`],
    ["Eyebite", "Each round, charm, scare, sicken or put to sleep with a look.", "Pick one power as you cast. Each round it lasts, you can use it on one creature as a free action. <b>Charm:</b> it sees you as a friend. <b>Fear:</b> it runs for 1d4 rounds, and avoids you afterwards. <b>Sicken:</b> half speed, −2 to attacks and no Dexterity bonus to AC. <b>Sleep:</b> it falls asleep. A Will save resists, or a Fortitude save for Sicken."],
    ["Random Action", "One creature does something random for a round.", "The target makes a Will save or does something random on its turn. Roll 1d8: 1, attacks itself; 2, attacks whoever is nearest; 3, runs from you; 4, drops what it holds; 5, stands still; 6, only defends; 7, talks or makes noise; 8, attacks you."],
    ["Remove Fear", "+4 on saves against fear, for one creature and one more per four levels.", "One creature, plus one more for every four caster levels, gets +4 on saves against fear for 10 minutes. Anyone already scared gets a new save with that bonus."],
    ["Aid", "+1 on attacks and against fear, and 1d8 temporary HP.", "The creature you touch gets +1 on attack rolls, +1 on saves against fear, and 1d8 temporary hit points."],
    ["Calm Emotions", "Calms 1d6 creatures a level.", "1d6 creatures for each caster level, all within 30 ft of each other, can't attack or destroy anything unless they make a Will save. They can still defend themselves. It also pauses rage, a Bard's courage and spells that affect the mind. Hurting them breaks it."],
    ["Magic Vestment", "Armor or a shield gets +1 for every three levels, up to +5.", "A suit of armor or a shield you touch gets +1 AC for every three caster levels, up to +5. Ordinary clothes count as armor that gives no AC of its own."],
    ["Death Ward", "Immune to death spells and effects.", "The creature you touch can't be hurt by death spells or magical death effects. It doesn't help against other harm, such as damage, poison or petrification."],
    ["Giant Vermin", "Turns up to three insects or spiders into giant ones.", "Up to three normal bugs of one kind grow into giant vermin. At caster levels 7 to 9 they're Large with 3 hit dice, AC 14 and +4 to hit for 1d8+4. From 10 to 15 they're Huge, with +8 to hit for 2d6+8, and 4 hit dice (5 from level 13). They leave you alone and follow simple orders."],
    ["Lesser Planar Ally", "Makes a deal with an outsider or elemental of up to 8 HD.", "You ask your god for help, and an outsider or elemental of up to 8 hit dice appears. Ask it for one task, and it asks for something in return. The bigger the task, the higher the price."],
    ["Planar Ally", "As Lesser Planar Ally, but up to 16 HD.", "Works like Lesser Planar Ally, but for one creature of up to 16 hit dice, or several of the same kind that add up to 16."],
    ["Lesser Planar Binding", "Traps an outsider or elemental of up to 8 HD until it does you a service.", "You pull an outsider or elemental of up to 8 hit dice into a Magic Circle you've made to hold it. A Will save resists. It stays until it agrees to do one thing for you, or breaks out."],
    ["Planar Binding", "As Lesser Planar Binding, but up to 16 HD.", "Works like Lesser Planar Binding, but for one creature of up to 16 hit dice, or several of the same kind that add up to 16."],
    ["Insect Plague", "A cloud of insects 180 ft across blinds, bites and drives off the weak.", "Nobody in the cloud can see past 10 ft or cast spells, and everyone takes 1 damage a round. Creatures with 2 or fewer hit dice run away. Those with 3 to 5 run unless they make a Will save. Thick smoke, fire and strong wind drive the insects off, but one torch isn't enough."],
    ["Righteous Might", "You double in height and get +4 Strength.", "You and your gear grow one size larger. You get +4 Strength, and your weapons deal more damage: 1d6 becomes 1d8, 1d8 or 1d10 becomes 2d6, and 1d12 becomes 2d8."],
    ["Create Undead", "Turns a body into a ghoul or something worse.", "At night, a dead body rises as a ghoul. From caster level 12 it can be a shadow, from 14 a ghast, from 16 a wight, and at 20 a wraith. It isn't under your control, but you can try to command it as it forms. It uses up 50 gp of materials."],
    ["Heroes' Feast", "A meal that heals, cures, and gives courage for 12 hours.", "A feast for one creature per caster level, which takes an hour to eat. Everyone who does is cured of disease, heals 1d4+4 hit points, and for 12 hours is immune to poison and magical fear, with +1 on attack rolls."],
    ["Forbiddance", "Keeps creatures of other alignments out of an area for good.", "Nobody can teleport or be summoned into the area, and creatures whose alignment differs from yours are kept out. One that differs in one way takes 3d6 damage, and one that differs in both takes 6d6. A Will save avoids the damage and lets it in. You can set a password. It uses up 1,500 gp of materials for each 60-ft cube."],
    ["Shillelagh", "Your club or quarterstaff becomes +1 and deals 1d10.", "A plain wooden club or quarterstaff gets +1 to attack and damage and deals 1d10 damage. It only works while you hold it."],
    ["Produce Flame", "Flames in your hand: 1d4 +1 per two levels, touch or thrown.", "Flames in your hand light up 20 ft and don't hurt you. Touch an enemy with them, or throw them up to 120 ft: either way it's a touch attack for 1d4 fire damage, plus 1 for every two caster levels (up to +10). New flames appear right after you throw.", (L) => `1d4+${Math.min(10, Math.floor(L / 2))}`],
    ["Control Plants", "Talk to plants and have them grab your enemies.", "You can talk to plants and fungi around you, and they move their branches, stems and leaves as you ask. They can grab creatures the way Entangle does, or let go of someone. They can't walk. Plant creatures can resist with a Will save."],
    ["Bless Weapon", "Against evil foes, every threat is a critical hit.", "When the weapon could crit an evil creature, it always does. It also gets through evil creatures' damage reduction and can hit evil ghosts. It doesn't work on a weapon that already has magic about critical hits."],
    ["Holy Sword", "A weapon becomes +5 and deals double damage to evil.", "A weapon you touch becomes a +5 magic weapon that deals double damage to evil creatures. Creatures within 10 ft also get +2 AC and +2 on saves against evil creatures, and can't be controlled by magic."],
    ["Jump", "+30 on Jump checks.", "The creature you touch gets +30 on Jump checks, and can jump farther than its height would normally allow."],
    ["Ghoul Touch", "Paralyzes one humanoid, whose stench weakens those nearby.", "Make a melee touch attack. The humanoid you hit is paralyzed for 1d6+2 rounds unless it makes a Fortitude save. While it is, it stinks: everyone else within 10 ft makes a Fortitude save or gets −2 on attacks, damage, saves and checks."],
    ["Alter Self", "Change your looks, and maybe grow wings or gills.", "Change how you and your clothes look, up to half again heavier or lighter, with a limb or two more or less. Wings let you fly at 30 ft, clumsily, and gills let you breathe water. Your attacks, AC and saves don't change. You get +10 on Disguise checks."],
    ["Flame Arrow", "Fire one 4d6 bolt per four levels, or set your party's arrows alight.", "Pick one. <b>Fiery bolts:</b> one bolt for every four caster levels, at targets within 30 ft of each other. Make a ranged touch attack for each: it deals 4d6 fire damage, and a Reflex save halves it. <b>Flaming arrows:</b> one arrow, bolt or stone per caster level catches fire when shot by the end of the next round, and deals extra fire damage equal to half your caster level, up to +10.", "4d6"],
    ["Shrink Item", "Shrinks an object to one-twelfth its size.", "One nonmagical object you touch, up to 2 cubic ft a caster level, shrinks to a twelfth of its size. You can turn it into cloth as well. Toss it on something solid or say the word, and it's back to normal."],
    ["Stoneskin", "Ignore 10 points of damage from each weapon hit.", "Each time a weapon hits the creature you touched, it ignores 10 points of the damage. Weapons of +5 or better and magical attacks get through. The spell ends once it has stopped 10 points for each caster level, up to 150. It uses up 250 gp of materials."],
    ["Black Tentacles", "1d4 tentacles, plus one a level, grab whoever is near.", "1d4 tentacles plus one per caster level sprout within 15 ft of a point. Each is 10 ft long, with AC 16, 1 hit point per caster level, an attack bonus equal to your caster level and 19 Strength. Every round, each one that isn't holding anybody tries to grapple a random creature within 10 ft, and those it holds take 1d6+4 damage."],
    ["Cloudkill", "Kills 3 HD or less. Others take 1d10 a round.", "A poison fog 30 ft wide and 20 ft high. Living creatures with 3 or fewer hit dice die. Those with 4 to 6 make a Fortitude save or die. Everyone else takes 1d10 damage each round in it. It hides everything more than 5 ft away, and rolls 10 ft away from you every round.", "1d10"],
    ["Feeblemind", "The target's Intelligence drops to 1.", "The target's Intelligence becomes 1 unless it makes a Will save. Arcane casters get −4 on that save. It still knows who its friends are. Only Heal or stronger magic can undo it."],
    ["Teleport", "Takes you anywhere in the world.", "You and willing creatures and objects you touch, up to 50 lb a caster level, arrive anywhere on the same world, however far. The better you know the place, the likelier you are to arrive exactly there."],
    ["Transformation", "You become a fighter: more HP, AC, Strength and Dexterity.", "You get 1d6 temporary hit points per caster level, +4 natural armor, +2d4 Strength, +2d4 Dexterity, +1 base attack bonus for every two caster levels, +5 on Fortitude saves, and training with all simple and martial weapons. You can't cast spells until it ends. It uses up a potion of Strength."],
    ["Divine Power", "You fight like a Fighter, with 18 Strength and 1 HP a level.", "Your base attack bonus becomes that of a Fighter of your level. Your Strength becomes 18 if it was lower, and you get 1 temporary hit point per level."],
    ["Color Spray", "Knocks out, blinds or stuns the closest 1d6 creatures.", "It hits the 1d6 closest creatures in a cone, and a Will save resists. Up to 2 hit dice: unconscious for 2d4 rounds, then blind for 1d4, then stunned for 1. With 3 or 4: blind for 1d4 rounds, then stunned for 1. With 5 or more: stunned for 1 round. Creatures that can't see aren't affected."],
    ["Interposing Hand", "A giant hand blocks one enemy: +10 AC against it.", "A 10-ft hand stays between you and one enemy, wherever either of you goes. It gives you +10 AC against that enemy. The hand has AC 20 and as many hit points as you have at full health."],
    ["Freezing Sphere", "Freeze water, shoot a cold ray, or make an ice grenade.", "Pick one. <b>Cold ray:</b> a ranged touch attack at close range for 1d6 cold damage per caster level, up to 20d6. <b>Globe of cold:</b> a small ball you throw or sling. It bursts for 6d6 cold damage in a 10-ft radius, and a Reflex save halves it. <b>Frigid sphere:</b> freezes 100 square ft of water per caster level, 6 inches deep.", (L) => `${Math.min(20, L)}d6`],
    ["Summon Swarm", "A swarm of rats, bats or bugs attacks everyone in its space.", "Small creatures fill a 5-ft space and attack everything there. Someone who only fights them off takes 1 damage on their turn. Anyone who does something else takes 1d4, plus 1 for every three caster levels. Nobody can cast spells in the swarm."],
    ["Spiritual Weapon", "A weapon of force attacks on its own for 1d8.", "A weapon of pure force attacks the enemy you pick every round, with your base attack bonus, for 1d8 damage. A 20 can crit for double damage. It can hit ghosts.", "1d8"],
    ["Doom", "One creature gets −2 on attacks, checks and saves.", "The target gets −2 on attack rolls, checks and saves unless it makes a Will save."],
    ["Solid Fog", "Thick fog that blocks sight and slows everyone.", "Fog fills a 30-ft radius, 20 ft high. Nobody sees past 5 ft. Everyone in it moves at a tenth of their speed and gets −2 on melee attacks and damage, and normal ranged weapons don't work through it. Only a severe wind blows it away."],
    ["Blade Barrier", "A disk of spinning blades: 1d6 a level to whoever passes.", "A disk of blades, up to 30 ft in radius, spins around a point, flat, upright or slanted. Anyone going through it takes 1d6 damage per caster level, up to 20d6. Creatures in it when it appears can jump clear with a Reflex save. It gives +4 AC to those behind it.", (L) => `${Math.min(20, L)}d6`],
    ["Telekinesis", "Move 25 lb a level with your mind, or hurl it.", "Pick one. <b>Steady:</b> move a creature or object of up to 25 lb a caster level 20 ft a round, for as long as you concentrate, up to 1 round a level. <b>Hurl:</b> throw that much weight at a target within 10 ft a level. Roll to hit with your base attack bonus plus Intelligence. A Will save lets a creature resist."],
    ["Passwall", "Opens a passage 1 ft deep per level.", "A passage 5 ft wide and 8 ft high opens through wood, plaster or stone, 1 ft deep for each caster level. It doesn't work on metal. Anyone inside when it ends is pushed out."],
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
  for (const r of SPL35) {
    if (!own.has(r[0])) (STAT30[r[0]] || []).forEach((v, i) => v && (r[[12, 3, 8, 9, 10][i]] = v));
    const [, sum, text, dice] = TEXT30.find((x) => x[0] == r[0]) || [];
    if (sum) (r[11] = sum), (STXT35[r[0]] = text), dice && (r[5] = dice);
  }
  // two that were aimed at someone then
  const row = (n) => SPL35.find((r) => r[0] == n);
  Object.assign(row("Flame Arrow"), { 4: "fire", 6: "attack", 9: "Attack roll", 13: "r" });
  Object.assign(row("Freezing Sphere"), { 3: "Close", 9: "Attack roll", 13: "r", 14: 0 });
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
  canForm35 = (b) => bigEnough35(b) && (in35("Druid") >= 12 || !/^Dire/.test(b[0]));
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
  uses = () => ({ ...use1(), "Stunning Attack": in35("Monk"), "Animal domain": 1 });
}
