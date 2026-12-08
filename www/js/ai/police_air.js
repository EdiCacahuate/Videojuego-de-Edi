/* Ciudad Neón · policía aérea.
   Con 3 estrellas o más llega un helicóptero (dos con 5). Mientras te ve, la búsqueda no
   baja, así que subirse a una azotea ya no basta. Cómo escapar: meterse a un edificio,
   ponerse bajo un paso elevado, tapar la línea de visión con un edificio alto o derribarlo.
   Desde 4 estrellas dispara, siempre avisando con un láser que se puede esquivar.
   Solo consulta las cajas de colisión y los pasos elevados: sirve con cualquier mapa. */
const AIRCOPS = (() => {
  const CFG = {
    from: 3, // estrellas para el primer helicóptero
    pair: 5, // estrellas para el segundo
    gun: 4, // estrellas desde las que dispara
    range: 55, // distancia horizontal de visión
    speed: 30,
    orbit: 15,
    hp: 260,
    respawn: 40, // segundos para que llegue el relevo tras derribarlo
    aim: 1.1, // aviso antes de disparar
    every: 4.2,
  };
  const units = [];
  const info = { spawned: 0, downed: 0, shots: 0, hits: 0, seen: false, cover: "" };
  let wait = 0,
    said = -99,
    wasSeen = false,
    sound = null;

  const WHITE = 0xe9eef7,
    NAVY = 0x16213f,
    DARK = 0x0c0f1a,
    GLASS = 0x7fd8ff,
    STEEL = 0x8b93a8;

  /* ---------- modelo ---------- */
  function build() {
    const { round, ball, tube, ring, mesh } = SHAPES,
      g = new THREE.Group(),
      body = new THREE.Group();
    g.add(body);
    body.add(
      mesh([
        [ball(1.35, 18), NAVY, [0, 1.5, 0.4], [0, 0, 0], [1, 0.92, 1.55]],
        [ball(1.04, 16), GLASS, [0, 1.62, 1.55], [0, 0, 0], [1.02, 0.84, 1.1]],
        [round(2.5, 0.34, 2.9, 0.16), WHITE, [0, 1.26, 0.1]],
        [round(1.8, 0.7, 1.9, 0.3), NAVY, [0, 2.42, -0.15]],
        [tube(0.2, 0.46, 4.4, 10), NAVY, [0, 1.75, -3.35], [Math.PI / 2, 0, 0]],
        [round(0.14, 1.7, 0.9, 0.07), WHITE, [0, 2.45, -5.45], [0.35, 0, 0]],
        [round(2.1, 0.12, 0.6, 0.05), WHITE, [0, 1.75, -4.6]],
        [tube(0.12, 0.2, 0.7), STEEL, [0, 2.95, -0.1]],
        [tube(0.1, 0.1, 4.2), STEEL, [-1.25, 0.05, 0.25], [Math.PI / 2, 0, 0]],
        [tube(0.1, 0.1, 4.2), STEEL, [1.25, 0.05, 0.25], [Math.PI / 2, 0, 0]],
        [tube(0.06, 0.06, 1.15), STEEL, [-1.02, 0.55, 1.1], [0, 0, -0.45]],
        [tube(0.06, 0.06, 1.15), STEEL, [1.02, 0.55, 1.1], [0, 0, 0.45]],
        [tube(0.06, 0.06, 1.15), STEEL, [-1.02, 0.55, -0.7], [0, 0, -0.45]],
        [tube(0.06, 0.06, 1.15), STEEL, [1.02, 0.55, -0.7], [0, 0, 0.45]],
        [tube(0.34, 0.26, 0.4), DARK, [0, 0.4, 1.35]], // reflector
        [round(0.3, 0.24, 1.0, 0.08), DARK, [-1.3, 0.95, 0.9]], // arma
      ]),
      mesh(
        [
          [ring(1.36, 0.05), GLASS, [0, 1.38, 0.35], [Math.PI / 2, 0, 0], [1, 1.5, 1]],
          [ball(0.27), 0xfff3c4, [0, 0.22, 1.35]],
        ],
        true,
      ),
    );
    const rotor = new THREE.Group();
    rotor.position.y = 3.34;
    rotor.add(
      mesh([
        [round(11.6, 0.06, 0.36, 0.03), DARK],
        [round(0.36, 0.06, 11.6, 0.03), DARK],
        [tube(0.34, 0.34, 0.22), STEEL],
      ]),
    );
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(5.8, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }),
    );
    rotor.add(disc);
    body.add(rotor);
    const tail = new THREE.Group();
    tail.position.set(0.3, 2.1, -5.5);
    tail.add(mesh([[round(0.05, 1.9, 0.2, 0.02), DARK], [round(0.05, 0.2, 1.9, 0.02), DARK]]));
    body.add(tail);
    // luces de patrulla
    const lamp = (hex, x) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: hex }));
      m.position.set(x, 2.1, -1.2);
      body.add(m);
      return m;
    };
    // haz del reflector (cono) y mancha de luz en el suelo, con bordes que se desvanecen
    const additive = (opacity) =>
      new THREE.MeshBasicMaterial({
        color: 0xfff0c0,
        vertexColors: true,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      });
    /* con mezcla aditiva el negro no suma: el color por vértice hace de degradado */
    const fade = (geo, level) => {
      const at = geo.attributes.position,
        c = new Float32Array(at.count * 3);
      for (let i = 0; i < at.count; i++) c.fill(level(at.getX(i), at.getY(i), at.getZ(i)), i * 3, i * 3 + 3);
      geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
      return geo;
    };
    const cone = new THREE.Mesh(
      fade(new THREE.CylinderGeometry(0.25, 4.6, 1, 20, 4, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), (x, y, z) => 1 - 0.9 * Math.min(1, Math.abs(z))),
      additive(0.16),
    );
    const spot = new THREE.Mesh(
      fade(new THREE.RingGeometry(0.01, 5.5, 28, 5).rotateX(-Math.PI / 2), (x, y, z) => Math.min(1, (1 - Math.hypot(x, z) / 5.5) * 2.2)),
      additive(0.3),
    );
    const laser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1, 5, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.85, depthWrite: false, fog: false }),
    );
    const mark = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.45, 28).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    );
    laser.visible = mark.visible = false;
    for (const o of [cone, spot, laser, mark]) o.frustumCulled = false;
    scene.add(g, cone, spot, laser, mark);
    return { g, body, rotor, tail, red: lamp(0xff2b3c, -0.55), blue: lamp(0x2b6bff, 0.55), cone, spot, laser, mark };
  }

  /* ---------- consultas al mundo ---------- */
  /* techo más alto alrededor de un punto: el helicóptero vuela por encima */
  function roofAround(x, z, spread) {
    let top = 0;
    for (const dx of [-spread, 0, spread])
      for (const dz of [-spread, 0, spread])
        for (const b of bxs(x + dx, z + dz))
          if (b.h > top && b.h < 400 && x + dx > b.x0 && x + dx < b.x1 && z + dz > b.z0 && z + dz < b.z1) top = b.h;
    return top;
  }
  /* algo encima de la cabeza (techo, puente, paso elevado) o dentro de un edificio */
  function shelter(P) {
    if (curInt || pocketOn()) return "interior";
    const y = P.y || 0;
    for (const b of bxs(P.x, P.z))
      if (b.y0 !== undefined && b.y0 > y + 1.5 && P.x > b.x0 && P.x < b.x1 && P.z > b.z0 && P.z < b.z1) return "techo";
    for (const s of SPANS)
      if (s.high && P.x > s.x0 && P.x < s.x1 && P.z > s.z0 && P.z < s.z1 && s.h(P.z, P.x) > y + 2) return "paso elevado";
    return "";
  }
  /* ¿hay un edificio entre el helicóptero y el objetivo? */
  function blocked(u, P) {
    const ty = (P.y || 0) + 1.6,
      dx = P.x - u.x,
      dz = P.z - u.z,
      steps = Math.max(4, Math.ceil(Math.hypot(dx, dz) / 2.5));
    for (let i = 1; i < steps; i++) {
      const t = i / steps,
        x = u.x + dx * t,
        z = u.z + dz * t,
        y = u.y + (ty - u.y) * t;
      for (const b of bxs(x, z))
        if (!b.thin && b.h > y && b.h < 400 && (b.y0 === undefined || b.y0 < y) && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)
          return true;
    }
    return false;
  }

  function say(text, ms = 2600, gap = 5) {
    if (tm - said < gap) return;
    said = tm;
    msg(text, ms);
  }

  /* ---------- ciclo de vida ---------- */
  function spawn(side) {
    const P = pp(),
      a = Math.random() * Math.PI * 2,
      u = {
        ...build(),
        side,
        x: P.x + Math.sin(a) * 120,
        z: P.z + Math.cos(a) * 120,
        y: 55,
        vx: 0,
        vz: 0,
        h: 0,
        hp: CFG.hp,
        state: "fly",
        turn: side * Math.PI,
        lx: WANT.x,
        lz: WANT.z,
        fireT: CFG.every + side,
        aimT: 0,
        sees: false,
        fall: 0,
      };
    units.push(u);
    info.spawned++;
    say(side ? "Piden refuerzos aéreos: ya son dos helicópteros" : "Helicóptero policial en camino. Busca techo o un callejón de edificios altos", 3600, 0);
  }
  function remove(u) {
    scene.remove(u.g, u.cone, u.spot, u.laser, u.mark);
    for (const o of [u.cone, u.spot, u.laser, u.mark]) (o.geometry.dispose(), o.material.dispose());
    units.splice(units.indexOf(u), 1);
  }
  function clear() {
    while (units.length) remove(units[0]);
    wait = 0;
    wasSeen = false;
    info.seen = false;
    if (sound) sound.gain.gain.value = 0;
  }

  function damage(u, n) {
    if (u.state === "fall") return;
    u.hp -= n;
    for (let i = 0; i < 6; i++) puff(u.x, u.y + 1.5, u.z, R() * 8, R() * 6, R() * 8, 0.35, "a", 1);
    if (u.hp > 0) return say("Le diste al helicóptero", 1200, 2.5);
    u.state = "fall";
    u.fall = 0;
    info.downed++;
    wait = CFG.respawn;
    const reward = 600;
    money += reward;
    say("¡Helicóptero derribado! +$" + reward + " · vendrá un relevo", 3200, 0);
  }

  /* ---------- disparo con aviso ---------- */
  function gun(u, dt, P, can) {
    if (!can) {
      u.aimT = 0;
      u.laser.visible = u.mark.visible = false;
      u.fireT = Math.max(u.fireT, 1.5);
      return;
    }
    u.fireT -= dt;
    if (u.fireT > 0) return;
    if (u.aimT <= 0) {
      u.aimT = CFG.aim;
      u.ax = P.x;
      u.az = P.z;
      u.ay = P.y || 0;
      say("¡Te apuntan! Muévete", 1000, 8);
    }
    u.aimT -= dt;
    // el láser te sigue y se queda fijo un momento antes del disparo
    if (u.aimT > 0.45) {
      u.ax = P.x;
      u.az = P.z;
      u.ay = P.y || 0;
    }
    const ox = u.x,
      oy = u.y + 0.9,
      oz = u.z;
    u.laser.position.set(ox, oy, oz);
    u.laser.lookAt(u.ax, u.ay + 0.3, u.az);
    u.laser.scale.set(1, 1, Math.hypot(u.ax - ox, u.ay + 0.3 - oy, u.az - oz));
    u.mark.position.set(u.ax, u.ay + 0.12, u.az);
    u.mark.scale.setScalar(1 + Math.max(0, u.aimT - 0.45));
    u.laser.visible = u.mark.visible = true;
    if (u.aimT > 0) return;
    u.laser.visible = u.mark.visible = false;
    u.fireT = CFG.every;
    info.shots++;
    for (let i = 0; i < 4; i++) tracer(ox, oz, u.ax + R() * 1.4, u.az + R() * 1.4, 0xffc24a, oy, u.ay + 0.4);
    snd(110, 0.16, "sawtooth", 0.07);
    for (let i = 0; i < 8; i++) puff(u.ax + R(), u.ay + 0.2, u.az + R(), R() * 5, 2 + Math.random() * 4, R() * 5, 0.3, "a", 0.7);
    if (Math.hypot(P.x - u.ax, P.z - u.az) < 1.9 && Math.abs((P.y || 0) - u.ay) < 2.5) {
      info.hits++;
      if (inCar) carDmg(inCar, 14 + stars * 2);
      else hurt(3 + stars, u.x, u.z);
    }
  }

  /* ---------- vuelo ---------- */
  function fly(u, dt, P, alive, leaving) {
    u.rotor.rotation.y += dt * 24;
    u.tail.rotation.x += dt * 30;
    const blink = Math.floor(tm * 6 + u.side) % 2;
    u.red.visible = !!blink;
    u.blue.visible = !blink;

    if (u.state === "fall") {
      u.fall += dt;
      u.y -= (6 + u.fall * 14) * dt;
      u.x += u.vx * dt * 0.4;
      u.z += u.vz * dt * 0.4;
      u.h += dt * 7;
      puff(u.x, u.y + 2, u.z, R(), 2, R(), 0.9, "s", 2.2);
      u.cone.visible = u.spot.visible = u.laser.visible = u.mark.visible = false;
      u.g.position.set(u.x, u.y, u.z);
      u.g.rotation.set(0.3, u.h, 0.45);
      if (u.y <= floorAt(u.x, u.z, u.y) + 1 || u.fall > 5) {
        boom(u.x, u.z, false);
        for (let i = 0; i < 24; i++) puff(u.x, u.y + 1, u.z, R() * 14, Math.random() * 12, R() * 14, 0.8, "a", 1.4);
        remove(u);
      }
      return;
    }

    const seen = WANT.seen;
    u.turn += dt * (u.side ? -0.32 : 0.36);
    const tx = seen ? P.x : WANT.x,
      tz = seen ? P.z : WANT.z,
      // primero revisa a fondo donde te vio; después abre el círculo
      r = seen ? CFG.orbit : CFG.orbit + Math.min(30, Math.max(0, WANT.seenT - 6) * 2.5),
      ceiling = (seen ? P.y || 0 : 0) + 28;
    // entre torres no sube hasta cada azotea: cierra el círculo para quedarse sobre la calle
    let pull = 1;
    while (!leaving && pull > 0.25 && roofAround(tx + Math.sin(u.turn) * r * pull, tz + Math.cos(u.turn) * r * pull, 4) > ceiling) pull -= 0.2;
    const gx = leaving ? u.x + (u.x - P.x) * 4 : tx + Math.sin(u.turn) * r * pull,
      gz = leaving ? u.z + (u.z - P.z) * 4 : tz + Math.cos(u.turn) * r * pull,
      dx = gx - u.x,
      dz = gz - u.z,
      d = Math.hypot(dx, dz) || 1,
      want = Math.min(leaving ? CFG.speed : CFG.speed * (d > 40 ? 1 : 0.65), d * 1.1),
      k = Math.min(1, dt * 1.6);
    u.vx += ((dx / d) * want - u.vx) * k;
    u.vz += ((dz / d) * want - u.vz) * k;
    u.x += u.vx * dt;
    u.z += u.vz * dt;
    const alt = leaving ? 90 : Math.max((seen ? P.y || 0 : 0) + 17, roofAround(u.x + u.vx * 0.5, u.z + u.vz * 0.5, 5) + 7, 22) + u.side * 4;
    u.y += Math.max(-9 * dt, Math.min(16 * dt, alt - u.y));
    // mira hacia el objetivo e inclina el morro según la velocidad
    const face2 = leaving ? Math.atan2(u.vx, u.vz) : Math.atan2(tx - u.x, tz - u.z);
    u.h += wrap(face2 - u.h) * Math.min(1, dt * 3);
    const forward = u.vx * Math.sin(u.h) + u.vz * Math.cos(u.h),
      side = u.vx * Math.cos(u.h) - u.vz * Math.sin(u.h);
    u.g.rotation.order = "YXZ";
    u.g.position.set(u.x, u.y + Math.sin(tm * 2.1 + u.side * 2) * 0.25, u.z);
    u.g.rotation.set(Math.max(-0.28, Math.min(0.28, forward * 0.011)), u.h, Math.max(-0.3, Math.min(0.3, -side * 0.014)));

    // reflector: persigue al jugador con un poco de retraso; si te pierde, barre la zona
    const sweep = Math.min(14, 2 + WANT.seenT) * Math.abs(Math.sin(tm * 0.45 + u.side)), // pasa por el centro una y otra vez
      sx = seen ? P.x : WANT.x + Math.sin(tm * 0.9 + u.side * 3) * sweep,
      sz = seen ? P.z : WANT.z + Math.cos(tm * 0.9 + u.side * 3) * sweep,
      ld = Math.hypot(sx - u.lx, sz - u.lz) || 1,
      step = Math.min(ld, (seen ? 16 : 11) * dt);
    u.lx += ((sx - u.lx) / ld) * step;
    u.lz += ((sz - u.lz) / ld) * step;
    const ly = seen ? floorAt(u.lx, u.lz, (P.y || 0) + 1) : floorAt(u.lx, u.lz, 3),
      from = u.g.position;
    u.cone.position.set(from.x, from.y + 0.3, from.z);
    u.cone.lookAt(u.lx, ly, u.lz);
    u.cone.scale.set(1, 1, Math.hypot(u.lx - from.x, ly - from.y - 0.3, u.lz - from.z));
    u.spot.position.set(u.lx, ly + 0.14, u.lz);
    u.cone.visible = u.spot.visible = !leaving;

    // visión
    const flat = Math.hypot(P.x - u.x, P.z - u.z),
      inBeam = Math.hypot(P.x - u.lx, P.z - u.lz) < 7.5;
    u.sees = !leaving && alive && flat < CFG.range && (inBeam || flat < 26) && !shelter(P) && !blocked(u, P);

    gun(u, dt, P, u.sees && alive && stars >= CFG.gun && !(PLACE.safe && PLACE.safe()) && !PS.swim);
  }

  /* ---------- sonido de aspas ---------- */
  function rotorSound(level) {
    if (!sound) {
      if (!ac || !AG || level <= 0) return;
      const n = ac.sampleRate,
        buf = ac.createBuffer(1, n, n),
        data = buf.getChannelData(0);
      let v = 0;
      for (let i = 0; i < n; i++) {
        v = v * 0.92 + (((i * 7919) % 1009) / 504 - 1) * 0.08;
        data[i] = v * 3 * (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin((i / n) * Math.PI * 2 * 13), 4));
      }
      const src = ac.createBufferSource(),
        low = ac.createBiquadFilter(),
        gain = ac.createGain();
      src.buffer = buf;
      src.loop = true;
      low.type = "lowpass";
      low.frequency.value = 520;
      gain.gain.value = 0;
      src.connect(low);
      low.connect(gain);
      gain.connect(AG);
      src.start();
      sound = { gain };
    }
    sound.gain.gain.setTargetAtTime(level, ac.currentTime, 0.2);
  }

  function step(dt) {
    const alive = hp > 0,
      need = !alive || TUT.on || stars < CFG.from ? 0 : stars >= CFG.pair ? 2 : 1;
    if (!units.length && !need) {
      info.seen = false;
      wait = 0;
      if (sound) rotorSound(0);
      return;
    }
    wait -= dt;
    const flying = units.filter((u) => u.state === "fly");
    if (flying.length < need && wait <= 0) {
      spawn(flying.length);
      wait = 6;
    }
    const P = pp();
    let near = 999,
      seen = false;
    for (const u of units.slice()) {
      const leaving = u.state === "fly" && (need === 0 || (u.side >= need && flying.length > need));
      fly(u, dt, P, alive, leaving);
      if (!units.includes(u)) continue;
      const flat = Math.hypot(P.x - u.x, P.z - u.z);
      near = Math.min(near, Math.hypot(flat, u.y - (P.y || 0)));
      seen = seen || u.sees;
      if (leaving && flat > 150) remove(u);
      else if (u.state === "fly") {
        for (let i = ROCKETS.length - 1; i >= 0; i--) {
          const r = ROCKETS[i];
          if (Math.hypot(r.x - u.x, r.y - u.y - 1.5, r.z - u.z) < 4) {
            scene.remove(r.m);
            ROCKETS.splice(i, 1);
            damage(u, CFG.hp);
          }
        }
        dot(u.x, u.z, Math.floor(5 * tm) % 2 ? "#ffffff" : "#ff3b30", 5, stars > 0);
      }
    }
    info.seen = seen;
    info.cover = units.length ? shelter(P) : "";
    if (wasSeen && !seen && need) say(info.cover ? "A cubierto: el helicóptero no puede verte" : "El helicóptero te perdió de vista", 2200);
    else if (!wasSeen && seen) say("“¡Policía! Te tenemos en el reflector”", 2200, 12);
    wasSeen = seen;
    rotorSound(units.length && !cfgOpen ? Math.max(0, 1 - near / 120) * 0.22 : 0);
  }

  /* ¿el disparo del jugador alcanza a un helicóptero? */
  function shot(w) {
    if (!units.length || w.melee || w.rocket) return;
    const o = player.position,
      dir = new THREE.Vector3();
    if (AIM.on) cam.getWorldDirection(dir);
    let best = null,
      score = 1;
    for (const u of units) {
      if (u.state !== "fly") continue;
      const dx = u.x - o.x,
        dz = u.z - o.z,
        flat = Math.hypot(dx, dz),
        range = Math.max(48, w.rng || 0);
      if (flat > range) continue;
      let s;
      if (AIM.on) {
        const to = new THREE.Vector3(u.x, u.y + 1.5, u.z).sub(cam.position),
          len = to.length();
        s = to.normalize().angleTo(dir) / Math.atan2(5, len);
      } else s = Math.abs(wrap(Math.atan2(dx, dz) - face)) / 0.4; // sin apuntar: basta mirar hacia él
      if (s < score) ((score = s), (best = u));
    }
    if (!best) return;
    tracer(o.x, o.z, best.x, best.z, 0xffe08a, (o.y || 0) + 1.7, best.y + 1.4);
    damage(best, (w.dmg || 10) * (w.pel > 1 ? Math.min(3, w.pel) : 1));
  }

  const baseUpdate = update;
  update = function (dt, ...rest) {
    const out = baseUpdate.call(this, dt, ...rest);
    if (!DEATH.on) step(dt);
    return out;
  };

  /* los ojos del helicóptero cuentan igual que los de un policía en la calle */
  const baseWant = wantUpdate;
  wantUpdate = function (dt, P, alive) {
    baseWant(dt, P, alive);
    if (alive && stars > 0 && units.some((u) => u.sees)) {
      WANT.seen = true;
      WANT.seenT = 0;
      WANT.x = P.x;
      WANT.z = P.z;
      WANT.hidden = "";
    }
  };

  const baseFire = fire;
  fire = function () {
    const before = PROG.stats.shots;
    baseFire.apply(this, arguments);
    if (PROG.stats.shots > before) shot(WP[cur]);
  };

  const baseReset = hardReset;
  hardReset = function () {
    clear();
    return baseReset.apply(this, arguments);
  };
  const baseDeath = startDeath;
  startDeath = function () {
    clear();
    return baseDeath.apply(this, arguments);
  };

  return { cfg: CFG, units, info, clear, damage, shelter, blocked };
})();
