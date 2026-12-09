/* Ciudad Neón · las tres islas, con relieve continuo.
   Cada isla es una rejilla de alturas: la malla que se ve y el suelo que se pisa salen de los mismos
   triángulos, así que no hay montañas flotando ni pies hundidos. Las laderas demasiado empinadas
   frenan como una pared (según se vaya a pie, en moto o en coche) y de pie sobre ellas se resbala.
   Isla Coco (volcán y naufragio) · Isla Neón (mirador del escenario) · El Peñón (acantilados y prisión).
   Nada de esto actúa hasta que la ciudad termina de construirse, para no mover lo que se coloca al azar. */
const ISLANDS = (() => {
  const info = { built: false, tris: 0, found: 0 };
  const list = [];
  let on = false;

  /* ---------- ayudas ---------- */
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (i, j) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  function noise(x, z) {
    const i = Math.floor(x),
      j = Math.floor(z),
      u = smooth(0, 1, x - i),
      v = smooth(0, 1, z - j);
    return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
  }
  /* loma redondeada: 1 en el centro, 0 en el borde */
  const dome = (d, r) => (d >= r ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * d) / r));
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function nearPath(pts, x, z) {
    let best = { d: 1e9, y: 0, s: 0, z: 0 },
      run = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, az, ay] = pts[k],
        [bx, bz, by] = pts[k + 1],
        dx = bx - ax,
        dz = bz - az,
        len = Math.hypot(dx, dz) || 1,
        t = clamp(((x - ax) * dx + (z - az) * dz) / (len * len), 0, 1),
        d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d < best.d) best = { d, y: ay + (by - ay) * t, s: run + len * t, z: az + dz * t };
      run += len;
    }
    return best;
  }

  /* ---------- definición de una isla ----------
     coast(a): radio de la costa según el ángulo · shore(a): true si ahí hay playa
     height(lx, lz, d): altura en tierra (d = metros tierra adentro)
     paths: senderos tallados en el relieve [x, z, altura] con medio ancho `w` y transición `blend` */
  function define(def) {
    const half = def.half,
      cell = def.cell,
      n = Math.round((half * 2) / cell) + 1,
      H = new Float32Array(n * n),
      kind = new Uint8Array(n * n); // 0 terreno · 1 sendero
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const lx = -half + i * cell,
          lz = -half + j * cell,
          r = Math.hypot(lx, lz),
          a = Math.atan2(lz, lx),
          d = def.coast(a) - r;
        let h = d <= 0 ? (def.shore(a) ? Math.max(-2.8, d * 0.42) : -3.2) : Math.max(0.04, def.height(lx, lz, d, a));
        if (d > 0)
          for (const p of def.paths || []) {
            const q = nearPath(p.pts, lx, lz),
              blend = p.blend === undefined ? 2 : p.blend;
            if (q.d >= p.w + blend) continue;
            const gap = (p.gaps || []).some(([s0, s1]) => q.s > s0 && q.s < s1),
              // un hueco cae hacia el lado bajo de la pared (+z): se puede salir y reintentar
              y = gap ? Math.max(0.1, q.y - 5 - Math.max(0, lz - q.z) * 0.8) : q.y;
            h = q.d <= p.w ? y : mix(y, h, smooth(p.w, p.w + blend, q.d));
            if (q.d <= p.w + 0.3 && !gap) kind[j * n + i] = 1;
          }
        // rampas de desagüe bajo cada hueco: nadie se queda atrapado
        for (const c of def.chutes || [])
          if (lx > c.x0 && lx < c.x1 && lz > c.z0 && lz < c.z1) h = Math.min(h, mix(c.y0, c.y1, (lz - c.z0) / (c.z1 - c.z0)));
        H[j * n + i] = h;
      }
    /* altura y pendiente en el mismo triángulo que dibuja la malla */
    function sample(x, z) {
      const fx = (x - def.x + half) / cell,
        fz = (z - def.z + half) / cell,
        i = Math.floor(fx),
        j = Math.floor(fz);
      if (i < 0 || j < 0 || i >= n - 1 || j >= n - 1) return null;
      const u = fx - i,
        v = fz - j,
        a = H[j * n + i],
        b = H[j * n + i + 1],
        c = H[(j + 1) * n + i],
        d = H[(j + 1) * n + i + 1];
      return u > v
        ? { h: a + (b - a) * u + (d - b) * v, gx: (b - a) / cell, gz: (d - b) / cell }
        : { h: a + (d - c) * u + (c - a) * v, gx: (d - c) / cell, gz: (c - a) / cell };
    }
    const isle = Object.assign({ n, H, kind, sample }, def);
    list.push(isle);
    return isle;
  }

  /* ---------- Isla Coco: volcán dormido, selva y naufragio ---------- */
  const VOL = { x: 2, z: 5, r: 21, h: 14.5, rim: 5.6, top: 11.6, floor: 9.9 };
  const spiral = [];
  for (let k = 0; k <= 34; k++) {
    const t = k / 34,
      a = -Math.PI / 2 + t * Math.PI * 2.3,
      r = mix(19.5, 5.2, t);
    spiral.push([VOL.x + Math.cos(a) * r, VOL.z + Math.sin(a) * r, mix(0.55, VOL.top, t)]);
  }
  const COCO = define({
    id: "coco",
    x: -62,
    z: 309,
    half: 40,
    cell: 1,
    coast: (a) => 30 * (1 + 0.07 * Math.sin(3 * a + 0.5) + 0.045 * Math.sin(5 * a + 2)) + 7.5 * Math.pow(Math.max(0, Math.cos(a + Math.PI / 2)), 8),
    shore: (a) => !(a > 0.7 && a < 2.4), // acantilado bajo al norte
    height(lx, lz, d, a) {
      const north = a > 0.7 && a < 2.4;
      let h = Math.min(d * 0.13, 0.65);
      if (north) h = 4.2 * smooth(0, 3.5, d) * smooth(0.7, 1.1, a) * smooth(2.4, 2.0, a) + h;
      const v = Math.hypot(lx - VOL.x, lz - VOL.z);
      if (v < VOL.r) {
        let c = VOL.h * Math.pow(1 - v / VOL.r, 1.25) * (0.9 + 0.2 * noise(lx / 4, lz / 4)) + 0.6;
        // cráter: borde plano y fondo con salida suave
        c = Math.min(c, VOL.top);
        if (v < VOL.rim) c = mix(VOL.floor, VOL.top, smooth(2.2, VOL.rim - 0.9, v));
        h = Math.max(h, c);
      }
      // el este queda llano: ahí encalló el barco
      const wreck = Math.hypot(lx - 22, lz + 6);
      if (wreck < 11) h = mix(Math.min(h, 0.45), h, smooth(7, 11, wreck));
      // la punta sur ya tenía su cofre, palmeras y antorcha
      const south = Math.hypot(lx, lz + 27.3);
      if (south < 15) h = mix(0.04, h, smooth(10.5, 15, south));
      return h + (d > 4 ? (noise(lx / 3, lz / 3) - 0.5) * 0.3 : 0);
    },
    paths: [{ pts: spiral, w: 1.7, blend: 1.4 }],
  });

  /* ---------- Isla Neón: jardín y mirador junto al escenario ---------- */
  const CERRO = { x: -12, z: 8.5, r: 9, h: 6.4 };
  const rizo = [];
  for (let k = 0; k <= 22; k++) {
    const t = k / 22,
      a = 0.55 - t * Math.PI * 2.5,
      r = mix(6.6, 0.4, t);
    rizo.push([CERRO.x + Math.cos(a) * r, CERRO.z + Math.sin(a) * r, mix(0.14, CERRO.h, t)]);
  }
  const NEON = define({
    id: "neon",
    x: -200,
    z: 170,
    half: 27,
    cell: 0.8,
    coast: (a) => 22.4 * (1 + 0.035 * Math.sin(3 * a + 1) + 0.03 * Math.sin(7 * a)),
    shore: () => true,
    height(lx, lz, d) {
      const r = Math.hypot(lx, lz),
        out = smooth(10, 13.5, r); // el escenario queda sobre piso llano
      let h = Math.min(d * 0.16, 0.12);
      const v = Math.hypot(lx - CERRO.x, lz - CERRO.z);
      h += CERRO.h * Math.pow(dome(v, CERRO.r), 1.15) * out * smooth(0, 3, d);
      // gradas de pasto al sur, mirando al escenario
      if (lz < -6 && r > 11) h += Math.floor(smooth(11, 17, r) * 3) * 0.28 * smooth(-6, -10, lz) * smooth(0, 3, d);
      return h;
    },
    paths: [
      { pts: rizo, w: 1.15, blend: 1 },
      { pts: [[21, 0, 0.25], [8.8, 0, 0.2]], w: 1.8, blend: 1 },
    ],
  });

  /* ---------- El Peñón: acantilados, cala escondida y meseta de la prisión ---------- */
  const TOP = 20,
    // huella llana de la prisión (coordenadas de la isla)
    YARD = { x0: -42, x1: 38, z0: -36, z1: 28 },
    CALA = { a: Math.PI / 2, depth: 21, width: 0.3 };
  const rock = (a) => 74 * (1 + 0.055 * Math.sin(3 * a + 1.3) + 0.035 * Math.sin(5 * a) + 0.022 * Math.sin(9 * a + 2));
  const goat = [[-13, 50.5, 0.35], [-3, 47.5, 1.8], [13, 43.5, 6.2], [17, 41, 7.2], [14, 39, 7.9], [-13, 38, 13.2], [-17, 35.5, 14.2], [-13, 33.4, 15], [12, 32.4, 19.6], [13, 27, TOP]];
  const road = [[62, 3, 0.9], [61.5, 14, 3.4], [57, 25, 7.5], [50, 32, 11]];
  const PENON = define({
    id: "penon",
    x: -450,
    z: 232,
    half: 86,
    cell: 1.25,
    coast: (a) => rock(a) - CALA.depth * Math.exp(-Math.pow(angDiff(a, CALA.a) / CALA.width, 2)) + 5 * Math.exp(-Math.pow(angDiff(a, 0) / 0.2, 2)),
    shore: (a) => Math.abs(angDiff(a, CALA.a)) < 0.2,
    height(lx, lz, d, a) {
      const crag = (noise(lx / 5.5, lz / 5.5) - 0.5) * 3 + (noise(lx / 2.2 + 9, lz / 2.2) - 0.5) * 1.4;
      let h = TOP * smooth(0, 10.5, d) + crag * smooth(1, 7, d) * (1 - smooth(13, 17, d));
      // pared del fondo de la cala: sube por escalones que talla el sendero
      const side = smooth(25, 18, Math.abs(lx));
      if (lz > 22 && side > 0) {
        const wall = TOP * (1 - smooth(30, 47.5, lz)) + (lz < 45 ? crag * 0.35 : 0) + (lz >= 45 ? 0.3 : 0);
        h = mix(h, wall, side);
      }
      // loma del faro
      h += 6.5 * dome(Math.hypot(lx + 48, lz + 33), 13) * smooth(4, 11, d);
      // meseta llana de la prisión
      const out = Math.max(YARD.x0 - lx, lx - YARD.x1, YARD.z0 - lz, lz - YARD.z1);
      if (out < 4) h = mix(TOP, h, smooth(0, 4, out));
      // el embarcadero oficial, al pie del acantilado este
      const dock = Math.max(Math.abs(lx - 68) - 9, Math.abs(lz) - 8);
      if (dock < 3) h = mix(0.9, h, smooth(0, 3, dock));
      return h;
    },
    paths: [
      { pts: goat, w: 1.75, blend: 0.7, gaps: [[49, 51.6], [86.4, 89]] },
      { pts: road, w: 2.2, blend: 1.2 },
    ],
    chutes: [{ x0: 2, x1: 4.8, z0: 33.3, z1: 37.8, y0: 12.6, y1: 10.2 }],
  });

  /* ---------- consultas ---------- */
  function at(x, z) {
    if (!on || x > 600) return null;
    for (const s of list) {
      if (Math.abs(x - s.x) >= s.half || Math.abs(z - s.z) >= s.half) continue;
      const q = s.sample(x, z);
      if (q) {
        q.isle = s;
        return q;
      }
    }
    return null;
  }
  const height = (x, z) => {
    const q = at(x, z);
    return q ? q.h : null;
  };
  const isLand = (x, z) => {
    const q = at(x, z);
    return !!q && q.h > -0.12;
  };
  const isPenon = (x, z) => isLand(x, z) && Math.hypot(x - PENON.x, z - PENON.z) < 90;

  /* ---------- agua, alturas y corriente ---------- */
  const baseWater = water;
  water = function (x, z) {
    if (on && isLand(x, z)) return false;
    return baseWater(x, z);
  };
  const baseWV = waterWV;
  waterWV = function (x, z) {
    if (on && isLand(x, z)) return false;
    return baseWV(x, z);
  };
  for (const s of list)
    SPANS.push({
      x0: s.x - s.half,
      x1: s.x + s.half - s.cell,
      z0: s.z - s.half,
      z1: s.z + s.half - s.cell,
      h: (z, x) => {
        if (!on) return 0;
        const q = s.sample(x, z);
        return q && q.h > 0 ? q.h : 0;
      },
    });
  const baseSlope = slopeAt;
  slopeAt = function (x, z) {
    const base = baseSlope(x, z),
      q = at(x, z);
    if (!q || q.h < -2.7) return base;
    const h = Math.min(0, q.h);
    return base === null ? h : Math.max(base, h);
  };
  const baseOffshore = offshore;
  offshore = function (x, z) {
    let d = baseOffshore(x, z);
    if (on)
      for (const s of list) {
        const dx = x - s.x,
          dz = z - s.z;
        d = Math.min(d, Math.max(0, Math.hypot(dx, dz) - s.coast(Math.atan2(dz, dx))));
      }
    return d;
  };
  const baseZone = zoneName;
  zoneName = function (x, z) {
    if (isPenon(x, z)) return "🪨 El Peñón";
    const q = at(x, z);
    if (q && q.h > -0.12 && q.isle === COCO) return "🌴 Isla Coco";
    return baseZone(x, z);
  };

  /* ---------- laderas: frenan según cómo se llegue ---------- */
  const basePush = pushN;
  pushN = function (p, r, y = 0, wet = false) {
    const n = basePush.apply(this, arguments);
    let q = at(p.x, p.z);
    if (!q) return n;
    if (wet) y = Math.max(y, 0); // nadando, la playa sumergida no es una pared
    const heli = r > 2,
      car = !heli && r >= 0.55 && r !== 0.6,
      lim = heli ? 1e9 : r > 1 ? 0.62 : car ? 0.8 : 1.05,
      step = heli ? 0.8 : car ? 1 : STEP + 0.02;
    const wall = (s) => s.h - y > step || (Math.hypot(s.gx, s.gz) > lim && s.h - y > -0.04);
    if (!wall(q)) return n;
    let nx = 0,
      nz = 0;
    for (let k = 0; k < 24 && q && wall(q); k++) {
      const g = Math.hypot(q.gx, q.gz);
      if (g < 1e-3) break;
      nx = -q.gx / g;
      nz = -q.gz / g;
      p.x += nx * 0.1;
      p.z += nz * 0.1;
      q = at(p.x, p.z);
    }
    if (!nx && !nz) return n;
    // una ladera no cuenta como muro para rebotar en el aire: si no, se treparía a saltos
    if (p === player.position && !PS.gr) return n;
    if (n) {
      nx += n.x;
      nz += n.z;
    }
    const l = Math.hypot(nx, nz) || 1;
    return { x: nx / l, z: nz / l };
  };
  /* de pie en una pendiente demasiado fuerte: se resbala y no se puede saltar */
  const baseFoot = footUpdate;
  footUpdate = function (dt) {
    let slide = null;
    if (on && !PS.swim && !PS.lad && !PS.hang && !PS.climb && PS.gr) {
      const p = player.position,
        q = at(p.x, p.z);
      if (q && Math.abs(p.y - q.h) < 0.25 && Math.hypot(q.gx, q.gz) > 1.05) {
        slide = q;
        PS.buf = -1;
        PS.coy = 0;
      }
    }
    const out = baseFoot.apply(this, arguments);
    if (slide && PS.gr) {
      const g = Math.hypot(slide.gx, slide.gz),
        p = player.position;
      p.x -= (slide.gx / g) * 4.5 * dt;
      p.z -= (slide.gz / g) * 4.5 * dt;
      PS.coy = 0;
    }
    return out;
  };
  /* la cámara no se mete dentro de los cerros */
  const baseCam = freeCam;
  freeCam = function (P, dist, cyy, lky) {
    baseCam.apply(this, arguments);
    if (!on || PS.pk) return;
    const c = cam.position;
    if (!at(c.x, c.z) && !at(P.x, P.z)) return;
    const py = (P.y || 0) + 2;
    let need = c.y;
    for (let k = 2; k <= 8; k++) {
      const t = k / 8,
        h = height(P.x + (c.x - P.x) * t, P.z + (c.z - P.z) * t);
      if (h !== null) need = Math.max(need, py + (h + 0.9 - py) / t);
    }
    need = Math.min(need, c.y + 16);
    if (need > c.y + 0.01) {
      c.y = need;
      cam.lookAt(P.x, lky, P.z);
    }
  };

  /* ---------- dibujo ---------- */
  const own = () => {
    let s = 7;
    return () => ((s = (s * 16807) % 2147483647), (s - 1) / 2147483646);
  };
  const tint = new THREE.Color(),
    other = new THREE.Color();
  const PALETTE = {
    coco: { beach: [0.25, 0.9], sand: 0xd9c188, low: 0x2f9e57, high: 0x1f6b43, rock: 0x6b5a52, path: 0xa77c52, cap: 0x4a3b3f },
    neon: { beach: [0.04, 0.115], sand: 0x9c8c78, low: 0x2f7d58, high: 0x57508f, rock: 0x6e6786, path: 0xb89b7a, cap: 0x57508f },
    penon: { beach: [0.25, 0.9], sand: 0x9b937f, low: 0x6f735a, high: 0x6a6a55, rock: 0x6f6a66, path: 0x8f7a62, cap: 0x77736b },
  };
  function surface(s) {
    const { n, H, kind, cell, half } = s,
      pal = PALETTE[s.id],
      pos = new Float32Array(n * n * 3),
      col = new Float32Array(n * n * 3),
      index = [];
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i,
          x = s.x - half + i * cell,
          z = s.z - half + j * cell,
          h = H[k],
          gx = (H[j * n + Math.min(n - 1, i + 1)] - H[j * n + Math.max(0, i - 1)]) / (2 * cell),
          gz = (H[Math.min(n - 1, j + 1) * n + i] - H[Math.max(0, j - 1) * n + i]) / (2 * cell),
          steep = Math.hypot(gx, gz),
          grain = noise(x / 1.7, z / 1.7),
          patch = noise(x / 8 + 4, z / 8);
        pos.set([x, h <= 0.05 ? h - 0.03 : h, z], k * 3);
        tint.setHex(pal.low);
        tint.lerp(other.setHex(pal.high), smooth(0.35, 0.7, patch));
        if (s.id === "coco") tint.lerp(other.setHex(pal.cap), smooth(9, 12.5, h));
        if (s.id === "penon") tint.lerp(other.setHex(0x8a7d5e), smooth(0.55, 0.8, noise(x / 5, z / 5 + 9)));
        tint.lerp(other.setHex(pal.sand), 1 - smooth(pal.beach[0], pal.beach[1], h + (s.id === "neon" ? 0 : (patch - 0.5) * 0.5)));
        // roca en las laderas, con vetas horizontales
        const strata = 0.82 + 0.3 * noise(h * 0.85, (x + z) / 14);
        tint.lerp(other.setHex(pal.rock).multiplyScalar(strata), smooth(0.65, 1.15, steep));
        if (kind[k]) tint.lerp(other.setHex(pal.path), 0.85);
        tint.multiplyScalar(0.9 + 0.2 * grain);
        if (h < -0.05) tint.lerp(other.setHex(0x1d3f58), smooth(0, 2.2, -h));
        col.set([tint.r, tint.g, tint.b], k * 3);
      }
    for (let j = 0; j < n - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i,
          b = a + 1,
          c = a + n,
          d = c + 1;
        if (Math.max(H[a], H[b], H[c], H[d]) < -2.5) continue;
        index.push(a, d, b, a, c, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.name = "isla-" + s.id;
    m.matrixAutoUpdate = false;
    m.userData.farOnly = true; // solo se descarta si queda entera detrás de la niebla
    scene.add(m);
    info.tris += index.length / 3;
  }

  /* piezas unidas por color: pocas mallas aunque haya cientos de plantas */
  function kit(name) {
    const bags = new Map();
    const m4 = new THREE.Matrix4(),
      quat = new THREE.Quaternion(),
      eul = new THREE.Euler(),
      one = new THREE.Vector3(1, 1, 1),
      at3 = new THREE.Vector3();
    function add(geo, color, x, y, z, ry = 0, rx = 0, rz = 0, glowing = false) {
      const key = color + (glowing ? "g" : "");
      let bag = bags.get(key);
      if (!bag) bags.set(key, (bag = { color, glowing, p: [] }));
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      quat.setFromEuler(eul.set(rx, ry, rz, "YXZ"));
      g.applyMatrix4(m4.compose(at3.set(x, y, z), quat, one));
      const a = g.attributes.position.array;
      for (let k = 0; k < a.length; k++) bag.p.push(a[k]);
      g.dispose();
    }
    const box = (w, h, d, color, x, y, z, ry, rx, rz, glowing) => {
      const g = new THREE.BoxGeometry(w, h, d);
      add(g, color, x, y, z, ry, rx, rz, glowing);
      g.dispose();
    };
    const cyl = (r0, r1, h, color, x, y, z, seg = 7, ry, rx, rz, glowing) => {
      const g = new THREE.CylinderGeometry(r0, r1, h, seg);
      add(g, color, x, y, z, ry, rx, rz, glowing);
      g.dispose();
    };
    function flush() {
      const made = [];
      for (const bag of bags.values()) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(bag.p, 3));
        g.computeVertexNormals();
        g.computeBoundingSphere();
        const mat = bag.glowing
          ? new THREE.MeshBasicMaterial({ color: bag.color })
          : new THREE.MeshLambertMaterial({ color: bag.color });
        const m = new THREE.Mesh(g, mat);
        m.name = name;
        m.matrixAutoUpdate = false;
        scene.add(m);
        made.push(m);
      }
      bags.clear();
      return made;
    }
    return { add, box, cyl, flush };
  }

  /* collider que solo detiene el cuerpo (nada de agarrarse) */
  function solid(x0, x1, z0, z1, y0, y1) {
    const b = addBox(x0, x1, z0, z1, y1);
    if (y0 > 0.3) b.y0 = y0;
    b.nograb = true;
    return b;
  }
  function palm(k, x, y, z, lean, turn) {
    const h = 3.2 + lean * 1.8;
    let px = x,
      pz = z;
    for (let s = 0; s < 3; s++) {
      const off = (s + 1) * lean * 0.28;
      k.cyl(0.14 - s * 0.02, 0.19 - s * 0.02, h / 3 + 0.1, 0x8a6a45, px, y + (s + 0.5) * (h / 3), pz, 6);
      px = x + Math.cos(turn) * off;
      pz = z + Math.sin(turn) * off;
    }
    const leaf = new THREE.ConeGeometry(0.42, 2.4, 4);
    leaf.rotateZ(-Math.PI / 2);
    leaf.scale(1, 0.18, 1);
    leaf.translate(1.15, 0, 0);
    for (let s = 0; s < 6; s++) k.add(leaf, s % 2 ? 0x2fae62 : 0x1f8f55, px, y + h + 0.05, pz, turn + s * 1.047, 0, -0.28);
    leaf.dispose();
  }
  const bush = (k, x, y, z, s, color) => {
    const g = new THREE.IcosahedronGeometry(s, 0);
    g.scale(1, 0.7, 1);
    k.add(g, color, x, y + s * 0.4, z, s * 7);
    g.dispose();
  };
  const boulder = (k, x, y, z, s, color) => {
    const g = new THREE.DodecahedronGeometry(s, 0);
    g.scale(1.2, 0.85, 1);
    k.add(g, color, x, y, z, s * 11, s * 5);
    g.dispose();
  };
  /* puntos repartidos sobre suelo suave, fuera de senderos */
  function scatter(s, count, rnd01, test, place) {
    let done = 0;
    for (let tries = 0; tries < count * 14 && done < count; tries++) {
      const lx = (rnd01() * 2 - 1) * s.half * 0.95,
        lz = (rnd01() * 2 - 1) * s.half * 0.95,
        x = s.x + lx,
        z = s.z + lz,
        q = s.sample(x, z);
      if (!q || q.h < 0.15 || Math.hypot(q.gx, q.gz) > 0.75) continue;
      const i = Math.round((lx + s.half) / s.cell),
        j = Math.round((lz + s.half) / s.cell);
      if (s.kind[j * s.n + i] || !test(lx, lz, q.h)) continue;
      place(x, q.h, z, done);
      done++;
    }
  }

  /* puente peatonal de madera con arco: se cruza a pie o en moto y las lanchas pasan por debajo */
  function footbridge(k, ax, az, bx, bz, crest, ha, hb) {
    const len = Math.hypot(bx - ax, bz - az),
      alongX = Math.abs(bx - ax) > Math.abs(bz - az),
      x0 = Math.min(ax, bx),
      z0 = Math.min(az, bz),
      HW = 1.8;
    const deck = (t) => mix(ha, hb, t) + crest * smooth(0, 0.36, t) * smooth(1, 0.64, t);
    SPANS.unshift({
      x0: alongX ? x0 : ax - HW,
      x1: alongX ? x0 + len : ax + HW,
      z0: alongX ? az - HW : z0,
      z1: alongX ? az + HW : z0 + len,
      h: (z, x) => deck(clamp(((alongX ? x - ax : z - az) / (alongX ? bx - ax : bz - az)) || 0, 0, 1)),
    });
    const N = Math.round(len / 0.9),
      yaw = Math.atan2(bx - ax, bz - az);
    for (let s = 0; s < N; s++) {
      const t = (s + 0.5) / N,
        x = mix(ax, bx, t),
        z = mix(az, bz, t),
        y = deck(t),
        slope = Math.atan2(deck(Math.min(1, t + 0.02)) - deck(Math.max(0, t - 0.02)), len * 0.04);
      k.box(HW * 2, 0.16, len / N + 0.06, s % 2 ? 0x9a6b45 : 0x875c3a, x, y - 0.08, z, yaw, -slope);
      for (const side of [-1, 1]) {
        const ox = Math.cos(yaw) * HW * side,
          oz = -Math.sin(yaw) * HW * side;
        k.box(0.1, 0.1, len / N + 0.1, 0x6d4a30, x + ox, y + 0.8, z + oz, yaw, -slope);
        if (s % 3 === 0) {
          k.box(0.14, 0.95, 0.14, 0x6d4a30, x + ox, y + 0.38, z + oz, yaw);
          if (s % 6 === 0) k.box(0.2, 0.2, 0.2, 0xffc66b, x + ox, y + 0.98, z + oz, yaw, 0, 0, true);
          if (y > 0.9) k.box(0.28, y + 2.4, 0.28, 0x5a3f2c, x + ox, y - (y + 2.4) / 2 - 0.1, z + oz, yaw);
        }
        const r = solid(x + ox - 0.16, x + ox + 0.16, z + oz - (alongX ? 0.16 : 0.5), z + oz + (alongX ? 0.16 : 0.5), Math.max(0, y - 0.4), y + 0.85);
        if (alongX) {
          r.x0 = x - 0.5;
          r.x1 = x + 0.5;
          r.z0 = z + oz - 0.16;
          r.z1 = z + oz + 0.16;
        }
        r.thin = true;
      }
    }
    // dos bolardos en cada entrada: por el centro pasan personas y motos, no coches
    for (const t of [0.04, 0.96])
      for (const side of [-0.95, 0.95]) {
        const x = mix(ax, bx, t) + Math.cos(yaw) * side,
          z = mix(az, bz, t) - Math.sin(yaw) * side,
          y = deck(t);
        k.cyl(0.13, 0.16, 0.9, 0x4a3a30, x, y + 0.45, z, 8);
        k.box(0.18, 0.1, 0.18, 0xffc66b, x, y + 0.95, z, 0, 0, 0, true);
        solid(x - 0.14, x + 0.14, z - 0.14, z + 0.14, 0, y + 0.95).thin = true;
      }
  }

  /* ---------- secretos de Isla Coco: tres ídolos ---------- */
  const IDOLS = [
    { id: "idoloA", lx: VOL.x, lz: VOL.z, n: "en el cráter" },
    { id: "idoloB", lx: 25.5, lz: -8.5, n: "tras el naufragio" },
    { id: "idoloC", lx: -9, lz: 28, n: "en el risco norte" },
  ];
  const idolMeshes = [];
  function idols() {
    const gold = new THREE.MeshBasicMaterial({ color: 0xffc83d }),
      dark = new THREE.MeshBasicMaterial({ color: 0x8a5a12 });
    for (const it of IDOLS) {
      const x = COCO.x + it.lx,
        z = COCO.z + it.lz,
        y = height(x, z) || 0,
        g = new THREE.Group();
      const part = (w, h, d, m, px, py, pz) => {
        const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
        q.position.set(px, py, pz);
        g.add(q);
      };
      part(0.5, 0.55, 0.35, gold, 0, 0.35, 0);
      part(0.62, 0.42, 0.42, gold, 0, 0.85, 0);
      part(0.12, 0.1, 0.05, dark, -0.15, 0.9, 0.22);
      part(0.12, 0.1, 0.05, dark, 0.15, 0.9, 0.22);
      part(0.3, 0.07, 0.05, dark, 0, 0.72, 0.22);
      part(0.7, 0.14, 0.5, dark, 0, 0.07, 0);
      g.position.set(x, y, z);
      scene.add(g);
      idolMeshes.push({ it, g, x, y, z });
    }
  }
  function idolTick(dt) {
    const p = player.position;
    let have = 0;
    for (const m of idolMeshes) {
      const got = !!PROG.paid[m.it.id];
      m.g.visible = !got;
      if (got) {
        have++;
        continue;
      }
      m.g.rotation.y += dt * 1.2;
      if (!APP.session || inCar && !inCar.moto || Math.hypot(p.x - m.x, p.z - m.z) > 1.6 || Math.abs(p.y - m.y) > 2) continue;
      PROG.paid[m.it.id] = 1;
      have++;
      money += 300;
      sfxPickup("med");
      note("Ídolo encontrado " + have + "/3", "Estaba " + m.it.n + " · +$300", "#ffd33d");
      if (have === IDOLS.length) payOnce("idolos", 1500, "Tesoro de Isla Coco", "Los tres ídolos reunidos");
      autoSoon();
    }
    info.found = have;
  }

  /* ---------- decorado de cada isla ---------- */
  function dressCoco(k, r) {
    const s = COCO,
      X = s.x,
      Z = s.z;
    const clear = (lx, lz) => Math.hypot(lx, lz + 27.3) > 11 && Math.hypot(lx - 22, lz + 6) > 8;
    scatter(s, 34, r, (lx, lz, h) => h < 8 && clear(lx, lz), (x, y, z) => palm(k, x, y - 0.1, z, 0.3 + r() * 0.9, r() * 6.28));
    scatter(s, 90, r, (lx, lz, h) => h < 9.5 && clear(lx, lz), (x, y, z, i) => bush(k, x, y, z, 0.45 + r() * 0.65, [0x1f8f55, 0x2fae62, 0x176b48][i % 3]));
    scatter(s, 22, r, () => true, (x, y, z) => boulder(k, x, y, z, 0.3 + r() * 0.5, 0x6b5a52));
    // flores de neón junto al sendero
    for (let i = 2; i < spiral.length - 2; i += 3) {
      const [lx, lz, y] = spiral[i],
        a = Math.atan2(lz - VOL.z, lx - VOL.x),
        x = X + lx + Math.cos(a) * 1.9,
        z = Z + lz + Math.sin(a) * 1.9,
        h = height(x, z);
      if (h === null || Math.abs(h - y) > 2) continue;
      k.cyl(0.05, 0.07, 1, 0x6d4a30, x, h + 0.5, z, 5);
      k.box(0.22, 0.22, 0.22, i % 2 ? 0xff7ad9 : 0xffc66b, x, h + 1.08, z, 0.7, 0.6, 0, true);
    }
    // el barco encallado: casco abierto, costillas y mástil caído
    const wx = X + 22,
      wz = Z - 6,
      wy = height(wx, wz) || 0.3;
    for (const side of [-1, 1]) k.box(0.35, 1.9, 9.5, 0x6a432e, wx + side * 2, wy + 0.7, wz, 0, 0, side * 0.32);
    k.box(3.4, 0.25, 9.5, 0x4f3122, wx, wy + 0.1, wz);
    for (let i = -4; i <= 4; i += 2)
      for (const side of [-1, 1]) k.box(0.18, 2.2, 0.25, 0x7d5238, wx + side * 1.75, wy + 1.1, wz + i, 0, 0, side * 0.4);
    k.box(4.6, 2.2, 0.3, 0x6a432e, wx, wy + 0.9, wz - 4.8);
    k.cyl(0.2, 0.26, 8, 0x7d5238, wx - 3.4, wy + 1.3, wz + 1.5, 7, 0, 0, 1.25);
    k.box(2.6, 1.9, 0.05, 0xd8d2c0, wx - 4.6, wy + 1.4, wz + 1.5, 0.3, 0.5, 0.2);
    for (let i = 0; i < 5; i++) k.box(0.75, 0.75, 0.75, 0xa5763f, wx + 3.6 + r() * 1.5, wy + 0.35, wz - 3 + i * 1.4, r() * 3);
    solid(wx - 2.4, wx - 1.7, wz - 4.8, wz + 4.7, 0, wy + 1.6);
    solid(wx + 1.7, wx + 2.4, wz - 4.8, wz + 4.7, 0, wy + 1.6);
    // letrero de la entrada al sendero
    k.box(0.16, 1.5, 0.16, 0x6d4a30, X - 2.4, 0.75, Z - 16.5);
    sign("SENDERO DEL CRÁTER", X - 2.4, 1.75, Z - 16.5, 3.4, Math.PI);
    // puente desde la playa norte de la ciudad
    footbridge(k, X, 255.5, X, 276, 2.5, 0.06, 0.1);
  }
  function sign(text, x, y, z, w, turn) {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 112;
    const g = cv.getContext("2d");
    g.fillStyle = "#1b1030";
    g.fillRect(0, 0, 512, 112);
    g.strokeStyle = "#ffc66b";
    g.lineWidth = 8;
    g.strokeRect(6, 6, 500, 100);
    g.fillStyle = "#fff3d8";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let size = 54;
    do g.font = "bold " + size + "px system-ui, sans-serif";
    while (g.measureText(text).width > 464 && (size -= 2) > 20);
    g.fillText(text, 256, 58);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(w, (w * 112) / 512),
      made = [];
    for (const flip of [0, Math.PI]) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t }));
      m.position.set(x, y, z);
      m.rotation.y = turn + flip;
      scene.add(m);
      made.push(m);
    }
    return made;
  }
  function dressNeon(k, r) {
    const s = NEON,
      X = s.x,
      Z = s.z;
    scatter(s, 16, r, (lx, lz) => Math.hypot(lx, lz) > 12 && !(lx > 8 && Math.abs(lz) < 4), (x, y, z, i) => {
      const h = 1.6 + r() * 0.8;
      k.cyl(0.12, 0.18, h, 0x6b4a5a, x, y + h / 2 - 0.1, z, 6);
      const g = new THREE.IcosahedronGeometry(0.9 + r() * 0.4, 0);
      k.add(g, [0xb06ae0, 0x8f6adf, 0xe36fc0][i % 3], x, y + h + 0.4, z, i);
      g.dispose();
    });
    scatter(s, 45, r, (lx, lz) => Math.hypot(lx, lz) > 10.5 && !(lx > 8 && Math.abs(lz) < 4), (x, y, z, i) => bush(k, x, y, z, 0.22 + r() * 0.3, [0x2fae62, 0x3f9a63, 0xe36fc0][i % 3]));
    // mirador en lo alto del cerro: banca, barandal y farol
    const mx = X + CERRO.x,
      mz = Z + CERRO.z,
      my = height(mx, mz) || CERRO.h;
    k.box(2, 0.14, 0.6, 0xc98a52, mx, my + 0.55, mz - 0.4);
    k.box(2, 0.5, 0.1, 0xc98a52, mx, my + 0.9, mz - 0.7);
    for (const q of [-0.8, 0.8]) k.box(0.12, 0.55, 0.5, 0x4a3a44, mx + q, my + 0.27, mz - 0.4);
    k.cyl(0.07, 0.09, 3, 0x4a3a44, mx + 1.7, my + 1.5, mz, 6);
    k.box(0.45, 0.45, 0.45, 0xffd27a, mx + 1.7, my + 3.1, mz, 0.7, 0, 0, true);
    // puente desde el muelle de la laguna
    footbridge(k, X + 20.6, Z, X + 34.4, Z, 2.35, 0.2, 0.25);
    // los faroles flotantes se apartan de la orilla nueva
    for (const p of LAG.lpos) {
      const d = Math.hypot(p.x - X, p.z - Z) || 1;
      if (d < 26) {
        const nd = 26 + (d % 3);
        p.x = X + ((p.x - X) / d) * nd;
        p.z = Z + ((p.z - Z) / d) * nd;
      }
    }
  }
  function dressPenon(k, r) {
    const s = PENON,
      X = s.x,
      Z = s.z;
    const yard = (lx, lz) => lx > YARD.x0 - 2 && lx < YARD.x1 + 2 && lz > YARD.z0 - 2 && lz < YARD.z1 + 2;
    scatter(s, 150, r, (lx, lz) => !yard(lx, lz), (x, y, z, i) => bush(k, x, y, z, 0.3 + r() * 0.55, [0x5d6647, 0x747a52, 0x4c5a45][i % 3]));
    scatter(s, 70, r, (lx, lz) => !yard(lx, lz), (x, y, z) => boulder(k, x, y, z, 0.35 + r() * 0.8, 0x6f6a66));
    // cipreses torcidos por el viento
    scatter(s, 18, r, (lx, lz, h) => !yard(lx, lz) && h > 15, (x, y, z) => {
      const h = 2 + r() * 2;
      k.cyl(0.1, 0.22, h, 0x4d3b33, x, y + h / 2 - 0.2, z, 6, 0, 0, 0.2);
      const g = new THREE.IcosahedronGeometry(1.1 + r(), 0);
      g.scale(1.5, 0.45, 1);
      k.add(g, 0x34513f, x - h * 0.22, y + h, z, 0.4);
      g.dispose();
    });
    // farallones que esconden la cala
    for (const [lx, lz, rad, h] of [[-21, 77, 4.5, 12], [-9, 84, 3.2, 8], [22, 76, 5, 14], [11, 82, 2.6, 6]]) {
      k.cyl(rad * 0.35, rad, h, 0x65605c, X + lx, h / 2 - 2, Z + lz, 7, lx);
      k.cyl(rad * 0.2, rad * 0.4, h * 0.25, 0x77736b, X + lx + 0.5, h - 2 + h * 0.1, Z + lz, 6, lz);
      const b = addBox(X + lx - rad * 0.65, X + lx + rad * 0.65, Z + lz - rad * 0.65, Z + lz + rad * 0.65, h - 3);
      b.wet = true;
      b.nograb = true;
    }
    // pistas: boya roja en la boca de la cala y marcas de cal sendero arriba
    k.cyl(0.35, 0.55, 1.1, 0xd8452f, X - 4, -0.2, Z + 70, 8);
    k.box(0.28, 0.28, 0.28, 0xff5a3d, X - 4, 0.65, Z + 70, 0.7, 0.6, 0, true);
    for (const i of [0, 1, 3, 5, 7]) {
      const [lx, lz] = goat[i],
        x = X + lx,
        z = Z + lz - 0.9,
        h = height(x, z);
      if (h === null) continue;
      for (const q of [-0.25, 0.05, 0.35]) k.box(0.09, 0.02, 0.8, 0xf2eee0, x + q, h + 0.05, z, 0.35, 0, 0, true);
    }
    // embarcadero oficial: tablas, bolardos, caseta de guardia
    const dx = X + 68;
    k.box(15, 0.2, 5, 0x7b6a58, dx + 5, 0.82, Z);
    for (let i = 0; i < 6; i++) k.box(0.4, 3.2, 0.4, 0x4c4038, dx + i * 2.4, -0.8, Z + (i % 2 ? 2.4 : -2.4));
    const pier = addBox(dx - 2, dx + 12.5, Z - 2.5, Z + 2.5, 0.9);
    pier.wet = true;
    for (const [qx, qz, w, d] of [[-6.5, -6.2, 3.4, 0.3], [-8.2, -4.7, 0.3, 3], [-4.8, -4.7, 0.3, 3]]) {
      k.box(w, 2.6, d, 0x9a8f7d, dx + qx, 2.2, Z + qz);
      solid(dx + qx - w / 2, dx + qx + w / 2, Z + qz - d / 2, Z + qz + d / 2, 0.9, 3.5);
    }
    k.box(4.2, 0.25, 3.6, 0x7b3b32, dx - 6.5, 3.6, Z - 4.8, 0, 0.1);
    sign("PROHIBIDO ATRACAR", dx + 1, 3.2, Z - 3.4, 4.6, Math.PI / 2);
    k.box(0.18, 2.4, 0.18, 0x4c4038, dx + 1, 1.9, Z - 3.4);
    // el camino oficial está cortado por un derrumbe
    for (let i = 0; i < 16; i++) {
      const lx = 45 + r() * 6,
        lz = 31 + r() * 5;
      boulder(k, X + lx, (height(X + lx, Z + lz) || 11) - 0.4 + r(), Z + lz, 0.6 + r() * 1.1, i % 2 ? 0x6f6a66 : 0x85807a);
    }
    solid(X + 46, X + 50.5, Z + 32.5, Z + 36, 8, 12.6);
    sign("PASO CERRADO · DERRUMBE", X + 55.5, 10.4, Z + 27.5, 4.4, 2.4);
    k.box(0.18, 2.4, 0.18, 0x4c4038, X + 55.5, 8.9, Z + 27.5);
    // faro en la loma
    const lx = X - 48,
      lz = Z - 33,
      ly = height(lx, lz) || TOP + 5;
    k.cyl(1.6, 2.5, 15, 0xe8e2d2, lx, ly + 7, lz, 10);
    for (let i = 0; i < 3; i++) k.cyl(2.38 - i * 0.27, 2.43 - i * 0.27, 1.2, 0xb94436, lx, ly + 2.6 + i * 4.4, lz, 10);
    k.cyl(1.3, 1.3, 2, 0xfff2a8, lx, ly + 15.6, lz, 8, 0, 0, 0, true);
    const cap = new THREE.ConeGeometry(2, 1.9, 8);
    k.add(cap, 0x8b2f27, lx, ly + 17.5, lz);
    cap.dispose();
    solid(lx - 2, lx + 2, lz - 2, lz + 2, ly - 2, ly + 15);
  }

  /* ---------- mapa ---------- */
  function drawMap(g, X, Z, scale) {
    for (const s of list) {
      const pal = PALETTE[s.id];
      for (const [grow, color] of [[0, pal.sand], [-5, pal.low]]) {
        g.beginPath();
        for (let i = 0; i <= 60; i++) {
          const a = (i / 60) * Math.PI * 2,
            r = s.coast(a) + grow * (s.id === "neon" ? 0.4 : 1),
            px = X(s.x + Math.cos(a) * r),
            pz = Z(s.z + Math.sin(a) * r);
          i ? g.lineTo(px, pz) : g.moveTo(px, pz);
        }
        g.fillStyle = "#" + color.toString(16).padStart(6, "0");
        g.fill();
      }
      for (const p of s.paths || []) {
        g.strokeStyle = "#" + pal.path.toString(16).padStart(6, "0");
        g.lineWidth = Math.max(1, 1.8 * scale);
        g.beginPath();
        p.pts.forEach(([lx, lz], i) => (i ? g.lineTo(X(s.x + lx), Z(s.z + lz)) : g.moveTo(X(s.x + lx), Z(s.z + lz))));
        // el sendero de cabras no aparece: hay que encontrarlo
        if (s !== PENON) g.stroke();
      }
    }
  }
  function maps() {
    const mini = (v) => E + MM - v;
    drawMap(oc, mini, mini, 1);
    const baseBig = bigBase;
    bigBase = function () {
      const cv = baseBig.apply(this, arguments),
        X = (v) => (BR2 - v) * BPX;
      drawMap(cv.getContext("2d"), X, X, BPX);
      for (const m of mapExtra) m(cv.getContext("2d"), X, X, BPX);
      return cv;
    };
  }
  const mapExtra = [];

  /* ---------- armado ---------- */
  function build() {
    on = true;
    // las rutas de lancha rodean la isla en vez de cruzarla
    for (const p of ROUTE.norte) {
      const dx = p[0] - COCO.x,
        dz = p[1] - COCO.z;
      if (Math.hypot(dx, dz) < 46) p[1] = COCO.z + Math.sqrt(Math.max(0, 46 * 46 - dx * dx));
    }
    for (const b of BOATS)
      if (b.ai && Math.hypot(b.g.position.x - COCO.x, b.g.position.z - COCO.z) < 42) {
        const p = ROUTE.norte[b.wi || 0];
        b.g.position.x = p[0];
        b.g.position.z = p[1];
      }
    // la lancha de la laguna da la vuelta por fuera de la orilla
    for (const p of ROUTE.lago) {
      const d = Math.hypot(p[0] - NEON.x, p[1] - NEON.z) || 1;
      p[0] = NEON.x + ((p[0] - NEON.x) / d) * 30;
      p[1] = NEON.z + ((p[1] - NEON.z) / d) * 30;
    }
    for (const b of BOATS)
      if (b.ai && Math.hypot(b.g.position.x - NEON.x, b.g.position.z - NEON.z) < 29) {
        const p = ROUTE.lago[b.wi || 0];
        b.g.position.x = p[0];
        b.g.position.z = p[1];
      }
    const r = own();
    list.forEach(surface);
    const k = kit("islas");
    dressCoco(k, r);
    k.flush();
    dressNeon(k, r);
    k.flush();
    dressPenon(k, r);
    k.flush();
    idols();
    // lancha amarrada en el Muelle del Pescador: la forma natural de rodear El Peñón
    const lancha = { ty: "lancha", x: -566, z: 184.8, h: Math.PI / 2, o: { col: 0xd9822b } };
    BOAT0.push(lancha);
    mkBoat(lancha.ty, lancha.x, lancha.z, lancha.h, Object.assign({}, lancha.o));
    maps();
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
    if (info.built) idolTick(dt);
    return out;
  };

  return {
    info, list, at, height, isLand, isPenon, kit, solid, sign, mapExtra,
    COCO, NEON, PENON, TOP, YARD, VOL, CERRO, goat, road, IDOLS, spiral, rizo,
  };
})();
