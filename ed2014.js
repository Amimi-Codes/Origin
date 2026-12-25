// ed2014.js: the 2014 rules (5e). Loaded only when that edition is chosen, after srd2014.js.
// use2014() swaps these tables in for the 2024 ones and replaces the functions that work
// differently. What's in the System Reference Document 5.1 (CC-BY-4.0, see README) was checked
// against it; Player's Handbook options outside it are summarised in our own words.
const SP14 = [
  {
    n: "Dragonborn", s: "Proud, scaled kin of dragons who carry a sliver of draconic power in their breath and blood.", z: "Medium", sp: 30, dv: 0,
    ab: { STR: 2, CHA: 1 }, lg: ["Draconic"], lh: "Draconic Ancestry",
    tr: [["Breath Weapon", "Action, once per short rest: a cone or line of your ancestry's damage, 2d6, 3d6 at level 6, 4d6 at level 11. Save for half"], ["Damage Resistance", "Resist your ancestry's damage type"]],
    L: dr,
  },
  {
    n: "Dwarf", s: "Stout, enduring folk of the mountain halls, hard to move and harder to forget.", z: "Medium", sp: 25, dv: 60, r: "Poison",
    ab: { CON: 2 }, lg: ["Dwarvish"], lh: "Subrace", wp: ["Battleaxe", "Handaxe", "Light Hammer", "Warhammer"],
    tr: [["Dwarven Resilience", "Poison resistance, and advantage on saves against poison"], ["Dwarven Combat Training", "Battleaxe, handaxe, light hammer and warhammer"], ["Stonecunning", "Double your proficiency bonus on History checks about stonework"], ["Steady Stride", "Heavy armor never slows you down"]],
    L: [
      { n: "Hill Dwarf", pic: "", ab: { WIS: 1 }, d: "Keen senses and remarkable resilience.", x: [["Dwarven Toughness", "+1 HP per level"]] },
      { n: "Mountain Dwarf", ab: { STR: 2 }, d: "Strong, hardy and used to a rugged life.", x: [["Dwarven Armor Training", "Light and medium armor"]] },
    ],
  },
  {
    n: "Elf", s: "Graceful, long-lived folk touched by the Feywild, who rest in trance instead of sleeping.", z: "Medium", sp: 30, dv: 60,
    ab: { DEX: 2 }, lg: ["Elvish"], sk: ["Perception"], lh: "Subrace",
    tr: [["Keen Senses", "Proficiency in Perception"], ["Fey Ancestry", "Advantage on saves against being charmed, and magic can't put you to sleep"], ["Trance", "Four hours of meditation do for a night's sleep"]],
    L: [
      { n: "High Elf", ab: { INT: 1 }, lc: 1, wp: ["Longsword", "Shortsword", "Shortbow", "Longbow"], d: "Arcane schooling in your blood.", x: [["Cantrip", "One Wizard cantrip, cast with Intelligence"], ["Elf Weapon Training", "Longsword, shortsword, shortbow and longbow"]] },
      { n: "Wood Elf", sp: 35, ab: { WIS: 1 }, wp: ["Longsword", "Shortsword", "Shortbow", "Longbow"], d: "Swift of foot and wise in the wild.", x: [["Speed 35 ft", "Faster than other elves"], ["Mask of the Wild", "Try to hide when only lightly covered by leaves, rain, snow or mist"], ["Elf Weapon Training", "Longsword, shortsword, shortbow and longbow"]] },
      { n: "Drow", dv: 120, ab: { CHA: 1 }, wp: ["Rapier", "Shortsword", "Hand Crossbow"], d: "Underdark heritage and shadowy magic.", x: [["Darkvision 120 ft", "Superior sight in the dark"], ["Sunlight Sensitivity", "In direct sunlight you have disadvantage on attacks and on Perception checks that rely on sight"], ["Dancing Lights", "Cantrip"], ["Faerie Fire", "Level 3"], ["Darkness", "Level 5"], ["Drow Weapon Training", "Rapier, shortsword and hand crossbow"]] },
    ],
  },
  {
    n: "Gnome", s: "Small, endlessly curious tinkerers and illusionists with bottomless enthusiasm.", z: "Small", sp: 25, dv: 60,
    ab: { INT: 2 }, lg: ["Gnomish"], lh: "Subrace",
    tr: [["Gnome Cunning", "Advantage on INT, WIS and CHA saves against magic"]],
    L: [
      { n: "Rock Gnome", pic: "", ab: { CON: 1 }, d: "A natural inventor.", x: [["Artificer's Lore", "Double your proficiency bonus on History checks about magic items, alchemy and devices"], ["Tinker", "Tinker's tools, and small clockwork toys, fire starters and music boxes"]] },
      { n: "Forest Gnome", ab: { DEX: 1 }, d: "Friend to small creatures.", x: [["Minor Illusion", "Cantrip"], ["Speak with Small Beasts", "Share simple ideas with Small or smaller beasts"]] },
    ],
  },
  {
    n: "Half-Elf", s: "Walkers between two worlds, with human curiosity and elven grace, at home in both and neither.", z: "Medium", sp: 30, dv: 60,
    ab: { CHA: 2 }, ch: 2, lg: ["Elvish"], lc: 1,
    tr: [["Fey Ancestry", "Advantage on saves against being charmed, and magic can't put you to sleep"], ["Skill Versatility", "Two extra skill proficiencies"]],
    L: [],
  },
  {
    n: "Half-Orc", s: "Scarred, fierce and hard to put down, with human ambition and an orc's strength.", z: "Medium", sp: 30, dv: 60,
    ab: { STR: 2, CON: 1 }, lg: ["Orc"], sk: ["Intimidation"],
    tr: [["Menacing", "Proficiency in Intimidation"], ["Relentless Endurance", "Drop to 1 HP instead of 0, once per long rest"], ["Savage Attacks", "Roll one more weapon die on a critical hit with a melee weapon"]],
    L: [],
  },
  {
    n: "Halfling", s: "Small, cheerful and uncannily lucky, with a deep love of hearth and home.", z: "Small", sp: 25, dv: 0,
    ab: { DEX: 2 }, lg: ["Halfling"], lh: "Subrace",
    tr: [["Luck", "Reroll a 1 on an attack, check or save"], ["Brave", "Advantage on saves against being frightened"], ["Halfling Nimbleness", "Move through the space of larger creatures"]],
    L: [
      { n: "Lightfoot Halfling", pic: "", ab: { CHA: 1 }, d: "Easy to like and hard to spot.", x: [["Naturally Stealthy", "Hide behind a creature that's larger than you"]] },
      { n: "Stout Halfling", ab: { CON: 1 }, r: "Poison", d: "Hardier than most, some say with dwarven blood.", x: [["Stout Resilience", "Advantage on saves against poison"]] },
    ],
  },
  {
    n: "Human", s: "Ambitious and adaptable, humans thrive anywhere there is a quest to chase.", z: "Medium", sp: 30, dv: 0, lg: [], lc: 1, lh: "Kind",
    tr: [],
    L: [
      { n: "Human", pic: "", ab: { STR: 1, DEX: 1, CON: 1, INT: 1, WIS: 1, CHA: 1 }, d: "A little better at everything.", x: [] },
      { n: "Variant Human", pic: "", ch: 2, d: "An optional rule: ask your DM. Fewer ability points, but a feat right away.", x: [["Skills", "One extra skill proficiency"], ["Feat", "One feat of your choice"]] },
    ],
  },
  {
    n: "Tiefling", s: "Bearers of an infernal bloodline, marked by horns, a tail and other people's suspicion.", z: "Medium", sp: 30, dv: 60, r: "Fire",
    ab: { CHA: 2, INT: 1 }, lg: ["Infernal"],
    tr: [["Hellish Resistance", "Resist fire damage"], ["Infernal Legacy", "The Thaumaturgy cantrip, Hellish Rebuke once per long rest from level 3, and Darkness from level 5, all cast with Charisma"]],
    L: [],
  },
];
// [name, icon, text, abilities it suits (the quiz uses these), feature, skills, tools as text,
//  { t tools you get, p tools to pick one from, l languages to pick, f what the feature does }]
const BG14 = [
  ["Acolyte", "🕯️", "Raised in service to a temple and its gods.", ["WIS", "INT", "CHA"], "Shelter of the Faithful", ["Insight", "Religion"], "None", { l: 2, f: "Temples of your faith give you and your friends free healing, and its people keep you fed and housed." }],
  ["Charlatan", "🎭", "A smooth talker who lives by clever lies.", ["CHA", "DEX"], "False Identity", ["Deception", "Sleight of Hand"], "Disguise Kit, Forgery Kit", { t: ["Disguise Kit", "Forgery Kit"], f: "You have a second identity with papers and friends to back it up, and you can forge documents you've seen." }],
  ["Criminal", "🗝️", "A thief or smuggler at home in the shadows.", ["DEX", "INT"], "Criminal Contact", ["Deception", "Stealth"], "One gaming set, Thieves' Tools", { t: ["Thieves' Tools"], p: GAMES, f: "A trusted contact passes messages between you and a network of other criminals." }],
  ["Entertainer", "🎻", "A performer who thrives in front of a crowd.", ["CHA", "DEX", "STR"], "By Popular Demand", ["Acrobatics", "Performance"], "Disguise Kit, one instrument", { t: ["Disguise Kit"], p: MUSIC, f: "You can always find a place to perform, which earns you a bed, a meal and a bit of fame." }],
  ["Folk Hero", "🌾", "A commoner the village still tells stories about.", ["STR", "CON", "WIS"], "Rustic Hospitality", ["Animal Handling", "Survival"], "One set of artisan's tools, land vehicles", { t: ["Vehicles (land)"], p: ARTISAN, f: "Common folk hide you, feed you and let you rest, unless you put them in danger." }],
  ["Guild Artisan", "🔨", "A skilled maker who learned a trade in a guild.", ["INT", "CHA", "STR"], "Guild Membership", ["Insight", "Persuasion"], "One set of artisan's tools", { p: ARTISAN, l: 1, f: "Your guild gives you lodging, legal help and powerful friends, for 5 GP a month." }],
  ["Hermit", "🏕️", "Lived in seclusion, seeking quiet insight.", ["WIS", "CON"], "Discovery", ["Medicine", "Religion"], "Herbalism Kit", { t: ["Herbalism Kit"], l: 1, f: "Your solitude led you to a unique and powerful secret. Work out what it is with your DM." }],
  ["Noble", "👑", "Born to privilege, title and expectation.", ["CHA", "STR", "INT"], "Position of Privilege", ["History", "Persuasion"], "One gaming set", { p: GAMES, l: 1, f: "People assume the best of you. High society welcomes you, and common folk try to please you." }],
  ["Outlander", "🧭", "Grew up in the wilds, far from towns and comforts.", ["WIS", "DEX", "CON"], "Wanderer", ["Athletics", "Survival"], "One instrument", { p: MUSIC, l: 1, f: "You never forget the lay of the land, and can find food and water for six people each day." }],
  ["Sage", "📚", "A scholar steeped in books and lore.", ["INT", "WIS"], "Researcher", ["Arcana", "History"], "None", { l: 2, f: "When you don't know something, you usually know where or from whom to learn it." }],
  ["Sailor", "⚓", "Weathered by the sea and the ship's crew.", ["STR", "DEX", "WIS"], "Ship's Passage", ["Athletics", "Perception"], "Navigator's Tools, water vehicles", { t: ["Navigator's Tools", "Vehicles (water)"], f: "You can get free passage on a ship for you and your friends, in return for help on board." }],
  ["Soldier", "🎖️", "Trained in war and the discipline of arms.", ["STR", "CON", "DEX"], "Military Rank", ["Athletics", "Intimidation"], "One gaming set, land vehicles", { t: ["Vehicles (land)"], p: GAMES, f: "Soldiers of your old army still respect your rank, and you can get into friendly camps." }],
  ["Urchin", "🥾", "Grew up alone and poor on the city's streets.", ["DEX", "WIS"], "City Secrets", ["Sleight of Hand", "Stealth"], "Disguise Kit, Thieves' Tools", { t: ["Disguise Kit", "Thieves' Tools"], f: "You know the hidden ways through a city, and cross it twice as fast as others when you're not fighting." }],
];
const BGEAR14 = {
  Acolyte: ["Holy Symbol, Prayer Book, 5 sticks of Incense, Vestments, Common Clothes", [], 15],
  Charlatan: ["Fine Clothes, Disguise Kit, Tools of the con", [], 15],
  Criminal: ["Crowbar, Dark hooded Clothes", [], 15],
  Entertainer: ["Musical Instrument, An admirer's favor, Costume", [], 15],
  "Folk Hero": ["Artisan's Tools, Shovel, Iron Pot, Common Clothes", [], 10],
  "Guild Artisan": ["Artisan's Tools, Letter of introduction, Traveler's Clothes", [], 15],
  Hermit: ["Scroll case of notes, Winter blanket, Common Clothes, Herbalism Kit", [], 5],
  Noble: ["Fine Clothes, Signet ring, Scroll of pedigree", [], 25],
  Outlander: ["Quarterstaff, Hunting trap, Animal trophy, Traveler's Clothes", ["Quarterstaff"], 10],
  Sage: ["Ink, Quill, Small knife, Letter from a colleague, Common Clothes", [], 10],
  Sailor: ["Club (belaying pin), Silk rope (50 feet), Lucky charm, Common Clothes", ["Club"], 10],
  Soldier: ["Insignia of rank, Trophy from an enemy, Gaming Set, Common Clothes", [], 10],
  Urchin: ["Small knife, Map of your city, Pet mouse, Token of your parents, Common Clothes", [], 10],
};
const EQ14 = {
  Barbarian: { k: [["Standard kit", "Greataxe, 2 Handaxes, 4 Javelins, Explorer's Pack", "UB", ["Greataxe", "Handaxe", "Javelin"], 0]] },
  Bard: { k: [["Standard kit", "Leather Armor, Rapier, Dagger, Musical Instrument, Entertainer's Pack", [11, 99, 0], ["Rapier", "Dagger"], 0]] },
  Cleric: { k: [["Standard kit", "Scale Mail, Shield, Mace, Light Crossbow, 20 Bolts, Holy Symbol, Priest's Pack", [14, 2, 2], ["Mace", "Light Crossbow"], 0]] },
  Druid: { k: [["Standard kit", "Leather Armor, Shield, Scimitar, Druidic Focus, Explorer's Pack", [11, 99, 2], ["Scimitar"], 0]] },
  Fighter: { k: [["Sword and shield", "Chain Mail, Shield, Longsword, Light Crossbow, 20 Bolts, Dungeoneer's Pack", [16, 0, 2], ["Longsword", "Light Crossbow"], 0], ["Big sword", "Chain Mail, Greatsword, Battleaxe, 2 Handaxes, Dungeoneer's Pack", [16, 0, 0], ["Greatsword", "Battleaxe", "Handaxe"], 0], ["Archer", "Leather Armor, Longbow, 20 Arrows, 2 Shortswords, 2 Handaxes, Explorer's Pack", [11, 99, 0], ["Longbow", "Shortsword", "Handaxe"], 0]] },
  Monk: { k: [["Standard kit", "Shortsword, 10 Darts, Explorer's Pack", "UM", ["Shortsword", "Dart"], 0]] },
  Paladin: { k: [["Standard kit", "Chain Mail, Shield, Longsword, 5 Javelins, Holy Symbol, Priest's Pack", [16, 0, 2], ["Longsword", "Javelin"], 0]] },
  Ranger: { k: [["Quiet kit", "Leather Armor, Longbow, 20 Arrows, Quiver, 2 Shortswords, Explorer's Pack", [11, 99, 0], ["Longbow", "Shortsword"], 0], ["Sturdy kit", "Scale Mail, Longbow, 20 Arrows, Quiver, 2 Shortswords, Explorer's Pack", [14, 2, 0], ["Longbow", "Shortsword"], 0]] },
  Rogue: { k: [["Standard kit", "Leather Armor, Rapier, Shortbow, 20 Arrows, Quiver, 2 Daggers, Thieves' Tools, Burglar's Pack", [11, 99, 0], ["Rapier", "Shortbow", "Dagger"], 0]] },
  Sorcerer: { k: [["Standard kit", "Light Crossbow, 20 Bolts, 2 Daggers, Arcane Focus (crystal), Dungeoneer's Pack", [10, 99, 0], ["Light Crossbow", "Dagger"], 0]] },
  Warlock: { k: [["Standard kit", "Leather Armor, Light Crossbow, 20 Bolts, Quarterstaff, 2 Daggers, Arcane Focus (orb), Scholar's Pack", [11, 99, 0], ["Light Crossbow", "Quarterstaff", "Dagger"], 0]] },
  Wizard: { k: [["Standard kit", "Quarterstaff, Arcane Focus (crystal), Spellbook, Scholar's Pack", [10, 99, 0], ["Quarterstaff"], 0]] },
};
const prep14 = (a, half) => () => Math.max(1, md(a) + (half ? Math.floor(S.lv / 2) : S.lv));
const CAST14 = {
  Bard: { w: "B", a: "CHA", c: { 1: 2, 4: 3, 10: 4 }, p: [4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13], s: "full" }, // the two Magical Secrets of level 10 are picked apart
  Cleric: { w: "C", a: "WIS", c: { 1: 3, 4: 4, 10: 5 }, p: prep14("WIS"), s: "full" },
  Druid: { w: "D", a: "WIS", c: { 1: 2, 4: 3, 10: 4 }, p: prep14("WIS"), s: "full" },
  Paladin: { w: "P", a: "CHA", c: {}, p: prep14("CHA", 1), s: "half" },
  Ranger: { w: "R", a: "WIS", c: {}, p: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7], s: "half" },
  Sorcerer: { w: "S", a: "CHA", c: { 1: 4, 4: 5, 10: 6 }, p: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12], s: "full" },
  Warlock: { w: "L", a: "CHA", c: { 1: 2, 4: 3, 10: 4 }, p: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11], s: "pact" },
  Wizard: { w: "W", a: "INT", c: { 1: 3, 4: 4, 10: 5 }, p: prep14("INT"), s: "full" },
};
const F14 = {
  Barbarian: [
    [1, "😡", "Rage", "Bonus action, not in heavy armor: resist bludgeoning, piercing and slashing damage, deal extra damage with Strength melee attacks, and get advantage on Strength checks and saves. Lasts a minute."],
    [1, "🛡️", "Unarmored Defense", "Without armor your AC is 10 + DEX + CON. You can still use a shield."],
    [2, "👁️", "Danger Sense", "Advantage on Dexterity saves against effects you can see."],
    [2, "💢", "Reckless Attack", "Advantage on your Strength melee attacks this turn, but attacks against you have it too until your next turn."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [5, "💨", "Fast Movement", "+10 ft speed while not in heavy armor."],
    [7, "🐺", "Feral Instinct", "Advantage on initiative rolls, and you can act while surprised if you rage first."],
    [9, "💪", "Brutal Critical", "Roll one more weapon die on a melee critical hit."],
    [11, "🔥", "Relentless Rage", "If you drop to 0 HP while raging, a DC 10 CON save leaves you with 1 HP. The DC rises by 5 each time until you rest."],
  ],
  Bard: [
    [1, "🎶", "Bardic Inspiration", "Bonus action: give a creature within 60 ft a die (d6, d8 at level 5, d10 at level 10) to add to a check, attack or save. Uses equal your CHA modifier, back on a long rest."],
    [1, "✨", "Spellcasting", "Know a set number of Bard spells, cast with Charisma. Swap one each level."],
    [2, "🃏", "Jack of All Trades", "Add half your proficiency bonus to checks you aren't proficient in, initiative included."],
    [2, "🎵", "Song of Rest", "Friends who spend hit dice during a short rest with you heal an extra d6 (d8 at level 9)."],
    [3, "🎓", "Expertise", "Double your proficiency bonus in two skills, and two more at level 10."],
    [5, "🔋", "Font of Inspiration", "Bardic Inspiration comes back on a short rest too."],
    [6, "🔇", "Countercharm", "Action: until the end of your next turn, you and friends within 30 ft have advantage on saves against being frightened or charmed."],
    [10, "📚", "Magical Secrets", "Two spells from any class."],
  ],
  Cleric: [
    [1, "✨", "Spellcasting", "Prepare Cleric spells with Wisdom. You can change the whole list after a long rest."],
    [2, "☀️", "Channel Divinity", "Once per short rest (twice from level 6). Turn Undead scares undead away for a minute; your domain adds more."],
    [5, "🔥", "Destroy Undead", "Weak undead that fail against Turn Undead are destroyed: up to CR 1/2, CR 1 at level 8, CR 2 at level 11."],
    [10, "🕊️", "Divine Intervention", "Action: ask your god for help. It works if you roll your Cleric level or lower on a d100, then not again for 7 days."],
  ],
  Druid: [
    [1, "🌿", "Spellcasting", "Prepare Druid spells with Wisdom. You can change the whole list after a long rest."],
    [1, "🦉", "Druidic", "You know the secret language of Druids."],
    [2, "🐻", "Wild Shape", "Action, twice per short rest: become a beast you have seen for hours equal to half your level. You take on its hit points, and any damage left over when they run out carries over to you."],
  ],
  Fighter: [
    [1, "🥊", "Fighting Style", "A way of fighting that's your specialty."],
    [1, "💚", "Second Wind", "Bonus action, once per short rest: regain 1d10 + your Fighter level HP."],
    [2, "⏱️", "Action Surge", "Once per short rest, take one extra action."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [9, "🛡️", "Indomitable", "Once per long rest, reroll a failed save."],
    [11, "🗡️", "Two Extra Attacks", "Attack three times when you take the Attack action."],
  ],
  Monk: [
    [1, "👊", "Martial Arts", "Use DEX for unarmed strikes and Monk weapons, roll your martial arts die (d4, d6 at level 5, d8 at level 11), and make an unarmed strike as a bonus action after you attack."],
    [1, "🛡️", "Unarmored Defense", "Without armor or a shield your AC is 10 + DEX + WIS."],
    [2, "☯️", "Ki", "Ki points equal to your level, back on a short rest. One buys Flurry of Blows, Patient Defense or Step of the Wind."],
    [2, "💨", "Unarmored Movement", "Extra speed without armor: +10 ft, +15 at level 6, +20 at level 10."],
    [3, "🌀", "Deflect Missiles", "Reaction: reduce a ranged weapon hit by 1d10 + DEX + your level. At 0 damage you catch it, and a ki point throws it back."],
    [4, "🍂", "Slow Fall", "Reaction: reduce falling damage by five times your level."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [5, "💫", "Stunning Strike", "When you hit in melee, spend 1 ki: CON save or stunned until the end of your next turn."],
    [6, "💥", "Ki-Empowered Strikes", "Your unarmed strikes count as magical."],
    [7, "🤸", "Evasion", "No damage on a successful DEX save for half, and half on a failure."],
    [7, "🧘", "Stillness of Mind", "Action: end one effect that charms or frightens you."],
    [9, "🧗", "Walls and Water", "Without armor or a shield, run up walls and across water on your turn."],
    [10, "🔆", "Purity of Body", "You can't be poisoned or catch a disease."],
  ],
  Paladin: [
    [1, "🔰", "Divine Sense", "Action: sense celestials, fiends and undead within 60 ft."],
    [1, "🙌", "Lay on Hands", "Action: heal from a pool of 5 HP per level, or spend 5 HP to cure a poison or disease."],
    [2, "🥊", "Fighting Style", "A way of fighting that's your specialty."],
    [2, "✨", "Spellcasting", "Prepare Paladin spells with Charisma. You can change the whole list after a long rest."],
    [2, "💥", "Divine Smite", "When you hit in melee, spend a spell slot for 2d8 extra radiant damage, +1d8 for each slot level above 1st and +1d8 against undead and fiends."],
    [3, "💚", "Divine Health", "You can't catch diseases."],
    [3, "☀️", "Channel Divinity", "Once per short rest, use one of your oath's two powers."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [6, "🔰", "Aura of Protection", "You and allies within 10 ft add your CHA modifier to saving throws."],
    [10, "🦁", "Aura of Courage", "You and allies within 10 ft can't be frightened."],
    [11, "🌟", "Improved Divine Smite", "Melee hits deal an extra 1d8 radiant damage."],
  ],
  Ranger: [
    [1, "🎯", "Favored Enemy", "Advantage on tracking and recalling lore about one kind of foe, and a language. One more at level 6."],
    [1, "🧭", "Natural Explorer", "A favored terrain: you don't get lost, slowed or surprised there, and find twice the food. More at levels 6 and 10."],
    [2, "🏹", "Fighting Style", "A way of fighting that's your specialty."],
    [2, "✨", "Spellcasting", "Know a set number of Ranger spells, cast with Wisdom. Swap one each level."],
    [3, "👁️", "Primeval Awareness", "Action: spend a spell slot to sense whether aberrations, celestials, dragons, elementals, fey, fiends or undead are within a mile."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [8, "🏃", "Land's Stride", "Difficult terrain and plants don't slow you down."],
    [10, "🌄", "Hide in Plain Sight", "Spend a minute on camouflage for +10 to Stealth while you stay still."],
  ],
  Rogue: [
    [1, "🎓", "Expertise", "Double your proficiency bonus in two skills, and two more at level 6."],
    [1, "🗡️", "Sneak Attack", "Once per turn, extra damage with a finesse or ranged weapon if you have advantage or an ally is next to the target. 1d6, plus 1d6 every two levels."],
    [1, "🤫", "Thieves' Cant", "You know the secret mix of jargon and signs that thieves use."],
    [2, "💨", "Cunning Action", "Dash, Disengage or Hide as a bonus action."],
    [5, "🌫️", "Uncanny Dodge", "Reaction: halve the damage of an attack that hits you."],
    [7, "🤸", "Evasion", "No damage on a successful DEX save for half, and half on a failure."],
    [11, "🎲", "Reliable Talent", "On checks you're proficient in, treat a roll of 9 or lower as 10."],
  ],
  Sorcerer: [
    [1, "✨", "Spellcasting", "Know a set number of Sorcerer spells, cast with Charisma. Swap one each level."],
    [2, "🪙", "Font of Magic", "Sorcery points equal to your level. Turn them into spell slots and back."],
    [3, "🌀", "Metamagic", "Two ways to twist your spells, and one more at level 10."],
  ],
  Warlock: [
    [1, "🌙", "Pact Magic", "A few powerful slots, always at your highest level, that come back on a short rest."],
    [2, "📜", "Eldritch Invocations", "Pieces of forbidden knowledge. You learn more as you level."],
    [3, "🤝", "Pact Boon", "Your patron's gift: a familiar, a weapon or a book."],
    [11, "🔯", "Mystic Arcanum", "One level 6 Warlock spell you can cast once per long rest."],
  ],
  Wizard: [
    [1, "📖", "Spellcasting", "Prepare spells from your spellbook with Intelligence. You can change the list after a long rest, and cast rituals straight from the book."],
    [1, "🔁", "Arcane Recovery", "Once per day on a short rest, regain spell slots worth up to half your level."],
  ],
};
// Subclasses: [name, {level: text}, {level: always-ready spells}, {level: spells added to the list you pick from}]
const SAVANT14 = (s) => `${s} Savant: copy ${s.toLowerCase()} spells into your book in half the time, for half the gold.`;
const SUB14 = {
  Barbarian: [
    ["Path of the Berserker", { 3: "Frenzy: while raging, make a melee attack as a bonus action each turn. You gain a level of exhaustion when the rage ends.", 6: "Mindless Rage: you can't be charmed or frightened while raging.", 10: "Intimidating Presence: action to frighten a creature within 30 ft." }],
    ["Path of the Totem Warrior", { 3: "Spirit Seeker: cast Beast Sense and Speak with Animals as rituals. Totem Spirit: rage with the power of a bear, an eagle or a wolf.", 6: "Aspect of the Beast: a gift from an animal spirit that works all the time.", 10: "Spirit Walker: cast Commune with Nature as a ritual." }],
  ],
  Bard: [
    ["College of Lore", { 3: "Bonus Proficiencies: three more skills. Cutting Words: reaction to spend Bardic Inspiration and subtract the die from an enemy's attack, check or damage.", 6: "Additional Magical Secrets: two spells from any class." }],
    ["College of Valor", { 3: "Combat Inspiration: allies can also add your Inspiration die to damage or AC. Martial Training: martial weapons, medium armor and shields.", 6: "Extra Attack: attack twice when you take the Attack action." }],
  ],
  Cleric: [
    ["Knowledge Domain", { 1: "Blessings of Knowledge: two languages, and double proficiency in two knowledge skills.", 2: "Knowledge of the Ages: Channel Divinity for proficiency with any skill or tool for 10 minutes.", 6: "Read Thoughts: Channel Divinity to read a creature's surface thoughts and give it a Suggestion.", 8: "Potent Spellcasting: add WIS to your Cleric cantrip damage." }, { 1: ["Command", "Identify"], 3: ["Augury", "Suggestion"], 5: ["Nondetection", "Speak with Dead"], 7: ["Arcane Eye", "Confusion"], 9: ["Legend Lore", "Scrying"] }],
    ["Life Domain", { 1: "Heavy Armor: you can wear heavy armor. Disciple of Life: healing spells restore 2 + the slot's level extra.", 2: "Preserve Life: Channel Divinity to share out 5 HP per level among wounded creatures within 30 ft, up to half their maximum.", 6: "Blessed Healer: healing others with a spell heals you for 2 + the slot's level.", 8: "Divine Strike: once per turn, a weapon hit deals 1d8 extra radiant damage." }, { 1: ["Bless", "Cure Wounds"], 3: ["Lesser Restoration", "Spiritual Weapon"], 5: ["Beacon of Hope", "Revivify"], 7: ["Death Ward", "Guardian of Faith"], 9: ["Mass Cure Wounds", "Raise Dead"] }],
    ["Light Domain", { 1: "Warding Flare: reaction to give an attacker disadvantage, WIS modifier times per long rest.", 2: "Radiance of the Dawn: Channel Divinity to burn enemies within 30 ft for 2d10 + your level radiant damage, CON save for half.", 6: "Improved Flare: use Warding Flare to protect others too.", 8: "Potent Spellcasting: add WIS to your Cleric cantrip damage." }, { 1: ["Light", "Burning Hands", "Faerie Fire"], 3: ["Flaming Sphere", "Scorching Ray"], 5: ["Daylight", "Fireball"], 7: ["Guardian of Faith", "Wall of Fire"], 9: ["Flame Strike", "Scrying"] }],
    ["Nature Domain", { 1: "Heavy Armor: you can wear heavy armor. Acolyte of Nature: a Druid cantrip and a nature skill.", 2: "Charm Animals and Plants: Channel Divinity to charm beasts and plants within 30 ft for a minute.", 6: "Dampen Elements: reaction to give someone within 30 ft resistance to acid, cold, fire, lightning or thunder damage.", 8: "Divine Strike: once per turn, a weapon hit deals 1d8 extra cold, fire or lightning damage." }, { 1: ["Animal Friendship", "Speak with Animals"], 3: ["Barkskin", "Spike Growth"], 5: ["Plant Growth", "Wind Wall"], 7: ["Dominate Beast", "Grasping Vine"], 9: ["Insect Plague", "Tree Stride"] }],
    ["Tempest Domain", { 1: "Heavy Armor: you can wear heavy armor and use martial weapons. Wrath of the Storm: reaction when hit in melee, 2d8 lightning or thunder damage, DEX save for half, WIS modifier times per long rest.", 2: "Destructive Wrath: Channel Divinity to deal maximum lightning or thunder damage instead of rolling.", 6: "Thunderbolt Strike: push Large or smaller creatures 10 ft when you deal lightning damage.", 8: "Divine Strike: once per turn, a weapon hit deals 1d8 extra thunder damage." }, { 1: ["Fog Cloud", "Thunderwave"], 3: ["Gust of Wind", "Shatter"], 5: ["Call Lightning", "Sleet Storm"], 7: ["Control Water", "Ice Storm"], 9: ["Destructive Wave", "Insect Plague"] }],
    ["Trickery Domain", { 1: "Blessing of the Trickster: action to give someone else advantage on Stealth for an hour.", 2: "Invoke Duplicity: Channel Divinity for a minute-long illusion of yourself that you can cast from.", 6: "Cloak of Shadows: Channel Divinity to turn invisible until the end of your next turn.", 8: "Divine Strike: once per turn, a weapon hit deals 1d8 extra poison damage." }, { 1: ["Charm Person", "Disguise Self"], 3: ["Mirror Image", "Pass without Trace"], 5: ["Blink", "Dispel Magic"], 7: ["Dimension Door", "Polymorph"], 9: ["Dominate Person", "Modify Memory"] }],
    ["War Domain", { 1: "Heavy Armor: you can wear heavy armor and use martial weapons. War Priest: attack as a bonus action after attacking, WIS modifier times per long rest.", 2: "Guided Strike: Channel Divinity to add +10 to an attack roll.", 6: "War God's Blessing: Channel Divinity as a reaction to add +10 to an ally's attack roll.", 8: "Divine Strike: once per turn, a weapon hit deals 1d8 extra damage." }, { 1: ["Divine Favor", "Shield of Faith"], 3: ["Magic Weapon", "Spiritual Weapon"], 5: ["Crusader's Mantle", "Spirit Guardians"], 7: ["Freedom of Movement", "Stoneskin"], 9: ["Flame Strike", "Hold Monster"] }],
  ],
  Druid: [
    ["Circle of the Land", { 2: "Bonus Cantrip: one more Druid cantrip. Natural Recovery: once per day on a short rest, regain spell slots worth up to half your level.", 6: "Land's Stride: difficult terrain and plants don't slow you down.", 10: "Nature's Ward: you can't be poisoned, or charmed or frightened by elementals and fey." }],
    ["Circle of the Moon", { 2: "Combat Wild Shape: change shape as a bonus action, and spend spell slots in beast form to heal 1d8 for each slot level. Circle Forms: turn into much stronger beasts.", 6: "Primal Strike: your attacks in beast form count as magical.", 10: "Elemental Wild Shape: spend both Wild Shape uses to become an air, earth, fire or water elemental." }],
  ],
  Fighter: [
    ["Battle Master", { 3: "Combat Superiority: four d8 superiority dice, back on a short rest, to fuel maneuvers. Student of War: one kind of artisan's tools.", 7: "Know Your Enemy: watch a creature for a minute to learn how it compares to you.", 10: "Improved Combat Superiority: your dice become d10s." }],
    ["Champion", { 3: "Improved Critical: critical hits on 19-20.", 7: "Remarkable Athlete: half your proficiency bonus on STR, DEX and CON checks you aren't proficient in, and longer running jumps.", 10: "Additional Fighting Style: one more fighting style." }],
    ["Eldritch Knight", { 3: "Wizard spells with Intelligence, mostly abjuration and evocation. Weapon Bond: summon a bonded weapon to your hand as a bonus action.", 7: "War Magic: after casting a cantrip, attack once as a bonus action.", 10: "Eldritch Strike: hits give a target disadvantage on its next save against your spells." }],
  ],
  Monk: [
    ["Way of the Four Elements", { 3: "Elemental Attunement: action for small effects with air, earth, fire and water. Disciple of the Elements: elemental disciplines that you pay for with ki." }],
    ["Way of the Open Hand", { 3: "Open Hand Technique: flurry hits can stop reactions, push 15 ft or knock prone.", 6: "Wholeness of Body: action, once per long rest, to heal three times your level.", 11: "Tranquility: after a long rest, creatures must make a WIS save before they can attack you, until your next long rest." }],
    ["Way of Shadow", { 3: "Shadow Arts: spend 2 ki to cast Darkness, Darkvision, Pass without Trace or Silence.", 6: "Shadow Step: bonus action to teleport 60 ft between shadows, with advantage on your next melee attack.", 11: "Cloak of Shadows: action to turn invisible in dim light or darkness until you attack or cast a spell." }],
  ],
  Paladin: [
    ["Oath of Devotion", { 3: "Sacred Weapon: Channel Divinity to add CHA to a weapon's attack rolls for a minute, and make it shine. Turn the Unholy: Channel Divinity to scare fiends and undead away for a minute.", 7: "Aura of Devotion: you and allies within 10 ft can't be charmed." }, { 3: ["Protection from Evil and Good", "Sanctuary"], 5: ["Lesser Restoration", "Zone of Truth"], 9: ["Beacon of Hope", "Dispel Magic"] }],
    ["Oath of the Ancients", { 3: "Nature's Wrath: Channel Divinity to restrain a creature with vines. Turn the Faithless: Channel Divinity to scare fey and fiends away for a minute.", 7: "Aura of Warding: you and allies within 10 ft resist damage from spells." }, { 3: ["Ensnaring Strike", "Speak with Animals"], 5: ["Moonbeam", "Misty Step"], 9: ["Plant Growth", "Protection from Energy"] }],
    ["Oath of Vengeance", { 3: "Abjure Enemy: Channel Divinity to frighten one creature and stop it in its tracks. Vow of Enmity: Channel Divinity for advantage on attacks against one creature for a minute.", 7: "Relentless Avenger: after an opportunity attack hits, move up to half your speed." }, { 3: ["Bane", "Hunter's Mark"], 5: ["Hold Person", "Misty Step"], 9: ["Haste", "Protection from Energy"] }],
  ],
  Ranger: [
    ["Beast Master", { 3: "Ranger's Companion: a beast of CR 1/4 or lower that adds your proficiency bonus and acts on your command.", 7: "Exceptional Training: bonus action to have your beast Dash, Disengage or Help, and its attacks count as magical.", 11: "Bestial Fury: your beast attacks twice." }],
    ["Hunter", { 3: "Hunter's Prey: your favorite way to bring down a foe.", 7: "Defensive Tactics: your favorite way to stay alive.", 11: "Multiattack: hit many enemies at once." }],
  ],
  Rogue: [
    ["Arcane Trickster", { 3: "Wizard spells with Intelligence, mostly enchantment and illusion. Mage Hand Legerdemain: an invisible Mage Hand that picks pockets and locks.", 9: "Magical Ambush: cast while hidden and targets have disadvantage on the save." }, { 3: ["Mage Hand"] }],
    ["Assassin", { 3: "Assassinate: advantage against anyone who hasn't acted yet, and hits on surprised creatures are critical. You gain disguise and poisoner's kits.", 9: "Infiltration Expertise: spend a week and 25 GP to build a false identity." }],
    ["Thief", { 3: "Fast Hands: pick locks, disarm traps, use items or steal as a bonus action. Second-Story Work: climb at full speed and jump further.", 9: "Supreme Sneak: advantage on Stealth if you move no more than half your speed." }],
  ],
  Sorcerer: [
    ["Draconic Bloodline", { 1: "Dragon Ancestor: you speak Draconic, and double your proficiency bonus on Charisma checks with dragons. Draconic Resilience: +1 HP per level, and AC 13 + DEX without armor.", 6: "Elemental Affinity: add CHA to spell damage of your dragon's type, and spend 1 sorcery point to resist it for an hour." }],
    ["Wild Magic", { 1: "Wild Magic Surge: casting can trigger random effects. Tides of Chaos: advantage on one attack, check or save.", 6: "Bend Luck: reaction, 2 sorcery points, to add or subtract 1d4 from someone else's roll." }],
  ],
  Warlock: [
    ["The Archfey", { 1: "Fey Presence: action, once per short rest, to charm or frighten creatures in a 10 ft cube, WIS save.", 6: "Misty Escape: reaction when hurt, once per short rest, to turn invisible and teleport 60 ft.", 10: "Beguiling Defenses: you can't be charmed, and can turn the charm back on whoever tried." }, null, { 1: ["Faerie Fire", "Sleep"], 3: ["Calm Emotions", "Phantasmal Force"], 5: ["Blink", "Plant Growth"], 7: ["Dominate Beast", "Greater Invisibility"], 9: ["Dominate Person", "Seeming"] }],
    ["The Fiend", { 1: "Dark One's Blessing: temporary HP of CHA + your level when you bring an enemy to 0 HP.", 6: "Dark One's Own Luck: once per short rest, add 1d10 to a check or save.", 10: "Fiendish Resilience: after a rest, choose a damage type to resist." }, null, { 1: ["Burning Hands", "Command"], 3: ["Blindness/Deafness", "Scorching Ray"], 5: ["Fireball", "Stinking Cloud"], 7: ["Fire Shield", "Wall of Fire"], 9: ["Flame Strike", "Hallow"] }],
    ["The Great Old One", { 1: "Awakened Mind: speak into any mind within 30 ft.", 6: "Entropic Ward: reaction, once per short rest, to give an attacker disadvantage; if it misses, you have advantage on your next attack against it.", 10: "Thought Shield: nobody can read your mind, and you resist psychic damage and deal it back." }, null, { 1: ["Dissonant Whispers", "Hideous Laughter"], 3: ["Detect Thoughts", "Phantasmal Force"], 5: ["Clairvoyance", "Sending"], 7: ["Dominate Beast", "Black Tentacles"], 9: ["Dominate Person", "Telekinesis"] }],
  ],
  Wizard: [
    ["School of Abjuration", { 2: `${SAVANT14("Abjuration")} Arcane Ward: a shield of twice your level + INT hit points that recharges when you cast abjurations.`, 6: "Projected Ward: reaction to protect someone within 30 ft with your ward.", 10: "Improved Abjuration: add your proficiency bonus to checks for Counterspell and Dispel Magic." }],
    ["School of Conjuration", { 2: `${SAVANT14("Conjuration")} Minor Conjuration: action to conjure a small object for an hour.`, 6: "Benign Transposition: action to teleport 30 ft or swap places with a willing creature. Back when you cast a conjuration.", 10: "Focused Conjuration: damage can't break your concentration on conjurations." }],
    ["School of Divination", { 2: `${SAVANT14("Divination")} Portent: roll two d20s after a long rest and swap them in for anyone's rolls later.`, 6: "Expert Divination: divination spells give back smaller slots.", 10: "The Third Eye: action for darkvision, seeing the ethereal, reading any language or seeing the invisible." }],
    ["School of Enchantment", { 2: `${SAVANT14("Enchantment")} Hypnotic Gaze: action to charm a creature within 5 ft, which stands dazed while you hold its gaze.`, 6: "Instinctive Charm: reaction to turn an attack against you onto someone else.", 10: "Split Enchantment: enchantments that target one creature can target two." }],
    ["School of Evocation", { 2: `${SAVANT14("Evocation")} Sculpt Spells: protect allies from your own blasts.`, 6: "Potent Cantrip: creatures that save against your cantrips still take half damage.", 10: "Empowered Evocation: add INT to one damage roll of your Wizard evocations." }],
    ["School of Illusion", { 2: `${SAVANT14("Illusion")} Improved Minor Illusion: make a sound and an image with one casting.`, 6: "Malleable Illusions: action to change an illusion that's still going.", 10: "Illusory Self: reaction, once per short rest, to make an attack miss." }],
    ["School of Necromancy", { 2: `${SAVANT14("Necromancy")} Grim Harvest: once per turn when a spell kills, heal twice its level, or three times for necromancy.`, 6: "Undead Thralls: Animate Dead raises one more, and your undead are tougher and hit harder.", 10: "Inured to Undeath: you resist necrotic damage, and your maximum HP can't be reduced." }, { 6: ["Animate Dead"] }],
    ["School of Transmutation", { 2: `${SAVANT14("Transmutation")} Minor Alchemy: turn wood, stone, iron, copper or silver into another for an hour.`, 6: "Transmuter's Stone: a stone that gives its holder darkvision, speed, CON saves or a resistance.", 10: "Shapechanger: cast Polymorph on yourself once per short rest without a slot, into a beast of CR 1 or lower." }],
  ],
};
const LAND14 = {
  Arctic: { 3: ["Hold Person", "Spike Growth"], 5: ["Sleet Storm", "Slow"], 7: ["Freedom of Movement", "Ice Storm"], 9: ["Commune with Nature", "Cone of Cold"] },
  Coast: { 3: ["Mirror Image", "Misty Step"], 5: ["Water Breathing", "Water Walk"], 7: ["Control Water", "Freedom of Movement"], 9: ["Conjure Elemental", "Scrying"] },
  Desert: { 3: ["Blur", "Silence"], 5: ["Create Food and Water", "Protection from Energy"], 7: ["Blight", "Hallucinatory Terrain"], 9: ["Insect Plague", "Wall of Stone"] },
  Forest: { 3: ["Barkskin", "Spider Climb"], 5: ["Call Lightning", "Plant Growth"], 7: ["Divination", "Freedom of Movement"], 9: ["Commune with Nature", "Tree Stride"] },
  Grassland: { 3: ["Invisibility", "Pass without Trace"], 5: ["Daylight", "Haste"], 7: ["Divination", "Freedom of Movement"], 9: ["Dream", "Insect Plague"] },
  Mountain: { 3: ["Spider Climb", "Spike Growth"], 5: ["Lightning Bolt", "Meld into Stone"], 7: ["Stone Shape", "Stoneskin"], 9: ["Passwall", "Wall of Stone"] },
  Swamp: { 3: ["Darkness", "Acid Arrow"], 5: ["Water Walk", "Stinking Cloud"], 7: ["Freedom of Movement", "Locate Creature"], 9: ["Insect Plague", "Scrying"] },
  Underdark: { 3: ["Spider Climb", "Web"], 5: ["Gaseous Form", "Stinking Cloud"], 7: ["Greater Invisibility", "Stone Shape"], 9: ["Cloudkill", "Insect Plague"] },
};
const KIN14 = { Drow: { 1: ["Dancing Lights"], 3: ["Faerie Fire"], 5: ["Darkness"] }, "Forest Gnome": { 1: ["Minor Illusion"] }, Tiefling: { 1: ["Thaumaturgy"], 3: ["Hellish Rebuke"], 5: ["Darkness"] } };
const STYLES14 = [
  ["Archery", "+2 to attack rolls with ranged weapons."],
  ["Defense", "+1 AC while wearing armor."],
  ["Dueling", "+2 damage with a one-handed melee weapon and no other weapon."],
  ["Great Weapon Fighting", "Reroll 1s and 2s on damage dice with two-handed melee weapons."],
  ["Protection", "Reaction with a shield: an attack against someone next to you has disadvantage."],
  ["Two-Weapon Fighting", "Add your ability modifier to the second weapon's damage."],
];
const GEN14 = [
  ["Ability Score Improvement", "", "+2 to one ability score, or +1 to two."],
  ["Alert", "", "+5 initiative, you can't be surprised while awake, and unseen attackers don't get advantage."],
  ["Athlete", "STR DEX", "Stand up quickly, climb at full speed and jump with a short run-up."],
  ["Actor", "CHA", "Advantage on Deception and Performance when pretending to be someone else, and mimic voices."],
  ["Charger", "", "After you Dash, bonus action to attack for +5 damage or shove 10 ft."],
  ["Crossbow Expert", "", "Ignore loading, fire in melee without disadvantage, and shoot a hand crossbow as a bonus action."],
  ["Defensive Duelist", "", "Reaction with a finesse weapon: add your proficiency bonus to AC against one attack.", "DEX 13"],
  ["Dual Wielder", "", "+1 AC with a weapon in each hand, and they don't have to be light."],
  ["Dungeon Delver", "", "Advantage on finding secret doors and on saves against traps, and resist trap damage."],
  ["Durable", "CON", "Hit dice you spend to heal give back at least twice your CON modifier."],
  ["Elemental Adept", "", "Your spells of one damage type ignore resistance, and 1s count as 2s.", "spellcasting"],
  ["Grappler", "", "Advantage on attacks against creatures you're grappling, and pin them.", "STR 13"],
  ["Great Weapon Master", "", "Bonus action attack after a critical hit or a kill, and take −5 to hit for +10 damage with heavy weapons."],
  ["Healer", "", "A healer's kit also restores 1 HP, or 1d6 + 4 and more once per rest."],
  ["Heavily Armored", "STR", "Training with heavy armor.", "medium armor"],
  ["Heavy Armor Master", "STR", "In heavy armor, nonmagical weapons deal 3 less damage to you.", "heavy armor"],
  ["Inspiring Leader", "", "A 10-minute speech gives six creatures temporary HP of your level + CHA.", "CHA 13"],
  ["Keen Mind", "INT", "Always know north and the time, and recall anything from the past month."],
  ["Lightly Armored", "STR DEX", "Training with light armor."],
  ["Linguist", "INT", "Three languages, and write ciphers nobody else can read."],
  ["Lucky", "", "Three luck points per long rest: roll one more d20 and pick which one counts, or do it to an attacker."],
  ["Mage Slayer", "", "Reaction to attack a caster next to you, break concentration, and resist nearby spells."],
  ["Magic Initiate", "", "Two cantrips and one level 1 spell from a class. Cast the spell once per long rest."],
  ["Martial Adept", "", "Two Battle Master maneuvers and one d6 superiority die, back on a short rest."],
  ["Medium Armor Master", "", "Medium armor doesn't make you noisy, and takes up to +3 DEX.", "medium armor"],
  ["Mobile", "", "+10 ft speed, Dash over difficult terrain, and no opportunity attacks from those you attack."],
  ["Moderately Armored", "STR DEX", "Training with medium armor and shields.", "light armor"],
  ["Mounted Combatant", "", "Fight better from the saddle, and protect your mount."],
  ["Observant", "INT WIS", "+5 to passive Perception and Investigation, and read lips."],
  ["Polearm Master", "", "A bonus-action butt strike, and opportunity attacks when enemies come into reach."],
  ["Resilient", "STR DEX CON INT WIS CHA", "Proficiency in that ability's saving throws."],
  ["Ritual Caster", "", "A book with two level 1 rituals from a class, and room for more.", "INT or WIS 13"],
  ["Savage Attacker", "", "Once per turn, reroll a melee weapon's damage dice and use either result."],
  ["Sentinel", "", "Opportunity attacks stop enemies in their tracks."],
  ["Sharpshooter", "", "Ignore cover, shoot at long range without disadvantage, and take −5 to hit for +10 damage."],
  ["Shield Master", "", "Bonus action to shove with your shield, and use it against area effects."],
  ["Skilled", "", "Any three skills or tools."],
  ["Skulker", "", "Hide in light cover, and missing with a ranged attack doesn't give you away.", "DEX 13"],
  ["Spell Sniper", "", "Double the range of attack spells, ignore cover, and learn an attack cantrip.", "spellcasting"],
  ["Tavern Brawler", "STR CON", "Improvised weapons, a 1d4 unarmed strike, and grapple as a bonus action."],
  ["Tough", "", "+2 maximum HP per level."],
  ["War Caster", "", "Advantage on concentration saves, and cast a spell as an opportunity attack.", "spellcasting"],
  ["Weapon Master", "STR DEX", "Proficiency with four weapons."],
];
const META14 = [
  ["Careful Spell", "1 point. Protect allies from your own area spells."],
  ["Distant Spell", "1 point. Double a spell's range, or make a touch spell reach 30 ft."],
  ["Empowered Spell", "1 point. Reroll up to CHA modifier damage dice."],
  ["Extended Spell", "1 point. Double the duration, up to 24 hours."],
  ["Heightened Spell", "3 points. One target has disadvantage on its first save."],
  ["Quickened Spell", "2 points. Cast an action spell as a bonus action."],
  ["Subtle Spell", "1 point. Cast without words or gestures."],
  ["Twinned Spell", "Points equal to the spell's level (1 for a cantrip): a spell that targets one creature targets a second one too."],
];
// Invocations: [name, text, level, pact it needs, spell granted, how often]
const SLOT14 = "once per long rest, with a slot";
const INVO14 = [
  ["Agonizing Blast", "Add CHA to the damage of Eldritch Blast.", 2],
  ["Armor of Shadows", "Cast Mage Armor on yourself at will.", 2, "", "Mage Armor"],
  ["Ascendant Step", "Cast Levitate on yourself at will.", 9, "", "Levitate"],
  ["Beast Speech", "Cast Speak with Animals at will.", 2, "", "Speak with Animals"],
  ["Beguiling Influence", "Proficiency in Deception and Persuasion.", 2],
  ["Bewitching Whispers", "Cast Compulsion once per long rest with a slot.", 7, "", "Compulsion", SLOT14],
  ["Book of Ancient Secrets", "Two level 1 rituals from any class in your book, and room for more.", 2, "Pact of the Tome"],
  ["Devil's Sight", "See normally in darkness, even magical darkness, out to 120 ft.", 2],
  ["Dreadful Word", "Cast Confusion once per long rest with a slot.", 7, "", "Confusion", SLOT14],
  ["Eldritch Sight", "Cast Detect Magic at will.", 2, "", "Detect Magic"],
  ["Eldritch Spear", "Eldritch Blast reaches 300 ft.", 2],
  ["Eyes of the Rune Keeper", "Read all writing.", 2],
  ["Fiendish Vigor", "Cast False Life on yourself at will.", 2, "", "False Life"],
  ["Gaze of Two Minds", "See and hear through a willing creature.", 2],
  ["Lifedrinker", "Pact weapon hits deal extra necrotic damage equal to CHA.", 12, "Pact of the Blade"],
  ["Mask of Many Faces", "Cast Disguise Self at will.", 2, "", "Disguise Self"],
  ["Minions of Chaos", "Cast Conjure Elemental once per long rest with a slot.", 9, "", "Conjure Elemental", SLOT14],
  ["Mire the Mind", "Cast Slow once per long rest with a slot.", 5, "", "Slow", SLOT14],
  ["Misty Visions", "Cast Silent Image at will.", 2, "", "Silent Image"],
  ["One with Shadows", "Action: turn invisible in dim light or darkness until you move or act.", 5],
  ["Otherworldly Leap", "Cast Jump on yourself at will.", 9, "", "Jump"],
  ["Repelling Blast", "Eldritch Blast pushes targets 10 ft.", 2],
  ["Sculptor of Flesh", "Cast Polymorph once per long rest with a slot.", 7, "", "Polymorph", SLOT14],
  ["Sign of Ill Omen", "Cast Bestow Curse once per long rest with a slot.", 5, "", "Bestow Curse", SLOT14],
  ["Thief of Five Fates", "Cast Bane once per long rest with a slot.", 2, "", "Bane", SLOT14],
  ["Thirsting Blade", "Attack twice with your pact weapon.", 5, "Pact of the Blade"],
  ["Voice of the Chain Master", "Speak and see through your familiar at any distance.", 2, "Pact of the Chain"],
  ["Whispers of the Grave", "Cast Speak with Dead at will.", 9, "", "Speak with Dead"],
];
const PACTS14 = [
  ["Pact of the Blade", "Action: conjure a magic melee weapon in any shape. You're proficient with it."],
  ["Pact of the Chain", "The Find Familiar ritual, with special forms such as an imp or a sprite that can attack."],
  ["Pact of the Tome", "A Book of Shadows with three cantrips from any class."],
];
const TOTEM14 = [["Bear", "While raging, resist all damage except psychic."], ["Eagle", "While raging, Dash as a bonus action, and opportunity attacks against you have disadvantage."], ["Wolf", "While raging, friends have advantage on melee attacks against enemies next to you."]],
  ASPECT14 = [["Bear", "Double your carrying capacity, with advantage on lifting, pushing and breaking things."], ["Eagle", "See clearly up to a mile, and dim light doesn't hurt your Perception."], ["Wolf", "Track at a fast pace and sneak at a normal one."]];
// Four Elements disciplines: [name, text, level]
const DISC14 = [
  ["Fangs of the Fire Snake", "Spend 1 ki for +10 ft reach and fire damage on unarmed strikes this turn. Each more ki adds 1d10 to a hit.", 3],
  ["Fist of Four Thunders", "Spend 2 ki to cast Thunderwave.", 3],
  ["Fist of Unbroken Air", "Spend 2 ki: STR save or 3d10 bludgeoning damage, pushed 20 ft and prone. Half damage on a success.", 3],
  ["Rush of the Gale Spirits", "Spend 2 ki to cast Gust of Wind.", 3],
  ["Shape the Flowing River", "Action: reshape ice or water in a 30 ft square.", 3],
  ["Sweeping Cinder Strike", "Spend 2 ki to cast Burning Hands.", 3],
  ["Water Whip", "Spend 2 ki: DEX save or 3d10 bludgeoning damage, and knocked prone or pulled 25 ft. Half damage on a success.", 3],
  ["Clench of the North Wind", "Spend 3 ki to cast Hold Person.", 6],
  ["Gong of the Summit", "Spend 3 ki to cast Shatter.", 6],
  ["Flames of the Phoenix", "Spend 4 ki to cast Fireball.", 11],
  ["Mist Stance", "Spend 4 ki to cast Gaseous Form on yourself.", 11],
  ["Ride the Wind", "Spend 4 ki to cast Fly on yourself.", 11],
];
const FOES14 = ["Aberrations", "Beasts", "Celestials", "Constructs", "Dragons", "Elementals", "Fey", "Fiends", "Giants", "Humanoids (two kinds)", "Monstrosities", "Oozes", "Plants", "Undead"],
  LANDS14 = ["Arctic", "Coast", "Desert", "Forest", "Grassland", "Mountain", "Swamp", "Underdark"];
const REC14 = {
  any: ["Fireball", "Counterspell", "Spirit Guardians", "Haste", "Wall of Force", "Banishment"], // Magical Secrets
  B: ["Vicious Mockery", "Minor Illusion", "Mage Hand", "Healing Word", "Faerie Fire", "Dissonant Whispers", "Thunderwave", "Heat Metal", "Invisibility", "Lesser Restoration", "Shatter", "Hypnotic Pattern", "Dispel Magic", "Polymorph", "Dimension Door", "Greater Invisibility", "Hold Monster", "Mass Cure Wounds"],
  C: ["Sacred Flame", "Guidance", "Spare the Dying", "Thaumaturgy", "Light", "Healing Word", "Bless", "Guiding Bolt", "Cure Wounds", "Spiritual Weapon", "Lesser Restoration", "Aid", "Hold Person", "Spirit Guardians", "Revivify", "Mass Healing Word", "Dispel Magic", "Banishment", "Death Ward", "Guardian of Faith", "Mass Cure Wounds", "Flame Strike", "Greater Restoration", "Heal", "Blade Barrier"],
  D: ["Produce Flame", "Guidance", "Shillelagh", "Druidcraft", "Healing Word", "Entangle", "Faerie Fire", "Goodberry", "Moonbeam", "Pass without Trace", "Lesser Restoration", "Spike Growth", "Call Lightning", "Conjure Animals", "Dispel Magic", "Polymorph", "Wall of Fire", "Ice Storm", "Mass Cure Wounds", "Greater Restoration", "Heal", "Sunbeam"],
  P: ["Bless", "Cure Wounds", "Shield of Faith", "Divine Favor", "Aid", "Find Steed", "Lesser Restoration", "Magic Weapon", "Revivify", "Dispel Magic", "Create Food and Water"],
  R: ["Hunter's Mark", "Cure Wounds", "Goodberry", "Pass without Trace", "Spike Growth", "Longstrider", "Conjure Animals", "Lesser Restoration"],
  S: ["Fire Bolt", "Ray of Frost", "Mage Hand", "Minor Illusion", "Light", "Prestidigitation", "Magic Missile", "Shield", "Mage Armor", "Misty Step", "Scorching Ray", "Fireball", "Counterspell", "Haste", "Polymorph", "Greater Invisibility", "Cone of Cold", "Disintegrate"],
  L: ["Eldritch Blast", "Mage Hand", "Minor Illusion", "Chill Touch", "Hex", "Armor of Agathys", "Hellish Rebuke", "Misty Step", "Suggestion", "Invisibility", "Counterspell", "Hypnotic Pattern", "Fly", "Dimension Door", "Banishment", "Hold Monster", "Scrying", "Circle of Death"],
  W: ["Fire Bolt", "Mage Hand", "Minor Illusion", "Prestidigitation", "Light", "Magic Missile", "Shield", "Mage Armor", "Detect Magic", "Find Familiar", "Thunderwave", "Sleep", "Misty Step", "Web", "Scorching Ray", "Invisibility", "Fireball", "Counterspell", "Haste", "Fly", "Polymorph", "Dimension Door", "Greater Invisibility", "Wall of Force", "Cone of Cold", "Disintegrate", "Chain Lightning"],
};
const EX14 = [
  ["The berserker", "Half-Orc", 0, "Outlander", "Barbarian", "Rages, shrugs off hits and refuses to go down."],
  ["The minstrel", "Half-Elf", 0, "Entertainer", "Bard", "Inspires friends and mocks foes into misery."],
  ["The healer", "Dwarf", 0, "Acolyte", "Cleric", "Tough, hard to kill and keeps the party on their feet."],
  ["The shapeshifter", "Elf", 1, "Hermit", "Druid", "Heals, tangles foes in vines and turns into beasts."],
  ["The tank", "Human", 0, "Soldier", "Fighter", "Heavy armor, sword and shield. Simple and sturdy."],
  ["The martial artist", "Elf", 1, "Urchin", "Monk", "Fast, hard to pin down and lands a flurry of blows."],
  ["The holy knight", "Dragonborn", 5, "Noble", "Paladin", "Shining armor, a sacred oath and smites that hit hard."],
  ["The hunter", "Human", 1, "Folk Hero", "Ranger", "Tracks prey and picks enemies off with a longbow."],
  ["The sneak", "Halfling", 0, "Criminal", "Rogue", "Lucky, quiet and deals big damage from the shadows."],
  ["The dragon mage", "Dragonborn", 7, "Guild Artisan", "Sorcerer", "Magic in the blood and fire on the breath."],
  ["The blaster", "Tiefling", 0, "Charlatan", "Warlock", "Throws eldritch blasts and talks their way out of trouble."],
  ["The scholar", "Gnome", 0, "Sage", "Wizard", "The biggest spellbook in the party and a plan for everything."],
];
// ---- numbers ----
const kin14 = () => SP[S.s].L[S.l[S.s] || 0] || {},
  half14 = () => Math.floor(pb() / 2),
  anc14 = () => (O("anc")[0] ? AN[O("anc")[0]][1] : ""),
  WAR14 = ["Tempest Domain", "War Domain"],
  // every weapon a class can use besides all simple (s) or martial (m) ones
  WIELD14 = {
    Barbarian: "sm", Bard: ["s", "Hand Crossbow", "Longsword", "Rapier", "Shortsword"], Cleric: "s", Fighter: "sm", Monk: ["s", "Shortsword"], Paladin: "sm", Ranger: "sm", Warlock: "s",
    Druid: ["Club", "Dagger", "Dart", "Javelin", "Mace", "Quarterstaff", "Scimitar", "Sickle", "Sling", "Spear"], Rogue: ["s", "Hand Crossbow", "Longsword", "Rapier", "Shortsword"],
    Sorcerer: ["Dagger", "Dart", "Sling", "Quarterstaff", "Light Crossbow"], Wizard: ["Dagger", "Dart", "Sling", "Quarterstaff", "Light Crossbow"],
  };
function wields14(n) {
  const w = WIELD14[cls()],
    more = [...(SP[S.s].wp || []), ...(kin14().wp || []), ...ASIL().flatMap((l) => O(`a${l}w`))];
  return w.includes(n) || w.includes(WPN[n][4][0]) || WAR14.includes(sub()) || sub() == "College of Valor" || more.includes(n);
}
function train14() {
  const c = cls(),
    kin = lin() == "Mountain Dwarf",
    f = (n) => hasFeat14(n),
    heavy = ["Fighter", "Paladin"].includes(c) || ["Life Domain", "Nature Domain", ...WAR14].includes(sub()) || f("Heavily Armored"),
    medium = heavy || kin || ["Barbarian", "Cleric", "Druid", "Ranger"].includes(c) || sub() == "College of Valor" || f("Moderately Armored");
  return { heavy, medium, light: medium || ["Bard", "Rogue", "Warlock"].includes(c) || f("Lightly Armored"), shield: ["Barbarian", "Cleric", "Druid", "Fighter", "Paladin", "Ranger"].includes(c) || sub() == "College of Valor" || f("Moderately Armored") };
}
const hasFeat14 = (n) => ASIL().some((l) => l <= S.lv && O("a" + l)[0] == n);
const tools14 = () => {
  const b = BG[S.b][7];
  return [...new Set([
    ...(b.t || []), ...["tool", "dtool", "inst", "mtool", "bmt"].flatMap(O),
    ...ASIL().flatMap((l) => O(`a${l}s`)).filter((n) => !SKN.includes(n)),
    ...(lin() == "Rock Gnome" ? ["Tinker's Tools"] : []), ...(cls() == "Rogue" ? ["Thieves' Tools"] : []), ...(cls() == "Druid" ? ["Herbalism Kit"] : []),
    ...(sub() == "Assassin" ? ["Disguise Kit", "Poisoner's Kit"] : []),
  ])];
};
const langs14 = () => [...new Set([
  "Common", ...SP[S.s].lg, ...["lang", "blang", "klang", "flang"].flatMap(O), ...ASIL().flatMap((l) => O(`a${l}lang`)),
  ...(cls() == "Druid" ? ["Druidic"] : []), ...(cls() == "Rogue" ? ["Thieves' Cant"] : []), ...(sub() == "Draconic Bloodline" ? ["Draconic"] : []),
])];
// Added to checks a character isn't trained in: Jack of All Trades and Remarkable Athlete
const dabble14 = (a) => (cls() == "Bard" && S.lv >= 2 ? half14() : sub() == "Champion" && S.lv >= 7 && ["STR", "DEX", "CON"].includes(a) ? Math.ceil(pb() / 2) : 0);
// Races raise abilities here; a few let you choose which. Until you do, it follows your class
function bon14() {
  const x = SP[S.s],
    l = kin14(),
    n = l.ch || x.ch || 0;
  S.ab.r = [...new Set([...((S.ab.mine && S.ab.r) || []), ...pri()])].filter((a) => !(x.ab || {})[a]).slice(0, n);
  return (a) => ((x.ab || {})[a] || 0) + ((l.ab || {})[a] || 0) + S.ab.r.includes(a);
}
function bonBox14(chip) {
  const x = SP[S.s],
    l = kin14(),
    n = l.ch || x.ch;
  bon14();
  const sure = AB.map((a) => [a, ((x.ab || {})[a] || 0) + ((l.ab || {})[a] || 0)]).filter((y) => y[1]);
  return `<div class="abt"><div class="chips"><span class="k">${spName()} bonus${q("Ability bonus")}</span>${sure.length == 6 ? "+1 to everything" : sure.map(([a, v]) => `<b>+${v} ${a}</b>`).join(" ")}</div>${n ? `<div class="chips"><span class="note" style="white-space:nowrap">+1 to two</span>${AB.filter((a) => !(x.ab || {})[a]).map((a) => chip(`data-r="${a}"`, S.ab.r.includes(a), a)).join("")}</div>` : ""}</div>`;
}
// ---- skills ----
// What the race gives, and one free pick for every skill the background already had
const given14 = () => SP[S.s].sk || [];
function skSrc14() {
  const c = CL[S.c][0],
    [n, from, rec] = CSK[c],
    x = SP[S.s],
    any = ["Perception", "Insight", "Stealth", "Persuasion"],
    a = [{ k: "cl", t: c + " skills", n, from, rec }],
    twice = BG[S.b][5].filter((k) => given14().includes(k)).length;
  if (x.n == "Half-Elf") a.push({ k: "hu", t: "Half-Elf · Skill Versatility", n: 2, from: [], rec: any });
  if (lin() == "Variant Human") a.push({ k: "hu", t: "Variant Human · Skill", n: 1, from: [], rec: any });
  if (twice) a.push({ k: "du", t: "Instead of a skill you'd get twice", n: twice, from: [], rec: any });
  return a;
}
// ---- every other pick ----
function choices14() {
  const c = cls(),
    lv = S.lv,
    x = SP[S.s],
    b = BG[S.b],
    kit = myKit()[3],
    out = [],
    add = (g, id, t, n, opts, rec, why) => {
      opts = opts.map((o) => (Array.isArray(o) ? o : [o, ""]));
      n = Math.min(n, opts.length);
      if (n > 0) out.push({ g, id, t, n, opts, rec: rec || [], why: why || "" });
    },
    free = (id) => SKL.filter((k) => !allSkills(id).includes(k[0])).map((k) => [k[0], k[2]]),
    // languages you don't speak yet, leaving out this pick's own
    TONGUES = [...LANGS, ...RARE].filter((l) => !x.lg.includes(l) && !(sub() == "Draconic Bloodline" && l == "Draconic")),
    tongues = (id, t, n, why) => {
      const others = ["lang", "blang", "klang", "flang", ...ASIL().map((l) => `a${l}lang`)].filter((i) => i != id).flatMap(O);
      add("", id, t, n, TONGUES.filter((l) => !others.includes(l)), [], why);
    };
  tongues("lang", "Languages", (x.lc || 0) + (kin14().lc || 0), `You already know ${["Common", ...x.lg].join(" and ")}.`);
  if (x.n == "Dwarf") add("", "dtool", "Dwarf: artisan's tools", 1, ["Brewer's Supplies", "Mason's Tools", "Smith's Tools"], ["Smith's Tools"], "You're proficient with one of these.");
  if (b[7].p) add("", "tool", `${b[0]}: ${b[7].p == ARTISAN ? "artisan's tools" : b[7].p == MUSIC ? "instrument" : "gaming set"}`, 1, b[7].p, [b[7].p == ARTISAN ? "Smith's Tools" : b[7].p[0]], "You're proficient with it.");
  tongues("blang", `${b[0]}: languages`, b[7].l || 0, "Languages you picked up along the way.");
  if (c == "Bard") add("", "inst", "Musical instruments", 3, MUSIC, ["Lute", "Flute", "Drum"]);
  if (c == "Monk") add("", "mtool", "Artisan's tools or instrument", 1, [...ARTISAN, ...MUSIC], ["Flute"]);
  if (c == "Ranger") {
    add("", "fav", "Favored Enemy", lv >= 6 ? 2 : 1, FOES14, ["Humanoids (two kinds)", "Undead"], "You track these foes more easily and know more about them. Pick what your campaign has plenty of.");
    tongues("flang", "Favored Enemy: language", lv >= 6 ? 2 : 1, "One your favored enemies speak.");
    add("", "terr", "Favored terrain", upTo({ 1: 1, 6: 2, 10: 3 }), LANDS14, ["Forest", "Mountain", "Underdark"], "You're an expert at travelling here.");
  }
  if (lv >= subAt()) {
    add("", "sub", { Cleric: "Divine Domain", Sorcerer: "Sorcerous Origin", Warlock: "Otherworldly Patron" }[c] || "Subclass", 1, SUB[c].map((s) => [s[0], s[1][subAt()]]), { Barbarian: ["Path of the Berserker"], Bard: ["College of Lore"], Cleric: ["Life Domain"], Druid: ["Circle of the Moon"], Fighter: ["Champion"], Monk: ["Way of the Open Hand"], Paladin: ["Oath of Devotion"], Ranger: ["Hunter"], Rogue: ["Thief"], Sorcerer: ["Draconic Bloodline"], Warlock: ["The Fiend"], Wizard: ["School of Evocation"] }[c], "Your specialty. It shapes the rest of your class.");
    const s = sub();
    if (s == "Knowledge Domain") {
      add("", "know", "Blessings of Knowledge: skills", 2, free("know").filter((k) => ["Arcana", "History", "Nature", "Religion"].includes(k[0])), ["Arcana", "History"], "Your proficiency bonus counts double in these.");
      tongues("klang", "Blessings of Knowledge: languages", 2);
    }
    if (s == "Nature Domain") add("", "nat", "Acolyte of Nature: skill", 1, free("nat").filter((k) => ["Animal Handling", "Nature", "Survival"].includes(k[0])), ["Survival"]);
    if (s == "College of Lore") add("", "lore", "College of Lore: skills", 3, free("lore"), ["Arcana", "History", "Insight", "Stealth"]);
    if (s == "Battle Master") {
      add("", "man", "Maneuvers", upTo({ 3: 3, 7: 5, 10: 7 }), MANEUVERS, ["Precision Attack", "Trip Attack", "Riposte", "Menacing Attack", "Parry", "Rally", "Pushing Attack"]);
      add("", "bmt", "Student of War: artisan's tools", 1, ARTISAN, ["Smith's Tools"]);
    }
    if (s == "Path of the Totem Warrior") {
      add("", "totem", "Totem Spirit", 1, TOTEM14, ["Bear"]);
      if (lv >= 6) add("", "aspect", "Aspect of the Beast", 1, ASPECT14, ["Eagle"], "It doesn't have to be the same animal.");
    }
    if (s == "Way of the Four Elements") add("", "disc", "Elemental disciplines", upTo({ 3: 1, 6: 2, 11: 3 }), DISC14.filter((d) => d[2] <= lv), lv >= 11 ? ["Flames of the Phoenix", "Water Whip", "Clench of the North Wind"] : ["Water Whip", "Fangs of the Fire Snake"]);
    if (s == "Circle of the Land") add("", "land", "Circle of the Land: land", 1, Object.entries(LAND).map(([n, l]) => [n, `${l[3].join(" and ")}, then ${l[5].join(" and ")}.`]), ["Forest"], "Where you became a Druid. Its spells are always prepared from level 3.");
    if (s == "Hunter") {
      add("", "prey", "Hunter's Prey", 1, [["Colossus Slayer", "Once per turn, +1d8 damage to a creature that's already hurt."], ["Giant Killer", "Reaction: attack a Large or larger creature next to you when it attacks you."], ["Horde Breaker", "Once per turn, attack a second creature next to the first."]], ["Colossus Slayer"]);
      if (lv >= 7) add("", "dtac", "Defensive Tactics", 1, [["Escape the Horde", "Opportunity attacks against you have disadvantage."], ["Multiattack Defense", "After a creature hits you, +4 AC against its other attacks this turn."], ["Steel Will", "Advantage on saves against being frightened."]], ["Multiattack Defense"]);
      if (lv >= 11) add("", "multi", "Multiattack", 1, [["Volley", "Action: shoot every creature within 10 ft of a point."], ["Whirlwind Attack", "Action: attack every creature next to you."]], ["Volley"]);
    }
    if (s == "Draconic Bloodline") add("", "anc", "Dragon Ancestor", 1, Object.entries(AN).map(([n, [, d]]) => [n, `${d} damage.`]), ["Red"], "It decides which of your spells hit harder from level 6.");
  }
  const styles = { Fighter: STYLES, Paladin: STYLES.filter((s) => /Def|Duel|Great|Prot/.test(s[0])), Ranger: STYLES.filter((s) => /Arch|Def|Duel|Two/.test(s[0])) }[c];
  if (styles) add("", "fs", "Fighting Style", c == "Fighter" ? 1 + (sub() == "Champion" && lv >= 10) : +(lv >= 2), styles, c == "Ranger" || kit.includes("Longbow") ? ["Archery", "Defense"] : [kit.includes("Greatsword") ? "Great Weapon Fighting" : "Dueling", "Defense"]);
  if (c == "Sorcerer" && lv >= 3) add("", "meta", "Metamagic", lv >= 10 ? 3 : 2, META, ["Quickened Spell", "Twinned Spell", "Empowered Spell"]);
  if (c == "Warlock" && lv >= 3) add("", "pact", "Pact Boon", 1, PACTS14, ["Pact of the Tome"]);
  if (c == "Warlock" && lv >= 2) add("", "inv", "Eldritch Invocations", upTo({ 2: 2, 5: 3, 7: 4, 9: 5, 12: 6 }), INVO.filter((i) => i[2] <= lv && (!i[3] || O("pact").includes(i[3]))), ["Agonizing Blast", ...(O("pact")[0] == "Pact of the Blade" ? ["Thirsting Blade"] : []), "Repelling Blast", "Devil's Sight", "Mask of Many Faces", "Book of Ancient Secrets", "Eldritch Sight"], "Some need a certain level or a Pact Boon first, and appear once you qualify.");
  const exN = { Bard: { 3: 2, 10: 4 }, Rogue: { 1: 2, 6: 4 } }[c];
  if (exN) add("", "exp", "Expertise", upTo(exN), allSkills().map((n) => [n, SKL.find((s) => s[0] == n)[2]]), { Bard: ["Persuasion", "Performance", "Deception", "Perception"], Rogue: ["Stealth", "Sleight of Hand", "Perception", "Acrobatics"] }[c], "Your proficiency bonus counts double in these skills.");
  // Ability Score Improvements, or a feat instead
  const tr = armorTraining(),
    taken = genFeats();
  for (const l of ASIL()) {
    if (l > lv) break;
    const id = "a" + l;
    add("", id, l == 1 ? "Variant Human feat" : `Level ${l} improvement`, 1, GEN.filter((f) => !(l == 1 && f == GEN[0]) && !(f != GEN[0] && f[0] != "Elemental Adept" && taken.some((t) => t[0] != id && t[1] == f[0])) && !(f[3] == "spellcasting" && !(cast() && slotStr()) && !["mi", "he"].some((k) => (S.sel[k] || []).length)) && !(f[3] == "heavy armor" && !tr.heavy) && !(f[3] == "medium armor" && !tr.medium) && !(f[3] == "light armor" && !tr.light)).map((f) => [f[0], f[2] + (f[1] ? ` +1 ${f[1].replace(/ /g, " or ").replace(/^(.*) or (.*) or/, "$1, $2 or")}.` : "") + (/13/.test(f[3] || "") ? ` Needs ${f[3]}.` : "")]), l == 1 ? [c == "Ranger" ? "Sharpshooter" : cast() ? "War Caster" : "Tough", "Tough"] : [GEN[0][0]], l == 1 ? "Humans who start this way get a feat at level 1." : "Raise your ability scores. Feats are an optional rule: ask your DM.");
    const f = O(id)[0],
      row = GEN.find((g) => g[0] == f);
    if (!row) continue;
    const base = (a) => scoreBefore(a, l),
      [p1, p2] = CL[S.c][3];
    if (row == GEN[0]) {
      const o = AB.filter((a) => base(a) <= 18).map((a) => [`+2 ${a}`, `${AN2[a][0]} ${base(a)} → ${base(a) + 2}`]);
      AB.forEach((a, i) => AB.slice(i + 1).forEach((q) => base(a) < 20 && base(q) < 20 && o.push([`+1 ${a} +1 ${q}`, `${a} ${base(a) + 1}, ${q} ${base(q) + 1}`])));
      const pair = (a, q) => (AB.indexOf(a) < AB.indexOf(q) ? `+1 ${a} +1 ${q}` : `+1 ${q} +1 ${a}`);
      add("", id + "a", `Level ${l}: ability scores`, 1, o, [base(p1) <= 18 ? `+2 ${p1}` : base(p1) == 19 ? pair(p1, p2) : `+2 ${p2}`, `+2 ${p2}`, "+2 CON"]);
    } else if (row[1]) add("", id + "a", `${f}: +1 to an ability`, 1, row[1].split(" ").filter((a) => base(a) < 20).map((a) => [`+1 ${a}`, `${AN2[a][0]} ${base(a)} → ${base(a) + 1}`]), [`+1 ${p1}`, `+1 ${p2}`]);
    if (f == "Skilled") add("", id + "s", "Skilled: skills or tools", 3, [...free(id + "s"), ...ALLTOOLS.map((t) => [t, "Tool"])], ["Perception", "Insight", "Persuasion", "Stealth", "Investigation"]);
    if (f == "Linguist") tongues(id + "lang", "Linguist: languages", 3);
    if (f == "Elemental Adept") add("", id + "t", "Elemental Adept: damage type", 1, ["Acid", "Cold", "Fire", "Lightning", "Thunder"], ["Fire"]);
    if (f == "Weapon Master") add("", id + "w", "Weapon Master: weapons", 4, Object.keys(WPN).filter((n) => O(id + "w").includes(n) || !wields14(n)), ["Longbow", "Longsword", "Rapier", "Greatsword"]);
    if (f == "Martial Adept") add("", id + "m", "Martial Adept: maneuvers", 2, MANEUVERS.filter((m) => !O("man").includes(m[0])), ["Precision Attack", "Trip Attack", "Riposte"]);
    if (f == "Magic Initiate" || f == "Ritual Caster") add("", id + "l", `${f}: class`, 1, Object.keys(LIST14).filter((n) => f != "Ritual Caster" || !["Sorcerer", "Warlock"].includes(n)), [CAST[c] && LIST14[c] && f != "Ritual Caster" ? c : "Wizard", "Wizard"], "You pick the spells once you've chosen a class.");
  }
  return out;
}
// ---- spells ----
const LIST14 = { Bard: ["B", "CHA"], Cleric: ["C", "WIS"], Druid: ["D", "WIS"], Sorcerer: ["S", "CHA"], Warlock: ["L", "CHA"], Wizard: ["W", "INT"] };
function srcs14() {
  const out = [],
    c = cast(),
    has = new Set(always().map((x) => x.n)),
    top = maxSlot(),
    fresh = (x) => !has.has(x[0]),
    push = (k, t, w, f, c0, s0, lab, a, note) => (c0 || s0) && out.push({ k, t, w, c: c0, s: s0, lab, a, note, f: (x) => (x[1] ? s0 > 0 : c0 > 0) && f(x) });
  if (c) {
    const row = subRow(),
      more = Object.values((row && row[3]) || {}).flat(),
      on = (x) => (x[2].includes(c.w) || more.includes(x[0])) && fresh(x) && x[1] <= top,
      nc = upTo(c.c) + (sub() == "Circle of the Land"),
      np = !top ? 0 : typeof c.p == "function" ? c.p() : c.p[S.lv - 1],
      school = { "Eldritch Knight": ["abj", "evo"], "Arcane Trickster": ["enc", "ill"] }[sub()];
    if (cls() == "Wizard") {
      push("book", "Spellbook", "W", on, nc, 6 + 2 * (S.lv - 1), "Spellbook spells", "INT", "Your book holds every spell you know. You prepare some of them each day.");
      push("prep", "Prepared today", "W", (x) => x[1] && (S.sel.book || []).includes(x[0]), 0, np, "Prepared spells", "INT", "Pick from your spellbook. You can change these after every long rest.");
    } else if (school) {
      const loose = S.lv >= 8 ? 2 : 1;
      push("cls", `${sub()} spells`, "W", (x) => on(x) && (!x[1] || school.includes(x[12])), nc, np - loose, "Spells known", "INT", `Most of your spells come from two schools: ${sub() == "Eldritch Knight" ? "abjuration and evocation" : "enchantment and illusion"}.`);
      push("any", "From any school", "W", (x) => x[1] && on(x) && !(S.sel.cls || []).includes(x[0]), 0, loose, "Spells known", "INT");
    } else push("cls", `${cls()} spells`, c.w, on, nc, np, typeof c.p == "function" ? "Prepared spells" : "Spells known", c.a, typeof c.p == "function" ? "You can change these after every long rest." : "You can swap one each time you gain a level.");
    if (cls() == "Bard" && S.lv >= 10) push("ms", "Magical Secrets", "any", (x) => x[1] && x[2] && fresh(x) && x[1] <= top && !(S.sel.cls || []).includes(x[0]), 0, 2, "Spells", "CHA", "Two spells from any class.");
    if (sub() == "College of Lore" && S.lv >= 6) push("disc", "Additional Magical Secrets", "any", (x) => x[1] && x[2] && fresh(x) && x[1] <= Math.min(top, 5) && ![...(S.sel.cls || []), ...(S.sel.ms || [])].includes(x[0]), 0, 2, "Spells", "CHA", "Two spells from any class.");
    if (cls() == "Warlock" && S.lv >= 11) push("arc", "Mystic Arcanum", "L", (x) => x[1] == 6 && x[2].includes("L"), 0, 1, "Level 6 spell", "CHA", "Cast it once per long rest without a slot.");
  }
  if (O("pact")[0] == "Pact of the Tome") push("tome", "Book of Shadows", "W", (x) => fresh(x) && x[2] && (!x[1] || (x[1] == 1 && x[13])), 3, O("inv").includes("Book of Ancient Secrets") ? 2 : 0, "Rituals", "CHA", "From any class.");
  if (sub() == "Nature Domain") push("nd", "Acolyte of Nature", "D", (x) => !x[1] && x[2].includes("D"), 1, 0, "", "WIS", "One Druid cantrip.");
  if (lin() == "High Elf") push("he", "High Elf cantrip", "W", (x) => !x[1] && x[2].includes("W"), 1, 0, "", "INT", "One Wizard cantrip, cast with Intelligence.");
  for (const [id, f] of genFeats()) {
    const n = O(id + "l")[0],
      [w, a] = LIST14[n] || [];
    if (f == "Magic Initiate" && n) push("mi" + id, `Magic Initiate · ${n}`, w, (x) => x[1] <= 1 && x[2].includes(w), 2, 1, "Level 1 spells", a, "Cast the level 1 spell once per long rest without a slot.");
    if (f == "Ritual Caster" && n) push(id, f, w, (x) => x[1] == 1 && x[13] && x[2].includes(w), 0, 2, "Ritual spells", a);
    if (f == "Spell Sniper") push(id, f, "L", (x) => !x[1] && x[9] == "Attack roll" && x[2], 1, 0, "", c ? c.a : "INT", "A cantrip that needs an attack roll.");
  }
  return out;
}
function always14() {
  const out = [],
    add = (list, from, a, free) => (list || []).forEach((n) => out.some((x) => x.n == n) || out.push({ n, from, a, free })),
    kin = KIN14[lin()] || KIN14[SP[S.s].n] || {},
    ca = (cast() || {}).a,
    row = subRow();
  for (const l in kin) if (+l <= S.lv) add(kin[l], lin() || SP[S.s].n, lin() == "Forest Gnome" ? "INT" : "CHA", +l > 1 ? "free once per long rest" : "");
  if (row) {
    const m = sub() == "Circle of the Land" ? LAND[O("land")[0]] : row[2];
    for (const l in m || {}) if (+l <= S.lv) add(m[l], sub(), ca);
    if (sub() == "Way of Shadow") add(["Minor Illusion"], sub(), "WIS");
    if (sub() == "School of Illusion") add(["Minor Illusion"], sub(), "INT");
  }
  if (O("pact")[0] == "Pact of the Chain") add(["Find Familiar"], "Pact of the Chain", "CHA", "ritual");
  for (const n of O("inv")) {
    const i = INVO.find((y) => y[0] == n) || [];
    if (i[4]) add([i[4]], n, "CHA", i[5] || "at will");
  }
  return out;
}
// ---- the sheet: how often things can be used, and texts with the numbers filled in ----
const uses14 = () => {
  const m = (a) => Math.max(1, md(a));
  return {
    Rage: upTo({ 1: 2, 3: 3, 6: 4, 12: 5 }), "Bardic Inspiration": m("CHA"), "Channel Divinity": cls() == "Cleric" && S.lv >= 6 ? 2 : 1, "Divine Intervention": 1, "Wild Shape": 2,
    "Second Wind": 1, "Action Surge": 1, Indomitable: 1, Ki: S.lv, "Divine Sense": Math.max(1, 1 + md("CHA")), "Lay on Hands": 5 * S.lv, "Font of Magic": S.lv, "Arcane Recovery": 1, "Mystic Arcanum": 1,
    "Breath Weapon": 1, "Relentless Endurance": 1, Lucky: 3, "Martial Adept": 1,
    "Warding Flare": m("WIS"), "Wrath of the Storm": m("WIS"), "War Priest": m("WIS"), "Natural Recovery": 1, "Combat Superiority": S.lv >= 7 ? 5 : 4, "Wholeness of Body": 1, "Tides of Chaos": 1,
    "Fey Presence": 1, "Misty Escape": 1, "Dark One's Own Luck": 1, "Entropic Ward": 1, "Arcane Ward": 2 * S.lv + md("INT"), Portent: 2, "Benign Transposition": 1, "Illusory Self": 1, Shapechanger: 1,
  };
};
const SAY14 = {
  Alert: "You can't be surprised while awake, and unseen attackers don't get advantage.",
  Observant: "Read lips.",
  Mobile: "Dash over difficult terrain, and no opportunity attacks from those you attack.",
  "Remarkable Athlete": "Longer running jumps.",
  "Medium Armor Master": "Medium armor doesn't make you noisy.",
  Assassinate: "Advantage against anyone who hasn't acted yet, and hits on surprised creatures are critical.",
};
function sayNow14() {
  const L = S.lv,
    plus = (n) => (n ? ` ${n < 0 ? "−" : "+"} ${Math.abs(n)}` : ""),
    least = (a) => Math.max(1, md(a)),
    U = uses14(),
    u = (n) => times(U[n]) + ".",
    dc = (a) => `DC ${8 + pb() + md(a)}`,
    t = SP[S.s].n == "Dragonborn" ? lin().split(" ")[0] : "Red";
  return {
    Rage: `${F.Barbarian[0][3].replace("deal extra damage", `deal +${L >= 9 ? 3 : 2} damage`)} ${u("Rage")}`,
    "Bardic Inspiration": `Bonus action: give a creature within 60 ft a d${upTo({ 1: 6, 5: 8, 10: 10 })} to add to a check, attack or save within 10 minutes. ${u("Bardic Inspiration")}`,
    "Song of Rest": `Friends who spend hit dice during a short rest with you heal an extra 1d${L >= 9 ? 8 : 6}.`,
    "Channel Divinity": cls() == "Paladin" ? "Use one of your oath's two powers. Back on a short rest." : `${u("Channel Divinity")} Back on a short rest. Turn Undead scares undead away for a minute, ${dc("WIS")} WIS save.`,
    "Destroy Undead": `Undead of CR ${upTo({ 5: "1/2", 8: "1", 11: "2" })} or lower that fail against Turn Undead are destroyed.`,
    "Divine Intervention": `Action: ask your god for help. It works on a d100 roll of ${L} or lower, then not again for 7 days.`,
    "Wild Shape": `${moon() ? "Bonus action" : "Action"}: become a beast for ${Math.floor(L / 2)} hour${L < 4 ? "" : "s"}, with its hit points. ${u("Wild Shape")} Back on a short rest.`,
    "Second Wind": `Bonus action: regain 1d10 + ${L} HP. Back on a short rest.`,
    "Martial Arts": `Use DEX for unarmed strikes and Monk weapons, roll a d${upTo({ 1: 4, 5: 6, 11: 8 })} for their damage, and make an unarmed strike as a bonus action after you attack.`,
    Ki: `${L} ki points, back on a short rest. One buys Flurry of Blows (two unarmed strikes), Patient Defense (Dodge) or Step of the Wind (Disengage or Dash), each as a bonus action. Save ${dc("WIS")}.`,
    "Deflect Missiles": `Reaction: reduce a ranged weapon hit by 1d10${plus(md("DEX") + L)}. At 0 damage you catch it, and a ki point throws it back.`,
    "Slow Fall": `Reaction: reduce falling damage by ${5 * L}.`,
    "Stunning Strike": `When you hit in melee, spend 1 ki: ${dc("WIS")} CON save or stunned until the end of your next turn.`,
    "Divine Sense": `Action: sense celestials, fiends and undead within 60 ft. ${u("Divine Sense")}`,
    "Lay on Hands": `Action: heal from a pool of ${5 * L} HP, or spend 5 HP to cure a poison or disease.`,
    "Sneak Attack": `Once per turn, ${Math.ceil(L / 2)}d6 extra damage with a finesse or ranged weapon if you have advantage or an ally is next to the target.`,
    "Font of Magic": `${L} sorcery points. Turn them into spell slots and back.`,
    "Arcane Recovery": `Once per day on a short rest, regain spell slots worth up to ${Math.ceil(L / 2)} level${L > 2 ? "s" : ""}.`,
    "Natural Recovery": `Once per day on a short rest, regain spell slots worth up to ${Math.ceil(L / 2)} level${L > 2 ? "s" : ""}.`,
    "Preserve Life": `Channel Divinity to share out ${5 * L} HP among wounded creatures within 30 ft, up to half their maximum.`,
    "Radiance of the Dawn": `Channel Divinity to burn enemies within 30 ft for 2d10 + ${L} radiant damage, ${dc("WIS")} CON save for half.`,
    "Combat Superiority": `${NUM[U["Combat Superiority"]]} d${L >= 10 ? 10 : 8} superiority dice to fuel your maneuvers, back on a short rest. Save DC ${8 + pb() + Math.max(md("STR"), md("DEX"))}.`,
    "Wholeness of Body": `Action: heal ${3 * L} HP.`,
    "Dark One's Blessing": `${Math.max(1, md("CHA") + L)} temporary HP when you bring an enemy to 0 HP.`,
    "Elemental Affinity": anc14() && `Spend a sorcery point to resist ${anc14().toLowerCase()} damage for an hour.`,
    "Arcane Ward": `A shield of ${U["Arcane Ward"]} hit points that recharges when you cast abjurations.`,
    "Empowered Spell": `1 point. Reroll up to ${least("CHA")} damage ${least("CHA") == 1 ? "die" : "dice"}.`,
    "Two-Weapon Fighting": `Add ${Math.max(0, md("STR"), md("DEX"))} to the second weapon's damage.`,
    "Inspiring Leader": `A 10-minute speech gives six creatures ${Math.max(1, L + md("CHA"))} temporary HP.`,
    "Breath Weapon": `Action: ${/Green|Silver|White|Gold|Red/.test(t) ? "a 15 ft cone" : "a line 5 ft wide and 30 ft long"}, ${upTo({ 1: 2, 6: 3, 11: 4 })}d6 ${(kin14().r || "").toLowerCase()} damage, DC ${8 + pb() + md("CON")} ${/Green|Silver|White/.test(t) ? "CON" : "DEX"} save for half. Back on a short rest.`,
  };
}
// ---- the background page ----
function bg14() {
  const b = BG[S.b],
    { l, f } = b[7];
  return grid(
    "backgrounds", "b", BG,
    (q) => [q[0], q[2], q[4], q[5], q[6], q[7].f],
    icon,
    `<h2>${b[0]}</h2><p>${b[2]}</p><ul class="tr"><li><b>Skills</b> · ${b[5].join(", ")}</li><li><b>Tools</b> · ${b[6]}</li>${l ? `<li><b>Languages</b> · ${l == 1 ? "One" : "Two"} of your choice</li>` : ""}<li><b>${b[4]}</b> · ${f}</li></ul>`,
  );
}
// A short rest brings all of these back. A rage only returns after a long one
const REST14 = ["Second Wind", "Action Surge", "Wild Shape", "Channel Divinity", "Ki", "Combat Superiority", "Martial Adept", "Breath Weapon", "Fey Presence", "Misty Escape", "Dark One's Own Luck", "Entropic Ward", "Illusory Self", "Shapechanger"];
const GF14 = { "Grasping Vine": "Dragging someone to where you want them.", "Crusader's Mantle": "Making the whole party hit harder.", "Branding Smite": "Hurting something that likes to turn invisible.", "Destructive Wave": "Turning a crowd around you to dust.", "Arms of Hadar": "Getting out when you're surrounded." },
  BRIEF14 = { "Keen Smell": "sharp nose", "Keen Hearing": "sharp ears", "Keen Sight": "sharp eyes", "Keen Hearing and Smell": "sharp ears and nose", "Keen Hearing and Sight": "sharp ears and eyes", "Keen Sight and Smell": "sharp eyes and nose", Charge: "hits harder after a charge", "Trampling Charge": "knocks down with a charge", Pounce: "knocks down with a leap", Relentless: "hard to finish off", Echolocation: "finds its way by sound", "Sure-Footed": "hard to knock down", "Blood Frenzy": "advantage against the wounded", "Web Sense": "feels what touches its web", "Underwater Camouflage": "hides underwater" };
// ---- swap it all in ----
function use2014() {
  ED = 2014;
  const list = (a, b) => a.splice(0, a.length, ...b),
    table = (a, b) => {
      for (const k in a) delete a[k];
      Object.assign(a, b);
    };
  for (const x of SP14) {
    // what a race gives your ability scores, written out as its first trait
    const say = (o) => Object.entries(o).map(([a, v]) => `+${v} ${a}`).join(", ");
    if (x.ab) x.tr = [["Ability scores", say(x.ab) + (x.ch ? ", and +1 to two others" : "")], ...x.tr];
    for (const l of x.L) if (l.ab || l.ch) l.x = [[x.ab ? `${l.n} scores` : "Ability scores", l.ch ? "+1 to two of your choice" : Object.keys(l.ab).length == 6 ? "+1 to all six" : say(l.ab)], ...l.x];
  }
  list(SP, SP14);
  list(BG, BG14);
  list(EX, EX14);
  list(STYLES, STYLES14);
  list(GEN, GEN14);
  list(META, META14);
  list(INVO, INVO14);
  list(SPL, SPL14);
  list(BEAST, BEAST14);
  list(MANEUVERS, MANEUVERS.filter((m) => !["Ambush", "Bait and Switch", "Commanding Presence", "Tactical Assessment"].includes(m[0])));
  list(LANGS, ["Dwarvish", "Elvish", "Giant", "Gnomish", "Goblin", "Halfling", "Orc"]);
  list(RARE, ["Abyssal", "Celestial", "Deep Speech", "Draconic", "Infernal", "Primordial", "Sylvan", "Undercommon"]);
  table(BGEAR, BGEAR14);
  table(EQ, EQ14);
  table(CAST, CAST14);
  table(F, F14);
  table(SUB, SUB14);
  table(LAND, LAND14);
  table(REC, REC14);
  table(STXT, STXT14);
  table(BSK, BSK14);
  table(BRIEF_TXT, {});
  table(SAY, SAY14);
  SLOTS.half[0] = "";
  // before the spells, because how many you prepare depends on your scores
  list(ST, ["Species", "Portrait", "Class", "Background", "Abilities", "Spells", "Gear", "Summary"]);
  CSK.Fighter[1] = CSK.Fighter[1].filter((n) => n != "Persuasion");
  CSK.Rogue[1] = [...CSK.Rogue[1], "Performance"];
  CSK.Wizard[1] = CSK.Wizard[1].filter((n) => n != "Nature");
  WPN.Trident[0] = "1d6";
  WPN["War Pick"][4] = "m";
  GOODS["Priest's Pack"][0] = 19;
  GOODS["Potion of Healing"][2] = "Action: heal 2d4 + 2.";
  BSTORY["Folk Hero"] = BSTORY.Farmer;
  BSTORY["Guild Artisan"] = BSTORY.Artisan;
  BSTORY.Outlander = BSTORY.Guide;
  BSTORY.Urchin = BSTORY.Wayfarer;
  NM["Half-Elf"] = NM.Elf;
  NM["Half-Orc"] = NM.Orc;
  Object.assign(GF, GF14);
  Object.assign(GL, {
    "Ability bonus": "Your race raises some of your ability scores. It's added on top of the points you spend.",
    "Prepared spells": "The levelled spells you have ready. Casting one uses a spell slot, and slots come back after a long rest.",
    "Spells known": "The levelled spells you know for good. Casting one uses a spell slot, and slots come back after a long rest (a short rest for Warlocks).",
  });
  Object.assign(BRIEF, BRIEF14);
  SKIP.add("Ability scores").add("Skills").add("Feat").add("Linguist").add("Keen Senses").add("Menacing").add("Skill Versatility").add("Hellish Resistance").add("Infernal Legacy").add("Dwarven Combat Training").add("Dwarven Armor Training").add("Elf Weapon Training").add("Drow Weapon Training").add("Steady Stride").add("Natural Explorer").add("Pact Boon").add("Heavy Armor").add("Bonus Cantrip").add("Additional Magical Secrets").add("Acolyte of Nature").add("Blessings of Knowledge").add("Totem Spirit").add("Aspect of the Beast").add("Disciple of the Elements").add("Font of Inspiration").add("Beguiling Influence").add("Multiattack").add("Book of Ancient Secrets").add("Spell Sniper");
  for (const x of SP) for (const l of x.L) SKIP.add(`${l.n} scores`);
  list(REST1, []);
  // the quiz: races and backgrounds this edition has
  const fix = (l, m) => [...new Set(l.flatMap((n) => m[n] || (m[n] === 0 ? [] : [n])))];
  for (const [, o] of QZ)
    for (const a of o) {
      if (a.b) a.b = fix(a.b, { Artisan: ["Guild Artisan"], Farmer: ["Folk Hero"], Guard: ["Soldier"], Guide: ["Outlander"], Merchant: ["Guild Artisan"], Scribe: ["Sage"], Wayfarer: ["Urchin"] });
      if (a.s?.[0] == "Goliath") Object.assign(a, { h: "A fierce half-orc.", s: ["Half-Orc"] });
      if (a.s?.[0] == "Aasimar") Object.assign(a, { t: "Between two worlds", h: "A half-elf, at home with both and neither.", s: ["Half-Elf"] });
    }
  S.l = { 0: 7 };
  S.s = S.c = S.b = 0;
  choices = choices14;
  srcs = srcs14;
  always = always14;
  bon = bon14;
  skSrc = skSrc14;
  uses = uses14;
  sayNow = sayNow14;
  bg = bg14;
  list(FIGHTERS, FIGHTERS.filter(beast));
  list(FORMREC, FORMREC.filter(beast));
  rd();
}
