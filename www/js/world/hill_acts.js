/* Ciudad Neón · retos de Las Colinas.
   Taxi exprés: recoge pasajeros y llévalos antes de que se les acabe la paciencia; cada
   derrape o salto con ellos a bordo deja propina.
   La Gran Bajada: desde la cima hasta el Puente Escarlata con un camión desbocado detrás.
   Todo se crea al construir la ciudad o al empezar un reto, nunca antes: así no se mueve la
   semilla del mundo. */
const HILLACTS = (() => {
  const info = { pickups: 0, drops: 0, tips: 0, caught: 0, pads: 0 };
  const basic = (color, extra) => new THREE.MeshBasicMaterial(Object.assign({ color }, extra));
  const glass = (color, opacity) => basic(color, { transparent: true, opacity, depthWrite: false });
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const floor = (x, z) => spanAt(x, z);
  const speed = () => Math.hypot(inCar.vx, inCar.vz);
  const place = (x, z) => zoneName(x, z).replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ]+/, "");
  const choose = (list) => list[(Math.random() * list.length) | 0];

  function keep(r, object) {
    scene.add(object);
    r.props.push(object);
    return object;
  }
  function pillar(r, color, radius) {
    const g = new THREE.Group(),
      tube = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 14, 18, 1, true), glass(color, 0.24)),
      arrow = new THREE.Mesh(new THREE.ConeGeometry(1, 1.8, 4), basic(color));
    tube.position.y = 7;
    arrow.rotation.x = Math.PI;
    arrow.position.y = 6.5;
    g.add(tube, arrow);
    g.userData.arrow = arrow;
    return keep(r, g);
  }
  const moveTo = (g, spot) => g.position.set(spot.x, floor(spot.x, spot.z), spot.z);
  function bob(g, t) {
    g.userData.arrow.position.y = 6.5 + Math.sin(t * 5) * 0.5;
    g.userData.arrow.rotation.y = t * 2;
  }
  const clean = (r) => {
    for (const o of r.props) scene.remove(o);
    r.props.length = 0;
    clearDest();
  };

  /* ---------- Taxi exprés ---------- */
  const HURRY = ["¡Rápido, que llego tarde!", "¡Pise a fondo, jefe!", "¡Se me va el ferry!", "¡Sin miedo, acelere!", "¡Me esperan hace una hora!"];
  const HAPPY = ["¡Qué manejo!", "¡Récord de la casa!", "¡Eso fue volar!", "¡Quédese el cambio!"];
  const FINE = ["Gracias, justo a tiempo", "Llegamos bien", "Nada mal"];
  const SLOW = ["Para eso me iba a pie…", "Llegué tardísimo", "Ni una estrella"];
  const SHIRTS = [0xffd33d, 0xff4fd8, 0x45fff0, 0x7dff8a, 0xff7a3d];

  /* un punto de banqueta a media cuadra, a cierta distancia */
  function curb(from, near, far) {
    for (let t = 0; t < 300; t++) {
      const i = 1 + ((Math.random() * (BAY.XL.length - 2)) | 0),
        j = 1 + ((Math.random() * (BAY.ZL.length - 2)) | 0),
        side = (Math.random() < 0.5 ? -1 : 1) * (BAY.ROAD + 1.2),
        alongX = Math.random() < 0.5,
        mid = BAY.CELL * (0.3 + Math.random() * 0.4),
        spot = alongX ? { x: BAY.XL[i] - mid, z: BAY.ZL[j] + side } : { x: BAY.XL[i] + side, z: BAY.ZL[j] + mid },
        d = flat(from, spot);
      if (d < near || d > far || !BAY.land(spot.x, spot.z) || blocked(spot.x, spot.z)) continue;
      return spot;
    }
    return { x: BAY.XL[1] + BAY.ROAD + 1.2, z: BAY.ZL[5] + 30 };
  }

  function hail(r) {
    const at = curb(inCar.g.position, 40, 130),
      who = r.rider;
    who.visible = true;
    who.position.set(at.x, floor(at.x, at.z), at.z);
    r.fare = null;
    r.spot = at;
    moveTo(r.flag, at);
    setDest(at.x, at.z, "Pasajero");
  }

  const taxi = {
    car: true,
    groove: true,
    start(r) {
      r.props = [];
      r.score = 0;
      r.time = 60;
      r.total = 0;
      r.out = 0;
      r.rider = human(choose(SHIRTS), 0x23262f);
      r.rider.userData.aR.rotation.x = 0;
      r.props.push(r.rider);
      r.flag = pillar(r, 0xffd33d, 4.5);
      hail(r);
    },
    update(r, dt) {
      r.time -= dt;
      r.total += dt;
      if (r.time <= 0 || r.total > 300) return ACTS.finish(r.score);
      bob(r.flag, r.total);
      if (!inCar || inCar.dead) {
        r.out += dt;
        if (r.out > 8) return ACTS.abort("Te quedaste sin taxi");
        r.status = "¡Vuelve a un vehículo! · " + Math.ceil(8 - r.out);
        return;
      }
      r.out = 0;
      const car = inCar.g.position,
        d = flat(car, r.spot);
      if (!r.fare) {
        // saluda mientras espera
        r.rider.userData.aL.rotation.x = -2.8 + Math.sin(r.total * 9) * 0.35;
        r.rider.rotation.y = Math.atan2(car.x - r.spot.x, car.z - r.spot.z);
        if (d < 7 && speed() < 5 && carH(inCar) < 0.4) {
          const to = curb(r.spot, 120, 290),
            length = flat(r.spot, to);
          r.fare = { length, limit: length / 13 + 6, clock: 0, tip: 0, name: place(to.x, to.z) };
          r.rider.visible = false;
          r.spot = to;
          moveTo(r.flag, to);
          setDest(to.x, to.z, r.fare.name);
          info.pickups++;
          banner("Destino: " + r.fare.name, choose(HURRY), "#ffd33d");
          sfx([660, 880]);
        }
      } else {
        r.fare.clock += dt;
        if (d < 8 && speed() < 6 && carH(inCar) < 0.4) {
          const f = r.fare,
            ratio = f.clock / f.limit,
            pay = Math.round(f.length * (ratio < 0.65 ? 1.5 : ratio < 1 ? 1 : 0.4)),
            bonus = Math.round(6 + f.length / 24);
          r.score += pay + f.tip;
          r.time += bonus;
          info.drops++;
          banner(
            choose(ratio < 0.65 ? HAPPY : ratio < 1 ? FINE : SLOW),
            "+" + pay + (f.tip ? " · propina " + f.tip : "") + " · +" + bonus + " s",
            ratio < 1 ? "#7dff8a" : "#ff8a6a",
          );
          SOUND.reward(ratio < 0.65 ? 2 : 1);
          hail(r);
        }
      }
      const left = Math.round(flat(car, r.spot));
      r.status = r.score + " pts · " + Math.ceil(r.time) + " s · " + (r.fare ? "lleva " : "recoge ") + left + " m";
    },
    /* derrapes y saltos con pasajero */
    add(r, points) {
      if (!r.fare || !inCar) return;
      const tip = Math.min(150 - r.fare.tip, Math.round(points * 0.2));
      if (tip <= 0) return;
      r.fare.tip += tip;
      info.tips += tip;
      const p = inCar.g.position;
      flt("Propina +" + tip, p.x, p.y + 4, p.z, "#7dff8a");
    },
    stop: clean,
  };

  /* ---------- La Gran Bajada ---------- */
  const ROUTE = [
    [-960, 90], [-960, 150], [-900, 150], [-840, 150], [-840, 90], [-780, 90], [-780, 30], [-660, 30], [-600, 30], [-450, 30],
  ].map(([x, z]) => ({ x, z }));
  const LEGS = [];
  let length = 0;
  for (let i = 1; i < ROUTE.length; i++) {
    const a = ROUTE[i - 1],
      b = ROUTE[i],
      d = flat(a, b);
    LEGS.push({ a, b, d, from: length, h: Math.atan2(b.x - a.x, b.z - a.z) });
    length += d;
  }
  /* punto del recorrido a cierta distancia; antes de la salida sigue en línea recta */
  function along(s) {
    const leg = LEGS.find((l) => s <= l.from + l.d) || LEGS[LEGS.length - 1],
      k = (s - leg.from) / leg.d;
    return { x: leg.a.x + (leg.b.x - leg.a.x) * k, z: leg.a.z + (leg.b.z - leg.a.z) * k, h: leg.h };
  }

  function truck(r) {
    const g = new THREE.Group(),
      red = new THREE.MeshLambertMaterial({ color: 0xc9283e }),
      white = new THREE.MeshLambertMaterial({ color: 0xdfe3f0 }),
      dark = new THREE.MeshLambertMaterial({ color: 0x15151f }),
      chrome = new THREE.MeshLambertMaterial({ color: 0x9aa6c4 }),
      lamp = basic(0xfff2b0),
      neon = basic(0xff4fd8);
    const block = (w, h, d, m, x, y, z) => {
      const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      part.position.set(x, y, z);
      g.add(part);
      return part;
    };
    block(3.3, 2.5, 2.6, red, 0, 2.2, 2.6); // cabina
    block(3.35, 0.9, 0.2, dark, 0, 2.8, 3.86); // parabrisas
    block(2.4, 0.9, 0.2, chrome, 0, 1.5, 3.92); // parrilla
    block(3.5, 0.4, 0.5, chrome, 0, 0.85, 3.85); // defensa
    block(3.4, 3.1, 6.2, white, 0, 2.75, -2.1); // caja
    block(3.46, 0.22, 6.25, neon, 0, 2.1, -2.1);
    for (const s of [-1.2, 1.2]) {
      block(0.55, 0.35, 0.1, lamp, s, 1.35, 3.95);
      block(0.2, 1.8, 0.2, chrome, s * 1.2, 3.9, 1.4); // escapes
    }
    const wheel = new THREE.CylinderGeometry(0.7, 0.7, 0.55, 12).rotateZ(Math.PI / 2);
    r.wheels = [];
    for (const z of [2.7, -1.2, -4]) {
      for (const x of [-1.5, 1.5]) {
        const w = new THREE.Mesh(wheel, dark);
        w.position.set(x, 0.7, z);
        g.add(w);
        r.wheels.push(w);
      }
    }
    g.rotation.order = "YXZ";
    r.paint = [red, white, dark, chrome, lamp, neon];
    for (const m of r.paint) m.transparent = true;
    return keep(r, g);
  }

  function pad(r, s) {
    const g = new THREE.Group(),
      mat = basic(0x45fff0, { transparent: true, opacity: 0.85 }),
      h = along(s).h;
    for (let k = 0; k < 3; k++) {
      const at = along(s + k * 1.8),
        chevron = new THREE.Group();
      for (const side of [-1, 1]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.5), mat);
        bar.position.set(side * 1.05, 0, 0);
        bar.rotation.y = side * 0.6;
        chevron.add(bar);
      }
      chevron.position.set(at.x, floor(at.x, at.z) + 0.22, at.z);
      chevron.rotation.y = h;
      g.add(chevron);
    }
    const mid = along(s + 1.8);
    r.pads.push({ x: mid.x, z: mid.z, used: false, g });
    keep(r, g);
  }

  function driveTruck(r, dt) {
    const gap = r.progress - r.tail;
    // empuja siempre, pero no desaparece si vas muy adelante ni es imposible si vas pegado
    let v = Math.min(18.5, 7 + r.chase * 1.5);
    if (gap > 60) v = 26;
    else if (gap < 12) v *= 0.82;
    r.chase += dt;
    if (r.chase > 1.8) r.tail = Math.min(length, r.tail + v * dt);
    const at = along(r.tail),
      ahead = along(r.tail + 3),
      y = floor(at.x, at.z);
    r.truck.position.set(at.x, y, at.z);
    r.truck.rotation.y = at.h;
    r.truck.rotation.x = -Math.atan2(floor(ahead.x, ahead.z) - y, 3);
    for (const w of r.wheels) w.rotation.x += (v * dt) / 0.7;
    // si el camión queda entre la cámara y tú, se vuelve transparente para no taparte
    const solid = flat(at, cam.position) < 11 ? 0.28 : 1;
    for (const m of r.paint) m.opacity = solid;
    if (r.chase > 1.8 && r.tail > r.progress - 5 && flat(at, inCar.g.position) < 7.5) return true;
    if (gap < 22) shake = Math.max(shake, 0.12);
    return false;
  }

  const downhill = {
    car: true,
    groove: true,
    start(r) {
      r.props = [];
      r.pads = [];
      r.i = 1;
      r.count = 3.2;
      r.progress = 0;
      r.tail = -24;
      r.chase = 0;
      r.t = 0;
      r.truck = truck(r);
      r.flag = pillar(r, 0x45fff0, 6);
      moveTo(r.flag, ROUTE[1]);
      // los impulsos van solo donde queda recta por delante, nunca justo antes de una curva
      for (const [k, at] of [[1, 0.15], [6, 0.1], [6, 0.6], [8, 0.1], [8, 0.55]]) pad(r, LEGS[k].from + LEGS[k].d * at);
      const s = ROUTE[0],
        h = LEGS[0].h,
        y = floor(s.x, s.z);
      inCar.g.position.set(s.x, y, s.z);
      inCar.y = inCar.gy = y;
      inCar.vy = inCar.vx = inCar.vz = 0;
      inCar.up = false;
      inCar.h = h;
      inCar.g.rotation.y = h;
      camA = face = h;
      const back = along(r.tail);
      r.truck.position.set(back.x, floor(back.x, back.z), back.z);
      r.truck.rotation.y = h;
      setDest(ROUTE[1].x, ROUTE[1].z, "La Gran Bajada");
    },
    update(r, dt) {
      if (!inCar || inCar.dead) return ACTS.abort("Te quedaste sin vehículo");
      r.t += dt;
      bob(r.flag, r.t);
      if (r.count > 0) {
        const before = Math.ceil(r.count);
        r.count -= dt;
        r.clock = 0;
        inCar.vx = inCar.vz = 0;
        if (Math.ceil(r.count) !== before) sfx(r.count <= 0 ? [900, 1300] : [500]);
        r.status = r.count > 0 ? "Salida en " + Math.ceil(r.count) : "¡Corre!";
        return;
      }
      const car = inCar.g.position,
        leg = LEGS[r.i - 1],
        k = ((car.x - leg.a.x) * (leg.b.x - leg.a.x) + (car.z - leg.a.z) * (leg.b.z - leg.a.z)) / (leg.d * leg.d);
      r.progress = Math.max(r.progress, leg.from + clamp(k, 0, 1) * leg.d);
      for (const p of r.pads)
        if (!p.used && flat(car, p) < 4.5 && carH(inCar) < 0.6) {
          p.used = true;
          p.g.visible = false;
          inCar.boostT = Math.max(inCar.boostT || 0, 1.4);
          inCar.vx += Math.sin(inCar.h) * 6;
          inCar.vz += Math.cos(inCar.h) * 6;
          info.pads++;
          flt("¡Impulso!", car.x, car.y + 3.4, car.z, "#45fff0");
          sfx([500, 900, 1400]);
        }
      if (flat(car, ROUTE[r.i]) < 12) {
        r.i++;
        sfx([800, 1100]);
        if (r.i >= ROUTE.length) return ACTS.finish(r.clock);
        moveTo(r.flag, ROUTE[r.i]);
        setDest(ROUTE[r.i].x, ROUTE[r.i].z, "La Gran Bajada");
      }
      if (driveTruck(r, dt)) {
        info.caught++;
        shake = 0.8;
        HUD.vibrate(120);
        return ACTS.abort("¡El camión te alcanzó!");
      }
      const gap = Math.max(0, Math.round(r.progress - r.tail - 5));
      r.status = Math.round(length - r.progress) + " m · camión a " + gap + " m · " + r.clock.toFixed(1) + " s";
      if (r.clock > 120) return ACTS.abort("Se acabó el tiempo");
    },
    stop: clean,
  };

  /* los marcadores aparecen cuando la zona ya está construida */
  let ready = false;
  const build = CITY.build;
  CITY.build = async function () {
    const out = await build.apply(this, arguments);
    if (!ready) {
      ready = true;
      ACTS.add({ id: "taxi", n: "Taxi exprés", kind: "Taxi", at: [-720, -30], road: true, unit: "pts", medals: [500, 1200, 2200], play: taxi,
        how: "Para junto al pasajero y llévalo rápido. Derrapar y saltar da propina." });
      ACTS.add({ id: "bajada", n: "La Gran Bajada", kind: "Persecución", at: [-960, 90], road: true, unit: "s", low: true, medals: [44, 35, 29], play: downhill,
        how: "Baja la colina hasta el puente sin que te alcance el camión." });
    }
    return out;
  };

  return { info, ROUTE, along, get length() { return length; } };
})();
