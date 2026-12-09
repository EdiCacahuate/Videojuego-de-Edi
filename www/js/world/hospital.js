/* Ciudad Neón · Hospital Central: a donde llegas cuando te eliminan.
   - Un edificio real de la ciudad (fachada, urgencias, ambulancia y helipuerto pintado)
     con su sala interior, que también se puede visitar entrando por la puerta.
   - admit() sustituye al antiguo "reiniciar la partida": curas la vida, se cancela lo que
     estabas haciendo y pagas la atención. Armas, vehículos, apariencia y avances no se tocan.
   Se construye en CITY.build para no alterar la generación de la ciudad. */
const HOSPITAL = (() => {
  const CFG = {
    rate: 0.08, // parte del dinero que cuesta la atención
    cap: 300, // y nunca más que esto
    grace: 180, // segundos: otra caída seguida sale gratis
  };
  const NAME = "Hospital Central",
    DOOR = { x: -42.1, z: 11 }, // la puerta que se convierte en urgencias
    WHITE = 0xa9b8c6, // por debajo del umbral del resplandor
    TEAL = 0x2fd6b8,
    RED = 0xff4a63,
    BLUE = 0x2a6bff;
  const info = { door: null, admits: 0, fee: 0 };
  let room = null,
    lastAdmit = -1e9,
    lamps = null;

  /* ---------- piezas: una sola malla por color ---------- */
  function kit(parent) {
    const lots = new Map();
    function box(color, w, h, d, x, y, z, glowing) {
      const key = color + (glowing ? "g" : "");
      let lot = lots.get(key);
      if (!lot) lots.set(key, (lot = { color, glowing, p: [], n: [] }));
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
      g.translate(x, y, z);
      lot.p.push(...g.attributes.position.array);
      lot.n.push(...g.attributes.normal.array);
      g.dispose();
    }
    function flush() {
      for (const lot of lots.values()) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(lot.p, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(lot.n, 3));
        g.computeBoundingSphere();
        const m = lot.glowing
          ? new THREE.MeshBasicMaterial({ color: lot.color })
          : new THREE.MeshLambertMaterial({ color: lot.color, emissive: new THREE.Color(lot.color).multiplyScalar(0.12) });
        const mesh = new THREE.Mesh(g, m);
        mesh.userData.farOnly = true;
        parent.add(mesh);
      }
      lots.clear();
    }
    return { box, flush };
  }

  /* rótulo nítido: lienzo grande con filtrado normal */
  function panel(w, h, draw) {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = Math.max(32, Math.round((512 * h) / w));
    draw(cv.getContext("2d"), cv.width, cv.height);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    mesh.userData.farOnly = true;
    return mesh;
  }
  function words(g, text, x, y, size, color, max) {
    g.fillStyle = color;
    g.font = "900 " + size + "px Orbitron,'Arial Black',Arial,sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, x, y, max);
  }
  /* emblema: la H azul de las señales de hospital */
  function drawH(g, x, y, s) {
    g.fillStyle = "#2a6bff";
    g.fillRect(x, y, s, s);
    g.strokeStyle = "#ffffff";
    g.lineWidth = s * 0.05;
    g.strokeRect(x + s * 0.07, y + s * 0.07, s * 0.86, s * 0.86);
    words(g, "H", x + s / 2, y + s * 0.54, s * 0.62, "#ffffff");
  }

  /* ---------- fachada en la ciudad ---------- */
  function facade(door) {
    const B = door.B,
      n = door.n,
      t = [-n[1], n[0]], // a lo largo de la fachada
      G = new THREE.Group(),
      k = kit(G),
      yaw = Math.atan2(n[0], n[1]),
      width = Math.min(13, (B.hw || 7) * 2 - 0.6);
    scene.add(G);
    G.position.set(door.wx, 0, door.wz);
    G.rotation.y = yaw; // dentro del grupo: +z sale de la pared, x corre por la fachada

    // franjas blancas que distinguen el edificio desde lejos
    for (const y of [4.55, Math.max(8.2, B.top - 0.5)]) k.box(WHITE, width, 0.28, 0.2, 0, y, 0.1);
    for (const x of [-width / 2 + 0.2, width / 2 - 0.2]) k.box(WHITE, 0.34, B.top, 0.16, x, B.top / 2, 0.08);
    // marquesina de urgencias en voladizo
    k.box(WHITE, 6.2, 0.22, 2.3, 0, 3.5, 1.15);
    k.box(RED, 6.2, 0.1, 0.06, 0, 3.38, 2.32, true);
    k.box(0x9fe8ff, 2.6, 0.04, 1.4, 0, 3.37, 1.2, true);
    // banda del suelo que guía hasta la puerta
    k.box(RED, 0.18, 0.02, 2.4, -1.5, 0.06, 1.3, true);
    k.box(RED, 0.18, 0.02, 2.4, 1.5, 0.06, 1.3, true);
    k.flush();

    const er = panel(5.6, 0.8, (g, w, h) => {
      g.fillStyle = "#b3122f";
      g.fillRect(0, 0, w, h);
      words(g, "URGENCIAS", w / 2, h * 0.54, h * 0.7, "#ffffff", w * 0.9);
    });
    er.position.set(0, 3.98, 2.3);
    G.add(er);

    const name = panel(Math.min(10, width - 1), 2.1, (g, w, h) => {
      g.fillStyle = "#0e2138";
      g.fillRect(0, 0, w, h);
      drawH(g, h * 0.12, h * 0.12, h * 0.76);
      words(g, "HOSPITAL", h + (w - h) / 2, h * 0.4, h * 0.36, "#e8f4fa", w - h - 20);
      words(g, "CENTRAL", h + (w - h) / 2, h * 0.76, h * 0.22, "#59e0c6", w - h - 20);
    });
    name.position.set(0, Math.min(B.top - 2, 6.6), 0.24);
    G.add(name);

    // H grande en la azotea, para ubicarlo desde el helicóptero
    const roof = panel(6, 6, (g, w) => {
      g.fillStyle = "#26303f";
      g.fillRect(0, 0, w, w);
      g.strokeStyle = "#ffd33d";
      g.lineWidth = 18;
      g.beginPath();
      g.arc(w / 2, w / 2, w * 0.42, 0, Math.PI * 2);
      g.stroke();
      words(g, "H", w / 2, w * 0.53, w * 0.5, "#ffffff");
    });
    roof.rotation.x = -Math.PI / 2;
    roof.position.set(0, B.top + 0.06, -(B.hw || 7));
    G.add(roof);

    ambulance(door.wx + n[0] * 2.3 + t[0] * 6.4, door.wz + n[1] * 2.3 + t[1] * 6.4, Math.atan2(t[0], t[1]));
  }

  function ambulance(x, z, h) {
    const G = new THREE.Group(),
      k = kit(G);
    G.position.set(x, 0, z);
    G.rotation.y = h;
    scene.add(G);
    k.box(WHITE, 2.1, 1.55, 2.9, 0, 1.4, -0.65); // caja de atención
    k.box(WHITE, 2.0, 1.1, 1.25, 0, 1.15, 1.42); // cabina
    k.box(0x1d2b40, 1.84, 0.55, 0.08, 0, 1.4, 2.06); // parabrisas
    for (const s of [-1, 1]) {
      k.box(0x1d2b40, 0.06, 0.42, 0.7, s * 1.01, 1.42, 1.5);
      k.box(RED, 0.05, 0.24, 2.9, s * 1.06, 1.25, -0.65);
      k.box(TEAL, 0.06, 0.7, 0.22, s * 1.07, 1.7, -0.7);
      k.box(TEAL, 0.06, 0.22, 0.7, s * 1.07, 1.7, -0.7);
      for (const wz of [-1.45, 1.35]) {
        k.box(0x14151a, 0.34, 0.78, 0.78, s * 0.95, 0.4, wz);
        k.box(0xc9ced8, 0.36, 0.3, 0.3, s * 0.96, 0.4, wz);
      }
      k.box(0xfff4c4, 0.34, 0.18, 0.06, s * 0.66, 0.9, 2.07, true);
      k.box(RED, 0.34, 0.18, 0.06, s * 0.7, 0.95, -2.12, true);
    }
    k.box(0x2b2f39, 2.14, 0.3, 4.35, 0, 0.62, 0);
    k.flush();
    lamps = [RED, BLUE].map((color, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.3), new THREE.MeshBasicMaterial({ color }));
      m.position.set(i ? 0.45 : -0.45, 1.82, 1.2);
      G.add(m);
      return m;
    });
    lamps.x = x;
    lamps.z = z;
    // colisión según su orientación
    const along = Math.abs(Math.sin(h)),
      w = along * 4.4 + (1 - along) * 2.2,
      d = (1 - along) * 4.4 + along * 2.2;
    addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 2.2).nograb = true;
  }

  /* ---------- sala interior ---------- */
  function ward() {
    const cz = 4 * 70, // las cuatro salas del núcleo ocupan 0, 70, 140 y 210
      x0 = PKX,
      G = new THREE.Group(),
      R = { x: x0, z: cz, G, anim: [], walls: [], trims: [], spots: [[0, 0]], people: [], exits: [], base: 0x4d7c7a };
    scene.add(G);
    G.visible = false;
    G.position.set(x0, 0, cz);
    const k = kit(G);
    const flat = (w, d, color, y, x, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color }));
      m.position.set(x || 0, y, z || 0);
      G.add(m);
      return m;
    };
    const solid = (color, w, h, d, x, z, y) => {
      k.box(color, w, h, d, x, (y || 0) + h / 2, z);
      addBox(x0 + x - w / 2, x0 + x + w / 2, cz + z - d / 2, cz + z + d / 2, h).nograb = true;
    };
    flat(90, 90, 0x06040d, -0.03);
    flat(2 * PKW, 2 * PKD, 0x42586a, 0.02);
    for (let a = -PKW + 2; a < PKW; a += 2) flat(0.05, 2 * PKD, 0x5f7789, 0.035, a, 0);
    for (let b = -PKD + 2; b < PKD; b += 2) flat(2 * PKW, 0.05, 0x5f7789, 0.036, 0, b);

    // muros de una sola cara, como las demás salas
    const wall = new THREE.MeshBasicMaterial({ color: 0x4d7c7a }),
      side = new THREE.MeshBasicMaterial({ color: 0x3f6866 }),
      trim = new THREE.MeshBasicMaterial({ color: 0x2a9c88 });
    R.walls = [wall, side];
    R.trim = trim;
    for (const [w, x, z, ry, m] of [
      [2 * PKW, 0, PKD, Math.PI, wall],
      [2 * PKW, 0, -PKD, 0, wall],
      [2 * PKD, PKW, 0, -Math.PI / 2, side],
      [2 * PKD, -PKW, 0, Math.PI / 2, side],
    ]) {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, 6), m);
      face.position.set(x, 3, z);
      face.rotation.y = ry;
      G.add(face);
      for (const y of [1.1, 5.5]) {
        const band = new THREE.Mesh(new THREE.PlaneGeometry(w, y < 2 ? 0.22 : 0.14), trim);
        band.position.set(x, y, z);
        band.rotation.y = ry;
        band.translateZ(0.04);
        G.add(band);
      }
    }
    for (const [a, b, c, d] of [
      [-PKW - 2, -PKW, -PKD - 2, PKD + 2],
      [PKW, PKW + 2, -PKD - 2, PKD + 2],
      [-PKW, PKW, PKD, PKD + 2],
      [-PKW, PKW, -PKD - 2, -PKD],
    ])
      addBox(x0 + a, x0 + b, cz + c, cz + d, 14).nograb = true;

    // tres camas con cortina y monitor
    const traces = [];
    for (const [i, x] of [-5.6, 0, 5.6].entries()) {
      solid(0x8c9aaa, 1.7, 0.55, 3.1, x, 5.9);
      k.box(WHITE, 1.6, 0.22, 2.95, x, 0.66, 5.9);
      k.box(0x5fb7e8, 1.62, 0.1, 1.8, x, 0.8, 5.35);
      k.box(0xbcc8d4, 1.0, 0.18, 0.6, x, 0.84, 7.05);
      k.box(0x8c9aaa, 1.8, 1.1, 0.14, x, 0.9, 7.55);
      k.box(0xc9ced8, 0.07, 2.2, 0.07, x - 1.25, 1.1, 6.8); // portasuero
      k.box(0x7fc6d8, 0.26, 0.42, 0.14, x - 1.25, 2.1, 6.8);
      if (i < 2) solid(0x6fc4bb, 0.14, 2.4, 3.2, x + 2.8, 6.2);
      k.box(0x1d2b40, 1.25, 0.85, 0.12, x + 1.35, 2.35, 7.9);
      // latido en pantalla: pequeños tramos que suben y bajan
      for (let q = 0; q < 9; q++) {
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: 0x57ff9a }));
        dot.position.set(x + 0.87 + q * 0.12, 2.35, 7.82);
        G.add(dot);
        traces.push({ m: dot, q, ph: i * 3 });
      }
    }
    R.anim.push((time) => {
      const beat = Math.floor(time * 9);
      for (const t of traces) {
        const step = (beat + t.ph + t.q) % 9;
        t.m.position.y = 2.35 + (step === 3 ? 0.24 : step === 4 ? -0.18 : 0);
      }
    });

    // recepción, sillas de espera, botiquín y plantas
    solid(WHITE, 4.4, 1.15, 1.1, -5.2, -4.4);
    k.box(TEAL, 4.5, 0.12, 1.2, -5.2, 1.2, -4.4, true);
    k.box(0x1d2b40, 0.7, 0.5, 0.08, -4.3, 1.55, -4.4);
    for (let q = 0; q < 4; q++) {
      solid(0x3f78c9, 0.9, 0.5, 0.85, 3.2 + q * 1.15, -6.6);
      k.box(0x3f78c9, 0.9, 0.8, 0.14, 3.2 + q * 1.15, 0.9, -6.98);
    }
    solid(WHITE, 0.7, 2.4, 2.2, 9.4, -0.5);
    k.box(TEAL, 0.05, 0.7, 0.2, 9.02, 1.7, -0.5, true);
    k.box(TEAL, 0.05, 0.2, 0.7, 9.02, 1.7, -0.5, true);
    for (const x of [-9, 9]) {
      solid(0x8a5a3a, 0.8, 0.8, 0.8, x, 7);
      k.box(0x2e9a4a, 1.0, 1.1, 1.0, x, 1.35, 7);
    }
    // portal de salida (mismo lugar que en las demás salas)
    k.box(0x0d0820, 0.06, 3.4, 2.6, -PKW + 0.04, 1.7, 0, true);
    for (const z of [-1.42, 1.42]) k.box(0x45fff0, 0.1, 3.5, 0.16, -PKW + 0.08, 1.75, z, true);
    k.box(0x45fff0, 0.1, 0.16, 3, -PKW + 0.08, 3.5, 0, true);
    k.flush();

    const out = panel(2.4, 0.7, (g, w, h) => {
      g.fillStyle = "#0d0820";
      g.fillRect(0, 0, w, h);
      words(g, "SALIR", w / 2, h * 0.54, h * 0.66, "#45fff0");
    });
    out.position.set(-PKW + 0.12, 4.2, 0);
    out.rotation.y = Math.PI / 2;
    G.add(out);
    R.exits.push({ x: x0 - PKW + 0.8, z: cz, act: "out" });

    const title = panel(7.5, 1.4, (g, w, h) => {
      g.fillStyle = "#0e2138";
      g.fillRect(0, 0, w, h);
      drawH(g, h * 0.12, h * 0.12, h * 0.76);
      words(g, "HOSPITAL CENTRAL", h + (w - h) / 2, h * 0.54, h * 0.32, "#e8f4fa", w - h - 20);
    });
    title.position.set(0, 4.1, PKD - 0.08);
    title.rotation.y = Math.PI;
    G.add(title);

    // enfermera en recepción y médico junto a las camas
    for (const [x, z, face, top, legs] of [
      [-5.8, -5.7, 0, 0x3fa89a, 0x2c6c66],
      [3.0, 3.6, -2.2, 0xb4c2d0, 0x34507a],
    ]) {
      const h = human(top, legs);
      h.position.set(x, 0, z);
      h.rotation.y = face;
      G.add(h);
      R.people.push({ h, ph: x });
    }
    return R;
  }

  /* ---------- construcción ---------- */
  function build() {
    if (room) return;
    let door = null,
      best = 9;
    for (const d of DOORS) {
      const far = Math.hypot(d.x - DOOR.x, d.z - DOOR.z);
      if (far < best) ((best = far), (door = d));
    }
    if (!door) return;
    DNAMES.push(["HOSPITAL", "#7dffd4"]);
    DTHEME.push("hospital");
    door.th = DTHEME.length - 1;
    door.hospital = true;
    PLACE.RULES["pk:hospital"] = { safe: true, why: "Hospital: aquí no se usan armas" };
    room = ROOMS.hospital = ward();
    facade(door);
    info.door = door;
  }

  function show(door, name, x, z, facing) {
    resetPS(0);
    PS.pk = { D: door, R: room, name, face: face, items: [], arm: false };
    room.G.visible = true;
    player.position.set(room.x + x, 0, room.z + z);
    face = facing;
    camA = 0;
    player.rotation.y = facing;
    camY = 0;
    curInt = null;
    fadeFx();
  }

  const baseEnter = enterPocket;
  enterPocket = function (door) {
    if (!door.hospital || !room) return baseEnter.apply(this, arguments);
    if (PS.pk || inCar || inBoat || PS.heli || hp <= 0) return;
    show(door, NAME, -PKW + 3.2, 0, Math.PI / 2);
    camA = Math.PI / 2;
    tone(300, 760, 0.18, "square", 0.04);
    zoneToast(NAME);
  };

  /* ---------- ingreso ---------- */
  function price() {
    if (money <= 0) return { fee: 0, why: "sin costo: urgencias atiende a todos" };
    if (tm - lastAdmit < CFG.grace) return { fee: 0, why: "sin costo por reingreso" };
    const fee = Math.min(money, CFG.cap, Math.ceil((money * CFG.rate) / 5) * 5);
    return { fee, why: "atención médica −$" + fee };
  }

  function admit() {
    if (TUT.on) tutStop();
    ACTS.abort("Te llevaron al hospital");
    warpOut(); // cierra la misión, sale de salas, vehículos y helicóptero
    evReset();
    aimClear();
    for (const key in k) k[key] = false;
    NOTEQ.length = 0;
    heat = 0;
    stars = 0;
    prevStars = 0;
    WANT.pend.length = 0;
    WANT.seen = false;
    WANT.seenT = 99;
    const bill = price();
    money -= bill.fee;
    info.fee = bill.fee;
    info.admits++;
    lastAdmit = tm;
    hp = 100;
    stamina = 100;
    tired = false;
    boost = 0;
    btOn = false;
    slowT = 0;
    shake = 0;
    dmgT = 0;
    seaDist = 0;
    DEATH.why = "";
    build();
    if (info.door) show(info.door, NAME, -2.8, 3.4, Math.PI);
    else player.position.set(START.x, START.y, START.z);
    banner("DADO DE ALTA", NAME + " · " + bill.why, "#7dffd4");
    sfx([392, 523, 659]);
    autoSoon();
  }

  const baseBuild = CITY.build;
  CITY.build = function () {
    const out = baseBuild.apply(this, arguments);
    build();
    return out;
  };
  // en el mapa grande, junto a los refugios
  const basePOIs = mapPOIs;
  mapPOIs = function () {
    const list = basePOIs.apply(this, arguments);
    if (info.door && BM.f.ref) list.push({ x: DOOR.x, z: DOOR.z, k: "hosp", n: NAME, pri: 3 });
    return list;
  };
  const baseReset = hardReset;
  hardReset = function () {
    lastAdmit = -1e9;
    return baseReset.apply(this, arguments);
  };
  const baseUpdate = update;
  update = function () {
    baseUpdate.apply(this, arguments);
    if (PS.pk && PS.pk.R === room && $("tip").textContent.includes("AZOTEA"))
      $("tip").textContent = "Camina a SALIR para volver a la calle";
    if (!lamps || Math.hypot(pp().x - lamps.x, pp().z - lamps.z) > 120) return;
    const on = Math.floor(tm * 3) % 2;
    lamps[0].material.color.setHex(on ? RED : 0x401018);
    lamps[1].material.color.setHex(on ? 0x0c1c46 : BLUE);
  };

  return {
    admit,
    price,
    info,
    CFG,
    get room() {
      return room;
    },
  };
})();
