// sheet.js: the Summary step, a printable character sheet (US Letter pages)
// based on Amy's "DnD Easy Character Sheet" design: big modifiers, sums done,
// plain-language features and bubbles to fill in.
const SRDNOTE = 'Includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, dndbeyond.com/srd, licensed under CC-BY-4.0.';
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
  "Crafter|Hunter's Prey|Defensive Tactics|Spellcasting|Unarmored Defense|Weapon Mastery|Fast Movement|Expertise|Jack of All Trades|Magical Secrets|Divine Order|Druidic|Primal Order|Fighting Style|Two Extra Attacks|Unarmored Movement|Paladin's Smite|Faithful Steed|Favored Enemy|Deft Explorer|Thieves' Cant|Metamagic|Eldritch Invocations|Pact Magic|Contact Patron|Scholar|Memorize Spell|Blessed Strikes|Elemental Fury|Bonus Proficiencies|Martial Training|Magical Discoveries|Student of War|Additional Fighting Style|Improved Combat Superiority|Draconic Resilience|Iron Mind|Otherworldly Glamour|Archery|Defense|Dueling|Thrown Weapon Fighting|Blessed Warrior|Druidic Warrior|Pact of the Tome|Lessons of the First Ones|Ability Score Improvement|Magic Initiate|Skilled|Tough|Heavily Armored|Lightly Armored|Moderately Armored|Medium Armor Master|Martial Weapon Training|Weapon Master|Resilient|Skill Expert|Fey-Touched|Shadow-Touched|Ritual Caster|Light Bearer|Celestial Resistance|Damage Resistance|Dwarven Toughness|Keen Senses|Speed 35 ft|Otherworldly Presence|Skillful|Versatile".split("|"),
);
// Part of these is in the numbers too: only the part you use at the table is kept
const SAY = {
  "Primal Knowledge": "While raging, use Strength for Acrobatics, Intimidation, Perception, Stealth and Survival checks.",
  Roving: "Climb and swim at your full speed.",
  "Dazzling Footwork": "Unarmed strikes use your Inspiration die, and you get a free one when you inspire someone.",
  "Dread Ambusher": "+10 ft speed on your first turn. Once per turn, a weapon hit can deal an extra 2d6 psychic damage.",
  "Combat Superiority": "Superiority dice to fuel your maneuvers, back on a short rest.",
  "Know Your Enemy": "Learn a creature's resistances and weaknesses.",
  "Hand of Healing and Hand of Harm": "Spend focus to heal or to add necrotic damage.",
  Alert: "Swap your initiative with a willing ally.",
  Musician: "After a rest, your song gives Heroic Inspiration to allies equal to your proficiency bonus.",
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
      "Aura of Protection": `Allies within 10 ft add ${sg(Math.max(1, md("CHA")))} to their saving throws.`,
      "Breath Weapon": `Swap one attack for a 15-ft cone or 30-ft line: ${upTo({ 1: 1, 5: 2, 11: 3 })}d10 ${(l.r || "").toLowerCase()} damage, DC ${8 + pb() + md("CON")} DEX save for half.`,
    },
    add = (h, r) => {
      r = r
        .filter(([n, t]) => t && !SKIP.has(n) && !/^Level \d|Savant$/.test(n) && !/^Attack twice when/.test(t))
        .map(([n, t]) => [n, say[n] || t.replace(/ (You gain|You know|Extra (psionic|dragon)?\s?spells)[^.]*\./g, "")]);
      if (r.length) out.push([h, r]);
    };
  add(`${cls()} features`, [
    ...F[cls()].filter((t) => t[0] <= S.lv).map((t) => [t[2], t[3] + (t[2] == "Sneak Attack" ? ` Yours is ${Math.ceil(S.lv / 2)}d6.` : t[2] == "Rage" ? ` Bonus damage +${S.lv >= 9 ? 3 : 2}.` : t[2] == "Martial Arts" ? ` Yours is a d${upTo({ 1: 6, 5: 8, 11: 10 })}.` : "")]),
    ...chosen("bstr"),
    ...chosen("fury"),
  ]);
  if (row && S.lv >= 3)
    add(row[0], [
      ...Object.keys(row[1]).filter((k) => +k <= S.lv).flatMap((k) => row[1][k].split(/(?<=\.) (?=[A-Z][\w' -]+: )/).map((t) => { const m = /^([^:]+): (.*)$/s.exec(t); return m ? [m[1], cap(m[2])] : [`Level ${k}`, t]; })),
      ["Your element", O("aff")[0]],
      ["Your land", O("land")[0]],
      ...from("prey", [["Colossus Slayer", "Once per turn, +1d8 damage to a creature that's already hurt."], ["Horde Breaker", "Once per turn, attack a second creature next to the first."]]),
      ...from("dtac", [["Escape the Horde", "Opportunity attacks against you have Disadvantage."], ["Multiattack Defense", "After a creature hits you, its other attacks this turn have Disadvantage."]]),
    ]);
  add("Fighting style", from("fs", STYLES));
  add("Metamagic", from("meta", META));
  // invocations that only cast a spell are in the spell list already
  add("Eldritch invocations", from("inv", INVO).filter(([n]) => ["Pact of the Chain", "Gift of the Depths"].includes(n) || !INVO.find((i) => i[0] == n)[4]));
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
// What's still open, so nothing gets forgotten
function gaps() {
  const g = chFix().filter((c) => O(c.id).length < c.n).map((c) => [c.t, "Features", c.id]);
  spFix().forEach((a) => (S.sel[a.k] || []).length < a.c + a.s && g.push([`${a.t}: spells`, "Spells"]));
  skFix();
  skSrc().forEach((a) => S.ks[a.k].length < a.n && g.push([a.t, "Skills"]));
  if (spent() < 27) g.push([`${27 - spent()} ability points`, "Abilities"]);
  return g;
}
const LETTER = [816, 1056];
// Spell symbols, drawn so they print the same everywhere: [label, colour, shapes]
const SYM = {
  attack: ["Damage", "#b23a16", '<path fill="currentColor" d="M4 7.500 14.500 1.500 11.800 5 15 4.700 9.500 12z"/><circle cx="5.700" cy="10.300" r="4.500" fill="currentColor"/><circle cx="5.200" cy="10.800" r="2" fill="#f7c65a"/>'],
  heal: ["Healing", "#2f7a3a", '<path fill="currentColor" d="M5.700 1.500h4.600v4.200h4.200v4.600h-4.200v4.200H5.700v-4.200H1.500V5.700h4.200z"/>'],
  support: ["Enhancement", "#8a6410", '<path fill="currentColor" d="M14.800 1.200 14.200 4.600 7.400 11.400 4.600 8.600 11.400 1.800z"/><path stroke="currentColor" stroke-width="1.700" d="M2.900 8.300 7.700 13.100M4.900 11.100 1.500 14.500"/>'],
  defense: ["Defense", "#2b5a8c", '<path fill="currentColor" d="M8 .8 14.300 2.900V8c0 3.600-2.600 6-6.300 7.400C4.300 14 1.700 11.600 1.700 8V2.900z"/><path fill="#fff" opacity=".35" d="M8 2.600v11C5.200 12.400 3.300 10.600 3.300 8V4.100z"/>'],
  control: ["Control", "#6a3a8a", '<rect x="2.500" y="7" width="11" height="8" rx="1.500" fill="currentColor"/><path stroke="currentColor" stroke-width="2" d="M5 7.500V5a3 3 0 0 1 6 0v2.500" fill="none"/>'],
  utility: ["Utility", "#5e4a3a", '<circle cx="8" cy="8" r="6.200" stroke="currentColor" stroke-width="2.600" stroke-dasharray="2.430 2.430" fill="none"/><circle cx="8" cy="8" r="3.700" stroke="currentColor" stroke-width="2.600" fill="none"/>'],
};
const sym = (t) => (SYM[t] ? `<svg class="sy" viewBox="0 0 16 16" fill="none" style="color:${SYM[t][1]}" role="img" aria-label="${SYM[t][0]}">${SYM[t][2]}</svg>` : "");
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
    list = known().filter((x) => info(x[0])).sort((x, y) => info(x[0])[1] - info(y[0])[1] || x[0].localeCompare(y[0])),
    ca = cast(),
    a0 = (ca && ca.a) || (list[0] && list[0][1]) || "INT",
    dc = (a) => 8 + PB + md(a),
    hit = (a) => sg(PB + md(a)),
    head = (n) => `<header class="ph"><h2 style="font-size:${Math.min(27, 1050 / ((d.nm || "Your hero").length + who.length + 3))}px">${esc(d.nm) || "Your hero"} · ${who}</h2><span>Page ${n}</span></header>`,
    more = S.lv >= 11 ? 3 : S.lv >= 5 ? 2 : 1,
    dice = (z) => (z[1] || z[0] == "Eldritch Blast" || !z[5] || ["Guidance", "Resistance", "Shillelagh"].includes(z[0]) ? z[5] : z[5].replace(/^\d+/, (n) => n * more)),
    pots = S.lv;
  const cap1 = (n) => (/^[a-z]/.test(n) ? cap(n) : n);
  // one line per spell: name, then the numbers you need
  const line = ([n, a, , free]) => {
    const z = info(n),
      bits = [
        z[9] == "Attack roll" ? hit(a || a0) : / save/.test(z[9]) ? `DC ${dc(a || a0)} ${z[9].replace(" save", "")}` : "",
        z[0] == "Eldritch Blast" && more > 1 ? `${more} × 1d10 force` : `${z[6] == "heal" && z[5] ? "heal " + dice(z) + sg(md(a || a0)) : dice(z)} ${z[4] == "varies" ? "" : z[4]}`.trim(),
        z[3],
      ].filter(Boolean);
    return `<li><span>${sym(z[6])} <b>${n}</b>${z[7] ? " ★" : ""}${z[8] == "Bonus" ? " <i>(bonus action)</i>" : z[8] == "Reaction" ? " <i>(reaction)</i>" : ""}${/^free/.test(free) ? ` <i>(free${dots(+(/free (\d)/.exec(free) || [0, 1])[1])})</i>` : free ? ` <i>(${free})</i>` : ""}</span><em>${boldDice(bits.join(" · "))}</em></li>`;
  };
  const slots = [...slotStr()].map((n, i) => (+n ? `${["1st", "2nd", "3rd", "4th", "5th", "6th"][i]}${dots(+n)}` : "")).filter(Boolean).join(" &nbsp; ");
  const names = (g) => `<p class="fe">${g.map((x) => { const z = info(x[0]); return "<span class=\"nb\">" + sym(z[6]) + " " + x[0] + (z[7] ? " ★" : "") + (/^free/.test(x[3]) ? dots(+(/free (\d)/.exec(x[3]) || [0, 1])[1]) : "") + "</span>"; }).join(", &nbsp;")}</p>`;
  const spellBox = (short) =>
    list.length
      ? `<section class="cbx sp1"><h3>${ca ? `Spellcasting (${AN2[a0][0]})` : "Magic"}</h3><p class="two2"><span>Save DC <b>${dc(a0)}</b></span><span>Spell attack <b>${hit(a0)}</b></span></p>${slots ? `<p>${cls() == "Warlock" ? "Pact slots (short rest)" : "Slots"}: ${slots}</p>` : ""}${[0, 1, 2, 3, 4, 5, 6].map((L) => [L, list.filter((x) => info(x[0])[1] == L)]).filter((g) => g[1].length).map(([L, g]) => `<h4>${L ? ord(L) : "Cantrips"}</h4>${short && L ? names(g) : `<ul class="ln">${g.map(line).join("")}</ul>`}`).join("")}<p class="key">★ = concentration. Symbols and details are on the spell pages.</p></section>`
      : "";
  const groups = abilities(),
    brief = groups.map(([h, r]) => `<p class="fe"><b>${h}.</b> ${r.map((x) => x[0] + dots(U[x[0]] || 0)).join(", ")}</p>`).join(""),
    longer = groups.flatMap(([, r]) => r).map(([n, t]) => `<p class="fe"><b>${n}${dots(U[n] || 0)}.</b> ${boldDice(t)}</p>`).join("");
  const picture = S.img ? `<img src="${S.img}" alt="Portrait of ${esc(d.nm) || "your hero"}">` : S.blank ? "<i>Draw your hero</i>" : ch(look(S.s, c[5]), "30 -10 240 262");
  const p1 = `<div class="in1"><header class="top"><div><p class="kick1">Origin · 2024 rules</p><h1>${who}</h1><p class="sub1">Level ${S.lv} · ${BG[S.b][0]} background${sub() ? " · " + sub() : ""}</p><p class="nm1">Hero name: <b>${esc(d.nm) || "________________"}</b> &nbsp; Player: <b>${esc(d.pl) || "____________"}</b></p></div><div class="pic">${picture}</div></header>
<div class="six1">${AB.map((a) => `<div class="cbx"><h3>${a}</h3><strong>${sg(md(a))}</strong><span>score ${fin(a)}</span></div>`).join("")}</div>
<div class="cols"><div><div class="tri">${[[acOf(kit), "Armor Class"], [sg(initiative()), "Initiative"], [speed(), "Speed (ft)"]].map((b) => `<div class="cbx"><strong>${b[0]}</strong><span>${b[1]}</span></div>`).join("")}</div>
<section class="cbx"><h3>Hit points</h3><p>Max <b>${maxHP()}</b> &nbsp; Temporary: ______</p><div class="cur">Current</div><p>Hit dice (d${c[4].slice(1, 3).trim()})${dots(S.lv) || ""}${S.lv > 8 ? "" : ""}</p></section>
<section class="cbx"><h3>Death saves</h3><p>Successes <span class="dot">○○○</span><br>Failures &nbsp;<span class="dot">○○○</span></p></section>
<section class="cbx"><p>Proficiency bonus <b>${sg(PB)}</b><br>Passive Perception <b>${10 + skillMod("Perception")}</b><br>Heroic Inspiration <span class="dot">☐</span><br>Potions of Healing <span class="dot">○○○</span></p></section>
<section class="cbx"><h3>Weapons</h3>${attacks(kit).map((w) => `<p class="wp"><b>${w.n}</b> ${sg(w.hit)} · <strong>${w.dmg} ${w.type}</strong>${w.rng ? ` (${w.rng})` : ""}${w.mas ? ` · <i>${w.mas}</i>` : ""}</p>`).join("") || "<p>________________</p>"}${attacksPer() > 1 ? `<p class="key">${attacksPer()} attacks per Attack action</p>` : ""}</section>
<section class="cbx grow"><h3>Equipment</h3><p>${gearList() || "________________"}.</p><p><b>Tools:</b> ${tools().join(", ")}.</p><p><b>Languages:</b> ${languages().join(", ")}.</p><p>Gold: <b>${gold()}</b> + ______</p></section></div>
<section class="cbx mid"><h3>Saving throws</h3><ul class="ln">${AB.map((a) => `<li><span><u>${saveProfs().includes(a) ? "●" : "○"}</u> ${a}</span><b>${sg(saveMod(a))}</b></li>`).join("")}</ul><h3>Skills</h3><ul class="ln">${SKL.map(([n]) => `<li><span><u>${experts().has(n) ? "◆" : allSkills().includes(n) ? "●" : "○"}</u> ${n}</span><b>${sg(skillMod(n))}</b></li>`).join("")}</ul><p class="key">○ Untrained: ability modifier only.<br>● Proficient: you're trained, so ${sg(PB)} is added.${experts().size ? `<br>◆ Expertise: ${sg(PB * 2)} is added.` : ""}<br>Bonuses are already in the numbers.</p></section>
<div class="rt">${spellBox()}<section class="cbx grow ft1"><h3>Class &amp; species features</h3><div class="fbody">${longer}</div></section></div></div></div>`;
  $("v").innerHTML =
    `<div class="spw shw"><div class="col noprint">${steps()}<div class="p acts"><h2>${esc(d.nm) || "Unnamed hero"}</h2><p>Level ${S.lv} ${who}</p>
<button class="cta" id="prt">Print or save as PDF</button>
<div class="k gap">Portrait</div><div class="row"><button class="nav" id="upl">Upload an image</button><button class="chip ${!S.img && !S.blank ? "on" : ""}" data-pic="art">Origin art</button><button class="chip ${!S.img && S.blank ? "on" : ""}" data-pic="blank">Leave blank to draw</button><input type="file" id="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></div><p class="note" id="pmsg" role="status">${S.img ? "Using your image. It stays on your device." : ""}</p>
<div id="gaps"></div><div class="row end">${S.rand ? `<button class="nav" id="again">${DIE} Another hero</button>` : ""}<button class="nav" id="edit">Edit name &amp; story</button><button class="nav" id="tav">◀ Back to the tavern</button></div></div></div>
<div class="view"><div class="tools noprint" id="pbar"></div><div class="pages" id="pages"></div></div></div>`;
  const G = gaps(),
    warn = unmet();
  $("gaps").innerHTML =
    (G.length ? `<div class="k gap">Still to choose</div><div class="chips">${G.slice(0, 5).map((g, i) => `<button class="chip" data-gap="${i}">${g[0]}</button>`).join("")}${G.length > 5 ? `<span class="note">and ${G.length - 5} more</span>` : ""}</div>` : "") + (warn.length ? `<p class="note">Check with your DM: ${warn.join("; ")}.</p>` : "");
  // ---- lay out the pages ----
  const box1 = $("pages");
  box1.innerHTML = "";
  // Pages are always laid out at their printed size, so what fits here fits on
  // paper: undo the app's zoom, then shrink the preview with a transform
  const wide = () => matchMedia("(min-width: 901px) and (min-height: 500px)").matches,
    z = () => (wide() ? +getComputedStyle(document.documentElement).getPropertyValue("--z") || 1 : 1);
  box1.style.zoom = 1 / z();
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
  if (!squeeze(rt, 0.94)) {
    ft.dataset.short = 1;
    ft.innerHTML = brief + '<p class="key">Details on the next page.</p>';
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
  if (ft.dataset.short) groups.forEach(([h, r]) => r.length && flow.push([h, r.map(para)]));
  const bio = [tale() ? `<p class="fe">${esc(tale())}</p>` : "", `<div class="bio">${PERS.filter(([k]) => d[k]).map(([k, t]) => `<p class="fe"><b>${t}.</b> ${esc(d[k])}</p>`).join("")}${d.al || d.pr ? `<p class="fe">${[d.al, d.pr].filter(Boolean).join(" · ")}</p>` : ""}</div>`].filter((t) => t.includes("<p"));
  if (bio.length) flow.push(["Who you are", bio]);
  if (cls() == "Druid" && S.lv >= 2) {
    const f = (i) => `<div class="form"><p class="two2"><span>Form ${i}: ________________</span><span>CR ____</span></p><div class="fst">${["STR", "DEX", "CON", "AC", "Speed"].map((t) => `<i>${t}</i>`).join("")}</div><p class="key">Attacks and abilities</p><hr><hr><hr></div>`;
    flow.push([`Known forms (up to CR ${sub() == "Circle of the Moon" ? Math.max(1, Math.floor(S.lv / 3)) : S.lv >= 8 ? 1 : S.lv >= 4 ? "1/2" : "1/4"})`, [`<div class="forms">${f(1) + f(2)}</div>`, `<div class="forms">${f(3) + f(4)}</div>`]]);
  }
  const block = ([n], i) => {
    const z = info(n),
      t = (STXT[n] || `${z[11] || ""} The full text is in the Player's Handbook.`)
        .trim()
        .replace("<b>Using a Higher-Level Spell Slot.</b>", '<b class="up">With a bigger slot:</b>')
        .replace("<b>Cantrip Upgrade.</b>", '<b class="up">As you level:</b>')
        .split("\n")
        .map((p) => `<p class="${p[0] == "•" || / \| /.test(p) ? "opt" : ""}">${boldDice(p.replace(" | ", ": "))}</p>`)
        .join(""),
      time = { Action: "action", Bonus: "bonus action", Reaction: "reaction" }[z[8]] || z[8] + " to cast",
      m = [z[1] ? "level " + z[1] : "cantrip", time + (z[13] ? " (or ritual)" : ""), z[3].toLowerCase(), (z[7] ? "concentration, " : "") + (z[10] == "Instant" ? "instant" : "lasts " + z[10].toLowerCase())].join(" · ");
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
  const last = document.createElement("p");
  last.className = "srd";
  last.textContent = SRDNOTE;
  cur.append(last);
  // ---- preview: whole pages on desktop, a column of pages on phones ----
  const all = [...box1.children];
  const show = () => {
    const per = S.big ? 1 : 2,
      n = Math.ceil(all.length / per),
      p = Math.min(S.pp || 0, n - 1);
    S.pp = p;
    all.forEach((e, i) => e.classList.toggle("off", wide() && Math.floor(i / per) != p));
    const v = document.querySelector(".view"),
      w = v.clientWidth * z(),
      h = (v.clientHeight - 44) * z(),
      k = !wide() ? w / LETTER[0] : S.big ? (w - 16) / LETTER[0] : Math.min((w - 16) / 2 / LETTER[0], h / LETTER[1]);
    box1.style.zoom = 1 / z();
    box1.style.setProperty("--s", k);
    box1.style.height = wide() ? h + "px" : "";
    box1.classList.toggle("big", !!S.big);
    $("pbar").innerHTML = wide() ? `<div class="pgr"><button class="nav" id="pp" ${p ? "" : "disabled"} aria-label="Previous pages">◀</button><span>${S.big ? `Page ${p + 1}` : `Pages ${p * 2 + 1}${all[p * 2 + 1] ? "–" + (p * 2 + 2) : ""}`} of ${all.length}</span><button class="nav" id="pn" ${p < n - 1 ? "" : "disabled"} aria-label="Next pages">▶</button></div><button class="nav" id="zm">${S.big ? "Fit pages" : "Zoom in to read"}</button>` : `<span class="note">${all.length} pages. Pinch to zoom.</span>`;
    if (!wide()) return;
    $("pp").onclick = () => ((S.pp = p - 1), show());
    $("pn").onclick = () => ((S.pp = p + 1), show());
    $("zm").onclick = () => zoom(p * per);
  };
  const zoom = (i) => {
    S.big = !S.big;
    S.pp = S.big ? i : Math.floor(i / 2);
    show();
    document.querySelector(".pages").scrollTop = 0;
  };
  all.forEach((e, i) => (e.onclick = () => wide() && !S.big && zoom(i)));
  S.show = show;
  show();
  // ---- actions ----
  $("prt").onclick = () => print();
  $("upl").onclick = () => $("file").click();
  $("file").onchange = (e) => e.target.files[0] && portrait(e.target.files[0]);
  document.querySelectorAll("[data-pic]").forEach((b) => (b.onclick = () => ((S.img = null), (S.blank = b.dataset.pic == "blank"), sheet())));
  document.querySelectorAll("[data-gap]").forEach((b) => (b.onclick = () => { const g = G[b.dataset.gap]; if (g[2]) S.ch = g[2]; to(g[1]); }));
  $("edit").onclick = () => to("Story");
  $("tav").onclick = () => confirm("Go back to the tavern? This hero isn't saved, so print it first if you want to keep it.") && location.reload();
  if (S.rand) $("again").onclick = randomHero;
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
// fonts change line breaks, and window size changes the preview scale
if (document.fonts)
  Promise.all(['400 14px "EB Garamond"', '700 14px "EB Garamond"', 'italic 400 14px "EB Garamond"', '700 14px Cinzel', '600 14px Cinzel'].map((f) => document.fonts.load(f))).then(() => typeof S != "undefined" && S.t == ST.length && $("pages") && sheet(), () => {});
addEventListener("resize", () => S.t == ST.length && S.show && $("pages") && S.show());
