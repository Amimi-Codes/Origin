// storyData.js: name parts and backstory pieces for the Story step
// Names are built as start + ending, so each one gets a pronunciation and a
// meaning. Parts are "text/sound/meaning"; starts end in a consonant and
// endings begin with a vowel so any pair reads cleanly.
// f / m / n = feminine, masculine and neutral endings; l = family names.
const NM = {
  Aasimar: {
    s: "Aur/or/golden Cel/sel/heavenly Ser/sehr/serene Lum/loom/glowing Ev/ev/hopeful Mir/meer/wondrous Sol/sol/sunlit Ar/ar/lofty Tir/teer/faithful Hal/hal/blessed",
    f: "iel/ee-EL/grace ina/EE-nah/promise ea/AY-ah/light",
    m: "ion/EE-on/guardian ael/ah-EL/messenger us/uss/shield",
    n: "is/iss/dawn en/en/feather or/or/bell",
    l: "Dawnbringer Lightward Halcyon Brightmantle Sunhallow Starward Gracewing Morningvale Clearbell Everlight Goldfeather Truevow",
  },
  Elf: {
    s: "Syl/sil/silver Ael/ayl/dawn Lor/lor/forest Nyr/neer/night Vael/vayl/quiet Fin/fin/bright Cael/kayl/sky Ith/ith/moonlit Thal/thal/ancient Mir/meer/river Eir/air/gentle Sor/sor/autumn",
    f: "ara/AH-rah/song iel/ee-EL/star enna/EN-nah/blossom ithra/ITH-rah/dancer",
    m: "ion/EE-on/wanderer andir/AN-deer/hunter oril/or-IL/blade ethas/EH-thas/keeper",
    n: "in/in/leaf aris/AR-iss/dreamer en/en/breeze",
    l: "Dawnlight Starshadow Sunveil Moonbrook Silverleaf Windwhisper Nightbloom Riverglass Duskwillow Oakensong Mistvale Brightbough",
  },
  Drow: {
    s: "Zyr/zeer/shadow Vel/vel/silent Quil/kwil/veiled Ilv/ilv/web-spun Drez/drez/dark Shal/shahl/hidden Nym/nim/midnight Xar/zar/sharp Mal/mal/deep Riz/riz/restless",
    f: "ara/AH-rah/blade ethra/ETH-rah/secret ynne/in/whisper",
    m: "aun/awn/stalker inar/IN-ar/fang oth/oth/warden",
    n: "iss/iss/thread yl/ill/ember ae/ay/echo",
    l: "Duskweaver Nightglass Shadesilk Gloamthorn Vaultborn Webwright Blackmantle Underfall Moonless Veilstrider",
  },
  Human: {
    s: "Alv/alv/steadfast Ros/roz/gentle Mar/mar/sea-born Ced/sed/kind Win/win/joyful Ber/bear/bold Hal/hal/loyal Cor/kor/true Tam/tam/humble Gar/gar/brave",
    f: "ina/EE-nah/daughter ella/EL-lah/light eth/eth/promise",
    m: "an/an/traveler in/in/friend ard/ard/guardian",
    n: "en/en/heart is/iss/spirit ely/EH-lee/meadow",
    l: "Ashford Thorne Hawthorne Blackwood Fairweather Marsh Holloway Redfern Stonebridge Whitlock Carrow Vale",
  },
  Dwarf: {
    s: "Thor/thor/thunder Dag/dag/iron Kaz/kaz/stone Bal/bal/mighty Grun/groon/stubborn Helg/helg/hallowed Dur/door/enduring Brom/brom/bronze Run/roon/rune Ast/ast/ember",
    f: "ina/EE-nah/daughter ild/ild/shield etha/ETH-ah/hearth",
    m: "in/in/hammer ok/ok/fist und/oond/warden",
    n: "ar/ar/forge en/en/pick ik/ik/vein",
    l: "Stonehelm Ironbraid Copperkettle Deepdelver Goldvein Anvilson Hammerfall Granitebrow Emberforge Coalbeard Runecutter Flintmantle",
  },
  Halfling: {
    s: "Fen/fen/cheerful Ros/roz/rosy Mer/mehr/merry Tob/tohb/lucky Cor/kor/golden Wil/wil/nimble Dais/dayz/sunny Per/pehr/little Bel/bel/sweet Nel/nel/clever",
    f: "ina/EE-nah/blossom ella/EL-lah/song etta/ET-tah/berry",
    m: "in/in/wanderer o/oh/friend ert/ert/baker",
    n: "ie/ee/hearth an/an/meadow ow/oh/willow",
    l: "Butterbrook Honeypot Thistledown Applebarrel Warmhearth Quickstep Underbough Goosefeather Meadowlark Crumbwell Hillwhistle Pennyroyal",
  },
  Gnome: {
    s: "Fib/fib/clever Zik/zik/sparking Nim/nim/quick Wim/wim/whimsical Tin/tin/tinkering Quib/kwib/curious Jeb/jeb/busy Orl/orl/glittering Pell/pel/tiny Dab/dab/daring",
    f: "illa/IL-lah/gear abelle/ah-BEL/bell itta/IT-tah/spark",
    m: "orn/orn/cog ert/ert/spring ettin/EH-tin/lantern",
    n: "ix/iks/riddle een/een/button ow/oh/lens",
    l: "Cogwhistle Sprocketspring Glimmergear Fizzlebang Copperpot Tinkertop Wobblewick Sparkgem Bafflestone Lanternlight Thimblefoot Quickfuse",
  },
  Goliath: {
    s: "Var/var/storm Kav/kahv/stone Thal/thal/high Gath/gath/mountain Or/or/eagle Vaun/vawn/winter Keth/keth/summit Nar/nar/avalanche Ulm/ulm/glacier",
    f: "ia/EE-ah/strider ola/OH-lah/singer enna/EN-nah/watcher",
    m: "ak/ak/breaker un/oon/climber oth/oth/bearer",
    n: "i/ee/walker eo/AY-oh/caller an/an/seeker",
    l: "Bearstride Skywatcher Stonebreaker Longstride Steadyhand Wordkeeper Peakborn Threadwalker Boulderback Dawncaller Hornbearer Lonehunter",
  },
  Orc: {
    s: "Gruz/grooz/savage Kar/kar/red Ur/oor/wolf Drog/drog/iron Shar/shar/fierce Maz/maz/burning Krul/krool/unbroken Vor/vor/hungry Thog/thog/heavy Rag/rag/raging",
    f: "asha/AH-shah/claw ila/EE-lah/storm enka/EN-kah/arrow",
    m: "ug/ug/fist ash/ash/axe um/oom/drum",
    n: "ak/ak/tusk ek/ek/howl oz/oz/bone",
    l: "Skullsplitter Ironjaw Bonebreaker Wolfhowl Redtusk Stormaxe Ashmaw Thunderfist Grimscar Bloodmoon Stonehide Warbrand",
  },
  Dragonborn: {
    s: "Bahr/bar/burning Rhog/rohg/roaring Kriv/kriv/proud Sor/sor/soaring Tor/tor/thunder Vyr/veer/ancient Zar/zar/gleaming Arj/arj/honored Drax/draks/scaled Kel/kel/wise",
    f: "inn/in/flame aera/AIR-ah/wing ysa/EE-sah/scale",
    m: "ash/ash/claw arr/ar/fang oth/oth/breath",
    n: "ix/iks/ember un/oon/horn el/el/hoard",
    l: "Flamescale Stormwing Goldclaw Ashbreath Ironscale Embercrest Skyrender Thunderhorn Oathfang Cinderwing Bronzeheart Brightscale",
  },
  Tiefling: {
    s: "Mor/mor/dusk Kal/kal/ember Dam/dam/defiant Lev/lev/cunning Vex/veks/restless Bel/bel/smoldering Cas/kas/fallen Ner/nehr/midnight Raz/raz/crimson Az/az/arcane",
    f: "ista/EE-stah/flame ea/AY-ah/whisper ira/EER-ah/thorn",
    m: "os/ohs/oath ius/EE-us/horn eth/eth/shadow",
    n: "is/iss/fate ai/eye/star en/en/riddle",
    l: "Cinderborn Duskbane Hopewell Ravenmark Smokeheart Thornwish Emberveil Solace Vesper Grimlight Candlewick Nightember",
  },
};
// Backstories: one line on where they came from (a), one on what went wrong
// (b), one on their class (CSTORY), one on why they left (WHY).
// {n} name, {they} {them} {their} pronouns, capitalised at a sentence start.
// Keep it in the past tense and avoid "{they} was/were": it must read right
// for she, he and they.
const BSTORY = {
  Acolyte: {
    a: ["{n} grew up in a hillside temple, lighting candles before dawn and copying prayers by hand.", "Left on the temple steps as a baby, {n} learned to walk between the pews."],
    b: ["Then a relic vanished from the altar, and {their} mentor took the blame.", "Everything changed the night a statue spoke, and only {they} heard it.", "When the temple closed its doors to the plague-struck, {they} opened a window instead."],
  },
  Artisan: {
    a: ["{n} spent {their} youth sweeping sawdust in a guild workshop until {they} earned a bench of {their} own.", "By sixteen, {n} could tell good steel from bad by the sound it made."],
    b: ["{Their} finest piece was sold under a rival's name, and the guild looked away.", "A stranger paid in ancient coin for a lock with no key, then never came back for it.", "One night the workshop burned, and someone had barred the door from outside."],
  },
  Charlatan: {
    a: ["{n} sold miracle tonics from a painted cart and never used the same name twice.", "{n} learned early that people paid more for a good story than for the truth."],
    b: ["Then a fake cure actually worked, and desperate people began to follow {them}.", "{They} conned the wrong noble, who turned out to be running a far bigger con.", "A forged letter {they} wrote for a few silver started a very real feud."],
  },
  Criminal: {
    a: ["{n} knew every rooftop in the city and which windows never quite locked.", "{n} ran messages for a smuggling crew before {they} could read them."],
    b: ["One job went wrong: the chest held a prisoner, not gold, and {they} let them go.", "{Their} partner vanished with the haul and left a single playing card behind.", "{They} stole a ring that whispered, and the owner wanted it back badly."],
  },
  Entertainer: {
    a: ["{n} grew up in the back of a travelling troupe's wagon, asleep on the costumes.", "{n} first took the stage at six, and the applause never quite left {their} ears."],
    b: ["Then the troupe performed for a baron who was found dead before the encore.", "A song {they} wrote as a joke turned out to be word for word an old prophecy.", "{Their} rival stole the act, the audience and the wagon in a single night."],
  },
  Farmer: {
    a: ["{n} rose with the rooster and could mend a fence in the dark.", "{n} came from four generations who had worked the same stubborn field."],
    b: ["One spring the plough struck a sealed stone door beneath the barley.", "The harvest failed three years running, and the well began to hum at night.", "Raiders took the livestock, and the local lord took the rest as tax."],
  },
  Guard: {
    a: ["{n} walked the night watch and knew the city best when it slept.", "{n} spent years at the north gate, where nothing ever happened."],
    b: ["Then {they} arrested the wrong person, and the right one wore a captain's badge.", "One foggy night {they} let a cloaked traveller through, and by morning the duke had vanished.", "{They} found {their} own name on a list of people who were about to disappear."],
  },
  Guide: {
    a: ["{n} led travellers over the high passes and never lost a single one.", "{n} read trails the way other people read letters."],
    b: ["Then a path {they} had walked a hundred times led somewhere new.", "An expedition hired {them} to find a ruin, and only {n} walked back out.", "The birds left the valley all at once, and nobody else seemed to notice."],
  },
  Hermit: {
    a: ["{n} lived alone for years in a hut at the edge of the marsh, with only a kettle for company.", "{n} left the noise of the world behind to finish a single, difficult thought."],
    b: ["Then a wounded messenger reached the door with a letter addressed to {them}.", "In the silence {they} worked out a truth that somebody powerful wanted forgotten.", "The same dream came forty nights in a row, and on the next morning {they} packed."],
  },
  Merchant: {
    a: ["{n} could haggle in five languages and lose gracefully in none of them.", "{n} grew up on trade roads, counting coins by firelight."],
    b: ["Then a caravan {they} had paid for vanished between two mile markers.", "{They} bought a crate unseen at auction, and something inside knocked back.", "A partner emptied the accounts and left {them} with the debt and a map."],
  },
  Noble: {
    a: ["{n} was raised among silk, silver and very careful silences.", "{n} learned to dance, duel and lie politely, in that order."],
    b: ["Then a family secret surfaced at dinner, and {they} left before dessert.", "{Their} title went to a cousin who had not existed the week before.", "{They} refused a wedding that would have ended a war, or possibly started one."],
  },
  Sage: {
    a: ["{n} spent more nights in the archive than in {their} own bed.", "{n} had read every book in the library except the one kept in chains."],
    b: ["Then {they} found the same face drawn in books written five centuries apart.", "{Their} research proved the kingdom's founding story false, and the notes were burned.", "A page {they} translated aloud answered in another voice."],
  },
  Sailor: {
    a: ["{n} went to sea at twelve and slept badly on dry land ever after.", "{n} could smell a storm half a day before the clouds showed."],
    b: ["Then the ship came upon its own wreck, years old, on an uncharted shore.", "{They} alone survived a night the crew had sworn never to sail.", "The captain traded the crew for safe passage, and {they} swam for it."],
  },
  Scribe: {
    a: ["{n} copied contracts for a living and noticed what other people missed.", "{n} kept the records of a quiet town in very neat handwriting."],
    b: ["Then {they} found a clause that had been signing away souls for a century.", "One morning the ledger held an entry in {their} own hand, dated a week ahead.", "{They} refused to change a single word, and it cost {them} everything."],
  },
  Soldier: {
    a: ["{n} marched before {they} could shave and learned to sleep standing up.", "{n} held the line at a battle that the songs got wrong."],
    b: ["Then an order came that {they} would not follow.", "{Their} whole company marched into a mist, and only {n} marched out.", "The war ended, and nobody could tell {them} what it had been for."],
  },
  Wayfarer: {
    a: ["{n} grew up on the road, with the stars for a ceiling and no address to speak of.", "{n} learned kindness from strangers and caution from everyone else."],
    b: ["Then somebody recognised a birthmark {they} had always thought was a scar.", "A dying traveller pressed a key into {their} hand and named a city that was not on any map.", "The inn that always had a room for {them} stood empty, with supper still warm."],
  },
};
const CSTORY = {
  Barbarian: ["That was when the rage first came, red and roaring, and it never fully left.", "{They} survived on fury, and learned to call it when it was needed."],
  Bard: ["{They} turned the whole affair into a song, and discovered that the song had power.", "Words had always come easily; now they came with magic behind them."],
  Cleric: ["In the worst hour {they} prayed, and for the first time something answered.", "A god had noticed {them}, and {they} took up the holy symbol with shaking hands."],
  Druid: ["{They} fled to the wild, and the wild took {them} in and taught {them} its speech.", "An old druid found {them} asleep among wolves and offered to explain why they had not bitten."],
  Fighter: ["{They} picked up a weapon that day and practised until it felt like part of {their} arm.", "A retired swordmaster saw something in {them} and trained it into skill."],
  Monk: ["A quiet order took {them} in and taught {them} that the body could be a prayer.", "{They} learned to breathe, then to be still, then to strike."],
  Paladin: ["{They} swore an oath on the spot, and the air itself seemed to lean in and listen.", "Kneeling in the ashes, {they} made a promise that glowed."],
  Ranger: ["{They} took to the woods with a bow and learned to follow anything that left a track.", "Hunting what had done it taught {them} patience, and the patience became a craft."],
  Rogue: ["{They} learned to move unseen, because being seen had stopped being safe.", "Quick hands and a quicker exit kept {them} alive, so {they} got very good at both."],
  Sorcerer: ["That night the magic in {their} blood woke up and set the curtains on fire.", "Sparks leapt from {their} fingers for the first time, and they had not stopped since."],
  Warlock: ["Something ancient offered a bargain, and {they} read most of the terms.", "A voice in the dark offered power at a fair price, and {they} said yes."],
  Wizard: ["{They} bought a battered spellbook, failed for a year, and then one candle lit itself.", "Looking for answers, {they} taught {themself} magic one stubborn page at a time."],
};
const WHY = [
  "Now {n} followed every rumour that might lead back to the truth.",
  "With nothing left to lose, {n} took the open road and the first job that paid.",
  "{n} left at dawn with one bag, one promise and no intention of breaking it.",
  "Somewhere out there was the person responsible, and {n} meant to find them.",
  "{n} set out to become someone {they} would have looked up to.",
  "An old friend's letter mentioned an adventuring party, and {n} was already packing.",
  "{n} told everyone it was about the gold. It had never been about the gold.",
  "The road was long and dangerous, and {n} had honestly never felt better.",
];
// One-line personality prompts: [field, label, ideas]
const PERS = [
  ["tr", "Personality", ["I name every animal I meet.", "I never turn down a bet.", "I speak softly until I don't.", "I collect small, useless keys.", "I always have a plan. It rarely works.", "I hum when I'm nervous.", "I trust food more than people.", "I apologise to furniture.", "I ask the question nobody else will.", "I write everything down."]],
  ["id", "Ideal", ["Nobody gets left behind.", "Truth matters more than comfort.", "Everyone deserves a second chance.", "Freedom, for me and for anyone in chains.", "Knowledge should be shared.", "A promise is worth dying for.", "Leave each place better than I found it.", "Glory lasts longer than gold."]],
  ["bo", "Bond", ["I carry a letter I haven't dared to open.", "My sibling is still out there somewhere.", "I owe my life to a stranger with one eye.", "I will go home once I've earned it.", "This old coin belonged to someone I failed.", "My hometown is counting on me.", "I'm looking for the person who trained me.", "I'd do anything for the family that took me in."]],
  ["fl", "Flaw", ["I can't resist a locked door.", "I hold a grudge like a treasure.", "I say yes before I hear the question.", "I'm terrified of deep water.", "I lie when the truth would do.", "I never admit that I'm lost.", "I spend gold the moment I get it.", "I assume every plan is a trap."]],
  ["ap", "Appearance", ["A scar through one eyebrow and a crooked grin.", "Ink-stained fingers and a patched travelling cloak.", "Tall, quiet, and always a little windswept.", "Bright eyes, muddy boots, far too many pockets.", "Neatly braided hair and one missing button.", "Broad shoulders and a surprisingly gentle voice.", "A faded tattoo that never gets explained.", "Mismatched gloves and a very good hat."]],
];
const PRON = {
  "They/them": ["they", "them", "their", "themself"],
  "She/her": ["she", "her", "her", "herself"],
  "He/him": ["he", "him", "his", "himself"],
};
const ALIGN = ["Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"];
