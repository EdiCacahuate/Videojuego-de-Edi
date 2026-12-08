/* Ciudad Neón · rueda de la fortuna de Laguna Neón.
   Sustituye a la rueda decorativa: más grande, con góndolas abiertas, soportes con colisión,
   andén de abordaje y un paseo completo (llega la góndola, subes, das vueltas y bajas).
   Usa SEAT para la postura y los controles. lakeUpdate sigue decidiendo cuándo se dibuja. */
const WHEEL = (() => {
  const R = 11,
    N = 10,
    FLOOR = -2.75, // suelo de la góndola respecto a su eje
    DECK = 0.3, // altura del andén (se sube caminando)
    BOTTOM = DECK + 0.15, // suelo de la góndola al pasar por abajo
    HUB = R - FLOOR + BOTTOM,
    LEG = 6.8, // apertura de los apoyos
    SIDE = 1.9, // los apoyos van por fuera de las góndolas
    SWEEP = 1.25, // medio ancho de la franja por donde bajan las góndolas
    IDLE = 0.16,
    CRUISE = 0.2,
    TAU = Math.PI * 2;
  const info = { colliders: 0, laps: 0 };
  let wx,
    wz,
    wa,
    cs,
    sn,
    wheel,
    theta = 0,
    speed = IDLE,
    ride = null, // {stage, t, cab, from, leaving, turned}
    lightA,
    lightB;
  const cabs = [];

  const world = (x, z) => [wx + x * cs + z * sn, wz - x * sn + z * cs];
  const local = (X, Z) => [(X - wx) * cs - (Z - wz) * sn, (X - wx) * sn + (Z - wz) * cs];

  /* ---------- geometría: piezas con color por vértice, una malla por grupo ---------- */
  const unit = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
    mtx = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    eul = new THREE.Euler(),
    pos = new THREE.Vector3(),
    scl = new THREE.Vector3(),
    tint = new THREE.Color();
  function kit() {
    const p = [],
      n = [],
      c = [];
    function add(geo, color, at, size, rz = 0, ry = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      mtx.compose(pos.set(...at), quat.setFromEuler(eul.set(0, ry, rz)), scl.set(...size));
      g.applyMatrix4(mtx);
      tint.setHex(color);
      const P = g.attributes.position.array,
        Nm = g.attributes.normal.array;
      for (let i = 0; i < P.length; i += 3) {
        p.push(P[i], P[i + 1], P[i + 2]);
        const len = Math.hypot(Nm[i], Nm[i + 1], Nm[i + 2]) || 1;
        n.push(Nm[i] / len, Nm[i + 1] / len, Nm[i + 2] / len);
        c.push(tint.r, tint.g, tint.b);
      }
      g.dispose();
    }
    return {
      box: (color, w, h, d, x, y, z, rz, ry) => add(unit, color, [x, y, z], [w, h, d], rz, ry),
      shape: (geo, color, x, y, z) => add(geo, color, [x, y, z], [1, 1, 1]),
      /* barra de un punto a otro en el plano de la rueda */
      beam(color, thick, depth, x1, y1, x2, y2, z) {
        add(unit, color, [(x1 + x2) / 2, (y1 + y2) / 2, z], [Math.hypot(x2 - x1, y2 - y1), thick, depth], Math.atan2(y2 - y1, x2 - x1));
      },
      mesh(parent, material) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, material);
        parent.add(m);
        return m;
      },
    };
  }

  function sign(text, w, h) {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 96;
    const g = cv.getContext("2d");
    g.fillStyle = "#140c26";
    g.fillRect(0, 0, 512, 96);
    g.strokeStyle = g.fillStyle = "#ff6ac0";
    g.lineWidth = 6;
    g.strokeRect(6, 6, 500, 84);
    g.font = '700 46px "Orbitron", "Arial Narrow", sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 50, 470);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: 0xb4b4b4 }));
  }

  function collider(x, z, half, top, bottom) {
    const [X, Z] = world(x, z),
      b = addBox(X - half, X + half, Z - half, Z + half, top);
    b.nograb = b.thin = true;
    if (bottom !== undefined) b.y0 = bottom;
    info.colliders++;
    return b;
  }

  function build() {
    wx = LAG.wx;
    wz = LAG.wz;
    wa = LAG.wa;
    cs = Math.cos(wa);
    sn = Math.sin(wa);
    // fuera la rueda anterior y sus dos cajas
    scene.remove(LAG.G);
    for (const o of [-5, 5]) {
      const [X, Z] = world(o, 0);
      for (const b of bxs(X, Z))
        if (b.h === 3.2 && Math.abs((b.x0 + b.x1) / 2 - X) < 0.1 && Math.abs((b.z0 + b.z1) / 2 - Z) < 0.1) b.h = -99;
    }

    const lit = new THREE.MeshLambertMaterial({ vertexColors: true }),
      glowM = new THREE.MeshBasicMaterial({ vertexColors: true });
    lightA = glowM.clone();
    lightB = glowM.clone();
    const root = new THREE.Group();
    root.position.set(wx, 0, wz);
    root.rotation.y = wa;
    scene.add(root);
    wheel = new THREE.Group();
    wheel.position.y = HUB;
    root.add(wheel);

    /* parte fija: apoyos en A, eje, bases, andén, barandal y arco */
    const steel = 0x8d93b8,
      dark = 0x3a3f5c,
      fix = kit(),
      lamps = kit();
    for (const z of [-SIDE, SIDE]) {
      for (const s of [-1, 1]) {
        fix.beam(steel, 0.55, 0.42, s * LEG, 0.5, 0, HUB, z);
        fix.box(dark, 1.5, 0.6, 1.1, s * LEG, 0.3, z);
        for (let t = 0.12; t < 0.92; t += 0.1)
          lamps.box(t % 0.2 < 0.1 ? 0x35d7e8 : 0xe84ba8, 0.14, 0.14, 0.1, s * LEG * (1 - t), 0.5 + (HUB - 0.5) * t, z + Math.sign(z) * 0.25);
      }
      fix.beam(steel, 0.28, 0.24, -LEG * 0.52, HUB * 0.48, LEG * 0.52, HUB * 0.48, z);
      fix.box(dark, 1.5, 1.5, 0.4, 0, HUB, z);
    }
    fix.box(dark, 0.55, 0.55, SIDE * 2, 0, HUB, 0);
    // andén
    fix.box(0x6b4a2e, 5.6, DECK, 2.6, 0, DECK / 2, SWEEP + 1.3);
    lamps.box(0x2aa9b8, 5.6, 0.06, 0.1, 0, DECK + 0.01, SWEEP + 2.58);
    // el andén está girado respecto a la calle: su altura se registra como la de un puente
    const reach = Math.hypot(2.8, SWEEP + 2.6);
    SPANS.push({
      x0: wx - reach,
      x1: wx + reach,
      z0: wz - reach,
      z1: wz + reach,
      h(Z, X) {
        const [x, z] = local(X, Z);
        return Math.abs(x) < 2.8 && z >= SWEEP - 0.06 && z < SWEEP + 2.6 ? DECK : 0;
      },
    });
    // barandales a lo largo de la franja de las góndolas (con puerta en el andén)
    for (const z of [-SWEEP - 0.05, SWEEP + 0.05])
      for (let x = -7.5; x <= 7.51; x += 0.6) {
        if (z > 0 && Math.abs(x) < 1.2) continue;
        fix.box(dark, 0.1, 1.1, 0.1, x, 0.55, z);
        fix.box(0xc4357f, 0.6, 0.08, 0.08, x, 1.08, z);
        collider(x, z, 0.32, 1.12);
      }
    // la puerta va cerrada: abordar es una animación, así nadie ni ningún coche entra a la franja
    fix.box(0xc99a2e, 2.3, 0.07, 0.07, 0, DECK + 0.85, SWEEP + 0.05);
    fix.box(0xc99a2e, 2.3, 0.07, 0.07, 0, DECK + 0.45, SWEEP + 0.05);
    for (const x of [-0.6, 0, 0.6]) collider(x, SWEEP + 0.05, 0.32, 1.15);
    // arco de entrada
    for (const x of [-2.7, 2.7]) {
      fix.box(dark, 0.22, 3.9, 0.22, x, 1.95, SWEEP + 2.5);
      lamps.box(0xffd33d, 0.34, 0.34, 0.34, x, 4.05, SWEEP + 2.5);
      collider(x, SWEEP + 2.5, 0.2, 3.9);
    }
    for (const turn of [0, Math.PI]) {
      const board = sign("RUEDA NEÓN", 5.2, 0.98);
      board.position.set(0, 3.35, SWEEP + 2.5 + (turn ? -0.03 : 0.03));
      board.rotation.y = turn;
      root.add(board);
    }
    // los apoyos estorban donde pasan a menos de 3,6 m del suelo; por encima se camina libre
    for (const z of [-SIDE, SIDE])
      for (const s of [-1, 1]) {
        collider(s * LEG, z, 0.65, 0.6);
        for (let x = LEG; x > LEG * (1 - 4 / HUB); x -= 0.4) {
          const y = 0.5 + (HUB - 0.5) * (1 - x / LEG);
          collider(s * x, z, 0.3, y + 0.6, Math.max(0, y - 0.5));
        }
      }
    fix.mesh(root, lit);
    lamps.mesh(root, glowM);

    /* rueda: aros, rayos, cubo y focos */
    const spin = kit(),
      bulbsA = kit(),
      bulbsB = kit();
    for (const z of [-1.17, 1.17]) {
      spin.shape(new THREE.TorusGeometry(R, 0.17, 4, 60), z > 0 ? 0xe84ba8 : 0x35d7e8, 0, 0, z);
      spin.shape(new THREE.TorusGeometry(R * 0.52, 0.1, 4, 40), steel, 0, 0, z);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
          c = Math.cos(a),
          s = Math.sin(a);
        spin.beam(steel, 0.17, 0.12, 0, 0, c * R, s * R, z);
        for (let j = 1; j <= 3; j++)
          (j % 2 ? bulbsA : bulbsB).box(j % 2 ? 0xffd33d : 0xffffff, 0.17, 0.17, 0.08, c * R * j * 0.27, s * R * j * 0.27, z + Math.sign(z) * 0.1);
      }
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU;
        (i % 2 ? bulbsA : bulbsB).box(i % 2 ? 0x45fff0 : 0xff6ac0, 0.26, 0.26, 0.1, Math.cos(a) * R, Math.sin(a) * R, z + Math.sign(z) * 0.2);
      }
      for (let i = 0; i < 4; i++) bulbsA.box(0xffd33d, 2.4, 0.2, 0.06, 0, 0, z + Math.sign(z) * 0.14, (i * Math.PI) / 4);
    }
    spin.box(dark, 1.1, 1.1, 2.5, 0, 0, 0, Math.PI / 4);
    // travesaños de los que cuelga cada góndola
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      spin.box(steel, 0.16, 0.16, 2.34, Math.cos(a) * R, Math.sin(a) * R, 0);
    }
    spin.mesh(wheel, lit);
    bulbsA.mesh(wheel, lightA);
    bulbsB.mesh(wheel, lightB);

    /* góndolas abiertas */
    const COLORS = [0xd3302f, 0x1976d2, 0xf9a825, 0x8e24aa, 0x1f9e6b];
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group(),
        body = kit(),
        trim = kit(),
        color = COLORS[i % COLORS.length];
      body.box(dark, 2.4, 0.14, 1.9, 0, FLOOR - 0.07, 0);
      body.box(color, 2.4, 0.95, 0.12, 0, FLOOR + 0.47, -0.9);
      body.box(color, 2.4, 0.4, 0.12, 0, FLOOR + 0.2, 0.9);
      for (const x of [-1.15, 1.15]) {
        body.box(color, 0.12, 0.8, 1.9, x, FLOOR + 0.4, 0);
        for (const z of [-0.88, 0.88]) body.box(steel, 0.09, 2.35, 0.09, x, FLOOR + 1.18, z);
      }
      body.box(color, 2.6, 0.16, 2.1, 0, FLOOR + 2.43, 0);
      body.box(color, 1.5, 0.14, 1.3, 0, FLOOR + 2.57, 0);
      body.box(steel, 0.12, 0.2, 0.12, 0, -0.08, 0);
      body.box(0x6b4a2e, 2.05, 0.12, 0.55, 0, FLOOR + 0.5, -0.55);
      trim.box(0xffe9a8, 2.62, 0.07, 0.07, 0, FLOOR + 2.34, 1.05);
      trim.box(0xffe9a8, 2.62, 0.07, 0.07, 0, FLOOR + 2.34, -1.05);
      body.mesh(g, lit);
      trim.mesh(g, lightA);
      g.userData.a = (i / N) * TAU;
      wheel.add(g);
      cabs.push(g);
    }
    place();

    // lakeUpdate sigue ocultando la rueda de lejos; el giro lo lleva este módulo
    LAG.G = root;
    LAG.wheel = new THREE.Group();
    LAG.cabs = [];

    const [bx, bz] = world(0, SWEEP + 1.2);
    SEAT.spots.push({
      x: bx,
      y: DECK,
      z: bz,
      r: 2.6,
      label: "SUBIR",
      tip: "⁣Pulsa F para subir a la rueda de la fortuna",
      use: board,
    });
  }

  function place() {
    wheel.rotation.z = theta;
    for (const g of cabs) {
      const a = g.userData.a;
      g.position.set(R * Math.cos(a), R * Math.sin(a), 0);
      g.rotation.z = -theta;
    }
  }

  /* cuánto falta (en radianes) para que la góndola i quede abajo */
  const toBottom = (i) => (((-Math.PI / 2 - cabs[i].userData.a - theta) % TAU) + TAU) % TAU;

  function board() {
    if (stars > 0) return msg("No con la policía buscándote", 1800);
    // la góndola que llega antes, con margen para frenar con suavidad
    let cab = 0,
      best = 1e9;
    for (let i = 0; i < N; i++) {
      const d = toBottom(i);
      if (d > 0.25 && d < best) {
        best = d;
        cab = i;
      }
    }
    const p = player.position;
    ride = { stage: "wait", t: 0, cab, from: [p.x, p.y, p.z], leaving: false, turned: 0, creak: 1.5, note: 0 };
    SEAT.take({
      update: rideUpdate,
      leave,
      tip: "Espera: tu góndola está llegando",
    });
    sfx([520, 700]);
  }

  function leave() {
    if (!ride) return SEAT.end();
    if (ride.stage === "wait") {
      // todavía no sube: se queda donde está
      const f = ride.from;
      ride = null;
      return SEAT.end(f[0], f[1], f[2]);
    }
    if (ride.stage === "ride" && !ride.leaving) {
      ride.leaving = true;
      SEAT.cur.tip = "Bajarás cuando la góndola llegue abajo";
      msg("Bajarás al llegar abajo", 1800);
      sfx([700, 520]);
    }
  }

  /* posición en el mundo de un punto de la góndola del paseo */
  function inCab(x, y, z) {
    const a = cabs[ride.cab].userData.a + theta,
      [X, Z] = world(R * Math.cos(a) + x, z);
    return [X, HUB + R * Math.sin(a) + y, Z];
  }
  const SIT = [0, FLOOR - 0.17, -0.52],
    ease = (t) => t * t * (3 - 2 * t),
    mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  /* camina del andén a la góndola (o al revés) y se sienta */
  function step(k01, going) {
    const k = going ? k01 : 1 - k01,
      [dx, dz] = world(0, SWEEP + 1.1),
      deck = [dx, DECK, dz],
      door = inCab(0, FLOOR, 0.35),
      seat = inCab(...SIT);
    const walking = k < 0.65,
      at = walking ? mix(deck, door, ease(k / 0.65)) : mix(door, seat, ease((k - 0.65) / 0.35));
    player.position.set(...at);
    if (walking) {
      face = camA = going ? wa + Math.PI : wa;
      const swing = Math.sin(k * 24) * 0.6;
      SEAT.pose(0, 0);
      player.userData.lL.rotation.x = swing;
      player.userData.lR.rotation.x = -swing;
    } else {
      const s = ease((k - 0.65) / 0.35);
      face = wa;
      SEAT.pose(-1.45 * s, -0.55 * s);
    }
    player.rotation.y = face;
  }

  function rideUpdate(dt) {
    const r = ride;
    if (!r) return SEAT.end();
    r.t += dt;
    if (r.stage === "wait") {
      SEAT.pose(0, 0);
      if (toBottom(r.cab) < 0.004) {
        r.stage = "in";
        r.t = 0;
        speed = 0;
        tone(300, 220, 0.18, "triangle", 0.05);
      }
    } else if (r.stage === "in") {
      step(Math.min(1, r.t / 1.5), true);
      if (r.t >= 1.5) {
        r.stage = "ride";
        r.t = 0;
        camA = face = wa;
        CF.pitch = 0.12;
        SEAT.cur.tip = "⁣Arrastra para mirar la ciudad · F: bajar en la siguiente parada";
        sfx([500, 660, 880]);
      }
    } else if (r.stage === "ride") {
      player.position.set(...inCab(...SIT));
      face = player.rotation.y = wa;
      SEAT.pose(-1.45, -0.55);
      // ambiente: cajita de música y crujidos de la estructura
      r.note -= dt;
      if (r.note <= 0) {
        r.note = 0.9;
        const f = [523, 659, 784, 880, 1047][(Math.random() * 5) | 0];
        tone(f, f, 0.45, "sine", 0.018);
      }
      r.creak -= dt;
      if (r.creak <= 0) {
        r.creak = 3 + Math.random() * 3;
        noise(0.35, 340, 0.025, "bandpass", 6);
      }
      if (r.leaving && toBottom(r.cab) < 0.004 && r.turned > 0.5) {
        r.stage = "out";
        r.t = 0;
        speed = 0;
        sfx([660, 500]);
      }
    } else {
      step(Math.min(1, r.t / 1.5), false);
      if (r.t >= 1.5) {
        const [x, z] = world(0, SWEEP + 1.1);
        ride = null;
        SEAT.end(x, DECK, z);
        face = camA = wa;
        player.rotation.y = wa;
        CF.pitch = 0;
      }
    }
  }

  function turn(dt) {
    let want = IDLE;
    if (ride) {
      const d = toBottom(ride.cab);
      if (ride.stage === "wait") want = Math.min(0.5, Math.max(0.06, d * 0.9));
      else if (ride.stage === "ride") want = ride.leaving && ride.turned > 0.5 && d < 1 ? Math.max(0.035, d * 0.2) : CRUISE;
      else want = 0;
      speed += (want - speed) * Math.min(1, 2.5 * dt);
      let move = speed * dt;
      // nunca se pasa de la parada
      const stopping = ride.stage === "wait" || (ride.stage === "ride" && ride.leaving && ride.turned > 0.5 && d < 1);
      if (stopping) move = Math.min(move, d);
      theta += move;
      if (ride.stage === "ride") {
        ride.turned += move;
        info.laps = ride.turned / TAU;
      }
    } else {
      speed += (want - speed) * Math.min(1, 1.2 * dt);
      theta += speed * dt;
    }
    theta %= TAU;
  }

  /* nadie se queda en la franja por donde bajan las góndolas */
  function clearSweep() {
    if (ride || inCar || inBoat || PS.heli) return;
    const p = player.position;
    if (p.y > 3.5 || Math.hypot(p.x - wx, p.z - wz) > 9) return;
    const [x, z] = local(p.x, p.z);
    if (Math.abs(x) < 7.6 && Math.abs(z) < SWEEP) {
      const [X, Z] = world(x, z < 0 ? -SWEEP : SWEEP);
      p.x = X;
      p.z = Z;
    }
  }

  const baseLake = lakeUpdate;
  lakeUpdate = function (dt) {
    baseLake.apply(this, arguments);
    if (!wheel) return;
    // si el paseo se cortó desde fuera (muerte, cargar partida) la rueda vuelve a girar sola
    if (ride && !SEAT.cur) ride = null;
    turn(dt);
    if (!LAG.G.visible) return;
    place();
    const pulse = 0.5 + 0.5 * Math.sin(tm * 3.2),
      base = 0.45 + 0.4 * night;
    lightA.color.setScalar(base + 0.25 * night * pulse);
    lightB.color.setScalar(base + 0.25 * night * (1 - pulse));
  };
  // la góndola se mueve en lakeUpdate, después de los controles: se vuelve a sentar a la viajera
  const baseUpdate = update;
  update = function () {
    baseUpdate.apply(this, arguments);
    if (ride && ride.stage === "ride" && SEAT.cur) player.position.set(...inCab(...SIT));
    clearSweep();
  };

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    build();
  };

  return {
    info,
    world,
    local,
    HUB,
    R,
    DECK,
    seatTop: HUB + R + SIT[1],
    get ride() {
      return ride;
    },
    get speed() {
      return speed;
    },
    cabs,
    toBottom,
  };
})();
