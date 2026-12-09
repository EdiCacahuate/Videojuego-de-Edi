/* Ciudad Neón · lo que se ve de la bahía y Las Colinas (reglas en world/bay.js).
   Todo se dibuja con color por vértice, unido por zonas de 120 m para gastar pocas llamadas.
   Los edificios altos usan las mismas fachadas que la ciudad central.
   Se construye junto con la ciudad: no crea nada al cargar. */
const BAYCITY = (() => {
  const { H, XL, ZL, NH, CELL, ROAD, WALK, LAND, ISLE, PIER, BRIDGES, SNAKE, deckH, downtown } = BAY;
  const info = { chunks: 0, tris: 0, houses: 0, towers: 0, trees: 0, lamps: 0, boxes: 0, cable: null };
  let seed = 90210;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (list) => list[(rand() * list.length) | 0];

  /* ---------- geometría por zonas ---------- */
  const bags = new Map(),
    tint = new THREE.Color();
  function bag(kind, x, z) {
    const key = kind + "|" + Math.floor(x / 120) + "|" + Math.floor(z / 120);
    let b = bags.get(key);
    if (!b) bags.set(key, (b = { kind, p: [], c: [] }));
    return b;
  }
  function tri(b, p, q, r, color) {
    tint.setHex(color);
    for (const v of [p, q, r]) {
      b.p.push(v[0], v[1], v[2]);
      b.c.push(tint.r, tint.g, tint.b);
    }
  }
  function quad(kind, a, b, c, d, color) {
    const t = bag(kind, (a[0] + c[0]) / 2, (a[2] + c[2]) / 2);
    tri(t, a, b, c, color);
    tri(t, a, c, d, color);
  }
  /* caja alineada a los ejes, sin cara inferior (salvo que se pida) */
  function box(kind, x0, x1, y0, y1, z0, z1, color, under) {
    const A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0, z1], D = [x0, y0, z1],
      E2 = [x0, y1, z0], F = [x1, y1, z0], G = [x1, y1, z1], I = [x0, y1, z1];
    quad(kind, E2, F, G, I, color);
    quad(kind, A, B, F, E2, color);
    quad(kind, B, C, G, F, color);
    quad(kind, C, D, I, G, color);
    quad(kind, D, A, E2, I, color);
    if (under) quad(kind, A, B, C, D, color);
  }
  /* viga recta entre dos puntos */
  function beam(kind, a, b, t, color) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2],
      len = Math.hypot(dx, dy, dz) || 1;
    let sx = dz, sz = -dx;
    const s = Math.hypot(sx, sz);
    if (s < 1e-4) ((sx = 1), (sz = 0));
    else ((sx /= s), (sz /= s));
    const ux = (dy * sz) / len, uy = (dz * sx - dx * sz) / len, uz = (-dy * sx) / len;
    const h = t / 2,
      at = (p, i, j) => [p[0] + sx * i * h + ux * j * h, p[1] + uy * j * h, p[2] + sz * i * h + uz * j * h];
    for (const [i, j, k, l] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]])
      quad(kind, at(a, i, j), at(a, k, l), at(b, k, l), at(b, i, j), color);
  }
  /* geometría de THREE colocada en el mundo (torres redondas, copas…) */
  function shape(kind, geo, color, x, y, z, turn) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (turn) g.rotateY(turn);
    g.translate(x, y, z);
    const t = bag(kind, x, z),
      p = g.attributes.position.array;
    tint.setHex(color);
    for (let i = 0; i < p.length; i += 3) {
      t.p.push(p[i], p[i + 1], p[i + 2]);
      t.c.push(tint.r, tint.g, tint.b);
    }
    g.dispose();
    geo.dispose();
  }
  function flush() {
    const side = THREE.DoubleSide;
    const solid = new THREE.MeshLambertMaterial({ vertexColors: true, side }),
      glass = glow(0x7f9cc0, 0xffe0a8, { vertexColors: true, side }),
      neon = glow(0x8a8f9c, 0xffffff, { vertexColors: true, side });
    const mats = { solid, glass, neon };
    for (const b of bags.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mats[b.kind]);
      m.matrixAutoUpdate = false;
      m.name = "colinas-" + b.kind;
      scene.add(m);
      info.chunks++;
      info.tris += b.p.length / 9;
    }
    bags.clear();
  }
  const wall = (x0, x1, z0, z1, h) => (info.boxes++, addBox(x0, x1, z0, z1, h));
  const corners = (x0, x1, z0, z1) => [H(x0, z0), H(x1, z0), H(x0, z1), H(x1, z1), H((x0 + x1) / 2, (z0 + z1) / 2)];

  /* ---------- terreno y calzadas ---------- */
  const ASPHALT = 0x3b3c49, SIDE = 0xaaa7b8, CURB = 0x8b8899;
  function cuts(from, to, lines) {
    const set = new Set([from, to]);
    for (const l of lines)
      for (const d of [-WALK, -8, -ROAD, 0, ROAD, 8, WALK]) set.add(l + d);
    const list = [...set].filter((v) => v >= from && v <= to).sort((a, b) => a - b),
      out = [list[0]];
    // tramos de 10 m como mucho, para seguir las curvas del terreno
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1], b = list[i], n = Math.ceil((b - a) / 10.01);
      for (let k = 1; k <= n; k++) out.push(a + ((b - a) * k) / n);
    }
    return out;
  }
  const near = (v, lines) => lines.reduce((best, l) => Math.min(best, Math.abs(v - l)), 1e9);
  function cellOf(x, z) {
    return [Math.floor((XL[0] - x) / CELL), Math.floor((z - ZL[0]) / CELL)];
  }
  const isPark = (i, j) =>
    (i === 3 && j === 8) || (i === 6 && j === 2) || (i === 1 && j === 9) || (i === 5 && j === 5);
  function ground() {
    const xs = cuts(LAND.x0, LAND.x1, XL), zs = cuts(LAND.z0, LAND.z1, ZL);
    for (let i = 0; i < xs.length - 1; i++)
      for (let j = 0; j < zs.length - 1; j++) {
        const a = xs[i], b = xs[i + 1], c = zs[j], d = zs[j + 1],
          mx = (a + b) / 2, mz = (c + d) / 2;
        if (!BAY.land(mx, mz)) continue;
        const inGrid = mx < XL[0] + WALK && mx > XL[XL.length - 1] - WALK && mz > ZL[0] - WALK && mz < ZL[ZL.length - 1] + WALK,
          du = mz > ZL[0] - ROAD && mz < ZL[ZL.length - 1] + ROAD ? near(mx, XL) : 99,
          dv = mx > XL[XL.length - 1] - ROAD && mx < XL[0] + ROAD ? near(mz, ZL) : 99;
        let color;
        if (du < ROAD || dv < ROAD) color = ASPHALT;
        else if (inGrid && (du < 8 || dv < 8)) color = CURB;
        else if (inGrid && (du < WALK || dv < WALK)) color = SIDE;
        else if (inGrid) {
          const [ci, cj] = cellOf(mx, mz);
          color = downtown(ci, cj) ? 0x77748c : isPark(ci, cj) ? 0x4e8c56 : NH[Math.max(0, Math.min(NH.length - 1, ci))][Math.max(0, cj)] > 22 ? 0x6f8a5c : 0x8d8798;
        } else {
          // malecón y arena hasta la orilla; el puente aterriza sobre pavimento
          const edge = Math.min(mx - LAND.x0, LAND.x1 - mx, mz - LAND.z0, LAND.z1 - mz);
          color = BAY.bridgeAt(mx, mz) || (mx > XL[0] && near(mz, [30, -90]) < ROAD) ? ASPHALT : edge < 9 ? 0xdcbc82 : 0xb0a38f;
        }
        if ((i + j) % 2) color -= 0x040404;
        quad("solid", [a, H(a, c), c], [b, H(b, c), c], [b, H(b, d), d], [a, H(a, d), d], color);
        // murete de la costa
        for (const [px, pz, p, q] of [
          [a - 0.5, mz, [a, c], [a, d]],
          [b + 0.5, mz, [b, c], [b, d]],
          [mx, c - 0.5, [a, c], [b, c]],
          [mx, d + 0.5, [a, d], [b, d]],
        ])
          if (!BAY.land(px, pz))
            quad("solid", [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], -2.8, q[1]], [p[0], -2.8, p[1]], 0x6d6a78);
      }
  }
  /* línea pintada que sigue la cuesta */
  function paint(x0, x1, z0, z1, color) {
    quad("solid", [x0, H(x0, z0) + 0.035, z0], [x1, H(x1, z0) + 0.035, z0], [x1, H(x1, z1) + 0.035, z1], [x0, H(x0, z1) + 0.035, z1], color);
  }
  function markings() {
    const YELLOW = 0xe3b93e, WHITE = 0xd8dae4;
    XL.forEach((x, i) =>
      ZL.forEach((z, j) => {
        if (j + 1 < ZL.length) for (let s = 11; s < 49; s += 6) paint(x - 0.11, x + 0.11, z + s, z + s + 3, YELLOW);
        if (i + 1 < XL.length && !(i === SNAKE.i && j === SNAKE.j))
          for (let s = 11; s < 49; s += 6) paint(x - s - 3, x - s, z - 0.11, z + 0.11, YELLOW);
        // pasos de cebra en las cuatro entradas del cruce
        for (const side of [-1, 1])
          for (let k = -5.4; k <= 5.4; k += 2.16) {
            paint(x + k - 0.45, x + k + 0.45, z + side * 9.4 - 0.9, z + side * 9.4 + 0.9, WHITE);
            paint(x + side * 9.4 - 0.9, x + side * 9.4 + 0.9, z + k - 0.45, z + k + 0.45, WHITE);
          }
      }),
    );
  }

  /* ---------- casas pintadas ---------- */
  const PAINTS = [0xf2a7b5, 0x8fd0c8, 0xf6d58a, 0xa9b8f0, 0xcba3e0, 0xf3a07a, 0x9ed69a, 0xe8e2d4, 0x7fb4dd, 0xe57f86];
  const MUTED = [0x9a8fa8, 0x8b9bb0, 0xb08f88, 0x93a396, 0xa8a0b4, 0x7f8aa6];
  const shadeOf = (hex, k) => tint.setHex(hex).multiplyScalar(k).getHex();
  /* casa de frente (nx, nz): (x, z) es el centro de la fachada */
  function house(x, z, nx, nz, w, depth, colors, ends) {
    const tx = Math.abs(nz), tz = Math.abs(nx);
    const at = (u, v, y) => [x + u * tx + v * nx, y, z + u * tz + v * nz];
    const span = (u0, u1, v0, v1) => {
      const a = at(u0, v0, 0), b = at(u1, v1, 0);
      return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[2], b[2])];
    };
    const half = w / 2 - 0.12,
      foot = span(-half, half, -depth, 0),
      hs = corners(...foot),
      base = Math.min(...hs) - 0.3,
      floor = Math.max(...[at(-half, 0, 0), at(half, 0, 0)].map((p) => H(p[0], p[2]))),
      tall = 8.2 + ((rand() * 3) | 0) * 1.1,
      top = Math.max(...hs) + tall,
      color = pick(colors),
      trim = 0xf2eee6,
      roof = pick([0x4a3f5c, 0x5c3a46, 0x34485a]);
    const cube = (kind, u0, u1, v0, v1, y0, y1, c) => {
      const s = span(u0, u1, v0, v1);
      box(kind, s[0], s[1], y0, y1, s[2], s[3], c);
    };
    cube("solid", -half, half, -depth, 0, base, top, color);
    cube("solid", -half, half, -depth - 0.04, 0.04, base, floor + 0.7, shadeOf(color, 0.55));
    cube("solid", -half, half, 0, 0.22, top - 0.3, top + 0.05, trim);
    // tejado a dos aguas con el frontón hacia la calle
    const rise = 1.3 + rand() * 0.9, t = bag("solid", x, z);
    const L = at(-half, 0.1, top), R = at(half, 0.1, top), P = at(0, 0.1, top + rise),
      L2 = at(-half, -depth, top), R2 = at(half, -depth, top), P2 = at(0, -depth, top + rise);
    tri(t, L, R, P, shadeOf(color, 1.08));
    tri(t, L2, R2, P2, shadeOf(color, 0.8));
    quad("solid", L, P, P2, L2, roof);
    quad("solid", P, R, R2, P2, shadeOf(roof, 1.25));
    // mirador saledizo, puerta y ventanas
    const bay0 = -half + 0.5, bay1 = bay0 + w * 0.44;
    cube("solid", bay0, bay1, 0, 0.75, floor + 2.9, top - 0.55, shadeOf(color, 1.12));
    const pane = (u0, u1, v, y0, y1) =>
      quad("glass", at(u0, v, y0), at(u1, v, y0), at(u1, v, y1), at(u0, v, y1), rand() < 0.7 ? 0xffffff : 0x4a5266);
    for (let y = floor + 3.4; y + 1.5 < top - 0.6; y += 2.7) {
      pane(bay0 + 0.35, bay1 - 0.35, 0.77, y, y + 1.6);
      pane(half - 2.3, half - 0.9, 0.03, y, y + 1.6);
    }
    cube("solid", half - 2.35, half - 0.85, 0, 0.08, floor, floor + 2.6, shadeOf(color, 0.4));
    cube("solid", half - 2.6, half - 0.6, 0, 0.95, base, floor + 0.14, 0x9c98a6);
    pane(bay0 + 0.3, bay1 - 0.3, 0.06, floor + 0.9, floor + 2.3);
    // las casas de esquina enseñan el costado: también lleva ventanas
    for (const e of ends || []) {
      const u = e * (half + 0.03);
      for (let v = -depth + 1.6; v < -2; v += 3.2)
        for (let y = floor + 1; y + 1.5 < top - 0.6; y += 2.7)
          quad("glass", at(u, v, y), at(u, v + 1.3, y), at(u, v + 1.3, y + 1.6), at(u, v, y + 1.6), rand() < 0.6 ? 0xffffff : 0x4a5266);
      cube("solid", Math.min(u, u + e * 0.12), Math.max(u, u + e * 0.12), -depth, 0, top - 0.3, top + 0.05, trim);
    }
    wall(...foot, top + rise * 0.4);
    info.houses++;
  }
  function houses(x0, x1, z0, z1, colors) {
    const depth = 11;
    const n = 5, w = (x1 - x0) / n;
    for (let k = 0; k < n; k++) {
      const x = x0 + w * (k + 0.5);
      const ends = k === 0 ? [-1] : k === n - 1 ? [1] : null;
      house(x, z0, 0, -1, w, depth, colors, ends);
      house(x, z1, 0, 1, w, depth, colors, ends);
    }
    const a = z0 + depth + 0.5, b = z1 - depth - 0.5, d = (b - a) / 2;
    for (let k = 0; k < 2; k++) {
      const z = a + d * (k + 0.5);
      house(x0, z, -1, 0, d, depth, colors);
      house(x1, z, 1, 0, d, depth, colors);
    }
  }

  function tree(x, z, big) {
    const y = H(x, z), h = (big ? 3.4 : 2.4) + rand();
    box("solid", x - 0.18, x + 0.18, y - 0.3, y + h, z - 0.18, z + 0.18, 0x5d4636);
    shape("solid", new THREE.IcosahedronGeometry(big ? 2 : 1.4, 0), pick([0x3f8f5a, 0x4fa062, 0x357a52]), x, y + h + 0.7, z, rand() * 3);
    wall(x - 0.22, x + 0.22, z - 0.22, z + 0.22, y + h).thin = true;
    info.trees++;
  }
  function park(x0, x1, z0, z1) {
    for (let k = 0; k < 16; k++) tree(x0 + 3 + rand() * (x1 - x0 - 6), z0 + 3 + rand() * (z1 - z0 - 6), rand() < 0.4);
  }

  /* ---------- distrito alto: las fachadas de la ciudad ---------- */
  const lotOf = (i, j) => [XL[i + 1] + WALK, XL[i] - WALK, ZL[j] + WALK, ZL[j + 1] - WALK];
  const PYR = { i: 1, j: 5 };
  function towers() {
    for (let i = 0; i < XL.length - 1; i++)
      for (let j = 0; j < ZL.length - 1; j++) {
        if (!downtown(i, j) || (i === PYR.i && j === PYR.j) || (i === 1 && j === 3)) continue;
        const [x0, x1, z0, z1] = lotOf(i, j);
        for (const x of [x0 + 9.5, x1 - 9.5])
          for (const z of [z0 + 9.5, z1 - 9.5]) {
            const w = 15 + ((rand() * 3) | 0),
              h = 16 + ((rand() * 9) | 0) * 5 - (i === 0 ? 4 : 0),
              tex = h > 34 ? "glass" : pick(["win", "brick", "glass", "win"]);
            bld(x, z, w, h, pick(pal), tex, 0);
            Object.assign(BLDL[BLDL.length - 1], { ground: true, far: true });
            wall(x - w / 2, x + w / 2, z - w / 2, z + w / 2, h);
            info.towers++;
          }
      }
  }

  /* ---------- hitos ---------- */
  function pyramid() {
    const [x0, x1, z0, z1] = lotOf(PYR.i, PYR.j), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    shape("solid", new THREE.CylinderGeometry(0.6, 18, 82, 4, 1), 0xe9e6ee, x, 41, z, Math.PI / 4);
    for (let y = 5; y < 70; y += 4.2) {
      const half = 12.73 * (1 - y / 84.8) + 0.06;
      for (const s of [-1, 1]) {
        quad("glass", [x - half + 0.7, y, z + s * half], [x + half - 0.7, y, z + s * half], [x + half - 0.9, y + 1.7, z + s * (half - 0.26)], [x - half + 0.9, y + 1.7, z + s * (half - 0.26)], 0xffffff);
        quad("glass", [x + s * half, y, z - half + 0.7], [x + s * half, y, z + half - 0.7], [x + s * (half - 0.26), y + 1.7, z + half - 0.9], [x + s * (half - 0.26), y + 1.7, z - half + 0.9], 0xffffff);
      }
    }
    box("neon", x - 0.25, x + 0.25, 82, 92, z - 0.25, z + 0.25, 0x45fff0);
    for (const [half, top] of [[11, 14], [7.6, 36], [3.8, 58]]) wall(x - half, x + half, z - half, z + half, top);
    for (let k = 0; k < 5; k++) tree(x0 + 2 + k * 9, z1 - 2, false);
  }
  /* torre del mirador, en lo alto del cerro */
  function lookout() {
    const x = -870, z = 180, y = H(x, z);
    shape("solid", new THREE.CylinderGeometry(4.2, 4.8, 24, 14), 0xf1ece0, x, y + 12, z);
    shape("solid", new THREE.CylinderGeometry(5.2, 5.2, 1.2, 14), 0xd9d2c2, x, y + 24.4, z);
    shape("solid", new THREE.CylinderGeometry(3.4, 3.8, 5, 14), 0xf1ece0, x, y + 27.4, z);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      shape("glass", new THREE.BoxGeometry(1.1, 2.6, 0.2), 0xffffff, x + Math.sin(a) * 3.62, y + 27.4, z + Math.cos(a) * 3.62, a);
    }
    wall(x - 3.8, x + 3.8, z - 3.8, z + 3.8, y + 25);
  }
  function antennas() {
    for (const [x, z] of [[-1050, -150], [-1110, -150]]) {
      const y = H(x, z);
      for (const s of [-2.2, 2.2])
        for (const t of [-2.2, 2.2]) beam("solid", [x + s, y, z + t], [x + s * 0.15, y + 34, z + t * 0.15], 0.3, 0xd8d8e0);
      for (let k = 6; k < 34; k += 7) {
        const r = 2.2 * (1 - (k / 34) * 0.85);
        box("solid", x - r, x + r, y + k, y + k + 0.25, z - r, z + r, 0xd8402c, true);
      }
      box("neon", x - 0.35, x + 0.35, y + 34, y + 35, z - 0.35, z + 0.35, 0xff3b30, true);
      wall(x - 2.2, x + 2.2, z - 2.2, z + 2.2, y + 5);
    }
  }

  /* ---------- cuesta en zigzag ---------- */
  function snake() {
    const { x0, x1, z } = SNAKE;
    for (let x = x0 + 9; x < x1 - 9; x += 3) paint(x, Math.min(x + 3, x1 - 9), z - ROAD + 0.2, z + ROAD - 0.2, (x / 3) & 1 ? 0xa4513f : 0x97483a);
    [0.24, 0.41, 0.58, 0.75].forEach((f, k) => {
      const x = x0 + (x1 - x0) * f, s = k % 2 ? 1 : -1,
        za = z + s * ROAD, zb = z - s * 1.2,
        lo = Math.min(za, zb), hi = Math.max(za, zb),
        y0 = Math.min(H(x - 1.2, z), H(x + 1.2, z)), y1 = Math.max(H(x - 1.2, z), H(x + 1.2, z));
      box("solid", x - 1.2, x + 1.2, y0 - 0.3, y1 + 0.55, lo, hi, 0xc9c4d2);
      for (let q = lo + 0.5; q < hi - 0.3; q += 0.8)
        shape("solid", new THREE.IcosahedronGeometry(0.55, 0), pick([0xff5fa8, 0xffd33d, 0xff7043, 0xb388ff, 0x66bb6a]), x + (rand() - 0.5) * 0.9, y1 + 0.75, q);
      wall(x - 1.2, x + 1.2, lo, hi, y1 + 0.8);
    });
  }

  /* ---------- muelle e islote ---------- */
  function pier() {
    const { x0, x1, z0, z1 } = PIER;
    for (let z = z0; z < z1; z += 2) box("solid", LAND.x1, x1, -0.35, 0.02 + ((z / 2) & 1) * 0.004, z, z + 1.94, (z / 2) & 1 ? 0xa9784c : 0x9c6c43, true);
    for (let x = x0 + 6; x <= x1; x += 12) for (const z of [z0 + 0.6, z1 - 0.6]) box("solid", x - 0.3, x + 0.3, -3, 0, z - 0.3, z + 0.3, 0x5a3d28);
    // puestos de mariscos
    [0xe0574f, 0x3f9fc4, 0xf0b94a].forEach((c, k) => {
      const x = x0 + 18 + k * 17, z = z0 + 7; // paso libre para subir desde el agua
      box("solid", x - 5, x + 5, 0, 3.4, z - 3.5, z + 3.5, 0xe9e2d0);
      box("solid", x - 5.6, x + 5.6, 3.4, 4, z - 4.1, z + 4.7, c, true);
      quad("glass", [x - 3.6, 1.1, z + 3.53], [x + 3.6, 1.1, z + 3.53], [x + 3.6, 2.6, z + 3.53], [x - 3.6, 2.6, z + 3.53], 0xffffff);
      box("neon", x - 2.5, x + 2.5, 4.4, 4.9, z + 3.9, z + 4.1, [0xff4fd8, 0x45fff0, 0xffd33d][k], true);
      wall(x - 5, x + 5, z - 3.5, z + 3.5, 3.5);
    });
    // lobos marinos tomando el sol
    for (let k = 0; k < 7; k++) {
      const x = x0 + 20 + rand() * 45, z = z1 - 3 - rand() * 6, a = rand() * 6, c = pick([0x6b5344, 0x7d6352, 0x57443a]);
      shape("solid", new THREE.SphereGeometry(0.55, 8, 6).scale(1.9, 0.75, 1), c, x, 0.42, z, a);
      shape("solid", new THREE.SphereGeometry(0.34, 8, 6), c, x + Math.cos(a) * 0.95, 0.85, z - Math.sin(a) * 0.95);
    }
  }
  function island() {
    const { x, z, r } = ISLE;
    shape("solid", new THREE.CylinderGeometry(r, r + 3, 3, 18), 0x8d8a80, x, -1.5, z);
    box("solid", x - 14, x + 10, 0, 9, z - 7, z + 7, 0xd6cfbb);
    box("solid", x - 14.5, x + 10.5, 9, 9.8, z - 7.5, z + 7.5, 0xa79f8c, true);
    for (let q = x - 12; q < x + 8; q += 3)
      for (const y of [2, 5.6])
        for (const s of [-1, 1]) quad("glass", [q, y, z + s * 7.03], [q + 1.2, y, z + s * 7.03], [q + 1.2, y + 1.8, z + s * 7.03], [q, y + 1.8, z + s * 7.03], rand() < 0.3 ? 0xffffff : 0x39414f);
    wall(x - 14, x + 10, z - 7, z + 7, 9.8);
    const lx = x + 18, lz = z + 8;
    shape("solid", new THREE.CylinderGeometry(1.8, 2.8, 18, 10), 0xf2eee4, lx, 9, lz);
    shape("neon", new THREE.CylinderGeometry(1.5, 1.5, 2.2, 10), 0xfff2a8, lx, 19.1, lz);
    shape("solid", new THREE.ConeGeometry(2.1, 2, 10), 0xc0392b, lx, 21.2, lz);
    wall(lx - 2.2, lx + 2.2, lz - 2.2, lz + 2.2, 18);
    for (let k = 0; k < 14; k++) {
      const a = rand() * Math.PI * 2, d = r - 2 - rand() * 3;
      shape("solid", new THREE.IcosahedronGeometry(1 + rand() * 1.6, 0), 0x77746c, x + Math.cos(a) * d, 0, z + Math.sin(a) * d, a);
    }
  }

  /* ---------- puentes ---------- */
  const pier3 = (x, z, half, top) => {
    box("solid", x - half, x + half, -4, top, z - half, z + half, 0x777b8a);
    const b = wall(x - half, x + half, z - half, z + half, top);
    b.wet = true;
  };
  function bridge(b) {
    // lo bajo que estorbaba la entrada (barandal de la costa) deja de chocar
    for (const q of boxes)
      if (q.h > 0 && q.h < 6 && q.x1 > b.head - 34 && q.x0 < b.head && q.z1 > b.z - b.hw && q.z0 < b.z + b.hw) q.h = -1;
    const red = b.id === "escarlata",
      main = red ? 0xd8452f : 0xc9d0dc,
      n = Math.ceil((b.head - b.foot) / 4),
      xs = Array.from({ length: n + 1 }, (_, k) => b.foot + ((b.head - b.foot) * k) / n),
      overLand = (x) => x > -266 || x < LAND.x1 + 2;
    for (let k = 0; k < n; k++) {
      const a = xs[k], c = xs[k + 1], ya = deckH(b, a), yc = deckH(b, c), z = b.z,
        solid = overLand((a + c) / 2);
      const strip = (z0, z1, color, lift) =>
        quad("solid", [a, ya + lift, z + z0], [c, yc + lift, z + z0], [c, yc + lift, z + z1], [a, ya + lift, z + z1], color);
      strip(-ROAD, ROAD, ASPHALT, 0.03);
      strip(-b.hw, -ROAD, SIDE, 0.05);
      strip(ROAD, b.hw, SIDE, 0.05);
      strip(-b.hw, b.hw, 0x4a4250, -0.7);
      if (k % 2) strip(-0.12, 0.12, 0xe3b93e, 0.05);
      for (const s of [-1, 1]) {
        const e = z + s * b.hw,
          lo = solid ? -0.05 : ya - 0.7, lo2 = solid ? -0.05 : yc - 0.7;
        quad("solid", [a, lo, e], [c, lo2, e], [c, yc, e], [a, ya, e], main);
        if (Math.max(ya, yc) < 0.35) continue;
        beam("solid", [a, ya + 1.05, e], [c, yc + 1.05, e], 0.2, main);
        beam("solid", [a, ya, e], [a, ya + 1.05, e], 0.14, main);
        beam("neon", [a, ya + 0.18, e - s * 0.14], [c, yc + 0.18, e - s * 0.14], 0.07, s > 0 ? 0xff4fd8 : 0x45fff0);
      }
    }
    for (let x = b.foot; x < b.head - 1; x += 8) {
      const c = Math.min(x + 8, b.head), ya = deckH(b, x), yc = deckH(b, c), hi = Math.max(ya, yc);
      if (hi < 0.45) continue;
      for (const s of [-1, 1]) {
        const e = b.z + s * b.hw,
          q = wall(x, c, e - 0.2, e + 0.2, hi + 1.1);
        if (!overLand((x + c) / 2)) ((q.y0 = Math.min(ya, yc) - 0.7), (q.wet = false));
      }
    }
    // pilas en el agua
    for (let x = b.foot + 30; x < b.head - 40; x += red ? 58 : 40)
      if (x < LAND.x1 - 4 && x > -600 + (red ? 20 : 0)) for (const s of [-1, 1]) pier3(x, b.z + s * (b.hw - 1.6), 1.1, deckH(b, x) - 0.7);
    if (red) suspension(b);
    else arches(b);
  }
  function suspension(b) {
    const RED = 0xd8452f, T = [-512, -384], TOP = 62;
    for (const x of T)
      for (const s of [-1, 1]) {
        const z = b.z + s * (b.hw + 1.7);
        box("solid", x - 1.5, x + 1.5, -4, TOP, z - 1.5, z + 1.5, RED);
        box("solid", x - 3.2, x + 3.2, -4, 1.2, z - 3.2, z + 3.2, 0x777b8a);
        const q = wall(x - 1.5, x + 1.5, z - 1.5, z + 1.5, TOP);
        q.wet = true;
        box("neon", x - 0.5, x + 0.5, TOP, TOP + 0.8, z - 0.5, z + 0.5, 0xff3b30);
        for (const f of [-1.56, 1.56]) beam("neon", [x + f, b.h + 2, z], [x + f, TOP - 1, z], 0.18, 0xff8a4a);
      }
    for (const x of T)
      for (const y of [26, 43, 58]) box("solid", x - 0.9, x + 0.9, y, y + 2.2, b.z - b.hw - 1.7, b.z + b.hw + 1.7, RED, true);
    // cables principales: del anclaje a la torre, vano central colgante y otra vez al anclaje
    const ends = [b.foot + 40, b.head - 38],
      mid = (T[0] + T[1]) / 2;
    const cableY = (x) => {
      if (x < T[0]) {
        const u = (x - ends[0]) / (T[0] - ends[0]), y0 = deckH(b, ends[0]) + 1;
        return y0 + (TOP - y0) * u * u;
      }
      if (x > T[1]) {
        const u = (ends[1] - x) / (ends[1] - T[1]), y0 = deckH(b, ends[1]) + 1;
        return y0 + (TOP - y0) * u * u;
      }
      const u = (x - mid) / ((T[1] - T[0]) / 2), low = b.h + 3;
      return low + (TOP - low) * u * u;
    };
    for (const s of [-1, 1]) {
      const z = b.z + s * (b.hw + 1.7);
      for (let x = ends[0]; x < ends[1] - 0.1; x += 8) {
        const c = Math.min(x + 8, ends[1]);
        beam("solid", [x, cableY(x), z], [c, cableY(c), z], 0.55, RED);
        // focos en el cable y en las torres: de noche el puente se reconoce desde lejos
        box("neon", x - 0.28, x + 0.28, cableY(x) + 0.2, cableY(x) + 0.75, z - 0.28, z + 0.28, 0xffd27a, true);
        const y = deckH(b, x);
        if (cableY(x) - y > 2) beam("solid", [x, y - 0.4, z], [x, cableY(x), z], 0.14, 0xb8402e);
      }
    }
  }
  function arches(b) {
    for (const s of [-1, 1]) {
      const z = b.z + s * (b.hw + 0.25);
      for (let a = b.down + 20; a < b.up - 20; a += 56) {
        const w = Math.min(56, b.up - 20 - a);
        let prev = null;
        for (let k = 0; k <= 10; k++) {
          const x = a + (w * k) / 10, y = deckH(b, x) + 1 + Math.sin((Math.PI * k) / 10) * 8, p = [x, y, z];
          if (prev) beam("solid", prev, p, 0.45, 0xdfe5ee);
          if (k % 2 === 0 && k && k < 10) beam("solid", [x, deckH(b, x), z], p, 0.16, 0xaab4c4);
          prev = p;
        }
      }
    }
  }

  /* ---------- farolas ---------- */
  function lamps() {
    XL.forEach((x, i) =>
      ZL.forEach((z, j) => {
        for (const s of (i + j) % 2 ? [-1] : [1]) {
          const px = x + s * 8.6, pz = z + s * 8.6, y = H(px, pz);
          box("solid", px - 0.1, px + 0.1, y - 0.3, y + 5.2, pz - 0.1, pz + 0.1, 0x3a3d4c);
          box("neon", px - 0.35, px + 0.35, y + 5.2, y + 5.5, pz - 0.35, pz + 0.35, 0xffe6b0, true);
          wall(px - 0.14, px + 0.14, pz - 0.14, pz + 0.14, y + 5).thin = true;
          info.lamps++;
        }
      }),
    );
  }

  /* ---------- tranvía de cable ---------- */
  const CABLE = { z: ZL[SNAKE.j === 8 ? 7 : 8], a: XL[6] + 4, b: XL[0] - 4, speed: 5.5, halfL: 3.4, halfW: 1.15, roof: 3.2 };
  let tram = null;
  function cableCar() {
    const g = new THREE.Group();
    const parts = [
      [SHAPES.round(6.4, 0.5, 2.3, 0.12), 0x5a2a22, [0, 0.55, 0]],
      [SHAPES.round(3.4, 1.5, 2.2, 0.15), 0xb8352c, [0, 1.5, 0]],
      [SHAPES.round(6.8, 0.3, 2.5, 0.12), 0xe9d9a8, [0, 3.05, 0]],
      [SHAPES.round(4.2, 0.28, 1.5, 0.1), 0xb8352c, [0, 3.3, 0]],
      [SHAPES.round(3.2, 0.8, 2.24, 0.05), 0xffe9b0, [0, 2.4, 0]],
    ];
    for (const x of [-3, -1.8, 1.8, 3]) for (const z of [-1.05, 1.05]) parts.push([SHAPES.round(0.12, 2.3, 0.12, 0.03), 0xe9d9a8, [x, 1.9, z]]);
    for (const x of [-2.2, 2.2]) for (const z of [-0.8, 0.8]) parts.push([SHAPES.tube(0.38, 0.38, 0.25, 10), 0x22232a, [x, 0.38, z], [Math.PI / 2, 0, 0]]);
    const m = SHAPES.mesh(parts);
    m.userData.noLod = true;
    g.add(m);
    g.rotation.order = "YZX";
    scene.add(g);
    tram = { g, x: CABLE.b, dir: -1, wait: 2 };
    info.cable = tram;
    for (let x = CABLE.a; x < CABLE.b - 1; x += 3)
      for (const s of [-0.75, 0.75]) paint(x, Math.min(x + 3, CABLE.b), CABLE.z + s - 0.07, CABLE.z + s + 0.07, 0x9a9db0);
  }
  const inTram = (p, pad) => tram && Math.abs(p.x - tram.x) < CABLE.halfL + pad && Math.abs(p.z - CABLE.z) < CABLE.halfW + pad;
  function cableUpdate(dt) {
    if (!tram) return;
    const before = tram.x;
    if (tram.wait > 0) tram.wait -= dt;
    else {
      tram.x += tram.dir * CABLE.speed * dt;
      if (tram.x <= CABLE.a || tram.x >= CABLE.b) {
        tram.x = Math.max(CABLE.a, Math.min(CABLE.b, tram.x));
        tram.dir *= -1;
        tram.wait = 4;
      }
    }
    const y = H(tram.x, CABLE.z);
    tram.g.position.set(tram.x, y, CABLE.z);
    tram.g.rotation.z = Math.atan((H(tram.x + 2.5, CABLE.z) - H(tram.x - 2.5, CABLE.z)) / 5);
    // quien va en el techo o en el estribo viaja con él
    const p = player.position;
    if (!inCar && hp > 0 && inTram(p, 0.35)) {
      const roof = y + CABLE.roof;
      if (p.y > roof - 0.9 && p.y < roof + 0.45 && PS.vy <= 0) {
        p.x += tram.x - before;
        p.y = roof;
        PS.vy = 0;
        PS.gr = true;
      } else if (p.y < roof - 0.9) {
        // desde abajo estorba como un coche
        const dz = p.z - CABLE.z, dx = p.x - tram.x;
        if (CABLE.halfW + 0.45 - Math.abs(dz) < CABLE.halfL + 0.45 - Math.abs(dx)) p.z = CABLE.z + (Math.sign(dz) || 1) * (CABLE.halfW + 0.45);
        else p.x = tram.x + (Math.sign(dx) || 1) * (CABLE.halfL + 0.45);
      }
    }
    for (const c of cars) {
      const q = c.g.position;
      if (c.dead || !inTram(q, 1.2) || q.y > y + 3) continue;
      const dz = q.z - CABLE.z;
      q.z = CABLE.z + (Math.sign(dz) || 1) * (CABLE.halfW + 1.2);
      c.vz *= 0.2;
    }
  }

  /* ---------- vehículos estacionados ---------- */
  function parked() {
    const kinds = ["sport", "taxi", "moto", "sedan", "taxi", "van", "sport", "moto"];
    const spots = [
      [-672, 18], [-672, 44], [-672, -76], [-690, 99], [-732, -39], [-798, 81], [-852, 141], [-912, -21],
      [-972, 201], [-1032, -99], [-1092, 21], [-1152, 261], [-792, -201], [-672, 210], [-1188, -60], [-918, 261],
    ];
    spots.forEach(([x, z], k) => {
      const lineX = XL.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)),
        along = Math.abs(x - lineX) > 0.1 && Math.abs(x - lineX) < 13,
        px = along ? lineX + Math.sign(x - lineX) * 5.6 : x,
        h = along ? 0 : Math.PI / 2;
      if (blocked(px, z)) return;
      const c = mkCar(carCols[k % carCols.length], px, z, h, { ty: kinds[k % kinds.length] }),
        y = H(px, z);
      c.y = c.gy = y;
      c.g.position.y = y;
      c.g.rotation.order = "YXZ";
      c.g.rotation.x = -Math.atan((H(px + Math.sin(h), z + Math.cos(h)) - H(px - Math.sin(h), z - Math.cos(h))) / 2);
      BAY.info.parked++;
    });
  }

  /* ---------- mapas ---------- */
  function drawMap(g, X, Z, s) {
    const rect = (x0, x1, z0, z1, c) => {
      g.fillStyle = c;
      g.fillRect(X(x1), Z(z1), Math.max(1, (x1 - x0) * s), Math.max(1, (z1 - z0) * s));
    };
    g.save();
    g.fillStyle = "#8d8f7c";
    for (let x = LAND.x0; x < LAND.x1; x += 4)
      for (let z = LAND.z0; z < LAND.z1; z += 4) if (BAY.land(x + 2, z + 2)) {
        const h = H(x + 2, z + 2);
        rect(x, x + 4.4, z, z + 4.4, h > 24 ? "#b3b09a" : h > 10 ? "#a09e88" : "#8d8f7c");
      }
    const xa = XL[XL.length - 1] - ROAD, xb = XL[0] + ROAD, za = ZL[0] - ROAD, zb = ZL[ZL.length - 1] + ROAD;
    for (const x of XL) rect(x - ROAD, x + ROAD, za, zb, "#3c3c44");
    for (const z of ZL) rect(xa, xb, z - ROAD, z + ROAD, "#3c3c44");
    for (const b of BRIDGES) {
      rect(b.foot - 26, b.head + 6, b.z - b.hw, b.z + b.hw, b.id === "escarlata" ? "#d8452f" : "#c9d0dc");
      rect(b.foot - 26, b.head + 6, b.z - 3, b.z + 3, "#3c3c44");
    }
    rect(PIER.x0, PIER.x1, PIER.z0, PIER.z1, "#a9784c");
    g.fillStyle = "#8d8a80";
    g.beginPath();
    g.arc(X(ISLE.x), Z(ISLE.z), ISLE.r * s, 0, 6.283);
    g.fill();
    for (const b of boxes)
      if (b.x0 < -380 && b.h > 3 && !b.thin && !(b.y0 > 0) && b.x1 - b.x0 > 3) rect(b.x0, b.x1, b.z0, b.z1, b.x0 > -600 && !BAY.onIsle(b.x0, b.z0) ? "#6f7280" : "#6d6b80");
    g.restore();
  }
  function maps() {
    const miniX = (v) => E + MM - v;
    drawMap(oc, miniX, miniX, 1);
    const baseBig = bigBase;
    bigBase = function () {
      const cv = baseBig.apply(this, arguments),
        X = (v) => (BR2 - v) * BPX;
      drawMap(cv.getContext("2d"), X, X, BPX);
      return cv;
    };
    const baseDraw = drawBigMap;
    drawBigMap = function () {
      baseDraw.apply(this, arguments);
      const g = bx2, a = bdpr;
      g.font = "bold " + 12 * a + 'px "Courier New",monospace';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 3.5 * a;
      g.strokeStyle = "rgba(5,8,18,.9)";
      for (const [t, x, z, c] of [
        ["LAS COLINAS", -930, 395, "#ffffff"],
        ["PUENTE ESCARLATA", -448, 52, "#ff9a86"],
        ["PUENTE DE LA BAHÍA", -448, -112, "#dfe6ff"],
        ["LA BAHÍA", -450, -220, "#bfeaff"],
        ["EL PEÑÓN", ISLE.x, ISLE.z + 48, "#e8e4d8"],
        ["MUELLE DEL PESCADOR", -590, 196, "#ffe0b0"],
        ["DISTRITO DEL PUENTE", -720, 120, "#dfe6ff"],
        ["CERRO DEL MIRADOR", -870, 195, "#f2ffd0"],
        ["LOS GEMELOS", -1080, -172, "#ffd9a0"],
        ["CUESTA SERPIENTE", (SNAKE.x0 + SNAKE.x1) / 2, SNAKE.z - 18, "#ffb0d8"],
        ["BARRIO PINTADO", -780, 292, "#ffc8e0"],
      ]) {
        g.strokeText(t, bsx(x), bsy(z));
        g.fillStyle = c;
        g.fillText(t, bsx(x), bsy(z));
      }
    };
  }

  /* ---------- armado ---------- */
  function blocks() {
    for (let i = 0; i < XL.length - 1; i++)
      for (let j = 0; j < ZL.length - 1; j++) {
        if (downtown(i, j)) continue;
        const lot = lotOf(i, j), [x0, x1, z0, z1] = lot,
          cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        if (isPark(i, j) || Math.hypot(cx + 870, cz - 180) < 20 || (Math.abs(cz + 150) < 40 && Math.abs(cx + 1080) < 40)) park(...lot);
        else houses(x0, x1, z0, z1, j >= 7 && i <= 4 ? PAINTS : cx < -1000 ? MUTED : PAINTS.concat(MUTED));
      }
    // la manzana del puente que no tiene torres es una plaza arbolada
    park(...lotOf(1, 3));
  }
  function build() {
    ground();
    markings();
    blocks();
    pyramid();
    lookout();
    antennas();
    snake();
    pier();
    island();
    BRIDGES.forEach(bridge);
    lamps();
    cableCar();
    flush();
    BAY.network();
    parked();
    maps();
  }

  const baseBuild = CITY.build;
  CITY.build = async function () {
    towers(); // antes de vestir la ciudad: así reciben locales y remates como las demás
    await baseBuild.call(CITY);
    build();
  };
  const baseUpdate = update;
  update = function (dt) {
    const out = baseUpdate.apply(this, arguments);
    cableUpdate(dt);
    return out;
  };

  return { info, CABLE };
})();
