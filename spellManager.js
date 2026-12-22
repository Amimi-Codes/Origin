// spellManager.js: spell selection page logic
function srcs() {
  const c = CL[S.c][0],
    a = [],
    m = /Magic Initiate \((\w+)\)/.exec(BG[S.b][4]);
  if (SC[c])
    a.push({ k: c, t: c + " spells", w: SC[c][0], c: SC[c][1], s: SC[c][2] });
  if (m)
    a.push({
      k: "MI",
      t: "Magic Initiate · " + m[1],
      w: { Cleric: "C", Druid: "D", Wizard: "W" }[m[1]],
      c: 2,
      s: 1,
    });
  if ((SP[S.s].L[S.l[S.s] || 0] || {}).n === "High Elf")
    a.push({ k: "HE", t: "High Elf cantrip", w: "W", c: 1, s: 0 });
  return a;
}
// Fill each spell source with the recommended picks, topped up from its list
// (or with random picks from it)
function recSpells(rand) {
  const got = [];
  for (const a of srcs()) {
    const lim = [a.c, a.s],
      pool = SPL.filter((x) => x[2].includes(a.w)),
      order = rand
        ? shuffle(pool)
        : [
            ...(REC[a.w] || []).map((n) => pool.find((x) => x[0] == n)),
            ...pool,
          ];
    S.sel[a.k] = [];
    for (const x of order)
      if (
        !got.includes(x[0]) &&
        S.sel[a.k].filter((n) => lv(n) == x[1]).length < lim[x[1]]
      )
        S.sel[a.k].push(x[0]), got.push(x[0]);
  }
}
const lv = (n) => SPL.find((x) => x[0] == n)[1];
function spl() {
  const A = srcs(),
    a = A[Math.min(S.sk, A.length - 1)],
    y = scrollY,
    lim = [a.c, a.s],
    sel = (S.sel[a.k] || []).filter((n) =>
      SPL.some((x) => x[0] == n && x[2].includes(a.w)),
    );
  S.sel[a.k] = sel;
  const rec = REC[a.w] || [],
    cnt = (l) => sel.filter((n) => lv(n) == l).length,
    ic = (i, t, c = "") => `<span class="ic ${c}" data-t="${t}">${i}</span>`;
  const list = SPL.filter(
    (x) =>
      x[2].includes(a.w) && lim[x[1]] > 0 && (S.sf == "all" || x[6] == S.sf),
  ).sort((x, y) => rec.includes(y[0]) - rec.includes(x[0]));
  const card = (x) => {
    const on = sel.includes(x[0]),
      r =
        x[3] == "Self"
          ? ["🧍", "Self"]
          : x[3] == "Touch"
            ? ["🤜", "Melee · Touch"]
            : ["🏹", "Ranged · " + x[3]];
    return `<div class="sc ${on ? "on" : ""} ${!on && cnt(x[1]) >= lim[x[1]] ? "full" : ""}" data-n="${x[0]}"><div class="sh"><b>${x[0]}</b><em>${rec.includes(x[0]) ? "★ " : ""}${x[1] ? "Level 1" : "Cantrip"}</em></div><div class="ics">${ic(r[0], r[1])}${x[4] ? ic(EL[x[4]], cap(x[4]) + " element") : ""}${x[5] ? ic("🎲 " + x[5], x[6] == "heal" ? "Healing dice" : "Damage / effect dice", "d") : ""}${ic(TY[x[6]], cap(x[6]))}${x[7] ? ic("🌀", "Concentration") : ""}</div><p class="ds">${x[11]}</p><p class="gf"><b>Good for:</b> ${GF[x[0]]}</p><div class="inf">⏱ ${x[8]} · 🎯 ${x[9]} · ⌛ ${x[10]}</div></div>`;
  };
  $("v").innerHTML =
    `<div class="spw"><div class="col">${steps()}<div class="p" style="text-align:center"><div style="width:170px;margin:0 auto">${ch(look(S.s, CL[S.c][5]), "40 30 220 220")}</div><div class="k">${a.t}</div><p style="margin-top:8px">${sel.length ? sel.join(" · ") : "Pick your spells →"}</p></div><div class="p det" id="det"><p class="note">Point at a spell to read what it does.</p></div></div>
<div class="p"><div class="tools"><div class="chips">${A.map((q, i) => `<button class="chip ${q === a ? "on" : ""}" data-sk="${i}">${q.t}</button>`).join("")}</div><div class="row" style="margin:0"><span class="pill">Cantrips ${cnt(0)}/${a.c}${q("Cantrips")}</span><span class="pill">Level 1 spells ${cnt(1)}/${a.s}${q("Level 1 spells")}</span><button class="nav" id="rcs">★ Use recommended spells</button></div></div>
<div class="chips">${["all", "attack", "heal", "support", "defense", "control", "utility"].map((t) => `<button class="chip ${S.sf == t ? "on" : ""}" data-sf="${t}">${t == "all" ? "All" : TY[t] + " " + cap(t)}</button>`).join("")}</div><div class="sg">${list.map(card).join("")}</div><button class="cta" id="go5">Continue to ability scores ▶</button></div></div>`;
  // desktop cards are short, so the full text shows in the side panel
  const detail = (n) => {
    const x = SPL.find((z) => z[0] == n);
    S.sd = n;
    $("det").innerHTML =
      `<div class="k">${n}</div><p>${x[11]}</p><p class="gf"><b>Good for:</b> ${GF[n]}</p><div class="inf">⏱ ${x[8]} · 🎯 ${x[9]} · ⌛ ${x[10]} · ${x[3]}</div>`;
  };
  if (list.some((x) => x[0] == S.sd)) detail(S.sd);
  document.querySelectorAll(".sc").forEach((e) => {
    e.onmouseenter = () => detail(e.dataset.n);
  });
  document.querySelectorAll(".sc").forEach(
    (e) =>
      (e.onclick = () => {
        const n = e.dataset.n,
          i = sel.indexOf(n);
        S.sd = n;
        if (i >= 0) sel.splice(i, 1);
        else if (cnt(lv(n)) < lim[lv(n)]) sel.push(n);
        spl();
        sm();
      }),
  );
  document.querySelectorAll("[data-sk]").forEach(
    (b) =>
      (b.onclick = () => {
        S.sk = +b.dataset.sk;
        spl();
      }),
  );
  document.querySelectorAll("[data-sf]").forEach(
    (b) =>
      (b.onclick = () => {
        S.sf = b.dataset.sf;
        spl();
      }),
  );
  $("rcs").onclick = () => {
    recSpells();
    spl();
    sm();
  };
  $("go5").onclick = () => {
    S.t = 6;
    rd();
  };
  scrollTo(0, y);
}
