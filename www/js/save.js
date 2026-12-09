/* Ciudad Neón · guardado y carga (ranuras cn7_auto / cn7_save, formato v7) */
const SV = { auto: "cn7_auto", man: "cn7_save" },
  SAVE = { hold: !1, cheated: !1, t: 0, soon: 0, chk: 0, safe: null, err: !1 },
  num = (t, o, e, n) =>
    "number" == typeof t && isFinite(t) ? clamp(t, e, n) : o;
/* texto guardado -> partida válida o null */
function parseSlot(o) {
  try {
    const e = JSON.parse(o);
    return e &&
      "object" == typeof e &&
      7 === e.v &&
      e.pos &&
      isFinite(e.pos.x) &&
      isFinite(e.pos.z) &&
      e.prog &&
      "object" == typeof e.prog
      ? e
      : null;
  } catch (t) {
    return null;
  }
}
/* Si el guardado existe pero está dañado se usa su copia anterior (ranura + "_bak").
   Una ranura vacía sigue vacía: no se resucita nada. */
function readSlot(t) {
  try {
    const o = localStorage.getItem(t);
    if (!o) return null;
    const e = parseSlot(o);
    if (e) return e;
    const n = parseSlot(localStorage.getItem(t + "_bak"));
    return (n && (n.rescued = !0), n);
  } catch (t) {
    return null;
  }
}
/* Nunca se pisa una partida buena con datos rotos, y la anterior queda de respaldo. */
function writeSlot(t, o) {
  if (![o.pos.x, o.pos.y, o.pos.z, o.money, o.hp].every(Number.isFinite))
    throw new Error("partida con datos no válidos");
  const e = localStorage.getItem(t);
  if (e && parseSlot(e))
    try {
      localStorage.setItem(t + "_bak", e);
    } catch (t) {} // sin espacio para el respaldo: se guarda igual
  localStorage.setItem(t, JSON.stringify(o));
}
const newestSlot = () => {
    const t = readSlot(SV.auto),
      o = readSlot(SV.man);
    return t && (!o || (t.t || 0) > (o.t || 0)) ? SV.auto : o ? SV.man : null;
  },
  slotInfo = (t) =>
    "$" +
    Math.round(t.money || 0) +
    " · historia " +
    Math.min((t.prog || {}).story || 0, STORY.length) +
    "/" +
    STORY.length +
    (t.t
      ? " · " +
        new Date(t.t).toLocaleString("es-MX", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : ""),
  copyObj = (t) => {
    const o = {};
    if (t && "object" == typeof t)
      for (const e of Object.keys(t)) {
        if ("__proto__" == e) continue;
        const n = t[e];
        "number" == typeof n && isFinite(n) && (o[e] = n);
      }
    return o;
  };
function snapshotSave() {
  const t = SAVE.safe || {
    x: START.x,
    y: 0,
    z: START.z,
    face: START.face,
    camA: START.camA,
  };
  let o = null,
    e = { x: t.x, y: t.y, z: t.z };
  return (
    inCar &&
      !inCar.dead &&
      t.car &&
      (o = {
        ty: inCar.ty,
        pol: !(!inCar.cop && !inCar.pol0),
        col: inCar.cop ? 15921906 : (inCar.base8 ?? inCar.col0),
        summon: inCar.summon || "",
        hp: inCar.hp / (inCar.maxHp || 100),
        h: t.face,
      }),
    {
      v: 7,
      t: Date.now(),
      pos: e,
      face: t.face,
      camA: t.camA,
      veh: o,
      money: Math.round(money),
      hp: Math.round(hp),
      own: OWN.map(Boolean),
      am: AM.map((t) => (t === 1 / 0 ? -1 : t)),
      prog: JSON.parse(JSON.stringify(PROG)),
      pk: JSON.parse(JSON.stringify(pkSeen)),
    }
  );
}
function saveBlock() {
  if (!APP.session) return "No hay ninguna partida en curso"; /* [APP] */
  if (ACTS.busy()) return "No se puede guardar durante un reto";
  return CHEAT.on || SAVE.cheated
    ? "Con el truco activado no se guarda (carga o empieza una partida nueva)"
    : hp <= 0 || DEATH.on
      ? "No puedes guardar ahora"
      : "";
}
function saveGame(t, o) {
  const e = saveBlock();
  if (e) return (o || saveNote(e), !1);
  try {
    return (
      writeSlot(t, snapshotSave()),
      (SAVE.err = !1),
      (SAVE.t = 0),
      o
        ? saveBlip()
        : saveNote(
            "Partida guardada" +
              (mis
                ? " (la misión en curso se reintenta desde su marcador)"
                : ""),
          ),
      !0
    );
  } catch (t) {
    if (!SAVE.err || !o) {
      SAVE.err = !0;
      const t = "No se pudo guardar: se conserva el guardado anterior";
      o ? msg(t, 2600) : saveNote(t);
    }
    return !1;
  }
}
function saveNote(t) {
  const o = $("savenote");
  (o && (o.textContent = t), cfgOpen || msg(t, 2600));
}
let blipH = 0;
function saveBlip() {
  const t = $("saving");
  ((t.className = "on"),
    clearTimeout(blipH),
    (blipH = setTimeout(() => (t.className = ""), 1400)));
}
function autoSave() {
  return !(!STY.au || SAVE.hold || saveBlock()) && saveGame(SV.auto, !0);
}
function autoSoon() {
  SAVE.soon <= 0 && (SAVE.soon = 1.2);
}
function saveTick(t) {
  if (
    ((SAVE.chk -= t),
    SAVE.chk <= 0 &&
      ((SAVE.chk = 0.5), hp > 0 && !DEATH.on && !PS.pk && !PS.heli && !inBoat))
  ) {
    const t = player.position;
    if (inCar) {
      const t = inCar.g.position;
      !inCar.dead &&
        (inCar.y || 0) - Math.max(0, spanAt(t.x, t.z, (inCar.y || 0) + 0.5) || 0) < 0.2 &&
        !water(t.x, t.z) &&
        (SAVE.safe = {
          x: t.x,
          y: Math.max(0, inCar.y || 0), // en las colinas y los puentes hay altura
          z: t.z,
          face: inCar.h,
          camA: camA,
          car: !0,
        });
    } else
      !PS.gr ||
        PS.swim ||
        PS.lad ||
        PS.hang ||
        PS.climb ||
        PS.vault ||
        (water(t.x, t.z) && t.y < 0.2) ||
        (SAVE.safe = { x: t.x, y: t.y, z: t.z, face: face, camA: camA });
  }
  ((SAVE.t += t),
    SAVE.soon > 0
      ? ((SAVE.soon -= t), SAVE.soon <= 0 && autoSave())
      : SAVE.t > 45 && ((SAVE.t = 0), mis || 0 != stars || autoSave()));
}
function applySave(t) {
  const o = newProg(),
    e = t.prog;
  ((o.story = Math.floor(num(e.story, 0, 0, STORY.length))),
    (o.side = copyObj(e.side)),
    (o.places = copyObj(e.places)),
    (o.ramps = copyObj(e.ramps)),
    (o.paid = copyObj(e.paid)),
    (o.rec = copyObj(e.rec)), // récords, medallas y vinilos: ausentes en guardados anteriores
    (o.med = copyObj(e.med)),
    (o.col = copyObj(e.col)));
  for (const t in copyObj(e.unlock)) UNL[t] && (o.unlock[t] = 1);
  (Object.assign(o.stats, copyObj(e.stats)),
    Array.isArray(e.orbs) &&
      (o.orbs = [
        ...new Set(
          e.orbs.filter(
            (t) => Number.isInteger(t) && t >= 0 && t < ORBS.length,
          ),
        ),
      ]),
    (PROG = o),
    (PROG.cos = loadCos(e.cos, e.accent)),
    applyChar(PROG.cos.eq),
    COSV++,
    ribClear());
  for (const t of o.orbs) ORBS[t].got = !0;
  ((orbN = o.orbs.length),
    (money = Math.round(num(t.money, 0, 0, 1e9))),
    (hp = num(t.hp, 100, 35, 100)));
  for (let o = 0; o < WP.length; o++) {
    OWN[o] = !!(OWN0[o] || (Array.isArray(t.own) && t.own[o]));
    const e = Array.isArray(t.am) ? t.am[o] : 0;
    AM[o] = 0 == o || o == HANDS ? 1 / 0 : num(e, 0, 0, 3 * WP[o].give);
  }
  if (
    ((cur = HANDS), gunLook(), (pkSeen = {}), t.pk && "object" == typeof t.pk)
  )
    for (const o in t.pk)
      if ("__proto__" != o && t.pk[o] && "object" == typeof t.pk[o]) {
        pkSeen[o] = {};
        for (const e in t.pk[o]) !0 === t.pk[o][e] && (pkSeen[o][e] = !0);
      }
  let n = num(t.pos.x, START.x, MAPB.x0, E),
    a = num(t.pos.z, START.z, -MAPB.west, MAPB.west),
    s = num(t.pos.y, 0, 0, 200);
  const r = num(t.face, START.face, -100, 100),
    i = num(t.camA, r, -100, 100);
  let c =
      t.veh &&
      "object" == typeof t.veh &&
      ["sedan", "taxi", "van", "sport", "cop", "moto"].includes(t.veh.ty)
        ? t.veh
        : null,
    l = null;
  if (c) {
    const t =
      "string" == typeof c.summon &&
      VEHU[c.summon] &&
      (VEHU[c.summon].free || o.unlock[c.summon])
        ? VEHU[c.summon]
        : null;
    for (let t = cars.length - 1; t >= 0; t--) {
      const o = cars[t];
      !o.cop &&
        Math.hypot(o.g.position.x - n, o.g.position.z - a) < 6 &&
        (trash(o.g), o.bm.dispose(), cars.splice(t, 1));
    }
    ((l = mkCar(
      num(c.col, 16728193, 0, 16777215),
      n,
      a,
      num(c.h, r, -100, 100),
      Object.assign({ ty: c.ty }, t ? { summon: c.summon } : {}),
    )),
      t &&
        ((l.hp = t.hp),
        (l.maxHp = t.hp),
        t.m && (l.m = t.m),
        t.mx && (l.mx = t.mx),
        t.pw && (l.pw = t.pw),
        l.bm.color.setHex(t.col),
        (l.col0 = t.col),
        "fantasma" != c.summon || l.ug || addUnderglow(l)),
      c.pol &&
        (Object.assign(l, VT.cop),
        (l.pol0 = !0),
        (l.col0 = 15921906),
        l.bm.color.setHex(15921906)),
      (l.hp = Math.max(0.35, num(c.hp, 1, 0, 1)) * (l.maxHp || l.hp)),
      vehCos(l, PROG.cos.eq));
    l.y = l.gy = l.g.position.y = Math.max(0, spanAt(n, a, s + 0.6) || 0);
    const e = freeNear(n + 2.6 * Math.cos(r), a - 2.6 * Math.sin(r), 0);
    ((n = e.x), (a = e.z), (s = Math.max(0, spanAt(n, a, l.y + 1) || 0)));
  } else if (blocked(n, a) && s < 0.5) {
    const t = freeNear(n, a, 0);
    ((n = t.x), (a = t.z));
  }
  resetPS(s);
  const f = floorAt(n, a, s + 0.4);
  if (s > 0.5 && Math.abs(f - s) > 1.2) {
    s = 0;
    const t = freeNear(n, a, 0);
    ((n = t.x), (a = t.z), resetPS(0));
  }
  (player.position.set(n, s, a),
    (face = i),
    (camA = i),
    (player.rotation.y = face),
    (camY = s),
    (SAVE.safe = { x: n, y: s, z: a, face: r, camA: i }),
    (PM.money = money),
    (PM.x = n),
    (PM.z = a),
    (PM.mode = ""));
  for (const t of WSPOTS)
    if (OWN[t.w])
      for (const o of PK)
        "wpn" == o.t &&
          o.v == t.w &&
          Math.hypot(o.x - n, o.z - a) < 4 &&
          ((o.cd = 45), (o.g.visible = !1));
  (paintMarkers(),
    cam.position.set(n - 9 * Math.sin(i), s + 5, a - 9 * Math.cos(i)));
}
function loadGame(t) {
  const o = readSlot(t);
  if (!o) {
    let o = null;
    try {
      o = localStorage.getItem(t);
    } catch (t) {}
    return (
      saveNote(
        o
          ? "Ese guardado está dañado o es de otra versión"
          : "No hay ninguna partida en ese espacio",
      ),
      !1
    );
  }
  if (DEATH.on) return !1;
  (CHEAT.on && cheatOff(), closeCfg(), mapOpen && closeMap(), hardReset());
  try {
    applySave(o);
  } catch (t) {
    return (
      console.warn("guardado no válido", t),
      hardReset(),
      msg("No se pudo cargar: se inició una partida nueva", 3e3),
      (SAVE.hold = !0),
      !1
    );
  }
  return (
    (SAVE.hold = !1),
    (SAVE.cheated = !1),
    (SAVE.soon = 0),
    (SAVE.t = 0),
    fadeFx(),
    banner(
      o.rescued ? "COPIA DE SEGURIDAD" : "PARTIDA CARGADA",
      slotInfo(o),
      "#45fff0",
    ),
    sfx([523, 784, 1047]),
    !0
  );
}
function newGame() {
  DEATH.on ||
    (CHEAT.on && cheatOff(),
    closeCfg(),
    hardReset(),
    (SAVE.hold = !1),
    (SAVE.cheated = !1),
    fadeFx(),
    msg("NUEVA PARTIDA", 2200),
    askTut());
}
let newArm = 0;
function saveAction(t) {
  "save" == t
    ? saveGame(SV.man) && (SAVE.hold = !1)
    : "load" == t
      ? loadGame(SV.man)
      : "loadauto" == t
        ? loadGame(SV.auto)
        : "auto" == t
          ? ((STY.au = STY.au ? 0 : 1),
            saveCfg(),
            saveNote(
              STY.au ? "Autoguardado activado" : "Autoguardado desactivado",
            ))
          : "newgame" == t &&
            (performance.now() - newArm < 3500
              ? ((newArm = 0), newGame())
              : ((newArm = performance.now()),
                saveNote(
                  "Pulsa otra vez «Nueva partida» para confirmar (tus guardados no se borran)",
                )));
}
function refreshSave() {
  $("cfgauto").textContent = "Autoguardado: " + (STY.au ? "Sí" : "No");
  const t = readSlot(SV.auto),
    o = readSlot(SV.man);
  $("saveinfo").textContent =
    "Guardado: " +
    (o ? slotInfo(o) : "vacío") +
    "  |  Automático: " +
    (t ? slotInfo(t) : "vacío");
  for (const [e, n] of [
    ["cfgload", o],
    ["cfgloada", t],
  ])
    $(e).classList.toggle("lk", !n);
}
(addEventListener("pagehide", () => autoSave()),
  document.addEventListener("visibilitychange", () => {
    document.hidden && autoSave();
  }));
