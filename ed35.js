// ed35.js: the 3.5e (2003) rules, level 1 to 12. 3.0e starts from these and changes what's
// different (ed30.js). use35() swaps the tables in and replaces the functions that work
// differently. Open Game Content from the System Reference Document 3.5, see OGL.txt.
// ---- species ----
// ab ability scores, lg languages, lb bonus languages, sk skill bonuses, lh/L subraces
const TONGUES35 = ["Abyssal", "Aquan", "Auran", "Celestial", "Draconic", "Dwarven", "Elven", "Giant", "Gnoll", "Gnome", "Goblin", "Halfling", "Ignan", "Infernal", "Orc", "Sylvan", "Terran", "Undercommon"];
const FEYBLOOD35 = [["Immune to sleep", "Magic sleep effects don't work on you, and you get +2 on saves against enchantments"], ["Low-Light Vision", "See twice as far as a human in dim light"]];
const SP35 = [
  {
    n: "Dwarf", s: "Stout, enduring folk of the mountain halls, hard to move and harder to forget.", z: "Medium", sp: 20, dv: 60, lh: "Subrace",
    ab: { CON: 2, CHA: -2 }, lg: ["Dwarven"], lb: ["Giant", "Gnome", "Goblin", "Orc", "Terran", "Undercommon"],
    tr: [["Stonecunning", "+2 on Search checks for unusual stonework, and you notice it within 10 ft without looking"], ["Dwarven Weapons", "Dwarven waraxes and urgroshes are martial weapons for you"], ["Stability", "+4 against being bull rushed or tripped while standing on the ground"], ["Hardy", "+2 on saves against poison and against spells"], ["Old Enemies", "+1 to hit orcs and goblinoids, and +4 AC against giants"], ["Sure Steps", "Heavy armor never slows you down"], ["Stone and Metal", "+2 on Appraise and Craft checks about stone or metal"]],
    L: [
      { n: "Hill Dwarf", pic: "", d: "The most common dwarves.", x: [] },
      { n: "Mountain Dwarf", d: "From deep under the great peaks. Their traits are the same as a hill dwarf's.", x: [] },
      { n: "Deep Dwarf", pic: "", dv: 90, d: "They rarely see the sun.", x: [["Hardier", "Your bonus against poison and spells is +3 instead of +2"], ["Light Sensitivity", "Bright sunlight dazzles you: −1 to hit, Spot and Search"]] },
    ],
  },
  {
    n: "Elf", s: "Graceful, long-lived folk who move through the woods like the wind.", z: "Medium", sp: 30, dv: 0, lh: "Subrace",
    lg: ["Elven"], lb: ["Draconic", "Gnoll", "Gnome", "Goblin", "Orc", "Sylvan"], sk: { Listen: 2, Search: 2, Spot: 2 }, wp: ["Longsword", "Rapier", "Longbow", "Composite Longbow", "Shortbow", "Composite Shortbow"],
    tr: [...FEYBLOOD35, ["Elven Weapons", "Trained with the longsword, rapier, and every kind of bow"], ["Keen Senses", "+2 on Listen, Search and Spot"], ["Secret Doors", "You get a Search check just for passing within 5 ft of one"]],
    L: [
      { n: "High Elf", ab: { DEX: 2, CON: -2 }, d: "The elves most people meet.", x: [] },
      { n: "Gray Elf", pic: "", ab: { DEX: 2, INT: 2, STR: -2, CON: -2 }, d: "Taller, prouder and more learned.", x: [] },
      { n: "Wood Elf", ab: { STR: 2, DEX: 2, CON: -2, INT: -2 }, d: "Strong and untamed hunters.", x: [] },
      { n: "Wild Elf", pic: "Wood", ab: { DEX: 2, INT: -2 }, d: "They shun cities altogether.", x: [] },
    ],
  },
  {
    n: "Gnome", s: "Small, endlessly curious tinkerers and illusionists with bottomless enthusiasm.", z: "Small", sp: 20, dv: 0, lh: "Subrace",
    ab: { CON: 2, STR: -2 }, lg: ["Gnome"], lb: ["Draconic", "Dwarven", "Elven", "Giant", "Goblin", "Orc"], sk: { Listen: 2 },
    tr: [["Low-Light Vision", "See twice as far as a human in dim light"], ["Small", "+1 AC and to hit and +4 Hide, but smaller weapons"], ["Illusionist's Blood", "+2 on saves against illusions, and yours are harder to resist (+1 DC)"], ["Old Enemies", "+1 to hit kobolds and goblinoids, and +4 AC against giants"], ["Keen Ears", "+2 on Listen, and on Craft checks for alchemy"], ["Speak with Animals", "Once a day, with burrowing mammals"], ["Gnome Magic", "With CHA 10 or more: Dancing Lights, Ghost Sound and Prestidigitation, each once a day"]],
    L: [
      { n: "Rock Gnome", pic: "", d: "Inventors, jewelers and pranksters.", x: [] },
      { n: "Forest Gnome", d: "Shy folk who hide among the trees.", sk: { Hide: 4 }, x: [["Hidden Folk", "+4 on Hide, or +8 in the woods"], ["Pass without Trace", "You can leave no tracks whenever you like"]] },
    ],
  },
  {
    n: "Half-Elf", s: "Walkers between two worlds, with human curiosity and elven grace, at home in both and neither.", z: "Medium", sp: 30, dv: 0,
    lg: ["Elven"], sk: { Listen: 1, Search: 1, Spot: 1, Diplomacy: 2, "Gather Information": 2 },
    tr: [...FEYBLOOD35, ["Keen Senses", "+1 on Listen, Search and Spot"], ["Good with People", "+2 on Diplomacy and Gather Information"], ["Elven Blood", "Magic treats you as an elf"]],
    L: [],
  },
  {
    n: "Half-Orc", s: "Scarred, fierce and hard to put down, with human ambition and an orc's strength.", z: "Medium", sp: 30, dv: 60,
    ab: { STR: 2, INT: -2, CHA: -2 }, lg: ["Orc"], lb: ["Abyssal", "Draconic", "Giant", "Gnoll", "Goblin"],
    tr: [["Orc Blood", "Magic treats you as an orc"]],
    L: [],
  },
  {
    n: "Halfling", s: "Small, cheerful and uncannily lucky, with a deep love of hearth and home.", z: "Small", sp: 20, dv: 0, lh: "Subrace",
    ab: { DEX: 2, STR: -2 }, lg: ["Halfling"], lb: ["Dwarven", "Elven", "Gnome", "Goblin", "Orc"], sk: { Listen: 2 },
    tr: [["Small", "+1 AC and to hit and +4 Hide, but smaller weapons"], ["Lucky", "+1 on every saving throw"], ["Fearless", "+2 more on saves against fear"], ["Good Aim", "+1 to hit with slings and thrown weapons"], ["Keen Ears", "+2 on Listen"]],
    L: [
      { n: "Lightfoot Halfling", pic: "", sk: { Climb: 2, Jump: 2, "Move Silently": 2 }, d: "Travelers and wanderers.", x: [["Nimble", "+2 on Climb, Jump and Move Silently"]] },
      { n: "Tallfellow Halfling", pic: "", sk: { Search: 2, Spot: 2 }, lg: ["Elven"], d: "Slim forest folk, friends of the elves.", x: [["Sharp Eyes", "+2 on Search and Spot, and you notice secret doors like an elf"]] },
      { n: "Deep Halfling", pic: "Stout", dv: 60, lg: ["Dwarven"], d: "Stocky delvers who live near dwarves.", x: [["Stonecunning", "+2 on Search checks for unusual stonework"], ["Stone and Metal", "+2 on Appraise and Craft checks about stone or metal"]] },
    ],
  },
  {
    n: "Human", s: "Ambitious and adaptable, humans thrive anywhere there is a quest to chase.", z: "Medium", sp: 30, dv: 0,
    lg: [], tr: [["Extra Feat", "One more feat at level 1"], ["Extra Skills", "4 more skill points at level 1, and 1 more every level after"]],
    L: [],
  },
];
// ---- classes ----
// Base attack for each level, the good saves (by ability), hit die, skill points
const BAB35 = { Barbarian: 1, Bard: 0.75, Cleric: 0.75, Druid: 0.75, Fighter: 1, Monk: 0.75, Paladin: 1, Ranger: 1, Rogue: 0.75, Sorcerer: 0.5, Wizard: 0.5 },
  GOOD35 = { Barbarian: ["CON"], Bard: ["DEX", "WIS"], Cleric: ["CON", "WIS"], Druid: ["CON", "WIS"], Fighter: ["CON"], Monk: ["CON", "DEX", "WIS"], Paladin: ["CON"], Ranger: ["CON", "DEX"], Rogue: ["DEX"], Sorcerer: ["WIS"], Wizard: ["WIS"] },
  DIE35 = { Barbarian: 12, Bard: 6, Cleric: 8, Druid: 8, Fighter: 10, Monk: 8, Paladin: 10, Ranger: 8, Rogue: 6, Sorcerer: 4, Wizard: 4 },
  // the feats every member of a class has: [level, names]
  GIVEN35 = {
    Barbarian: { 1: ["S", "M", "L", "D", "B"] }, Bard: { 1: ["S", "L", "B"] }, Cleric: { 1: ["S", "L", "D", "H", "B"] }, Druid: { 1: ["L", "D", "B"] },
    Fighter: { 1: ["S", "M", "L", "D", "H", "B", "T"] }, Monk: { 1: ["Improved Unarmed Strike"] }, Paladin: { 1: ["S", "M", "L", "D", "H", "B"] },
    Ranger: { 1: ["S", "M", "L", "B", "Track"], 3: ["Endurance"] }, Rogue: { 1: ["S", "L"] }, Sorcerer: { 1: ["S"] }, Wizard: { 1: ["Scribe Scroll"] },
  },
  SHORT35 = { S: "Simple Weapon Proficiency", M: "Martial Weapon Proficiency (all)", L: "Armor Proficiency (Light)", D: "Armor Proficiency (Medium)", H: "Armor Proficiency (Heavy)", B: "Shield Proficiency", T: "Tower Shield Proficiency" },
  // weapons a class knows one by one
  ARMS35 = {
    Bard: ["Longsword", "Rapier", "Sap", "Shortsword", "Shortbow", "Whip"], Druid: ["Club", "Dagger", "Dart", "Quarterstaff", "Scimitar", "Sickle", "Shortspear", "Sling", "Spear"],
    Monk: ["Club", "Light Crossbow", "Heavy Crossbow", "Dagger", "Handaxe", "Javelin", "Kama", "Nunchaku", "Quarterstaff", "Sai", "Shuriken", "Siangham", "Sling"],
    Rogue: ["Hand Crossbow", "Rapier", "Sap", "Shortbow", "Shortsword"], Wizard: ["Club", "Dagger", "Heavy Crossbow", "Light Crossbow", "Quarterstaff"],
  };
// Spells a day for each level, "-" where there are none. Clerics and Druids share a table
const HOLY35 = ["-0", "-0", "-1", "-1", "-10", "-10", "-11", "-110", "-111"],
  PRAY35 = ["31", "42", "421", "532", "5321", "5332", "64321", "64332", "644321", "644332", "6544321", "6544332"],
  DAY35 = {
    Bard: ["2", "30", "31", "320", "331", "332", "3320", "3331", "3332", "33320", "33331", "33332"], Cleric: PRAY35, Druid: PRAY35,
    Paladin: ["", "", "", ...HOLY35], Ranger: ["", "", "", ...HOLY35],
    Sorcerer: ["53", "64", "65", "663", "664", "6653", "6664", "66653", "66664", "666653", "666664", "6666653"],
    Wizard: ["31", "42", "421", "432", "4321", "4332", "44321", "44332", "444321", "444332", "4444321", "4444332"],
  },
  KNOWN35 = {
    Bard: ["4", "52", "63", "632", "643", "643", "6442", "6443", "6443", "64442", "64443", "64443"],
    Sorcerer: ["42", "52", "53", "631", "642", "7421", "7532", "85321", "85432", "954321", "955432", "9554321"],
  },
  CAST35 = { Bard: { w: "B", a: "CHA" }, Cleric: { w: "C", a: "WIS" }, Druid: { w: "D", a: "WIS" }, Paladin: { w: "P", a: "WIS" }, Ranger: { w: "R", a: "WIS" }, Sorcerer: { w: "W", a: "CHA" }, Wizard: { w: "W", a: "INT" } };
const F35 = {
  Barbarian: [
    [1, "😡", "Rage", "Bonus to Strength, Constitution and will power, but you're easier to hit. You're tired when it ends."],
    [1, "💨", "Fast Movement", "10 ft faster unless you wear heavy armor."],
    [2, "👁", "Uncanny Dodge", "You keep your Dexterity bonus to AC even when caught off guard."],
    [3, "🚫", "Trap Sense", "A bonus on Reflex saves and AC against traps. It grows every three levels."],
    [5, "🛡", "Improved Uncanny Dodge", "You can't be flanked, except by a Rogue four levels higher than you."],
    [7, "💪", "Damage Reduction", "Every hit from a weapon or natural attack does a little less damage."],
    [11, "🔥", "Greater Rage", "Your rage bonuses go up."],
  ],
  Bard: [
    [1, "🎶", "Bardic Music", "Songs that work magic. You can sing one once a day for each level."],
    [1, "📚", "Bardic Knowledge", "Know a story about almost anything: 1d20 + your level + INT."],
    [1, "🔇", "Countersong", "Your music protects friends within 30 ft against magic that uses sound."],
    [1, "✨", "Fascinate", "Hold creatures spellbound with a song, as long as nobody starts a fight."],
    [1, "🌟", "Inspire Courage", "Allies who hear you hit harder and resist fear and charms."],
    [3, "🎓", "Inspire Competence", "Help an ally with a skill: +2 while you keep playing."],
    [6, "🔮", "Suggestion", "Plant an idea in the mind of someone you've fascinated."],
    [9, "💫", "Inspire Greatness", "Lend an ally extra hit points, attack bonus and toughness."],
    [12, "🕊", "Song of Freedom", "Break enchantments and curses with a minute of music."],
  ],
  Cleric: [
    [1, "📖", "Spellcasting", "Prepare a list of spells every day from the whole Cleric list. A spell you prepare twice, you can cast twice."],
    [1, "☀", "Domains", "Two domains, each with a power and one extra spell a day at every spell level."],
    [1, "🙌", "Turn Undead", "Drive undead away with your holy symbol, or command them if you channel negative energy."],
    [1, "💚", "Spontaneous Casting", "Swap any prepared spell for a cure (or inflict) spell of the same level."],
  ],
  Druid: [
    [1, "📖", "Spellcasting", "Prepare a list of spells every day from the whole Druid list. A spell you prepare twice, you can cast twice."],
    [1, "🐾", "Animal Companion", "A loyal animal that fights beside you and grows with you."],
    [1, "🌿", "Nature Sense", "+2 on Knowledge (nature) and Survival."],
    [1, "🦉", "Wild Empathy", "Calm or befriend an animal the way others use Diplomacy: 1d20 + your level + CHA."],
    [1, "🐺", "Spontaneous Summoning", "Swap any prepared spell for a Summon Nature's Ally of the same level."],
    [2, "🌲", "Woodland Stride", "Undergrowth never slows or hurts you."],
    [3, "🍂", "Trackless Step", "You leave no trail in the wild."],
    [4, "🌀", "Resist Nature's Lure", "+4 on saves against the magic of fey."],
    [5, "🐻", "Wild Shape", "Turn into a Small or Medium animal. Large ones come at level 8, Tiny ones at 11."],
    [9, "🌱", "Venom Immunity", "Poison doesn't affect you."],
    [12, "🌲", "Plant Shape", "Your Wild Shape can also be a plant creature."],
  ],
  Fighter: [[1, "⚔", "Bonus Feats", "An extra combat feat at level 1 and at every even level. No other class gets as many."], [4, "🎯", "Weapon Specialization", "Only Fighters can take this feat: +2 damage with a weapon you focus on."]],
  Monk: [
    [1, "👊", "Unarmed Strike", "Your fists are weapons, and they get stronger as you do."],
    [1, "💥", "Flurry of Blows", "On a full attack, strike one more time at a small penalty."],
    [1, "🥋", "Bonus Feats", "A martial arts feat at levels 1, 2 and 6."],
    [1, "🧘", "AC Bonus", "Without armor or a shield, add WIS to your AC."],
    [2, "💨", "Evasion", "When a Reflex save would halve the damage, you take none."],
    [3, "🏃", "Fast Movement", "You run faster every three levels."],
    [3, "🧠", "Still Mind", "+2 on saves against enchantments."],
    [4, "✨", "Ki Strike", "Your fists count as magic weapons. From level 10 they count as lawful too."],
    [4, "🌄", "Slow Fall", "Slide down a wall and shrug off part of a fall."],
    [5, "🌿", "Purity of Body", "No ordinary disease can touch you."],
    [7, "💚", "Wholeness of Body", "Heal yourself a little every day."],
    [9, "🌪", "Improved Evasion", "Even when you fail a Reflex save, you only take half."],
    [11, "🌱", "Diamond Body", "Poison doesn't affect you."],
    [11, "⚡", "Greater Flurry", "Your flurry gains a second extra attack."],
    [12, "🌫", "Abundant Step", "Once a day, step through space like Dimension Door."],
  ],
  Paladin: [
    [1, "🔆", "Aura of Good", "Magic that senses good can see how strong yours is."],
    [1, "👁", "Detect Evil", "Sense evil within 60 ft, as often as you like."],
    [1, "⚔", "Smite Evil", "Hit an evil creature with extra accuracy and force."],
    [2, "🕊", "Divine Grace", "Add CHA to every saving throw."],
    [2, "🙌", "Lay on Hands", "Heal by touch, from a pool that refills every day."],
    [3, "🦁", "Aura of Courage", "You can't be frightened, and friends within 10 ft get +4 against fear."],
    [3, "🌿", "Divine Health", "No disease can touch you."],
    [4, "☀", "Turn Undead", "Drive undead away like a Cleric three levels lower."],
    [4, "📖", "Spellcasting", "Prepare a few Paladin spells every day."],
    [5, "🐎", "Special Mount", "Once a day, call a loyal celestial steed for 2 hours a level."],
    [6, "💚", "Remove Disease", "Cure a disease by touch, a few times a week."],
  ],
  Ranger: [
    [1, "🎯", "Favored Enemy", "Bonuses to fight, track and read a kind of creature you've studied. More kinds at levels 5 and 10."],
    [1, "🐾", "Track", "Follow tracks with Survival."],
    [1, "🦉", "Wild Empathy", "Calm or befriend an animal: 1d20 + your level + CHA."],
    [2, "🏹", "Combat Style", "Feats for archery or for two weapons, as long as you wear light armor or none."],
    [3, "🏃", "Endurance", "Keep going when others drop."],
    [4, "🐺", "Animal Companion", "A loyal animal, as if you were a Druid of half your level."],
    [4, "📖", "Spellcasting", "Prepare a few Ranger spells every day."],
    [6, "⚔", "Improved Combat Style", "The next feat of your style."],
    [7, "🌲", "Woodland Stride", "Undergrowth never slows or hurts you."],
    [8, "👁", "Swift Tracker", "Track at full speed without a penalty."],
    [9, "💨", "Evasion", "When a Reflex save would halve the damage, you take none."],
    [11, "🌟", "Combat Style Mastery", "The last feat of your style."],
  ],
  Rogue: [
    [1, "🗡", "Sneak Attack", "Extra damage when your target is off guard or you're flanking it."],
    [1, "🧰", "Trapfinding", "Only you can find the trickiest traps, and disarm magic ones."],
    [2, "💨", "Evasion", "When a Reflex save would halve the damage, you take none."],
    [3, "🚫", "Trap Sense", "A bonus on Reflex saves and AC against traps. It grows every three levels."],
    [4, "👁", "Uncanny Dodge", "You keep your Dexterity bonus to AC even when caught off guard."],
    [8, "🛡", "Improved Uncanny Dodge", "You can't be flanked, except by a Rogue four levels higher than you."],
    [10, "🌟", "Special Ability", "A trick only master Rogues know."],
  ],
  Sorcerer: [[1, "🔥", "Spellcasting", "You know a few spells for good, and cast them in any mix you like."], [1, "🐾", "Familiar", "A magical animal friend that shares your mind."]],
  Wizard: [
    [1, "📖", "Spellcasting", "Keep every spell you learn in a spellbook, and prepare some each day. A spell you prepare twice, you can cast twice."],
    [1, "🐾", "Familiar", "A magical animal friend that shares your mind."],
    [1, "📜", "Scribe Scroll", "Write your spells on scrolls for later."],
    [1, "🔯", "School of Magic", "Specialize for one more spell a day at every level, if you give up other schools."],
    [5, "🎓", "Bonus Feat", "An extra feat for magic or crafting at levels 5 and 10."],
  ],
};
// Domains: what the power does. The spells are in SPL35
const TURN35 = (own, foe) => `Turn ${foe} creatures or command ${own} ones, 3 + your CHA modifier times a day.`;
const DOM35 = {
  Air: [TURN35("air", "earth")], Animal: ["Speak with Animals once a day, and Knowledge (nature) is a class skill."], Chaos: ["Chaotic spells work as if you were one level higher."],
  Death: ["Once a day, a melee touch kills a creature with few enough hit points: roll your level in d6s against them."], Destruction: ["Once a day, smite: +4 to hit and extra damage equal to your level on one melee attack."], Earth: [TURN35("earth", "air")],
  Evil: ["Evil spells work as if you were one level higher."], Fire: [TURN35("fire", "water")], Good: ["Good spells work as if you were one level higher."], Healing: ["Healing spells work as if you were one level higher."],
  Knowledge: ["Every Knowledge skill is a class skill, and divinations work as if you were one level higher."], Law: ["Lawful spells work as if you were one level higher."], Luck: ["Once a day, reroll a d20 you just rolled. You must take the second result."],
  Magic: ["Use scrolls and wands like a Wizard of half your level."], Plant: ["Rebuke or command plant creatures, 3 + your CHA modifier times a day. Knowledge (nature) is a class skill."], Protection: ["Once a day, touch someone: their next saving throw gets a bonus equal to your level."],
  Strength: ["Once a day, add your level to your Strength for one round."], Sun: ["Once a day, a greater turning destroys the undead it would only turn."], Travel: ["Move freely, even through webs or a grapple, for a number of rounds a day equal to your level. Survival is a class skill."],
  Trickery: ["Bluff, Disguise and Hide are class skills."], War: ["Trained with your god's favored weapon, with Weapon Focus in it."], Water: [TURN35("water", "fire")],
};
// four domains match one kind of alignment, and shut out the opposite domain
const SIDE35 = { Chaos: ["Chaotic", "Law"], Law: ["Lawful", "Chaos"], Good: ["Good", "Evil"], Evil: ["Evil", "Good"] };
const DOMUSE35 = ["Death", "Destruction", "Luck", "Protection", "Strength", "Sun", "Animal"],
  SCHOOL35 = { Abjuration: ["abj", "Wards and protection."], Conjuration: ["con", "Summoning creatures and making things."], Divination: ["div", "Finding out secrets. You give up only one other school."], Enchantment: ["enc", "Charming and controlling minds."], Evocation: ["evo", "Fire, lightning and raw force."], Illusion: ["ill", "Tricks for the eyes and ears."], Necromancy: ["nec", "Death, undeath and life force."], Transmutation: ["trs", "Changing one thing into another."] },
  FOES35 = ["Aberrations", "Animals", "Constructs", "Dragons", "Elementals", "Fey", "Giants", "Goblinoids", "Humans", "Magical beasts", "Monstrous humanoids", "Oozes", "Orcs", "Outsiders (chaotic)", "Outsiders (evil)", "Outsiders (good)", "Outsiders (lawful)", "Plants", "Reptilian humanoids", "Undead", "Vermin"],
  FAM35 = { Bat: "+3 on Listen", Cat: "+3 on Move Silently", Hawk: "+3 on Spot in bright light", Lizard: "+3 on Climb", Owl: "+3 on Spot in shadows", Rat: "+2 on Fortitude saves", Raven: "+3 on Appraise, and it can talk", Snake: "+3 on Bluff", Toad: "+3 hit points", Weasel: "+2 on Reflex saves" },
  FAMSK35 = { Bat: "Listen", Cat: "Move Silently", Lizard: "Climb", Raven: "Appraise", Snake: "Bluff" },
  RSP35 = [["Crippling Strike", "Sneak attacks also take 2 Strength."], ["Defensive Roll", "Once a day, a Reflex save halves a blow that would drop you."], ["Improved Evasion", "Even when you fail a Reflex save, you only take half."], ["Opportunist", "Once a round, attack a foe an ally just hit."], ["Skill Mastery", "Take 10 on a few skills even under pressure."], ["Slippery Mind", "Get a second try against an enchantment."]],
  // animal companions: Druid level where they open up, and how many levels it counts you down
  COMP35 = {
    0: ["Badger", "Dire Rat", "Dog", "Riding Dog", "Eagle", "Hawk", "Light Horse", "Heavy Horse", "Owl", "Pony", "Small Viper Snake", "Medium Viper Snake", "Wolf"],
    3: ["Ape", "Bison", "Black Bear", "Boar", "Cheetah", "Constrictor Snake", "Crocodile", "Dire Badger", "Dire Bat", "Dire Weasel", "Large Viper Snake", "Leopard", "Monitor Lizard", "Wolverine"],
    6: ["Brown Bear", "Dire Ape", "Dire Boar", "Dire Wolf", "Dire Wolverine", "Giant Crocodile", "Huge Viper Snake", "Lion", "Rhinoceros", "Tiger"],
    9: ["Dire Lion", "Polar Bear"],
  };
// ---- skills: [name, ability, used when…, anyone can try it, armor gets in the way] ----
const KNOW35 = { arcana: "Magic, spells and strange creatures.", architecture: "Buildings, bridges and fortresses.", dungeoneering: "Caves, oozes and life underground.", geography: "Lands, climate and people.", history: "Wars, kingdoms and founding tales.", local: "Legends, laws and the people around here.", nature: "Animals, plants, seasons and weather.", nobility: "Family trees, heraldry and royalty.", religion: "Gods, holy symbols and undead.", "the planes": "Other planes and those who live there." };
const SKL35 = [
  ["Appraise", "INT", "Guessing what something is worth.", 1], ["Balance", "DEX", "Walking on a ledge, a rope or ice.", 1, 1], ["Bluff", "CHA", "Lying convincingly, or feinting in a fight.", 1], ["Climb", "STR", "Getting up walls and cliffs.", 1, 1],
  ["Concentration", "CON", "Casting a spell when someone hurts or grabs you.", 1], ["Craft", "INT", "Making things. Pick a trade, such as weaponsmithing.", 1], ["Decipher Script", "INT", "Reading codes and forgotten writing."], ["Diplomacy", "CHA", "Persuading people and making peace.", 1],
  ["Disable Device", "INT", "Disarming traps and jamming locks."], ["Disguise", "CHA", "Looking like someone else.", 1], ["Escape Artist", "DEX", "Slipping out of ropes and grabs.", 1, 1], ["Forgery", "INT", "Faking documents, and spotting fakes.", 1], ["Gather Information", "CHA", "Asking around town for rumors.", 1],
  ["Handle Animal", "CHA", "Training and commanding animals."], ["Heal", "WIS", "First aid, and treating poison and disease.", 1], ["Hide", "DEX", "Staying out of sight.", 1, 1], ["Intimidate", "CHA", "Scaring someone into backing down.", 1], ["Jump", "STR", "Leaping over gaps.", 1, 1],
  ...Object.entries(KNOW35).map(([n, t]) => [`Knowledge (${n})`, "INT", t]),
  ["Listen", "WIS", "Hearing someone sneak up on you.", 1], ["Move Silently", "DEX", "Sneaking without a sound.", 1, 1], ["Open Lock", "DEX", "Picking locks."], ["Perform", "CHA", "Music, dance, acting or storytelling.", 1], ["Profession", "WIS", "Earning a living, such as sailor or herbalist."],
  ["Ride", "DEX", "Staying in the saddle.", 1], ["Search", "INT", "Finding traps, clues and secret doors.", 1], ["Sense Motive", "WIS", "Telling whether someone is lying.", 1], ["Sleight of Hand", "DEX", "Picking pockets and hiding things.", 0, 1], ["Spellcraft", "INT", "Recognizing a spell as it's cast."],
  ["Spot", "WIS", "Noticing hidden or far-off things.", 1], ["Survival", "WIS", "Finding food, your way, and tracks.", 1], ["Swim", "STR", "Staying afloat.", 1, 2], ["Tumble", "DEX", "Rolling past enemies without being hit.", 0, 1], ["Use Magic Device", "CHA", "Using wands and scrolls that aren't for you."], ["Use Rope", "DEX", "Tying knots and binding people.", 1],
];
const KN35 = Object.keys(KNOW35).map((n) => `Knowledge (${n})`);
// Class skills: [points a level, the skills, the ones to raise first]
const CSK35 = {
  Barbarian: [4, ["Climb", "Craft", "Handle Animal", "Intimidate", "Jump", "Listen", "Ride", "Survival", "Swim"], ["Listen", "Survival", "Climb", "Jump", "Intimidate"]],
  Bard: [6, ["Appraise", "Balance", "Bluff", "Climb", "Concentration", "Craft", "Decipher Script", "Diplomacy", "Disguise", "Escape Artist", "Gather Information", "Hide", "Jump", ...KN35, "Listen", "Move Silently", "Perform", "Profession", "Sense Motive", "Sleight of Hand", "Spellcraft", "Swim", "Tumble", "Use Magic Device"], ["Perform", "Diplomacy", "Bluff", "Concentration", "Use Magic Device", "Gather Information", "Spellcraft", "Listen", "Sense Motive", "Knowledge (local)"]],
  Cleric: [2, ["Concentration", "Craft", "Diplomacy", "Heal", "Knowledge (arcana)", "Knowledge (history)", "Knowledge (religion)", "Knowledge (the planes)", "Profession", "Spellcraft"], ["Concentration", "Knowledge (religion)", "Heal", "Spellcraft", "Diplomacy"]],
  Druid: [4, ["Concentration", "Craft", "Diplomacy", "Handle Animal", "Heal", "Knowledge (nature)", "Listen", "Profession", "Ride", "Spellcraft", "Spot", "Survival", "Swim"], ["Concentration", "Spot", "Listen", "Handle Animal", "Survival", "Knowledge (nature)", "Spellcraft"]],
  Fighter: [2, ["Climb", "Craft", "Handle Animal", "Intimidate", "Jump", "Ride", "Swim"], ["Climb", "Intimidate", "Jump", "Ride", "Swim"]],
  Monk: [4, ["Balance", "Climb", "Concentration", "Craft", "Diplomacy", "Escape Artist", "Hide", "Jump", "Knowledge (arcana)", "Knowledge (religion)", "Listen", "Move Silently", "Perform", "Profession", "Sense Motive", "Spot", "Swim", "Tumble"], ["Tumble", "Spot", "Listen", "Move Silently", "Hide", "Jump", "Balance"]],
  Paladin: [2, ["Concentration", "Craft", "Diplomacy", "Handle Animal", "Heal", "Knowledge (nobility)", "Knowledge (religion)", "Profession", "Ride", "Sense Motive"], ["Diplomacy", "Ride", "Sense Motive", "Concentration"]],
  Ranger: [6, ["Climb", "Concentration", "Craft", "Handle Animal", "Heal", "Hide", "Jump", "Knowledge (dungeoneering)", "Knowledge (geography)", "Knowledge (nature)", "Listen", "Move Silently", "Profession", "Ride", "Search", "Spot", "Survival", "Swim", "Use Rope"], ["Survival", "Spot", "Listen", "Hide", "Move Silently", "Knowledge (nature)", "Handle Animal", "Search", "Climb"]],
  Rogue: [8, ["Appraise", "Balance", "Bluff", "Climb", "Craft", "Decipher Script", "Diplomacy", "Disable Device", "Disguise", "Escape Artist", "Forgery", "Gather Information", "Hide", "Intimidate", "Jump", "Knowledge (local)", "Listen", "Move Silently", "Open Lock", "Perform", "Profession", "Search", "Sense Motive", "Sleight of Hand", "Spot", "Swim", "Tumble", "Use Magic Device", "Use Rope"], ["Hide", "Move Silently", "Search", "Disable Device", "Open Lock", "Spot", "Listen", "Tumble", "Bluff", "Use Magic Device", "Sleight of Hand", "Diplomacy"]],
  Sorcerer: [2, ["Bluff", "Concentration", "Craft", "Knowledge (arcana)", "Profession", "Spellcraft"], ["Concentration", "Spellcraft", "Bluff", "Knowledge (arcana)"]],
  Wizard: [2, ["Concentration", "Craft", "Decipher Script", ...KN35, "Profession", "Spellcraft"], ["Concentration", "Spellcraft", "Knowledge (arcana)", "Knowledge (the planes)", "Knowledge (history)", "Decipher Script"]],
};
// 5 ranks in the first give +2 on the others
const SYN35 = { Bluff: ["Diplomacy", "Intimidate", "Sleight of Hand"], "Handle Animal": ["Ride"], Jump: ["Tumble"], "Knowledge (arcana)": ["Spellcraft"], "Knowledge (local)": ["Gather Information"], "Knowledge (nobility)": ["Diplomacy"], "Sense Motive": ["Diplomacy"], Survival: ["Knowledge (nature)"], Tumble: ["Balance", "Jump"] };
// ---- feats: [name, kinds, what it does, what it needs] ----
// kinds: F a Fighter bonus feat, W a Wizard one, + can be taken again. A letter after ":" asks
// for one weapon (w any, m martial, x exotic), a skill (s) or a school (c)
const FEAT35 = [
  ["Acrobatic", "", "+2 on Jump and Tumble."], ["Agile", "", "+2 on Balance and Escape Artist."], ["Alertness", "", "+2 on Listen and Spot."], ["Animal Affinity", "", "+2 on Handle Animal and Ride."],
  ["Armor Proficiency (Light)", "", "Wear light armor without trouble."], ["Armor Proficiency (Medium)", "", "Wear medium armor without trouble.", "Armor Proficiency (Light)"], ["Armor Proficiency (Heavy)", "", "Wear heavy armor without trouble.", "Armor Proficiency (Medium)"],
  ["Athletic", "", "+2 on Climb and Swim."], ["Augment Summoning", "", "Creatures you summon get +4 Strength and Constitution.", "Spell Focus (Conjuration)"], ["Blind-Fight", "F", "Reroll misses against foes you can't see."],
  ["Brew Potion", "W", "Bottle your spells up to 3rd level.", "caster 3"], ["Cleave", "F", "When you drop a foe, attack another one next to you right away.", "STR 13, Power Attack"], ["Combat Casting", "", "+4 on Concentration to cast while threatened or grappled."],
  ["Combat Expertise", "F", "Trade up to 5 points of attack bonus for AC.", "INT 13"], ["Combat Reflexes", "F", "More attacks of opportunity: one for each point of your DEX modifier."], ["Craft Magic Arms and Armor", "W", "Make magic weapons, armor and shields.", "caster 5"],
  ["Craft Rod", "W", "Make magic rods.", "caster 9"], ["Craft Staff", "W", "Make magic staffs.", "caster 12"], ["Craft Wand", "W", "Make wands of spells up to 4th level.", "caster 5"], ["Craft Wondrous Item", "W", "Make all sorts of magic items.", "caster 3"],
  ["Deceitful", "", "+2 on Disguise and Forgery."], ["Deflect Arrows", "F", "Once a round, knock an arrow or bolt aside with a free hand.", "DEX 13, Improved Unarmed Strike"], ["Deft Hands", "", "+2 on Sleight of Hand and Use Rope."],
  ["Diehard", "", "Stay on your feet between −1 and −9 hit points.", "Endurance"], ["Diligent", "", "+2 on Appraise and Decipher Script."], ["Dodge", "F", "+1 AC against one foe you choose each turn.", "DEX 13"], ["Empower Spell", "W", "Half again as much damage or healing, from a spell slot two levels higher.", "spells"],
  ["Endurance", "", "+4 to hold your breath, march on or stand heat and cold, and sleep in medium armor."], ["Enlarge Spell", "W", "Double a spell's range, one level higher.", "spells"], ["Eschew Materials", "", "Cast without cheap material components.", "spells"],
  ["Exotic Weapon Proficiency", "F+:x", "Use one exotic weapon properly.", "BAB 1"], ["Extend Spell", "W", "Double how long a spell lasts, one level higher.", "spells"], ["Extra Turning", "+", "Turn or rebuke undead four more times a day.", "turning"],
  ["Far Shot", "F", "Shoot half again as far, or throw twice as far.", "Point Blank Shot"], ["Forge Ring", "W", "Make magic rings.", "caster 12"], ["Great Cleave", "F", "Cleave as often as you keep dropping foes.", "STR 13, BAB 4, Cleave"], ["Great Fortitude", "", "+2 on Fortitude saves."],
  ["Greater Spell Focus", "+:c", "Another +1 to the save DC of a school you focus on.", "Spell Focus"], ["Greater Spell Penetration", "", "Another +2 to beat spell resistance.", "Spell Penetration"], ["Greater Two-Weapon Fighting", "F", "A third attack with your off hand.", "DEX 19, BAB 11, Improved Two-Weapon Fighting"],
  ["Greater Weapon Focus", "F+:w", "Another +1 to hit with a weapon you focus on.", "Fighter 8, Weapon Focus"], ["Greater Weapon Specialization", "F+:w", "Another +2 damage with a weapon you specialize in.", "Fighter 12, Greater Weapon Focus, Weapon Specialization"], ["Heighten Spell", "W", "Cast a spell as if it were a higher level.", "spells"],
  ["Improved Bull Rush", "F", "Push foes back without opening yourself up, at +4.", "STR 13, Power Attack"], ["Improved Counterspell", "", "Counter a spell with any stronger one of the same school.", "spells"], ["Improved Critical", "F+:w", "Critical hits twice as often with one weapon.", "BAB 8"],
  ["Improved Disarm", "F", "Knock weapons away without opening yourself up, at +4.", "INT 13, Combat Expertise"], ["Improved Familiar", "", "Trade your familiar for a stranger, stronger one.", "familiar"], ["Improved Feint", "F", "Feint as a move instead of a whole action.", "INT 13, Combat Expertise"],
  ["Improved Grapple", "F", "Grab foes without opening yourself up, at +4.", "DEX 13, Improved Unarmed Strike"], ["Improved Initiative", "F", "+4 on initiative."], ["Improved Overrun", "F", "Run foes over at +4, and they can't step aside.", "STR 13, Power Attack"], ["Improved Precise Shot", "F", "Shoot past anything but total cover.", "DEX 19, BAB 11, Precise Shot"],
  ["Improved Shield Bash", "F", "Keep your shield's AC when you hit with it.", "Shield Proficiency"], ["Improved Sunder", "F", "Smash weapons and shields at +4.", "STR 13, Power Attack"], ["Improved Trip", "F", "Trip at +4, then attack the foe on the ground.", "INT 13, Combat Expertise"], ["Improved Turning", "", "Turn undead as if you were one level higher.", "turning"],
  ["Improved Two-Weapon Fighting", "F", "A second attack with your off hand, at −5.", "DEX 17, BAB 6, Two-Weapon Fighting"], ["Improved Unarmed Strike", "F", "Fight with your fists as if you were armed."], ["Investigator", "", "+2 on Gather Information and Search."], ["Iron Will", "", "+2 on Will saves."],
  ["Leadership", "", "Attract a loyal follower or two. Ask your DM first.", "level 6"], ["Lightning Reflexes", "", "+2 on Reflex saves."], ["Magical Aptitude", "", "+2 on Spellcraft and Use Magic Device."], ["Manyshot", "F", "Fire two arrows with one shot.", "DEX 17, BAB 6, Rapid Shot"],
  ["Martial Weapon Proficiency", "+:m", "Use one martial weapon properly."], ["Maximize Spell", "W", "Every die rolls its highest number, three levels higher.", "spells"], ["Mobility", "F", "+4 AC when moving past foes.", "DEX 13, Dodge"], ["Mounted Archery", "F", "Half the penalty for shooting from the saddle.", "Mounted Combat"],
  ["Mounted Combat", "F", "Once a round, save your mount from a hit with a Ride check. Needs a rank in Ride."], ["Natural Spell", "", "Cast spells while in Wild Shape.", "WIS 13, wild"], ["Negotiator", "", "+2 on Diplomacy and Sense Motive."], ["Nimble Fingers", "", "+2 on Disable Device and Open Lock."], ["Persuasive", "", "+2 on Bluff and Intimidate."],
  ["Point Blank Shot", "F", "+1 to hit and damage with ranged weapons within 30 ft."], ["Power Attack", "F", "Trade attack bonus for the same amount of damage, or double it with two hands.", "STR 13"], ["Precise Shot", "F", "No penalty for shooting into a melee.", "Point Blank Shot"], ["Quick Draw", "F", "Draw a weapon as a free action.", "BAB 1"],
  ["Quicken Spell", "W", "Cast a spell as a free action, four levels higher.", "spells"], ["Rapid Reload", "F", "Reload a crossbow faster."], ["Rapid Shot", "F", "One more shot a round, with all of them at −2.", "DEX 13, Point Blank Shot"], ["Ride-By Attack", "F", "Charge, strike and keep riding.", "Mounted Combat"], ["Run", "", "Run five times your speed."],
  ["Scribe Scroll", "W", "Write your spells on scrolls.", "caster 1"], ["Self-Sufficient", "", "+2 on Heal and Survival."], ["Shield Proficiency", "", "Use a shield without trouble."], ["Shot on the Run", "F", "Move before and after you shoot.", "DEX 13, BAB 4, Mobility, Point Blank Shot"], ["Silent Spell", "W", "Cast without a word, one level higher.", "spells"],
  ["Simple Weapon Proficiency", "", "Use every simple weapon properly."], ["Skill Focus", "+:s", "+3 with one skill."], ["Snatch Arrows", "F", "Catch the arrow you deflect, and throw things back.", "DEX 15, Deflect Arrows"], ["Spell Focus", "+:c", "+1 to the save DC of one school of magic.", "spells"], ["Spell Mastery", "W", "Prepare a few spells without your book.", "Wizard 1"],
  ["Spell Penetration", "", "+2 to beat spell resistance.", "spells"], ["Spirited Charge", "F", "Double damage on a mounted charge, or triple with a lance.", "Ride-By Attack"], ["Spring Attack", "F", "Move before and after a melee attack.", "DEX 13, BAB 4, Mobility"], ["Stealthy", "", "+2 on Hide and Move Silently."], ["Still Spell", "W", "Cast without moving your hands, one level higher.", "spells"],
  ["Stunning Fist", "F", "Stun a foe with your bare hands.", "DEX 13, WIS 13, BAB 8, Improved Unarmed Strike"], ["Toughness", "+", "+3 hit points."], ["Tower Shield Proficiency", "", "Use a tower shield without trouble.", "Shield Proficiency"], ["Track", "", "Follow tracks with Survival."], ["Trample", "F", "Ride foes down.", "Mounted Combat"],
  ["Two-Weapon Defense", "F", "+1 AC while fighting with two weapons.", "DEX 15, Two-Weapon Fighting"], ["Two-Weapon Fighting", "F", "Fight with a weapon in each hand at a much smaller penalty.", "DEX 15"], ["Weapon Finesse", "F", "Use DEX instead of STR to hit with light weapons, rapiers, whips and spiked chains.", "BAB 1"],
  ["Weapon Focus", "F+:w", "+1 to hit with one weapon.", "BAB 1"], ["Weapon Specialization", "F+:w", "+2 damage with a weapon you focus on.", "Fighter 4, Weapon Focus"], ["Whirlwind Attack", "F", "Hit every foe in reach with one full attack.", "DEX 13, INT 13, BAB 4, Combat Expertise, Spring Attack"], ["Widen Spell", "W", "Double a spell's area, three levels higher.", "spells"],
];
// Feats that add to two skills
const PLUS35 = Object.fromEntries(FEAT35.map(([n, , t]) => [n, /^\+2 on ([\w ]+) and ([\w ]+)\.$/.exec(t)]).filter(([, m]) => m && !/saves/.test(m[0])).map(([n, m]) => [n, m.slice(1)]));
const RECF35 = {
  Barbarian: ["Power Attack", "Cleave", "Improved Initiative", "Weapon Focus", "Great Cleave", "Iron Will", "Toughness"], Bard: ["Weapon Finesse", "Improved Initiative", "Combat Casting", "Skill Focus", "Persuasive", "Iron Will", "Spell Focus"],
  Cleric: ["Combat Casting", "Extra Turning", "Improved Initiative", "Spell Focus", "Lightning Reflexes", "Craft Wondrous Item", "Power Attack"], Druid: ["Combat Casting", "Natural Spell", "Spell Focus", "Augment Summoning", "Improved Initiative", "Dodge", "Alertness"],
  Fighter: ["Power Attack", "Cleave", "Weapon Focus", "Weapon Specialization", "Improved Initiative", "Great Cleave", "Point Blank Shot", "Improved Critical", "Greater Weapon Focus", "Iron Will", "Blind-Fight", "Lightning Reflexes", "Greater Weapon Specialization", "Improved Sunder", "Improved Bull Rush", "Precise Shot"],
  Monk: ["Stunning Fist", "Deflect Arrows", "Improved Trip", "Dodge", "Weapon Finesse", "Mobility", "Improved Initiative", "Spring Attack", "Weapon Focus", "Iron Will", "Toughness"], Paladin: ["Power Attack", "Mounted Combat", "Weapon Focus", "Cleave", "Improved Initiative", "Ride-By Attack", "Extra Turning"],
  Ranger: ["Point Blank Shot", "Precise Shot", "Weapon Focus", "Improved Initiative", "Dodge", "Iron Will", "Improved Critical"], Rogue: ["Improved Initiative", "Weapon Finesse", "Dodge", "Mobility", "Two-Weapon Fighting", "Stealthy", "Nimble Fingers"],
  Sorcerer: ["Combat Casting", "Spell Focus", "Improved Initiative", "Toughness", "Spell Penetration", "Empower Spell", "Greater Spell Focus"], Wizard: ["Spell Focus", "Improved Initiative", "Combat Casting", "Craft Wand", "Extend Spell", "Empower Spell", "Spell Penetration", "Greater Spell Focus", "Craft Wondrous Item", "Toughness"],
};
// ---- weapons: [damage, type, S strength / D dexterity / F light enough for Weapon Finesse, critical, tags] ----
// tags: s simple, m martial, x exotic; l light, t thrown, 2 two-handed, r ranged, b bow, o off-hand friendly double weapon
const W35 = `Club|1d6|bludgeoning|S|×2|st|0|10;Dagger|1d4|piercing|F|19–20/×2|slt|2|10;Light Mace|1d6|bludgeoning|F|×2|sl|5;Heavy Mace|1d8|bludgeoning|S|×2|s|12;Morningstar|1d8|bludgeoning|S|×2|s|8;Quarterstaff|1d6|bludgeoning|S|×2|s2|0;Shortspear|1d6|piercing|S|×2|st|1|20;Spear|1d8|piercing|S|×3|st2|2|20;Longspear|1d8|piercing|S|×3|s2|5;Sickle|1d6|slashing|F|×2|sl|6;Dart|1d4|piercing|D|×2|srt|0.5|20;Javelin|1d6|piercing|D|×2|srt|1|30;Sling|1d4|bludgeoning|D|×2|srt|0|50;Light Crossbow|1d8|piercing|D|19–20/×2|sr2|35|80;Heavy Crossbow|1d10|piercing|D|19–20/×2|sr2|50|120;Throwing Axe|1d6|slashing|F|×2|mlt|8|10;Light Hammer|1d4|bludgeoning|F|×2|mlt|1|20;Handaxe|1d6|slashing|F|×3|ml|6;Kukri|1d4|slashing|F|18–20/×2|ml|8;Light Pick|1d4|piercing|F|×4|ml|4;Sap|1d6|nonlethal|F|×2|ml|1;Shortsword|1d6|piercing|F|19–20/×2|ml|10;Battleaxe|1d8|slashing|S|×3|m|10;Flail|1d8|bludgeoning|S|×2|m|8;Longsword|1d8|slashing|S|19–20/×2|m|15;Heavy Pick|1d6|piercing|S|×4|m|8;Rapier|1d6|piercing|F|18–20/×2|m|20;Scimitar|1d6|slashing|S|18–20/×2|m|15;Trident|1d8|piercing|S|×2|mt|15|10;Warhammer|1d8|bludgeoning|S|×3|m|12;Falchion|2d4|slashing|S|18–20/×2|m2|75;Glaive|1d10|slashing|S|×3|m2|8;Greataxe|1d12|slashing|S|×3|m2|20;Greatclub|1d10|bludgeoning|S|×2|m2|5;Heavy Flail|1d10|bludgeoning|S|19–20/×2|m2|15;Greatsword|2d6|slashing|S|19–20/×2|m2|50;Guisarme|2d4|slashing|S|×3|m2|9;Halberd|1d10|slashing|S|×3|m2|10;Lance|1d8|piercing|S|×3|m2|10;Ranseur|2d4|piercing|S|×3|m2|10;Scythe|2d4|slashing|S|×4|m2|18;Shortbow|1d6|piercing|D|×3|mr2b|30|60;Composite Shortbow|1d6|piercing|D|×3|mr2b|75|70;Longbow|1d8|piercing|D|×3|mr2b|75|100;Composite Longbow|1d8|piercing|D|×3|mr2b|100|110;Kama|1d6|slashing|F|×2|xl|2;Nunchaku|1d6|bludgeoning|F|×2|xl|2;Sai|1d4|bludgeoning|F|×2|xlt|1|10;Siangham|1d6|piercing|F|×2|xl|3;Bastard Sword|1d10|slashing|S|19–20/×2|x|35;Dwarven Waraxe|1d10|slashing|S|×3|x|30;Whip|1d3|nonlethal|F|×2|x|1;Spiked Chain|2d4|piercing|F|×2|x2|25;Dwarven Urgrosh|1d8|slashing|S|×3|x2|50;Orc Double Axe|1d8|slashing|S|×3|x2|60;Two-Bladed Sword|1d8|slashing|S|19–20/×2|x2|100;Dire Flail|1d8|bludgeoning|S|×2|x2|90;Hand Crossbow|1d4|piercing|D|19–20/×2|xr|100|30;Shuriken|1d2|piercing|D|×2|xrt|0.2|10`;
// ---- armor: [price, AC, most DEX that counts, kind, 0, 0, check penalty, spell failure %] ----
const ARMOR35 = {
  "Padded Armor": [5, 11, 8, "light", 0, 0, 0, 5], "Leather Armor": [10, 12, 6, "light", 0, 0, 0, 10], "Studded Leather": [25, 13, 5, "light", 0, 0, -1, 15], "Chain Shirt": [100, 14, 4, "light", 0, 0, -2, 20],
  "Hide Armor": [15, 13, 4, "medium", 0, 0, -3, 20], "Scale Mail": [50, 14, 3, "medium", 0, 0, -4, 25], Chainmail: [150, 15, 2, "medium", 0, 0, -5, 30], Breastplate: [200, 15, 3, "medium", 0, 0, -4, 25],
  "Splint Mail": [200, 16, 0, "heavy", 0, 0, -7, 40], "Banded Mail": [250, 16, 1, "heavy", 0, 0, -6, 35], "Half-Plate": [600, 17, 0, "heavy", 0, 0, -7, 40], "Full Plate": [1500, 18, 1, "heavy", 0, 0, -6, 35],
};
const SHIELD35 = { Buckler: [15, 1, -1, 5], "Light Wooden Shield": [3, 1, -1, 5], "Light Steel Shield": [9, 1, -1, 5], "Heavy Wooden Shield": [7, 2, -2, 15], "Heavy Steel Shield": [20, 2, -2, 15], "Tower Shield": [30, 4, -10, 50, 2] };
const GOODS35 = {
  Backpack: [2, "🎒", "Carries everything else."], Bedroll: [0.1, "🏕", "A night's sleep on the road."], "5 Days of Rations": [2.5, "🎒", "Dried food for the trail."], Waterskin: [1, "🎒", "Half a gallon of water."], "Hempen Rope": [1, "🧗", "50 feet."], "Silk Rope": [10, "🧗", "50 feet, lighter and stronger."], "Grappling Hook": [1, "🧗", "For getting over walls."],
  "10 Torches": [0.1, "🔥", "Each burns for an hour."], "Hooded Lantern": [7, "🕯", "Bright light for 30 ft."], "Flint and Steel": [1, "🔥", "Lights a fire."], Sunrod: [2, "☀", "Six hours of light without fire."], Crowbar: [2, "🔨", "+2 to force things open."], Caltrops: [1, "💢", "Spikes that slow pursuers down."],
  "Holy Symbol": [1, "☀", "Clerics and Paladins need one for their magic."], "Spell Component Pouch": [5, "🧪", "The small things spells need."], Spellbook: [15, "📖", "Holds a Wizard's spells."], "Musical Instrument": [5, "🪕", "The one you play."], "Holly and Mistletoe": [0, "🌿", "A Druid's focus."],
  "Thieves' Tools": [30, "🗝", "For locks and traps."], "Healer's Kit": [50, "💚", "+2 on Heal checks, ten uses."], "Climber's Kit": [80, "🧗", "+2 on Climb checks."], "Disguise Kit": [50, "🎭", "+2 on Disguise checks, ten uses."],
  "20 Arrows": [1, "🏹", "For any bow."], "10 Bolts": [1, "🏹", "For a crossbow."], "10 Sling Bullets": [0.1, "Sling", "For a sling."], "Alchemist's Fire": [20, "🔥", "Throw it: 1d6 fire, and 1d6 more next round."], "Holy Water": [25, "🔋", "Burns undead and fiends: 2d4."], Antitoxin: [50, "🧪", "+5 against poison for an hour."], "Tanglefoot Bag": [50, "🧪", "Glues a foe in place."],
  "Potion of Cure Light Wounds": [50, "🔋", "Heals 1d8 + 1."],
};
const PACK35 = "Backpack, Bedroll, 5 Days of Rations, Waterskin, Flint and Steel, 10 Torches",
  kit35 = (t, l, ac, w, g) => [t, `${l}, ${PACK35}`, ac, w, g];
const EQ35 = {
  Barbarian: { k: [kit35("Standard kit", "Studded Leather, Greataxe, 4 Javelins, Hempen Rope", [13, 5, 0], ["Greataxe", "Javelin"], 43), kit35("Shield kit", "Hide Armor, Heavy Wooden Shield, Battleaxe, 2 Handaxes", [13, 4, 2], ["Battleaxe", "Handaxe"], 49)] },
  Bard: { k: [kit35("Standard kit", "Studded Leather, Rapier, Dagger, Light Crossbow, 10 Bolts, Musical Instrument", [13, 5, 0], ["Rapier", "Light Crossbow", "Dagger"], 5)] },
  Cleric: { k: [kit35("Standard kit", "Scale Mail, Heavy Wooden Shield, Heavy Mace, Light Crossbow, 10 Bolts, Holy Symbol", [14, 3, 2], ["Heavy Mace", "Light Crossbow"], 12)] },
  Druid: { k: [kit35("Standard kit", "Leather Armor, Light Wooden Shield, Scimitar, Sling, 10 Sling Bullets, Holly and Mistletoe", [12, 6, 1], ["Scimitar", "Sling"], 15)] },
  Fighter: { k: [kit35("Two-handed kit", "Scale Mail, Greatsword, Shortbow, 20 Arrows", [14, 3, 0], ["Greatsword", "Shortbow"], 12), kit35("Shield kit", "Scale Mail, Heavy Steel Shield, Longsword, 3 Javelins, Dagger", [14, 3, 2], ["Longsword", "Javelin", "Dagger"], 53), kit35("Archer kit", "Studded Leather, Longbow, 20 Arrows, Shortsword", [13, 5, 0], ["Longbow", "Shortsword"], 32)] },
  Monk: { k: [["Standard kit", `Quarterstaff, Sling, 10 Sling Bullets, 2 Shurikens, ${PACK35}`, [10, 99, 0], ["Quarterstaff", "Sling", "Shuriken"], 5]] },
  Paladin: { k: [kit35("Standard kit", "Scale Mail, Heavy Steel Shield, Longsword, Lance, 3 Javelins, Holy Symbol", [14, 3, 2], ["Longsword", "Lance", "Javelin"], 44)] },
  Ranger: { k: [kit35("Archer kit", "Studded Leather, Longbow, 20 Arrows, Longsword, Dagger", [13, 5, 0], ["Longbow", "Longsword", "Dagger"], 25), kit35("Two-blade kit", "Studded Leather, Longsword, Shortsword, Shortbow, 20 Arrows", [13, 5, 0], ["Longsword", "Shortsword", "Shortbow"], 62)] },
  Rogue: { k: [kit35("Standard kit", "Leather Armor, Rapier, Shortbow, 20 Arrows, Dagger, Thieves' Tools", [12, 6, 0], ["Rapier", "Shortbow", "Dagger"], 25)] },
  Sorcerer: { k: [kit35("Standard kit", "Shortspear, Dagger, Light Crossbow, 10 Bolts, Spell Component Pouch", [10, 99, 0], ["Light Crossbow", "Shortspear", "Dagger"], 24)] },
  Wizard: { k: [kit35("Standard kit", "Quarterstaff, Dagger, Light Crossbow, 10 Bolts, Spell Component Pouch, Spellbook", [10, 99, 0], ["Light Crossbow", "Quarterstaff", "Dagger"], 10)] },
};
const EX35 = [
  ["The berserker", "Half-Orc", 0, "Soldier", "Barbarian", "Rages, shrugs off hits and refuses to go down."], ["The minstrel", "Half-Elf", 0, "Entertainer", "Bard", "Lifts the whole party's spirits with a song."], ["The healer", "Dwarf", 0, "Acolyte", "Cleric", "Tough, hard to kill and keeps the party on their feet."],
  ["The shapeshifter", "Gnome", 1, "Hermit", "Druid", "Never alone: an animal companion follows everywhere."], ["The tank", "Dwarf", 1, "Soldier", "Fighter", "Heavy blows, thick armor and more feats than anyone."], ["The martial artist", "Human", 0, "Wayfarer", "Monk", "Fast, hard to pin down and lands a flurry of blows."],
  ["The holy knight", "Human", 0, "Noble", "Paladin", "Shining armor, a loyal steed and evil to smite."], ["The hunter", "Elf", 2, "Guide", "Ranger", "Tracks prey and picks enemies off with a longbow."], ["The sneak", "Halfling", 0, "Criminal", "Rogue", "Quiet hands, sharp eyes and a knife in the dark."],
  ["The spark", "Halfling", 2, "Merchant", "Sorcerer", "Few spells, but plenty of them every day."], ["The scholar", "Elf", 0, "Sage", "Wizard", "A spellbook with an answer for everything."],
];
const REC35 = {
  B: ["Prestidigitation", "Detect Magic", "Light", "Mage Hand", "Read Magic", "Ghost Sound", "Cure Light Wounds", "Charm Person", "Sleep", "Hideous Laughter", "Glitterdust", "Invisibility", "Cure Moderate Wounds", "Suggestion", "Haste", "Good Hope", "Dispel Magic", "Confusion", "Dimension Door", "Invisibility, Greater", "Cure Critical Wounds", "Freedom of Movement"],
  C: ["Detect Magic", "Light", "Guidance", "Read Magic", "Create Water", "Resistance", "Bless", "Shield of Faith", "Command", "Divine Favor", "Spiritual Weapon", "Hold Person", "Bull's Strength", "Restoration, Lesser", "Aid", "Prayer", "Dispel Magic", "Searing Light", "Magic Circle against Evil", "Divine Power", "Freedom of Movement", "Death Ward", "Restoration", "Flame Strike", "Righteous Might", "Raise Dead", "True Seeing", "Heal", "Blade Barrier", "Dispel Magic, Greater"],
  D: ["Detect Magic", "Light", "Create Water", "Cure Minor Wounds", "Guidance", "Read Magic", "Entangle", "Produce Flame", "Cure Light Wounds", "Faerie Fire", "Longstrider", "Barkskin", "Flaming Sphere", "Bull's Strength", "Heat Metal", "Restoration, Lesser", "Call Lightning", "Cure Moderate Wounds", "Spike Growth", "Protection from Energy", "Flame Strike", "Ice Storm", "Cure Serious Wounds", "Dispel Magic", "Wall of Thorns", "Stoneskin", "Call Lightning Storm", "Cure Critical Wounds", "Fire Seeds", "Liveoak"],
  P: ["Bless Weapon", "Divine Favor", "Protection from Evil", "Cure Light Wounds", "Bull's Strength", "Resist Energy", "Shield Other", "Prayer", "Dispel Magic"],
  R: ["Entangle", "Longstrider", "Resist Energy", "Speak with Animals", "Barkskin", "Cat's Grace", "Cure Light Wounds", "Neutralize Poison", "Cure Moderate Wounds"],
  W: ["Detect Magic", "Light", "Mage Hand", "Ray of Frost", "Read Magic", "Prestidigitation", "Acid Splash", "Ghost Sound", "Magic Missile", "Mage Armor", "Shield", "Sleep", "Color Spray", "Identify", "Scorching Ray", "Invisibility", "Mirror Image", "Web", "Glitterdust", "Fireball", "Fly", "Haste", "Dispel Magic", "Lightning Bolt", "Dimension Door", "Black Tentacles", "Stoneskin", "Invisibility, Greater", "Polymorph", "Teleport", "Cone of Cold", "Wall of Force", "Cloudkill", "Disintegrate", "Chain Lightning", "Globe of Invulnerability"],
};
// ==== how it works ====
const race35 = () => SP[S.s].L[S.l[S.s] || 0] || {},
  small35 = () => SP[S.s].z == "Small",
  // the classes and their levels once you're level l: [["Fighter", 3], ["Wizard", 2]].
  // Levels are taken class by class, in the order they were added
  mix35 = (l = tot()) =>
    team().flatMap(([c, n]) => {
      const k = Math.min(n, l);
      l -= k;
      return k ? [[CL[c][0], k]] : [];
    }),
  // your level in one class (or several together), once you're level l
  at35 = (l, ...n) => mix35(l).reduce((t, [c, k]) => t + n.includes(c) * k, 0),
  in35 = (...n) => at35(tot(), ...n),
  // classes add up their base attack, each rounded down by itself
  base35 = (l) => mix35(l).reduce((t, [c, k]) => t + Math.floor(k * BAB35[c]), 0),
  // +6/+1: one more attack for every 5 points of base attack
  volley35 = (b, top = base35(), step = 5) => Array.from({ length: Math.max(1, Math.ceil(top / step)) }, (_, i) => sg(b - step * i)).join("/"),
  bab35 = () => volley35(base35()),
  // is this a…? With more than one class any of them will do, unless you're looking at just one
  is35 = (...n) => (LENS ? n.includes(cls()) : in35(...n) > 0),
  old30 = () => ED == 30, // the few places where 3.0 differs by a number
  great35 = () => in35("Barbarian") >= (old30() ? 15 : 11), // the bigger rage
  ban35 = () => O("ban").flatMap((n) => n.split(" and ")),
  scoreAt35 = (a, l) => scoreBefore(a, l + 1),
  modAt35 = (a, l) => Math.floor((scoreAt35(a, l) - 10) / 2);
const bon35 = () => (a) => ((SP[S.s].ab || {})[a] || 0) + ((race35().ab || {})[a] || 0);
function bonBox35() {
  const list = AB.map((a) => [a, bon35()(a)]).filter((x) => x[1]);
  return `<div class="abt"><div class="chips"><span class="k">${spName()} scores${q("Ability bonus")}</span>${list.map(([a, v]) => `<b>${sg(v)} ${a}</b>`).join(" ") || "No changes"}</div></div>`;
}
const rage35 = () => (S.rage ? (great35() ? 6 : 4) : 0),
  fin35 = (a) => Math.max(3, S.ab.s[a] + bon35()(a) + added(a) + 2 * (old30() && a == "CON" && O("fam")[0] == "Toad")) + (/STR|CON/.test(a) ? rage35() : 0);
// raging lifts your hit points along with your Constitution, and they go again when it ends
const rageHP = (d) => S.hp != null && (S.hp += d * tot() * (great35() ? 3 : 2));
// ---- what's worn ----
function suit35(o = myKit()) {
  const l = Object.keys(unpack(o[1] || ""));
  return { a: ARMOR[l.find((n) => ARMOR[n])], s: SHIELD[l.find((n) => SHIELD[n])] };
}
const bare35 = (o) => !suit35(o).a && !suit35(o).s;
// kind: "touch" (armor doesn't help) or "flat" (caught off guard)
function acOf35(o, kind) {
  const [suit, cap, shield] = o[2],
    dex = Math.min(md("DEX"), cap),
    monk = in35("Monk") && suit == 10 && !shield ? Math.max(0, md("WIS")) + Math.floor(in35("Monk") / 5) : 0,
    alert = in35("Barbarian") >= 2 || in35("Rogue") >= (old30() ? 3 : 4);
  return 10 + (kind == "touch" ? 0 : suit - 10 + shield) + (kind == "flat" && !alert ? Math.min(0, dex) : dex) + monk + small35() - 2 * !!S.rage;
}
const sure35 = () => SP[S.s].n == "Dwarf" && !old30(); // heavy armor doesn't slow them
function speed35() {
  const { a } = suit35(),
    base = SP[S.s].sp,
    heavy = a && a[3] == "heavy";
  return (a && a[3] != "light" && !sure35() ? (base == 30 ? 20 : 15) : base) + 10 * (in35("Barbarian") > 0 && !heavy) + (bare35() ? 10 * Math.floor(in35("Monk") / 3) : 0);
}
function maxHP35() {
  const con = md("CON");
  return mix35().reduce((t, [c, k], i) => t + (i ? 0 : Math.max(1, DIE35[c] + con)) + (k - !i) * Math.max(1, DIE35[c] / 2 + 1 + con), 0) + 3 * count35("Toughness") + 3 * (!old30() && O("fam")[0] == "Toad");
}
const baseSave35 = (a) => mix35().reduce((t, [c, k]) => t + (GOOD35[c].includes(a) ? 2 + Math.floor(k / 2) : Math.floor(k / 3)), 0),
  saveMod35 = (a) =>
    md(a) + baseSave35(a) + (SP[S.s].n == "Halfling") + 2 * hasFeat({ CON: "Great Fortitude", DEX: "Lightning Reflexes", WIS: "Iron Will" }[a]) + (in35("Paladin") >= (old30() ? 1 : 2) ? Math.max(0, md("CHA")) : 0) + (a == "WIS" ? rage35() / 2 : 0) + 2 * ((a == "CON" && O("fam")[0] == "Rat") || (a == "DEX" && O("fam")[0] == "Weasel"));
// ---- feats ----
// Every feat this character gets to pick: { id, l level, k which feats it can be, t title }
const slots35 = () => {
  const out = [];
  for (let l = 1; l <= tot(); l++) {
    // the class this level went to, and which level of it that was
    const [c, k] = mix35(l).at(-1);
    if (l == 1 && SP[S.s].n == "Human") out.push({ id: "a0", l, t: "Human feat" });
    if (l == 1 || l % 3 == 0) out.push({ id: "a" + l, l, t: `Level ${l} feat` });
    if (c == "Fighter" && (k == 1 || k % 2 == 0)) out.push({ id: "a" + (20 + k), l, k: "F", t: `Level ${k} Fighter feat` });
    if (c == "Wizard" && k % 5 == 0) out.push({ id: "a" + (40 + k), l, k: "W", t: `Level ${k} Wizard feat` });
    if (c == "Monk" && MONK35[k]) out.push({ id: "a" + (60 + k), l, k: MONK35[k], t: `Level ${k} Monk feat` });
  }
  return out;
};
const MONK35 = { 1: ["Stunning Fist", "Improved Grapple"], 2: ["Deflect Arrows", "Combat Reflexes"], 6: ["Improved Trip", "Improved Disarm"] },
  STYLE35 = { Archery: { 2: "Rapid Shot", 6: "Manyshot", 11: "Improved Precise Shot" }, "Two-weapon combat": { 2: "Two-Weapon Fighting", 6: "Improved Two-Weapon Fighting", 11: "Greater Two-Weapon Fighting" } };
// Feats the class simply has
const given35 = (l) =>
  mix35(l).flatMap(([c, k]) => [GIVEN35[c], c == "Ranger" && STYLE35[O("style")[0]]].flatMap((g) => Object.entries(g || {}).filter(([n]) => +n <= k).flatMap(([, n]) => n))).map((n) => SHORT35[n] || n);
const feats35 = () => slots35().filter((s) => O(s.id)[0]).map((s) => [s.id, O(s.id)[0]]),
  // [name, what it's for], up to (not including) one of the slots
  had35 = (stop, l) => {
    const all = slots35(),
      i = stop ? all.findIndex((s) => s.id == stop) : 99;
    return [...given35(l).map((n) => [n]), ...(O("dwar")[0] ? [["Weapon Focus", O("dwar")[0]]] : []), ...all.slice(0, i).filter((s) => O(s.id)[0]).map((s) => [O(s.id)[0], O(s.id + "x")[0]])];
  },
  count35 = (n, x) => had35().filter((f) => f[0] == n && (!x || f[1] == x)).length;
const caster35 = ([c, k]) => ((DAY35[c] || [])[k - 1] ? (["Paladin", "Ranger"].includes(c) ? Math.floor(k / 2) : k) : 0),
  // caster level: classes don't add up, so the best one counts
  casts35 = (l) => Math.max(0, ...mix35(l).map(caster35));
// Does it have what a feat needs, at the level it's picked?
function meets35(need, l, had) {
  if (!need) return true;
  return need.split(", ").every((r) => {
    const [, w, n] = /^(\S+) (\d+)$/.exec(r) || [];
    if (AB.includes(w)) return scoreAt35(w, l) >= n;
    if (w == "BAB") return base35(l) >= n;
    if (w == "caster") return casts35(l) >= n;
    if (w == "level") return l >= n;
    if (w) return at35(l, w) >= n;
    if (r == "spells") return casts35(l) > 0;
    if (r == "turning") return at35(l, "Cleric") > 0 || at35(l, "Paladin") >= (old30() ? 3 : 4);
    if (r == "familiar") return at35(l, "Sorcerer", "Wizard") > 0;
    if (r == "wild") return at35(l, "Druid") >= 5;
    const [, f, x] = /^(.+) \((\w+)\)$/.exec(r) || [];
    return had.some((h) => h[0] == r || (h[0] == f && h[1] == x));
  });
}
// Feats about a weapon you already focus on, or a school you do
const after35 = { "Greater Weapon Focus": "Weapon Focus", "Weapon Specialization": "Weapon Focus", "Greater Weapon Specialization": "Weapon Specialization", "Greater Spell Focus": "Spell Focus" },
  arms35 = () => [...Object.keys(WPN).filter(wields35), "Unarmed Strike"];
// ---- the picks ----
function choices35() {
  const all1 = mix35().map((m) => m[0]),
    lv = tot(),
    x = SP[S.s],
    kit = myKit()[3],
    out = [],
    add = (id, t, n, opts, rec, why) => {
      opts = opts.map((o) => (Array.isArray(o) ? o : [o, ""]));
      n = Math.min(n, opts.length);
      if (n > 0) out.push({ id, t, n, opts, rec: rec || [], why: why || "" });
    },
    // of two that shut each other out, the one picked first stays
    clash = (n) => {
      const p = O("dom"),
        i = p.indexOf(SIDE35[n]?.[1]);
      if (i >= 0 && !(p.includes(n) && p.indexOf(n) < i)) return true;
      // your other classes can rule an alignment out as well
      return multi() && SIDE35[n] && !aligns35([...p.slice(0, p.includes(n) ? p.indexOf(n) : 9), n], []).length;
    };
  const own = [...x.lg, ...(race35().lg || [])],
    more = all1.flatMap((c) => ({ Cleric: ["Abyssal", "Celestial", "Infernal"], Druid: ["Sylvan"], Wizard: ["Draconic"] })[c] || []);
  add("blang", "Bonus languages", Math.max(0, modAt35("INT", 1)), TONGUES35.filter((l) => !own.includes(l) && (!x.lb || x.lb.includes(l) || more.includes(l))), [], `You already speak ${["Common", ...own].join(" and ")}. A quick mind picks up more: one for each point of your INT modifier.`);
  if (is35("Cleric")) {
    add("dom", "Domains", 2, Object.keys(DOM35).filter((n) => !clash(n)).map((n) => [n, DOM35[n][0]]), ["Healing", "Protection"], "What your god cares about. Each one gives a power, and an extra spell to prepare at every spell level.");
    if (O("dom").includes("War")) add("dwar", "War domain: your god's weapon", 1, Object.keys(WPN).filter((n) => WPN[n][4][0] != "x"), ["Longsword"], "You're trained with it and hit more easily. Ask your DM which one suits your god.");
    const side = O("dom").includes("Good") || is35("Paladin") ? 0 : O("dom").includes("Evil") ? 1 : null;
    add("chan", "The energy you channel", 1, [["Positive energy", "Swap prepared spells for cures, and drive undead away. Good Clerics always have this one."], ["Negative energy", "Swap prepared spells for inflict spells, and command undead. Evil Clerics always have this one."]].filter((_, i) => side == null || i == side), ["Positive energy"]);
  }
  const wild = beasts35();
  if (wild) add("comp", "Animal companion", 1, wild.map((n) => [n, pet35(n).replace(/ Special:.*/, "")]), ["Wolf", "Riding Dog"], "It obeys you, and grows stronger as you do. The numbers are for your level.");
  if (is35("Sorcerer", "Wizard")) add("fam", "Familiar", 1, Object.entries(FAM35).map(([n, t]) => [n, `You get ${t}.`]), [is35("Wizard") ? "Owl" : "Cat"], "It takes a day and 100 GP to call one.");
  if (is35("Wizard")) {
    add("school", "School of magic", 1, [["Every school", "Learn anything you like."], ...Object.entries(SCHOOL35).map(([n, [, t]]) => [n, t])], ["Every school"], "Specialists prepare one more spell of their school at every spell level, but can never learn the schools they give up.");
    const s = O("school")[0];
    if (SCHOOL35[s]) add("ban", "Schools you give up", s == "Divination" || old30() ? 1 : 2, old30() ? banned30(s) : Object.keys(SCHOOL35).filter((n) => n != s && n != "Divination").map((n) => [n, SCHOOL35[n][1]]), old30() ? ["Necromancy", "Enchantment", "Illusion", "Evocation"] : ["Necromancy", "Enchantment", "Illusion"]);
  }
  if (is35("Ranger")) {
    add("fav", "Favored enemies", upTo({ 1: 1, 5: 2, 10: 3 }, in35("Ranger")), FOES35, ["Undead", "Goblinoids", "Giants"], "Pick what your campaign has plenty of. The first one gets the biggest bonus.");
    if (in35("Ranger") >= 2) add("style", "Combat style", 1, [["Archery", "Rapid Shot, then Manyshot at level 6 and Improved Precise Shot at 11."], ["Two-weapon combat", "Two-Weapon Fighting, then its two improvements at levels 6 and 11."]], [kit.includes("Longbow") ? "Archery" : "Two-weapon combat"]);
  }
  if (in35("Rogue") >= 10) add("rsp", "Special ability", 1, RSP35, ["Improved Evasion"]);
  // ---- feats, and the ability raises between them ----
  const all = slots35(),
    raise = (l) => {
      const now = (a) => scoreBefore(a, l),
        best = [...pri().slice(0, 3)].find((a) => now(a) % 2) || pri()[0];
      add(`a${l}a`, `Level ${l}: +1 to an ability`, 1, AB.map((a) => [`+1 ${a}`, `${AN2[a][0]} ${now(a)} → ${now(a) + 1}`]), [`+1 ${best}`]);
    };
  let done = 0;
  for (const s of [...all, { l: 99 }]) {
    for (const l of [4, 8, 12]) if (l > done && l <= lv && l <= s.l) raise(l);
    done = Math.max(done, Math.min(s.l, 12));
    if (!s.id) break;
    const had = had35(s.id, s.l),
      times = (n) => had.filter((h) => h[0] == n).length,
      fits = ([n, kind, , need]) =>
        Array.isArray(s.k) ? s.k.includes(n) && !times(n) : (!s.k || kind.includes(s.k)) && (kind.includes("+") ? !after35[n] || times(after35[n]) > times(n) : !times(n)) && !(n == "Martial Weapon Proficiency" && times(SHORT35.M)) && meets35(need, s.l, had);
    const opts = FEAT35.filter(fits);
    add(s.id, s.t, 1, opts.map(([n, , t, need]) => [n, t + (need && !Array.isArray(s.k) ? ` Needs ${need35(need)}.` : "")]), (Array.isArray(s.k) ? s.k : all1.flatMap((c) => RECF35[c])).filter((n) => !times(n)), s.k == "F" ? "From the list of fighting feats." : s.k == "W" ? "A feat for magic or crafting." : "");
    const f = O(s.id)[0],
      [, kind = ""] = opts.find((o) => o[0] == f) || [],
      what = kind.split(":")[1],
      used = (n) => had.some((h) => h[0] == f && h[1] == n),
      mine = (n) => O(s.id + "x").includes(n),
      weapons = (tag) => Object.keys(WPN).filter((n) => WPN[n][4][0] == tag && (mine(n) || !wields35(n)));
    if (!what) continue;
    const base = after35[f] ? had.filter((h) => h[0] == after35[f]).map((h) => h[1]).filter(Boolean) : null;
    add(
      s.id + "x",
      `${f}: ${{ s: "skill", c: "school" }[what] || "weapon"}`,
      1,
      (base ? [...new Set(base)] : f == "Weapon Finesse" ? arms35().filter((n) => n == "Unarmed Strike" || WPN[n][2] == "F") : { w: arms35(), m: weapons("m"), x: weapons("x"), s: SKL.map((k) => [k[0], k[2]]), c: Object.entries(SCHOOL35).map(([n, [, t]]) => [n, t]) }[what]).filter((n) => !used([n].flat()[0])),
      { w: [...(is35("Monk") ? ["Unarmed Strike"] : []), ...kit], s: all1.flatMap((c) => CSK[c][2]), c: ["Evocation", "Conjuration", "Enchantment"] }[what] || ["Longsword", "Longbow", "Bastard Sword"],
    );
  }
  return out;
}
const need35 = (t) => t.replace("BAB ", "base attack +").replace(/caster (\d+)/, "caster level $1").replace("spells", "spellcasting").replace("wild", "Wild Shape").replace("turning", "Turn Undead").replace("familiar", "a familiar");
// ---- skills: points to spend, and ranks they buy ----
const HERB35 = ["Knowledge (nature)", "Survival"];
const class35 = () => {
    const d = O("dom");
    return [...mix35().flatMap(([c]) => CSK[c][1]), ...(d.includes("Knowledge") ? KN35 : []), ...(d.includes("Animal") || d.includes("Plant") ? ["Knowledge (nature)"] : []), ...(d.includes("Travel") ? [old30() ? "Wilderness Lore" : "Survival"] : []), ...(d.includes("Trickery") ? ["Bluff", "Disguise", "Hide"] : [])];
  },
  // a rank in another class's skill costs two points, and stops at half as many
  // ponytail: with a mix, one of your classes having it is enough. By the book that counts for
  // the points from that class only, which would take a tally of points for every level
  price35 = (n, own = class35()) => (own.includes(n) ? 1 : 2),
  most35 = (n, own) => Math.floor((tot() + 3) / price35(n, own)),
  ranks35 = (n) => Math.floor(((S.ks.rk || {})[n] || 0) / price35(n)),
  points35 = () => {
    let t = 0;
    for (let l = 1; l <= tot(); l++) t += (Math.max(1, CSK[mix35(l).at(-1)[0]][0] + modAt35("INT", l)) + (SP[S.s].n == "Human")) * (l == 1 ? 4 : 1);
    return t;
  };
function skFix35() {
  let left = points35();
  const own = class35(),
    now = {};
  for (const [n, v] of Object.entries(S.ks.rk || {})) {
    const p = price35(n, own),
      r = SKL.some((s) => s[0] == n) ? Math.min(Math.floor(v / p), most35(n, own), Math.floor(left / p)) : 0;
    if (r > 0) (now[n] = r * p), (left -= r * p);
  }
  S.ks = { ...S.ks, rk: now };
  return Object.keys(now);
}
const left35 = () => points35() - Object.values(S.ks.rk || {}).reduce((a, b) => a + b, 0);
// Raise a few class skills as far as they go, best first
function recSkills35(rand) {
  const own = [...new Set(class35())],
    rest = [...own, ...SKL.map((s) => s[0]).filter((n) => !own.includes(n))],
    fav = mix35().map(([c]) => CSK[c][2]),
    // every class's favorites in turn
    order = [...new Set(rand ? [...shuffle(own), ...rest] : [...fav[0].flatMap((n, i) => fav.map((l) => l[i])).filter(Boolean), ...fav.flat(), ...rest])],
    now = {};
  let left = points35();
  for (const n of order) {
    const p = price35(n, own),
      r = Math.min(most35(n, own), Math.floor(left / p));
    if (r > 0) (now[n] = r * p), (left -= r * p);
  }
  S.ks = { ...S.ks, rk: now };
}
const check35 = () => {
  const { a, s } = suit35();
  return (a ? a[6] : 0) + (s ? s[2] : 0);
};
function skillMod35(n) {
  const row = SKL.find((s) => s[0] == n);
  if (!row) return 0;
  const [, a, , , heavy] = row,
    x = SP[S.s],
    twin = Object.keys(SYN35).filter((k) => SYN35[k].includes(n) && ranks35(k) >= 5).length,
    feat = feats35().reduce((t, [id, f]) => t + 2 * !!(PLUS35[f] || []).includes(n) + (old30() ? 2 : 3) * (f == "Skill Focus" && O(id + "x")[0] == n), 0),
    fast = n == "Jump" && !old30() ? (speed35() < 30 ? -6 * Math.ceil((30 - speed35()) / 10) : 4 * Math.floor((speed35() - 30) / 10)) : 0;
  return md(a) + ranks35(n) + ((x.sk || {})[n] || 0) + ((race35().sk || {})[n] || 0) + 4 * (n == "Hide" && small35()) + 2 * twin + feat + fast + check35() * (heavy || 0) + (old30() ? 2 : 3) * (FAMSK35[O("fam")[0]] == n) + 2 * (!old30() && is35("Druid") && HERB35.includes(n));
}
const usable35 = ([n, , , any]) => !!any || ranks35(n) > 0,
  skillKey35 = () => `<p class="key">● You have ranks in it.<br>Everything is already in the numbers${check35() ? `, with ${check35()} for your armor` : ""}. Skills you'd need training for are left out.</p>`;
function rankRow() {
  skFix35();
  const n = left35(),
    own = class35(),
    // nothing left to buy with what's over? Then it's done
    open = SKL.some(([s]) => ranks35(s) < most35(s, own) && price35(s, own) <= n);
  return { id: "skills", t: "Skills", v: Object.keys(S.ks.rk).map((k) => `${k} ${ranks35(k)}`).join(", "), left: n && open ? [many(n, "skill point")] : [], draw: rankPage };
}
function rankPage() {
  const own = class35(),
    left = left35(),
    all = S.rkall,
    list = SKL.filter(([n, a, t]) => (all || own.includes(n) || ranks35(n)) && hits(n, a, t)).sort((x, y) => own.includes(y[0]) - own.includes(x[0]) || x[0].localeCompare(y[0])),
    card = ([n, a, t, any]) => {
      const r = ranks35(n);
      return `<div class="sc rk ${r ? "on" : ""}"><div class="sh"><b>${n}</b><em>${mix35().some(([c]) => CSK[c][2].includes(n)) ? "★ " : ""}${sg(skillMod(n))}</em></div><p>${t}</p><div class="inf">${a} · ${own.includes(n) ? "class skill" : "2 points a rank"}${any ? "" : " · needs a rank"}</div><div class="sp"><button data-rk="${esc(n)}" data-by="-1" aria-label="Lower ${esc(n)}" ${r ? "" : "disabled"}>−</button><span>${r}/${most35(n, own)}</span><button data-rk="${esc(n)}" data-by="1" aria-label="Raise ${esc(n)}" ${r < most35(n, own) && price35(n, own) <= left ? "" : "disabled"}>+</button></div></div>`;
    };
  return {
    body: `<div class="tools">${find("skills")}<div class="row"><span class="pill">${left} of ${points35()} points left</span><button class="nav" id="rcr">★ Recommended</button><button class="nav" id="clr">Clear</button></div></div><div class="tools"><div class="chips"><button class="chip ${all ? "" : "on"}" data-rka="" aria-pressed="${!all}">Class skills</button><button class="chip ${all ? "on" : ""}" data-rka="1" aria-pressed="${!!all}">All skills</button></div><p class="note">Every rank is +1. You get more points each level, and INT adds to them.${multi() ? " A skill is a class skill if any of your classes has it." : ""}</p></div><div class="sg" data-pages="rk">${list.map(card).join("") || `<p class="note none">No skills match “${esc(S.q)}”.</p>`}</div>`,
    on() {
      each("[data-rk]", ({ rk: n, by }) => (S.ks = { ...S.ks, rk: { ...S.ks.rk, [n]: (ranks35(n) + +by) * price35(n, own) } }));
      each("[data-rka]", (d) => ((S.rkall = !!d.rka), (S.pg = {})));
      each("#rcr", () => recSkills35());
      each("#clr", () => (S.ks = { ...S.ks, rk: {} }));
    },
  };
}
// ---- fighting ----
const SMALLER35 = { "1d2": "1", "1d3": "1d2", "1d4": "1d3", "1d6": "1d4", "1d8": "1d6", "1d10": "1d8", "1d12": "1d10", "2d4": "1d6", "2d6": "1d10" };
let knows35 = (n) => {
  const t = WPN[n][4][0],
    f = given35();
  return (t == "s" && f.includes(SHORT35.S)) || ((t == "m" || (SP[S.s].n == "Dwarf" && !old30() && /^Dwarven/.test(n))) && f.includes(SHORT35.M)) || mix35().some(([c]) => (ARMS35[c] || []).includes(n)) || (SP[S.s].wp || []).includes(n);
};
const wields35 = (n) => knows35(n) || O("dwar").includes(n) || feats35().some(([id, f]) => /^(Exotic|Martial) Weapon/.test(f) && O(id + "x")[0] == n),
  // (in 3.0 only two-handed weapons need a smaller version)
  die35 = (d, tag = "") => (small35() && (!old30() || tag.includes("2")) ? SMALLER35[d] || d : d),
  fine35 = (n) => (old30() ? count35("Weapon Finesse", n) > 0 : hasFeat("Weapon Finesse")),
  // "1d8" and 3 -> "1d8+3"
  dmg35 = (d, plus) => (d == "1" ? String(Math.max(1, 1 + plus)) : d + (plus ? sg(plus) : ""));
// 3.0: a Monk's bare hands strike again for every 3 points of the base attack that being a
// Monk gives, or for every 5 of the whole like anyone else, whichever is more
const punch35 = (b) => {
  const m = Math.floor(in35("Monk") * 0.75);
  return old30() && m && Math.ceil(m / 3) >= Math.ceil(base35() / 5) ? volley35(b, m, 3) : volley35(b);
};
const flurry35 = () => {
  const L = in35("Monk"),
    off = L < 5 || old30() ? -2 : L < 9 ? -1 : 0,
    b = base35() + md(fine35("Unarmed Strike") && md("DEX") > md("STR") ? "DEX" : "STR") + small35() + count35("Weapon Focus", "Unarmed Strike") + off;
  return [...Array(L >= 11 && !old30() ? 2 : 1).fill(sg(b)), punch35(b)].join("/");
};
function attacks35(o = myKit()) {
  const str = md("STR"),
    b = base35(),
    size = +small35(),
    row = (n, dmg, type, st, crit, tag, range) => {
      const far = tag.includes("r"),
        fine = st == "F" && !far && fine35(n),
        special = (f) => count35(f, n),
        hit = b + size + (st == "D" ? md("DEX") : fine ? Math.max(str, md("DEX")) : str) + special("Weapon Focus") + special("Greater Weapon Focus") - 4 * !(n == "Unarmed Strike" || wields35(n)) + (SP[S.s].n == "Halfling" && (n == "Sling" || (far && tag.includes("t")))),
        // bows and crossbows don't get stronger with you; two hands on a weapon count half again
        plus = (far && !tag.includes("t") ? (tag.includes("b") ? Math.min(0, str) : 0) : tag.includes("2") && !far && str > 0 ? Math.floor(str * 1.5) : str) + 2 * special("Weapon Specialization") + 2 * special("Greater Weapon Specialization"),
        slow = /Crossbow/.test(n),
        hits = n == "Unarmed Strike" ? punch35(hit) : volley35(hit, b);
      return { n, hit, hits: hits.includes("/") && !slow ? hits : "", dmg: dmg35(dmg, plus), type, rng: `${range ? (far ? "" : "Melee or ") + range + " ft" : "Melee"}, crit ${crit}`, mas: "", fx: "" };
    },
    list = [...new Set(o[3])].filter((n) => WPN[n]).map((n) => row(n, die35(WPN[n][0], WPN[n][4]), WPN[n][1], WPN[n][2], WPN[n][3], WPN[n][4], RNG[n]));
  if (is35("Monk")) list.unshift(row("Unarmed Strike", upTo(small35() ? { 1: "1d4", 4: "1d6", 8: "1d8", 12: "1d10" } : { 1: "1d6", 4: "1d8", 8: "1d10", 12: "2d6" }, in35("Monk")), "bludgeoning", "F", "×2", "l"));
  else if (hasFeat("Improved Unarmed Strike")) list.push(row("Unarmed Strike", die35("1d3"), "bludgeoning", "F", "×2", "l"));
  return list;
}
const attackNote35 = () => {
  const n = Math.max(1, Math.ceil(base35() / 5)),
    off = 1 + hasFeat("Improved Two-Weapon Fighting") + hasFeat("Greater Two-Weapon Fighting");
  return [n > 1 ? `Stand still for a full attack to strike ${NUM[n].toLowerCase()} times, each at −5 more${old30() && is35("Monk") ? " (−3 unarmed)" : ""}. After a move, attack once.` : "One attack a turn.", is35("Monk") && `Flurry of Blows, unarmed: ${flurry35()}.`, hasFeat("Two-Weapon Fighting") && `A light weapon in your other hand attacks ${["", "once", "twice", "three times"][off]} more, with every attack at −2${old30() && !hasFeat("Ambidexterity") ? ", or −6 in that hand" : ""}.`].filter(Boolean).join(" ");
};
const vitals35 = () => {
  const kit = myKit();
  return `<section class="cbx"><h3>Dying</h3><p>0 HP: one action a turn.<br>−1 to −9 <span class="dot">○○○○○○○○○</span><br>You die at −10.</p></section>
<section class="cbx"><p>Base attack <b>${bab35()}</b><br>Grapple <b>${sg(base35() + md("STR") - 4 * small35() + 4 * hasFeat("Improved Grapple"))}</b><br>Touch AC <b>${acOf35(kit, "touch")}</b><br>Flat-footed AC <b>${acOf35(kit, "flat")}</b></p></section>`;
};
// ---- spells ----
// [level, how many a day], your ability's extra ones included
const daily35 = () => {
  const t = (DAY35[cls()] || [])[S.lv - 1] || "",
    a = (CAST35[cls()] || {}).a,
    score = a ? fin(a) : 0;
  return [...t].flatMap((n, l) => (n == "-" || score < 10 + l ? [] : [[l, +n + (l && md(a) >= l ? Math.floor((md(a) - l) / 4) + 1 : 0)]])).filter((x) => x[1]);
};
const open35 = () => is35("Bard", "Sorcerer"), // these cast anything they know, in any mix
  // Whose spell is it? A spell's level and strength depend on that. The class being looked
  // at, or else the one that knows it (FROM35: name -> which class, set by known35)
  whose35 = (r) => {
    if (r.by) return [r.by, in35(r.by)];
    if (LENS || !multi()) return [cls(), S.lv];
    const all = mix35(),
      has = ([c]) => CAST35[c] && r[17][CAST35[c].w] != null;
    return all[EYE ?? FROM35[r[0]]] || all.find(has) || all[0];
  },
  // a spell's level: your domain's, your class's, or the lowest anyone has it at
  level35 = (r) => {
    const [c] = whose35(r),
      d = r[16] && O("dom").find((n) => r[16][n]);
    if (d && c == "Cleric") return r[16][d];
    const w = (CAST35[c] || {}).w;
    return r[17][w] ?? Math.min(...Object.values(r[17]), ...Object.values(r[16] || {}));
  },
  // SPL35's columns become SPL's. What depends on your class or level is worked out when read
  spell35 = ([n, on, dom, range, type, dice, kind, conc, act, how, last, line, school, touch, half]) => {
    const at = Object.fromEntries([...on.matchAll(/([A-Z])(\d)/g)].map((m) => [m[1], +m[2]])),
      r = [n, 0, Object.keys(at).join(""), range, type, dice, kind, conc, act, how, last, line, school, 0, half, touch, dom, at],
      live = (i, get) => Object.defineProperty(r, i, { get, enumerable: true, configurable: true }),
      cl = () => Math.max(1, caster35(whose35(r))),
      feet = { Close: () => 25 + 5 * Math.floor(cl() / 2), Medium: () => 100 + 10 * cl(), Long: () => 400 + 40 * cl() }[range],
      each1 = /^(\d+) (rounds?|min|hrs?|days?)\/level/.exec(last);
    live(1, () => level35(r));
    if (typeof dice == "function") live(5, () => dice(cl()));
    if (feet) live(3, () => feet() + " ft");
    if (each1) live(10, () => last.replace(each1[0], `${each1[1] * cl()} ${each1[2].replace(/s$/, "")}${each1[1] * cl() > 1 && each1[2] != "min" ? "s" : ""}`));
    return r;
  };
// The same spell from two classes is two spells: "Bless" and "Bless (Paladin)"
let FROM35 = {};
const TWIN35 = {},
  raw35 = (n) => n.replace(/ \((\w+)\)$/, (m, c) => (CAST35[c] ? "" : m)),
  twin35 = (n) => {
    const one = raw35(n);
    if (one == n) return;
    if (!TWIN35[n]) {
      TWIN35[n] = spell35(SPL35.find((r) => r[0] == one));
      TWIN35[n][0] = n;
      TWIN35[n].by = / \((\w+)\)$/.exec(n)[1];
    }
    return TWIN35[n];
  };
// Clerics and Druids can turn any prepared spell into one of these
const swap35 = () => (is35("Cleric") ? (O("chan")[0] == "Negative energy" ? /Inflict .*Wounds/ : /Cure .*Wounds/) : is35("Druid") && !old30() ? /^Summon Nature's Ally/ : null);
function always35() {
  const out = [],
    add = (n, from, a, free) => spell(n) && out.push({ n, from, a, free }),
    top = maxSlot(),
    r = swap35(),
    w = (CAST35[cls()] || {}).w;
  if (SP[S.s].n == "Gnome") {
    add("Speak with Animals", spName(), "CHA", "free 1 a day");
    if (fin(old30() ? "INT" : "CHA") >= 10) for (const n of ["Dancing Lights", "Ghost Sound", "Prestidigitation"]) add(n, spName(), "CHA", "free 1 a day");
  }
  if (is35("Paladin")) add("Detect Evil", "Paladin", "WIS", "at will");
  if (r) for (const x of SPL) if (r.test(x[0]) && x[17][w] != null && x[17][w] <= top && daily35().some(([l]) => l == x[17][w])) add(x[0], "by swapping a prepared spell", "WIS", "swap");
  return out;
}
function srcs35() {
  const out = [],
    c = CAST35[cls()],
    day = Object.fromEntries(daily35());
  if (!c || !Object.keys(day).length) return out;
  const has = new Set(always35().filter((x) => x.free == "swap").map((x) => x.n)),
    top = Math.max(...Object.keys(day)),
    // per: how many of each level. dup: the same spell can be picked again
    push = (k, t, f, per, dup, lab, note, rec) => {
      const pool = SPL.filter(f);
      for (const l in per) per[l] = dup ? (pool.some((x) => x[1] == l) ? per[l] : 0) : Math.min(per[l], pool.filter((x) => x[1] == l).length);
      const s = Object.entries(per).reduce((n, [l, v]) => n + (+l && v), 0);
      if (s || per[0]) out.push({ k, t, w: c.w, open: open35(), f: (x) => per[x[1]] > 0 && f(x), c: per[0] || 0, s, per, dup, lab, a: c.a, note, rec, room: (sel, x) => (per[x[1]] || 0) - sel.filter((n) => lv(n) == x[1]).length });
    },
    on = (x) => x[17][c.w] != null && !has.has(x[0]) && !(cls() == "Sorcerer" && /^Wizard only/.test(x[11]));
  if (open35()) {
    const known = Object.fromEntries([...KNOWN35[cls()][S.lv - 1]].map((n, l) => [l, +n]).filter(([l]) => day[l]));
    push("cls", cls() + " spells", on, known, 0, "Spells known", "You know these for good, and can cast them in any mix.");
  } else if (cls() == "Wizard") {
    const ban = ban35().map((n) => SCHOOL35[n][0]),
      sch = (SCHOOL35[O("school")[0]] || [])[0],
      ok = (x) => on(x) && !ban.includes(x[12]),
      size = Math.max(1, 3 + modAt35("INT", 1)) + 2 * (S.lv - 1),
      mine = (x) => ok(x) && (!x[1] || (S.sel.book || []).includes(x[0])),
      first = sch ? [1, 2, 3, 4, 5, 6].flatMap((l) => (SPL.filter((x) => ok(x) && x[12] == sch && x[1] == l).find((x) => REC.W.includes(x[0])) || SPL.find((x) => ok(x) && x[12] == sch && x[1] == l) || []).slice(0, 1)) : [],
      top1 = Math.min(top, Math.ceil(S.lv / 2));
    out.push({
      k: "book", t: "Spellbook", w: "W", c: 0, s: size, lab: "Spellbook spells", a: "INT", rec: [...first, ...Array.from({ length: top1 }, (_, i) => REC.W.filter((n) => lv(n) == top1 - i).slice(0, 2)).flat(), ...REC.W],
      note: "Your book holds the spells you've learned, and you prepare some of them each day. Every cantrip is in it already.",
      f: (x) => x[1] > 0 && x[1] <= top1 && ok(x),
      // two new ones a level, so there's a limit to how many can be of the higher levels
      room: (sel, x) => Math.min(size - sel.length, ...Array.from({ length: Math.max(0, x[1] - 1) }, (_, i) => 2 * (S.lv - 2 * (i + 2) + 2) - sel.filter((n) => lv(n) >= i + 2).length)),
    });
    push("prep", "Prepared today", mine, { ...day }, 1, "Prepared spells", "Pick from your spellbook. To cast a spell twice, prepare it twice.");
    if (sch) push("spec", `${O("school")[0]} spells`, (x) => mine(x) && x[12] == sch, Object.fromEntries(Object.keys(day).map((l) => [l, 1])), 1, "Prepared spells", "One more a day at each level, from your own school.");
  } else {
    push("cls", cls() + " spells", on, { ...day }, 1, "Prepared spells", `You can change these every day. To cast a spell twice, prepare it twice.${is35("Cleric") ? ` ${O("chan")[0] == "Negative energy" ? "Inflict" : "Cure"} spells aren't here, because you can swap any of these for one.` : swap35() ? " You can swap any of these for a Summon Nature's Ally." : ""}`);
    if (cls() == "Cleric") push("dom", "Domain spells", (x) => x[1] && O("dom").some((d) => (x[16] || {})[d]), Object.fromEntries(Object.keys(day).filter(Number).map((l) => [l, 1])), 0, "Prepared spells", "One more a day at each level, from one of your domains.");
  }
  return out;
}
// Prepared spells are ticked off one by one; Bards and Sorcerers tick off their spells per day
function known35() {
  const m = new Map();
  FROM35 = {};
  // the name to use for class j's copy of a spell
  const call = (n, j = 0) => ((FROM35[n] ??= j) == j ? n : `${n} (${mix35()[j][0]})`);
  for (const x of always()) m.set(call(x.n, x.j), [call(x.n, x.j), x.a, x.from, x.free, x.j]);
  for (const a of srcs())
    if (bare(a.k) != "book")
      for (const n1 of S.sel[a.k] || []) {
        const n = call(n1, a.j),
          was = m.get(n) || [n, a.a, ["cls", "prep"].includes(bare(a.k)) ? "" : a.t, ""],
          more = +(/free (\d+) prepared/.exec(was[3]) || [0, 0])[1] + 1;
        m.set(n, [n, a.a, was[2], a.open ? was[3] : `free ${more} prepared${/swap/.test(was[3]) ? ", or swap" : ""}`, a.j]);
      }
  return [...m.values()].sort((x, y) => lv(x[0]) - lv(y[0]) || x[0].localeCompare(y[0]));
}
const swaps35 = (l, j = 0) => known35().filter((x) => lv(x[0]) == l && (x[4] || 0) == j && /prepared/.test(x[3]) && !as(j, () => S.sel.dom || []).includes(raw35(x[0]))).map((x) => [l, `Swap out ${x[0]}`, +/\d+/.exec(x[3])[0] - usedUp("Free " + x[0]), "Free " + x[0]]);
const focus35 = (z) => {
    const n = z && Object.keys(SCHOOL35).find((k) => SCHOOL35[k][0] == z[12]);
    return n ? (count35("Spell Focus", n) + count35("Greater Spell Focus", n)) * (old30() ? 2 : 1) + (!old30() && n == "Illusion" && SP[S.s].n == "Gnome") : 0;
  },
  touch35 = (a) => base35() + md(a) + small35();
// The full text on screen. On paper, as much as says what it does
function tune35(x, a0, short) {
  const z = info(x[0]);
  let t = STXT[raw35(x[0])] || z[11];
  if (short && t.length > 480) {
    const cut = t.slice(0, 480),
      end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(".\n"));
    t = cut.slice(0, end + 1) + " <i>The rest is in the rules.</i>";
  }
  return { add: 0, heal: 0, range: z[3], text: t };
}
// ---- animals: what you turn into, and who travels with you ----
const SIZE35 = { Fine: 8, Diminutive: 4, Tiny: 2, Small: 1, Medium: 0, Large: -1, Huge: -2 },
  half35 = (n) => Math.floor((n - 10) / 2),
  signed35 = (d, n) => (d == "1" ? String(Math.max(1, 1 + n)) : d + (n ? ` ${n < 0 ? "−" : "+"} ${Math.abs(n)}` : "")),
  // its attacks: the first at full strength, the others weaker
  bites35 = ([, , size, str, dex, , , , hits, bits], bab) =>
    hits.map(([n, many1, dice, type], i) => {
      const s = half35(str),
        plus = i ? Math.floor(s / 2) : hits.length == 1 && many1 == 1 && s > 0 ? Math.floor(s * 1.5) : s,
        to = bab + SIZE35[size] + (/finesse/.test(bits) ? Math.max(s, half35(dex)) : s) - 5 * !!i;
      return [`${many1 > 1 ? `${many1} ` : ""}${n}${many1 > 1 && !/s$/.test(n) ? "s" : ""}`.replace("Hoofs", "Hooves"), `${sg(to)} to hit, ${signed35(dice, plus)} ${type} damage.`];
    }),
  bits35 = (r) => (r[9] || "").replace(/,? ?weapon finesse/, "").replace(/^, /, "").replace(/^./, (c) => c.toUpperCase()),
  ac35 = (r) => 10 + SIZE35[r[2]] + half35(r[4]) + r[6],
  form35 = (r) => {
    const row = [r[0], r[1], r[2] + " animal", ac35(r), half35(r[3]), half35(r[4]), half35(r[5]), r[7], "", ""],
      bits = bits35(r);
    return Object.defineProperty(row, 9, { enumerable: true, get: () => [...bites35(r, base35()).map(([n, t]) => `<b>${n}.</b> ${t}`), bits && `<b>Special.</b> ${bits}.`].filter(Boolean).join(" ") });
  },
  formTouch35 = (b) => {
    const size = SIZE35[b[2].split(" ")[0]];
    return `${10 + size + b[5]} / ${b[3] - Math.max(0, b[5])}`;
  };
let canForm35, beasts35, pet35; // 3.0 has its own
const formN35 = () => (in35("Druid") >= 5 ? upTo({ 5: 4, 8: 6, 10: 8 }, in35("Druid")) : 0),
  bigEnough35 = (b) => ({ Small: 5, Medium: 5, Large: 8, Tiny: 11 }[b[2].split(" ")[0]] || 99) <= in35("Druid");
canForm35 = (b) => b[1] <= in35("Druid") && bigEnough35(b);
// Rangers count as Druids of half their level
const keeper35 = () => in35("Druid") + (in35("Ranger") >= 4 ? Math.floor(in35("Ranger") / 2) : 0);
beasts35 = () => keeper35() && Object.entries(COMP35).filter(([l]) => +l < keeper35()).flatMap((x) => x[1]);
// Someone else's animal: [extra hit dice, natural armor, strength, dexterity]
const grow35 = (r, [hd, na, st, dx]) => {
  const s = [...r];
  s[1] += hd;
  s[3] += st;
  s[4] += dx;
  s[6] += na;
  return s;
};
const show35 = (r, hp, bab) => {
  const bits = bits35(r);
  return `AC ${ac35(r)}, ${hp} HP, speed ${r[7]}. ${bites35(r, bab).map(([n, t]) => `${n}: ${t}`).join(" ")}${bits ? ` Special: ${bits.toLowerCase()}.` : ""}`;
};
const alone35 = (r) => show35(r, Math.floor(r[1] * 4.5) + r[1] * half35(r[5]) + 3 * r[10], Math.floor(r[1] * 0.75));
const WARPONY35 = ["Warpony", 2, "Medium", 15, 13, 14, 2, "40 ft", [["Hoof", 2, "1d3", "bludgeoning"]], "scent", 0],
  animal35 = (n) => (n == "Warpony" ? WARPONY35 : ANIMAL35.find((r) => r[0] == (n == "Snake" ? "Tiny Viper Snake" : n)));
pet35 = (n) => {
  const off = +Object.keys(COMP35).find((l) => COMP35[l].includes(n));
  return alone35(grow35(animal35(n), upTo({ 1: [0, 0, 0, 0], 3: [2, 2, 1, 1], 6: [4, 4, 2, 2], 9: [6, 6, 3, 3], 12: [8, 8, 4, 4] }, keeper35() - off)));
};
const friend35 = () => {
    const r = animal35(O("fam")[0]);
    return r ? show35(grow35(r, [0, Math.ceil(in35("Sorcerer", "Wizard") / 2), 0, 0]), Math.floor(maxHP() / 2), base35()) : "";
  },
  mount35 = () => alone35(grow35(animal35(small35() ? "Warpony" : "Heavy Warhorse"), upTo({ 5: [2, 4, 1, 0], 8: [4, 6, 2, 0], 11: [6, 8, 3, 0] }, in35("Paladin"))));
// ---- the sheet: how often things can be used, and texts with the numbers filled in ----
function uses35() {
  const cha = md("CHA"),
    monk = in35("Monk"),
    pal = in35("Paladin"),
    turn = Math.max(0, 3 + cha),
    dom = O("dom").flatMap((n) => [[n + " domain", DOMUSE35.includes(n) ? 1 : n == "Travel" ? in35("Cleric") : /^(Air|Earth|Fire|Water|Plant)$/.test(n) ? turn : 0]]);
  return {
    Rage: 1 + Math.floor(in35("Barbarian") / 4), "Bardic Music": in35("Bard"), "Smite Evil": old30() ? 1 : upTo({ 1: 1, 5: 2, 10: 3 }, pal), "Turn Undead": turn && turn + 4 * count35("Extra Turning"), "Rebuke Undead": turn && turn + 4 * count35("Extra Turning"),
    "Wild Shape": upTo({ 5: 1, 6: 2, 7: 3, 10: 4 }, in35("Druid")), "Lay on Hands": Math.max(0, pal * cha), "Remove Disease": Math.floor(pal / 3) - !old30(), "Wholeness of Body": 2 * monk, "Stunning Fist": Math.max(1, monk + Math.floor((tot() - monk) / 4)),
    "Abundant Step": 1, "Special Mount": 1, "Defensive Roll": 1, ...Object.fromEntries(dom.filter((d) => d[1])),
  };
}
function sayNow35() {
  const L = S.lv,
    cha = md("CHA"),
    dc = (a, l = L) => 10 + Math.floor(l / 2) + md(a),
    plus = (n) => (n ? ` ${n < 0 ? "−" : "+"} ${Math.abs(n)}` : ""),
    rage = great35() ? 6 : 4,
    con = md("CON") - rage35() / 2 + rage / 2,
    foe = (i) => (old30() ? O("fav").length - i : i ? 2 : 2 * upTo({ 1: 1, 5: 2, 10: 3 })),
    // Cleric and Paladin levels count together here
    holy = in35("Cleric") + Math.max(0, in35("Paladin") - (old30() ? 2 : 3)),
    heal = Math.max(0, L * cha),
    turn = (l) => `Roll 1d20${plus(cha)} to see how strong an undead you can reach, then 2d6${plus(l + cha)} for how many hit dice of them.`,
    neg = O("chan")[0] == "Negative energy";
  const out = {
    Rage: `+${rage} Strength and Constitution, +${rage / 2} on Will saves, −2 AC, for ${Math.max(1, 3 + con)} rounds. No spells or careful skills until it ends, and you're tired afterwards.`,
    "Trap Sense": `+${Math.floor(in35("Barbarian") / 3) + Math.floor(in35("Rogue") / 3)} on Reflex saves and AC against traps.`,
    "Damage Reduction": `Take ${Math.floor((L - 4) / 3)} less damage from every weapon or natural attack.`,
    "Bardic Knowledge": `Roll 1d20${plus(L + md("INT"))} to know a story about almost anything.`,
    "Bardic Music": `${L} song${L == 1 ? "" : "s"} a day, one for each of the powers below.`,
    Fascinate: `Hold ${1 + Math.floor((L - 1) / 3)} creature${L < 4 ? "" : "s"} within 90 ft spellbound. Your Perform check is what they have to beat on a Will save.`,
    "Inspire Courage": `Allies who hear you get +${upTo({ 1: 1, 8: 2 })} on attacks, weapon damage, and saves against fear and charms, until 5 rounds after you stop.`,
    Suggestion: `Plant an idea in the mind of someone you've fascinated: DC ${dc("CHA")} WILL save.`,
    "Inspire Greatness": `${L >= 12 ? "Two allies get" : "One ally gets"} 2d10 temporary hit points, +2 on attacks and +1 on Fortitude saves while you play.`,
    "Turn Undead": `${turn(holy)} Those run from you for 10 rounds, and much weaker ones are destroyed.`,
    "Rebuke Undead": `${turn(holy)} Those cower for 10 rounds, and much weaker ones obey you.`,
    "Spontaneous Casting": `Swap any prepared spell for ${neg ? "an inflict" : "a cure"} spell of the same level.`,
    "Wild Empathy": `Roll 1d20${plus(L + cha)} to calm or befriend an animal.`,
    "Wild Shape": `Turn into an animal of up to ${L} hit dice for ${L} hours. You heal ${tot()} hit points when you do.`,
    "Flurry of Blows": `On a full attack, strike ${L >= 11 ? "twice" : "once"} more. Unarmed: ${is35("Monk") ? flurry35() : ""}.`,
    "Greater Flurry": "",
    "Ki Strike": `Your fists count as magic${L >= 10 ? " and lawful" : ""} weapons.`,
    "Slow Fall": `Beside a wall, a fall counts as ${upTo({ 4: 20, 6: 30, 8: 40, 10: 50, 12: 60 })} ft shorter.`,
    "Wholeness of Body": `Heal yourself, up to ${2 * L} hit points a day.`,
    "Stunning Fist": `Say so before you hit unarmed: DC ${dc("WIS", tot())} FORT save or stunned for a round.`,
    "Abundant Step": "Once a day, step through space like Dimension Door.",
    "Smite Evil": `One attack against an evil creature gets ${sg(Math.max(0, cha))} to hit and +${L} damage.`,
    "Lay on Hands": heal ? `Heal by touch from a pool of ${heal} hit points a day. It also harms undead.` : "",
    "Remove Disease": `Cure a disease by touch, ${["", "once", "twice", "three times", "four times"][Math.floor(L / 3) - !old30()]} a week.`,
    "Favored Enemy": O("fav").map((n, i) => `+${foe(i)} against ${n.toLowerCase()}`).join(", ") + ": on damage, and on Bluff, Listen, Sense Motive, Spot and tracking.",
    "Sneak Attack": `${Math.ceil(L / 2)}d6 extra damage when your target is off guard or you're flanking it. Ranged only within 30 ft.`,
    "Special Ability": "",
    "School of Magic": SCHOOL35[O("school")[0]] ? `You specialize in ${O("school")[0].toLowerCase()}: one more spell a day at each level, and +2 on Spellcraft to learn them. You gave up ${ban35().join(" and ").toLowerCase()}.` : "",
  };
  return old30() ? { ...out, ...sayNow30() } : out;
}
const QUIET35 = new Set("Spellcasting|Domains|Fast Movement|Divine Grace|AC Bonus|Bonus Feats|Bonus Feat|Combat Style|Improved Combat Style|Combat Style Mastery|Weapon Specialization|Unarmed Strike|Nature Sense|Animal Companion|Familiar|Special Mount|Turn Undead|Plant Shape".split("|"));
function abilities35() {
  const told = new Set(),
    say = sayNow35(),
    x = SP[S.s],
    out = [],
    neg = O("chan")[0] == "Negative energy",
    add = (h, r) => (r = r.filter((y) => y && y[1])).length && out.push([h, r]),
    turn = Math.max(0, 3 + md("CHA")),
    feat = Object.fromEntries(FEAT35.map((f) => [f[0], f[2]])),
    { a, s } = suit35(),
    fail = (a ? a[7] : 0) + (s ? s[3] : 0),
    // what two classes both give is listed once
    fresh = (r) => r.filter((y) => y && !told.has(y[0]) && told.add(y[0]));
  every(() => {
    const say = sayNow35(),
      light = is35("Bard") && !old30() && (!a || a[3] == "light") && !s;
    add(`${cls()} features`, fresh([
      ...F[cls()].filter((f) => f[0] <= S.lv && !(old30() && SONG30[f[2]] > ranks35("Perform")) && (!QUIET35.has(f[2]) || f[2] == "Plant Shape")).map(([, , n, t]) => [n, say[n] ?? t]),
      F[cls()].some((f) => f[2] == "Turn Undead" && f[0] <= S.lv) && [neg ? "Rebuke Undead" : "Turn Undead", say[neg ? "Rebuke Undead" : "Turn Undead"]],
      ...(is35("Rogue") ? O("rsp") : []).map((n) => [n, RSP35.find((r) => r[0] == n)[1]]),
      fail && is35("Bard", "Sorcerer", "Wizard") && !light && ["Arcane spell failure", `Your armor spoils a spell ${fail}% of the time.`],
      // Uncanny Dodge from a second class is the improved kind
      !old30() && LENS.j && is35("Barbarian", "Rogue") && in35("Barbarian") >= 2 && in35("Rogue") >= 4 && F[cls()].filter((f) => f[2] == "Improved Uncanny Dodge").map(([, , n, t]) => [n, t])[0],
    ]));
  });
  add("Domains", O("dom").map((n) => [n + " domain", DOM35[n][0].replace("3 + your CHA modifier times", turn == 1 ? "once" : turn + " times").replace(/(equal to )?your level( in d6s)?/, (_, e, d) => (d ? in35("Cleric") + "d6" : (e ? "of +" : "") + in35("Cleric")))]));
  if (O("comp")[0]) add("Animal companion", [[O("comp")[0], pet35(O("comp")[0])]]);
  if (O("fam")[0]) add("Familiar", [[O("fam")[0], `You get ${FAM35[O("fam")[0]]}. ${friend35()}`]]);
  if (in35("Paladin") >= 5) add("Special mount", [["Special Mount", `Call it once a day for ${2 * in35("Paladin")} hours. ${small35() ? "Warpony" : "Heavy warhorse"}: ${mount35()}`]]);
  // left out: feats that only change numbers, because they're in them already
  const calm = /^(Toughness|Improved Initiative|Great Fortitude|Iron Will|Lightning Reflexes|Weapon Focus|Weapon Finesse|Greater Weapon|Weapon Special|Spell Focus|Greater Spell Focus|Skill Focus|Extra Turning|Ambidexterity|.*Proficiency|Improved Unarmed Strike|Track)/;
  add("Feats", [...new Set(had35().map(([n, w]) => (calm.test(n) || PLUS35[n] ? "" : n + (w ? ` (${w})` : ""))))].filter((n) => n && !mix35().some(([c]) => F[c].some((f) => f[2] == n))).map((n) => [n, say[n] || feat[n.replace(/ \([^)]*\)$/, "")] || feat[n]]));
  const dark = race35().dv ?? x.dv;
  add(`${spName()} traits`, [dark && ["Darkvision", `${dark} ft.`], ...[...x.tr, ...(race35().x || [])].filter(([n]) => !["Ability scores", "Small", "Lucky", "Extra Feat", "Extra Skills", "Elven Weapons", "Keen Ears", "Keen Senses", "Good with People", "Nimble", "Speak with Animals", "Gnome Magic"].includes(n)).map(([n, t]) => [n, t.replace(/([^.])$/, "$1.")])]);
  return out;
}
const languages35 = () => ["Common", ...SP[S.s].lg, ...(race35().lg || []), ...O("blang"), ...(is35("Druid") ? ["Druidic"] : [])];
// ---- alignment: some classes and domains ask for one ----
const aligns35 = (dom = O("dom"), chan = O("chan")) =>
  ALIGN.filter(
    (a) =>
      !(is35("Barbarian", "Bard") && /Lawful/.test(a)) && !(is35("Druid") && !/Neutral/.test(a)) && !(is35("Monk") && !/Lawful/.test(a)) && !(is35("Paladin") && a != "Lawful Good") &&
      !dom.some((d) => SIDE35[d] && !a.includes(SIDE35[d][0])) && !(is35("Cleric") && a.includes(chan[0] == "Negative energy" ? "Good" : "Evil")),
  );
// Classes that can't share a hero, because no alignment suits both
const CLASH35 = { Monk: ["Barbarian", "Bard"], Paladin: ["Barbarian", "Bard", "Druid"] },
  clash35 = (a, b) => (CLASH35[a] || []).includes(b) || (CLASH35[b] || []).includes(a),
  // ---- experience: a class that lags behind slows you down, unless it's your race's own ----
  KINCLASS35 = { Dwarf: "Fighter", Elf: "Wizard", Gnome: "Bard", "Half-Orc": "Barbarian", Halfling: "Rogue", "Wood Elf": "Ranger", "Wild Elf": "Sorcerer" },
  favored35 = () => (old30() && SP[S.s].n == "Gnome" ? "Wizard" : KINCLASS35[race35().n] || KINCLASS35[SP[S.s].n]), // none: whichever is highest
  late35 = () => {
    const all = mix35().sort((x, y) => y[1] - x[1]),
      own = favored35(),
      rest = all.filter(([c], i) => (own ? c != own : i)),
      top = Math.max(0, ...rest.map((x) => x[1]));
    return rest.filter(([, n]) => n < top - 1).map(([c]) => c);
  };
// ---- pages that say something else here ----
function bg35() {
  const b = BG[S.b];
  return grid("backgrounds", "b", BG, (z) => [z[0], z[2]], icon, `<h2>${b[0]}</h2><p>${b[2]}</p><p class="note">In ${edName()} a background doesn't change your numbers. It shapes your story: the backstory in the last part of this step is written from it.</p>`);
}
function shopArmor35() {
  const l = mine(),
    f = had35().map((h) => h[0]),
    worn = suit35(),
    arcane = is35("Bard", "Sorcerer", "Wizard"),
    [, sh] = shieldIn(l),
    ac = (suit, cap1, s) => acOf35([0, "", [suit, cap1, s], []]),
    can = { light: f.includes(SHORT35.L), medium: f.includes(SHORT35.D), heavy: f.includes(SHORT35.H), shield: f.includes(SHORT35.B), tower: f.includes(SHORT35.T) },
    tags = (check, fail, ok, more = "") => [more, check && `${check} on many skills`, fail && arcane && `${fail}% spell failure`, !ok && "not trained"].filter(Boolean).join(" · ");
  return shop(
    "armor",
    `Without armor your AC is ${ac(10, 99, sh)}.`,
    [
      ...Object.entries(SHIELD).map(([n, [, v, check, fail]]) => {
        const ok = can[n == "Tower Shield" ? "tower" : "shield"];
        return [n, n, `<b>+${v}</b> AC, and it takes one hand.`, tags(check, fail, ok), ok ? "" : `You aren't trained with ${n == "Tower Shield" ? "tower shields" : "shields"}, so it would get in your way.`];
      }),
      ...Object.entries(ARMOR).map(([n, [, v, most, kind, , , check, fail]]) => [n, n, `AC <b>${ac(v, Math.min(most, worn.s?.[4] ?? 99), sh)}</b>`, tags(check, fail, can[kind], cap(kind) + (kind != "light" && !sure35() ? ", slower" : "")), can[kind] ? "" : `You aren't trained in ${kind} armor, so it would make you miss more and move badly.`]),
    ].sort((a, b) => !!a[4] - !!b[4]),
    () => true,
  );
}
// A night's sleep gives back spells and uses, but only a few hit points
function rests35(max, con, redo) {
  loadDice().catch(() => {});
  const L = tot();
  $("rests").innerHTML = `<div class="rst"><button class="nav" id="srest">${px("⛺")}Night's rest</button><button class="nav" id="lrest">${px("Campfire")}Day in bed</button></div>`;
  const rest = (n, what) => {
    const was = S.hp;
    normal();
    S.tk = {};
    S.cast = {};
    S.tp = 0;
    S.hp = was == null || was + n >= maxHP() ? null : was + n;
    redo();
    tell(`${what} done: spells and daily uses are back${was == null ? "" : `, and up to ${n} hit points`}.`);
  };
  $("srest").onclick = () => rest(L, "Night's rest");
  $("lrest").onclick = () => rest(2 * L, "Day in bed");
}
// ---- swap it all in ----
const list35 = (a, b) => a.splice(0, a.length, ...b),
  table35 = (a, b) => {
    for (const k in a) delete a[k];
    Object.assign(a, b);
  };
function use35(ed = 35) {
  ED = ed;
  const say = (o) => Object.entries(o).map(([a, v]) => `${sg(v)} ${a}`).join(", ");
  for (const x of SP35) {
    if (x.ab) x.tr = [["Ability scores", say(x.ab)], ...x.tr];
    for (const l of x.L) if (l.ab) l.x = [["Ability scores", say(l.ab)], ...l.x];
  }
  list35(SP, SP35);
  list35(CL, CL.filter((c) => c[0] != "Warlock").map((c) => [c[0], c[1], c[2], c[0] == "Paladin" ? ["STR", "CHA", "WIS"] : c[3], `d${DIE35[c[0]]} · ${c[4].split(" · ")[1]}`, c[5]]));
  list35(BG, BG.map((b) => [b[0], b[1], b[2], [], "", [], ""]));
  list35(EX, EX35);
  list35(SKL, SKL35);
  list35(SPL, SPL35.map(spell35));
  list35(BEAST, ANIMAL35.filter((r) => r[8].length).map(form35));
  list35(ST, ["Species", "Portrait", "Class", "Abilities", "Background", "Spells", "Gear", "Summary"]);
  list35(FIGHTERS, ["Dire Lion", "Tiger", "Brown Bear", "Dire Wolf", "Rhinoceros", "Lion", "Dire Boar", "Dire Ape", "Black Bear", "Leopard", "Boar", "Wolverine", "Dire Badger", "Cheetah", "Dire Weasel", "Riding Dog"].filter(beast));
  list35(FORMREC, ["Wolf", "Dog", "Badger"]);
  table35(STXT, STXT35);
  // only spells this edition has
  const has = new Set(SPL.map((x) => x[0]));
  table35(REC, Object.fromEntries(Object.entries(REC35).map(([k, l]) => [k, l.filter((n) => has.has(n))])));
  table35(CAST, CAST35);
  table35(CSK, CSK35);
  table35(F, F35);
  table35(ARMOR, ARMOR35);
  table35(SHIELD, SHIELD35);
  table35(GOODS, GOODS35);
  for (const t of [SUB, BRIEF_TXT, GF, BSK]) table35(t, {});
  for (const k in BGEAR) BGEAR[k] = ["", [], 0];
  arm35(W35);
  Object.assign(COST, { 14: 6, 15: 8, 16: 10, 17: 13, 18: 16 });
  PTS = 25;
  TOP = 18;
  table35(EQ, EQ35);
  // armor class comes from the armor itself
  for (const c in EQ)
    for (const k of EQ[c].k) {
      const { a, s } = suit35(k);
      k[2] = [a ? a[1] : 10, Math.min(a ? a[2] : 99, s?.[4] ?? 99), s ? s[1] : 0];
    }
  Object.assign(NM, { "Half-Elf": NM.Elf, "Half-Orc": NM.Orc });
  Object.assign(USE, { STR: "Hitting with melee weapons and hurting more, climbing, jumping and swimming.", INT: "Skill points, languages, and knowing things. Wizards cast with it.", CHA: "Persuading, lying, performing and scaring people. Bards and Sorcerers cast with it, and it powers Turn Undead." });
  Object.assign(GL, {
    "Ability bonus": "Your race raises some ability scores and lowers others. It's added on top of the points you spend.",
    "Hit points": "How much damage you can take. At 0 you can barely act, below 0 you're dying, and at −10 you're dead.",
    "Hit Point Die": "The die behind your hit points. You get all of it at level 1, and the average after that.",
    Cantrips: "The simplest spells, level 0. You can cast a few of them each day.",
    "Prepared spells": "The spells you get ready each morning. Each one is gone once it's cast, until you rest.",
    "Saving throws": "Fortitude resists poison and hardship, Reflex dodges, and Will protects your mind.",
    Darkvision: "You can see in the dark out to this range, in black and white.",
  });
  Object.assign(LIKE, { "Light Mace": "Mace", "Heavy Mace": "Mace", Shortspear: "Spear", Longspear: "Pike", "Throwing Axe": "Handaxe", Kukri: "Dagger", "Light Pick": "War Pick", "Heavy Pick": "War Pick", Sap: "Club", "Heavy Flail": "Flail", Falchion: "Scimitar", Guisarme: "Glaive", Ranseur: "Trident", Scythe: "Glaive", "Composite Shortbow": "Shortbow", "Composite Longbow": "Longbow", Kama: "Sickle", Nunchaku: "Flail", Sai: "Dagger", Siangham: "Dagger", "Bastard Sword": "Longsword", "Dwarven Waraxe": "Battleaxe", "Spiked Chain": "Whip", "Dwarven Urgrosh": "Greataxe", "Orc Double Axe": "Greataxe", "Two-Bladed Sword": "Greatsword", "Dire Flail": "Flail", Shuriken: "Dart", "Splint Mail": "Splint Armor", "Banded Mail": "Ring Mail", Chainmail: "Chain Mail", "Half-Plate": "Half Plate", "Full Plate": "Plate Armor", ...Object.fromEntries(Object.keys(SHIELD35).map((n) => [n, "Shield"])) });
  // the quiz: no Warlocks, and only the races there are
  QZ[1][1] = QZ[1][1].filter((o) => !/^A pact/.test(o.t));
  for (const [, o] of QZ) for (const a of o) if (a.c) delete a.c.Warlock;
  const kin = QZ.at(-1)[1];
  list35(kin, kin.filter((a) => !/Dragonborn|Tiefling/.test(a.s[0])));
  for (const a of kin) {
    if (a.s[0] == "Goliath") Object.assign(a, { h: "A fierce half-orc.", s: ["Half-Orc"] });
    if (a.s[0] == "Aasimar") Object.assign(a, { t: "Between two worlds", h: "A half-elf, at home with both and neither.", s: ["Half-Elf"] });
  }
  S.l = {};
  S.s = S.c = S.b = 0;
  const rows14 = ROWS.Background;
  ROWS.Background = () => {
    const [who, , , tale1] = rows14();
    return [who, rankRow(), asks("extra", "Languages", () => chOf("Background")), tale1];
  };
  bon = bon35;
  fin = fin35;
  choices = choices35;
  genFeats = feats35;
  hasFeat = (n) => had35().some((f) => f[0] == n);
  skSrc = () => [];
  skFix = skFix35;
  recSkills = recSkills35;
  skillMod = skillMod35;
  saveProfs = () => mix35().flatMap(([c]) => GOOD35[c]);
  saveMod = saveMod35;
  SAVES = [["CON", "Fort", "Fortitude"], ["DEX", "Ref", "Reflex"], ["WIS", "Will", "Will"]];
  maxHP = maxHP35;
  speed = speed35;
  acOf = acOf35;
  attacks = attacks35;
  wields = wields35;
  languages = languages35;
  aligns = aligns35;
  slotStr = () => "";
  maxSlot = () => Math.max(0, ...daily35().map((x) => x[0]));
  slotList = () => (open35() ? daily35() : []);
  srcs = srcs35;
  always = always35;
  known = known35;
  spellDC = (a, z) => 10 + (z ? z[1] : 0) + md(a) + focus35(z);
  spellHit = (a, z) => touch35(z && z[15] == "r" ? "DEX" : "STR");
  magic = (a) => [["Save DC", `${10 + md(a)} + spell level`], ["Ranged touch", sg(touch35("DEX"))], ["Melee touch", sg(touch35("STR"))]];
  tune = tune35;
  uses = uses35;
  abilities = abilities35;
  bg = bg35;
  shopArmor = shopArmor35;
  rests = rests35;
  rd();
}
// the weapon list, from its text: name|damage|type|ability|critical|tags|price|range
function arm35(text) {
  const w = text.split(";").map((r) => r.split("|"));
  table35(WPN, Object.fromEntries(w.map(([n, d, type, st, crit, tag]) => [n, [d, type, st, crit, tag]])));
  table35(WCOST, Object.fromEntries(w.map((r) => [r[0], +r[6]])));
  table35(RNG, Object.fromEntries(w.filter((r) => r[7]).map((r) => [r[0], r[7]])));
}
