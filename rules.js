// rules.js: 2024 rules tables and every build choice they offer (levels 1-12).
// Checked against the System Reference Document 5.2; options that are only in
// the Player's Handbook are summarised in our own words.
// Which edition is being played: 2024 is what's in these files. The others swap their own
// tables and functions in when they're chosen (ed2014.js, mix.js, ed35.js). MIX is Mimi's
// Custom: the 2024 rules with parts of 2014, so ED stays 2024 there
let ED = 2024,
  MIX = false;
const EDS = { 2024: "5.5e (2024)", 2014: "5e (2014)", mix: "Mimi's Custom 5/5.5e", 35: "3.5e (2003)", 30: "3.0e (2000)" };
// 3.5e and 3.0e are close relatives: most of what they share sits in ed35.js
const old3 = () => ED < 100;
const edName = () => EDS[MIX ? "mix" : ED];
const upTo = (tbl, lv = S.lv) => {
  let v = 0;
  for (const k in tbl) if (+k <= lv) v = tbl[k];
  return v;
};
const FULL = [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16],
  HALF = [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10],
  THIRD = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8];
// Spellcasting: w spell list, a ability, c cantrips by level, p prepared by level
const CAST = {
  Bard: { w: "B", a: "CHA", c: { 1: 2, 4: 3, 10: 4 }, p: FULL, s: "full" },
  Cleric: { w: "C", a: "WIS", c: { 1: 3, 4: 4, 10: 5 }, p: FULL, s: "full" },
  Druid: { w: "D", a: "WIS", c: { 1: 2, 4: 3, 10: 4 }, p: FULL, s: "full" },
  Paladin: { w: "P", a: "CHA", c: {}, p: HALF, s: "half" },
  Ranger: { w: "R", a: "WIS", c: {}, p: HALF, s: "half" },
  Sorcerer: { w: "S", a: "CHA", c: { 1: 4, 4: 5, 10: 6 }, p: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16], s: "full" },
  Warlock: { w: "L", a: "CHA", c: { 1: 2, 4: 3, 10: 4 }, p: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11], s: "pact" },
  Wizard: { w: "W", a: "INT", c: { 1: 3, 4: 4, 10: 5 }, p: FULL, s: "full" },
};
const THIRDS = { "Eldritch Knight": { w: "W", a: "INT", c: { 3: 2, 10: 3 }, p: THIRD, s: "third" }, "Arcane Trickster": { w: "W", a: "INT", c: { 3: 2, 10: 3 }, p: THIRD, s: "third" } };
// Spell slots by level, index 0 = level 1 slots
const SLOTS = {
  full: ["2", "3", "42", "43", "432", "433", "4331", "4332", "43331", "43332", "433321", "433321"],
  half: ["2", "2", "3", "3", "42", "42", "43", "43", "432", "432", "433", "433"],
  third: ["", "", "2", "3", "3", "3", "42", "42", "42", "43", "43", "43"],
  pact: ["1", "2", "02", "02", "002", "002", "0002", "0002", "00002", "00002", "00003", "00003"],
};
// Levels with an Ability Score Improvement or general feat
const ASIL = (c = CL[S.c][0]) => old3() ? [4, 8, 12] : [...(ED == 2014 && lin() == "Variant Human" ? [1] : []), 4, ...(c == "Fighter" ? [6] : []), 8, ...(c == "Rogue" ? [10] : []), 12];
const F = {
  Barbarian: [
    [1, "😡", "Rage", "Bonus action, not in heavy armor: resist bludgeoning, piercing and slashing damage, deal extra damage with Strength attacks, and get Advantage on Strength checks and saves."],
    [1, "🛡️", "Unarmored Defense", "Without armor your AC is 10 + DEX + CON. You can still use a shield."],
    [1, "⚔️", "Weapon Mastery", "Use the mastery property of your chosen melee weapons. You can swap one after a long rest."],
    [2, "👁️", "Danger Sense", "Advantage on Dexterity saves unless you're Incapacitated."],
    [2, "💢", "Reckless Attack", "Advantage on your Strength attacks until your next turn, but attacks against you have it too."],
    [3, "🌲", "Primal Knowledge", "One more Barbarian skill. While raging you can use Strength for Acrobatics, Intimidation, Perception, Stealth and Survival."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [5, "💨", "Fast Movement", "+10 ft speed while not in heavy armor."],
    [7, "🐺", "Feral Instinct", "Advantage on initiative rolls."],
    [7, "🐆", "Instinctive Pounce", "Move up to half your speed as part of entering a Rage."],
    [9, "💪", "Brutal Strike", "Give up Advantage on one reckless attack to deal +1d10 damage and either push the target or slow it."],
    [11, "🔥", "Relentless Rage", "If you drop to 0 HP while raging, a DC 10 CON save leaves you with twice your Barbarian level in HP. The DC rises by 5 each time until you rest."],
  ],
  Bard: [
    [1, "🎶", "Bardic Inspiration", "Bonus action: give a creature within 60 ft a die (d6, d8 at level 5, d10 at level 10) to add to a failed d20 roll. Uses equal your CHA modifier."],
    [1, "✨", "Spellcasting", "Cast Bard spells with Charisma. Swap one prepared spell each level."],
    [2, "🎓", "Expertise", "Double your proficiency bonus in two skills, and two more at level 9."],
    [2, "🃏", "Jack of All Trades", "Add half your proficiency bonus to skill checks you aren't proficient in."],
    [5, "🎵", "Font of Inspiration", "Regain all Bardic Inspiration on a short or long rest, or spend a spell slot to regain one use."],
    [7, "🔇", "Countercharm", "Reaction: when you or someone within 30 ft fails a save against being Charmed or Frightened, they reroll with Advantage."],
    [10, "📚", "Magical Secrets", "New prepared spells can come from the Bard, Cleric, Druid and Wizard lists."],
  ],
  Cleric: [
    [1, "✨", "Spellcasting", "Prepare Cleric spells with Wisdom. You can change the whole list after a long rest."],
    [1, "⚖️", "Divine Order", "Your sacred role: Protector or Thaumaturge."],
    [2, "☀️", "Channel Divinity", "Two uses (three at level 6). Divine Spark heals or harms with a d8 + WIS; Turn Undead scares undead away. Regain one use on a short rest."],
    [5, "🔥", "Sear Undead", "Undead that fail against Turn Undead also take WIS modifier d8s of radiant damage."],
    [7, "💫", "Blessed Strikes", "Your chosen boost: Divine Strike or Potent Spellcasting."],
    [10, "🕊️", "Divine Intervention", "Once per long rest, cast any Cleric spell of level 5 or lower without a slot or components."],
  ],
  Druid: [
    [1, "🌿", "Spellcasting", "Prepare Druid spells with Wisdom. You can change the whole list after a long rest."],
    [1, "🦉", "Druidic", "You know the secret language of Druids and always have Speak with Animals prepared."],
    [1, "🌲", "Primal Order", "Your sacred role: Magician or Warden."],
    [2, "🐻", "Wild Shape", "Bonus action: become a Beast you know for hours equal to half your level. You keep your own HP and gain temporary HP equal to your Druid level. Two uses (three at level 6)."],
    [2, "🐾", "Wild Companion", "Spend a spell slot or a Wild Shape use to cast Find Familiar without components."],
    [5, "🌱", "Wild Resurgence", "When you're out of Wild Shape uses, trade a spell slot for one. Once per long rest, do the reverse for a level 1 slot."],
    [7, "🌪️", "Elemental Fury", "Your chosen boost: Potent Spellcasting or Primal Strike."],
  ],
  Fighter: [
    [1, "🥊", "Fighting Style", "A Fighting Style feat of your choice."],
    [1, "💚", "Second Wind", "Bonus action: regain 1d10 + your Fighter level HP. Two uses (three at level 4, four at level 10); one comes back on a short rest."],
    [1, "⚔️", "Weapon Mastery", "Use the mastery property of your chosen weapons. You can swap one after a long rest."],
    [2, "⏱️", "Action Surge", "Once per short or long rest, take one extra action, except the Magic action."],
    [2, "🧠", "Tactical Mind", "When you fail an ability check, spend a Second Wind use to add 1d10. You keep the use if it still fails."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [5, "🏃", "Tactical Shift", "Move half your speed without provoking when you use Second Wind."],
    [9, "🛡️", "Indomitable", "Once per long rest, reroll a failed save and add your Fighter level."],
    [9, "🎯", "Tactical Master", "Swap a weapon's mastery for Push, Sap or Slow on an attack."],
    [11, "🗡️", "Two Extra Attacks", "Attack three times when you take the Attack action."],
  ],
  Monk: [
    [1, "👊", "Martial Arts", "Use DEX for unarmed strikes and Monk weapons, roll your martial arts die (d6, d8 at level 5, d10 at level 11), and make an unarmed strike as a bonus action."],
    [1, "🛡️", "Unarmored Defense", "Without armor or a shield your AC is 10 + DEX + WIS."],
    [2, "☯️", "Monk's Focus", "Focus points equal to your level, back on a short rest. Fuel Flurry of Blows, Patient Defense and Step of the Wind."],
    [2, "💨", "Unarmored Movement", "Extra speed without armor: +10 ft, +15 at level 6, +20 at level 10."],
    [2, "🔋", "Uncanny Metabolism", "Once per long rest when you roll initiative, regain all focus points and heal your level + a martial arts die."],
    [3, "🌀", "Deflect Attacks", "Reaction: reduce a weapon hit by 1d10 + DEX + your level. At 0 damage, spend a focus point to throw it back."],
    [4, "🍂", "Slow Fall", "Reaction: reduce falling damage by five times your level."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [5, "💫", "Stunning Strike", "Once per turn on a hit, spend a focus point: CON save or Stunned until your next turn."],
    [6, "💥", "Empowered Strikes", "Unarmed strikes can deal force damage."],
    [7, "🤸", "Evasion", "No damage on a successful DEX save for half, and half on a failure."],
    [9, "🧗", "Acrobatic Movement", "Run up walls and across liquids on your turn."],
    [10, "🔆", "Heightened Focus", "Flurry makes three strikes, Patient Defense gives temporary HP, and Step of the Wind can carry a friend."],
    [10, "🧘", "Self-Restoration", "End Charmed, Frightened or Poisoned on yourself at the end of your turn. No exhaustion from hunger or thirst."],
  ],
  Paladin: [
    [1, "🙌", "Lay on Hands", "Bonus action: heal from a pool of 5 HP per level, or spend 5 HP to end Poisoned."],
    [1, "✨", "Spellcasting", "Prepare Paladin spells with Charisma. Swap one after a long rest."],
    [1, "⚔️", "Weapon Mastery", "Use the mastery property of your chosen weapons. You can change them after a long rest."],
    [2, "🥊", "Fighting Style", "A Fighting Style feat, or Blessed Warrior for two Cleric cantrips."],
    [2, "💥", "Paladin's Smite", "Divine Smite is always prepared, and free once per long rest."],
    [3, "☀️", "Channel Divinity", "Two uses (three at level 11). Divine Sense finds celestials, fiends and undead; your oath adds more."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [5, "🐎", "Faithful Steed", "Find Steed is always prepared, and free once per long rest."],
    [6, "🔰", "Aura of Protection", "You and allies within 10 ft add your CHA modifier to saving throws."],
    [9, "🚫", "Abjure Foes", "Channel Divinity: frighten CHA modifier creatures within 60 ft and limit what they can do."],
    [10, "🦁", "Aura of Courage", "You and allies in your aura can't be Frightened."],
    [11, "🌟", "Radiant Strikes", "Melee hits deal an extra 1d8 radiant damage."],
  ],
  Ranger: [
    [1, "✨", "Spellcasting", "Prepare Ranger spells with Wisdom. Swap one after a long rest."],
    [1, "🎯", "Favored Enemy", "Hunter's Mark is always prepared, and free twice per long rest (three times at level 5, four at level 9)."],
    [1, "⚔️", "Weapon Mastery", "Use the mastery property of your chosen weapons. You can change them after a long rest."],
    [2, "🧭", "Deft Explorer", "Expertise in one skill and two more languages."],
    [2, "🏹", "Fighting Style", "A Fighting Style feat, or Druidic Warrior for two Druid cantrips."],
    [5, "⚡", "Extra Attack", "Attack twice when you take the Attack action."],
    [6, "🏃", "Roving", "+10 ft speed without heavy armor, plus climb and swim speeds."],
    [9, "🎓", "Expertise", "Expertise in two more skills."],
    [10, "🌄", "Tireless", "Magic action for 1d8 + WIS temporary HP, WIS modifier times per long rest. A short rest removes a level of exhaustion."],
  ],
  Rogue: [
    [1, "🎓", "Expertise", "Double your proficiency bonus in two skills, and two more at level 6."],
    [1, "🗡️", "Sneak Attack", "Once per turn, extra damage with a finesse or ranged weapon if you have Advantage or an ally is next to the target. 1d6, plus 1d6 every two levels."],
    [1, "🤫", "Thieves' Cant", "You know Thieves' Cant and one more language."],
    [1, "⚔️", "Weapon Mastery", "Use the mastery property of two chosen weapons. You can change them after a long rest."],
    [2, "💨", "Cunning Action", "Dash, Disengage or Hide as a bonus action."],
    [3, "🎯", "Steady Aim", "Bonus action, if you haven't moved: Advantage on your next attack, and your speed becomes 0."],
    [5, "🃏", "Cunning Strike", "Give up a Sneak Attack die to poison, trip or withdraw."],
    [5, "🌫️", "Uncanny Dodge", "Reaction: halve the damage of an attack that hits you."],
    [7, "🤸", "Evasion", "No damage on a successful DEX save for half, and half on a failure."],
    [7, "🎲", "Reliable Talent", "On checks you're proficient in, treat a roll of 9 or lower as 10."],
    [11, "✨", "Improved Cunning Strike", "Use two Cunning Strike effects at once."],
  ],
  Sorcerer: [
    [1, "✨", "Spellcasting", "Cast Sorcerer spells with Charisma. Swap one prepared spell each level."],
    [1, "🔮", "Innate Sorcery", "Bonus action, twice per long rest: for 1 minute your spell save DC goes up by 1 and your spell attacks have Advantage."],
    [2, "🪙", "Font of Magic", "Sorcery points equal to your level. Turn them into spell slots and back."],
    [2, "🌀", "Metamagic", "Two ways to twist your spells, and two more at level 10."],
    [5, "🔋", "Sorcerous Restoration", "Once per long rest, a short rest returns sorcery points up to half your level."],
    [7, "🔥", "Sorcery Incarnate", "Spend 2 sorcery points for another Innate Sorcery, and use two Metamagic options on one spell while it's active."],
  ],
  Warlock: [
    [1, "📜", "Eldritch Invocations", "Pieces of forbidden knowledge. You learn more as you level."],
    [1, "🌙", "Pact Magic", "A few powerful slots, always at your highest level, that come back on a short rest."],
    [2, "🎩", "Magical Cunning", "Once per long rest, a 1-minute rite returns half your Pact Magic slots."],
    [9, "🤝", "Contact Patron", "Contact Other Plane is always prepared, free once per long rest, and you automatically make the save."],
    [11, "🔯", "Mystic Arcanum", "One level 6 Warlock spell you can cast once per long rest."],
  ],
  Wizard: [
    [1, "📖", "Spellcasting", "Prepare spells from your spellbook with Intelligence. You can change the list after a long rest."],
    [1, "🕯️", "Ritual Adept", "Cast ritual spells straight from your spellbook without preparing them."],
    [1, "🔁", "Arcane Recovery", "Once per day on a short rest, regain spell slots worth up to half your level."],
    [2, "🎓", "Scholar", "Expertise in one knowledge skill you're proficient in."],
    [5, "🧠", "Memorize Spell", "Swap one prepared spell after a short rest."],
  ],
};
// Subclasses: [name, {level: text}, {level: always-prepared spells}]
const SUB = {
  Barbarian: [
    ["Path of the Berserker", { 3: "Frenzy: rage and attack recklessly, and your first hit each turn deals extra d6s equal to your Rage damage bonus.", 6: "Mindless Rage: you can't be Charmed or Frightened while raging.", 10: "Retaliation: reaction to strike back at a creature within 5 ft that damages you." }],
    ["Path of the Wild Heart", { 3: "Animal Speaker: cast Beast Sense and Speak with Animals as rituals. Rage of the Wilds: rage as a bear (resist nearly everything), eagle (dash and disengage) or wolf (help allies hit).", 6: "Aspect of the Wilds: owl's darkvision, panther's climbing or salmon's swimming.", 10: "Nature Speaker: cast Commune with Nature as a ritual." }],
    ["Path of the World Tree", { 3: "Vitality of the Tree: raging gives you temporary HP, and you hand more to an ally each turn.", 6: "Branches of the Tree: reaction to teleport a nearby creature next to you.", 10: "Battering Roots: +10 ft reach with heavy or versatile weapons, and Push or Topple on top of another mastery." }],
    ["Path of the Zealot", { 3: "Divine Fury: your first hit each turn while raging deals 1d6 + half your level extra. Warrior of the Gods: a pool of d12s to heal yourself.", 6: "Fanatical Focus: once per rage, reroll a failed save with a bonus.", 10: "Zealous Presence: a battle cry gives up to ten allies Advantage on attacks and saves." }],
  ],
  Bard: [
    ["College of Dance", { 3: "Dazzling Footwork: AC 10 + DEX + CHA without armor, unarmed strikes with your Inspiration die, and a free strike when you inspire.", 6: "Inspiring Movement: move with an ally out of danger. Tandem Footwork: boost the party's initiative." }],
    ["College of Glamour", { 3: "Beguiling Magic: charm or frighten a creature after casting an enchantment or illusion. Mantle of Inspiration: give allies temporary HP and a free move.", 6: "Mantle of Majesty: cast Command as a bonus action each turn for a minute." }, { 3: ["Charm Person", "Mirror Image"] }],
    ["College of Lore", { 3: "Bonus Proficiencies: three more skills. Cutting Words: reaction to subtract your Inspiration die from an enemy's roll.", 6: "Magical Discoveries: two spells from the Cleric, Druid or Wizard lists." }],
    ["College of Valor", { 3: "Combat Inspiration: allies can spend the die on AC or damage. Martial Training: martial weapons, medium armor and shields.", 6: "Extra Attack: attack twice, and swap one attack for a cantrip." }],
  ],
  Cleric: [
    ["Life Domain", { 3: "Disciple of Life: healing spells restore 2 + the slot's level extra. Preserve Life: Channel Divinity to share out 5 HP per level.", 6: "Blessed Healer: healing others heals you too." }, { 3: ["Aid", "Bless", "Cure Wounds", "Lesser Restoration"], 5: ["Mass Healing Word", "Revivify"], 7: ["Aura of Life", "Death Ward"], 9: ["Greater Restoration", "Mass Cure Wounds"] }],
    ["Light Domain", { 3: "Radiance of the Dawn: Channel Divinity for a burst of radiant damage. Warding Flare: reaction to give an attacker Disadvantage.", 6: "Improved Warding Flare: it comes back on a short rest and gives temporary HP." }, { 3: ["Burning Hands", "Faerie Fire", "Scorching Ray", "See Invisibility"], 5: ["Daylight", "Fireball"], 7: ["Arcane Eye", "Wall of Fire"], 9: ["Flame Strike", "Scrying"] }],
    ["Trickery Domain", { 3: "Blessing of the Trickster: give someone Advantage on Stealth. Invoke Duplicity: an illusory double you can cast from.", 6: "Trickster's Transposition: swap places with your double." }, { 3: ["Charm Person", "Disguise Self", "Invisibility", "Pass without Trace"], 5: ["Hypnotic Pattern", "Nondetection"], 7: ["Confusion", "Dimension Door"], 9: ["Dominate Person", "Modify Memory"] }],
    ["War Domain", { 3: "Guided Strike: Channel Divinity to add +10 to an attack roll. War Priest: attack as a bonus action, WIS modifier times.", 6: "War God's Blessing: Channel Divinity to cast Shield of Faith or Spiritual Weapon without concentration." }, { 3: ["Guiding Bolt", "Magic Weapon", "Shield of Faith", "Spiritual Weapon"], 5: ["Crusader's Mantle", "Spirit Guardians"], 7: ["Fire Shield", "Freedom of Movement"], 9: ["Hold Monster", "Steel Wind Strike"] }],
  ],
  Druid: [
    ["Circle of the Land", { 3: "Circle Spells from your land, changeable after a long rest. Land's Aid: spend Wild Shape to heal allies and hurt enemies in one burst.", 6: "Natural Recovery: cast a circle spell for free, and recover slots on a short rest.", 10: "Nature's Ward: immune to Poisoned, plus a resistance from your land." }],
    ["Circle of the Moon", { 3: "Circle Forms: stronger beasts, AC at least 13 + WIS, and temporary HP of three times your level.", 6: "Improved Circle Forms: radiant beast attacks and WIS added to CON saves.", 10: "Moonlight Step: teleport 30 ft as a bonus action with Advantage on your next attack." }, { 3: ["Cure Wounds", "Moonbeam", "Starry Wisp"], 5: ["Conjure Animals"], 7: ["Fount of Moonlight"], 9: ["Mass Cure Wounds"] }],
    ["Circle of the Sea", { 3: "Wrath of the Sea: spend Wild Shape for an aura of ocean spray that batters and pushes enemies.", 6: "Aquatic Affinity: a bigger aura and a swim speed.", 10: "Stormborn: fly, and resist cold, lightning and thunder, while the aura is up." }, { 3: ["Fog Cloud", "Gust of Wind", "Ray of Frost", "Shatter", "Thunderwave"], 5: ["Lightning Bolt", "Water Breathing"], 7: ["Control Water", "Ice Storm"], 9: ["Conjure Elemental", "Hold Monster"] }],
    ["Circle of the Stars", { 3: "Star Map: Guiding Bolt free, WIS modifier times per long rest. Starry Form: spend Wild Shape to become an Archer, Chalice or Dragon.", 6: "Cosmic Omen: add or subtract a d6 from rolls near you.", 10: "Twinkling Constellations: stronger forms you can switch each turn." }, { 3: ["Guidance", "Guiding Bolt"] }],
  ],
  Fighter: [
    ["Battle Master", { 3: "Combat Superiority: four d8 superiority dice, back on a short rest, to fuel maneuvers. Student of War: an artisan's tool and a skill.", 7: "Know Your Enemy: learn a creature's resistances and weaknesses. A fifth superiority die.", 10: "Improved Combat Superiority: your dice become d10s." }],
    ["Champion", { 3: "Improved Critical: critical hits on 19-20. Remarkable Athlete: Advantage on initiative and Athletics.", 7: "Additional Fighting Style: one more Fighting Style feat.", 10: "Heroic Warrior: gain Heroic Inspiration at the start of your turn in combat." }],
    ["Eldritch Knight", { 3: "Wizard spells with Intelligence. War Bond: summon a bonded weapon to your hand.", 7: "War Magic: swap one attack for a cantrip.", 10: "Eldritch Strike: hits give a target Disadvantage on its next save against your spells." }],
    ["Psi Warrior", { 3: "Psionic Power: energy dice to shield allies, add force damage or move things with your mind.", 7: "Telekinetic Adept: psi-powered leaps, and knock targets prone or away.", 10: "Guarded Mind: resist psychic damage and shake off charm and fear." }],
  ],
  Monk: [
    ["Warrior of Mercy", { 3: "Hand of Healing and Hand of Harm: spend focus to heal or to add necrotic damage. You gain Insight, Medicine and the Herbalism Kit.", 6: "Physician's Touch: healing also cures conditions, and harm poisons.", 11: "Flurry of Healing and Harm: heal or harm with every flurry strike." }],
    ["Warrior of Shadow", { 3: "Shadow Arts: cast Darkness and see through it, more darkvision, and the Minor Illusion cantrip.", 6: "Shadow Step: teleport between shadows and attack with Advantage.", 11: "Improved Shadow Step: spend focus to step from bright light, and strike as you arrive." }],
    ["Warrior of the Elements", { 3: "Elemental Attunement: longer reach, elemental damage, and strikes that push or pull. You know Elementalism.", 6: "Elemental Burst: spend 2 focus for an explosion of elemental damage.", 11: "Stride of the Elements: fly and swim while attuned." }],
    ["Warrior of the Open Hand", { 3: "Open Hand Technique: flurry hits can stop reactions, push 15 ft or knock prone.", 6: "Wholeness of Body: heal yourself as a bonus action.", 11: "Fleet Step: Step of the Wind after any other bonus action." }],
  ],
  Paladin: [
    ["Oath of Devotion", { 3: "Sacred Weapon: Channel Divinity to add CHA to attack rolls for 10 minutes.", 7: "Aura of Devotion: you and allies in your aura can't be Charmed." }, { 3: ["Protection from Evil and Good", "Shield of Faith"], 5: ["Aid", "Zone of Truth"], 9: ["Beacon of Hope", "Dispel Magic"] }],
    ["Oath of Glory", { 3: "Inspiring Smite: after a smite, share out temporary HP. Peerless Athlete: Advantage on Athletics and Acrobatics and longer jumps.", 7: "Aura of Alacrity: +10 ft speed for you and allies near you." }, { 3: ["Guiding Bolt", "Heroism"], 5: ["Enhance Ability", "Magic Weapon"], 9: ["Haste", "Protection from Energy"] }],
    ["Oath of the Ancients", { 3: "Nature's Wrath: Channel Divinity to restrain nearby enemies with vines.", 7: "Aura of Warding: resistance to necrotic, psychic and radiant damage in your aura." }, { 3: ["Ensnaring Strike", "Speak with Animals"], 5: ["Misty Step", "Moonbeam"], 9: ["Plant Growth", "Protection from Energy"] }],
    ["Oath of Vengeance", { 3: "Vow of Enmity: Channel Divinity for Advantage on attacks against one creature.", 7: "Relentless Avenger: opportunity attacks stop the target, and you follow." }, { 3: ["Bane", "Hunter's Mark"], 5: ["Hold Person", "Misty Step"], 9: ["Haste", "Protection from Energy"] }],
  ],
  Ranger: [
    ["Beast Master", { 3: "Primal Companion: a beast of the land, sea or sky that fights beside you.", 7: "Exceptional Training: your beast can Dash, Disengage, Dodge or Help, and deals force damage.", 11: "Bestial Fury: your beast attacks twice." }],
    ["Fey Wanderer", { 3: "Dreadful Strikes: extra psychic damage once per turn. Otherworldly Glamour: add WIS to Charisma checks, and gain a social skill.", 7: "Beguiling Twist: Advantage against charm and fear, and turn it back on others.", 11: "Fey Reinforcements: Summon Fey, free once per long rest." }, { 3: ["Charm Person"], 5: ["Misty Step"], 9: ["Summon Fey"] }],
    ["Gloom Stalker", { 3: "Dread Ambusher: add WIS to initiative, and hit harder at the start of a fight. Umbral Sight: darkvision, and invisible to darkvision.", 7: "Iron Mind: proficiency in Wisdom saves.", 11: "Stalker's Flurry: your ambush strike hits harder and can spread." }, { 3: ["Disguise Self"], 5: ["Rope Trick"], 9: ["Fear"] }],
    ["Hunter", { 3: "Hunter's Lore: learn a marked target's weaknesses. Hunter's Prey: Colossus Slayer or Horde Breaker.", 7: "Defensive Tactics: Escape the Horde or Multiattack Defense.", 11: "Superior Hunter's Prey: Hunter's Mark damage jumps to a second creature." }],
  ],
  Rogue: [
    ["Arcane Trickster", { 3: "Wizard spells with Intelligence. Mage Hand Legerdemain: an invisible, nimble Mage Hand.", 9: "Magical Ambush: cast while hidden and targets have Disadvantage on the save." }, { 3: ["Mage Hand"] }],
    ["Assassin", { 3: "Assassinate: Advantage on initiative and on creatures that haven't acted, and extra damage in round one. You gain disguise and poisoner's kits.", 9: "Infiltration Expertise: mimic people, and move while using Steady Aim." }],
    ["Soulknife", { 3: "Psionic Power: dice that rescue failed checks and allow silent talk. Psychic Blades: thrown blades of pure thought.", 9: "Soul Blades: turn a miss into a hit, or teleport to your blade." }],
    ["Thief", { 3: "Fast Hands: pick locks, disarm traps, use items or steal as a bonus action. Second-Story Work: climb and jump better.", 9: "Supreme Sneak: attack from hiding and stay hidden." }],
  ],
  Sorcerer: [
    ["Aberrant Sorcery", { 3: "Telepathic Speech: talk mind to mind. Extra psionic spells.", 6: "Psionic Sorcery: cast those spells with sorcery points, silently. Psychic Defenses: resist psychic damage, charm and fear." }, { 3: ["Arms of Hadar", "Calm Emotions", "Detect Thoughts", "Dissonant Whispers", "Mind Sliver"], 5: ["Hunger of Hadar", "Sending"], 7: ["Black Tentacles", "Summon Aberration"], 9: ["Telepathic Bond", "Telekinesis"] }],
    ["Clockwork Sorcery", { 3: "Restore Balance: reaction to cancel Advantage or Disadvantage. Extra spells of order.", 6: "Bastion of Law: spend sorcery points on a ward of d8s that absorbs damage." }, { 3: ["Aid", "Alarm", "Lesser Restoration", "Protection from Evil and Good"], 5: ["Dispel Magic", "Protection from Energy"], 7: ["Freedom of Movement", "Summon Construct"], 9: ["Greater Restoration", "Wall of Force"] }],
    ["Draconic Sorcery", { 3: "Draconic Resilience: +1 HP per level, and AC 10 + DEX + CHA without armor. Extra dragon spells.", 6: "Elemental Affinity: resist one damage type, and add CHA to spell damage of that type." }, { 3: ["Alter Self", "Chromatic Orb", "Command", "Dragon's Breath"], 5: ["Fear", "Fly"], 7: ["Arcane Eye", "Charm Monster"], 9: ["Legend Lore", "Summon Dragon"] }],
    ["Wild Magic Sorcery", { 3: "Wild Magic Surge: casting can trigger random effects. Tides of Chaos: Advantage on one roll.", 6: "Bend Luck: spend a sorcery point to add or subtract 1d4 from someone's roll." }],
  ],
  Warlock: [
    ["Archfey Patron", { 3: "Steps of the Fey: Misty Step free CHA modifier times per long rest, with a bonus effect.", 6: "Misty Escape: reaction to Misty Step when you're hurt.", 10: "Beguiling Defenses: immune to Charmed, and reflect damage." }, { 3: ["Calm Emotions", "Faerie Fire", "Misty Step", "Phantasmal Force", "Sleep"], 5: ["Blink", "Plant Growth"], 7: ["Dominate Beast", "Greater Invisibility"], 9: ["Dominate Person", "Seeming"] }],
    ["Celestial Patron", { 3: "Healing Light: a pool of 1 + your level d6s to heal as a bonus action.", 6: "Radiant Soul: resist radiant damage, and add CHA to radiant or fire damage.", 10: "Celestial Resilience: temporary HP for the party after rests." }, { 3: ["Aid", "Cure Wounds", "Guiding Bolt", "Lesser Restoration", "Light", "Sacred Flame"], 5: ["Daylight", "Revivify"], 7: ["Guardian of Faith", "Wall of Fire"], 9: ["Greater Restoration", "Summon Celestial"] }],
    ["Fiend Patron", { 3: "Dark One's Blessing: temporary HP of CHA + your level when an enemy near you drops.", 6: "Dark One's Own Luck: add 1d10 to a check or save, CHA modifier times.", 10: "Fiendish Resilience: choose a damage type to resist after each rest." }, { 3: ["Burning Hands", "Command", "Scorching Ray", "Suggestion"], 5: ["Fireball", "Stinking Cloud"], 7: ["Fire Shield", "Wall of Fire"], 9: ["Geas", "Insect Plague"] }],
    ["Great Old One Patron", { 3: "Awakened Mind: a telepathic link with someone nearby. Psychic Spells: deal psychic damage and cast unseen.", 6: "Clairvoyant Combatant: force an enemy into a one-on-one mental duel.", 10: "Eldritch Hex: Hex always prepared, and it weakens saves. Thought Shield: resist psychic damage." }, { 3: ["Detect Thoughts", "Dissonant Whispers", "Phantasmal Force", "Hideous Laughter"], 5: ["Clairvoyance", "Hunger of Hadar"], 7: ["Confusion", "Summon Aberration"], 9: ["Modify Memory", "Telekinesis"], 10: ["Hex"] }],
  ],
  Wizard: [
    ["Abjurer", { 3: "Abjuration Savant: free abjuration spells in your book. Arcane Ward: a shield of HP that recharges when you cast abjurations.", 6: "Projected Ward: protect others with your ward.", 10: "Spell Breaker: Counterspell and Dispel Magic always prepared, and better." }, { 10: ["Counterspell", "Dispel Magic"] }],
    ["Diviner", { 3: "Divination Savant: free divination spells in your book. Portent: roll two d20s after a long rest and swap them in later.", 6: "Expert Divination: divination spells give back smaller slots.", 10: "The Third Eye: darkvision, reading any language or seeing the invisible." }],
    ["Evoker", { 3: "Evocation Savant: free evocation spells in your book. Potent Cantrip: your cantrips deal half damage on a miss or a save.", 6: "Sculpt Spells: protect allies from your own blasts.", 10: "Empowered Evocation: add INT to an evocation spell's damage." }],
    ["Illusionist", { 3: "Illusion Savant: free illusion spells in your book. Improved Illusions: silent, longer-range illusions and the Minor Illusion cantrip.", 6: "Phantasmal Creatures: Summon Beast and Summon Fey as illusions.", 10: "Illusory Self: reaction to make an attack miss." }, { 3: ["Minor Illusion"], 6: ["Summon Beast", "Summon Fey"] }],
  ],
};
const LAND = { Arid: { 3: ["Blur", "Burning Hands", "Fire Bolt"], 5: ["Fireball"], 7: ["Blight"], 9: ["Wall of Stone"] }, Polar: { 3: ["Fog Cloud", "Hold Person", "Ray of Frost"], 5: ["Sleet Storm"], 7: ["Ice Storm"], 9: ["Cone of Cold"] }, Temperate: { 3: ["Misty Step", "Shocking Grasp", "Sleep"], 5: ["Lightning Bolt"], 7: ["Freedom of Movement"], 9: ["Tree Stride"] }, Tropical: { 3: ["Acid Splash", "Ray of Sickness", "Web"], 5: ["Stinking Cloud"], 7: ["Polymorph"], 9: ["Insect Plague"] } };
const SAVANT = { Abjurer: "abj", Diviner: "div", Evoker: "evo", Illusionist: "ill" };
// Lineage and species spells: name -> {level: spells}
const KIN = {
  "High Elf": { 3: ["Detect Magic"], 5: ["Misty Step"] },
  "Wood Elf": { 1: ["Druidcraft"], 3: ["Longstrider"], 5: ["Pass without Trace"] },
  Drow: { 1: ["Dancing Lights"], 3: ["Faerie Fire"], 5: ["Darkness"] },
  "Forest Gnome": { 1: ["Minor Illusion", "Speak with Animals"] },
  "Rock Gnome": { 1: ["Mending", "Prestidigitation"] },
  Abyssal: { 1: ["Thaumaturgy", "Poison Spray"], 3: ["Ray of Sickness"], 5: ["Hold Person"] },
  Chthonic: { 1: ["Thaumaturgy", "Chill Touch"], 3: ["False Life"], 5: ["Ray of Enfeeblement"] },
  Infernal: { 1: ["Thaumaturgy", "Fire Bolt"], 3: ["Hellish Rebuke"], 5: ["Darkness"] },
  Aasimar: { 1: ["Light"] },
};
const LANGS = ["Common Sign Language", "Draconic", "Dwarvish", "Elvish", "Giant", "Gnomish", "Goblin", "Halfling", "Orc"],
  RARE = ["Abyssal", "Celestial", "Deep Speech", "Infernal", "Primordial", "Sylvan", "Undercommon"],
  ARTISAN = ["Alchemist's Supplies", "Brewer's Supplies", "Calligrapher's Supplies", "Carpenter's Tools", "Cartographer's Tools", "Cobbler's Tools", "Cook's Utensils", "Glassblower's Tools", "Jeweler's Tools", "Leatherworker's Tools", "Mason's Tools", "Painter's Supplies", "Potter's Tools", "Smith's Tools", "Tinker's Tools", "Weaver's Tools", "Woodcarver's Tools"],
  CRAFTS = ["Carpenter's Tools", "Leatherworker's Tools", "Mason's Tools", "Potter's Tools", "Smith's Tools", "Tinker's Tools", "Weaver's Tools", "Woodcarver's Tools"],
  MUSIC = ["Bagpipes", "Drum", "Dulcimer", "Flute", "Horn", "Lute", "Lyre", "Pan Flute", "Shawm", "Viol"],
  GAMES = ["Dice", "Dragonchess", "Playing Cards", "Three-Dragon Ante"],
  KITS = ["Disguise Kit", "Forgery Kit", "Herbalism Kit", "Navigator's Tools", "Poisoner's Kit", "Thieves' Tools"];
const ORIGIN = [
  ["Alert", "Add your proficiency bonus to initiative, and swap initiative with a willing ally."],
  ["Crafter", "Proficiency with three artisan's tools, 20% off nonmagical items, and quick crafting after a long rest."],
  ["Healer", "Use a healer's kit so someone can spend a hit die, and reroll 1s on healing dice."],
  ["Lucky", "Luck points equal to your proficiency bonus: give yourself Advantage, or an attacker Disadvantage."],
  ["Magic Initiate", "Two cantrips and one level 1 spell from the Cleric, Druid or Wizard list. Cast the spell free once per long rest."],
  ["Musician", "Three instruments. After a rest, your song gives Heroic Inspiration to allies equal to your proficiency bonus."],
  ["Savage Attacker", "Once per turn, roll a weapon's damage dice twice and use either result."],
  ["Skilled", "Any three skills or tools."],
  ["Tavern Brawler", "Better unarmed strikes (1d4 + STR), reroll 1s on their damage, push 5 ft, and improvised weapons."],
  ["Tough", "+2 maximum HP per level."],
];
const STYLES = [
  ["Archery", "+2 to attack rolls with ranged weapons."],
  ["Blind Fighting", "Blindsight out to 10 ft."],
  ["Defense", "+1 AC while wearing armor."],
  ["Dueling", "+2 damage with a one-handed melee weapon and no other weapon."],
  ["Great Weapon Fighting", "Treat 1s and 2s as 3s on damage dice with two-handed melee weapons."],
  ["Interception", "Reaction: reduce damage to a nearby ally by 1d10 + your proficiency bonus."],
  ["Protection", "Reaction with a shield: attackers have Disadvantage against a nearby ally."],
  ["Thrown Weapon Fighting", "+2 damage with thrown weapons."],
  ["Two-Weapon Fighting", "Add your ability modifier to the extra attack's damage."],
  ["Unarmed Fighting", "Unarmed strikes deal 1d6 + STR (1d8 with free hands), and grapples hurt."],
];
// General feats (level 4+): [name, abilities it can raise, text, needs]
const GEN = [
  ["Ability Score Improvement", "", "+2 to one ability score, or +1 to two."],
  ["Actor", "CHA", "Impersonate people with Advantage, and mimic voices.", "CHA 13"],
  ["Athlete", "STR DEX", "A climb speed, quick recovery from prone, and easy jumps.", "STR or DEX 13"],
  ["Charger", "STR DEX", "Dash 10 ft further, and hit harder or push after moving 10 ft.", "STR or DEX 13"],
  ["Chef", "CON WIS", "Cook's utensils, better short rests, and treats that give temporary HP."],
  ["Crossbow Expert", "DEX", "Ignore Loading, and fire in melee without Disadvantage.", "DEX 13"],
  ["Crusher", "STR CON", "Bludgeoning hits push 5 ft, and critical hits open the target up."],
  ["Defensive Duelist", "DEX", "Reaction with a finesse weapon: add your proficiency bonus to AC.", "DEX 13"],
  ["Dual Wielder", "STR DEX", "An extra bonus-action attack with a second one-handed weapon.", "STR or DEX 13"],
  ["Durable", "CON", "Advantage on death saves, and spend a hit die as a bonus action."],
  ["Elemental Adept", "INT WIS CHA", "Your spells of one damage type ignore resistance.", "spellcasting"],
  ["Fey-Touched", "INT WIS CHA", "Misty Step and one level 1 divination or enchantment spell."],
  ["Grappler", "STR DEX", "Punch and grab at once, with Advantage against creatures you hold.", "STR or DEX 13"],
  ["Great Weapon Master", "STR", "Add your proficiency bonus to heavy weapon damage, and attack again after a critical hit or a kill.", "STR 13"],
  ["Heavily Armored", "STR CON", "Training with heavy armor.", "medium armor"],
  ["Heavy Armor Master", "STR CON", "Reduce weapon damage by your proficiency bonus in heavy armor.", "heavy armor"],
  ["Inspiring Leader", "WIS CHA", "Give six allies temporary HP after a rest.", "WIS or CHA 13"],
  ["Keen Mind", "INT", "A knowledge skill (or Expertise in it), and Study as a bonus action.", "INT 13"],
  ["Lightly Armored", "STR DEX", "Training with light armor and shields."],
  ["Mage Slayer", "STR DEX", "Break concentration more easily, and turn one failed mental save into a success."],
  ["Martial Weapon Training", "STR DEX", "Proficiency with martial weapons."],
  ["Medium Armor Master", "STR DEX", "Add up to +3 DEX to medium armor.", "medium armor"],
  ["Moderately Armored", "STR DEX", "Training with medium armor.", "light armor"],
  ["Mounted Combatant", "STR DEX WIS", "Fight better from the saddle, and protect your mount."],
  ["Observant", "INT WIS", "A skill for noticing things (or Expertise in it), and Search as a bonus action.", "INT or WIS 13"],
  ["Piercer", "STR DEX", "Reroll a piercing damage die, and roll an extra one on critical hits."],
  ["Poisoner", "DEX INT", "Brew poisons, and ignore poison resistance."],
  ["Polearm Master", "STR DEX", "A bonus-action butt strike, and reactions when enemies come into reach.", "STR or DEX 13"],
  ["Resilient", "STR DEX CON INT WIS CHA", "Proficiency in that ability's saving throws."],
  ["Ritual Caster", "INT WIS CHA", "Level 1 ritual spells equal to your proficiency bonus.", "INT, WIS or CHA 13"],
  ["Sentinel", "STR DEX", "Opportunity attacks stop enemies in their tracks.", "STR or DEX 13"],
  ["Shadow-Touched", "INT WIS CHA", "Invisibility and one level 1 illusion or necromancy spell."],
  ["Sharpshooter", "DEX", "Ignore cover, and shoot at long range or in melee without Disadvantage.", "DEX 13"],
  ["Shield Master", "STR", "Bash with your shield, and use it against area effects.", "shield"],
  ["Skill Expert", "STR DEX CON INT WIS CHA", "One new skill, and Expertise in one skill."],
  ["Skulker", "DEX", "Blindsight 10 ft, and Advantage on hiding in a fight.", "DEX 13"],
  ["Slasher", "STR DEX", "Slashing hits slow the target by 10 ft."],
  ["Speedy", "DEX CON", "+10 ft speed, and opportunity attacks against you have Disadvantage.", "DEX or CON 13"],
  ["Spell Sniper", "INT WIS CHA", "Spell attacks ignore cover, work in melee, and reach 60 ft further.", "spellcasting"],
  ["Telekinetic", "INT WIS CHA", "An invisible Mage Hand, and a bonus-action shove with your mind."],
  ["Telepathic", "INT WIS CHA", "Speak into minds within 60 ft, and cast Detect Thoughts free once a day."],
  ["War Caster", "INT WIS CHA", "Advantage on concentration saves, and cast a spell as an opportunity attack.", "spellcasting"],
  ["Weapon Master", "STR DEX", "The mastery property of one more kind of weapon."],
];
const META = [
  ["Careful Spell", "1 point. Protect allies from your own area spells."],
  ["Distant Spell", "1 point. Double a spell's range, or make a touch spell reach 30 ft."],
  ["Empowered Spell", "1 point. Reroll up to CHA modifier damage dice."],
  ["Extended Spell", "1 point. Double the duration, with Advantage on concentration."],
  ["Heightened Spell", "2 points. One target has Disadvantage on its save."],
  ["Quickened Spell", "2 points. Cast an action spell as a bonus action."],
  ["Seeking Spell", "1 point. Reroll a missed spell attack."],
  ["Subtle Spell", "1 point. Cast without words, gestures or most materials."],
  ["Transmuted Spell", "1 point. Swap between acid, cold, fire, lightning, poison and thunder."],
  ["Twinned Spell", "1 point. Add a target to a spell that could hit more with a bigger slot."],
];
// Invocations: [name, text, level, needs, spell granted]
const INVO = [
  ["Agonizing Blast", "Add CHA to the damage of a Warlock cantrip, usually Eldritch Blast.", 2],
  ["Armor of Shadows", "Cast Mage Armor on yourself at will.", 1, "", "Mage Armor"],
  ["Ascendant Step", "Cast Levitate on yourself at will.", 5, "", "Levitate"],
  ["Devil's Sight", "See normally in darkness, even magical darkness, out to 120 ft.", 2],
  ["Devouring Blade", "Your pact weapon's Extra Attack gives two extra attacks.", 12, "Thirsting Blade"],
  ["Eldritch Mind", "Advantage on saves to keep concentration.", 1],
  ["Eldritch Smite", "Spend a pact slot on a pact weapon hit for heavy force damage, and knock the target prone.", 5, "Pact of the Blade"],
  ["Eldritch Spear", "Greatly extend the range of a Warlock cantrip.", 2],
  ["Fiendish Vigor", "Cast False Life on yourself at will for the maximum temporary HP.", 2, "", "False Life"],
  ["Gaze of Two Minds", "See and cast through a willing creature.", 5],
  ["Gift of the Depths", "Breathe underwater, swim, and cast Water Breathing once a day.", 5, "", "Water Breathing"],
  ["Gift of the Protectors", "Names written in your book can't drop to 0 HP, once per day.", 9, "Pact of the Tome"],
  ["Investment of the Chain Master", "A stronger familiar that attacks as your bonus action.", 5, "Pact of the Chain"],
  ["Lessons of the First Ones", "One more Origin feat.", 2],
  ["Lifedrinker", "Pact weapon hits deal extra damage and can heal you.", 9, "Pact of the Blade"],
  ["Mask of Many Faces", "Cast Disguise Self at will.", 2, "", "Disguise Self"],
  ["Master of Myriad Forms", "Cast Alter Self at will.", 5, "", "Alter Self"],
  ["Misty Visions", "Cast Silent Image at will.", 2, "", "Silent Image"],
  ["One with Shadows", "Cast Invisibility on yourself at will in dim light or darkness.", 5, "", "Invisibility"],
  ["Otherworldly Leap", "Cast Jump on yourself at will.", 2, "", "Jump"],
  ["Pact of the Blade", "Conjure a pact weapon and attack with Charisma.", 1],
  ["Pact of the Chain", "Find Familiar at will, with special forms such as an imp or a sprite.", 1, "", "Find Familiar"],
  ["Pact of the Tome", "A Book of Shadows with three cantrips and two rituals from any class.", 1],
  ["Repelling Blast", "Your blast pushes targets 10 ft.", 2],
  ["Thirsting Blade", "Attack twice with your pact weapon.", 5, "Pact of the Blade"],
  ["Visions of Distant Realms", "Cast Arcane Eye at will.", 9, "", "Arcane Eye"],
  ["Whispers of the Grave", "Cast Speak with Dead at will.", 7, "", "Speak with Dead"],
];
const MANEUVERS = [["Ambush", "Add the die to Stealth or initiative."], ["Bait and Switch", "Swap places with an ally and boost AC."], ["Commander's Strike", "Give an attack to an ally."], ["Commanding Presence", "Add the die to a Charisma check."], ["Disarming Attack", "Extra damage, and the target may drop an item."], ["Distracting Strike", "Extra damage, and the next ally has Advantage."], ["Evasive Footwork", "Disengage and add the die to AC."], ["Feinting Attack", "Bonus action for Advantage and extra damage."], ["Goading Attack", "Extra damage, and the target struggles to hit others."], ["Lunging Attack", "Dash in for extra damage."], ["Maneuvering Attack", "Extra damage, and an ally moves safely."], ["Menacing Attack", "Extra damage, and the target may be Frightened."], ["Parry", "Reaction to reduce melee damage."], ["Precision Attack", "Add the die to an attack that missed."], ["Pushing Attack", "Extra damage, and push the target up to 15 ft."], ["Rally", "Give an ally temporary HP."], ["Riposte", "Reaction attack when an enemy misses you."], ["Sweeping Attack", "Hurt a second creature nearby."], ["Tactical Assessment", "Add the die to History, Insight or Investigation."], ["Trip Attack", "Extra damage, and the target may fall prone."]];
// Weapons: [damage, type, S strength / D ranged / F finesse, mastery, tags]
// tags: s simple, m martial, r ranged, 2 two-handed, v versatile, l light, h heavy, t thrown
const WPN = {
  Club: ["1d4", "bludgeoning", "S", "Slow", "sl"], Dagger: ["1d4", "piercing", "F", "Nick", "slt"], Greatclub: ["1d8", "bludgeoning", "S", "Push", "s2"], Handaxe: ["1d6", "slashing", "S", "Vex", "slt"], Javelin: ["1d6", "piercing", "S", "Slow", "st"], "Light Hammer": ["1d4", "bludgeoning", "S", "Nick", "slt"], Mace: ["1d6", "bludgeoning", "S", "Sap", "s"], Quarterstaff: ["1d6", "bludgeoning", "S", "Topple", "sv"], Sickle: ["1d4", "slashing", "S", "Nick", "sl"], Spear: ["1d6", "piercing", "S", "Sap", "svt"],
  Dart: ["1d4", "piercing", "F", "Vex", "srt"], "Light Crossbow": ["1d8", "piercing", "D", "Slow", "sr2"], Shortbow: ["1d6", "piercing", "D", "Vex", "sr2"], Sling: ["1d4", "bludgeoning", "D", "Slow", "sr"],
  Battleaxe: ["1d8", "slashing", "S", "Topple", "mv"], Flail: ["1d8", "bludgeoning", "S", "Sap", "m"], Glaive: ["1d10", "slashing", "S", "Graze", "mh2"], Greataxe: ["1d12", "slashing", "S", "Cleave", "mh2"], Greatsword: ["2d6", "slashing", "S", "Graze", "mh2"], Halberd: ["1d10", "slashing", "S", "Cleave", "mh2"], Lance: ["1d10", "piercing", "S", "Topple", "mh2"], Longsword: ["1d8", "slashing", "S", "Sap", "mv"], Maul: ["2d6", "bludgeoning", "S", "Topple", "mh2"], Morningstar: ["1d8", "piercing", "S", "Sap", "m"], Pike: ["1d10", "piercing", "S", "Push", "mh2"], Rapier: ["1d8", "piercing", "F", "Vex", "m"], Scimitar: ["1d6", "slashing", "F", "Nick", "ml"], Shortsword: ["1d6", "piercing", "F", "Vex", "ml"], Trident: ["1d8", "piercing", "S", "Topple", "mvt"], Warhammer: ["1d8", "bludgeoning", "S", "Push", "mv"], "War Pick": ["1d8", "piercing", "S", "Sap", "mv"], Whip: ["1d4", "slashing", "F", "Slow", "m"],
  "Hand Crossbow": ["1d6", "piercing", "D", "Vex", "mrl"], "Heavy Crossbow": ["1d10", "piercing", "D", "Push", "mrh2"], Longbow: ["1d8", "piercing", "D", "Slow", "mrh2"],
};
const RNG = { Dagger: "20/60 ft", Handaxe: "20/60 ft", Javelin: "30/120 ft", "Light Hammer": "20/60 ft", Spear: "20/60 ft", Trident: "20/60 ft", Dart: "20/60 ft", "Light Crossbow": "80/320 ft", Shortbow: "80/320 ft", Sling: "30/120 ft", "Hand Crossbow": "30/120 ft", "Heavy Crossbow": "100/400 ft", Longbow: "150/600 ft" };
const MAST = { Cleave: "hit a second creature next to the first", Graze: "deal ability modifier damage on a miss", Nick: "make the light weapon's extra attack without a bonus action", Push: "push the target 10 ft", Sap: "the target has Disadvantage on its next attack", Slow: "slow the target by 10 ft", Topple: "CON save or fall Prone", Vex: "Advantage on your next attack against the target" };
// Background gear: [items, weapons, gold]. The other option is always 50 GP.
const BGEAR = {
  Acolyte: ["Calligrapher's Supplies, Book (prayers), Holy Symbol, Parchment (10 sheets), Robe", [], 8],
  Artisan: ["Artisan's Tools, 2 Pouches, Traveler's Clothes", [], 32],
  Charlatan: ["Forgery Kit, Costume, Fine Clothes", [], 15],
  Criminal: ["2 Daggers, Thieves' Tools, Crowbar, 2 Pouches, Traveler's Clothes", ["Dagger"], 16],
  Entertainer: ["Musical Instrument, 2 Costumes, Mirror, Perfume, Traveler's Clothes", [], 11],
  Farmer: ["Sickle, Carpenter's Tools, Healer's Kit, Iron Pot, Shovel, Traveler's Clothes", ["Sickle"], 30],
  Guard: ["Spear, Light Crossbow, 20 Bolts, Gaming Set, Hooded Lantern, Manacles, Quiver, Traveler's Clothes", ["Spear", "Light Crossbow"], 12],
  Guide: ["Shortbow, 20 Arrows, Cartographer's Tools, Bedroll, Quiver, Tent, Traveler's Clothes", ["Shortbow"], 3],
  Hermit: ["Quarterstaff, Herbalism Kit, Bedroll, Book (philosophy), Lamp, Oil (3 flasks), Traveler's Clothes", ["Quarterstaff"], 16],
  Merchant: ["Navigator's Tools, 2 Pouches, Traveler's Clothes", [], 22],
  Noble: ["Gaming Set, Fine Clothes, Perfume", [], 29],
  Sage: ["Quarterstaff, Calligrapher's Supplies, Book (history), Parchment (8 sheets), Robe", ["Quarterstaff"], 8],
  Sailor: ["Dagger, Navigator's Tools, Rope, Traveler's Clothes", ["Dagger"], 20],
  Scribe: ["Calligrapher's Supplies, Fine Clothes, Lamp, Oil (3 flasks), Parchment (12 sheets)", [], 23],
  Soldier: ["Spear, Shortbow, 20 Arrows, Gaming Set, Healer's Kit, Quiver, Traveler's Clothes", ["Spear", "Shortbow"], 14],
  Wayfarer: ["2 Daggers, Thieves' Tools, Gaming Set, Bedroll, 2 Pouches, Traveler's Clothes", ["Dagger"], 16],
};
// Recommended spells for beginners, by list
const REC = {
  B: ["Vicious Mockery", "Minor Illusion", "Mage Hand", "Healing Word", "Dissonant Whispers", "Faerie Fire", "Thunderwave", "Heat Metal", "Shatter", "Lesser Restoration", "Hypnotic Pattern", "Dispel Magic", "Mass Healing Word", "Dimension Door", "Greater Invisibility", "Greater Restoration", "Mass Cure Wounds", "Irresistible Dance"],
  C: ["Sacred Flame", "Guidance", "Spare the Dying", "Thaumaturgy", "Light", "Healing Word", "Bless", "Guiding Bolt", "Cure Wounds", "Spiritual Weapon", "Lesser Restoration", "Aid", "Spirit Guardians", "Revivify", "Dispel Magic", "Banishment", "Guardian of Faith", "Greater Restoration", "Flame Strike", "Heal"],
  D: ["Produce Flame", "Guidance", "Shillelagh", "Starry Wisp", "Healing Word", "Entangle", "Faerie Fire", "Goodberry", "Moonbeam", "Pass without Trace", "Lesser Restoration", "Call Lightning", "Conjure Animals", "Revivify", "Polymorph", "Wall of Fire", "Greater Restoration", "Cone of Cold", "Heal"],
  P: ["Bless", "Cure Wounds", "Shield of Faith", "Searing Smite", "Aid", "Lesser Restoration", "Magic Weapon", "Revivify", "Dispel Magic", "Remove Curse"],
  R: ["Cure Wounds", "Goodberry", "Ensnaring Strike", "Longstrider", "Pass without Trace", "Spike Growth", "Aid", "Conjure Animals", "Revivify", "Dispel Magic"],
  S: ["Fire Bolt", "Ray of Frost", "Mage Hand", "Sorcerous Burst", "Minor Illusion", "Light", "Magic Missile", "Shield", "Mage Armor", "Chromatic Orb", "Misty Step", "Scorching Ray", "Fireball", "Counterspell", "Haste", "Polymorph", "Greater Invisibility", "Cone of Cold", "Disintegrate"],
  L: ["Eldritch Blast", "Mage Hand", "Minor Illusion", "Chill Touch", "Hex", "Armor of Agathys", "Hellish Rebuke", "Misty Step", "Suggestion", "Invisibility", "Counterspell", "Hypnotic Pattern", "Fly", "Dimension Door", "Banishment", "Hold Monster", "Eyebite"],
  W: ["Fire Bolt", "Mage Hand", "Minor Illusion", "Prestidigitation", "Light", "Magic Missile", "Shield", "Mage Armor", "Detect Magic", "Find Familiar", "Thunderwave", "Sleep", "Misty Step", "Web", "Scorching Ray", "Invisibility", "Fireball", "Counterspell", "Fly", "Haste", "Dispel Magic", "Polymorph", "Dimension Door", "Greater Invisibility", "Ice Storm", "Wall of Force", "Cone of Cold", "Telekinesis", "Hold Monster", "Chain Lightning", "Disintegrate"],
};
