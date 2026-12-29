// gear.js: starting equipment. Take the class kit as it is, or trade it in and
// pick your own weapons, armor and supplies at the prices in the 2024 rules.
// Armor: [price, AC, most DEX that counts, kind, strength needed, noisy]
const ARMOR = {
  "Padded Armor": [5, 11, 99, "light", 0, 1], "Leather Armor": [10, 11, 99, "light"], "Studded Leather": [45, 12, 99, "light"],
  "Hide Armor": [10, 12, 2, "medium"], "Chain Shirt": [50, 13, 2, "medium"], "Scale Mail": [50, 14, 2, "medium", 0, 1], Breastplate: [400, 14, 2, "medium"], "Half Plate": [750, 15, 2, "medium", 0, 1],
  "Ring Mail": [30, 14, 0, "heavy", 0, 1], "Chain Mail": [75, 16, 0, "heavy", 13, 1], "Splint Armor": [200, 17, 0, "heavy", 15, 1], "Plate Armor": [1500, 18, 0, "heavy", 15, 1],
};
const WCOST = {
  Club: 0.1, Dagger: 2, Greatclub: 0.2, Handaxe: 5, Javelin: 0.5, "Light Hammer": 2, Mace: 5, Quarterstaff: 0.2, Sickle: 1, Spear: 1, Dart: 0.05, "Light Crossbow": 25, Shortbow: 25, Sling: 0.1,
  Battleaxe: 10, Flail: 10, Glaive: 20, Greataxe: 30, Greatsword: 50, Halberd: 20, Lance: 10, Longsword: 15, Maul: 10, Morningstar: 15, Pike: 5, Rapier: 25, Scimitar: 25, Shortsword: 10, Trident: 5, Warhammer: 15, "War Pick": 5, Whip: 2, "Hand Crossbow": 75, "Heavy Crossbow": 50, Longbow: 50,
};
const GOODS = {
  "Explorer's Pack": [10, "🎒", "Bedroll, rations, rope, torches and a waterskin."], "Dungeoneer's Pack": [12, "🎒", "Caltrops, crowbar, rope, torches, tinderbox and rations."], "Burglar's Pack": [16, "🎒", "Ball bearings, bell, candles, crowbar, lantern and rope."],
  "Priest's Pack": [33, "🎒", "Blanket, holy water, lamp, rations and a robe."], "Scholar's Pack": [40, "🎒", "Book, ink, pen, lamp, parchment and a tinderbox."], "Entertainer's Pack": [40, "🎒", "Costumes, mirror, bell, lantern, rations and a bedroll."],
  "Holy Symbol": [5, "☀", "Focus for Cleric and Paladin spells."], "Druidic Focus": [1, "🌿", "Focus for Druid and Ranger spells."], "Quarterstaff (druidic focus)": [5, "Quarterstaff", "A weapon that's also a Druid's focus."],
  "Arcane Focus (crystal)": [10, "🔁", "Focus for Sorcerer, Warlock and Wizard spells."], "Arcane Focus (orb)": [20, "🔮", "Focus for Sorcerer, Warlock and Wizard spells."], "Quarterstaff (arcane focus)": [5, "Quarterstaff", "A weapon that's also an arcane focus."],
  Spellbook: [50, "📖", "Holds a Wizard's spells."], "Musical Instrument": [20, "🪕", "The one you play."], "Thieves' Tools": [25, "🗝", "For locks and traps."], "Herbalism Kit": [5, "🌿", "For identifying plants and brewing remedies."], "Healer's Kit": [5, "💚", "Ten uses. Stabilizes someone at 0 HP."], "Artisan's Tools or instrument": [20, "🔨", "The one you're trained with."],
  "20 Arrows": [1, "🏹", "For a shortbow or longbow."], "20 Bolts": [1, "🏹", "For a crossbow."], "20 Bullets": [0.05, "Sling", "For a sling."], Quiver: [1, "🏹", "Holds 20 arrows."],
  "Potion of Healing": [50, "🔋", "Bonus action: heal 2d4 + 2."], "Holy Water": [25, "🔋", "Burns fiends and undead."], Rope: [1, "🧗", "50 feet."], Robe: [1, "No armor", "Looks the part."], "Book (occult lore)": [25, "📚", "Secrets of the other side."],
};
// Shields: [price, AC, ...what 3.x adds: check penalty, spell failure, most DEX that counts]
const SHIELD = { Shield: [10, 2] },
  shieldIn = (l) => SHIELD[Object.keys(l).find((n) => SHIELD[n])] || [0, 0];
const priceOf = (n) => (SHIELD[n] ? SHIELD[n][0] : ARMOR[n] ? ARMOR[n][0] : GOODS[n] ? GOODS[n][0] : WCOST[n]),
  coins = (v) => Math.round(v * 100) / 100,
  worth = (l) => Object.entries(l).reduce((t, [n, c]) => t + priceOf(n) * c, 0);
// "2 Daggers, Robe" -> { Dagger: 2, Robe: 1 }
const unpack = (text) =>
  Object.fromEntries(
    text.split(", ").map((t) => {
      if (GOODS[t]) return [t, 1];
      const [, n, name] = /^(\d+ )?(.*)$/.exec(t);
      return [priceOf(name) == null ? name.replace(/s$/, "") : name, +(n || 1)];
    }),
  );
// S.own[class] is the hand-picked list; the class kit's worth is what it may cost
let mine = () => S.own[S.c],
  eqOpts = () => {
    const k = EQ[cls()].k,
      base = unpack(k[0][1]),
      purse = worth(base) + k[0][4],
      l = mine() || {},
      sh = shieldIn(l),
      suit = ARMOR[Object.keys(l).find((n) => ARMOR[n])] || [0, 10, 99],
      list = Object.keys(l);
    return [...k, ["Your own gear", list.map((n) => (l[n] > 1 ? `${l[n]} ${n}s` : n)).join(", "), [suit[1], Math.min(suit[2], sh[4] ?? 99), sh[1]], [...new Set(list.map((n) => n.replace(/ \(.*/, "")).filter((n) => WPN[n]))], coins(purse - worth(l)), purse]];
  },
  myKit = () => {
    const all = eqOpts();
    return mine() ? all.at(-1) : all[Math.min(S.eq, all.length - 2)];
  };
const gold = () => coins(myKit()[4] + (S.bq ? 50 : BGEAR[BG[S.b][0]][2]));
// Swap "a gaming set" and friends for the exact one that was picked
const gearList = () => {
  const t = O("tool")[0],
    bgk = S.bq ? "" : BGEAR[BG[S.b][0]][0].replace(/Artisan's Tools|Musical Instrument|Gaming Set/, (m) => t || m),
    kit = myKit()[1].replace(/Artisan's Tools or instrument/, O("mtool")[0] || "$&").replace(/Musical Instrument(?!s)/, O("inst")[0] || "$&");
  return [kit, bgk].filter(Boolean).join(", ");
};
// Weapons this class (or a feature) trains you with
let wields = (n) => {
  if (ED == 2014) return wields14(n);
  const t = WPN[n][4],
    c = cls();
  return t[0] == "s" || ["Barbarian", "Fighter", "Paladin", "Ranger"].includes(c) || O("order")[0] == "Protector" || O("porder")[0] == "Warden" || sub() == "College of Valor" || (c == "Monk" && t.includes("l")) || (c == "Rogue" && (t.includes("l") || WPN[n][2] == "F"));
};
const atk = (w) =>
  `<li><b>${w.n}</b> · ${w.hits || sg(w.hit)} to hit · ${w.dmg} ${w.type}${w.rng ? " · " + w.rng : ""}${w.mas ? ` · <i>${w.mas}</i>` : ""}</li>`;
const gearSide = () => `${hero()}<div class="p"><div class="boxes two">${box(acOf(myKit()), "Armor class", "#f3c26b")}${box(gold() + " GP", "Gold", "#e0793a")}</div></div>`;
function gearRows() {
  const l = mine(),
    b = BG[S.b][0],
    has = (f) => Object.entries(l).filter(([n]) => f(n)).map(([n, c]) => (c > 1 ? `${n} ×${c}` : n)).join(", "),
    weapon = (n) => !!WPN[n];
  return [
    { id: "gear", t: "Equipment", v: old3() ? myKit()[0] : `${myKit()[0]} · ${S.bq ? "Gold" : b + " kit"}`, left: gold() < 0 ? [`gear you can afford (${-gold()} GP over)`] : [], draw: eqp },
    l && { id: "weapons", t: "Weapons", v: has(weapon) || "None", left: [], draw: shopWeapons },
    l && { id: "armor", t: "Armor", v: has((n) => ARMOR[n] || SHIELD[n]) || "None", left: [], draw: shopArmor },
    l && { id: "goods", t: "Packs and supplies", v: has((n) => GOODS[n]) || "None", left: [], draw: shopGoods },
  ];
}
function eqp() {
  shelf.id = 0;
  const all = eqOpts(),
    kits = all.slice(0, -1),
    own = all.at(-1),
    b = BG[S.b][0],
    G = BGEAR[b],
    on = mine() ? -1 : Math.min(S.eq, kits.length - 1),
    using = (names, o) => attacks(old3() ? o : [0, 0, 0, names]).filter((w) => names.includes(w.n)),
    kit = (d, on, i, t, star, p, inf, w, o) => `<button class="sc qa ${on ? "on" : ""}" aria-pressed="${on}" data-e="${d}"><div class="sh"><b>${px(i)}${t}</b><em>${star ? "★ Recommended" : ""}</em></div><p>${p}</p>${inf}${w.length && !mine() ? `<ul class="tr">${using(w, o).map(atk).join("")}</ul>` : ""}</button>`;
  return {
    side: gearSide(),
    body: `<div class="tools"><p>Take your class kit as it is, or choose your own weapons, armor and supplies.</p><button class="nav" id="rce">★ Recommended</button></div><div class="k">From your class</div><div class="sg">${kits.map((o, i) => kit(i, i == on, CL[S.c][1], o[0], !i, o[1] + (o[4] ? ` · ${o[4]} GP` : ""), `<div class="inf">AC ${acOf(o)}</div>`, o[3], o)).join("")}${kit("own", !!mine(), "⚔", "Choose your own", 0, mine() ? `${own[1] || "Nothing yet"} · ${own[4]} GP left` : `Trade the kit in and spend its ${coins(own[5])} GP on what you like. You start with the kit's items, so you can swap just one.`, mine() ? `<div class="inf">AC ${acOf(own)}</div>` : "", [])}</div>
${old3() ? "" : `<div class="k gap">From your ${b} background</div><div class="sg">${kit("b0", !S.bq, BG[S.b][1], `${b} kit`, 1, `${G[0]} · ${G[2]} GP`, "", G[1])}${ED == 2014 ? "" : kit("b1", !!S.bq, "Gold", "Gold only", 0, "50 GP to spend", "", [])}</div>`}`,
    on() {
      each("[data-e]", ({ e }) => {
        if (e[0] == "b") S.bq = +e[1];
        else if (e != "own") (S.eq = +e), delete S.own[S.c];
        else S.own[S.c] ||= unpack(kits[Math.max(0, on)][1]);
      });
      each("#rce", () => ((S.eq = S.bq = 0), delete S.own[S.c]));
    },
  };
}
const aisle = (n) => (WPN[n] ? "weapons" : ARMOR[n] || SHIELD[n] ? "armor" : "goods");
// The weapon kinds in the dropdown: [what it says, letter in WPN's tags]
const KINDS = [["Light", "l"], ["Finesse", "F"], ["Two-handed", "2"], ["Thrown", "t"], ["Ranged", "r"]];
let kindOn = "";
// A page of things to buy. list: [name, icon, small print, tag, can't use it]
function shop(id, note, list, single) {
  const l = mine(),
    left = gold(),
    rec = Object.fromEntries(Object.entries(unpack(EQ[cls()].k[0][1])).filter(([n]) => aisle(n) == id)),
    clear = () => Object.keys(l).forEach((n) => aisle(n) == id && delete l[n]),
    card = ([n, i, p, tag, no]) => {
      const c = l[n] || 0,
        dear = !c && priceOf(n) > left;
      return `<div class="sc buy ${c ? "on" : no || dear ? "full" : ""}" data-buy="${esc(n)}" tabindex="0" role="button" aria-pressed="${!!c}">${px(i)}<div><div class="sh"><b>${n}</b><em>${rec[n] ? "★ " : ""}${priceOf(n)} GP</em></div><p>${p}</p>${tag ? `<div class="inf">${tag}</div>` : ""}</div>${c && !single(n) ? `<div class="sp"><button data-less="${esc(n)}" aria-label="One less ${esc(n)}">−</button><span>${c}</span><button data-more="${esc(n)}" aria-label="One more ${esc(n)}" ${priceOf(n) > left ? "disabled" : ""}>+</button></div>` : ""}</div>`;
    };
  return {
    side: gearSide(),
    body: `<div class="tools">${id == "weapons" ? `${find("weapons")}<select class="in" id="kind" aria-label="Kind of weapon"><option value="">All kinds</option>${KINDS.map(([t, k]) => `<option value="${k}" ${k == kindOn ? "selected" : ""}>${t}</option>`).join("")}</select>` : `<p>${note}</p>`}<div class="row"><span class="pill">${left} GP left</span><button class="nav" id="rcg">★ Recommended</button><button class="nav" id="clg">Clear</button></div></div><div class="sg shop" data-pages="${id}">${list.map(card).join("") || `<p class="note none">Nothing matches “${esc(S.q)}”.</p>`}</div>`,
    on() {
      const k = $("kind");
      if (k) k.onchange = () => ((kindOn = k.value), (S.pg.weapons = 0), rd(), $("kind").focus());
      each("#clg", clear);
      each("#rcg", () => {
        const old = { ...l };
        clear();
        Object.assign(l, rec);
        shelf.id = 0; // what you own moves to the front
        if (gold() >= 0) return (S.pg[id] = 0);
        Object.keys(l).forEach((n) => delete l[n]);
        const over = worth(rec);
        Object.assign(l, old);
        tell(`The recommended ${id == "goods" ? "supplies" : id} cost ${coins(over)} GP. Remove something else to make room.`);
      });
      each("[data-less]", ({ less: n }) => (l[n] > 1 ? l[n]-- : delete l[n]));
      each("[data-more]", ({ more: n }) => l[n]++);
      document.querySelectorAll("[data-buy]").forEach((e) => {
        const n = e.dataset.buy,
          no = (list.find((x) => x[0] == n) || [])[4];
        const go = () => {
          if (l[n]) delete l[n];
          else {
            if (no) return tell(no);
            // one suit of armor and one shield at a time: the old one goes back
            const kind = [ARMOR, SHIELD].find((k) => k[n]),
              worn = kind && Object.keys(l).find((a) => kind[a]);
            if (priceOf(n) > gold() + (worn ? priceOf(worn) : 0)) return tell(`${n} costs ${priceOf(n)} GP and you have ${gold()} GP left. Remove something to make room.`);
            if (worn) delete l[worn];
            l[n] = 1;
          }
          rd();
        };
        e.onclick = (ev) => ev.target.closest("[data-less], [data-more]") || go();
        e.onkeydown = (k) => {
          if (k.target == e && (k.key == "Enter" || k.key == " ")) k.preventDefault(), go();
        };
      });
    },
  };
}
// What you own comes first, but only as you open the page, so nothing jumps
// about while you click
const shelf = {};
const first = (id) => (n) => {
  if (shelf.id != id) Object.assign(shelf, { id, own: Object.keys(mine()) });
  return shelf.own.includes(n);
};
const TAGS = { l: "Light", t: "Thrown", 2: "Two-handed", h: "Heavy", v: "Versatile" };
function shopWeapons() {
  const top = first("weapons"),
    w = Object.fromEntries(attacks([0, 0, 0, Object.keys(WPN)]).map((x) => [x.n, x])),
    kind = (n) => `${{ s: "Simple", x: "Exotic" }[WPN[n][4][0]] || "Martial"} ${WPN[n][4].includes("r") ? "ranged" : "melee"}`,
    bits = (n) => [w[n].rng, ...[...WPN[n][4].slice(1)].map((t) => TAGS[t]), WPN[n][2] == "F" ? "Finesse" : ""].filter(Boolean).join(", ");
  return shop(
    "weapons",
    "",
    Object.keys(WPN)
      .filter((n) => (!kindOn || WPN[n][4].includes(kindOn) || WPN[n][2] == kindOn) && hits(n, WPN[n], kind(n), bits(n)))
      .sort((a, b) => top(b) - top(a) || wields(b) - wields(a) || w[b].hit - w[a].hit)
      .map((n) => [n, n, `<b>${sg(w[n].hit)}</b> to hit · <b>${w[n].dmg}</b> ${w[n].type}`, `${kind(n)}${bits(n) ? " · " + bits(n) : ""}${wields(n) ? "" : " · not trained"}`]),
    () => false,
  );
}
function shopArmor() {
  const tr = armorTraining(),
    l = mine();
  return shop(
    "armor",
    `Without armor your AC is ${acOf([0, "", [10, 99, l.Shield ? 2 : 0], []])}.`,
    [
      ["Shield", "Shield", "+2 AC, and it takes one hand.", tr.shield ? "" : "Not trained", tr.shield ? "" : `${cls()}s aren't trained with shields, so it wouldn't help.`],
      ...Object.entries(ARMOR).map(([n, [, ac, cap, kind, str, loud]]) => [n, n, `AC <b>${acOf([0, "", [ac, cap, l.Shield ? 2 : 0], []])}</b>`, [cap1(kind), str && `needs STR ${str}`, loud && "Disadvantage on Stealth", !tr[kind] && "not trained"].filter(Boolean).join(" · "), tr[kind] ? "" : `You aren't trained in ${kind} armor. Wearing it would stop you casting spells and make attacks worse.`]),
    ].sort((a, b) => !!a[4] - !!b[4]),
    () => true,
  );
}
const cap1 = (t) => t[0].toUpperCase() + t.slice(1);
function shopGoods() {
  const l = mine(),
    top = first("goods"),
    c = every(cls),
    odd = { "Quarterstaff (druidic focus)": ["Druid"], "Quarterstaff (arcane focus)": ["Sorcerer", "Warlock", "Wizard"], "Artisan's Tools or instrument": ["Monk"], Spellbook: ["Wizard"], "Musical Instrument": ["Bard"], "Arcane Focus (crystal)": ["Sorcerer", "Warlock", "Wizard"], "Arcane Focus (orb)": ["Sorcerer", "Warlock", "Wizard"], "Druidic Focus": ["Druid", "Ranger"], "Holy Symbol": ["Cleric", "Paladin"] };
  return shop("goods", "Adventurer's packs bundle the basics.", Object.keys(GOODS).filter((n) => l[n] || !odd[n] || odd[n].some((k) => c.includes(k))).sort((a, b) => top(b) - top(a) || !!odd[b] - !!odd[a]).map((n) => [n, GOODS[n][1], GOODS[n][2]]), () => false);
}
