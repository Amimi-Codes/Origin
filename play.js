// play.js: what you do with a finished character at the table. Rolling dice,
// short and long rests, and turning into a beast
const DMG = "acid|bludgeoning|cold|fire|force|lightning|electricity|sonic|nonlethal|necrotic|piercing|poison|psychic|radiant|slashing|thunder",
  ROLL = new RegExp(`([+−-]\\d+) to hit|\\b\\d*d\\d+(?: ?[+−-] ?\\d+)?(?: (?:${DMG})\\b)?(?: plus \\d*d\\d+ (?:${DMG})\\b)?`, "gi"),
  num = (t) => +t.replace("−", "-").replace(/ /g, "");
// Turns "2d6 + 3 piercing" inside a text into a button. A roll to hit in front of
// it is only shown: rolling the damage rolls both. save: "DC 14 CON", if there is one
const rolls = (t, what, save = (/^DC \d+ [A-Z]{3,4}/.exec(t) || [""])[0]) => {
  let at = "";
  return t.replace(ROLL, (m, hit, i) => {
    if (hit) {
      const next = [...t.slice(i + m.length).matchAll(ROLL)][0];
      if (!next || next[1]) return `<button class="rl" data-roll="${esc(what)} attack" data-mod="${num(hit)}">${m}</button>`;
      at = ` data-hit="${num(hit)}"`;
      return `<b class="hit">${m}</b>`;
    }
    const b = `<button class="rl" data-dice="${m}" data-for="${esc(what)}"${at || (save ? ` data-save="${save}"` : "")}>${m}</button>`;
    at = "";
    return b;
  });
};
// What a successful save still takes, for things that aren't stopped by one
const halved = (n) => {
  const t = BRIEF_TXT[n] || "";
  if (old3()) return info(n)?.[14] ? "half damage" : "";
  if (ED == 2014 && /half as much/i.test(STXT[n])) return "half damage";
  if (/Save: half the first/.test(t)) return "half the first damage";
  if (["Breath Weapon", "Arms of Hadar"].includes(n) || /Save: half|half on a success/.test(t)) return "half damage";
  return any(evoker) && info(n)?.[1] === 0 ? "half damage" : ""; // Potent Cantrip
};
let trayT, table;
// The 3D dice (github.com/sarahRosannaBusch/dice, MIT) load once a character is ready to play
const loadDice = () =>
  (loadDice.p ||= Promise.all(
    ["three.min", "cannon.min", "teal", "dice", "mimic"].map(
      (f) =>
        new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src = `assets/dice/${f}.js?v=20`;
          s.async = false; // in this order
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        }),
    ),
  ));
// Throws real dice across the screen and reads the faces they land on.
// Picks plain random numbers for anyone who asked for less motion, or without 3D
// gold: the first die is the one that hits, in its own colours
async function throwReal(set, gold) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (calm) throw 0;
    await loadDice();
    // the first throw waits for the sound, but never long
    await Promise.race([DICE.sound_on(), new Promise((ok) => setTimeout(ok, 1500))]);
    table ||= new DICE.dice_box($("felt"));
    table.gold = gold;
    table.setDice(set.map((d) => "1d" + d).join("+"));
    const got = await new Promise((ok) => table.start_throw(null, (r) => ok(r.result)));
    // a natural 1 bites
    if (set[0] == 20 && got[0] == 1) await mimic(table, table.dices[0], gold).catch(() => {});
    return got;
  } catch (e) {
    return set.map((d) => rnd(d) + 1);
  }
}
function clearDice() {
  if (throwDice.busy) return;
  $("tray").classList.remove("on");
  $("felt").classList.remove("on");
}
// Rolls something like "2d6 + 3 piercing plus 1d6 poison", shows it and gives back the total
// hit: an attack bonus, rolled along with the damage. save: "DC 14 CON", shown beside it. fx: the weapon's mastery
async function throwDice(what, text, note = () => "", { hit = null, save = "", fx = "" } = {}) {
  if (throwDice.busy) return null;
  throwDice.busy = true;
  clearTimeout(trayT);
  const tray = $("tray");
  tray.classList.remove("on");
  $("felt").classList.add("on");
  const parts = text.split(" plus ").map((t) => {
      const [, n, d, m, type] = /(\d*)d(\d+)(?: ?([+−-] ?\d+))?(?: (\w+))?/.exec(t);
      return { d: +d, n: +n || 1, m: num(m || "0"), type: type || "" };
    }),
    dice = parts.flatMap((p) => Array(p.n).fill(p.d)),
    got = await throwReal([...(hit == null ? [] : [20]), ...dice], hit != null || / attack$/.test(what)),
    d20 = hit == null ? 0 : got.shift(),
    // a critical hit throws the damage dice a second time
    more = d20 == 20 && !old3() ? await throwReal(dice) : [];
  for (const p of parts) {
    p.got = [...got.splice(0, p.n), ...more.splice(0, p.n)];
    p.n = p.got.length;
  }
  const sum = (p) => p.got.reduce((a, x) => a + x, p.m),
    total = Math.max(0, parts.reduce((a, p) => a + sum(p), 0)),
    says = note(parts[0].got[0]),
    kinds = parts.map((p) => (parts.length > 1 ? sum(p) + " " : "") + p.type).join(" + "),
    [, dc, ab] = /DC (\d+) (\w+)/.exec(save) || [],
    box = (t, big, unit, how, extra = "", bad = false) => `<div${bad ? ' class="nat1"' : ""}>${t ? `<u>${t}</u>` : ""}<p><strong>${big}</strong> ${unit}</p><p class="how">${how}</p>${extra ? `<em>${extra}</em>` : ""}</div>`;
  tray.innerHTML = `<b>${esc(what)}</b><div class="rr">${hit == null ? "" : box("To hit", d20 + hit, "", `d20: ${d20} <i>${sg(hit)}</i>`, { 20: old3() ? "Natural 20: a hit!" : "Critical hit!", 1: "Natural 1: a miss" }[d20], d20 == 1)}${dc ? box("Target saves", dc, ab, "to beat", halved(what) && `If it saves: ${halved(what)}`) : ""}${box(hit != null || dc ? "Damage" : "", total, kinds, parts.map((p) => `${p.n > 1 ? p.n : ""}d${p.d}: ${p.got.join(" + ")}${p.m ? ` <i>${sg(p.m)}</i>` : ""}`).join("<br>"), d20 == (/On a miss/.test(fx) ? 20 : 1) ? "" : fx, hit == null && parts[0].d == 20 && parts[0].got[0] == 1)}</div>${says ? `<em${/^Natural 1\b/.test(says) ? ' class="nat1"' : ""}>${says}</em>` : ""}`;
  tray.classList.add("on");
  trayT = setTimeout(clearDice, 12000);
  throwDice.busy = false;
  return total;
}
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-roll], [data-dice]");
  if (!r) return;
  const { roll, mod, dice, hit, save, fx, for: what } = r.dataset;
  if (dice) return throwDice(what, dice, undefined, { hit: hit == null ? null : +hit, save, fx });
  const atk = / attack$/.test(roll);
  throwDice(roll, `1d20${+mod ? sg(+mod) : ""}`, (n) => (n == 20 ? `Natural 20!${atk ? (old3() ? " It hits." : " Critical hit.") : ""}` : n == 1 ? `Natural 1${atk ? ": a miss" : ""}` : ""));
});
// While dice are out they cover the page: a click or key only puts them away
document.getElementById("felt").onclick = document.getElementById("tray").onclick = clearDice;
document.addEventListener(
  "keydown",
  (e) => {
    if (!$("felt").classList.contains("on") || !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault();
    clearDice();
  },
  true,
);
// What a short rest brings back. A long rest brings back everything
const REST1 = ["Wild Shape", "Channel Divinity", "Second Wind", "Rage", "Psionic Power"];
let restAll = () => [
    ...(ED == 2014 ? REST14 : []),
    "Action Surge", "Monk's Focus", "Adrenaline Rush", "Combat Superiority", "War Priest", "Clairvoyant Combatant", "Illusory Self",
    ...(S.lv >= 5 ? ["Bardic Inspiration"] : []),
    ...(S.lv >= 6 ? ["Warding Flare"] : []),
    ...(cls() == "Warlock" ? [1, 2, 3, 4, 5, 6].map((n) => `Level ${n} slot`) : []),
  ];
const shut = () => $("m2").classList.remove("on"),
  pop = (t, html) => {
    $("m2t").textContent = t;
    $("m2b").innerHTML = html;
    $("m2").classList.add("on");
  },
  spend = (k, n = 1) => (S.tk[k] = (S.tk[k] || 0) + n),
  refund = (k, n = 1) => (S.tk[k] = Math.max(0, (S.tk[k] || 0) - n)),
  usedUp = (k) => S.tk[k] || 0,
  // back to your own body: the form's temporary hit points go with it
  normal = () => {
    if (S.ws) S.tp = 0;
    S.ws = null;
    S.rage = false;
  },
  // p: "Pact" for a Warlock's slots, when another class has slots too
  slotKey = (L, p = "Level") => `${p} ${L} slot`,
  slotName = (L, p) => `${NTH[L]} level ${p ? p.replace("Pact", "pact") + " " : ""}slot`,
  // [level, how many are left, p] for every slot this character has
  slotsLeft = () => slotList().map(([L, n, p]) => [L, n - Math.min(n, usedUp(slotKey(L, p))), p]);
// ---- casting ----
// Adds what a bigger slot gives to the dice in a text. up is the spell's
// "bigger slot" line, k how many levels bigger
function bump(t, up, k) {
  if (k < 1 || !/per level above/.test(up)) return t;
  const [body, ...rest] = t.split(/(?=<b>Using a Higher)/),
    all = /\b(both|all)\b/i.test(up),
    more = {},
    next = {};
  for (const [, n, s] of up.matchAll(/(\d+)d(\d+)/g)) {
    const have = [...new Set([...body.matchAll(/\d+d\d+/g)].map((m) => m[0]).filter((d) => d.split("d")[1] == s))];
    for (const d of all ? have : [have[(next[s] = (next[s] ?? -1) + 1)]]) more[d] = n * k;
  }
  const flat = +(/(?:d\d+ \+ |^\+)(\d+)(?: temporary HP)? per level/.exec(up) || [0, 0])[1] * k;
  let done = !flat;
  return [
    body
      .replace(/(\d+)d(\d+)/g, (d, n, s) => (more[d] ? `${+n + more[d]}d${s}` : d))
      .replace(/(d\d+ ?\+ ?)(\d+)/g, (m, d, n) => (done ? m : ((done = true), d + (+n + flat)))),
    ...rest,
  ].join("");
}
// The full spell, with a choice of slot. Casting ticks the slot off
function castPop(x, a0, how, redo) {
  const [n, , from, free] = x,
    z = info(n),
    tn = tune(x, a0),
    up = (/<b>Using a Higher-Level Spell Slot\.<\/b> (.*)/.exec(tune(x, a0, true).text) || ["", ""])[1],
    arcanum = as(x[4] || 0, cls) == "Warlock" && z[1] == 6,
    // [level, label, left, what it uses up]
    ways = () => [
      ...(/^free/.test(free) ? [[z[1], old3() ? (/day/.test(free) ? "Once a day" : "Prepared") : "Free use", +(/free (\d)/.exec(free) || [0, 1])[1] - usedUp("Free " + n), "Free " + n]] : []),
      // Clerics and Druids can turn a prepared spell into one of these
      ...(/swap/.test(free) ? swaps35(z[1], x[4]) : []),
      ...(free == "at will" ? [[z[1], "At will", 1]] : []),
      ...(arcanum ? [[6, "Mystic Arcanum", 1 - usedUp("Mystic Arcanum"), "Mystic Arcanum"]] : slotsLeft().filter(([L, , p]) => L >= z[1] && opens35(x[4], p)).map(([L, left, p]) => [L, slotName(L, p), left, slotKey(L, p)])),
      ...(z[13] ? [[z[1], "Ritual, 10 minutes longer", 1]] : []),
    ];
  let sel = Math.max(0, ways().findIndex((w) => (S.cast?.[n] ? w[1] == S.cast[n] : w[2] > 0)));
  const toHit = (/[+−-]\d+ to hit/.exec(how) || [])[0],
    save = (/^DC \d+ [A-Z]{3,4}/.exec(how) || [""])[0],
    draw = () => {
    const w = ways(),
      now = w[sel],
      k = now ? now[0] - z[1] : 0,
      text = bump(up ? tn.text.split("<b>Using a Higher")[0] : tn.text, up, k);
    pop(
      n,
      `<p class="note">${z[1] || old3() ? "Level " + z[1] : "Cantrip"} · ${z[8]} · ${tn.range} · ${z[7] ? "concentration, " : ""}${z[10]}</p>${old3() ? `<p>${rolls(how, n)}</p>` : ""}${
        z[1] || old3()
          ? `<div class="cst"><span class="k">Cast with</span><div class="chips">${w.map(([, t, left, key], i) => `<button class="chip ${i == sel ? "on" : ""}" data-w="${i}" aria-pressed="${i == sel}" ${left > 0 || i == sel ? "" : "disabled"}>${t}${key ? ` <i>${Math.max(0, left)} left</i>` : ""}</button>`).join("") || "You don't have a slot big enough for this spell."}</div>${up && w.length ? `<p><b>Bigger slot:</b> ${up}</p>` : ""}<div class="row"><button class="cta" id="cgo" ${now && now[2] > 0 ? "" : "disabled"}>${now && now[2] <= 0 ? "None left" : "Cast"}</button></div></div>`
          : ""
      }<div class="full">${(toHit ? text.replace(/(spell attack|ranged attack roll)\b/, `$1 (${toHit})`) : text).trim().split("\n").map((p) => `<p>${old3() ? p : rolls(p.replace(" | ", ": "), n, save)}</p>`).join("")}</div>`,
    );
    document.querySelectorAll("[data-w]").forEach((e) => (e.onclick = () => ((sel = +e.dataset.w), draw())));
    if ($("cgo"))
      $("cgo").onclick = () => {
        const [, t, left, key] = now;
        if (key) spend(key);
        (S.cast ||= {})[n] = t;
        redo();
        shut();
        const used = `${t} used${key ? `, ${left - 1} left` : ""}`.replace("Free use used", "Free use"),
          line = bump(how, up, k),
          hit = /([+−-]\d+) to hit/.exec(line),
          // two kinds of damage at once are rolled together
          both = /(\d+d\d+) (\w+) damage and (\d+d\d+) (\w+) damage/.exec(text),
          dice = both ? `${both[1]} ${both[2].toLowerCase()} plus ${both[3]} ${both[4].toLowerCase()}` : [...line.replace(/[+−-]\d+ to hit/, "").matchAll(ROLL)].map((m) => m[0])[0];
        if (dice) throwDice(n, dice, () => (n == "Scorching Ray" ? `Ray 1 of ${3 + k}: click its damage on the summary for the others.<br>` : "") + used, { hit: hit ? num(hit[1]) : null, save });
        else tell(`${n} cast. ${used}.`);
      };
  };
  draw();
}
// ---- features that spend or trade something ----
// Simple costs, read from the feature's own text: [what, how many]
function cost(h, n, t) {
  const m = /^(\d) points?\./.exec(t);
  if (m) return ["Font of Magic", +m[1]];
  if (h == "Maneuvers") return ["Combat Superiority", 1];
  if (/^a\d/.test(h) || h == "Maneuvers (feat)") return ["Martial Adept", 1];
  if (n == "Tactical Mind") return ["Second Wind", 1];
  if (n == "Cutting Words") return ["Bardic Inspiration", 1];
  if (n != "Channel Divinity" && /^Channel Divinity/.test(t)) return ["Channel Divinity", 1];
  if (/spend Wild Shape/i.test(t)) return ["Wild Shape", 1];
  if (/spend (a |2 )?focus/i.test(t)) return ["Monk's Focus", /spend 2/i.test(t) ? 2 : 1];
  const ki = /spend (\d) ki/i.exec(t);
  if (ki) return ["Ki", +ki[1]];
  if (/spend a sorcery point/i.test(t)) return ["Font of Magic", 1];
}
const UNIT = { Ki: "ki point", "Martial Adept": "superiority die", "Font of Magic": "sorcery point", "Monk's Focus": "focus point", "Wild Shape": "Wild Shape use", "Combat Superiority": "superiority die", "Bardic Inspiration": "Bardic Inspiration", "Channel Divinity": "Channel Divinity use", "Second Wind": "Second Wind use" },
  units = (k, n) => `${n} ${n == 1 ? UNIT[plain(k)] : UNIT[plain(k)].replace(/die$/, "dice").replace(/(use|point)$/, "$1s")}`,
  TRADES = ["Wild Companion", "Wild Resurgence", "Font of Magic", "Font of Inspiration", "Magical Cunning", "Arcane Recovery", "Natural Recovery", "Sorcerous Restoration", "Sorcery Incarnate", "Bastion of Law", "Uncanny Metabolism", "Second Wind", "Rage", "Warrior of the Gods", "Healing Light"],
  actBtn = (h, n, t, U) => {
    const left = (U[n] || 0) - usedUp(n),
      go = (word, off) => `<button class="nav act" data-act="${esc(n)}" ${off ? "disabled" : ""}>${word}</button>`;
    if (n == "Wild Shape") return S.ws ? go("Return to normal form") : go("Wild Shape", left < 1);
    if (n == "Rage") return S.rage ? go("End rage") : go("Rage", left < 1);
    const c = cost(h, n, t);
    if (c) return go("Use", (U[c[0]] || 0) - usedUp(c[0]) < c[1]);
    return TRADES.includes(n) ? go("Use", U[n] && left < 1 && n != "Font of Magic") : "";
  };
// What each trade offers: [heading, why not (if you can't), [[label, what it does]]]
function trades(h, n, t, U, max) {
  const L = S.lv,
    own = slotList().filter((x) => !x[2]),
    left = (k) => (U[k] || 0) - usedUp(k),
    slots = (run, ok = () => true, tag = () => "") => slotsLeft().map(([l, c, p]) => [`${slotName(l, p)}${tag(l)}`, `${c} left`, c > 0 && ok(l), () => (spend(slotKey(l, p)), run(l))]),
    some = (k, c, run = () => {}) => [units(k, c), `${left(k)} left`, left(k) >= c, () => (spend(k, c), run())],
    heal = async (dice) => {
      const got = await throwDice(n, dice);
      if (got != null) S.hp = Math.min(max, (S.hp ?? max) + got);
    };
  // pools of dice: pick how many to roll
  if (n == "Warrior of the Gods" || n == "Healing Light") {
    const most = Math.min(left(n), n == "Healing Light" ? Math.max(1, md("CHA")) : 99),
      d = n == "Healing Light" ? 6 : 12;
    return [["Dice to roll", "", Array.from({ length: most }, (_, i) => [`${i + 1}d${d}`, "", true, () => (spend(n, i + 1), d == 12 ? heal(`${i + 1}d12`) : throwDice(n, `${i + 1}d6`))])]];
  }
  const c = cost(h, n, t);
  if (c) return [["Spend", "", [some(...c)]]];
  if (n == "Wild Companion") return [["Cast Find Familiar with", "", [some("Wild Shape", 1), ...slots(() => {})]]];
  if (n == "Wild Resurgence")
    return [
      ["Get a Wild Shape use back for", left("Wild Shape") > 0 ? "Only when you have no Wild Shape uses left." : "", slots(() => refund("Wild Shape"))],
      ["Get a 1st level slot back for", usedUp(n) ? "You've done this since your last long rest." : !usedUp(slotKey(1)) ? "You haven't used any 1st level slots." : "", [some("Wild Shape", 1, () => (refund(slotKey(1)), (S.tk[n] = 1)))]],
    ];
  if (n == "Font of Magic")
    return [
      ["Get sorcery points for", usedUp(n) ? "" : "You already have all your sorcery points.", slots((l) => refund(n, l), () => true, (l) => ` → ${l} point${l > 1 ? "s" : ""}`)],
      ["Get a spell slot back for", "", [[1, 2, 2], [2, 3, 3], [3, 5, 5], [4, 6, 7], [5, 7, 9]].filter(([l, , at]) => L >= at && own.some((x) => x[0] == l)).map(([l, p]) => [`${p} points → ${slotName(l)}`, usedUp(slotKey(l)) ? `${left(n)} points left` : "none used", usedUp(slotKey(l)) > 0 && left(n) >= p, () => (spend(n, p), refund(slotKey(l)))])],
    ];
  if (n == "Font of Inspiration") return [["Get one Bardic Inspiration back for", usedUp("Bardic Inspiration") ? "" : "You haven't used any Bardic Inspiration.", slots(() => refund("Bardic Inspiration"))]];
  if (n == "Sorcery Incarnate") return [["Start Innate Sorcery for", left("Innate Sorcery") > 0 ? "You still have Innate Sorcery uses, so use one of those first." : "", [some("Font of Magic", 2)]]];
  if (n == "Bastion of Law") return [["Make a ward of", "", [1, 2, 3, 4, 5].map((p) => [`${p}d8`, units("Font of Magic", p), left("Font of Magic") >= p, () => spend("Font of Magic", p)])]];
  if (n == "Magical Cunning") {
    const [l, all, p] = slotList().at(-1),
      back = Math.min(usedUp(slotKey(l, p)), Math.ceil(all / 2));
    return [["Get back", back ? "" : "You haven't used any Pact Magic slots.", [[`${back} pact slot${back == 1 ? "" : "s"}`, "once per long rest", back > 0, () => (refund(slotKey(l, p), back), spend(n))]]]];
  }
  if (n == "Sorcerous Restoration") {
    const back = Math.min(usedUp("Font of Magic"), Math.floor(L / 2));
    return [["After a short rest, get back", back ? "" : "You haven't used any sorcery points.", [[units("Font of Magic", back), "once per long rest", back > 0, () => (refund("Font of Magic", back), spend(n))]]]];
  }
  if (n == "Uncanny Metabolism") {
    const d = upTo({ 1: 6, 5: 8, 11: 10 });
    return [["When you roll initiative", "", [[`All focus points and 1d${d}+${L} HP`, "once per long rest", true, () => ((S.tk["Monk's Focus"] = 0), spend(n), heal(`1d${d}+${L}`))]]]];
  }
  if (n == "Second Wind") return [["Heal with", "", [[`1d10+${L} HP`, `${left(n)} left`, true, () => (spend(n), heal(`1d10+${L}`))]]]];
  if (n == "Rage") return [["You can't cast spells until it ends", "", [["Start a rage", `${left(n)} left`, true, () => (spend(n), (S.rage = true), old3() && rageHP(1))]]]];
  // Arcane and Natural Recovery: pick used slots, up to a total
  return [[`Get back slots worth up to ${Math.ceil(L / 2)} level${L > 2 ? "s" : ""} in total`, "", own.flatMap(([l, c]) => (l < 6 ? Array.from({ length: Math.min(c, usedUp(slotKey(l))) }, () => [slotName(l), "", true, () => refund(slotKey(l)), l]) : [])), Math.ceil(L / 2)]];
}
// Dice inside a feature's text. Rolling them uses the feature up, unless rolling is free
async function useDice(h, n, t, U, dice, redo) {
  const free = n == "Portent" || n == "Deflect Attacks" || n == "Deflect Missiles",
    c = !free && cost(h, n, t),
    key = c ? c[0] : !free && U[n] ? n : "",
    left = () => U[key] - usedUp(key);
  if (key && left() < (c ? c[1] : 1)) return tell(`${n}: none left until you rest.`);
  if (TRADES.includes(n)) return act(h, n, t, U, redo);
  if (key) spend(key, c ? c[1] : 1);
  redo();
  const got = await throwDice(n, dice, () => (key ? `${left()} ${key == n ? "" : UNIT[plain(key)].replace(/ use$/, "") + " "}left` : ""), { save: (/DC \d+ [A-Z]{3}(?= save for half)/.exec(t) || [""])[0] });
  if (n == "Tireless" && got != null) {
    S.tp = Math.max(S.tp || 0, got);
    redo();
  }
}
function act(h, n, t, U, redo) {
  const max = maxHP(),
    dice = [...t.matchAll(ROLL)].map((m) => m[0]).find((m) => /d\d/.test(m));
  if (dice && cost(h, n, t) && !/^Deflect/.test(n)) return useDice(h, n, t, U, dice, redo);
  if (n == "Wild Shape") return S.ws ? (normal(), redo()) : pickForm(redo);
  if (n == "Rage" && S.rage) return (S.rage = false), old3() && rageHP(-1), redo();
  const g = trades(h, n, t, U, max),
    flat = g.flatMap(([, no, o, total]) => o.map((x) => [...x.slice(0, 2), !no && x[2], x[3], x[4], total])),
    ready = flat.filter((x) => x[2]),
    many = flat.some((x) => x[5]);
  // nothing to choose: just use it
  if (flat.length == 1 && ready.length && !many) {
    const c = cost(h, n, t),
      did = flat[0][3]();
    redo();
    if (c) tell(`${n}: spent ${units(...c)}, ${(U[c[0]] || 0) - usedUp(c[0])} left.`);
    return Promise.resolve(did).then(redo);
  }
  let on = ready.length == 1 ? [flat.indexOf(ready[0])] : [];
  const sum = () => on.reduce((a, i) => a + flat[i][4], 0),
    draw = () => {
      let i = 0;
      pop(n, `<p>${t}</p>${g.map(([head, no, o]) => `<div class="cst"><span class="k">${head}</span>${no ? `<p class="note">${no}</p>` : ""}<div class="chips">${o.map(([label, tag]) => { const j = i++, x = flat[j], hit = on.includes(j); return `<button class="chip ${hit ? "on" : ""}" data-o="${j}" aria-pressed="${hit}" ${x[2] && (hit || !many || sum() + x[4] <= x[5]) ? "" : "disabled"}>${label}${tag ? ` <i>${tag}</i>` : ""}</button>`; }).join("") || (many ? "You haven't used any slots you can get back." : "")}</div></div>`).join("")}<div class="row"><button class="nav" id="ano">Cancel</button><button class="cta" id="ayes" ${on.length ? "" : "disabled"}>Confirm</button></div>`);
      document.querySelectorAll("[data-o]").forEach((e) => (e.onclick = () => { const j = +e.dataset.o; on = many ? (on.includes(j) ? on.filter((y) => y != j) : [...on, j]) : [j]; draw(); }));
      $("ano").onclick = shut;
      $("ayes").onclick = async () => {
        shut();
        const did = on.map((j) => flat[j][3]());
        if (many) spend(n);
        redo();
        await Promise.all(did);
        redo();
      };
    };
  draw();
}
// Pick a form to turn into
function pickForm(redo) {
  // 2014: the beast has hit points of its own. They go first, and the form ends with them
  const old = oldForm(),
    temp = S.lv * (moon() ? 3 : 1),
    ups = (f) => (old ? f[10] : temp);
  pop("Choose a form", `<p class="note">${old3() ? `You take on the beast's Strength, Dexterity, Constitution, natural armor and attacks, and keep your own hit points, mind, base attack and saves. You also regain ${S.lv} hit points.` : old ? "You take on the beast's body and hit points, and keep your own mind and skills. When its hit points run out you turn back, and any damage left over is yours." : `You take on the beast's body and keep your own hit points, mind and skills. You also gain ${ups()} temporary hit points.`}</p><div class="sg wl">${forms().map(beast).map((f) => `<button class="sc" data-ws="${f[0]}"><div class="sh"><b>${f[0]} ${moves(f)}</b><em>${power(f[1])}</em></div><p class="st1">${f[2]} · AC ${formAC(f)}${old ? ` · ${f[10]} HP` : ""} · ${f[7]}</p><p class="br">${brief(f)}</p></button>`).join("")}</div>`);
  document.querySelectorAll("[data-ws]").forEach(
    (e) =>
      (e.onclick = () => {
        S.ws = e.dataset.ws;
        spend("Wild Shape");
        if (old3()) S.hp = S.hp == null ? null : Math.min(maxHP(), S.hp + S.lv);
        else S.tp = old ? ups(beast(S.ws)) : Math.max(S.tp || 0, ups());
        if (S.open) S.open[S.ws + " form"] = true;
        shut();
        redo();
      }),
  );
}
// The rest buttons next to the character
function rests(max, con, redo) {
  loadDice().catch(() => {});
  $("rests").innerHTML = `<div class="rst"><button class="nav" id="srest">${px("Campfire")}Short rest</button><button class="nav" id="lrest">${px("⛺")}Long rest</button></div>`;
  $("lrest").onclick = () => {
    normal();
    S.tk = {};
    S.cast = {};
    S.hp = null;
    S.tp = 0;
    S.hd = {};
    redo();
    tell("Long rest done: hit points, hit dice, spell slots and features are all back.");
  };
  const short = () => {
    // [die, how many you have, how many are left]
    const dice = hitDice().map(([d, n]) => [d, n, n - Math.min(n, S.hd[d] || 0)]),
      now = Math.min(S.hp == null ? max : S.hp, max),
      back = Object.keys(S.tk).filter((k) => S.tk[k] && (REST1.includes(plain(k)) || restAll().includes(plain(k)))),
      extra = ["Arcane Recovery", "Natural Recovery", "Sorcerous Restoration"].filter((k) => abilities().some(([, r]) => r.some(([n]) => n == k)) && !S.tk[k]);
    pop("Short rest", `<p>Rest for an hour. Spend hit dice to heal: each one gives back ${dice.map(([d]) => `1d${d}${con ? sg(con) : ""}`).join(" or ")} hit points.</p><p class="hds"><b>${now}/${max}</b> hit points · ${dice.map(([d, n, left]) => `<b>${left}/${n}</b> ${dice.length > 1 ? `d${d} ` : ""}hit dice`).join(" · ")} left</p>${back.length ? `<p>You'll get back: ${back.map((k) => (REST1.includes(plain(k)) ? `one ${k}` : k.replace(/^(Level|Pact)/, (w) => w.toLowerCase()) + (/slot$/.test(k) ? "s" : ""))).join(", ")}.</p>` : ""}${extra.length ? `<p class="note">You can also use ${extra.join(" and ")} now.</p>` : ""}<div class="row">${dice.map(([d, , left]) => `<button class="nav" data-hd="${d}" ${left && now < max ? "" : "disabled"}>${DIE} Spend a ${dice.length > 1 ? `d${d}` : "hit die"}</button>`).join("")}<button class="cta" id="sdone">Finish short rest</button></div>`);
    const all = document.querySelectorAll("[data-hd]");
    all.forEach((b) => (b.onclick = async () => {
      const d = b.dataset.hd;
      all.forEach((x) => (x.disabled = true));
      $("sdone").disabled = $("x2").disabled = true;
      const heal = await throwDice("Hit die", `1d${d}${con ? sg(con) : ""}`);
      $("x2").disabled = false;
      if (heal == null) return short();
      S.hp = Math.min(max, now + Math.max(1, heal));
      S.hd[d] = (S.hd[d] || 0) + 1;
      redo();
      short();
    }));
    $("sdone").onclick = () => {
      S.rage = false;
      for (const k of back) S.tk[k] = REST1.includes(plain(k)) ? S.tk[k] - 1 : 0;
      shut();
      redo();
      tell("Short rest done.");
    };
  };
  $("srest").onclick = short;
}
