/* Ciudad Neón · la prisión de El Peñón y su misión «El secreto del alcaide».
   Inspirada en las cárceles de isla, con diseño propio: muralla con torres, pabellón de celdas por dentro,
   patio, cuarto de máquinas, depósito de agua y dirección.
   La misión: dar corriente, leer la celda del Topo, hallar la llave, abrir la caja fuerte y escapar.
   Los reflectores del patio delatan. El avance se guarda en PROG.paid (penonStep / penon). */
const PRISON = (() => {
  const I = ISLANDS,
    P = I.PENON,
    Y = I.TOP;
  const X = (lx) => P.x + lx,
    Z = (lz) => P.z + lz;
  const info = { built: false, caught: 0, step: () => PROG.paid.penonStep || 0, done: () => !!PROG.paid.penon, escape: 0 };
  const WALL = { x0: -40, x1: 36, z0: -34, z1: 26, h: 6 },
    BLOCK = { x0: -34, x1: 20, z0: -31, z1: -11 },
    OFFICE = { x0: 24, x1: 34, z0: -31, z1: -20 },
    POWER = { x0: -38, x1: -29, z0: 8, z1: 18 },
    TANK = { x: 28, z: 14 };
  const BREACH = [11.6, 14.6];

  const GOALS = [
    "",
    "Sin corriente no se abre nada. Busca el cuarto de máquinas.",
    "Las celdas se abrieron. Un preso apodado el Topo dejó algo escrito.",
    "«La llave duerme donde bebe la torre.»",
    "Con la llave: abre la caja fuerte de la Dirección.",
    "¡Alarma! Sal de la isla: baja a la cala o lánzate al mar.",
  ];

  /* ---------- construcción ---------- */
  const rooms = []; // recintos con techo que se quita al entrar
  const doors = []; // colisión de las rejas de las celdas (se abren todas a la vez)
  let doorMeshes = [],
    slide = 0;
  const lights = [];
  let alarmLamps = [];

  function wallBox(k, x0, x1, z0, z1, y0, y1, color, list) {
    k.box(x1 - x0, y1 - y0, z1 - z0, color, X((x0 + x1) / 2), Y + (y0 + y1) / 2, Z((z0 + z1) / 2));
    const b = I.solid(X(x0), X(x1), Z(z0), Z(z1), Y + y0 - 0.2, Y + y1);
    if (list) list.push(b);
    return b;
  }
  /* reja vista: barrotes y dos travesaños (el collider va aparte) */
  function bars(k, ax, az, bx, bz, h, color = 0x8f96a3) {
    const len = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.round(len / 0.28)),
      yaw = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      k.box(0.07, h, 0.07, color, X(ax + (bx - ax) * t), Y + h / 2, Z(az + (bz - az) * t));
    }
    for (const y of [0.15, h - 0.1]) k.box(0.1, 0.1, len, color, X((ax + bx) / 2), Y + y, Z((az + bz) / 2), yaw);
  }
  function thin(x0, x1, z0, z1, h) {
    const b = I.solid(X(x0), X(x1), Z(z0), Z(z1), Y - 0.2, Y + h);
    b.thin = true;
    return b;
  }

  function perimeter(k) {
    const { x0, x1, z0, z1, h } = WALL,
      C = 0x9b9486,
      cap = 0x6d675d;
    const run = (ax, bx, az, bz) => {
      wallBox(k, ax, bx, az, bz, 0, h, C);
      k.box(bx - ax + 0.35, 0.35, bz - az + 0.35, cap, X((ax + bx) / 2), Y + h + 0.17, Z((az + bz) / 2));
      // alambre en lo alto
      const along = bx - ax > bz - az,
        len = along ? bx - ax : bz - az;
      for (let d = 0.8; d < len; d += 1.6) {
        const g = new THREE.TorusGeometry(0.28, 0.025, 4, 8);
        k.add(g, 0x5a5f6a, X(along ? ax + d : (ax + bx) / 2), Y + h + 0.62, Z(along ? (az + bz) / 2 : az + d), along ? Math.PI / 2 : 0);
        g.dispose();
      }
    };
    run(x0, x1, z0, z0 + 0.8); // norte
    run(x0, x0 + 0.8, z0, z1); // oeste
    run(x1 - 0.8, x1, z0, -4); // este, a los lados del portón
    run(x1 - 0.8, x1, 4, z1);
    run(x0, BREACH[0], z1 - 0.8, z1); // sur, con la brecha del desagüe
    run(BREACH[1], x1, z1 - 0.8, z1);
    // sobre la brecha sigue habiendo muro
    wallBox(k, BREACH[0], BREACH[1], z1 - 0.8, z1, 3.7, h, C); // hueco alto: se pasa caminando
    for (let i = 0; i < 9; i++)
      k.box(0.4 + (i % 3) * 0.2, 0.3, 0.45, i % 2 ? C : cap, X(BREACH[0] - 0.4 + (i % 2) * 3.8 + (i % 3) * 0.1), Y + 0.15 + (i % 3) * 0.18, Z(z1 + 0.5 + (i % 4) * 0.25), i);
    // portón principal, cerrado
    bars(k, x1 - 0.4, -4, x1 - 0.4, 4, 4.6, 0x4d535e);
    thin(x1 - 0.7, x1 - 0.1, -4, 4, 4.6);
    wallBox(k, x1 - 0.8, x1, -4, 4, 4.6, h, C);
    I.sign("PENITENCIARÍA EL PEÑÓN", X(x1 + 0.12), Y + 5.35, Z(0), 7.2, Math.PI / 2);
    // torres de vigilancia en las esquinas
    for (const [tx, tz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      for (const dx of [-1.3, 1.3])
        for (const dz of [-1.3, 1.3]) k.box(0.28, h + 3.4, 0.28, 0x4d535e, X(tx + dx), Y + (h + 3.4) / 2, Z(tz + dz));
      k.box(3.6, 0.3, 3.6, cap, X(tx), Y + h + 1.2, Z(tz));
      for (const [dx, dz, w, d] of [[0, -1.7, 3.6, 0.15], [0, 1.7, 3.6, 0.15], [-1.7, 0, 0.15, 3.6], [1.7, 0, 0.15, 3.6]])
        k.box(w, 1, d, 0x7b7568, X(tx + dx), Y + h + 1.85, Z(tz + dz));
      const roof = new THREE.ConeGeometry(2.9, 1.4, 4);
      k.add(roof, 0x7b3b32, X(tx), Y + h + 4.1, Z(tz), Math.PI / 4);
      roof.dispose();
      k.box(0.5, 0.45, 0.5, 0xfff2c0, X(tx - Math.sign(tx) * 1.2), Y + h + 2.2, Z(tz - Math.sign(tz) * 1.2), 0.7, 0, 0, true);
      I.solid(X(tx - 1.5), X(tx + 1.5), Z(tz - 1.5), Z(tz + 1.5), Y - 0.2, Y + h + 3);
    }
  }

  /* recinto con paredes altas: por dentro bajan (y desaparece el techo) para que la cámara vea */
  function room(k, upper, R, door, color, height, label) {
    const { x0, x1, z0, z1 } = R,
      T = 0.5,
      low = 3.3,
      tall = [];
    const piece = (ax, bx, az, bz) => {
      if (bx - ax < 0.05 || bz - az < 0.05) return;
      k.box(bx - ax, low, bz - az, color, X((ax + bx) / 2), Y + low / 2, Z((az + bz) / 2));
      upper.box(bx - ax, height - low, bz - az, color, X((ax + bx) / 2), Y + (height + low) / 2, Z((az + bz) / 2));
      tall.push(I.solid(X(ax), X(bx), Z(az), Z(bz), Y - 0.2, Y + height));
    };
    const sides = {
      n: [x0, x1, z0, z0 + T],
      s: [x0, x1, z1 - T, z1],
      w: [x0, x0 + T, z0 + T, z1 - T],
      e: [x1 - T, x1, z0 + T, z1 - T],
    };
    for (const [side, [ax, bx, az, bz]] of Object.entries(sides)) {
      if (door.side !== side) {
        piece(ax, bx, az, bz);
        continue;
      }
      if (side === "n" || side === "s") {
        piece(ax, door.a, az, bz);
        piece(door.b, bx, az, bz);
        upper.box(door.b - door.a, height - 3, bz - az, color, X((door.a + door.b) / 2), Y + (height + 3) / 2, Z((az + bz) / 2));
      } else {
        piece(ax, bx, az, door.a);
        piece(ax, bx, door.b, bz);
        upper.box(bx - ax, height - 3, door.b - door.a, color, X((ax + bx) / 2), Y + (height + 3) / 2, Z((door.a + door.b) / 2));
      }
    }
    upper.box(x1 - x0 + 0.6, 0.4, z1 - z0 + 0.6, 0x5c5750, X((x0 + x1) / 2), Y + height + 0.2, Z((z0 + z1) / 2));
    k.box(x1 - x0 - T, 0.05, z1 - z0 - T, 0x6f6a61, X((x0 + x1) / 2), Y + 0.03, Z((z0 + z1) / 2));
    const entry = { R, tall, height, low, open: false, label, meshes: [] };
    rooms.push(entry);
    return entry;
  }

  function cellblock(k, upper) {
    const entry = room(k, upper, BLOCK, { side: "s", a: -6.4, b: -3.1 }, 0xb0a894, 7.4, "Pabellón A");
    // ventanas altas con barrotes
    for (let x = BLOCK.x0 + 2.2; x < BLOCK.x1 - 1; x += 4.5)
      for (const [z, y] of [[BLOCK.z0 - 0.03, 2.2], [BLOCK.z0 - 0.03, 5.2], [BLOCK.z1 + 0.03, 5.2]]) {
        const m = y > 3.3 ? upper : k;
        m.box(1.3, 1.1, 0.05, 0x2a2f3a, X(x), Y + y, Z(z));
        for (const q of [-0.4, 0, 0.4]) m.box(0.07, 1.1, 0.09, 0x8f96a3, X(x + q), Y + y, Z(z));
      }
    entry.signs = I.sign("PABELLÓN A", X(-4.75), Y + 3.7, Z(BLOCK.z1 + 0.06), 3.6, 0);
    const xs = [];
    for (let x = BLOCK.x0; x <= BLOCK.x1 + 0.01; x += 4.5) xs.push(x);
    let n = 0;
    const gates = I.kit("celdas");
    for (const [back, front, dir] of [[BLOCK.z0 + 0.5, -24, 1], [BLOCK.z1 - 0.5, -18, -1]])
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i],
          b = xs[i + 1];
        const vestibule = dir < 0 && a < -4.75 && b > -4.75;
        if (i > 0) wallBox(k, a - 0.12, a + 0.12, Math.min(back, front), Math.max(back, front), 0, 3, 0x9d9684);
        if (vestibule) continue;
        n++;
        // frente enrejado con su puerta
        const d0 = a + 1.5,
          d1 = a + 3.1;
        bars(k, a, front, d0, front, 2.8);
        bars(k, d1, front, b, front, 2.8);
        thin(a, d0, front - 0.1, front + 0.1, 2.8);
        thin(d1, b, front - 0.1, front + 0.1, 2.8);
        bars(gates, d0, front, d1, front, 2.75, 0xb7bdc9);
        doors.push(thin(d0, d1, front - 0.1, front + 0.1, 2.8));
        // litera, retrete y mesa
        const mid = (a + b) / 2,
          wz = back + dir * 0.75;
        k.box(2.2, 0.12, 1.1, 0x59636f, X(a + 1.35), Y + 0.55, Z(wz));
        k.box(2.1, 0.14, 1, 0x9aa7a0, X(a + 1.35), Y + 0.68, Z(wz));
        k.box(0.5, 0.16, 0.8, 0xd9d6cc, X(a + 0.6), Y + 0.8, Z(wz));
        for (const q of [0.4, 2.3]) k.box(0.1, 0.55, 1, 0x3c444e, X(a + q), Y + 0.28, Z(wz));
        k.box(0.55, 0.5, 0.6, 0xcfd3d6, X(b - 0.7), Y + 0.25, Z(back + dir * 0.5));
        if (n % 3 === 0) k.box(0.9, 0.6, 0.04, 0xd8cfa8, X(mid), Y + 1.8, Z(back + dir * 0.03));
        if (n === 9) {
          // la celda del Topo: rayas en la pared, un agujero tapado y su nota
          for (let t = 0; t < 22; t++) k.box(0.04, 0.42, 0.03, 0xf2eee0, X(a + 0.5 + t * 0.14 + Math.floor(t / 5) * 0.14), Y + 1.5 + (t % 2) * 0.03, Z(back + dir * 0.04), 0, 0, 0.08, true);
          k.box(0.8, 0.8, 0.05, 0x1d1a17, X(b - 1), Y + 0.55, Z(back + dir * 0.04));
          k.box(0.34, 0.02, 0.26, 0xfff6c8, X(mid), Y + 0.77, Z(wz), 0.3, 0, 0, true);
          info.cell = { x: X(mid), z: Z((back + front) / 2) };
        }
      }
    doorMeshes = gates.flush();
    // lámparas del pasillo (se encienden al dar corriente)
    for (let x = BLOCK.x0 + 4; x < BLOCK.x1; x += 9) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.35), new THREE.MeshBasicMaterial({ color: 0x3a3f48 }));
      m.position.set(X(x), Y + 3.15, Z(-21));
      scene.add(m);
      lights.push(m);
      k.box(0.06, 0.06, 6, 0x4d535e, X(x), Y + 3.25, Z(-21));
    }
    return entry;
  }

  function office(k, upper) {
    const entry = room(k, upper, OFFICE, { side: "s", a: 27, b: 29.6 }, 0xc2ab8c, 5.4, "Dirección");
    entry.signs = I.sign("DIRECCIÓN", X(28.3), Y + 3.55, Z(OFFICE.z1 + 0.06), 2.8, 0);
    k.box(3.4, 0.12, 1.4, 0x6d4a30, X(29), Y + 0.9, Z(-26));
    for (const q of [-1.5, 1.5]) k.box(0.18, 0.9, 1.2, 0x5a3b26, X(29 + q), Y + 0.45, Z(-26));
    I.solid(X(27.3), X(30.7), Z(-26.7), Z(-25.3), Y - 0.2, Y + 0.95);
    k.box(0.9, 1.5, 0.15, 0x4a2f2a, X(29), Y + 1, Z(-27.4));
    k.box(0.5, 0.25, 0.35, 0x2f6f55, X(28), Y + 1.1, Z(-26));
    // caja fuerte
    k.box(1.3, 1.5, 0.9, 0x3d4450, X(32.7), Y + 0.75, Z(-29.7));
    k.box(0.45, 0.45, 0.08, 0xc9a54a, X(32.7), Y + 0.85, Z(-29.22));
    I.solid(X(32), X(33.4), Z(-30.2), Z(-29.2), Y - 0.2, Y + 1.5);
    // retrato, archiveros y bandera gastada
    k.box(1.6, 2, 0.08, 0x7a5a30, X(26.6), Y + 2, Z(-30.45));
    k.box(1.25, 1.65, 0.1, 0x39414f, X(26.6), Y + 2, Z(-30.42));
    for (let i = 0; i < 3; i++) k.box(0.8, 1.6, 0.7, 0x6b7078, X(24.9), Y + 0.8, Z(-28.6 + i * 1.1));
  }

  function powerhouse(k, upper) {
    const entry = room(k, upper, POWER, { side: "e", a: 11.6, b: 14.4 }, 0x8f8a7c, 4.6, "Máquinas");
    entry.signs = I.sign("MÁQUINAS", X(POWER.x1 + 0.06), Y + 3.55, Z(13), 2.6, Math.PI / 2);
    k.box(0.4, 1.8, 2.6, 0x4d535e, X(POWER.x0 + 0.75), Y + 1.4, Z(13));
    for (let i = 0; i < 6; i++) k.box(0.08, 0.3, 0.16, i % 2 ? 0xd8452f : 0xc9a54a, X(POWER.x0 + 1), Y + 1.5, Z(12 + i * 0.4), 0, 0, 0, true);
    for (const z of [10, 16.2]) {
      k.cyl(0.9, 0.9, 2.4, 0x5d6a55, X(-34.5), Y + 0.9, Z(z), 10, 0, 0, Math.PI / 2);
      I.solid(X(-35.8), X(-33.2), Z(z - 0.9), Z(z + 0.9), Y - 0.2, Y + 1.8);
    }
  }

  function yard(k) {
    // piso del recinto y cancha
    k.box(WALL.x1 - WALL.x0, 0.04, WALL.z1 - WALL.z0, 0x77736a, X((WALL.x0 + WALL.x1) / 2), Y + 0.005, Z((WALL.z0 + WALL.z1) / 2));
    const line = (x0, x1, z0, z1) => k.box(x1 - x0, 0.02, z1 - z0, 0xd8d2c0, X((x0 + x1) / 2), Y + 0.045, Z((z0 + z1) / 2));
    line(-10, 14, 2, 2.15);
    line(-10, 14, 18, 18.15);
    line(-10, -9.85, 2, 18);
    line(13.85, 14, 2, 18);
    line(1.9, 2.05, 2, 18);
    for (const [x, s] of [[-9.6, 1], [13.6, -1]]) {
      k.box(0.2, 3.1, 0.2, 0x4d535e, X(x), Y + 1.55, Z(10));
      k.box(0.12, 0.9, 1.5, 0xe8e2d2, X(x + s * 0.2), Y + 3.1, Z(10));
      const g = new THREE.TorusGeometry(0.32, 0.04, 5, 12);
      k.add(g, 0xd8452f, X(x + s * 0.62), Y + 2.85, Z(10), 0, Math.PI / 2);
      g.dispose();
      I.solid(X(x - 0.15), X(x + 0.15), Z(9.85), Z(10.15), Y - 0.2, Y + 3.1);
    }
    // gradas
    for (let i = 0; i < 3; i++) {
      wallBox(k, -8 + 0, 10, -3 - i * 0.9, -2.1 - i * 0.9, 0, 0.45 * (i + 1), i % 2 ? 0x8a857a : 0x9b9486);
    }
    // banco de pesas y tendederos
    for (let i = 0; i < 3; i++) {
      k.box(0.6, 0.25, 1.8, 0x3d4450, X(19 + i * 2.2), Y + 0.45, Z(22));
      k.cyl(0.05, 0.05, 1.7, 0x9aa0aa, X(19 + i * 2.2), Y + 1, Z(21.4), 6, 0, 0, Math.PI / 2);
      for (const s of [-0.85, 0.85]) k.cyl(0.32, 0.32, 0.16, 0x23262d, X(19 + i * 2.2 + s), Y + 1, Z(21.4), 8, 0, 0, Math.PI / 2);
    }
    for (const z of [-6, -2]) {
      for (const x of [20, 30]) k.box(0.14, 2.2, 0.14, 0x4d535e, X(x), Y + 1.1, Z(z));
      k.box(10, 0.04, 0.04, 0x9aa0aa, X(25), Y + 2.1, Z(z));
      for (let i = 0; i < 5; i++) k.box(1, 1.2, 0.04, i % 2 ? 0xd9822b : 0xcfc9b8, X(21.4 + i * 1.8), Y + 1.5, Z(z), 0, 0.06 * (i - 2));
    }
    // malla de la zona restringida, cortada junto al muro sur
    for (const [a, b] of [[-9, 18.5], [22.5, 25.2]]) {
      bars(k, -22, a, -22, b, 3.2, 0x6f7682);
      thin(-22.1, -21.9, a, b, 3.2);
    }
    I.sign("ZONA RESTRINGIDA", X(-21.85), Y + 2.4, Z(4), 4.4, Math.PI / 2);
    // depósito de agua
    for (const dx of [-1.8, 1.8])
      for (const dz of [-1.8, 1.8]) {
        k.box(0.3, 6.4, 0.3, 0x5a4a3c, X(TANK.x + dx), Y + 3.2, Z(TANK.z + dz));
        I.solid(X(TANK.x + dx - 0.2), X(TANK.x + dx + 0.2), Z(TANK.z + dz - 0.2), Z(TANK.z + dz + 0.2), Y - 0.2, Y + 6.4);
      }
    k.cyl(2.7, 2.7, 3, 0x8d5a44, X(TANK.x), Y + 7.9, Z(TANK.z), 12);
    const top = new THREE.ConeGeometry(2.95, 1.1, 12);
    k.add(top, 0x5c3a2e, X(TANK.x), Y + 9.95, Z(TANK.z));
    top.dispose();
    k.cyl(0.14, 0.14, 6.4, 0x6f7682, X(TANK.x), Y + 3.2, Z(TANK.z), 6);
    k.cyl(0.9, 0.9, 0.03, 0x2a4a66, X(TANK.x), Y + 0.06, Z(TANK.z), 12);
  }

  /* ---------- la llave ---------- */
  let keyMesh = null;
  function key() {
    keyMesh = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color: 0xffd34a });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 5, 12), m);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.06), m);
    shaft.position.x = 0.36;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), m);
    tooth.position.set(0.54, -0.08, 0);
    keyMesh.add(ring, shaft, tooth);
    keyMesh.position.set(X(TANK.x + 0.7), Y + 0.35, Z(TANK.z));
    scene.add(keyMesh);
  }

  /* ---------- reflectores ---------- */
  const beams = [];
  function searchlights() {
    const specs = [
      { cx: 2, cz: 10, ax: 15, az: 8, w: 0.43, v: 0.71, ph: 0, from: [WALL.x1, WALL.z1] },
      { cx: 23, cz: 4, ax: 8, az: 15, w: 0.57, v: 0.37, ph: 2.2, from: [WALL.x1, WALL.z0] },
      { cx: -28, cz: -1, ax: 7, az: 9, w: 0.5, v: 0.66, ph: 4.1, from: [WALL.x0, WALL.z1] },
    ];
    const disc = new THREE.CircleGeometry(3.2, 24);
    disc.rotateX(-Math.PI / 2);
    for (const s of specs) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.32, depthWrite: false });
      const spot = new THREE.Mesh(disc, mat);
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 3, 1, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }),
      );
      const from = new THREE.Vector3(X(s.from[0]), Y + WALL.h + 2.2, Z(s.from[1]));
      spot.renderOrder = cone.renderOrder = 2;
      scene.add(spot, cone);
      beams.push(Object.assign(s, { spot, cone, from, t: s.ph }));
    }
  }
  const UP = new THREE.Vector3(0, 1, 0),
    dir = new THREE.Vector3();
  function sweep(dt, alarm) {
    for (const b of beams) {
      b.t += dt * (alarm ? 1.7 : 1);
      const x = X(b.cx + Math.sin(b.t * b.w) * b.ax),
        z = Z(b.cz + Math.sin(b.t * b.v + b.ph) * b.az);
      b.spot.position.set(x, Y + 0.08, z);
      dir.set(b.from.x - x, b.from.y - Y, b.from.z - z);
      const len = dir.length();
      b.cone.position.set((b.from.x + x) / 2, (b.from.y + Y) / 2, (b.from.z + z) / 2);
      b.cone.scale.set(1, len, 1);
      b.cone.quaternion.setFromUnitVectors(UP, dir.normalize());
      const color = alarm ? 0xff5340 : 0xfff3b0;
      b.spot.material.color.setHex(color);
      b.cone.material.color.setHex(color);
    }
  }

  /* ---------- puntos de uso ---------- */
  const inRoom = (R, p, pad = 0) => p.x > X(R.x0) - pad && p.x < X(R.x1) + pad && p.z > Z(R.z0) - pad && p.z < Z(R.z1) + pad;
  const insideWalls = (p) => inRoom(WALL, p) && Math.abs(p.y - Y) < 3;
  const spots = {
    guardia: { label: "leer el registro de guardia", at: () => ({ x: X(61.5), z: Z(-3.6), y: 0.9 }) },
    corriente: { label: "subir la palanca", at: () => ({ x: X(POWER.x0 + 1.9), z: Z(13), y: Y }), when: (s) => s === 1 },
    nota: { label: "leer la nota", at: () => ({ x: info.cell.x, z: info.cell.z, y: Y }), when: (s) => s === 2 || s === 3 || s === 4 },
    llave: { label: "recoger la llave", at: () => ({ x: X(TANK.x + 0.7), z: Z(TANK.z), y: Y }), when: (s) => s === 3 },
    caja: { label: "abrir la caja fuerte", at: () => ({ x: X(32.5), z: Z(-28.3), y: Y }), when: () => true },
  };
  for (const k in spots) SPOTN["penon_" + k] = spots[k].label;

  function near() {
    if (!info.built || inCar || inBoat || PS.heli || PS.pk || hp <= 0 || PS.swim) return null;
    const p = player.position;
    if (!I.isPenon(p.x, p.z) && !(Math.abs(p.x - X(66)) < 14 && Math.abs(p.z - P.z) < 10)) return null;
    const step = info.done() ? 0 : info.step();
    for (const k in spots) {
      const s = spots[k],
        a = s.at();
      if (Math.hypot(p.x - a.x, p.z - a.z) < 2 && Math.abs(p.y - a.y) < 2.2 && (!s.when || s.when(step))) return { t: "penon_" + k, k };
    }
    return null;
  }
  /* el objetivo queda escrito en la caja de misión; el aviso solo celebra el avance */
  function setStep(n, title) {
    PROG.paid.penonStep = n;
    if (title) note(title, "Nuevo objetivo", "#ffd33d");
    autoSoon();
  }
  function use(k) {
    const step = info.done() ? 0 : info.step();
    if (k === "guardia") {
      msg("Registro: «Al sur hay una cala tras los farallones. De ahí sube un sendero de cabras. Vigilarlo.»", 7000);
      sfx([420, 560]);
    } else if (k === "corriente") {
      sfx([180, 240, 360, 720]);
      shake = 0.5;
      setStep(2, "Corriente restablecida");
    } else if (k === "nota") {
      msg("Nota del Topo: «La llave duerme donde bebe la torre. La caja está en la Dirección.»", 6500);
      sfx([420, 560]);
      if (step === 2) setStep(3, "El Topo dejó una pista");
    } else if (k === "llave") {
      sfxPickup("med");
      setStep(4, "Llave de la caja fuerte");
    } else if (k === "caja") {
      if (info.done()) msg("La caja ya está vacía. El secreto es tuyo.", 2600);
      else if (step === 4) {
        info.escape = 100;
        sfx([880, 660, 880, 660, 880]);
        shake = 1;
        setStep(5, "El secreto del alcaide");
      } else msg("Cerrada. Falta la llave.", 2400);
    }
  }

  const baseNear = nearSpot;
  nearSpot = function () {
    return near() || baseNear.apply(this, arguments);
  };
  const baseUse = useSpot;
  useSpot = function () {
    const q = !arc && near();
    if (q) {
      use(q.k);
      return true;
    }
    return baseUse.apply(this, arguments);
  };

  /* ---------- recompensa: brillo dorado bajo cualquier vehículo ---------- */
  let glow = null;
  function golden() {
    if (!glow) {
      const g = new THREE.RingGeometry(1.15, 1.9, 28);
      g.rotateX(-Math.PI / 2);
      glow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.renderOrder = 2;
      scene.add(glow);
    }
    const v = info.done() && inCar && !inCar.dead ? inCar : null;
    glow.visible = !!v;
    if (v) {
      const p = v.g.position;
      glow.position.set(p.x, p.y + 0.09, p.z);
      glow.scale.set(v.moto ? 0.65 : 1, 1, v.moto ? 0.8 : 1.25);
      glow.rotation.y = v.h;
      glow.material.opacity = 0.4 + 0.14 * Math.sin(tm * 5);
    }
  }
  function win() {
    PROG.paid.penon = 1;
    PROG.paid.penonStep = 0;
    money += 5000;
    sfx([520, 660, 780, 1040, 1320]);
    banner("¡ESCAPASTE DE EL PEÑÓN!", "+$5000 · Brillo del Alcaide en todos tus vehículos", "#ffd33d");
    autoSoon();
  }

  /* ---------- cada cuadro ---------- */
  let seen = 0,
    windT = 0,
    doorsOpen = false,
    showing = false;
  function tick(dt) {
    const p = player.position,
      far = Math.hypot(p.x - P.x, p.z - P.z);
    golden();
    const near2 = far < 260;
    for (const b of beams) b.spot.visible = b.cone.visible = near2;
    if (!APP.session) return;
    const done = info.done();
    let step = done ? 0 : info.step();
    if (step === 5 && info.escape <= 0) {
      // partida cargada a mitad de la huida, o se acabó el tiempo
      PROG.paid.penonStep = step = 4;
    }
    if (near2) sweep(dt, step === 5);
    // al Peñón no se llega por aire (hasta haber resuelto su secreto)
    windT -= dt;
    if (!done && far < 105 && (PS.heli || PS.jetOn)) {
      const nx = (p.x - P.x) / (far || 1),
        nz = (p.z - P.z) / (far || 1),
        push = Math.min(30, (105 - far) * 2 + 9) * dt;
      if (PS.heli) {
        HELI.x += nx * push;
        HELI.z += nz * push;
      } else {
        p.x += nx * push;
        p.z += nz * push;
      }
      if (windT <= 0) {
        windT = 4;
        msg("Viento cruzado: al Peñón no se llega por aire", 2600);
      }
    }
    // recintos: sin techo y con muros bajos mientras estás dentro
    for (const r of rooms) {
      const inside = !inCar && inRoom(r.R, p, 0.35) && Math.abs(p.y - Y) < 4;
      if (inside !== r.open) {
        r.open = inside;
        for (const b of r.tall) b.h = Y + (inside ? r.low : r.height);
        for (const m of r.meshes) m.visible = !inside;
      }
    }
    // rejas de las celdas
    const open = done || step >= 2;
    if (open !== doorsOpen || (open && slide < 1.45)) {
      doorsOpen = open;
      slide = open ? Math.min(1.45, slide + dt * 1.6) : 0;
      for (const m of doorMeshes) {
        m.position.x = slide;
        m.updateMatrix();
      }
      for (const b of doors) b.h = open ? -1 : Y + 2.8;
      for (const m of lights) m.material.color.setHex(open ? 0xffe9b0 : 0x3a3f48);
    }
    if (keyMesh) {
      keyMesh.visible = !done && step === 3;
      keyMesh.rotation.y += dt * 2;
    }
    // la misión empieza al pisar el recinto
    if (!done && step === 0 && insideWalls(p) && !inCar && !PS.heli && !PS.jetOn) {
      setStep(1);
      banner("EL PEÑÓN", "El secreto del alcaide · que no te vean los reflectores", "#ffd33d");
      step = 1;
    }
    // reflectores
    let lit = false;
    if (!done && step > 0 && insideWalls(p) && !rooms.some((r) => r.open))
      lit = beams.some((b) => Math.hypot(p.x - b.spot.position.x, p.z - b.spot.position.z) < 3);
    seen = lit ? seen + dt : Math.max(0, seen - dt * 2);
    if (lit) {
      const el = $("fade");
      el.style.transition = "none";
      el.style.opacity = 0;
    }
    if (seen > 0.7) {
      seen = 0;
      info.caught++;
      if (step === 5) {
        info.escape = Math.max(1, info.escape - 10);
        msg("¡Te enfocaron! −10 s", 1800);
        sfx([300, 200]);
      } else {
        fadeFx();
        p.set(X(13), Y, Z(23.5));
        PS.vx = PS.vz = PS.vy = 0;
        PS.gr = true;
        msg("Te descubrieron: de vuelta a la brecha", 2600);
        sfx([300, 200, 140]);
      }
    }
    // huida
    if (step === 5) {
      info.escape -= dt;
      const out = (PS.swim && far < 125) || !!inBoat || (p.y < 2.4 && p.z > Z(44) && Math.abs(p.x - X(-5)) < 22);
      if (out) {
        info.escape = 0;
        win();
        step = 0;
      } else if (info.escape <= 0) {
        info.escape = 0;
        PROG.paid.penonStep = step = 4;
        msg("Llegaron los guardias: la caja se volvió a cerrar", 3200);
      }
    }
    // objetivo en pantalla
    const show = !info.done() && step > 0 && far < 130 && !mis && !ACTS.busy();
    if (show) {
      const el = $("mis");
      el.style.display = "block";
      el.textContent = step === 5 ? GOALS[5] + " " + Math.ceil(info.escape) + " s" : GOALS[step] + (lit ? " · ¡TE VEN!" : "");
    } else if (showing && !mis && !ACTS.busy()) $("mis").style.display = "none";
    showing = show;
  }

  /* ---------- armado ---------- */
  function build() {
    const k = I.kit("prision"),
      upper = I.kit("prision-alto");
    perimeter(k);
    for (const [fn] of [[cellblock], [office], [powerhouse]]) {
      fn(k, upper);
      const r = rooms[rooms.length - 1];
      r.meshes = upper.flush().concat(r.signs || []);
    }
    yard(k);
    k.flush();
    key();
    searchlights();
    // registro de la caseta del embarcadero
    const g = I.kit("registro");
    g.box(0.9, 0.9, 0.6, 0x6d4a30, X(61.5), 1.35, Z(-5.2));
    g.box(0.5, 0.05, 0.35, 0xfff6c8, X(61.5), 1.84, Z(-5.1), 0.2, 0, 0, true);
    g.flush();
    I.mapExtra.push((c, mx, mz) => {
      const rect = (R, color) => {
        c.fillStyle = color;
        const a = mx(P.x + R.x0),
          b = mx(P.x + R.x1),
          d = mz(P.z + R.z0),
          e = mz(P.z + R.z1);
        c.fillRect(Math.min(a, b), Math.min(d, e), Math.abs(b - a), Math.abs(e - d));
      };
      rect(WALL, "#b0a894");
      rect({ x0: WALL.x0 + 1.5, x1: WALL.x1 - 1.5, z0: WALL.z0 + 1.5, z1: WALL.z1 - 1.5 }, "#77736a");
      for (const R of [BLOCK, OFFICE, POWER]) rect(R, "#5c5750");
    });
    info.built = true;
  }

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    build();
  };
  const baseUpdate = update;
  update = function (dt) {
    const out = baseUpdate.apply(this, arguments);
    if (info.built) tick(dt);
    return out;
  };
  const baseReset = hardReset;
  hardReset = function () {
    info.escape = 0;
    seen = 0;
    return baseReset.apply(this, arguments);
  };

  return { info, use, near, spots, rooms, doors, beams, WALL, BLOCK, OFFICE, POWER, TANK, BREACH };
})();
