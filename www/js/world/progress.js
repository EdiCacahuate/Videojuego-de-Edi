/* Ciudad Neón · progresión: récords personales, derrapes y saltos, vinilos ocultos,
   accesorios del vestidor y el resumen del panel de progreso.
   Todo se guarda en PROG (rec, col, cos, unlock), dentro del formato v7. */

/* ---------- récords ---------- */
const RECORDS = (() => {
  const LIST = {
    jump: ["Salto más largo en vehículo", (v) => Math.round(v) + " m"],
    speed: ["Velocidad máxima", (v) => Math.round(v) + " km/h"],
    drift: ["Mejor derrape", (v) => Math.round(v) + " pts"],
    combo: ["Combo más grande", (v) => "x" + v],
  };
  /* guarda v si supera la marca; devuelve true si es récord (y ya había una) */
  function beat(key, v) {
    const old = PROG.rec[key];
    if (old !== undefined && v <= old) return false;
    PROG.rec[key] = Math.round(v);
    return old !== undefined;
  }
  return { LIST, beat };
})();

/* ---------- derrapes, saltos y velocidad ----------
   Único sitio que premia las acrobacias en coche y moto. El premio crece con la dificultad
   (aire, distancia, giros, derrape) y con la cadena de trucos; el aterrizaje decide cuánto
   se cobra. Repetir lo mismo en el mismo sitio vale cada vez menos y el nitro ganado así
   sale de una reserva que se recarga despacio, para que el depósito no esté siempre lleno. */
const STUNTS = (() => {
  const label = document.createElement("div");
  label.id = "drift";
  document.getElementById("feed").appendChild(label);

  const CHAIN_TIME = 4.5, // segundos para enlazar el siguiente truco
    CHAIN_MAX = 5,
    RESERVE = 55, // nitro que se puede ganar de golpe con acrobacias
    REFILL = 2, // y lo que vuelve por segundo
    MEMORY = 75, // segundos que se recuerda un truco repetido
    SETTLE = 0.45; // margen tras caer: un choque aquí estropea el aterrizaje

  let drift = null,
    air = null,
    landing = null,
    hide = 0,
    fastest = 0,
    chain = 0,
    chainLeft = 0,
    reserve = RESERVE,
    clock = 0;
  const seen = new Map();
  const info = { last: null };

  function say(text, color, time) {
    label.textContent = text;
    label.style.color = color || "#45fff0";
    label.classList.add("on");
    hide = time || 0.2;
  }
  const multiplier = (d) => Math.min(5, 1 + Math.floor(d.time / 1.1));

  /* 1, ½, ¼, 1/10: el mismo truco en el mismo sitio se va agotando */
  function freshness(kind, x, z) {
    const key = kind + ":" + Math.round(x / 24) + ":" + Math.round(z / 24),
      prev = seen.get(key),
      times = prev && clock - prev.at < MEMORY ? prev.times + 1 : 0;
    seen.set(key, { at: clock, times });
    return [1, 0.5, 0.25, 0.1][Math.min(times, 3)];
  }

  function flash() {
    const bar = document.getElementById("nitw");
    bar.classList.remove("gain");
    bar.offsetWidth;
    bar.classList.add("gain");
  }

  /* cobra un truco bien hecho: dinero y nitro según dificultad, cadena y repetición */
  function award(name, cash, boost, fresh, color) {
    chain = Math.min(CHAIN_MAX, chain + 1);
    chainLeft = CHAIN_TIME;
    if (chain > 1) RECORDS.beat("combo", chain); // la marca de combo también sube al volante
    const pay = Math.round(cash * (1 + 0.25 * (chain - 1)) * fresh),
      gain = Math.max(0, Math.round(Math.min(boost * (1 + 0.15 * (chain - 1)) * fresh, reserve, 100 - nitro)));
    money += pay;
    reserve -= gain;
    nitro = Math.min(100, nitro + gain);
    if (gain > 0) flash();
    info.last = { name, pay, gain, chain, fresh };
    say(
      name + " · +$" + pay + (gain ? " · nitro +" + gain : "") + (chain > 1 ? " · x" + chain : "") + (fresh < 1 ? " · repetido" : ""),
      color,
      2.2,
    );
    sfx(chain > 2 ? [600, 850, 1150, 1500] : [600, 900]);
  }
  function breakChain() {
    chain = 0;
    chainLeft = 0;
  }

  function bank() {
    const d = drift;
    drift = null;
    if (!d || d.time < 0.5) return;
    const total = Math.round(d.points * multiplier(d)),
      record = RECORDS.beat("drift", total);
    ACTS.stuntPoints(total);
    if (record) autoSoon();
    if (d.time < 0.9) return say("Derrape " + total + (record ? " · récord" : ""), record ? "#ffd33d" : "#45fff0", 1.8);
    award(
      "Derrape " + total + (record ? " · récord" : ""),
      Math.min(180, total * 0.06),
      Math.min(16, d.time * 5),
      freshness("drift", d.x, d.z),
      record ? "#ffd33d" : "#ff8cf5",
    );
  }
  function crashed(force) {
    if (force <= 9) return;
    if (landing) landing.quality = "bad";
    if (drift) {
      drift = null;
      say("Derrape perdido", "#ff6a6a", 1.2);
    }
    breakChain();
  }

  /* cuánto se aparta el morro de la trayectoria al tocar el suelo */
  function misalign(car, spin) {
    let off = Math.abs(wrap(spin));
    if (Math.hypot(car.vx, car.vz) > 4) {
      const d = Math.abs(wrap(Math.atan2(car.vx, car.vz) - car.h));
      off = Math.max(off, Math.min(d, Math.PI - d));
    }
    return off;
  }
  /* lo llama el envoltorio de stuntLand antes de que el núcleo enderece el coche */
  function touchdown(car) {
    if (car !== inCar) return;
    const turns = car.spun ? Math.round(Math.abs(car.spin) / 6.2832) : 0,
      off = misalign(car, car.spin || 0);
    car.touch = { turns: off < 0.7 ? turns : 0, off };
  }

  function resolve() {
    const t = landing;
    landing = null;
    const points = Math.round(t.meters * 20),
      record = RECORDS.beat("jump", t.meters);
    if (record) autoSoon();
    if (t.quality === "bad") {
      ACTS.stuntPoints(Math.round(points * 0.25));
      breakChain();
      info.last = { name: "fallido", pay: 0, gain: 0, chain: 0, fresh: 1 };
      return say("Aterrizaje fallido · sin premio", "#ff6a6a", 1.8);
    }
    ACTS.stuntPoints(points);
    const clean = t.quality === "clean",
      bonus = clean ? 1.4 : 1,
      name =
        (t.turns ? "Giro " + 360 * t.turns + "° · " : "") +
        (clean ? "Aterrizaje limpio" : "Salto") +
        " " + Math.round(t.meters) + " m" +
        (t.drifted ? " · desde derrape" : "") +
        (record ? " · récord" : "");
    award(
      name,
      (t.time * 70 + t.meters * 2 + t.turns * 220 + (t.drifted ? 50 : 0)) * bonus,
      (Math.min(24, t.time * 12) + t.turns * 18 + (t.drifted ? 8 : 0)) * bonus,
      freshness("jump", t.x, t.z),
      record || t.turns ? "#ffd33d" : clean ? "#7dff8a" : "#45fff0",
    );
    if (clean && inCar) {
      const p = inCar.g.position;
      sparks(p.x, p.z, 10);
    }
  }

  function reset() {
    drift = air = landing = null;
    breakChain();
    reserve = RESERVE;
    seen.clear();
    info.last = null;
    hide = 0;
    label.classList.remove("on");
  }

  function update(dt) {
    clock += dt;
    reserve = Math.min(RESERVE, reserve + REFILL * dt);
    if (hide > 0 && (hide -= dt) <= 0) label.classList.remove("on");
    const car = inCar;
    if (!car || car.dead || hp <= 0) {
      drift = air = landing = null;
      breakChain();
      return;
    }
    const p = car.g.position;

    if (car.sp * 3.6 > fastest + 1) {
      fastest = car.sp * 3.6;
      if (RECORDS.beat("speed", fastest) && fastest > 60) autoSoon();
    }

    if (landing && (landing.wait -= dt) <= 0) resolve();
    else if (!landing && !air && !drift && chainLeft > 0 && (chainLeft -= dt) <= 0) breakChain();

    if (carH(car) > 0.35) {
      if (!air) {
        if (landing) resolve(); // salta otra vez antes de que se cerrara el anterior
        air = { x: p.x, z: p.z, time: 0, drifted: !!car.driftRamp };
        car.driftRamp = false;
        car.touch = null;
      }
      air.time += dt;
      if (air.time > 0.5) {
        // en vivo: cuánto llevas volando y si el morro va derecho para caer
        const deg = car.spun ? Math.round(Math.abs(car.spin) * 5.7296) * 10 : 0,
          off = Math.abs(wrap(car.spin || 0));
        say(
          "En el aire " + air.time.toFixed(1) + " s" + (deg >= 90 ? " · " + deg + "°" : ""),
          off < 0.3 ? "#7dff8a" : off < 0.7 ? "#ffd33d" : "#ff8c6a",
          0.25,
        );
      }
    } else if (air && carH(car) <= 0.01) {
      const meters = Math.hypot(p.x - air.x, p.z - air.z),
        touch = car.touch || { turns: 0, off: misalign(car, car.spin || 0) };
      if (touch.turns || (meters > 8 && air.time > 0.4))
        landing = {
          ...air,
          meters,
          turns: touch.turns,
          wait: SETTLE,
          quality: touch.off < 0.3 ? "clean" : touch.off < 0.7 ? "ok" : "bad",
        };
      car.touch = null;
      air = null;
    }

    if (carH(car) <= 0.15 && car.slip > 3 && car.sp > 9) {
      if (!drift) drift = { time: 0, points: 0, grace: 0, x: p.x, z: p.z };
      drift.time += dt;
      drift.grace = 0;
      drift.points += dt * (40 + car.slip * 12 + car.sp * 3);
      if (drift.time > 0.5) say("Derrape " + Math.round(drift.points) + " x" + multiplier(drift), "#ff8cf5", 0.3);
    } else if (drift) {
      drift.grace += dt;
      if (drift.grace > 0.55) bank();
    }
  }

  /* trucos de otros módulos (caballito): misma cadena, repetición y reserva de nitro */
  function trick(kind, name, cash, boost, x, z) {
    award(name, cash, boost, freshness(kind, x, z), "#c6ff3d");
  }

  return { update, crashed, bank, touchdown, reset, info, trick, get drift() { return drift; } };
})();

/* ---------- vinilos ocultos ---------- */
const VINYLS = (() => {
  const SETS = [
    { id: "centro", n: "Centro", prize: "audífonos", at: [[-16, 16], [44, -16], [-74, 44], [76, 76], [-44, -76]] },
    { id: "puerto", n: "Puerto Industrial", prize: "pintura cobre", at: [[-44, -164], [28, -196], [-104, -196], [76, -164], [-14, -224]] },
    { id: "barrio", n: "Barrio y suburbios", prize: "botas doradas", at: [[-136, 16], [-164, -44], [-224, 44], [-104, 76], [-196, -104]] },
    { id: "costa", n: "Costa", prize: "estela marea", at: [[-75, 236], [20, 246], [88, 244], [292, 96], [296, -6]] },
    { id: "azotea", n: "Azoteas", prize: "neón aurora", at: null },
  ];
  const items = [];

  /* escondite en tierra: libre, pero pegado a una pared cuando hay una cerca */
  function hideout(x, z) {
    let open = null;
    for (let r = 0; r < 20; r += 1)
      for (let i = 0; i < 12; i++) {
        const px = x + Math.sin(i * 0.5236) * r,
          pz = z + Math.cos(i * 0.5236) * r;
        if (blocked(px, pz) || water(px, pz) || isRoad(px, pz)) continue;
        if (!open) open = { x: px, z: pz };
        if (blocked(px + 1.3, pz) || blocked(px - 1.3, pz) || blocked(px, pz + 1.3) || blocked(px, pz - 1.3)) return { x: px, z: pz, y: 0 };
      }
    return open ? { x: open.x, z: open.z, y: 0 } : { x, z, y: 0 };
  }
  /* hueco libre en una azotea, de preferencia lejos de la escalera */
  function roofHole(b) {
    const free = (x, z) => !overlaps(x, z, 0.5, b.top) && groundAt(x, z, b.top) >= b.top - 0.1;
    for (const k of [0.6, 0.4, 0.2, -0.2]) {
      const x = b.x + (b.x - b.lad.ix) * k,
        z = b.z + (b.z - b.lad.iz) * k;
      if (free(x, z)) return { x, z, y: b.top };
    }
    for (let r = 1; r < b.hw - 0.6; r += 0.8)
      for (let i = 0; i < 8; i++) {
        const x = b.x + Math.sin(i * 0.7854) * r,
          z = b.z + Math.cos(i * 0.7854) * r;
        if (free(x, z)) return { x, z, y: b.top };
      }
    return null;
  }
  /* cinco azoteas con escalera, repartidas por la ciudad */
  function roofs() {
    const options = VB.filter((b) => b.lad && b !== HB && !JB.includes(b) && b.top >= 12 && b.top <= 45)
      .sort((a, b) => a.idx - b.idx)
      .map((b) => ({ b, spot: roofHole(b) }))
      .filter((o) => o.spot);
    const chosen = [];
    for (const o of options) {
      if (chosen.length === 5) break;
      if (chosen.every((c) => Math.hypot(c.b.x - o.b.x, c.b.z - o.b.z) >= 90)) chosen.push(o);
    }
    for (const o of options) if (chosen.length < 5 && !chosen.includes(o)) chosen.push(o);
    return chosen.map((o) => o.spot);
  }

  const roofList = roofs();
  SETS.forEach((set, s) => {
    for (let i = 0; i < 5; i++) {
      const spot = set.at ? hideout(...set.at[i]) : roofList[i];
      items.push({ id: s * 5 + i, set: set.id, x: spot.x, y: spot.y, z: spot.z });
    }
  });

  const disc = new THREE.CylinderGeometry(0.55, 0.55, 0.09, 20).rotateX(Math.PI / 2),
    core = new THREE.CylinderGeometry(0.2, 0.2, 0.11, 14).rotateX(Math.PI / 2),
    black = new THREE.MeshBasicMaterial({ color: 0x14121f }),
    pink = new THREE.MeshBasicMaterial({ color: 0xff4fd8 });
  for (const it of items) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(disc, black), new THREE.Mesh(core, pink));
    g.position.set(it.x, it.y + 1.1, it.z);
    g.visible = false;
    scene.add(g);
    it.g = g;
  }

  const has = (it) => !!PROG.col[it.id];
  const count = (set) => items.filter((it) => (!set || it.set === set) && has(it)).length;

  function take(it) {
    PROG.col[it.id] = 1;
    it.g.visible = false;
    money += 100;
    const set = SETS.find((s) => s.id === it.set);
    note("Vinilo encontrado", set.n + " " + count(set.id) + "/5 · +$100", "#ff4fd8", 0);
    SOUND.reward(count(set.id) === 5 ? 3 : 1);
    checkUnlocks();
    autoSoon();
  }

  function update(dt) {
    const p = pp(),
      y = p.y || 0;
    for (const it of items) {
      const near = !PS.pk && !has(it) && Math.abs(it.x - p.x) < 45 && Math.abs(it.z - p.z) < 45;
      it.g.visible = near;
      if (!near) continue;
      it.g.rotation.y += 1.8 * dt;
      if (hp > 0 && Math.hypot(it.x - p.x, it.z - p.z) < (inCar ? 2.8 : 1.5) && Math.abs(y - it.y) < 2) take(it);
    }
  }

  return { SETS, items, update, count, take };
})();

/* ---------- vestidor: accesorios y premios ---------- */
const EXTRAS = (() => {
  const meshes = {};
  const lambert = (color) => new THREE.MeshLambertMaterial({ color });
  function part(id, w, h, d, material, x, y, z, rz) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    if (rz) m.rotation.z = rz;
    m.visible = false;
    rig.add(m);
    (meshes[id] = meshes[id] || []).push(m);
  }
  const dark = lambert(0x151a2e),
    lens = new THREE.MeshBasicMaterial({ color: 0x3fe6ff }),
    pink = lambert(0xff4fd8),
    teal = lambert(0x45fff0),
    violet = lambert(0x8a5cf0),
    wing = new THREE.MeshBasicMaterial({ color: 0x7dffef, transparent: true, opacity: 0.8 });
  // gafas
  for (const s of [-1, 1]) part("gafas", 0.2, 0.13, 0.04, lens, s * 0.14, 0.72, 0.31);
  part("gafas", 0.56, 0.04, 0.05, dark, 0, 0.78, 0.3);
  // gorra
  part("gorra", 0.68, 0.18, 0.64, pink, 0, 1.14, -0.02);
  part("gorra", 0.5, 0.06, 0.3, pink, 0, 1.08, 0.4);
  // audífonos
  for (const s of [-1, 1]) part("audifonos", 0.14, 0.28, 0.24, teal, s * 0.37, 0.74, 0);
  part("audifonos", 0.78, 0.08, 0.12, dark, 0, 1.17, 0);
  // mochila
  part("mochila", 0.58, 0.66, 0.26, violet, 0, -0.02, -0.36);
  part("mochila", 0.4, 0.2, 0.08, teal, 0, -0.16, -0.52);
  // alas
  for (const s of [-1, 1]) {
    part("alas", 0.95, 0.2, 0.05, wing, s * 0.68, 0.28, -0.34, s * 0.55);
    part("alas", 0.75, 0.16, 0.05, wing, s * 0.6, 0.02, -0.33, s * 0.22);
    part("alas", 0.55, 0.12, 0.05, wing, s * 0.5, -0.22, -0.32, s * -0.12);
  }

  COS.extra = {
    n: "Accesorios",
    tab: "ropa",
    it: [
      ["no", "Sin accesorio", null, 0],
      ["gafas", "Gafas de sol", 0x3fe6ff, 350],
      ["gorra", "Gorra", 0xff4fd8, 400],
      ["mochila", "Mochila", 0x8a5cf0, 650],
      ["audifonos", "Audífonos", 0x45fff0, 900, "vin_centro"],
      ["alas", "Alas de neón", 0x7dffef, 6000, "vin_todos"],
    ],
  };
  COS.paint.it.push(["cobre", "Cobre", 0xc06a35, 900, "vin_puerto"]);
  COS.boots.it.push(["doradas", "Doradas", 0xe0b23a, 900, "vin_barrio"]);
  COS.trail.it.push(["marea", "Estela marea", 0x2f8cff, 1500, "vin_costa"]);
  COS.neon.it.push(["aurora", "Aurora", 0x6bffb0, 1200, "vin_azotea"]);
  COS.trail.it.push(["campeona", "Estela campeona", 0xffe9a0, 5000, "campeona"]);
  PROG.cos.eq.extra = "no";

  Object.assign(UNL, {
    vin_centro: { n: "Audífonos gratis (Vestidor)", k: "look", how: "Los 5 vinilos del Centro" },
    vin_puerto: { n: "Pintura cobre gratis (Vestidor)", k: "look", how: "Los 5 vinilos del Puerto" },
    vin_barrio: { n: "Botas doradas gratis (Vestidor)", k: "look", how: "Los 5 vinilos del Barrio" },
    vin_costa: { n: "Estela marea gratis (Vestidor)", k: "look", how: "Los 5 vinilos de la Costa" },
    vin_azotea: { n: "Neón aurora gratis (Vestidor)", k: "look", how: "Los 5 vinilos de las Azoteas" },
    vin_todos: { n: "Alas de neón gratis (Vestidor)", k: "look", how: "Los 25 vinilos" },
    campeona: { n: "Estela campeona gratis (Vestidor)", k: "look", how: "Oro en 5 retos" },
  });

  function wear(id) {
    for (const key in meshes) for (const m of meshes[key]) m.visible = key === id;
  }
  return { wear, meshes };
})();

/* ---------- conexión con el resto del juego ---------- */
const PROGRESS = (() => {
  const golds = () => Object.values(PROG.med).filter((m) => m >= 3).length;

  const baseChar = applyChar;
  applyChar = function (look) {
    baseChar(look);
    EXTRAS.wear(look.extra);
  };

  const baseUnlocks = checkUnlocks;
  checkUnlocks = function () {
    baseUnlocks();
    for (const set of VINYLS.SETS) if (VINYLS.count(set.id) === 5) unlock("vin_" + set.id);
    if (VINYLS.count() === VINYLS.items.length) unlock("vin_todos");
    if (golds() >= 5) unlock("campeona");
  };

  const baseCombo = combo;
  combo = function (name, points) {
    baseCombo(name, points);
    RECORDS.beat("combo", cbN);
  };

  const baseCrash = crash;
  crash = function (car, force, x, z) {
    if (car === inCar) STUNTS.crashed(force);
    baseCrash(car, force, x, z);
  };

  const baseLand = stuntLand;
  stuntLand = function (car, speed) {
    // mismo criterio que el núcleo para dar por bueno un giro
    const turns = car === inCar && car.spun ? Math.round(Math.abs(car.spin) / 6.2832) : 0,
      clean = turns >= 1 && Math.abs(wrap(car.spin)) < 0.7;
    STUNTS.touchdown(car);
    baseLand(car, speed);
    if (clean) ACTS.stuntPoints(300 * turns * (turns + 1));
  };

  /* mientras hay licencia de reto (tiro, oleadas) no cuenta como delito ni asusta */
  const baseReport = report;
  report = function (kind, x, z) {
    if (!ACTS.licensed()) baseReport(kind, x, z);
  };
  const baseScare = scare;
  scare = function (x, z, radius, kind) {
    if (!(ACTS.licensed() && kind === "shot")) baseScare(x, z, radius, kind);
  };

  const baseShot = tutShot;
  tutShot = function (x1, y1, z1, x2, y2, z2) {
    baseShot(x1, y1, z1, x2, y2, z2);
    ACTS.shot(x1, y1, z1, x2, y2, z2);
  };

  /* un reto se cancela antes de reiniciar, cargar o morir fuera de él */
  const baseReset = hardReset;
  hardReset = function () {
    ACTS.abort("partida reiniciada");
    STUNTS.bank();
    STUNTS.reset();
    baseReset();
  };
  const baseStory = startStory;
  startStory = function () {
    if (ACTS.busy()) return;
    baseStory();
  };
  const baseMission = startMission;
  startMission = function (type, marker) {
    if (!ACTS.busy()) baseMission(type, marker);
  };

  /* minimapa y mapa grande */
  const baseMini = drawVertMini;
  drawVertMini = function (p) {
    baseMini(p);
    if (!ACTS.busy())
      for (const a of ACTS.LIST) if (Math.abs(a.x - p.x) < 75 && Math.abs(a.z - p.z) < 75) dot(a.x, a.z, "#b26bff", 5.5);
  };
  const basePOIs = mapPOIs;
  mapPOIs = function () {
    const list = basePOIs();
    if (BM.f.mis)
      for (const a of ACTS.LIST) {
        const s = ACTS.summary(a);
        list.push({
          x: a.x,
          z: a.z,
          k: "act",
          medal: s.medal,
          n: s.kind + ": " + s.n + (s.medal ? " · " + ACTS.medalName(s.medal) : "") + (s.best ? " · " + s.best : ""),
          pri: 3.2,
        });
      }
    return list;
  };

  /* panel de progreso: retos, récords y colecciones, en tablas cortas */
  const row = (a, b) => "<tr><td>" + a + "</td><td>" + b + "</td></tr>";
  const DOT = ["", "#e29a5b", "#dfe8f5", "#ffd33d"];
  const baseProg = refreshProg;
  refreshProg = function () {
    baseProg();
    let html = "<h4>Retos</h4><table>";
    for (const a of ACTS.LIST) {
      const s = ACTS.summary(a);
      html += row(
        s.n + " <em>· " + s.kind.toLowerCase() + "</em>",
        s.medal
          ? '<b class="medal" style="background:' + DOT[s.medal] + '"></b>' + ACTS.medalName(s.medal) + " · " + s.best
          : s.best || "oro: " + s.goal,
      );
    }
    html += "</table><h4>Récords personales</h4><table>";
    for (const key in RECORDS.LIST) {
      const [name, format] = RECORDS.LIST[key];
      html += row(name, PROG.rec[key] === undefined ? "—" : format(PROG.rec[key]));
    }
    html += "</table><h4>Vinilos " + VINYLS.count() + "/" + VINYLS.items.length + "</h4><table>";
    for (const set of VINYLS.SETS) html += row(set.n + " <em>· premio: " + set.prize + "</em>", VINYLS.count(set.id) + "/5");
    html += "</table>";
    $("progb").insertAdjacentHTML("afterbegin", html);
  };

  function update(dt) {
    STUNTS.update(dt);
    VINYLS.update(dt);
    ACTS.update(dt);
  }

  return { update, golds };
})();
