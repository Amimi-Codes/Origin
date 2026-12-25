// portrait.js: the portrait maker. Pictures and their positions come from
// assets/portrait (made by assets/portrait/make.py). Every part is painted on
// the same 1024 x 1024 page, so stacking them in order lines them up.
const $ = (id) => document.getElementById(id),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  // colours: the skins go from everyday to fantasy
  COL = {
    skin: "#f8dcc6 #f0c8a6 #e3ae84 #cf9468 #b9794f #9a5d3b #7b4630 #5b3529 #442822 #c9b79a #a8b08a #86a06a #5f7f52 #a9b7c4 #7f93a6 #6f7391 #8f80ad #5c5478 #c9584f #9c3a40 #d98a5a #c9a24a #5a9a8a #e8e4e6 #3c4048 #3f66b0".split(" "),
    hair: "#24212a #4a2a1e #6b3a24 #8f4628 #b8532c #d98a3a #e8b860 #f2dcae #d9d4d2 #8f909c #7a3550 #a8485a #3d5a86 #3f7a6a #6a4a92 #e59ab0".split(" "),
    eye: "#7a4a2a #a87030 #d9a23c #6f9a4a #3f8a62 #4f9fc0 #3a62b0 #8a68c4 #c4405a #d9d9e4 #f0d060 #1c1820".split(" "),
    horn: "#4a4048 #7a6656 #b59a78 #e0d2b4 #6e2f34 #3c4a5a #c9a24a".split(" "),
    ink: "#2c3350 #1f1a1e #6e2028 #f2e6d2 #d9a83e #3f7f8a #4e7a3e #7a4a96".split(" "),
    // "" is the natural colour, worked out from the skin
    dc: ["", ..."#c8404a #e58a9a #7d4630 #f3dcc8 #2f5a48 #3f66b0 #7a4a96 #d9a83e #2c2430".split(" ")],
    white: "#e2cdb8 #17101a #7d1d24 #d9a83e #8fc4d6 #b58ad0".split(" "),
    clothc: ["", ..."#1f5a66 #24407a #4a2f78 #7a2440 #8a2a24 #b8772c #3f6b3a #20242c #e6dcc8 #c98aa0".split(" ")],
    trimc: ["", ..."#d9a83e #c4c9d4 #b5653a #6e4a30 #3a2a22 #2c2c36 #8a2a24 #e6dcc8".split(" ")],
    shadowc: "#8a3f56 #8a5a44 #b0563c #c98a3a #a8485a #7a4a96 #3f66b0 #2f7a6a #6f8a4a #2c2430 #e8c0b0".split(" "),
    linerc: "#17101a #4a2a1e #24407a #7a2440 #2f6a4a #e8e4e6 #d9a83e".split(" "),
    lipc: "#a8323e #d0485a #7a2438 #c8705a #e08a92 #5a2f6a #2c2430 #3f6a7a".split(" "),
    blushc: ["", ..."#d0485a #c8705a #a8485a #b0563c #7a4a96 #3f66b0".split(" ")],
  },
  // [part, heading, can be left off, colour, crop: x, y, size]
  TABS = {
    Base: [["head", "Face shape", 0, "skin", 252, 205, 520], ["dragon", "Head shape", 0, "skin", 90, 60, 900], ["dsnout", "Snout", 0, "", 400, 270, 440], ["djaw", "Jaw", 0, "", 360, 300, 440], ["deye", "Eyes", 0, "eye", 500, 330, 150], ["dhorns", "Horns", 1, "horn", 0, 0, 800], ["dcrest", "Crest", 1, "dcrestc", 120, 10, 700], ["dbrow", "Nose and brow", 1, "", 380, 200, 440], ["dcheek", "Cheeks", 1, "dcheekc", 160, 200, 600], ["dchin", "Chin", 1, "dchinc", 380, 400, 480], ["neck", "Neck and shoulders", 0, "", 80, 180, 844], ["ears", "Ears", 0, "", 220, 295, 300], ["iris", "Pupils and eye colour", 0, "eye", 545, 410, 90], ["eyes", "Eyes", 0, "", 357, 380, 155], ["brows", "Eyebrows", 1, "", 352, 300, 320], ["nose", "Nose", 0, "", 422, 440, 180], ["mouth", "Mouth", 0, "", 397, 495, 230], ["horns", "Horns", 1, "horn", 192, 0, 640], ["aura", "Halo", 1, "aurac", 0, 0, 1024]],
    Hair: [["top", "Hairstyle", 1, "hair", 62, 0, 900], ["bangs", "Bangs", 1, "", 302, 180, 420], ["sides", "Side locks and braids", 1, "", 172, 200, 680], ["beard", "Facial hair", 1, "", 242, 360, 540]],
    Cosmetics: [["shadow", "Eyeshadow", 1, "shadowc", 357, 380, 155], ["liner", "Eyeliner", 1, "linerc", 357, 380, 155], ["blush", "Blush and contour", 1, "blushc", 312, 330, 400], ["lips", "Lipstick", 1, "lipc", 422, 520, 180], ["detail", "Skin details", 1, "dc", 292, 240, 440], ["mark", "Markings", 1, "ink", 292, 240, 440], ["scar", "Scars", 1, "", 312, 280, 400], ["dmark", "Scale markings", 1, "dmarkc", 160, 130, 720], ["dscar", "Scars", 1, "", 330, 270, 560]],
    Extras: [["hairpiece", "Hair pieces", 1, "hairpiecec", 252, 20, 520], ["earrings", "Earrings", 1, "earringsc", 272, 440, 250], ["neckwear", "Necklaces", 1, "neckwearc", 212, 424, 600], ["eyewear", "Eyewear", 1, "eyewearc", 322, 280, 380], ["cover", "Mouth coverings", 1, "coverc", 312, 420, 400], ["piercing", "Piercings", 1, "piercingc", 417, 375, 280]],
    Outfit: [["cloth", "Clothes and armor", 1, "clothc", 80, 180, 844], ["bg", "Backdrop", 1, "", 0, 0, 1024]],
  },
  // jewellery, clothes and magic can be repainted: the metal, leather and trim in one colour,
  // gems, petals and cloth in another. Which pieces have the second kind:
  GEMS = { hairpiece: [1, 2, 3, 5, 7, 8, 9], earrings: [3, 5, 8], neckwear: [3, 4, 5, 8, 13], eyewear: [8], cover: [5, 6] },
  // the colour some clothes start in, when it is not the one they were painted in
  WORN = { 9: "#d8cdb4", 10: "#8a4a2c", 11: "#2f4160", 12: "#3f6b3a", 13: "#8f3f5a", 14: "#e6dcc8", 15: "#4a2f78", 21: "#2f5a3c", 22: "#5a5d66", 23: "#6b1f2c", 24: "#23355c", 25: "#4a1f5c", 26: "#5f6b3a" },
  COLLAR = [1, 2, 3, 4, 6, 9, 11, 21, 22, 23, 24, 25, 26], // clothes that also show behind the neck
  EXTRA = ["hairpiece", "earrings", "neckwear", "eyewear", "cover", "piercing"],
  // parts only some species have
  ONLY = { horns: ["Tiefling"], aura: ["Aasimar"] },
  // and what a dragonborn's painted head already comes with
  GROWN = ["dragon", "dsnout", "djaw", "deye", "dhorns", "dcrest", "dbrow", "dcheek", "dchin", "dmark", "dscar"],
  SCALED = [...GROWN, "neckwear", "cloth", "bg"],
  BG = { Map: "", Parchment: "#e6d5ae", Navy: "#2f4160", Moss: "#5d7258", Rust: "#96492c", Brass: "#a9843c" },
  // everyone is bald to begin with, with nothing on
  BASE = { head: 1, ears: 1, neck: 2, eyes: 1, iris: 1, brows: 2, nose: 1, mouth: 1, bg: 1, skin: COL.skin[2], hair: COL.hair[2], eye: COL.eye[3], horn: COL.horn[0], ink: COL.ink[0], white: COL.white[0], dc: "", clothc: "", trimc: "", aurac: "", shadowc: "#8a3f56", linerc: "#17101a", lipc: "#a8323e", blushc: "" },
  // What a species looks like: the first of each list to begin with, any of them for "Surprise me".
  // "ears" is also the full choice of ears. beards: how often "Surprise me" gives one
  KIN = {
    Human: { ears: [1, 2], skin: [3, 0, 1, 2, 4, 5, 6, 7, 8] },
    Elf: { beards: 0, ears: [3, 4, 6, 5], skin: [1, 0, 2, 4, 5, 6], head: [1, 4, 5, 6], eyes: [2, 1, 5, 9], brows: [1, 2, 3, 4], nose: [5, 1, 2, 3], mouth: [1, 2, 3, 4, 9], neck: [1, 5, 2] },
    Drow: { beards: 0, ears: [4, 3, 6, 5], skin: [15, 16, 17, 24], head: [6, 1, 4, 5], eyes: [5, 2, 8, 11], brows: [4, 1, 7], hair: [8, 7, 9], eye: [8, 9, 7], nose: [5, 1, 9], mouth: [3, 5, 1, 8], neck: [1, 5, 2] },
    Dwarf: { beards: 0.85, ears: [1, 2], head: [3, 2], skin: [2, 1, 3, 4, 6], hair: [4, 2, 3, 5, 9], nose: [6, 7, 9], brows: [5, 2], neck: [6, 7], mouth: [1, 6, 8] },
    Halfling: { beards: 0, ears: [2, 1], head: [2, 5], skin: [2, 1, 3, 5, 6], nose: [4, 2], eyes: [9, 4, 1], brows: [6, 2], mouth: [2, 6, 10], neck: [1, 2] },
    Gnome: { ears: [3, 6, 2, 1], head: [2, 5], skin: [1, 2, 3, 5], nose: [6, 4], eyes: [4, 10, 12], brows: [5, 6], hair: [8, 4, 12, 13, 15], mouth: [6, 2, 10], neck: [8, 9] },
    Goliath: { ears: [1], head: [3, 4], skin: [13, 14, 9, 23], nose: [7, 8, 1], brows: [7, 2], eyes: [11, 3, 1], mouth: [8, 1, 3], neck: [4, 3], ink: [1, 0] },
    Orc: { ears: [2, 3], head: [3, 4], skin: [11, 10, 12, 13], nose: [8, 7], brows: [7, 5], eyes: [11, 3, 8], hair: [0, 1, 9], mouth: [15, 14], neck: [4, 3], ink: [1, 2, 3] },
    // two more for the 2014 rules
    "Half-Elf": { beards: 0.4, ears: [3, 2, 6], skin: [2, 0, 1, 3, 4, 5, 6, 7], head: [1, 5, 6, 3], eyes: [1, 2, 5, 9], brows: [2, 1, 3, 4], nose: [2, 1, 5, 3], mouth: [6, 1, 2, 3, 4, 9], neck: [2, 1, 5, 4] },
    "Half-Orc": { ears: [2, 3], head: [3, 4, 1], skin: [10, 9, 11, 12, 13, 3], nose: [3, 8, 7], brows: [7, 5, 2], eyes: [2, 11, 3, 8], hair: [0, 1, 2, 9], mouth: [15, 14], neck: [2, 4, 3], ink: [1, 2, 3] },
    Tiefling: { beards: 0.2, ears: [3, 6, 2], horns: [2, 4, 3, 5, 1, 6], head: [6, 1, 5, 4], skin: [18, 19, 16, 22, 14, 4], eye: [10, 2, 8, 9], iris: [4, 7, 1], white: [1, 1, 0, 2], horn: [0, 1, 4], hair: [0, 1, 10, 14], mouth: [12, 13, 11, 16, 2], brows: [4, 1, 7], eyes: [2, 5, 8, 1], nose: [1, 5, 2] },
    Dragonborn: { dragon: [1, 2], dsnout: [1], djaw: [1], deye: [1], dhorns: [1], skin: [19, 25, 22, 12, 24, 21, 23, 14, 5], horn: [0, 1, 3], eye: [2, 8, 10, 5] },
    Aasimar: { beards: 0, ears: [1, 2], skin: [4, 0, 1, 6, 7, 23], eye: [10, 9, 5], iris: [1, 7], hair: [6, 7, 8], head: [1, 5, 6], mouth: [1, 2, 9] },
  },
  // the ready-made portrait of each species; Origin shows a picture of it (assets/species)
  FIRST = {
    Orc: { head: 3, ears: 2, neck: 2, eyes: 2, iris: 2, brows: 7, nose: 3, mouth: 14, skin: "#86a06a", hair: "#4a2a1e", eye: "#6f9a4a", cloth: 9, top: 5, beard: 1, scar: 2, liner: 1 },
    Dragonborn: { skin: "#9c3a40", eye: "#d9a23c", horn: "#4a4048", dcrestc: "#a8332f", dchinc: "#a8332f", dragon: 1, dsnout: 4, djaw: 5, deye: 1, dhorns: 1, cloth: 9, dcrest: 1, dmark: 1, dbrow: 3, dchin: 1 },
    Tiefling: { head: 1, ears: 3, neck: 2, eyes: 5, iris: 4, brows: 4, nose: 1, mouth: 11, skin: "#c9584f", hair: "#6b3a24", eye: "#d9d9e4", horn: "#7a6656", white: "#17101a", shadowc: "#2c2430", horns: 3, cloth: 9, top: 12, bangs: 2, sides: 1, shadow: 2, liner: 1, blush: 2, lips: 1 },
    Aasimar: { head: 1, ears: 1, neck: 2, eyes: 11, iris: 7, brows: 0, nose: 9, mouth: 9, skin: "#f0c8a6", hair: "#e8b860", eye: "#f0d060", aurac: "#f4f0e8", linerc: "#e8e4e6", cloth: 9, top: 11, bangs: 1, sides: 1, detail: 3, shadow: 1, lips: 1, earrings: 2, aura: 2, liner: 2 },
    Human: { head: 1, ears: 1, neck: 2, eyes: 3, iris: 1, brows: 2, nose: 2, mouth: 6, skin: "#e3ae84", hair: "#24212a", eye: "#3f8a62", clothc: "#6e3d08", trimc: "#6e4a30", cloth: 9, top: 3, neckwear: 1 },
    Elf: { head: 5, ears: 4, neck: 5, eyes: 12, iris: 3, brows: 3, nose: 1, mouth: 8, skin: "#f0c8a6", hair: "#f2dcae", eye: "#4f9fc0", ink: "#a8741c", lipc: "#a8545a", shadowc: "#a8741c", clothc: "#1f5a4a", trimc: "#d9a83e", cloth: 9, top: 12, sides: 3, mark: 1, liner: 1, shadow: 1, lips: 1, hairpiece: 1, neckwear: 3, earrings: 3 },
    Dwarf: { head: 3, ears: 1, neck: 6, eyes: 3, iris: 2, brows: 5, nose: 6, mouth: 6, skin: "#e3ae84", hair: "#b8532c", eye: "#7a4a2a", cloth: 9, top: 3, sides: 3, beard: 6, scar: 1 },
    Halfling: { head: 2, ears: 2, neck: 3, eyes: 7, iris: 4, brows: 6, nose: 4, mouth: 12, skin: "#e3ae84", hair: "#6b3a24", eye: "#4f9fc0", cloth: 9, top: 16, detail: 2, dc: "#2f8a70", liner: 1, lips: 1 },
    Goliath: { head: 5, ears: 1, neck: 4, eyes: 8, iris: 2, brows: 7, nose: 8, mouth: 8, skin: "#6f7391", hair: "#24212a", eye: "#c4405a", ink: "#2c3350", mark: 3, neckwear: 1 },
    "Half-Elf": { head: 6, ears: 6, neck: 2, eyes: 2, iris: 1, brows: 2, nose: 2, mouth: 4, skin: "#cf9468", hair: "#24212a", eye: "#3f8a62", cloth: 9, clothc: "#24407a", trimc: "#c4c9d4", top: 38, sides: 4, earrings: 2 },
    "Half-Orc": { head: 3, ears: 2, neck: 2, eyes: 5, iris: 1, brows: 4, nose: 3, mouth: 14, skin: "#a3a184", hair: "#24212a", eye: "#d9a23c", ink: "#6e2028", cloth: 9, clothc: "#6e4a30", top: 14, sides: 3, liner: 1, scar: 1 },
    Gnome: { head: 1, ears: 1, neck: 9, eyes: 9, iris: 2, brows: 6, nose: 9, mouth: 9, skin: "#7b4630", hair: "#24212a", eye: "#f0d060", clothc: "#20242c", cloth: 9, top: 6, liner: 2, lips: 1, earrings: 4, eyewear: 2 },
  },
  // what each lineage or ancestry changes in it. High Elf, Rock Gnome, Stone Giant, Infernal and Red are the ones above
  LOOKS = {
    Wood: { head: 3, neck: 2, skin: "#c08555", hair: "#4a2a1e", eye: "#6f9a4a", iris: 1, eyes: 2, brows: 2, nose: 3, mouth: 1, ink: "#4e7a3e", top: 38, sides: 4, liner: 0, lips: 0, shadow: 0, hairpiece: 0, earrings: 0, neckwear: 0, trimc: BASE.trimc, clothc: "#4f6b3a" },
    Drow: { head: 6, neck: 4, ears: 4, skin: "#6f7391", hair: "#d9d4d2", eye: "#c4405a", ink: "#f2e6d2", eyes: 8, brows: 7, mouth: 3, top: 39, sides: 0, mark: 4, liner: 0, lips: 0, shadow: 0, hairpiece: 0, earrings: 0, neckwear: 4, trimc: BASE.trimc, clothc: "#3a3048" },
    Forest: { head: 3, ears: 3, neck: 8, skin: "#cf9468", hair: "#b8532c", eye: "#6f9a4a", eyes: 9, iris: 1, nose: 6, mouth: 6, brows: 5, top: 5, beard: 4, eyewear: 0, earrings: 0, liner: 0, lips: 0, detail: 1, clothc: "#4f6b3a" },
    Mountain: { head: 1, ears: 1, neck: 7, skin: "#9a5d3b", hair: "#8f4628", eye: "#d9a23c", eyes: 5, iris: 1, brows: 2, nose: 7, mouth: 8, top: 40, sides: 3, beard: 0, scar: 0, liner: 1, lips: 1, neckwear: 6, clothc: "#4a5a6a" },
    Stout: { head: 3, neck: 2, skin: "#b9794f", hair: "#24212a", eye: "#7a4a2a", eyes: 4, iris: 1, nose: 4, mouth: 6, brows: 2, top: 26, detail: 1, dc: "", liner: 0, lips: 0, clothc: "#7a2440" },
    Cloud: { head: 1, neck: 2, skin: "#a9b7c4", hair: "#e4e2e4", eye: "#4f9fc0", ink: "#3f66b0", iris: 1, eyes: 1, brows: 1, nose: 1, mouth: 7, top: 40, liner: 1, lips: 1, neckwear: 4, cloth: 9, clothc: "#4a6a94" },
    Fire: { skin: "#6b4a46", hair: "#d0602a", eye: "#d9a23c", ink: "#0a080a", head: 3, top: 7, beard: 4, mark: 2, neckwear: 6 },
    Frost: { skin: "#86a9c4", hair: "#e8eef2", eye: "#8fc4d6", ink: "#eaf4fa", mark: 16, head: 3, top: 3, sides: 4, beard: 5, neckwear: 0 },
    Hill: { head: 1, neck: 2, skin: "#a98a74", hair: "#123f1a", eye: "#8a5a34", iris: 1, eyes: 5, brows: 3, nose: 1, mouth: 6, top: 26, detail: 4, mark: 0, liner: 1, linerc: "#8fc06a", lips: 1, lipc: "#d0485a", neckwear: 0, cloth: 9, clothc: "#6e4a30" },
    Storm: { head: 6, neck: 2, skin: "#6a5f96", hair: "#2c3350", eye: "#d9d9e4", ink: "#d9d9e4", iris: 7, eyes: 2, brows: 4, nose: 5, mouth: 4, top: 27, mark: 5, liner: 2, lips: 2, lipc: "#3a3048", neckwear: 5, cloth: 9, clothc: "#2f4160" },
    Abyssal: { skin: "#e0ddda", hair: "#24212a", eye: "#a8d84a", horn: "#3c3a44", horns: 4, top: 14, bangs: 0, sides: 0, mouth: 11, detail: 2, dc: "#6f6a70", blush: 0, lipc: "#5a2a38", clothc: "#7a2440" },
    Chthonic: { head: 3, neck: 4, skin: "#8f80ad", hair: "#d9d4d2", eye: "#8a68c4", white: "#e2cdb8", iris: 1, eyes: 8, brows: 7, nose: 3, horn: "#4a4048", horns: 2, top: 20, beard: 3, bangs: 0, sides: 0, mouth: 11, blush: 0, lips: 0, shadow: 0, liner: 0, neckwear: 6, clothc: "#20242c" },
    Black: { dragon: 2, eye: "#8fae4a", dhorns: 7, dcheek: 2, dmark: 2, dmarkc: "#1f1a22", dsnout: 1, djaw: 1, clothc: "#4f5a3a" },
    Blue: { dhorns: 5, dbrow: 1, dcheek: 1, dcrest: 2, dchin: 0, dsnout: 1, djaw: 1, horn: "#2f4f94", clothc: "#6e4a30" },
    Brass: { dhorns: 12, dbrow: 0, dcrest: 5, dcrestc: "#8a4a2c", dchin: 4, dchinc: "#8a4a2c", dmark: 4, dmarkc: "#6e4a30", dsnout: 1, djaw: 1, horn: "#e0d2b4", clothc: "#7a2440" },
    Bronze: { horn: "#6e2030", dhorns: 10, dbrow: 0, dcheek: 3, dcrest: 4, dchin: 4, dmark: 3, dsnout: 1, djaw: 1, clothc: "#1f5a66" },
    Copper: { dragon: 2, dhorns: 5, dcheek: 4, dcrest: 2, dchin: 6, dmark: 0, dsnout: 1, djaw: 1, clothc: "#24407a" },
    Gold: { dragon: 2, dhorns: 1, dbrow: 0, dcrest: 5, dchin: 2, dmark: 6, dmarkc: "#e8dcc0", horn: "#e0d2b4", dsnout: 1, djaw: 1, clothc: "#8a2a24" },
    Green: { horn: "#3f6b3a", dragon: 2, dhorns: 4, dbrow: 4, dcheek: 3, dcrest: 3, dchin: 3, dmark: 1, dsnout: 1, djaw: 1, clothc: "#6e4a30" },
    Silver: { dragon: 2, eye: "#4f9fc0", dhorns: 3, dbrow: 0, dcheek: 2, dcrest: 0, dchin: 2, dmark: 7, dmarkc: "#3f66b0", horn: "#3c4a5a", dsnout: 1, djaw: 1, neckwear: 5, clothc: "#24407a" },
    White: { eye: "#4f9fc0", dhorns: 8, dbrow: 4, dcheek: 4, dcrest: 1, dchin: 1, dmark: 8, dmarkc: "#3f66b0", horn: "#3c4a5a", dsnout: 1, djaw: 1, clothc: "#2f4160" },
  },
  // a dragonborn's scales start in their ancestry's colour
  SCALES = { Black: "#3c4048", Blue: "#3f66b0", Brass: "#b98f45", Bronze: "#8f5f36", Copper: "#b5653a", Gold: "#c9a24a", Green: "#5f7f52", Red: "#a8332f", Silver: "#8496ab", White: "#f4f1ee" },
  img = {},
  made = new Map();
for (const p of EXTRA) {
  COL[p + "c"] = ["", ..."#d9a83e #d3d6de #c98a6a #b5653a #3c3a44 #6e4a30 #f2ebdc #5a7fb0".split(" ")];
  COL[p + "g"] = ["", ..."#b3202c #2f56c0 #1f8a5a #7a3fb0 #e08ab0 #e8a030 #3fb0b8 #f0ecf4 #1f1a22".split(" ")];
  BASE[p + "c"] = BASE[p + "g"] = "";
}
for (const c of ["dcrestc", "dcheekc", "dchinc"]) {
  COL[c] = ["", ..."#4a4048 #e8dcc0 #a8332f #c9702a #d9a83e #5f7f52 #3a8a94 #3f66b0 #7a4a96 #dfe3ea".split(" ")];
  BASE[c] = "";
}
COL.dmarkc = "#1f1a22 #e8dcc0 #a8332f #d9782a #e0b040 #5f8f52 #4fc0c8 #3f66b0 #8a4fb0 #e08ab0".split(" ");
BASE.dmarkc = COL.dmarkc[0];
COL.aurac = ["", ..."#f0c860 #f4f0e8 #7ab8f0 #a880f0 #e87ab0 #f07a40 #70d090 #d84050".split(" ")];
let s = BASE,
  past = [],
  next = [],
  tab = Object.keys(TABS)[0];
PARTS.bg = Object.keys(BG);
// Origin says who this is for. Opened on its own, the page lets you choose
const asked = new URLSearchParams(location.search),
  inOrigin = parent != window && asked.has("species");
let kin = KIN[asked.get("species")] ? asked.get("species") : "Human";

const load = (n) => (img[n] ||= new Promise((ok, no) => Object.assign(new Image(), { onload: (e) => ok(e.target), onerror: no, src: (window.PACK?.[n]) || `assets/portrait/${n}.webp?v=36` }))),
  sheet = (w, h = w) => Object.assign(document.createElement("canvas"), { width: w, height: h });
// painted once, then kept while it's in use
function keep(key, f) {
  const v = made.get(key) || f();
  made.delete(key);
  made.set(key, v);
  if (made.size > 90) made.delete(made.keys().next().value);
  return v;
}
const CX = 512, // the middle of every face
  mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join(""),
  // what "" means for lips and for each skin detail
  natural = (v, c) => (c == "lip" ? mix(v.skin, "#a02c3c", 0.42) : c == "blushc" ? mix(v.skin, "#e0303c", 0.5) : c != "dc" ? "linear-gradient(135deg,#d9a83e 48%,#7a2440 52%)" : mix(v.skin, ...[["#5a2010", 0.55], ["#17382f", 0.5], ["#fff2e4", 0.72], ["#0c0a10", 0.7]][(v.detail || 1) - 1]));
// The pictures are grey: 128 is the plain colour, darker is shade, lighter is shine.
// Hard-light lays them over any colour without turning it muddy.
const shade = (g, grey, x = 0, y = 0) => {
  g.globalCompositeOperation = "hard-light";
  g.drawImage(grey, x, y);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(grey, x, y);
  g.globalCompositeOperation = "source-over";
};
const light = (c) => (parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11) / 255,
  // light colours start a little deeper and richer, so there's room left for shine
  calm = (c, k = 0.9) => mix(c, "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) ** 2 / 255).toString(16).padStart(2, "0")).join(""), Math.max(0, light(c) - 0.45) * k);
const tint = (n, c) =>
  keep(n + c, async () => {
    const i = await load(n),
      o = sheet(i.width, i.height),
      g = o.getContext("2d");
    const hair = /^(top|bangs|sides|beard|brows)/.test(n);
    g.fillStyle = calm(c, hair ? 1.5 : 0.9);
    g.fillRect(0, 0, o.width, o.height);
    shade(g, i);
    if (hair) {
      // the lines in fair hair are brown, not black
      g.globalAlpha = light(c) * 0.42;
      g.fillStyle = mix(calm(c, 1.5), "#6a4020", 0.3);
      g.fillRect(0, 0, o.width, o.height);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "destination-in";
      g.drawImage(i, 0, 0);
    }
    return { i: o, x: BOX[n][0], y: BOX[n][1] };
  });
const flat = (n) => load(n).then((i) => ({ i, x: BOX[n][0], y: BOX[n][1] }));
// one colour through a white shape (tattoos)
const dye = (n, c) =>
  keep(n + c, async () => {
    const a = await flat(n),
      o = sheet(a.i.width, a.i.height),
      g = o.getContext("2d");
    g.drawImage(a.i, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = c;
    g.fillRect(0, 0, o.width, o.height);
    return { ...a, i: o };
  });
// Clothes cut to a body: they're painted on the Rounded one, and moved with the outline of the neck and
// shoulders. CUT has points on this body's outline and the same places on the Rounded one.
const NARROW = 10; // from here on the shoulders are narrower than the page
const tailored = (n, neck) =>
  keep(["cut", n, neck] + "", async () => {
    const a = await flat(n),
      c = sheet(1024),
      points = CUT[neck].flatMap((side, i) => side.map(([x, y, u, w]) => (i ? [CX + x, y, u - x, w - y] : [CX - x, y, x - u, w - y])));
    c.getContext("2d").drawImage(a.i, a.x, a.y);
    const pull = (x, y) => {
      let [dx, dy, all] = [0, 0, 0];
      for (const [px, py, mx, my] of points) {
        const w = ((x - px) ** 2 + (y - py) ** 2 + 220) ** -1.5;
        dx += w * mx;
        dy += w * my;
        all += w;
      }
      return [dx / all, dy / all];
    };
    return bend(
      c,
      (x, y) => {
        const side = CUT[neck][+(x > CX)],
          [dx, dy] = pull(x, y),
          // there's no cloth below the page: so it's stretched from the shoulder down, and on low shoulders gathered a little
          top = Math.min(900, Math.max(...side.filter(([px], j) => !j || px <= Math.abs(x - CX)).map((q) => q[1]))),
          tip = side.find((q) => q[0] > side.at(-1)[0] * 0.88)[1]; // from here down narrow sleeves hang straight
        return [neck >= NARROW ? pull(x, Math.min(y, tip))[0] : dx, dy * (1 - Math.min(1, Math.max(0, (y - top) / (1024 - top))) * (dy > 0 ? 1 : 0.6))];
      },
      neck >= NARROW,
    );
  });
// A page with everything on it moved: from(x, y) says how far away the thing that lands there was
// ends: cloth stops where the painting runs out, with a line along it
function bend(page, from, ends) {
  const N = 33, // worked out on a grid, 32 pixels apart
    grid = new Float32Array(N * N * 2),
    to = sheet(1024).getContext("2d"),
    out = page.getContext("2d").getImageData(0, 0, 1024, 1024),
    d = out.data,
    src = d.slice(),
    inside = (q) => Math.min(1022, Math.max(0, q));
  for (let i = 0; i < N * N; i++) grid.set(from((i % N) * 32, ((i / N) | 0) * 32), 2 * i);
  // square by square; where nothing moves the page stays as it is
  for (let q = 0; q < 1024; q++) {
    const g = 2 * ((q >> 5) * N + (q & 31));
    if ([0, 1, 2, 3].every((j) => Math.abs(grid[g + j]) < 0.05 && Math.abs(grid[g + 2 * N + j]) < 0.05)) continue;
    for (let n = 0; n < 1024; n++) {
      const [x, y] = [(q & 31) * 32 + (n & 31), (q >> 5) * 32 + (n >> 5)],
        k = (y * 1024 + x) * 4,
        [u, w] = [(n & 31) / 32, (n >> 5) / 32],
        move = (j) => (grid[g + j] * (1 - u) + grid[g + 2 + j] * u) * (1 - w) + (grid[g + 2 * N + j] * (1 - u) + grid[g + 2 * N + 2 + j] * u) * w,
        [sx, sy] = [inside(x + move(0)), inside(y + move(1))],
        [ix, iy] = [sx | 0, sy | 0],
        [fx, fy] = [sx - ix, sy - iy],
        p = (iy * 1024 + ix) * 4,
        e = [(1 - fx) * (1 - fy) * src[p + 3], fx * (1 - fy) * src[p + 7], (1 - fx) * fy * src[p + 4099], fx * fy * src[p + 4103]],
        off = ends ? Math.min(x + move(0), 1023 - x - move(0)) : 9, // how far inside the painting
        alpha = (e[0] + e[1] + e[2] + e[3]) * Math.min(1, Math.max(0, off + 1)),
        ink = Math.min(1, 0.2 + Math.max(0, off) / 5);
      d[k + 3] = alpha;
      if (alpha) for (let i = 0; i < 3; i++) d[k + i] = (e[0] * src[p + i] + e[1] * src[p + 4 + i] + e[2] * src[p + 4096 + i] + e[3] * src[p + 4100 + i]) / (e[0] + e[1] + e[2] + e[3]) * ink;
    }
  }
  to.putImageData(out, 0, 0);
  return { i: to.canvas, x: 0, y: 0 };
}
// New colours for a painted thing: main for metal, leather and trim, gem for whatever has a stronger
// colour of its own (stones, petals, cloth). Light and shade stay.
const repaint = (n, main, gem, neck) => {
  const plain = CUT[neck] ? tailored(n, neck) : flat(n);
  return !main && !gem
    ? plain
    : keep([n, main, gem, neck] + "", async () => {
        const a = await plain,
          o = sheet(a.i.width, a.i.height),
          g = o.getContext("2d", { willReadFrequently: true });
        g.drawImage(a.i, 0, 0);
        const p = g.getImageData(0, 0, o.width, o.height),
          d = p.data,
          rgb = (c) => c && [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
          to = [rgb(main), rgb(gem)],
          leather = n == "cloth16" || n == "cloth17", // worn over white linen
          plate = leather || ["cloth7", "cloth18", "cloth19", "cloth20", "cover5"].includes(n), // steel and linen have no colour of their own: all but the gold and leather is the second colour
          leaf = n == "hairpiece3", // leaves stay green, petals and berries change
          m = new Float32Array(d.length / 4),
          sum = [0, 0],
          many = [0, 0];
        for (let k = 0; k < d.length; k += 4) {
          if (!d[k + 3]) continue;
          const [r, gr, b] = [d[k], d[k + 1], d[k + 2]],
            hi = Math.max(r, gr, b),
            c = hi - Math.min(r, gr, b),
            h = c && 60 * (hi == r ? ((gr - b) / c + 6) % 6 : hi == gr ? (b - r) / c + 2 : (r - gr) / c + 4),
            off = h > 180 ? Math.max(0, 360 - h) + 14 : h < 14 ? 14 - h : h - 62, // how far from gold and leather
            w = leaf ? +(h < 20 || h > 280) : plate ? 1 - Math.min(1, Math.max(0, (c / (hi || 1) - 0.25) * 5)) * +(h > (leather ? 2 : 14) && h < 62) : Math.min(1, Math.max(0, off / 12)) * Math.min(1, Math.max(0, (c / (hi || 1) - 0.2) * 6));
          m[k / 4] = w;
          const j = +(w > 0.5),
            l = r * 0.3 + gr * 0.59 + b * 0.11;
          if (l > 25) ((sum[j] += l), many[j]++);
        }
        const soft = [main, gem].map((c) => (c ? 1 - 0.55 * light(c) : 1)); // folds in pale cloth aren't black
        const ref = sum.map((x, j) => (x / (many[j] || 1)) * 1.1);
        for (let k = 0; k < d.length; k += 4) {
          if (!d[k + 3]) continue;
          const l = d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11,
            w = m[k / 4];
          if (leaf && w < 0.5 && !(d[k + 2] > d[k + 1])) continue;
          for (let i = 0; i < 3; i++) {
            const new_ = (j) => (to[j] ? (l <= ref[j] ? to[j][i] * (l / ref[j]) ** soft[j] : to[j][i] + (255 - to[j][i]) * Math.min(1, (l / ref[j] - 1) * 0.55)) : d[k + i]);
            d[k + i] = new_(0) * (1 - w) + new_(1) * w;
          }
        }
        g.putImageData(p, 0, 0);
        return { ...a, i: o };
      });
};
const EAR = 549,
  EYES = 486, // just below them
  TIP = 709.5; // the painted chin
// Face shapes: the skull never changes, only what is below the ears. Each jaw is one curve from the cheekbone to
// the chin, pulled towards these points [half width, height]; a point given twice pulls harder. Then: longer by
const SHAPE = [
    ,
    [[[128, 640], [80, TIP]], 2], // oval
    [[[127, 668], [84, TIP]], -20], // round
    [[[137, 606], [139, 664], [100, 702], [52, TIP]], 0], // square
    [[[133, 606], [128, 662], [92, 702], [46, TIP]], 32], // long
    [[[127, 634], [38, TIP]], 8], // heart
    [[[132, 604], [98, 668], [58, 704], [40, TIP]], 14], // diamond
    [[[127, 649], [60, TIP]], 2], // the soft ones have smooth cheeks
    [[[128, 645], [34, TIP]], 6],
    [[[129, 641], [48, TIP]], -14],
    [[[126, 657], [76, TIP]], -20],
  ],
  SOFT = 7,
  // half the width of the painted face, every 7 pixels from the ears down, and then along the chin
  OUTLINE = [145.3, 143.8, 142.5, 141.1, 139.8, 138.4, 137.1, 135.6, 133.5, 131, 128.1, 124.6, 119.9, 114, 107.9, 100.3, 93.2].map((w, i) => [w, EAR + 7 * i]).concat([[80.5, 672.2], [70.5, 680.0], [60.5, 687.8], [50.5, 695.6], [42.5, 701.0], [36.5, 703.8], [30.5, 706.0], [24.5, 707.6], [18.5, 708.4], [12.5, 709.0], [6.5, 709.3], [0.5, 709.5], [0, 709.5]]);
// an outline is a list of [half width, height]: read the one (i) where the other is v
const read = (line, i, v) => {
  const n = line.findIndex((p) => (i ? p[0] <= v : p[1] >= v)),
    [p, q] = [line[Math.max(0, n - 1)], line[n < 0 ? line.length - 1 : n]],
    j = 1 - i;
  return p[j] == q[j] ? q[i] : p[i] + ((q[i] - p[i]) * (v - p[j])) / (q[j] - p[j]);
};
const ease = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t));
const curve = (p, t) => (p.length < 2 ? p[0] : curve(p.slice(1).map((q, i) => [0, 1].map((j) => p[i][j] + (q[j] - p[i][j]) * t)), t));
function jaw(from, shape, hangs) {
  const points = [OUTLINE[0], ...SHAPE[shape][0], [0, TIP]],
    line = Array.from({ length: 81 }, (_, i) => curve(points, i / 80)),
    [across, o] = [sheet(1024), sheet(1024)],
    [g, d] = [across, o].map((c) => c.getContext("2d")),
    turn = hangs ? 600 : 660, // above it the outline is steep, and every row is made narrower; below it every column is moved
    wide = (y) => read(line, 0, y) / read(OUTLINE, 0, y),
    last = wide(turn);
  // only what moves is drawn again
  const low = Math.ceil(TIP + 110),
    top = 612, // under the mouth
    edge = Math.ceil(read(line, 0, turn));
  g.drawImage(from, 0, 0);
  g.clearRect(0, EAR, 1024, low - EAR);
  for (let y = EAR; y < low; y++) {
    const k = y < turn ? wide(y) : last + (1 - last) * ease((y - TIP) / 110);
    g.drawImage(from, 0, y, 1024, 1, CX - CX * k, y, 1024 * k, 1);
  }
  if (hangs) return across;
  d.drawImage(across, 0, 0);
  d.clearRect(CX - edge, top, 2 * edge, 1024 - top);
  for (let x = CX - edge; x < CX + edge; x++) {
    const u = Math.abs(x + 0.5 - CX),
      foot = read(OUTLINE, 1, u / last),
      by = read(line, 1, u) - foot;
    d.drawImage(across, x, top, 1, foot - top, x, top, 1, foot - top + by);
    d.drawImage(across, x, foot, 1, 1024 - foot, x, foot + by, 1, 1024 - foot);
  }
  return o;
}
const lower = (y, shape) => (y < EYES || !shape ? y : EYES + ((y - EYES) * (TIP - EYES + SHAPE[shape][1])) / (TIP - EYES)); // where a place on the face ends up
// A longer or shorter face: nose, mouth and all that is worn there move with the chin
function lengthen(a, shape) {
  if (!a || !shape || !SHAPE[shape][1]) return a;
  const o = sheet(1024),
    g = o.getContext("2d"),
    page = sheet(1024),
    more = SHAPE[shape][1];
  page.getContext("2d").drawImage(a.i, a.x, a.y);
  g.drawImage(page, 0, 0, 1024, EYES, 0, 0, 1024, EYES);
  g.drawImage(page, 0, EYES, 1024, TIP - EYES, 0, EYES, 1024, TIP - EYES + more);
  g.drawImage(page, 0, TIP, 1024, 1024 - TIP, 0, TIP + more, 1024, 1024 - TIP);
  return { ...a, i: o, x: 0, y: 0 };
}
// parts that sit on the jaw, on a page of their own
const onJaw = (names, shape, how) =>
  keep("jaw" + names + shape + how.key, async () => {
    const c = sheet(1024),
      g = c.getContext("2d");
    for (const n of names) {
      const a = await how(n);
      g.drawImage(a.i, a.x, a.y);
    }
    return lengthen({ i: jaw(c, shape, names[0] == "cover6"), x: 0, y: 0 }, shape);
  });
const by = (key, f) => Object.assign(f, { key });
// Skin with everything painted into it: details, tattoos and scars go under the light and shade
const skinned = (v, grey, shape) => {
  const under = [v.detail && ["detail" + v.detail, v.dc || natural(v, "dc"), 1], v.mark && ["mark" + v.mark, v.ink, 0.86], v.scar && ["scar" + v.scar, mix(v.skin, "#8e2630", 0.62), 1]].filter(Boolean);
  return keep([v.skin, grey, shape, under] + "", async () => {
    const o = sheet(1024),
      marks = sheet(1024),
      m = marks.getContext("2d"),
      g = o.getContext("2d");
    for (const [n, c, k] of under) {
      const a = await tint(n, c);
      m.globalAlpha = k;
      m.drawImage(a.i, a.x, a.y);
    }
    m.globalAlpha = 1;
    // features are drawn on the head before it's coloured, so there are no seams
    const face = sheet(1024),
      f = face.getContext("2d");
    for (const n of grey) {
      if (n.startsWith("eyes")) bags(m, v);
      const a = await flat(n);
      f.drawImage(a.i, a.x, a.y);
      if (shape && n.startsWith("head")) {
        const j = jaw(face, shape);
        f.clearRect(0, 0, 1024, 1024);
        f.drawImage(j, 0, 0);
        f.globalCompositeOperation = "source-atop";
      }
    }
    g.fillStyle = calm(v.skin);
    g.fillRect(0, 0, 1024, 1024);
    g.drawImage(shape ? jaw(marks, shape) : marks, 0, 0);
    shade(g, face);
    return lengthen({ i: o, x: 0, y: 0 }, shape);
  });
};
// A necklace, bent so that both ends meet the sides of this neck. The pendant keeps its shape.
const DRAGON = [, [640, 268, 118], [731, 208, 132]];
const hang = (v) => {
  const [y, l, r, necks] = FIT[v.neckwear],
    to = v.dragon ? DRAGON[v.dragon] : necks[v.neck - 1];
  return keep(["hang", v.neckwear, to, v.neckwearc, v.neckwearg] + "", async () => {
    const a = await repaint("neckwear" + v.neckwear, v.neckwearc, v.neckwearg),
      o = sheet(1024),
      g = o.getContext("2d"),
      all = [6, 13].includes(v.neckwear) ? 0 : Math.max(-30, Math.min(0, (to[0] - y) * 0.45)), // on a high neck the whole piece moves up a little
      at = (x) => {
        const d = x - CX,
          end = d < 0 ? l : r,
          u = Math.max(0, Math.min(1, (Math.abs(d) - 42) / (end - 42)));
        return [CX + d * (1 + ((to[d < 0 ? 1 : 2] * 1.02) / end - 1) * u), all + (to[0] - y - all) * u ** ([5, 6, 13].includes(v.neckwear) ? 2.2 : 1.5)];
      };
    for (let i = 0; i < a.i.width; i++) {
      const [x, dy] = at(a.x + i);
      g.drawImage(a.i, i, 0, 1, a.i.height, x, a.y + dy, at(a.x + i + 1)[0] - x + 0.6, a.i.height);
    }
    return { i: o, x: 0, y: 0 };
  });
};
// The lower edge of each mouth's lower lip: left of the middle, in the middle, right of it. Lip jewellery is
// drawn on the first mouth and moves with that edge, each half on its own.
const LIP = [[628, 635, 629], [627, 632, 627], [629, 633, 629], [629, 633, 629], [625, 629, 620], [623, 627, 620], [631, 635, 632], [629, 632, 629], [637, 642, 637], [637, 642, 637], [635, 641, 636], [625, 630, 622], [634, 638, 635], [630, 634, 630], [627, 631, 628], [645, 649, 646]],
  ONLIP = { 2: [2, 2, 16], 7: [1, 1, 0], 8: [0, 2, 6] }, // which of the three each half hangs from, and how far it moves in beside fangs
  WING = [0, 0, 0, -3, -2, 6, 5, 3, 0], // how much further out each nose's nostril is
  onLip = (v, a) => {
    if ([5, 9].includes(v.piercing)) return { ...a, x: a.x + WING[v.nose - 1] };
    if (!ONLIP[v.piercing]) return a;
    const how = ONLIP[v.piercing].slice(0, 2),
      inward = v.mouth > 12 ? ONLIP[v.piercing][2] : 0;
    const o = sheet(1024),
      g = o.getContext("2d");
    how.forEach((p, i) => {
      g.save();
      g.beginPath();
      g.rect(i * CX, 0, i ? 1024 : CX, 1024);
      g.clip();
      g.drawImage(a.i, a.x + (i ? -inward : inward), a.y + LIP[v.mouth - 1][p] - LIP[0][p]);
      g.restore();
    });
    return { i: o, x: 0, y: 0 };
  };
// pupils, drawn on the iris: x, y and r are the iris
const PUPIL = [
  (g, x, y, r) => g.arc(x, y, r * 0.4, 0, 7),
  (g, x, y, r) => g.arc(x, y, r * 0.6, 0, 7),
  (g, x, y, r) => g.arc(x, y, r * 0.2, 0, 7),
  (g, x, y, r) => g.ellipse(x, y, r * 0.14, r * 0.86, 0, 0, 7),
  (g, x, y, r) => g.roundRect(x - r * 0.72, y - r * 0.2, r * 1.44, r * 0.4, r * 0.15),
  (g, x, y, r) => { for (let i = 0; i < 8; i++) g.lineTo(x + Math.sin((i * Math.PI) / 4) * r * (i % 2 ? 0.2 : 0.66), y - Math.cos((i * Math.PI) / 4) * r * (i % 2 ? 0.2 : 0.66)); },
];

// under each dragon's chin
const JAW = [, [[0, 0], [1024, 0], [1024, 690], [670, 645], [600, 612], [420, 570], [370, 530], [0, 530]], [[0, 0], [1024, 0], [1024, 680], [700, 672], [650, 655], [560, 622], [450, 588], [390, 540], [0, 540]]];
// Snouts and jaws are the painted head, pushed about: [x, y, right, down, how wide] for each head
const SNOUT = [, [], [[765, 490, -62, 4, 105]], [[775, 490, 62, 4, 110]], [[770, 455, 4, 34, 62]], [[768, 455, -4, -34, 74]], [[690, 385, 6, -30, 74], [690, 600, 0, 22, 80]]],
  JAWS = [, [], [[738, 612, 24, 34, 68]], [[742, 625, 10, 52, 40]], [[745, 612, -44, -14, 50]], [[768, 572, 38, -8, 46]], [[420, 540, -34, 30, 74], [560, 610, 0, 24, 74]]],
  // pieces made of horn; the others are scales or hair
  HORNY = { dcrest: [1], dcheek: [2, 4], dchin: [1, 3], dhorns: 1, dbrow: 1 },
  PUSH = (v) => [...(SNOUT[v.dsnout] || []), ...(JAWS[v.djaw] || [])].map(([x, y, ...q]) => (v.dragon == 2 ? [x - 6, y + 32, ...q] : [x, y, ...q]));
// A dragonborn: the painted head with its colours, markings and eyes, and whatever grows on it.
// body goes under the clothes; front is what hangs over them.
const dragonborn = (v) => {
  const n = "dragon" + v.dragon,
    H = n + "h0",
    far = `${n}_dhorns${v.dhorns}f`,
    grown = ["dfar", "dcrest", "dhorns", "dcheek", "dchin", "dbrow"].filter((p) => (p == "dfar" ? BOX[far] : v[p])), // the crest stands between the far horn and the near one
    name = (p) => (p == "dfar" ? far : `${n}_${p}${v[p]}`),
    paint = (p) => (p == "dhorns" || p == "dfar" || p == "dbrow" ? v.horn : v[p + "c"] || (HORNY[p]?.includes(v[p]) ? v.horn : mix(v.skin, "#20101c", 0.12))),
    push = PUSH(v);
  return keep([n, v.skin, v.eye, v.deye, v.dsnout, v.djaw, v.dmark, v.dmarkc, v.dscar, ...grown.map((p) => name(p) + paint(p))] + "", async () => {
    const [skin, eye, line, mark, scar, ...pieces] = await Promise.all([dye(H + "_f", v.skin), dye(H + "_e_f", v.eye), flat(H), v.dmark && dye(`${n}_dmark${v.dmark}`, v.dmarkc), v.dscar && tint(`${n}_dscar${v.dscar}`, mix(v.skin, "#f0c8b8", 0.45)), ...grown.map((p) => tint(name(p), paint(p)))]),
      [flatc, body, front] = [1, 2, 3].map(() => sheet(1024).getContext("2d")),
      lay = (c, a, how = "source-over", alpha = 1) => {
        c.globalCompositeOperation = how;
        c.globalAlpha = alpha;
        c.drawImage(a.i, a.x, a.y);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
      },
      veins = v.dmark == 8;
    lay(flatc, skin);
    if (mark && !veins) lay(flatc, mark, "source-atop", 0.92);
    lay(flatc, eye);
    lay(body, { i: flatc.canvas, x: 0, y: 0 });
    lay(body, line);
    lay(body, { i: flatc.canvas, x: 0, y: 0 }, "color", 0.35); // the shade takes on the colour it falls on
    if (veins) (lay(body, mark, "source-atop", 0.9), lay(body, mark, "lighter", 0.25));
    if (scar) lay(body, scar);
    if (v.deye > 1) {
      // over the painted slit: a round pupil, or none and a glow
      const [x, y, w, h] = BOX[H + "_e_f"],
        [ex, ey] = [x + w * 0.52, y + h * 0.5],
        o = sheet(1024).getContext("2d"),
        ball = o.createRadialGradient(ex, ey, 1, ex, ey, w * 0.55);
      [[0, mix(v.eye, "#ffffff", v.deye == 3 ? 0.85 : 0.35)], [0.55, v.eye], [1, mix(v.eye, "#180a10", v.deye == 3 ? 0.1 : 0.6)]].forEach((q) => ball.addColorStop(...q));
      o.drawImage(eye.i, eye.x, eye.y);
      o.globalCompositeOperation = "source-in";
      o.fillStyle = ball;
      o.fillRect(0, 0, 1024, 1024);
      o.globalCompositeOperation = "source-atop";
      if (v.deye == 2) {
        o.fillStyle = "#140a0e";
        oval(o, ex, ey, h * 0.27, h * 0.27);
        o.fillStyle = "rgba(255,255,255,.9)";
        oval(o, ex + 3, ey - 4, 1.9, 1.9);
      }
      if (v.deye == 3) {
        // the slit is a hole in the eye's shape
        o.globalCompositeOperation = "destination-over";
        o.fillStyle = mix(v.eye, "#ffffff", 0.7);
        oval(o, x + w * 0.5, y + h * 0.5, w * 0.24, h * 0.36);
        Object.assign(body, { shadowColor: v.eye, shadowBlur: 26 });
      }
      body.drawImage(o.canvas, 0, 0);
      body.shadowBlur = 0;
      body.shadowColor = "transparent";
    }
    grown.forEach((p, i) => {
      const a = pieces[i];
      // its shadow falls on the head only
      body.save();
      Object.assign(body, { shadowColor: "rgba(24,8,14,.55)", shadowBlur: 12, shadowOffsetY: 6 });
      lay(body, a, "source-atop");
      body.restore();
      lay(p == "dcrest" || p == "dfar" ? body : front, a);
    });
    const from = (x, y) => push.reduce(([dx, dy], [px, py, mx, my, r]) => ((r = Math.exp(-((x - px - mx) ** 2 + (y - py - my) ** 2) / (2 * r * r))), [dx - mx * r, dy - my * r]), [0, 0]),
      done = (c) => (push.length ? bend(c.canvas, from) : { i: c.canvas, x: 0, y: 0 });
    return { ...done(body), front: done(front) };
  });
};
// Draw a character. Everything is loaded first, so nothing flickers.
async function draw(cv, v, [cx, cy, size] = [0, 0, 1024], live = () => true) {
  const k = cv.width / size,
    L = (part, how) => v[part] && how(part + v[part]),
    // a dragon's head replaces the whole face and hair
    F = (part, how) => !v.dragon && L(part, how),
    on = (c) => (n) => tint(n, c),
    own = (n) => BOX[n] && flat(n), // the colours it was painted in
    fall = (a) => lengthen(a, v.head),
    long = (v.top > 10 && v.top < 17) || v.top > 33, // long or tied hair: behind the ears
    jobs = {
      map: v.bg == 1 && load("map"),
      aura: L("aura", (n) => repaint(n, v.aurac, v.aurac)),
      neck: !v.dragon && skinned(v, ["neck" + v.neck]),
      cloth: L("cloth", (n) => repaint(n, v.trimc, v.clothc || WORN[v.cloth], v.dragon ? "d" + v.dragon : v.neck)),
      neckwear: L("neckwear", () => hang(v)),
      dragon: v.dragon && dragonborn(v),
      face: !v.dragon && skinned(v, [v.head < SOFT ? "head1" : "head2", "nose" + v.nose, ...(v.noEyes ? [] : ["eyes" + v.eyes]), ...(v.noMouth ? [] : ["mouth" + v.mouth])], v.head),
      lips: !v.noMouth && BOX[`mouth${v.mouth}_l`] && F("mouth", (n) => tint(n + "_l", !v.lips ? natural(v, "lip") : v.lips == 1 ? mix(natural(v, "lip"), v.lipc, 0.5) : v.lipc).then(fall)),
      teeth: !v.noMouth && F("mouth", (n) => own(n + "_t")?.then(fall)),
      ears: F("ears", on(v.skin)),
      earrings: F("earrings", (n) => repaint(n, v.earringsc, v.earringsg)),
      white: F("eyes", (n) => flat(n + "_w")),
      brows: F("brows", on(v.hair)),
      beard: F("beard", (n) => onJaw([n], v.head, by(v.hair, on(v.hair)))),
      beads: F("beard", (n) => BOX[n + "_c"] && onJaw([n + "_c"], v.head, by("", flat))),
      piercing: F("piercing", (n) => repaint(n, v.piercingc, v.piercingc).then((a) => fall(onLip(v, a)))),
      eyewear: F("eyewear", (n) => repaint(n, ...((c) => [GEMS.eyewear.includes(v.eyewear) ? v.eyewearg : c, c])(v.eyewearc || (v.eyewear == 7 ? "#f6f3ec" : "")))),
      cover: F("cover", (n) => onJaw([n], v.head, by([v.coverc, v.coverg] + "", (n) => repaint(n, v.coverc, GEMS.cover.includes(v.cover) ? v.coverg : v.coverc)))),
      top: F("top", on(v.hair)),
      back: (long || [25, 26].includes(v.top)) && ![43, 44, 46].includes(v.top) && F("top", on(mix(v.hair, "#140a10", 0.45))),
      topc: F("top", (n) => own(n + "_c")),
      horns: F("horns", on(v.horn)),
      bangs: F("bangs", on(v.hair)),
      sides: F("sides", on(v.hair)),
      bangsR: v.top && F("bangs", (n) => flat(n + "_r")),
      sidesR: v.top && F("sides", (n) => flat(n + "_r")),
      sidesc: F("sides", (n) => own(n + "_c")),
      hairpiece: F("hairpiece", (n) => repaint(n, v.hairpiecec, v.hairpieceg)),
    },
    P = Object.fromEntries(await Promise.all(Object.entries(jobs).map(async ([n, p]) => [n, await p])));
  if (!live()) return;
  const g = cv.getContext("2d"),
    at = (c) => (c.setTransform(k, 0, 0, k, -cx * k, -cy * k), c),
    layer = () => at(sheet(cv.width).getContext("2d")),
    put = (c, ...names) => names.forEach((n) => P[n] && c.drawImage(P[n].i, P[n].x, P[n].y)),
    // drawn with a soft shadow on whatever is already there
    over = (c, dark, blur, down, ...names) => {
      c.save();
      Object.assign(c, { shadowColor: `rgba(24,8,14,${dark})`, shadowBlur: blur * k, shadowOffsetY: down * k });
      put(c, ...names);
      c.restore();
    },
    stamp = (c) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(c.canvas, 0, 0);
      at(g);
    };
  at(g).clearRect(0, 0, 1024, 1024);
  if (P.map) g.drawImage(P.map, 0, 0, 1024, 1024);
  else if (v.bg) {
    g.fillStyle = BG[PARTS.bg[v.bg - 1]];
    g.fillRect(0, 0, 1024, 1024);
    // the wash is thinnest behind the head
    const glow = g.createRadialGradient(512, 400, 120, 512, 400, 620);
    glow.addColorStop(0, "rgba(241,227,199,.62)");
    glow.addColorStop(1, "rgba(241,227,199,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, 1024, 1024);
  }
  put(g, "aura");
  if (v.top == 43) put(g, "top");
  if (P.back) {
    // the hair behind the neck: each side again, darker, a step further in every time, so nothing shows between it and the neck
    for (const [x, by] of [[0, 1], [CX, -1]]) {
      g.save();
      g.beginPath();
      g.rect(x, 390, 512, 634);
      g.clip();
      for (let i = 4; i; i--) {
        g.save();
        g.translate(by * i * 24, -26); // a little higher, so its ends stay hidden
        g.beginPath();
        g.rect(x, 390, 512, 634);
        g.clip();
        put(g, "back");
        g.restore();
      }
      g.restore();
    }
  }
  const shape = layer(); // the outline of body and clothes
  for (const c of [g, shape]) {
    c.save();
    if (COLLAR.includes(v.cloth)) {
      // the inside of the collar, so nothing shows between it and the neck
      c.save();
      c.transform(0.93, 0, 0, 1, (v.dragon ? [, 452, 462][v.dragon] : CX) * 0.07, 0);
      put(c, "cloth");
      c.restore();
    }
    if (P.neck) {
      // the head's shadow falls on the neck, whatever the jaw
      const n = layer();
      put(n, "neck");
      n.globalCompositeOperation = "source-atop";
      over(n, 0.6, 34, 18, "face");
      c.drawImage(n.canvas, cx, cy, size, size);
    }
    put(c, "dragon");
    c == g ? over(c, 0.45, 14, 5, "cloth") : put(c, "cloth");
    c.restore();
  }
  if (P.neckwear) {
    // a necklace goes round the neck: it stops where the body does
    const n = layer();
    over(n, 0.5, 8, 4, "neckwear");
    if (v.dragon && v.cloth && v.neckwear != 3) {
      // round these wide necks a chain runs in under the collar; the pendant hangs outside
      n.save();
      n.beginPath();
      n.rect(0, 0, CX - 70, 1024);
      n.rect(CX + 70, 0, 1024, 1024);
      n.clip();
      n.globalCompositeOperation = "destination-out";
      put(n, "cloth");
      n.restore();
    }
    n.setTransform(1, 0, 0, 1, 0, 0);
    n.globalCompositeOperation = "destination-in";
    n.drawImage(shape.canvas, 0, 0);
    stamp(n);
  }
  if (P.dragon) {
    // the jaw comes out over the collar
    g.save();
    g.beginPath();
    JAW[v.dragon].forEach(([x, y]) => g.lineTo(x, y));
    g.clip();
    put(g, "dragon");
    g.restore();
    const { front } = P.dragon;
    Object.assign(g, { shadowColor: "rgba(24,8,14,.4)", shadowBlur: 10 * k, shadowOffsetY: 5 * k });
    g.drawImage(front.i, front.x, front.y);
    Object.assign(g, { shadowColor: "transparent", shadowBlur: 0, shadowOffsetY: 0 });
    return inkAndWash(cv, k, cx, cy);
  }
  if (long && v.top != 43) over(g, 0.4, 16, 6, "top");
  put(g, "topc");
  const tucked = [1, 3, 8, 9, 28, 29, 30, 31, 32, 33].includes(v.top); // behind the ears
  if (tucked) put(g, "top");
  put(g, "ears");
  // hair pieces: on the face for their shadow, then whole on top of everything
  const crown = (c) => {
    if (!P.hairpiece) return;
    if (v.hairpiece == 2) {
      // a crown is worn down on the hair, not stretched round it
      c.save();
      c.translate(CX, CROWN[v.top || 0]);
      c.scale(0.82, 0.82);
      c.translate(-CX, -384);
      over(c, 0.5, 10, 5, "hairpiece");
      return c.restore();
    }
    // each half is stretched to reach the edge of the hair, so the band goes all the way round
    const w = (v.top && WIDE[v.top]) || [0, 0];
    w.forEach((far, i) => {
      const q = Math.min(1.42, Math.max(1, (far + 2) / ([, 172, 154, 215, 166][v.hairpiece] || 163)));
      c.save();
      c.beginPath();
      c.rect(i ? CX : 0, 0, i ? 1024 : CX, 1024);
      c.clip();
      c.translate(CX, 0);
      c.scale(q, 1);
      c.translate(-CX, 0);
      over(c, 0.45, 8, 4, "hairpiece");
      c.restore();
    });
  };
  // hair throws its shadow on the face
  const face = layer();
  put(face, "face");
  face.globalCompositeOperation = "source-atop";
  makeup(face, v);
  if (P.lips) {
    const l = layer();
    lipstick(l, v, P.lips.i, [P.lips.x, P.lips.y, P.lips.i.width, P.lips.i.height]);
    face.setTransform(1, 0, 0, 1, 0, 0);
    face.drawImage(l.canvas, 0, 0);
    at(face);
  }
  put(face, "brows");
  if (v.beard == 1) put(face, "beard");
  if (v.top == 10) put(face, "top");
  else {
    face.save();
    face.beginPath();
    face.rect(0, 0, 1024, v.top == 43 ? 422 : 1024); // not the low bun: that is behind the head
    face.clip();
    over(face, 0.5, 16, 8, "top");
    face.restore();
  }
  over(face, 0.45, 12, 4, "sides");
  over(face, 0.5, 14, 9, "bangs");
  crown(face);
  // that also painted the parts themselves, only where the head is; they're drawn whole further down
  stamp(face);
  if (v.beard != 1) over(g, 0.45, 10, 5, "beard");
  put(g, "beads", "teeth");
  if (!v.noEyes) {
    const iris = layer(),
      r = LIDS[v.eyes - 1][5],
      E = [CX - EYE.x, EYE.y, r, CX + EYE.x, EYE.y, r];
    eyeballs(iris, v, P.white);
    iris.globalCompositeOperation = "source-atop";
    for (const [x, y, r] of [E.slice(0, 3), E.slice(3)]) {
      iris.beginPath();
      if (v.iris == 7) {
        // no pupil, only light
        const w = iris.createRadialGradient(x, y, 0, x, y, r);
        w.addColorStop(0, "rgba(255,255,250,.95)");
        w.addColorStop(1, "rgba(255,255,250,.1)");
        iris.fillStyle = w;
        iris.arc(x, y, r, 0, 7);
      } else {
        iris.fillStyle = "#0b070c";
        PUPIL[v.iris - 1](iris, x, y, r);
      }
      iris.fill();
      iris.fillStyle = "rgba(255,255,255,.92)";
      iris.beginPath();
      iris.arc(x + r * 0.26, y - r * 0.34, r * 0.17, 0, 7);
      iris.fill();
    }
    stamp(iris);
    lashes(g, v);
  }
  put(g, "piercing");
  over(g, 0.45, 7, 4, "cover", "eyewear");
  if (v.top != 10) {
    if (long || tucked) {
      // in front, only what lies on the skull
      g.save();
      g.beginPath();
      g.rect(0, 0, 1024, 422);
      if (v.top != 43) g.rect(362, 422, 300, v.beard > 3 ? 110 : 602); // a long beard lies over it
      g.clip();
    }
    put(g, "top");
    if (long || tucked) g.restore();
  }
  put(g, "earrings");
  if (P.horns) {
    over(g, 0.4, 10, 4, "horns");
    if (P.top && v.top != 10) {
      // a little hair falls back over the root of each horn
      const h = layer(),
        m = layer(),
        R = ROOT[v.horns];
      put(h, "top");
      for (const [x, y, r] of [R.slice(0, 3), R.slice(3)]) {
        const w = m.createRadialGradient(x, y, r * 0.35, x, y, r);
        w.addColorStop(0, "#000");
        w.addColorStop(1, "#0000");
        m.fillStyle = w;
        m.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      h.setTransform(1, 0, 0, 1, 0, 0);
      h.globalCompositeOperation = "destination-in";
      h.drawImage(m.canvas, 0, 0);
      stamp(h);
    }
  }
  // bangs and side locks grow out of the hair: over it, their roots melt away
  const root = (n, ...under) => {
    const c = layer();
    put(c, n, n + "c"); // with its beads
    if (P.top && P[n + "R"] && v.top != 10) {
      const m = layer(),
        w = layer();
      put(m, ...under);
      put(w, n + "R");
      w.globalCompositeOperation = "destination-in";
      w.setTransform(1, 0, 0, 1, 0, 0);
      w.drawImage(m.canvas, 0, 0);
      c.globalCompositeOperation = "destination-out";
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(w.canvas, 0, 0);
    }
    stamp(c);
  };
  if (P.sides) root("sides", "top");
  if (P.bangs) root("bangs", "top"); // the bangs fall over the side locks
  crown(g);
  await inkAndWash(cv, k, cx, cy);
}

// the species at its plainest, or a random one of them
FIRST.Drow = FIRST.Elf;
const born = (wild) => {
  const v = { ...BASE },
    K = KIN[kin];
  for (const [p, [first]] of Object.entries(K).filter(([p]) => p != "beards")) v[p] = COL[p] ? COL[p][first] : first;
  if (!wild) {
    const line = (asked.get("line") || "").split(" ")[0],
      scales = kin == "Dragonborn" && SCALES[line];
    Object.assign(v, FIRST[kin], scales && line != "Red" && { skin: scales, dcrestc: scales, dchinc: scales }, LOOKS[line || (kin == "Drow" && kin)]);
    return v;
  }
  // everything becomes something other than it was
  const other = (p, list) => list.length && (v[p] = pick(list.filter((x) => x != s[p] || list.length < 2))),
    ODDS = { top: 0.94, bangs: 0.45, sides: 0.4, beard: K.beards ?? 0.4, detail: 0.35, mark: 0.3, scar: 0.2, aura: 0.85, shadow: 0.35, liner: 0.35, blush: 0.4, lips: 0.35, hairpiece: 0.3, earrings: 0.45, neckwear: 0.45, eyewear: 0.15, cover: 0.12, piercing: 0.25, dcrest: 0.5, dbrow: 0.4, dcheek: 0.45, dchin: 0.45, dmark: 0.6, dscar: 0.25, dhorns: 0.92 };
  for (const p of Object.values(TABS).flat().map((t) => t[0])) if (Math.random() < (ODDS[p] ?? 1)) other(p, choices(p));
  if (kin != "Dragonborn") other("mouth", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ...(K.mouth || []).filter((n) => n > 10)]); // fangs and tusks only where they belong
  for (const c in COL) if (COL[c][0] || Math.random() < 0.5) other(c, c == "skin" ? K.skin.map((i) => COL.skin[i]) : COL[c]);
  if (Math.random() < 0.1) v.eye2 = pick(COL.eye);
  if (!v.top) v.bangs = v.sides = v.hairpiece = 0;
  if ([7, 8, 9, 10, 14, 17, 18, 19, 20, 22, 23, 26, 27, 48].includes(v.top)) v.bangs = 0;
  if ([7, 10, 17, 22].includes(v.top)) v.hairpiece = 0;
  if ([6, 7, 10, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].includes(v.top) || v.beard == 5) v.sides = 0;
  if (v.hairpiece > 1 && v.horns) v.hairpiece = 0;
  return v;
};

// where the maker starts: that species with everything that can be "None" taken off, in front of the map
// and clothes in the colours they were painted in
const base = () => Object.assign(born(), { clothc: "", trimc: "" }, Object.fromEntries(Object.values(TABS).flat().filter((t) => t[2]).map(([p]) => [p, +(p == "bg")])));

// one picture at a time: while a colour is dragged, only the latest one waits
const inStep = inOrigin && asked.has("step");
document.body.classList.toggle("step", inStep);
let tell = false,
  busy = 0,
  again = 0;
const rest = (ms = 0) => new Promise((ok) => setTimeout(ok, ms)); // lets the page answer clicks
async function paint() {
  if (busy) return void (again = 1);
  busy = 1;
  do {
    again = 0;
    // a quick half-size draft first; while a colour is dragged, nothing more
    const art = $("art");
    for (const size of before ? [768] : [768, art.width]) {
      if (again) break;
      const c = sheet(size);
      await draw(c, s);
      art.getContext("2d").clearRect(0, 0, art.width, art.height);
      art.getContext("2d").drawImage(c, 0, 0, art.width, art.height);
      await rest(size < art.width ? 120 : 0); // clicking on quickly skips the big one
    }
  } while (again);
  busy = 0;
  if (tell) {
    // in Origin's portrait step every change is kept
    tell = false;
    const c = sheet(1024);
    c.getContext("2d").drawImage($("art"), 0, 0, 1024, 1024);
    parent.postMessage({ portrait: c.toDataURL("image/jpeg", 0.9) }, location.origin);
  }
}
function show(first) {
  tell = inStep && !first;
  if (tell) parent.postMessage({ drawing: true }, location.origin);
  paint();
  $("undo").disabled = !past.length;
  $("redo").disabled = !next.length;
  try {
    // only what was changed is kept, so another lineage starts with its own look
    const now = JSON.stringify(s);
    if (now == JSON.stringify(base())) localStorage.removeItem("portrait 8 " + kin);
    else localStorage["portrait 8 " + kin] = now;
  } catch {}
  options(first);
}
function set(v, keepPast) {
  if (!keepPast) (past.push(s), (next = []));
  s = v;
  show();
}
// a small picture shows the bare head and the one part being chosen
const DONE = new Map(), // small pictures already drawn
  BARE = Object.fromEntries(["top", "bangs", "sides", "beard", "eyewear", "cover", "hairpiece", "earrings", "piercing", "neckwear", "cloth", "aura", "detail", "mark", "scar", "shadow", "liner", "lips", "blush", "dcrest", "dbrow", "dcheek", "dchin", "dmark", "dscar"].map((p) => [p, 0])),
  // which numbers of a part this species can pick, or none
  choices = (p) => (kin == "Dragonborn" ? !SCALED.includes(p) : GROWN.includes(p) || (ONLY[p] && !ONLY[p].includes(kin))) ? [] : p == "ears" || (p == "neck" && ["Dwarf", "Gnome"].includes(kin)) ? KIN[kin][p] : p == "neck" ? [1, 2, 3, 4, 5, 10] : PARTS[p].map((n, i) => n && i + 1).filter(Boolean); // a part that was taken away leaves its number behind, so saved portraits still fit
// the hairstyles, by length and by how they're worn
const SORTS = { top: { Short: [10, 17, 18, 19, 5, 2, 20, 21, 22, 23, 24, 7], Medium: [3, 1, 25, 26, 35, 36, 37, 38, 34, 6], Long: [11, 12, 13, 39, 27], "Buns and ponytails": [30, 31, 4, 43, 41, 42, 29, 16, 44, 45, 46, 32, 33], "Braids and locs": [15, 47, 28, 40, 8, 48, 9, 14] } };
const unfolded = {}; // which of those are open; to begin with, only the one with this hairstyle
let optNo = 0;
async function options(top) {
  const box = $("opts"),
    old = Object.fromEntries([...box.querySelectorAll("canvas")].map((c) => [c.parentNode.dataset.k, c])),
    y = box.scrollTop,
    f = document.activeElement?.dataset?.k,
    mine = ++optNo,
    thumbs = [];
 const tabs = Object.keys(TABS).filter((t) => TABS[t].some(([p]) => choices(p).length));
  if (!tabs.includes(tab)) tab = tabs[0];
  $("tabs").style.setProperty("--n", tabs.length);
  $("tabs").innerHTML = tabs.map((t) => `<button class="chip ${t == tab ? "on" : ""}" data-tab="${t}" aria-pressed="${t == tab}">${t}</button>`).join("");
  const swatch = (c) =>
        `<div class="sw">${(c == "skin" ? [...new Set([...(kin == "Dragonborn" ? Object.values(SCALES) : []), ...KIN[kin].skin.map((i) => COL.skin[i]), ...(kin == "Dragonborn" ? [] : COL.skin)])] : COL[c]).map((x, i) => `<button class="${s[c] == x ? "on" : ""}" data-c="${c}" data-v="${x}" data-k="${c + x}" aria-label="${c} colour ${i + 1}" title="${x ? "" : c == "dc" || c == "blushc" || c[0] == "d" ? "Natural" : "As painted"}" style="background:${x || natural(s, c)}"></button>`).join("")}<label title="Any colour"><input type="color" data-any="${c}" value="${s[c] || (natural(s, c)[0] == "#" ? natural(s, c) : "#d9a83e")}" aria-label="Any ${c} colour"></label></div>`,
    whites = `<h3>Sclera</h3>${swatch("white")}`,
    eyes = `<label class="chips"><input type="checkbox" id="odd" ${s.eye2 ? "checked" : ""}> Two different eye colours</label>${s.eye2 ? swatch("eye").replace(/data-c="eye"/g, 'data-c="eye2"').replace(/class="on"/g, "").replace('data-any="eye"', 'data-any="eye2"') : ""}`;
  box.innerHTML = TABS[tab]
    .map(([p, name, off, c, ...crop]) => {
      const can = choices(p);
      if (!can.length) return "";
      const none = off ? `<button class="${s[p] ? "" : "on"}" data-p="${p}" data-n="0" data-k="${p}0" aria-pressed="${!s[p]}"><i>✕</i><span>None</span></button>` : "";
      return `<div class="grp"><h3>${name}</h3>${p == "cloth" ? "<h4>Primary Colours</h4>" : ""}${c ? swatch(c) : ""}${p == "iris" ? eyes + whites : ""}${GEMS[p]?.includes(s[p]) ? `<h4>Gems and details</h4>${swatch(p + "g")}` : ""}${p == "cloth" ? `<h4>Secondary Colours</h4>${swatch("trimc")}` : ""}${SORTS[p] ? "" : '<div class="opt">'}${(SORTS[p] ? Object.entries(SORTS[p]) : [["", can]])
        .map(([sort, list], i) => {
          const tiles = list.map((n) => {
            if (!sort || (unfolded[sort] ??= list.includes(s[p]))) thumbs.push([p, n, crop]);
            return `<button class="${s[p] == n ? "on" : ""}" data-p="${p}" data-n="${n}" data-k="${p}${n}" aria-pressed="${s[p] == n}"><canvas width="240" height="240" aria-hidden="true"></canvas><span>${PARTS[p][n - 1]}</span></button>`;
          }).join("");
          return sort ? `${i ? "" : `<div class="opt">${none}</div>`}<details data-sort="${sort}" ${unfolded[sort] ? "open" : ""}><summary data-k="${sort}">${sort}<small>${list.includes(s[p]) ? PARTS[p][s[p] - 1] : list.length}</small></summary><div class="opt">${tiles}</div></details>` : none + tiles;
        })
        .join("")}${SORTS[p] ? "" : "</div>"}</div>`;
    })
    .join("");
  box.scrollTop = top ? 0 : y;
  if (f) box.querySelector(`[data-k="${f}"]`)?.focus({ preventScroll: true });
  // The last pictures stay until the new ones are ready. Those in view are drawn first,
  // one at a time and after the portrait itself, so the page never waits for them.
  let todo = [];
  thumbs.forEach(([p, n, crop], i) => {
    const v = { ...s, ...BARE, ...(s.dragon && { dhorns: 0, dsnout: 1, djaw: 1 }), bg: p == "bg" ? n : 0, ...(p == "nose" && { noMouth: 1, noEyes: 1 }), [p]: n },
      key = p + JSON.stringify(v),
      b = box.querySelector(`[data-k="${p}${n}"]`),
      put = (c) => c && b.firstChild.replaceWith(c);
    put(DONE.get(key) || old[p + n]);
    if (!DONE.has(key)) todo.push({ v, crop, key, b, put });
  });
  while (todo.length) {
    await rest(busy ? 30 : 0);
    if (mine != optNo) return;
    if (busy) continue;
    const { top: a, bottom: z } = box.getBoundingClientRect(),
      far = ({ b }) => ((b = b.getBoundingClientRect()), Math.max(0, Math.max(a, 0) - b.bottom, b.top - Math.min(z, innerHeight))),
      t = todo.reduce((x, y) => (far(y) < far(x) ? y : x)),
      c = Object.assign(sheet(240), { ariaHidden: "true" });
    if (far(t)) await rest(60);
    todo = todo.filter((x) => x != t);
    await draw(c, t.v, t.crop, () => mine == optNo);
    if (mine != optNo) return;
    t.put(c);
    DONE.set(t.key, c);
    if (DONE.size > 200) DONE.delete(DONE.keys().next().value);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { tab: t, p, n, c, v } = b.dataset;
  if (t) ((tab = t), options(true));
  else if (p) set({ ...s, [p]: +n });
  else if (c) set({ ...s, [c]: v });
});
// a hairstyle section opened or closed: its small pictures are drawn only while it's open
document.addEventListener("toggle", ({ target: { dataset: d, open } }) => {
  if (!d.sort || unfolded[d.sort] == open) return;
  unfolded[d.sort] = open;
  options();
}, true);
// colours follow the pointer; the undo step is kept for when the picker closes
let before = null;
document.addEventListener("input", (e) => {
  const c = e.target.dataset.any;
  if (!c) return;
  before ||= s;
  s = { ...s, [c]: e.target.value };
  paint();
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.any && before) {
    past.push(before);
    next = [];
    before = null;
    show();
  }
  if (e.target.id == "odd") set({ ...s, eye2: e.target.checked ? pick(COL.eye.filter((x) => x != s.eye)) : "" });
  if (e.target.id == "kin") ((kin = e.target.value), (past = []), (next = []), open());
});
$("undo").onclick = () => (next.push(s), set(past.pop(), true));
$("redo").onclick = () => (past.push(s), set(next.pop(), true));
$("rand").onclick = () => set(born(true));
// everything chosen under Base stays, with its colours; only what was put on comes off
$("reset").onclick = () => set({ ...base(), ...Object.fromEntries([...TABS.Base.flatMap(([p, , , c]) => [p, c]), "white", "eye2", "hair"].filter((p) => p && p in s).map((p) => [p, s[p]])) });
$("save").onclick = async () => {
  const c = sheet(2048);
  await draw(c, s);
  c.toBlob((b) => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(b), download: "portrait.png" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
};
// hand the picture back to Origin
$("use").onclick = async () => {
  const c = sheet(1024);
  await draw(c, s);
  parent.postMessage({ portrait: c.toDataURL("image/jpeg", 0.9) }, location.origin);
};
$("use").hidden = $("close").hidden = !inOrigin || inStep;
$("close").onclick = () => parent.postMessage({ portrait: "" }, location.origin);
$("who").innerHTML = inOrigin ? "" : `<select id="kin" aria-label="Species">${Object.keys(KIN).map((k) => `<option ${k == kin ? "selected" : ""}>${k}</option>`).join("")}</select>`;
function open() {
  try {
    s = JSON.parse(localStorage["portrait 8 " + kin]);
    for (const p of ["ears", "neck"]) if (kin != "Dragonborn" && !choices(p).includes(s[p])) s[p] = KIN[kin][p][0];
    for (const p of ["scar", "dscar"]) if (!choices(p).includes(s[p])) s[p] = 0; // no longer there
  } catch {
    s = base();
  }
  tab = Object.keys(TABS)[0];
  show(true);
}
open();
