/* Ciudad Neón · retos opcionales con medallas y récords.
   Cada reto es una entrada de LIST: dónde está su marcador, cómo empieza, qué hace
   cada cuadro y cómo se puntúa. Nada es obligatorio y solo hay uno en marcha a la vez.
   Medallas y récords se guardan en PROG.med y PROG.rec (dentro del formato v7). */
const ACTS = (() => {
  const PRIZE = [0, 200, 350, 600]; // pago la primera vez que se gana cada medalla
  const REPEAT = 60; // mejorar la propia marca sin medalla nueva
  const MEDAL = ["sin medalla", "bronce", "plata", "oro"];
  const MCOLOR = ["#cfd6ee", "#e29a5b", "#dfe8f5", "#ffd33d"];

  let run = null;
  let quitArm = 0;

  /* ---------- utilidades ---------- */
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const secs = (v) => v.toFixed(1) + " s";
  const show = (a, v) => (a.unit === "s" ? secs(v) : a.unit === "m" ? Math.round(v) + " m" : Math.round(v) + " " + a.unit);
  const basic = (color, extra) => new THREE.MeshBasicMaterial(Object.assign({ color }, extra));
  const glass = (color, opacity) => basic(color, { transparent: true, opacity, depthWrite: false });

  /* sitio libre en tierra cerca de (x,z); road: permite el arroyo (retos en vehículo) */
  function openSpot(x, z, road) {
    for (let r = 0; r < 24; r += 1)
      for (let i = 0; i < 12; i++) {
        const px = x + Math.sin(i * 0.5236) * r,
          pz = z + Math.cos(i * 0.5236) * r;
        if (blocked(px, pz) || water(px, pz)) continue;
        if (!road && isRoad(px, pz)) continue;
        if (!road && (overlaps(px + 2, pz, 0.8, 0) || overlaps(px - 2, pz, 0.8, 0))) continue;
        return { x: px, z: pz };
      }
    return { x, z };
  }

  /* plataforma temporal: se dibuja y colisiona solo mientras dura el reto */
  const added = [];
  const bodies = [];
  function mesh(geometry, material, x, y, z) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    scene.add(m);
    added.push(m);
    return m;
  }
  function platform(x, z, top, w, d, color) {
    mesh(new THREE.BoxGeometry(w, 0.5, d), new THREE.MeshLambertMaterial({ color: 0x232847 }), x, top - 0.26, z);
    const edge = basic(color);
    for (const s of [-1, 1]) {
      mesh(new THREE.BoxGeometry(w, 0.1, 0.12), edge, x, top - 0.03, z + s * (d / 2 - 0.06));
      mesh(new THREE.BoxGeometry(0.12, 0.1, d), edge, x + s * (w / 2 - 0.06), top - 0.03, z);
    }
    const box = addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, top);
    box.y0 = top - 0.5;
    bodies.push(box);
    return { x, z, top, w, d };
  }
  function removeBox(box) {
    let i = boxes.indexOf(box);
    if (i >= 0) boxes.splice(i, 1);
    for (const cell of BG.values()) {
      i = cell.indexOf(box);
      if (i >= 0) cell.splice(i, 1);
    }
  }
  function clearScene() {
    for (const m of added) {
      scene.remove(m);
      m.traverse((o) => o.geometry && o.geometry.dispose());
    }
    added.length = 0;
    for (const b of bodies) removeBox(b);
    bodies.length = 0;
  }

  function teleport(x, y, z, look) {
    resetPS(y);
    player.position.set(x, y, z);
    PS.vx = PS.vz = PS.vy = 0;
    if (look !== undefined) {
      face = camA = look;
      player.rotation.y = look;
    }
    camY = y;
    cam.position.set(x - 9 * Math.sin(camA), y + 5, z - 9 * Math.cos(camA));
    stamina = 100;
    tired = false;
  }
  const standingOn = (p) =>
    PS.gr && !inCar && Math.abs(player.position.y - p.top) < 0.4 && Math.abs(player.position.x - p.x) < p.w / 2 + 0.3 && Math.abs(player.position.z - p.z) < p.d / 2 + 0.3;
  const headingTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

  const beaconMat = glass(0xb26bff, 0.32);
  function beacon(x, z, y, radius) {
    return mesh(new THREE.CylinderGeometry(radius || 2.6, radius || 2.6, 12, 16, 1, true), beaconMat, x, (y || 0) + 6, z);
  }

  /* ---------- parkour ---------- */
  /* plataforma: [x, z, altura, ancho, fondo, punto de control] relativos al centro
     obstáculo: [x, z, altura de la base, ancho, alto, fondo, eje, recorrido, velocidad, fase] */
  const COURSE_A = {
    plat: [
      [-14, -14, 8, 4, 4, 1], [-8, -14, 8.6, 3, 3], [-2.5, -14, 9.4, 2.8, 2.8], [3, -14, 9.4, 3, 3], [9, -12.5, 10, 3, 3],
      [14, -8, 10.4, 4, 4, 1], [14, -2, 11.2, 2.8, 2.8], [14, 3.5, 12, 2.8, 2.8], [14, 9, 12, 2.8, 2.8],
      [9, 14, 12, 4, 4, 1], [2, 14, 12, 6, 2.6], [-6, 14, 12, 6, 2.6], [-12.5, 13, 12.8, 3, 3], [-14, 6.5, 13.4, 4, 4],
    ],
    moving: [
      [2, 14, 12, 0.5, 0.8, 0.5, "z", 1.8, 1.7, 0], [-6, 14, 12, 0.5, 0.8, 0.5, "z", 1.8, 2.1, 2],
    ],
  };
  const COURSE_B = {
    plat: [
      [-15, -15, 9, 4, 4, 1], [-8.5, -15, 9.8, 2.4, 2.4], [-3, -13, 10.8, 2.2, 2.2], [2.5, -15, 11.6, 2.2, 2.2],
      [8, -13, 11.6, 2, 2], [14, -13, 12, 4, 4, 1], [15, -6.5, 12, 3.4, 3.4], [15, -1.5, 12.8, 2, 2], [13, 3.5, 13.4, 2, 2],
      [13, 8.5, 14, 2, 2], [14, 14, 14.4, 4, 4, 1], [6.5, 14, 14.4, 7, 2.2], [-2, 14, 14.4, 6, 2.2], [-8.5, 12, 15.2, 2, 2],
      [-14, 14, 15.8, 4, 4, 1], [-14, 8, 16.6, 2, 2], [-10.5, 3.5, 17.4, 2, 2], [-5, 1, 17.8, 4, 4],
    ],
    moving: [
      [14, 1, 12.6, 1.2, 2.4, 0.4, "x", 3.2, 1.9, 0], [6.5, 14, 14.4, 0.45, 0.8, 0.45, "z", 1.7, 2.4, 1],
      [4.5, 14, 14.4, 0.45, 0.8, 0.45, "z", 1.7, 2.4, 4], [-2, 14, 14.4, 0.45, 0.8, 0.45, "z", 1.7, 2.9, 2],
    ],
  };

  function parkour(course, cx, cz) {
    return {
      start(r) {
        r.plats = course.plat.map(([x, z, h, w, d, cp], i) =>
          platform(cx + x, cz + z, h, w, d, i === course.plat.length - 1 ? 0xffd33d : cp ? 0x45fff0 : 0xff4fd8),
        );
        r.cp = new Set(course.plat.map((p, i) => (p[5] ? i : -1)).filter((i) => i >= 0));
        r.last = 0;
        r.reached = 1;
        r.fails = 0;
        r.moving = course.moving.map(([x, z, h, w, hh, d, axis, amp, speed, phase]) => ({
          m: mesh(new THREE.BoxGeometry(w, hh, d), basic(0xff5a3c), cx + x, h + hh / 2, cz + z),
          x: cx + x, z: cz + z, h, w, hh, d, axis, amp, speed, phase,
        }));
        const end = r.plats[r.plats.length - 1];
        r.flag = beacon(end.x, end.z, end.top, 1.4);
        this.respawn(r);
      },
      respawn(r) {
        const p = r.plats[r.last],
          next = r.plats[Math.min(r.last + 1, r.plats.length - 1)];
        teleport(p.x, p.top, p.z, headingTo(p, next));
      },
      update(r, dt) {
        const p = player.position;
        for (const o of r.moving) {
          const v = Math.sin(r.clock * o.speed + o.phase) * o.amp;
          o.m.position.x = o.x + (o.axis === "x" ? v : 0);
          o.m.position.z = o.z + (o.axis === "z" ? v : 0);
          if (
            Math.abs(p.x - o.m.position.x) < o.w / 2 + 0.4 &&
            Math.abs(p.z - o.m.position.z) < o.d / 2 + 0.4 &&
            p.y < o.h + o.hh &&
            p.y + 2.2 > o.h
          ) {
            r.fails++;
            sfx([300, 180]);
            flt("¡Golpe!", p.x, p.y + 3, p.z, "#ff6a6a");
            this.respawn(r);
            return;
          }
        }
        for (let i = 0; i < r.plats.length; i++)
          if (standingOn(r.plats[i])) {
            r.reached = Math.max(r.reached, i + 1);
            if (r.cp.has(i) && i > r.last) {
              r.last = i;
              sfx([800, 1100]);
              flt("Punto de control", p.x, p.y + 3, p.z, "#45fff0");
            }
            if (i === r.plats.length - 1) return finish(r.clock);
          }
        if (p.y < r.plats[r.last].top - 4.5 || PS.swim) {
          r.fails++;
          sfx([300, 200]);
          this.respawn(r);
        }
        r.status = r.reached + "/" + r.plats.length + " · " + secs(r.clock) + (r.fails ? " · caídas " + r.fails : "");
      },
    };
  }

  /* ---------- salto de precisión ---------- */
  const PRECISE = [
    [-14, -6, 9, 5, 5], [-8, -6, 9.4, 3.6, 3.6], [-1, -6, 9.4, 3.6, 3.6], [4.5, -2, 10.4, 3.6, 3.6], [4.5, 4.5, 8.8, 3.6, 3.6], [-3, 6, 9.6, 3.6, 3.6],
  ];
  function precision(cx, cz) {
    return {
      start(r) {
        r.plats = PRECISE.map(([x, z, h, w, d], i) => {
          const p = platform(cx + x, cz + z, h, w, d, i ? 0xffd33d : 0x45fff0);
          if (i)
            [1.5, 0.95, 0.4].forEach((radius, k) =>
              mesh(new THREE.CircleGeometry(radius, 24).rotateX(-Math.PI / 2), basic(k % 2 ? 0xffffff : 0xff4fd8), p.x, p.top + 0.01 + 0.004 * k, p.z),
            );
          return p;
        });
        r.i = 1;
        r.score = 0;
        r.wait = 0;
        this.respawn(r);
      },
      respawn(r) {
        const p = r.plats[r.i - 1];
        teleport(p.x, p.top, p.z, headingTo(p, r.plats[r.i]));
      },
      next(r) {
        r.i++;
        if (r.i >= r.plats.length) return finish(r.score);
      },
      update(r) {
        const p = player.position,
          target = r.plats[r.i];
        if (standingOn(target)) {
          const d = flat(p, target),
            points = Math.round(clamp(100 - Math.max(0, d - 0.3) * 55, 10, 100));
          r.score += points;
          sfx(points > 80 ? [700, 1050, 1400] : [600, 800]);
          flt("+" + points, p.x, p.y + 3, p.z, points > 80 ? "#ffd33d" : "#45fff0");
          this.next(r);
          return;
        }
        if (p.y < Math.min(target.top, r.plats[r.i - 1].top) - 3.5 || PS.swim) {
          flt("Fallaste · 0", p.x, p.y + 3, p.z, "#ff6a6a");
          sfx([300, 200]);
          // pasa al siguiente blanco, saliendo desde el que no alcanzó
          this.next(r);
          if (run === r) this.respawn(r);
          return;
        }
        r.status = "Blanco " + r.i + "/" + (r.plats.length - 1) + " · " + r.score + " pts";
      },
    };
  }

  /* ---------- carrera contra el rival fantasma ---------- */
  const CIRCUIT = [
    [-90, 30], [30, 30], [30, -90], [-90, -90], [-90, 30],
  ];
  const LEGS = [];
  let circuitLength = 0;
  for (let i = 1; i < CIRCUIT.length; i++) {
    const [ax, az] = CIRCUIT[i - 1],
      [bx, bz] = CIRCUIT[i],
      length = Math.hypot(bx - ax, bz - az);
    LEGS.push({ ax, az, bx, bz, length, from: circuitLength });
    circuitLength += length;
  }
  const along = (d) => {
    const leg = LEGS.find((l) => d <= l.from + l.length) || LEGS[LEGS.length - 1],
      k = clamp((d - leg.from) / leg.length, 0, 1);
    return { x: leg.ax + (leg.bx - leg.ax) * k, z: leg.az + (leg.bz - leg.az) * k, h: Math.atan2(leg.bx - leg.ax, leg.bz - leg.az) };
  };
  function ghostCar() {
    const g = new THREE.Group(),
      body = glass(0x45fff0, 0.45),
      light = glass(0xff4fd8, 0.7);
    for (const [w, h, d, y, z, m] of [
      [1.9, 0.5, 4.2, 0.65, 0, body], [1.6, 0.55, 1.9, 1.15, -0.2, body], [1.95, 0.08, 4.25, 0.36, 0, light],
    ]) {
      const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      part.position.set(0, y, z);
      g.add(part);
    }
    scene.add(g);
    added.push(g);
    return g;
  }
  const race = {
    car: true,
    start(r) {
      r.marks = [];
      for (let d = 60; d < circuitLength; d += 60) r.marks.push(along(d));
      r.marks.push(along(circuitLength));
      r.i = 0;
      r.count = 3.2;
      r.ghost = ghostCar();
      r.gd = 0;
      r.flag = beacon(r.marks[0].x, r.marks[0].z, spanAt(r.marks[0].x, r.marks[0].z), 4);
      const s = along(0);
      // uno junto al otro, a lados opuestos de la línea de salida
      inCar.g.position.set(s.x + 2.5 * Math.cos(s.h), 0, s.z - 2.5 * Math.sin(s.h));
      inCar.h = s.h;
      inCar.vx = inCar.vz = 0;
      camA = face = s.h;
      r.ghost.position.set(s.x - 2.5 * Math.cos(s.h), 0, s.z + 2.5 * Math.sin(s.h));
      r.ghost.rotation.y = s.h;
      setDest(r.marks[0].x, r.marks[0].z, "Carrera");
    },
    update(r, dt) {
      if (!inCar || inCar.dead) return abort("Te bajaste del vehículo");
      if (r.count > 0) {
        const before = Math.ceil(r.count);
        r.count -= dt;
        r.clock = 0;
        inCar.vx = inCar.vz = 0;
        if (Math.ceil(r.count) !== before) sfx(r.count <= 0 ? [900, 1300] : [500]);
        r.status = r.count > 0 ? "Salida en " + Math.ceil(r.count) : "¡Ya!";
        return;
      }
      r.gd = Math.min(circuitLength, r.gd + (circuitLength / this.pace) * dt);
      const g = along(r.gd);
      r.ghost.position.set(g.x - 2.5 * Math.cos(g.h), spanAt(g.x, g.z), g.z + 2.5 * Math.sin(g.h));
      r.ghost.rotation.y = g.h;
      const mark = r.marks[r.i];
      if (flat(inCar.g.position, mark) < 8) {
        r.i++;
        sfx([800, 1100]);
        if (r.i >= r.marks.length) return finish(r.clock);
        const next = r.marks[r.i];
        r.flag.position.set(next.x, 6 + spanAt(next.x, next.z), next.z);
        setDest(next.x, next.z, "Carrera");
      }
      const done = r.i ? 60 * r.i : 0,
        lead = Math.round(Math.max(done, done + 60 - flat(inCar.g.position, r.marks[r.i])) - r.gd);
      r.status = "Control " + r.i + "/" + r.marks.length + " · " + secs(r.clock) + " · " + (lead >= 0 ? "+" : "−") + Math.abs(lead) + " m";
      if (r.clock > 90) return abort("Se acabó el tiempo");
    },
    pace: 38,
  };

  /* ---------- acrobacias con vehículo ---------- */
  const stunts = {
    car: true,
    start(r) {
      r.score = 0;
      r.time = 75;
    },
    update(r, dt) {
      r.time -= dt;
      if (r.time <= 0) return finish(r.score);
      if (!inCar) r.status = "¡Sube a un vehículo! · " + Math.ceil(r.time) + " s";
      else r.status = Math.round(r.score) + " pts · " + Math.ceil(r.time) + " s";
    },
    /* lo llama STUNTS al cerrar un derrape o aterrizar un salto */
    add(r, points) {
      r.score += points;
    },
  };

  /* ---------- galería de tiro ---------- */
  function target(friend) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), basic(0x30385c));
    post.position.y = 0.7;
    g.add(post);
    const colors = friend ? [0x3fa9ff, 0xffffff, 0x3fa9ff] : [0xff4fd8, 0xffffff, 0xff4fd8];
    [0.75, 0.48, 0.22].forEach((radius, i) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.08 + 0.03 * i, 20).rotateX(Math.PI / 2), basic(colors[i]));
      disc.position.y = 1.8;
      g.add(disc);
    });
    scene.add(g);
    added.push(g);
    return g;
  }
  const gallery = {
    licensed: true,
    start(r) {
      // se presta la pistola (munición ilimitada); al terminar vuelve lo que llevabas
      r.kit = { owned: OWN[0], cur };
      OWN[0] = true;
      cur = 0;
      gunLook();
      r.time = 45;
      r.score = 0;
      r.spawn = 0.6;
      const best = r.a.aim;
      teleport(r.a.x, 0, r.a.z, best);
      r.slots = [-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].map((offset, i) => {
        const a = best + offset,
          d = i % 2 ? 10 : 14;
        return { x: r.a.x + Math.sin(a) * d, z: r.a.z + Math.cos(a) * d, t: null };
      });
    },
    update(r, dt) {
      r.time -= dt;
      if (r.time <= 0) return finish(r.score);
      if (flat(player.position, r.a) > 7 || inCar) return abort("Saliste de la galería");
      r.spawn -= dt;
      const free = r.slots.filter((s) => !s.t);
      if (r.spawn <= 0 && free.length > 2) {
        const s = free[(RAND0() * free.length) | 0],
          friend = RAND0() < 0.2,
          g = target(friend);
        g.position.set(s.x, 0, s.z);
        g.rotation.y = Math.atan2(r.a.x - s.x, r.a.z - s.z);
        s.t = { g, friend, life: friend ? 2.4 : 3, age: 0 };
        r.spawn = r.time < 20 ? 0.55 : 0.8;
        tone(700, 900, 0.07, "square", 0.02);
      }
      for (const s of r.slots)
        if (s.t) {
          s.t.age += dt;
          s.t.g.scale.y = Math.min(1, s.t.age * 6);
          if (s.t.age > s.t.life) drop(s);
        }
      r.status = r.score + " pts · " + Math.ceil(r.time) + " s";
    },
    shot(r, x1, y1, z1, x2, y2, z2) {
      const dx = x2 - x1,
        dy = y2 - y1,
        dz = z2 - z1,
        len = dx * dx + dy * dy + dz * dz || 1;
      for (const s of r.slots) {
        if (!s.t) continue;
        const k = clamp(((s.x - x1) * dx + (1.8 - y1) * dy + (s.z - z1) * dz) / len, 0, 1),
          miss = Math.hypot(x1 + dx * k - s.x, y1 + dy * k - 1.8, z1 + dz * k - s.z);
        if (miss > 0.85) continue;
        const points = s.t.friend ? -150 : miss < 0.25 ? 150 : 100;
        r.score = Math.max(0, r.score + points);
        AIM.hitT = 0.13;
        sfx(points > 0 ? [880, 1320] : [220, 150]);
        flt(s.t.friend ? "¡Ese era azul! −150" : "+" + points, s.x, 3.2, s.z, points > 0 ? "#45fff0" : "#ff6a6a");
        drop(s);
        return;
      }
    },
    /* disparo sin apuntar: se orienta al blanco rosa más centrado */
    assist(r, from, heading) {
      let best = null,
        angle = 0.5;
      for (const s of r.slots) {
        if (!s.t || s.t.friend) continue;
        const to = Math.atan2(s.x - from.x, s.z - from.z),
          off = Math.abs(wrap(to - heading));
        if (off < angle) {
          angle = off;
          best = to;
        }
      }
      return best;
    },
    stop(r) {
      OWN[0] = r.kit.owned;
      cur = r.kit.cur;
      gunLook();
    },
  };
  function drop(slot) {
    const g = slot.t.g;
    scene.remove(g);
    g.traverse((o) => o.geometry && o.geometry.dispose());
    const i = added.indexOf(g);
    if (i >= 0) added.splice(i, 1);
    slot.t = null;
  }

  /* ---------- oleadas ---------- */
  const WAVES = [2, 3, 4, 5, 6];
  function foe(r, i, n) {
    const angle = r.turn + (i / n) * 6.283,
      spot = freeNear(r.a.x + Math.sin(angle) * 15, r.a.z + Math.cos(angle) * 15),
      f = { g: human(0x9c1b35, 0x111111), dead: false, t: 0 };
    spawnEnemy(f);
    f.g.position.set(spot.x, 0, spot.z);
    f.home = { x: spot.x, z: spot.z };
    f.tx = spot.x;
    f.tz = spot.z;
    f.tmp = true; // no reaparece al caer
    f.story = true; // no huye
    f.arena = true;
    f.hp = 55 + 5 * r.wave;
    enemies.push(f);
    provoke(f, player.position.x, player.position.z, 6);
    return f;
  }
  const waves = {
    licensed: true,
    start(r) {
      r.wave = 0;
      r.rest = 3;
      r.foes = [];
      r.turn = RAND0() * 6.28;
      r.ring = mesh(new THREE.RingGeometry(27.4, 28, 48).rotateX(-Math.PI / 2), glass(0xff5a3c, 0.55), r.a.x, 0.15, r.a.z);
      teleport(r.a.x, 0, r.a.z);
      hp = Math.max(hp, 100);
    },
    update(r, dt) {
      if (flat(pp(), r.a) > 28) return r.wave > 1 ? finish(r.wave - 1) : abort("Saliste de la zona");
      const alive = r.foes.filter((f) => !f.dead).length;
      if (!alive) {
        if (r.rest <= 0) {
          // oleada superada
          if (r.wave >= WAVES.length) return finish(r.wave);
          r.rest = 4;
          hp = Math.min(100, hp + 25);
          addAmmo(0.2);
          flt("Oleada " + r.wave + " superada", r.a.x, 4, r.a.z, "#7dff8a");
          sfx([523, 784, 1047]);
        }
        r.rest -= dt;
        if (r.rest <= 0) {
          const n = WAVES[r.wave];
          r.wave++;
          r.foes = [];
          for (let i = 0; i < n; i++) r.foes.push(foe(r, i, n));
          banner("Oleada " + r.wave + "/" + WAVES.length, n + " rivales", "#ff5a3c");
        }
        r.status = "Prepárate · oleada " + (r.wave + 1) + " en " + Math.max(1, Math.ceil(r.rest)) + " s";
        return;
      }
      r.rest = 0;
      r.status = "Oleada " + r.wave + "/" + WAVES.length + " · quedan " + alive;
    },
    /* al caer, cuentan las oleadas ya superadas */
    death(r) {
      const cleared = r.foes.some((f) => !f.dead) ? r.wave - 1 : r.wave;
      if (cleared > 0) finish(cleared);
      else abort("Caíste en la primera oleada");
    },
    stop(r) {
      for (const f of r.foes) {
        const i = enemies.indexOf(f);
        if (i >= 0 && !f.dead) {
          scene.remove(f.g);
          enemies.splice(i, 1);
        }
      }
    },
  };

  /* ---------- rastreo de señales ---------- */
  const SIGNALS = [
    [-12, 96], [48, 132], [-96, 60], [-72, -12], [48, -48], [96, 36],
  ];
  const hunt = {
    start(r) {
      r.left = SIGNALS.map(([x, z]) => {
        const s = openSpot(x, z);
        const light = beacon(s.x, s.z, 0, 1.6);
        light.visible = false;
        const gem = mesh(new THREE.OctahedronGeometry(0.7), basic(0xb26bff), s.x, 1.6, s.z);
        gem.visible = false;
        return { x: s.x, z: s.z, light, gem };
      });
    },
    update(r, dt) {
      const p = pp();
      let near = 1e9;
      for (let i = r.left.length - 1; i >= 0; i--) {
        const s = r.left[i],
          d = flat(p, s);
        s.light.visible = s.gem.visible = d < 28;
        s.gem.rotation.y += 2 * dt;
        if (d < 3.2 && (p.y || 0) < 4) {
          s.light.visible = s.gem.visible = false;
          r.left.splice(i, 1);
          sfx([700, 950, 1300]);
          flt("Señal " + (SIGNALS.length - r.left.length) + "/" + SIGNALS.length, s.x, 3, s.z, "#d9b3ff");
        } else near = Math.min(near, d);
      }
      if (!r.left.length) return finish(r.clock);
      if (r.clock > 180) return abort("La señal se perdió");
      const heat = near < 28 ? "¡la ves!" : near < 55 ? "caliente" : near < 95 ? "tibia" : "fría";
      r.status = "Señales " + (SIGNALS.length - r.left.length) + "/" + SIGNALS.length + " · " + heat + " · " + secs(r.clock);
    },
  };

  /* ---------- catálogo ---------- */
  /* medals: [bronce, plata, oro]; low: gana el número más bajo */
  const LIST = [
    { id: "pk1", n: "Neón Alto", kind: "Parkour", at: [-14, -3], unit: "s", low: true, medals: [75, 50, 36], play: parkour(COURSE_A, 0, 0),
      how: "Cruza las plataformas hasta la dorada. Si caes, vuelves al último control." },
    { id: "pk2", n: "Torres de la Laguna", kind: "Parkour", at: [-166, 108], unit: "s", low: true, medals: [110, 75, 52], play: parkour(COURSE_B, -180, 120),
      how: "Más alto y con barras móviles: espera tu momento." },
    { id: "prec", n: "Salto de precisión", kind: "Precisión", at: [118, 38], unit: "pts", medals: [180, 300, 420], play: precision(120, 30),
      how: "Cae lo más al centro posible de cada diana." },
    { id: "race", n: "Circuito Centro", kind: "Carrera", at: [-90, 30], road: true, unit: "s", low: true, medals: [50, 40, 33], play: race,
      how: "Llega en coche o moto y vence al rival fantasma." },
    { id: "stunt", n: "Show de acrobacias", kind: "Acrobacias", at: [162, 100], road: true, unit: "pts", medals: [700, 1800, 3500], play: stunts,
      how: "75 segundos para derrapar y saltar. Encadena para multiplicar." },
    { id: "range", n: "Galería del Parque", kind: "Tiro", at: [0, -4], aim: 4.712, unit: "pts", medals: [900, 1700, 2600], play: gallery,
      how: "45 segundos. Dispara a las dianas rosas, nunca a las azules." },
    { id: "wave", n: "Oleadas del Patio", kind: "Supervivencia", at: [-90, -120], unit: "oleadas", medals: [2, 3, 5], play: waves,
      how: "Resiste cinco oleadas sin salir del círculo." },
    { id: "hunt", n: "Rastreo de señales", kind: "Búsqueda", at: [-30, 106], unit: "s", low: true, medals: [150, 105, 80], play: hunt,
      how: "Encuentra seis señales ocultas. El aviso dice si estás cerca." },
  ];

  /* ---------- marcadores ---------- */
  function mark(a, y) {
    const g = new THREE.Group(),
      ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.18, 6, 28), basic(0xb26bff)),
      gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), basic(0xd9b3ff)),
      tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 5, 18, 1, true), glass(0xb26bff, 0.16));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.3;
    gem.position.y = 4.2;
    tube.position.y = 2.5;
    g.add(ring, gem, tube);
    g.position.set(a.x, y, a.z);
    scene.add(g);
    a.g = g;
    a.gem = gem;
  }
  for (const a of LIST) {
    // los que miran en una dirección fija ya están medidos contra el escenario
    const s = a.aim === undefined ? openSpot(a.at[0], a.at[1], a.road) : { x: a.at[0], z: a.at[1] };
    a.x = s.x;
    a.z = s.z;
    mark(a, 0);
  }
  /* retos que se añaden desde otro archivo, cuando su zona ya está construida */
  function add(a) {
    a.x = a.at[0];
    a.z = a.at[1];
    mark(a, spanAt(a.x, a.z));
    LIST.push(a);
  }

  /* ---------- ciclo ---------- */
  const best = (a) => PROG.rec[a.id];
  const medalOf = (a, v) => a.medals.reduce((m, limit, i) => ((a.low ? v <= limit : v >= limit) ? i + 1 : m), 0);

  /* motivo por el que no se puede empezar ahora */
  function why(a) {
    if (hp <= 0 || PS.pk || PS.heli || inBoat) return "Ahora no";
    if (TUT.on) return "Termina o salta el tutorial primero";
    if (mis) return "Termina primero tu misión";
    if (stars > 0) return "Despista antes a la policía";
    if (a.play.car && !inCar) return "Ven en coche o en moto";
    if (!a.play.car && inCar) return "Baja del vehículo para este reto";
    return "";
  }

  function nearest() {
    const p = pp();
    // la altura se mide desde la calle: en Las Colinas el suelo está muy arriba
    if ((p.y || 0) - Math.max(0, spanAt(p.x, p.z, (p.y || 0) + 0.5)) > 2.5) return null;
    return LIST.find((a) => Math.hypot(a.x - p.x, a.z - p.z) < (inCar ? 4.5 : 3)) || null;
  }

  function begin(a) {
    const reason = why(a);
    if (reason) {
      msg(reason, 2000);
      return false;
    }
    run = { a, clock: 0, status: a.n };
    EVT.cur && !EVT.cur.done && evEnd();
    if (!a.play.groove) MUSIC.challenge(true); // si no, sigue la música de manejar
    a.play.start(run);
    banner(a.n, a.how, "#b26bff");
    sfx([523, 659, 784]);
    paint();
    return true;
  }

  function close() {
    const r = run;
    if (!r) return null;
    run = null;
    if (r.a.play.stop) r.a.play.stop(r);
    clearScene();
    MUSIC.challenge(false);
    if (r.a.id === "race") clearDest();
    paint();
    return r;
  }

  /* las plataformas quedan en el aire: al terminar se vuelve al marcador */
  function goBack(r) {
    if (r.plats && hp > 0) teleport(r.a.x, 0, r.a.z);
  }

  function finish(value) {
    const r = close();
    if (!r) return;
    const a = r.a,
      before = best(a),
      record = before === undefined || (a.low ? value < before : value > before),
      medal = medalOf(a, value),
      had = PROG.med[a.id] || 0;
    let prize = 0;
    for (let m = had + 1; m <= medal; m++) prize += PRIZE[m];
    if (!prize && record && before !== undefined) prize = REPEAT;
    if (record) PROG.rec[a.id] = Math.round(value * 10) / 10;
    if (medal > had) PROG.med[a.id] = medal;
    money += prize;
    goBack(r);
    banner(
      a.n + " · " + MEDAL[medal],
      show(a, value) + (record ? " · récord" : " · récord " + show(a, before)) + (prize ? " · +$" + prize : ""),
      MCOLOR[medal],
    );
    SOUND.reward(Math.max(1, medal));
    checkUnlocks();
    autoSoon();
  }

  function abort(reason) {
    const r = close();
    if (!r) return;
    goBack(r);
    msg(r.a.n + ": " + reason, 2400);
    sfx([300, 200, 120]);
  }

  /* botón de acción: empezar en un marcador */
  function use() {
    if (run) return false;
    const a = nearest();
    if (!a) return false;
    begin(a);
    return true;
  }

  /* barra del reto con su botón para abandonar */
  const bar = document.createElement("div");
  bar.id = "act";
  bar.innerHTML = '<span></span><button type="button" aria-label="Abandonar el reto">' + ICON("close") + "</button>";
  document.getElementById("feed").appendChild(bar);
  bar.querySelector("button").addEventListener("click", () => {
    if (performance.now() - quitArm < 2500) abort("abandonado");
    else {
      quitArm = performance.now();
      msg("Toca otra vez para abandonar", 2000);
    }
  });
  let shown = "";
  function paint() {
    const text = run ? run.a.kind + " · " + run.status : "";
    if (text === shown) return;
    shown = text;
    bar.firstChild.textContent = text;
    bar.classList.toggle("on", !!run);
  }

  function update(dt) {
    for (const a of LIST) {
      a.g.visible = !run && Math.abs(a.x - cam.position.x) < 150 && Math.abs(a.z - cam.position.z) < 150;
      if (a.g.visible) a.gem.rotation.y += 2 * dt;
    }
    if (!run) return;
    if (hp <= 0) {
      if (run.a.play.death) run.a.play.death(run);
      else abort("Caíste");
      return;
    }
    if (PS.pk || PS.heli) return abort("Saliste del reto");
    if (stars > 0 && !run.a.play.licensed) heat = 0;
    run.clock += dt;
    run.a.play.update(run, dt);
    paint();
  }

  /* ficha de un reto para el mapa y el panel de progreso */
  const summary = (a) => ({
    id: a.id,
    n: a.n,
    kind: a.kind,
    x: a.x,
    z: a.z,
    medal: PROG.med[a.id] || 0,
    best: best(a) === undefined ? "" : show(a, best(a)),
    goal: show(a, a.medals[2]),
  });

  return {
    LIST,
    update,
    use,
    add,
    abort,
    nearest,
    begin,
    finish,
    summary,
    medalName: (m) => MEDAL[m],
    get run() {
      return run;
    },
    busy: () => !!run,
    licensed: () => !!(run && run.a.play.licensed),
    shot(...segment) {
      if (run && run.a.play.shot) run.a.play.shot(run, ...segment);
    },
    assist: (from, heading) => (run && run.a.play.assist ? run.a.play.assist(run, from, heading) : null),
    stuntPoints(points) {
      if (run && run.a.play.add) run.a.play.add(run, points);
    },
  };
})();
