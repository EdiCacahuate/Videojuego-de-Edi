/* Ciudad Neón · desniveles: cuestas en las calles, un paso elevado con calle por debajo,
   dunas y lomas en terreno abierto y un camino escondido en la costa norte.
   La altura sale de SPANS/spanAt (core.js) y la geometría se genera con la misma función,
   así lo que se ve es lo que se pisa. Debe cargarse después de relief.js. */
const TERRAIN = (() => {
  const HW = 7, // medio ancho de calzada
    ROUND = 0.12,
    GRADE = 1 / (1 - ROUND),
    CELL = 1.25;
  /* calles con cuesta: eje, coordenada de la calle, centro del tramo, meseta, rampa y altura.
     `kick` = parte de la velocidad que la cresta convierte en salto cuando se toma rápido */
  const HILLS = [
    // avenida ondulada de la costa: tres lomas seguidas
    { axis: "x", road: 210, mid: -60, flat: 1.2, run: 15, h: 1.7, kick: 0.2 },
    { axis: "x", road: 210, mid: 0, flat: 1.2, run: 15, h: 1.7, kick: 0.2 },
    { axis: "x", road: 210, mid: 60, flat: 1.2, run: 15, h: 1.7, kick: 0.2 },
    // cuestas largas para despegar
    { axis: "x", road: -210, mid: -60, flat: 1.4, run: 19, h: 3.2, kick: 0.34 },
    { axis: "z", road: 270, mid: 60, flat: 1.4, run: 17, h: 2.5, kick: 0.32 },
    { axis: "x", road: 30, mid: -180, flat: 2, run: 16, h: 2, kick: 0.26 },
    { axis: "x", road: -90, mid: 180, flat: 1.4, run: 18, h: 2.6, kick: 0.32 },
  ];
  /* paso elevado: la avenida sube y la calle transversal pasa por debajo */
  const OVER = { x: 30, z: 150, half: 11, run: 34, h: 4.4 };
  /* lomas suaves en terreno abierto: centro, radios, altura y suelo */
  const MOUNDS = [
    { x: 304, z: -4, rx: 11, rz: 12, h: 2.3, kind: "sand" },
    { x: 300, z: 51, rx: 8, rz: 11, h: 1.8, kind: "sand" }, // entre el marcador (z 36) y la caseta (z 64)
    { x: 290, z: -60, rx: 11, rz: 11, h: 2.4, kind: "grass" },
    { x: 125, z: -151, rx: 24, rz: 8, h: 2.1, kind: "grass" },
    { x: 0, z: -267, rx: 15, rz: 6.3, h: 2.2, kind: "grass" }, // mirador escondido
    { x: 30, z: -240, rx: 5, rz: 8, h: 0.9, kind: "dirt" },
    { x: -30, z: -240, rx: 5, rz: 8, h: 0.9, kind: "dirt" },
  ];
  /* camino escondido entre los edificios del norte: sale y regresa al anillo */
  const TRAIL = [[30, -217], [30, -262], [24, -268], [-24, -268], [-30, -262], [-30, -217]];
  const info = { hills: [], mounds: [], over: null, trail: TRAIL, walls: 0, launches: 0 };

  const { quad, block, flush } = RELIEF.maker();

  /* perfil de rampa recta con pie y cresta cortos; s = distancia al centro */
  const profile = (flat, run, h) => (s) => {
    const u = clamp((flat + run - Math.abs(s)) / run, 0, 1);
    if (u < ROUND) return (h * GRADE * u * u) / (2 * ROUND);
    if (u > 1 - ROUND) return h * (1 - (GRADE * (1 - u) * (1 - u)) / (2 * ROUND));
    return h * GRADE * (u - ROUND / 2);
  };

  /* un tramo de calzada elevada entre sa y sb; `at(s, a, y)` lo orienta */
  function slab(at, y, sa, sb, deck, accent) {
    const a = y(sa),
      b = y(sb);
    quad("road", at(sa, -HW, a + 0.03), at(sa, HW, a + 0.03), at(sb, HW, b + 0.03), at(sb, -HW, b + 0.03), [
      [0, sa / 10], [1, sa / 10], [1, sb / 10], [0, sb / 10],
    ]);
    if (deck) quad("dark", at(sa, -HW, a - 0.45), at(sa, HW, a - 0.45), at(sb, HW, b - 0.45), at(sb, -HW, b - 0.45));
    for (const side of [-1, 1]) {
      const e = side * HW,
        lo = deck ? a - 0.45 : -0.02,
        lob = deck ? b - 0.45 : -0.02;
      quad("stone", at(sa, e, lo), at(sa, e, a + 0.03), at(sb, e, b + 0.03), at(sb, e, lob));
      if (Math.max(a, b) < 0.4) continue;
      const i = e - side * 0.32;
      // pretil con línea de neón
      quad("stone", at(sa, e, a), at(sa, e, a + 0.5), at(sb, e, b + 0.5), at(sb, e, b));
      quad("stone", at(sa, i, a), at(sa, i, a + 0.5), at(sb, i, b + 0.5), at(sb, i, b));
      quad(accent, at(sa, i, a + 0.5), at(sa, e, a + 0.5), at(sb, e, b + 0.5), at(sb, i, b + 0.5));
    }
  }

  /* pretiles con colisión; en el tablero quedan abiertos por debajo */
  function rails(axis, road, mid, y, sa, sb, deck) {
    const a = y(sa),
      b = y(sb),
      hi = Math.max(a, b);
    if (hi < 0.4) return;
    for (const side of [-1, 1]) {
      const e = road + side * (HW - 0.16),
        wall =
          axis === "x"
            ? RELIEF.solid(mid + sa, mid + sb, e - 0.18, e + 0.18, hi + 0.55)
            : RELIEF.solid(e - 0.18, e + 0.18, mid + sa, mid + sb, hi + 0.55);
      if (deck) wall.y0 = Math.min(a, b) - 0.45;
      info.walls++;
    }
  }

  const orient = (axis, road, mid) => (s, a, y) => (axis === "x" ? [mid + s, y, road + a] : [road + a, y, mid + s]);

  function hill(def, i) {
    const { axis, road, mid, flat, run, h } = def,
      p = profile(flat, run, h),
      len = flat + run,
      at = orient(axis, road, mid),
      accent = i % 2 ? "pink" : "cyan";
    SPANS.push(
      axis === "x"
        ? { x0: mid - len, x1: mid + len, z0: road - HW, z1: road + HW, h: (z, x) => p(x - mid) }
        : { x0: road - HW, x1: road + HW, z0: mid - len, z1: mid + len, h: (z) => p(z - mid) },
    );
    const n = Math.ceil((len * 2) / 1.6);
    for (let k = 0; k < n; k++) {
      const sa = -len + (2 * len * k) / n,
        sb = -len + (2 * len * (k + 1)) / n;
      slab(at, p, sa, sb, false, accent);
      rails(axis, road, mid, p, sa, sb, false);
    }
    info.hills.push({ ...def, len });
  }

  function overpass() {
    const { x, z, half, run, h } = OVER,
      p = profile(half, run, h),
      len = half + run,
      at = orient("x", z, x),
      y = (zz, xx) => p(xx - x);
    // rampas macizas y, sobre el cruce, un tablero bajo el que se puede pasar
    SPANS.push(
      { x0: x - len, x1: x - half, z0: z - HW, z1: z + HW, h: y },
      { x0: x + half, x1: x + len, z0: z - HW, z1: z + HW, h: y },
      { x0: x - half - 0.01, x1: x + half + 0.01, z0: z - HW, z1: z + HW, h: y, high: true },
    );
    const cuts = [];
    for (let k = 0; k <= 22; k++) cuts.push(-len + (run * k) / 22);
    for (let k = 1; k <= 8; k++) cuts.push(-half + (half * 2 * k) / 8);
    for (let k = 1; k <= 22; k++) cuts.push(half + (run * k) / 22);
    for (let k = 0; k < cuts.length - 1; k++) {
      const sa = cuts[k],
        sb = cuts[k + 1],
        deck = Math.abs((sa + sb) / 2) < half;
      slab(at, p, sa, sb, deck, "cyan");
      rails("x", z, x, p, sa, sb, deck);
    }
    for (const side of [-1, 1]) {
      const face = x + side * half;
      // muro del estribo hacia la calle transversal
      quad("stone", [face, -0.02, z - HW], [face, h - 0.45, z - HW], [face, h - 0.45, z + HW], [face, -0.02, z + HW]);
      block("pink", 0.06, 0.14, HW * 2 - 1, face - side * 0.05, h - 0.75, z);
      block("cyan", 0.06, 0.14, HW * 2 - 1, face - side * 0.05, 0.5, z);
      RELIEF.solid(face + side * 0.05 - 0.15, face + side * 0.05 + 0.15, z - HW + 0.4, z + HW - 0.4, h - 0.45);
      // luces bajo el tablero
      block("cyan", half * 1.7, 0.08, 0.16, x, h - 0.5, z + side * (HW - 1.4));
    }
    // el techo frena la cámara y los saltos
    const roof = RELIEF.solid(x - half, x + half, z - HW, z + HW, h - 0.06);
    roof.y0 = h - 0.45;
    roof.ceiling = true;
    const node = NODES.find((n) => Math.hypot(n.x - x, n.z - z) < 1);
    if (node) node.over = "x"; // en este cruce el tránsito solo sigue derecho
    info.over = { ...OVER, len, roof, node: !!node };
  }

  /* lomas: la altura es una campana y la malla la muestrea en rejilla */
  function mound(def) {
    const { x, z, rx, rz, h } = def;
    const y = (zz, xx) => {
      const d = Math.hypot((xx - x) / rx, (zz - z) / rz);
      return d < 1 ? h * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 0;
    };
    SPANS.push({ x0: x - rx, x1: x + rx, z0: z - rz, z1: z + rz, h: y });
    const nx = Math.ceil((rx * 2) / CELL),
      nz = Math.ceil((rz * 2) / CELL),
      pt = (i, j) => {
        const px = x - rx + (2 * rx * i) / nx,
          pz = z - rz + (2 * rz * j) / nz;
        return [px, y(pz, px) + 0.02, pz];
      };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = pt(i, j),
          b = pt(i, j + 1),
          c = pt(i + 1, j + 1),
          d = pt(i + 1, j),
          top = Math.max(a[1], b[1], c[1], d[1]);
        if (top < 0.05) continue;
        const shade = top > h * 0.72 ? "2" : (i + j) % 2 ? "1" : "0";
        quad(def.kind + shade, a, b, c, d);
      }
    info.mounds.push({ ...def, y });
  }

  function trail() {
    for (let i = 0; i < TRAIL.length - 1; i++) {
      const [ax, az] = TRAIL[i],
        [bx, bz] = TRAIL[i + 1],
        len = Math.hypot(bx - ax, bz - az),
        n = Math.ceil(len / 1.6),
        ox = (-(bz - az) / len) * 2.6,
        oz = ((bx - ax) / len) * 2.6,
        at = (k, side) => {
          const px = ax + ((bx - ax) * k) / n + ox * side,
            pz = az + ((bz - az) * k) / n + oz * side;
          return [px, spanAt(px, pz) + 0.05, pz];
        };
      for (let k = 0; k < n; k++) quad("dirt0", at(k, -1), at(k, 1), at(k + 1, 1), at(k + 1, -1));
      // balizas: pistas del camino sin estorbar el paso
      for (let k = 1; k < n; k += 5)
        for (const side of [-1.25, 1.25]) {
          const [px, py, pz] = at(k, side);
          block("dark", 0.14, 0.7, 0.14, px, py + 0.35, pz);
          block(k % 2 ? "pink" : "cyan", 0.2, 0.16, 0.2, px, py + 0.76, pz);
        }
    }
  }

  function meshes() {
    const road = TXS.deck.clone();
    road.needsUpdate = true;
    road.wrapS = road.wrapT = THREE.RepeatWrapping;
    road.repeat.set(1, 1);
    const side = THREE.DoubleSide;
    const flatMat = (color) => new THREE.MeshLambertMaterial({ color, side });
    const mats = {
      road: new THREE.MeshLambertMaterial({ map: road, side }),
      stone: flatMat(0x7d808c),
      dark: flatMat(0x363845),
      pink: new THREE.MeshBasicMaterial({ color: 0xc4357f, side }),
      cyan: new THREE.MeshBasicMaterial({ color: 0x2aa9b8, side }),
    };
    const ground = { sand: [0xd9b36a, 0xd0a860, 0xe8c783], grass: [0x4f8a52, 0x47804a, 0x66a35f], dirt: [0x8c6a4c, 0x846345, 0xa07d5b] };
    for (const [kind, tones] of Object.entries(ground))
      tones.forEach((color, i) => (mats[kind + i] = flatMat(color)));
    flush(mats, "desnivel");
  }

  /* estructuras derribables que quedaron dentro de una subida: se retiran */
  function clearProps() {
    for (const d of DS)
      if (spanAt(d.x, d.z) > 0.3) {
        d.x = d.z = 5000;
        d.m.position.set(5000, -60, 5000);
        d.m.visible = false;
      }
  }

  function build() {
    HILLS.forEach(hill);
    overpass();
    MOUNDS.forEach(mound);
    trail();
    meshes();
    RELIEF.raise();
    clearProps();
  }

  const underDeck = (p) => Math.abs(p.x - OVER.x) < OVER.half && Math.abs(p.z - OVER.z) < HW;

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    build();
  };
  /* cresta tomada a fondo: el coche de la jugadora despega como en una rampa */
  function launch(c) {
    const p = c.g.position,
      speed = Math.hypot(c.vx, c.vz);
    if (speed < 18) return;
    for (const d of info.hills) {
      const along = d.axis === "x" ? p.x - d.mid : p.z - d.mid,
        across = d.axis === "x" ? p.z - d.road : p.x - d.road,
        heading = Math.abs(d.axis === "x" ? c.vx : c.vz) / speed;
      if (Math.abs(across) > HW || Math.abs(along) > d.flat + 4 || heading < 0.9 || c.y < d.h - 0.8) continue;
      c.vy = Math.max(c.vy, speed * d.kick);
      c.stunt = true; // aterriza sin daño y admite giros, igual que las rampas
      c.spin = c.spinV = 0;
      c.spun = false;
      info.launches++;
      sfx([400, 700, 1000]);
      return;
    }
  }
  const baseDrive = drive;
  drive = function (c) {
    const wasUp = c.up;
    baseDrive.apply(this, arguments);
    if (c === inCar && !wasUp && c.up && c.vy > 0) launch(c);
  };

  const baseFoot = footUpdate;
  footUpdate = function () {
    baseFoot.apply(this, arguments);
    // saltando bajo el tablero, la cabeza topa con él
    const p = player.position,
      top = OVER.h - 0.45 - 2.2;
    if (p.y > top && p.y < OVER.h - 1 && underDeck(p)) {
      p.y = top;
      PS.vy = Math.min(PS.vy, 0);
    }
  };
  const baseHeld = placeAI;
  placeAI = function (c) {
    // el tránsito no reaparece dentro del cruce elevado
    for (let i = 0; i < 4; i++) {
      baseHeld.call(this, c);
      const p = c.g.position;
      if (Math.hypot(p.x - OVER.x, p.z - OVER.z) > OVER.half + OVER.run) return;
    }
  };

  return { info, HW };
})();
