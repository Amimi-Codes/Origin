// play.js: what you do with a finished character at the table. Rolling dice,
// short and long rests, and turning into a beast
const DMG = "acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder",
  ROLL = new RegExp(`([+−-]\\d+) to hit|\\b\\d*d\\d+(?: ?[+−-] ?\\d+)?(?: (?:${DMG})\\b)?(?: plus \\d*d\\d+ (?:${DMG})\\b)?`, "gi"),
  num = (t) => +t.replace("−", "-").replace(/ /g, "");
// Turns "+5 to hit" and "2d6 + 3 piercing" inside a text into buttons
const rolls = (t, what) =>
  t.replace(ROLL, (m, hit) => (hit ? `<button class="rl" data-roll="${esc(what)} attack" data-mod="${num(hit)}">${m}</button>` : `<button class="rl" data-dice="${m}" data-for="${esc(what)}">${m}</button>`));
let trayT, table;
// The 3D dice (github.com/sarahRosannaBusch/dice, MIT) load once a character is ready to play
const loadDice = () =>
  (loadDice.p ||= Promise.all(
    ["three.min", "cannon.min", "teal", "dice"].map(
      (f) =>
        new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src = `assets/dice/${f}.js?v=6`;
          s.async = false; // in this order
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        }),
    ),
  ));
// Throws real dice across the screen and reads the faces they land on.
// Picks plain random numbers for anyone who asked for less motion, or without 3D
async function throwReal(set) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (calm) throw 0;
    await loadDice();
    // the first throw waits for the sound, but never long
    await Promise.race([DICE.sound_on(), new Promise((ok) => setTimeout(ok, 1500))]);
    $("felt").classList.add("on");
    table ||= new DICE.dice_box($("felt"));
    table.setDice(set.map((d) => "1d" + d).join("+"));
    return await new Promise((ok) => table.start_throw(null, (r) => ok(r.result)));
  } catch (e) {
    return set.map((d) => rnd(d) + 1);
  }
}
function clearDice() {
  if (table?.rolling) return;
  $("tray").classList.remove("on");
  $("felt").classList.remove("on");
}
// Rolls something like "2d6 + 3 piercing plus 1d6 poison", shows it and gives back the total
async function throwDice(what, text, note = () => "") {
  if (throwDice.busy) return null;
  throwDice.busy = true;
  clearTimeout(trayT);
  const tray = $("tray");
  tray.classList.remove("on");
  const parts = text.split(" plus ").map((t) => {
      const [, n, d, m, type] = /(\d*)d(\d+)(?: ?([+−-] ?\d+))?(?: (\w+))?/.exec(t);
      return { d: +d, n: +n || 1, m: num(m || "0"), type: type || "" };
    }),
    got = await throwReal(parts.flatMap((p) => Array(p.n).fill(p.d)));
  for (const p of parts) p.got = got.splice(0, p.n);
  const sum = (p) => p.got.reduce((a, x) => a + x, p.m),
    total = Math.max(0, parts.reduce((a, p) => a + sum(p), 0)),
    says = note(parts[0].got[0]),
    kinds = parts.map((p) => (parts.length > 1 ? sum(p) + " " : "") + p.type).join(" + ");
  tray.innerHTML = `<b>${esc(what)}</b><p><strong>${total}</strong> ${kinds}</p><p class="how">${parts.map((p) => `${p.n > 1 ? p.n : ""}d${p.d}: ${p.got.join(" + ")}${p.m ? ` <i>${sg(p.m)}</i>` : ""}`).join("<br>")}</p>${says ? `<em>${says}</em>` : ""}`;
  tray.classList.add("on");
  trayT = setTimeout(clearDice, 9000);
  throwDice.busy = false;
  return total;
}
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-roll], [data-dice]");
  if (!r) return e.target.closest("#hdr") || clearDice();
  const { roll, mod, dice, for: what } = r.dataset;
  if (dice) throwDice(what, dice);
  else throwDice(roll, `1d20${+mod ? sg(+mod) : ""}`, (n) => (n == 20 ? `Natural 20!${/ attack$/.test(roll) ? " Critical hit: roll the damage dice twice." : ""}` : n == 1 ? `Natural 1${/ attack$/.test(roll) ? ": a miss" : ""}` : ""));
});
// What a short rest brings back. A long rest brings back everything
const REST1 = ["Wild Shape", "Channel Divinity", "Second Wind", "Rage", "Psionic Power"],
  restAll = () => [
    "Action Surge", "Monk's Focus", "Adrenaline Rush", "Combat Superiority", "War Priest", "Clairvoyant Combatant", "Illusory Self",
    ...(S.lv >= 5 ? ["Bardic Inspiration"] : []),
    ...(S.lv >= 6 ? ["Warding Flare"] : []),
    ...(cls() == "Warlock" ? [1, 2, 3, 4, 5, 6].map((n) => `Level ${n} slot`) : []),
  ];
// The rest and Wild Shape buttons next to the character
function rests(b, max, hp, con, U, redo) {
  const box = $("rests"),
    left = formN() ? Math.max(0, U["Wild Shape"] - (S.tk["Wild Shape"] || 0)) : 0,
    ups = S.lv * (moon() ? 3 : 1),
    shut = () => $("m2").classList.remove("on"),
    pop = (t, html) => {
      $("m2t").textContent = t;
      $("m2b").innerHTML = html;
      $("m2").classList.add("on");
    };
  loadDice().catch(() => {});
  box.innerHTML = `<div class="rst"><button class="nav" id="srest">Short rest</button><button class="nav" id="lrest">Long rest</button>${formN() ? (b ? '<button class="nav wide" id="unws">Return to normal form</button>' : `<button class="nav wide" id="ws" ${left ? "" : "disabled"}>Wild Shape (${left} left)</button>`) : ""}</div>${b ? `<p class="note">You're in ${b[0]} form for up to ${Math.floor(S.lv / 2)} hour${S.lv < 4 ? "" : "s"}.</p>` : ""}`;
  $("lrest").onclick = () => {
    S.tk = {};
    S.hp = S.ws = null;
    S.tp = S.hd = 0;
    redo();
    tell("Long rest done: hit points, hit dice, spell slots and features are all back.");
  };
  const short = () => {
    const d = +CL[S.c][4].slice(1, 3),
      dice = S.lv - Math.min(S.lv, S.hd || 0),
      now = Math.min(S.hp == null ? max : S.hp, max),
      back = Object.keys(S.tk).filter((k) => S.tk[k] && (REST1.includes(k) || restAll().includes(k))),
      extra = ["Arcane Recovery", "Sorcerous Restoration"].filter((k) => abilities().some(([, r]) => r.some(([n]) => n == k)) && !S.tk[k]);
    pop("Short rest", `<p>Rest for an hour. Spend hit dice to heal: each one gives back 1d${d}${con ? sg(con) : ""} hit points.</p><p class="hds"><b>${now}/${max}</b> hit points · <b>${dice}/${S.lv}</b> hit dice left</p>${back.length ? `<p>You'll get back: ${back.map((k) => (REST1.includes(k) ? `one ${k}` : k.replace(/^Level/, "level") + (/slot$/.test(k) ? "s" : ""))).join(", ")}.</p>` : ""}${extra.length ? `<p class="note">You can also use ${extra.join(" and ")} now.</p>` : ""}<div class="row"><button class="nav" id="hdr" ${dice && now < max ? "" : "disabled"}>${DIE} Spend a hit die</button><button class="cta" id="sdone">Finish short rest</button></div>`);
    $("hdr").onclick = async () => {
      $("hdr").disabled = $("sdone").disabled = $("x2").disabled = true;
      const heal = await throwDice("Hit die", `1d${d}${con ? sg(con) : ""}`);
      $("x2").disabled = false;
      if (heal == null) return short();
      S.hp = Math.min(max, now + Math.max(1, heal));
      S.hd = (S.hd || 0) + 1;
      redo();
      short();
    };
    $("sdone").onclick = () => {
      for (const k of back) S.tk[k] = REST1.includes(k) ? S.tk[k] - 1 : 0;
      shut();
      redo();
      tell("Short rest done.");
    };
  };
  $("srest").onclick = short;
  if ($("unws")) $("unws").onclick = () => ((S.ws = null), redo());
  if ($("ws"))
    $("ws").onclick = () => {
      pop("Choose a form", `<p class="note">You take on the beast's body and keep your own hit points, mind and skills. You also gain ${ups} temporary hit points.</p><div class="sg wl">${forms().map(beast).map((f) => `<button class="sc" data-ws="${f[0]}"><div class="sh"><b>${f[0]} ${moves(f)}</b><em>CR ${crText(f[1])}</em></div><p class="st1">${f[2]} · AC ${formAC(f)} · ${f[7]}</p><p class="br">${brief(f)}</p></button>`).join("")}</div>`);
      document.querySelectorAll("[data-ws]").forEach(
        (e) =>
          (e.onclick = () => {
            S.ws = e.dataset.ws;
            S.tk["Wild Shape"] = (S.tk["Wild Shape"] || 0) + 1;
            S.tp = Math.max(S.tp || 0, ups);
            if (S.open) S.open[S.ws + " form"] = true;
            shut();
            redo();
          }),
      );
    };
}
