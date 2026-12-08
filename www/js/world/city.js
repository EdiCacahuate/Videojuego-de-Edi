/* Ciudad Neón · vestido urbano.
   Toda la geometría estática nueva se agrupa por zonas en pocas mallas (pocas llamadas de dibujo).
   El juego sigue siendo dueño de calles, edificios y colisiones: aquí se añade encima. */
const CITY = (() => {
  let seed = 7771;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (list) => list[(rand() * list.length) | 0];
  const NEON = [0xff3fae, 0x2ee6ff, 0xffc23d, 0x9b6bff, 0x4dffa6];
  const CHUNK = 120;
  const info = { props: 0, signs: 0, flags: 0, crowns: 0, colliders: [], placements: 0 };
  const benches = [], // sitios donde sentarse
    sights = []; // aparadores y máquinas donde detenerse a mirar

  /* ---------- acumuladores de geometría ---------- */
  const buckets = { lit: new Map(), glow: new Map(), sign: new Map(), board: new Map() };
  function bucket(kind, x, z) {
    const key = Math.floor((x + 360) / CHUNK) + "," + Math.floor((z + 360) / CHUNK);
    let b = buckets[kind].get(key);
    if (!b) buckets[kind].set(key, (b = { p: [], n: [], c: [], u: [] }));
    return b;
  }
  const color = new THREE.Color();
  function tri(b, pts, normal, hex, uvs) {
    color.setHex(hex);
    for (let i = 0; i < pts.length; i++) {
      b.p.push(...pts[i]);
      b.n.push(...normal);
      b.c.push(color.r, color.g, color.b);
      if (uvs) b.u.push(...uvs[i]);
    }
  }
  /* caja alineada a ejes, centrada en x,y,z */
  function cube(kind, x, y, z, w, h, d, hex) {
    const b = bucket(kind, x, z),
      X = [x - w / 2, x + w / 2],
      Y = [y - h / 2, y + h / 2],
      Z = [z - d / 2, z + d / 2];
    const face = (a, c, e, f, n) => tri(b, [a, c, e, a, e, f], n, hex);
    face([X[1], Y[0], Z[1]], [X[1], Y[0], Z[0]], [X[1], Y[1], Z[0]], [X[1], Y[1], Z[1]], [1, 0, 0]);
    face([X[0], Y[0], Z[0]], [X[0], Y[0], Z[1]], [X[0], Y[1], Z[1]], [X[0], Y[1], Z[0]], [-1, 0, 0]);
    face([X[0], Y[1], Z[1]], [X[1], Y[1], Z[1]], [X[1], Y[1], Z[0]], [X[0], Y[1], Z[0]], [0, 1, 0]);
    face([X[0], Y[0], Z[0]], [X[1], Y[0], Z[0]], [X[1], Y[0], Z[1]], [X[0], Y[0], Z[1]], [0, -1, 0]);
    face([X[0], Y[0], Z[1]], [X[1], Y[0], Z[1]], [X[1], Y[1], Z[1]], [X[0], Y[1], Z[1]], [0, 0, 1]);
    face([X[1], Y[0], Z[0]], [X[0], Y[0], Z[0]], [X[0], Y[1], Z[0]], [X[1], Y[1], Z[0]], [0, 0, -1]);
  }
  /* rectángulo vertical con UV; (ax,az) dirección horizontal, normal n */
  function panel(kind, x, y, z, ax, az, w, h, n, uv) {
    const [u0, v0, u1, v1] = uv,
      b = bucket(kind, x, z);
    const a = [x - (ax * w) / 2, y - h / 2, z - (az * w) / 2],
      c = [x + (ax * w) / 2, y - h / 2, z + (az * w) / 2],
      d = [c[0], y + h / 2, c[2]],
      e = [a[0], y + h / 2, a[2]];
    tri(b, [a, c, d, a, d, e], [n[0], 0, n[1]], 0xffffff, [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]);
  }

  /* ---------- texturas ---------- */
  function canvasTexture(w, h, draw) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    draw(cv.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    return t;
  }
  const hexCss = (n) => "#" + n.toString(16).padStart(6, "0");
  function neonText(g, text, x, y, hex, size, max) {
    g.font = "900 " + size + "px Orbitron, 'Arial Black', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = hexCss(hex);
    g.shadowBlur = size * 0.45;
    g.fillStyle = hexCss(hex);
    g.fillText(text, x, y, max);
    g.shadowBlur = size * 0.12;
    g.fillStyle = "rgba(255,255,255,.82)";
    g.fillText(text, x, y, max);
    g.shadowBlur = 0;
  }
  const BLADES = ["TACOS", "HOTEL", "RAMEN", "AJOLOTE", "PULSO", "CINE", "NOPAL", "24H"];
  function bladeAtlas() {
    return canvasTexture(512, 256, (g) => {
      BLADES.forEach((word, i) => {
        const x = i * 64,
          hex = NEON[i % NEON.length];
        g.fillStyle = "#12081f";
        g.fillRect(x + 4, 2, 56, 252);
        g.strokeStyle = hexCss(hex);
        g.lineWidth = 3;
        g.strokeRect(x + 7, 5, 50, 246);
        const step = Math.min(44, 232 / word.length);
        [...word].forEach((ch, k) =>
          neonText(g, ch, x + 32, 128 - (step * (word.length - 1)) / 2 + k * step, hex, Math.min(36, step * 0.86)),
        );
      });
    });
  }
  const ADS = [
    ["NOPAL COLA", "refresca el circuito", 0x4dffa6, 0xff3fae],
    ["RADIO NEÓN 99.9", "la señal que no duerme", 0x2ee6ff, 0x9b6bff],
    ["TACOS EL VOLTIO", "abierto toda la noche", 0xffc23d, 0xff3fae],
    ["AXOLOTL CORP", "regenera tu mundo", 0xff3fae, 0x2ee6ff],
  ];
  function adAtlas() {
    return canvasTexture(512, 512, (g) => {
      ADS.forEach(([title, sub, main, alt], i) => {
        const y = i * 128;
        const grad = g.createLinearGradient(0, y, 512, y + 128);
        grad.addColorStop(0, "#1a0b33");
        grad.addColorStop(1, "#06182c");
        g.fillStyle = grad;
        g.fillRect(0, y, 512, 128);
        g.globalAlpha = 0.28;
        g.fillStyle = hexCss(alt);
        for (let k = 0; k < 7; k++) {
          g.beginPath();
          g.moveTo(330 + k * 34, y + 128);
          g.lineTo(380 + k * 34, y);
          g.lineTo(392 + k * 34, y);
          g.lineTo(342 + k * 34, y + 128);
          g.fill();
        }
        g.globalAlpha = 1;
        g.strokeStyle = hexCss(alt);
        g.lineWidth = 6;
        g.strokeRect(5, y + 5, 502, 118);
        neonText(g, title, 256, y + 52, main, 52, 470);
        neonText(g, sub, 256, y + 100, alt, 22, 470);
      });
      g.fillStyle = "rgba(0,0,0,.22)";
      for (let y = 0; y < 512; y += 4) g.fillRect(0, y, 512, 1);
    });
  }
  /* letreros del juego original, redibujados con más resolución */
  function upgradeSigns() {
    const words = [
      ["NEÓN 24H", 0xff3fae],
      ["ARCADE", 0x2ee6ff],
      ["TACOS", 0xffc23d],
      ["HOTEL LUNA", 0x9b6bff],
      ["BAR PÍXEL", 0x4dffa6],
      ["RAMEN", 0xff6a4a],
    ];
    SIGNS.forEach((material, i) => {
      const [word, hex] = words[i];
      material.map = canvasTexture(256, 64, (g) => {
        g.fillStyle = "#12081f";
        g.fillRect(0, 0, 256, 64);
        g.strokeStyle = hexCss(hex);
        g.lineWidth = 3;
        g.strokeRect(4, 4, 248, 56);
        neonText(g, word, 128, 34, hex, 34, 232);
      });
      material.needsUpdate = true;
    });
  }

  /* ---------- consultas al mundo ---------- */
  const near = (list, x, z, d, px, pz) => list.some((o) => Math.hypot((px ? px(o) : o.x) - x, (pz ? pz(o) : o.z) - z) < d);
  function entrancesNear(x, z, d) {
    return (
      near(DOORS, x, z, d, (o) => o.wx, (o) => o.wz) ||
      near(LAD, x, z, d, (o) => o.wx, (o) => o.wz)
    );
  }
  function boxFree(x, z, hw, hd, self) {
    return !boxes.some(
      (b) => b !== self && x + hw > b.x0 && x - hw < b.x1 && z + hd > b.z0 && z - hd < b.z1,
    );
  }
  function facesRoad(x, z, nx, nz) {
    for (let k = 2; k <= 13; k += 1.5) if (isRoad(x + nx * k, z + nz * k)) return true;
    return false;
  }

  /* ---------- reflejos y luz en el piso ---------- */
  const lights = [];
  const groundLight = (x, z, hex, w, d, rot) => lights.push({ x, z, hex, w, d, rot: rot || 0 });
  let lightMaterial = null;
  let pools = [];
  function buildGroundLights() {
    const texture = canvasTexture(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.45, "rgba(255,255,255,.35)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
    });
    lightMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    lightMaterial.defines = { NOSNAP: "" };
    const plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    pools = instanced(plane, lightMaterial, lights, (dummy, l) => {
      dummy.position.set(l.x, 0.09, l.z);
      dummy.rotation.set(0, l.rot, 0);
      dummy.scale.set(l.w, 1, l.d);
      return l.hex;
    });
  }
  /* InstancedMesh por zona, con esfera envolvente propia para descartar zonas fuera de cámara */
  function instanced(geometry, material, list, place) {
    const groups = new Map();
    for (const item of list) {
      const key = Math.floor((item.x + 360) / 180) + "," + Math.floor((item.z + 360) / 180);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    const dummy = new THREE.Object3D(),
      tint = new THREE.Color(),
      made = [];
    for (const [key, items] of groups) {
      const [i, k] = key.split(",").map(Number);
      const g = geometry.clone();
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(180 * i - 270, 20, 180 * k - 270), 150);
      const mesh = new THREE.InstancedMesh(g, material, items.length);
      items.forEach((item, n) => {
        dummy.scale.set(1, 1, 1);
        const hex = place(dummy, item);
        dummy.updateMatrix();
        mesh.setMatrixAt(n, dummy.matrix);
        if (hex !== undefined) mesh.setColorAt(n, tint.setHex(hex));
      });
      mesh.frustumCulled = true;
      scene.add(mesh);
      made.push(mesh);
    }
    return made;
  }

  /* ---------- edificios ---------- */
  const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function roofClear(b, half) {
    const inside = (o) => Math.abs(o.x - b.x) < half && Math.abs(o.z - b.z) < half;
    return !PK.some(inside) && !ORBS.some(inside) && !VINYLS.items.some(inside) && !boxes.some(
      (o) => o.h > b.h + 0.3 && o.x0 < b.x + half && o.x1 > b.x - half && o.z0 < b.z + half && o.z1 > b.z - half,
    );
  }
  function dressRoof(b, accent) {
    const half = b.w / 2;
    if (b.h > 9 && rand() < 0.55) {
      for (const [nx, nz] of SIDES)
        cube("glow", b.x + nx * (half + 0.05), b.h - 0.12, b.z + nz * (half + 0.05), nx ? 0.14 : b.w + 0.24, 0.16, nz ? 0.14 : b.w + 0.24, accent);
    }
    if (b.h > 16) {
      for (let y = 9; y < b.h - 4; y += 9)
        cube("lit", b.x, y, b.z, b.w + 0.3, 0.32, b.w + 0.3, 0x2c2748);
    }
    if (b.h > 22 && rand() < 0.45) {
      const sx = rand() < 0.5 ? 1 : -1,
        sz = rand() < 0.5 ? 1 : -1;
      cube("glow", b.x + sx * (half + 0.08), b.h / 2 + 2, b.z + sz * (half + 0.08), 0.16, b.h - 4, 0.16, accent);
    }
    if (b.h >= 20 && b.w >= 7 && roofClear(b, half)) {
      // remate escalonado + antena; con colisión para que no se atraviese desde la azotea
      const cw = b.w * (0.4 + rand() * 0.2),
        ch = 2 + rand() * 3.5;
      cube("lit", b.x, b.h + ch / 2, b.z, cw, ch, cw, 0x3a335c);
      cube("glow", b.x, b.h + ch + 0.08, b.z, cw + 0.1, 0.16, cw + 0.1, accent);
      cube("lit", b.x, b.h + ch + 3, b.z, 0.18, 6, 0.18, 0x55507a);
      cube("glow", b.x, b.h + ch + 6.1, b.z, 0.42, 0.42, 0.42, 0xff3355);
      const collider = addBox(b.x - cw / 2, b.x + cw / 2, b.z - cw / 2, b.z + cw / 2, b.h + ch);
      collider.nograb = true;
      info.crowns++;
    }
  }

  function dressFace(b, nx, nz) {
    const half = b.w / 2,
      fx = b.x + nx * half,
      fz = b.z + nz * half;
    if (!facesRoad(fx, fz, nx, nz) || !boxFree(fx + nx * 0.8, fz + nz * 0.8, 0.4, 0.4)) return;
    const ax = nz ? 1 : 0,
      az = nx ? 1 : 0,
      along = (t, out) => [fx + ax * t + nx * out, fz + az * t + nz * out],
      slab = (kind, t, y, out, len, h, depth, hex) => {
        const [x, z] = along(t, out);
        cube(kind, x, y, z, ax ? len : depth, h, az ? len : depth, hex);
      };
    const blocked = [-0.35, 0, 0.35].some((k) => entrancesNear(...along(k * b.w, 0), 4.2)) ||
      near(NEONP, fx, fz, half + 2.5, (o) => o[0], (o) => o[1]);

    // local comercial: zócalo, aparador iluminado, toldo y línea de neón
    if (!blocked && b.h > 5 && b.w >= 5 && rand() < 0.62) {
      const len = b.w * 0.72,
        accent = pick(NEON),
        glass = pick([0xffd08a, 0x8fe9ff, 0xff9bd6]);
      slab("lit", 0, 1.35, 0.06, len + 0.5, 2.7, 0.12, 0x1d1832);
      const [sx, sz] = along(0, 1.5),
        [wallX, wallZ] = along(0, 0);
      sights.push({ x: sx, z: sz, lx: wallX, lz: wallZ });
      const bays = Math.max(2, Math.round(len / 2.2));
      for (let i = 0; i < bays; i++) {
        const t = -len / 2 + (len / bays) * (i + 0.5);
        slab("glow", t, 1.45, 0.14, len / bays - 0.3, 1.7, 0.04, i % 3 === 2 ? 0x5a4a86 : glass);
        slab("lit", t, 1.0, 0.18, 0.1, 0.8, 0.04, 0x1d1832);
      }
      slab("lit", 0, 2.95, 0.45, len + 0.7, 0.18, 0.9, pick([0x6a2352, 0x1f4a63, 0x4a2f77, 0x5a3a1e]));
      slab("glow", 0, 2.84, 0.9, len + 0.7, 0.07, 0.07, accent);
      const [lx, lz] = along(0, 1.7);
      groundLight(lx, lz, accent, ax ? len + 1 : 3.6, az ? len + 1 : 3.6);
      // reflejo alargado en el asfalto mojado
      const [rx, rz] = along(rand() * len - len / 2, 6);
      groundLight(rx, rz, accent, ax ? 0.8 : 7.5, az ? 0.8 : 7.5);
    }

    // letrero vertical en esquina
    if (b.h > 11 && rand() < 0.3) {
      const i = (rand() * BLADES.length) | 0,
        t = (rand() < 0.5 ? -1 : 1) * (half - 0.5),
        h = Math.min(7, b.h - 6),
        y = 4.6 + h / 2 + rand() * Math.max(0, b.h - h - 7) * 0.4,
        [x, z] = along(t, 0.95),
        w = h / 4;
      const uv = [i / 8, 0, (i + 1) / 8, 1];
      // dos caras para que el texto nunca se lea al revés
      panel("sign", x + ax * 0.04, y, z + az * 0.04, az, -ax, w, h, [ax, az], uv);
      panel("sign", x - ax * 0.04, y, z - az * 0.04, -az, ax, w, h, [-ax, -az], uv);
      slab("lit", t, y + h / 2 - 0.2, 0.45, 0.14, 0.14, 0.9, 0x2c2748);
      slab("lit", t, y - h / 2 + 0.2, 0.45, 0.14, 0.14, 0.9, 0x2c2748);
      const [gx, gz] = along(t, 2.4);
      groundLight(gx, gz, NEON[i % NEON.length], 4, 4);
      info.signs++;
    }

    // pantalla publicitaria en fachadas grandes
    if (b.h > 17 && b.w >= 8 && rand() < 0.24) {
      const i = (rand() * ADS.length) | 0,
        w = Math.min(b.w - 1, 9),
        h = w / 4,
        y = 8 + rand() * Math.min(7, b.h - 12),
        [x, z] = along(0, 0.22);
      slab("lit", 0, y, 0.1, w + 0.3, h + 0.3, 0.16, 0x151028);
      // sentido del texto según hacia dónde mira la fachada
      panel("board", x, y, z, nz, -nx, w, h, [nx, nz], [0, 1 - (i + 1) / 4, 1, 1 - i / 4]);
      info.signs++;
    }

    // aires acondicionados y tubería
    if ((b.tex === "brick" || b.tex === "win" || b.tex === "ind") && b.h > 7 && rand() < 0.5) {
      for (let k = 0; k < 3; k++) {
        const t = (rand() - 0.5) * (b.w - 1.6),
          y = 4.2 + rand() * (b.h - 5.5);
        slab("lit", t, y, 0.28, 1.1, 0.65, 0.55, 0x6b6785);
        slab("lit", t, y - 0.38, 0.2, 1.2, 0.07, 0.4, 0x2c2748);
      }
      slab("lit", half - 0.4, b.h / 2 + 1.8, 0.14, 0.18, b.h - 3.8, 0.18, 0x4c4870);
    }
  }

  /* ---------- mobiliario urbano (ranuras reemplazables desde Blender) ----------
     cada pieza: [x, y, z, ancho, alto, fondo, color, brilla]; frente hacia +Z */
  const PROPS = {
    maquina: {
      size: [1.1, 2.1, 0.7],
      light: true,
      boxes: [
        [0, 1.05, 0, 1.1, 2.1, 0.7, 0x4a2160],
        [-0.14, 1.25, 0.36, 0.66, 1.3, 0.03, 0x7ff3ff, 1],
        [0.36, 1.35, 0.36, 0.2, 0.7, 0.03, 0xff3fae, 1],
        [0, 2.16, 0, 1.16, 0.14, 0.76, 0xff3fae, 1],
        [-0.14, 0.35, 0.36, 0.66, 0.22, 0.03, 0x120a22],
      ],
    },
    banca: {
      size: [2, 0.95, 0.7],
      boxes: [
        [0, 0.48, 0.04, 2, 0.12, 0.6, 0x7a5a8c],
        [0, 0.82, -0.28, 2, 0.42, 0.1, 0x7a5a8c],
        [-0.82, 0.24, 0, 0.14, 0.48, 0.6, 0x2c2748],
        [0.82, 0.24, 0, 0.14, 0.48, 0.6, 0x2c2748],
        [0, 0.4, 0.34, 2, 0.04, 0.03, 0x2ee6ff, 1],
      ],
    },
    jardinera: {
      size: [1.6, 1.2, 0.7],
      boxes: [
        [0, 0.32, 0, 1.6, 0.64, 0.7, 0x3d3860],
        [0, 0.66, 0.36, 1.64, 0.06, 0.04, 0x4dffa6, 1],
        [-0.45, 0.92, 0, 0.45, 0.55, 0.4, 0x2f8f6a],
        [0.05, 0.82, 0.05, 0.5, 0.36, 0.45, 0x267a5c],
        [0.52, 0.98, -0.03, 0.3, 0.68, 0.3, 0x3aa878],
      ],
    },
    kiosko: {
      size: [0.9, 2.3, 0.5],
      light: true,
      boxes: [
        [0, 0.2, 0, 0.9, 0.4, 0.5, 0x2c2748],
        [0, 1.35, 0, 0.8, 1.9, 0.16, 0x1d1832],
        [0, 1.45, 0.1, 0.64, 1.4, 0.02, 0x2ee6ff, 1],
        [0, 1.9, 0.12, 0.46, 0.12, 0.02, 0xffffff, 1],
        [0, 1.55, 0.12, 0.46, 0.34, 0.02, 0xff3fae, 1],
        [0, 2.36, 0, 0.9, 0.1, 0.24, 0xffc23d, 1],
      ],
    },
    bote: {
      size: [0.7, 1.05, 0.7],
      boxes: [
        [0, 0.5, 0, 0.66, 1, 0.66, 0x464068],
        [0, 1.05, 0, 0.72, 0.1, 0.72, 0x6f6a92],
        [0, 0.7, 0.34, 0.4, 0.07, 0.02, 0xffc23d, 1],
      ],
    },
  };
  const props = [];
  /* más sitios donde la gente se sienta o se detiene a mirar */
  function streetLife() {
    for (const b of BLDL) {
      if (!b.ground) continue;
      for (const [nx, nz] of SIDES) {
        const half = b.w / 2;
        if (!facesRoad(b.x + nx * half, b.z + nz * half, nx, nz)) continue;
        const t = (rand() - 0.5) * (b.w - 2.4);
        if (rand() < 0.4) placeProp(b, nx, nz, t, "banca");
        else if (rand() < 0.75) {
          const wallX = b.x + nx * half + (nz ? t : 0),
            wallZ = b.z + nz * half + (nx ? t : 0),
            x = wallX + nx * 1.5,
            z = wallZ + nz * 1.5;
          if (!water(x, z) && !isRoad(x, z) && boxFree(x, z, 0.5, 0.5) && !entrancesNear(x, z, 3.5))
            sights.push({ x, z, lx: wallX, lz: wallZ });
        }
      }
    }
  }
  /* bancas sueltas en las aceras (la calle empieza a 23 m del centro de cada manzana), mirando a la calle */
  function sidewalkBenches() {
    for (let i = -4; i <= 4; i++)
      for (let k = -4; k <= 4; k++)
        for (const [nx, nz] of SIDES) {
          if (rand() > 0.6) continue;
          const t = (rand() - 0.5) * 34,
            x = 60 * i + nx * 20.8 + (nz ? t : 0),
            z = 60 * k + nz * 20.8 + (nx ? t : 0),
            hw = nz ? 1 : 0.35,
            hd = nz ? 0.35 : 1,
            fx = x + nx * 1.4,
            fz = z + nz * 1.4;
          if (Math.abs(x) > 262 || Math.abs(z) > 262 || isRoad(x, z) || isRoad(fx, fz) || water(x, z) || water(fx, fz) || beachZone(x, z)) continue;
          // solo en la orilla de una calle de verdad y con paso libre alrededor
          if (![5, 7, 9].some((d) => isRoad(x + nx * d, z + nz * d))) continue;
          if (!boxFree(x, z, hw, hd) || !boxFree(fx, fz, 0.7, 0.7) || blocked(fx, fz)) continue;
          if (entrancesNear(x, z, 4.5) || near(props, x, z, 9) || near(PK, x, z, 4) || near(ORBS, x, z, 4)) continue;
          if (near(MK, x, z, 7) || near(SH, x, z, 7) || near(cars, x, z, 4, (c) => c.g.position.x, (c) => c.g.position.z) || Math.hypot(x - START.x, z - START.z) < 8) continue;
          props.push({ x, z, slot: "banca", rot: Math.atan2(nx, nz), hw, hd, h: 0.95 });
        }
  }
  function placeProp(b, nx, nz, t, forced) {
    const slot = forced || pick(["maquina", "banca", "jardinera", "kiosko", "bote", "banca", "jardinera"]),
      [w, h, d] = PROPS[slot].size,
      out = d / 2 + 0.04,
      half = b.w / 2;
    const x = b.x + nx * (half + out) + (nz ? t : 0),
      z = b.z + nz * (half + out) + (nx ? t : 0);
    const hw = (nz ? w : d) / 2,
      hd = (nz ? d : w) / 2;
    // delante debe quedar paso libre y sin tapar entradas, objetos ni misiones
    const wx = x + nx * 1.9,
      wz = z + nz * 1.9;
    if (isRoad(x, z) || water(x, z) || water(wx, wz)) return;
    if (!boxFree(x, z, hw, hd) || !boxFree(wx, wz, 0.8, 0.8)) return;
    if (entrancesNear(x, z, 4.5) || near(props, x, z, 8) || near(PK, x, z, 4) || near(ORBS, x, z, 4)) return;
    if (near(MK, x, z, 7) || near(SH, x, z, 7) || Math.hypot(x - START.x, z - START.z) < 8) return;
    props.push({ x, z, slot, rot: Math.atan2(nx, nz), hw, hd, h });
  }
  function buildProps() {
    const models = {};
    for (const p of props) {
      if (ASSETS.has(p.slot)) (models[p.slot] = models[p.slot] || []).push(p);
      else {
        const sin = Math.round(Math.sin(p.rot)),
          cos = Math.round(Math.cos(p.rot));
        for (const [x, y, z, w, h, d, hex, glows] of PROPS[p.slot].boxes)
          cube(glows ? "glow" : "lit", p.x + x * cos + z * sin, y, p.z - x * sin + z * cos, sin ? d : w, h, sin ? w : d, hex);
      }
      const nx = Math.sin(p.rot),
        nz = Math.cos(p.rot);
      if (p.slot === "banca")
        benches.push({ id: benches.length, x: p.x + nx * 0.08, z: p.z + nz * 0.08, fx: p.x + nx * 1.4, fz: p.z + nz * 1.4, rot: p.rot });
      else if (p.slot === "maquina" || p.slot === "kiosko")
        sights.push({ x: p.x + nx * 1.4, z: p.z + nz * 1.4, lx: p.x, lz: p.z });
      const collider = addBox(p.x - p.hw, p.x + p.hw, p.z - p.hd, p.z + p.hd, Math.min(p.h, 1.9));
      collider.nograb = true;
      info.colliders.push(collider);
      if (PROPS[p.slot].light)
        groundLight(p.x + Math.sin(p.rot) * 1.2, p.z + Math.cos(p.rot) * 1.2, p.slot === "kiosko" ? 0x2ee6ff : 0xff3fae, 3.2, 3.2);
      info.props++;
    }
    for (const [slot, list] of Object.entries(models))
      for (const part of ASSETS.parts(slot))
        instanced(part.geometry, part.material, list, (dummy, p) => {
          dummy.position.set(p.x, 0, p.z);
          dummy.rotation.set(0, p.rot, 0);
        });
  }

  /* ---------- papel picado de neón entre edificios ---------- */
  function papelPicado() {
    const colors = [0xff3fae, 0x2ee6ff, 0xffc23d, 0x4dffa6, 0x9b6bff];
    for (const road of RL) {
      let lastZ = -999;
      for (let z = -240; z <= 240; z += 6) {
        if (info.flags >= 34 || z - lastZ < 38 || !isRoad(road, z)) continue;
        let left = -1e9,
          right = 1e9;
        for (const b of BLDL) {
          if (!b.ground || b.h < 10 || Math.abs(b.z - z) > b.w / 2 - 0.5) continue;
          const x0 = b.x - b.w / 2,
            x1 = b.x + b.w / 2;
          if (x1 < road && x1 > left) left = x1;
          if (x0 > road && x0 < right) right = x0;
        }
        const width = right - left;
        if (width > 26 || rand() > 0.55) continue;
        const n = Math.floor(width / 1.25),
          y = (t) => 8.8 - Math.sin(Math.PI * t) * 1.1;
        for (let i = 0; i < n; i++) {
          const t0 = i / n,
            t1 = (i + 0.82) / n,
            x0 = left + width * t0,
            x1 = left + width * t1,
            hex = colors[i % colors.length],
            top0 = y(t0),
            top1 = y(t1);
          const b = bucket("glow", (x0 + x1) / 2, z);
          const pts = [
            [x0, top0, z], [x1, top1, z], [x1, top1 - 0.62, z],
            [x0, top0, z], [x1, top1 - 0.62, z], [(x0 + x1) / 2, (top0 + top1) / 2 - 0.86, z],
            [x0, top0, z], [(x0 + x1) / 2, (top0 + top1) / 2 - 0.86, z], [x0, top0 - 0.62, z],
          ];
          tri(b, pts, [0, 0, 1], hex);
          cube("lit", (x0 + left + width * ((i + 1) / n)) / 2, (top0 + y((i + 1) / n)) / 2 + 0.02, z, width / n, 0.04, 0.04, 0x1d1832);
        }
        lastZ = z;
        info.flags++;
      }
    }
  }

  /* ---------- ajolote holográfico sobre una glorieta ---------- */
  let holo = null,
    beam = null,
    landmark = null;
  function hologram() {
    landmark = RBS.slice().sort((a, b) => Math.hypot(a.x - START.x, a.z - START.z) - Math.hypot(b.x - START.x, b.z - START.z))[0];
    if (!landmark) return;
    const texture = canvasTexture(256, 256, (g) => {
      g.lineCap = "round";
      g.lineJoin = "round";
      const stroke = (hex, w, path) => {
        g.strokeStyle = hex;
        g.shadowColor = hex;
        g.shadowBlur = 14;
        g.lineWidth = w;
        g.beginPath();
        path();
        g.stroke();
      };
      // branquias
      for (const s of [-1, 1])
        for (const [dy, len] of [[-30, 46], [-4, 58], [22, 44]])
          stroke("#ff3fae", 8, () => {
            g.moveTo(128 + s * 52, 92 + dy * 0.5);
            g.quadraticCurveTo(128 + s * (62 + len * 0.5), 88 + dy, 128 + s * (56 + len), 78 + dy * 1.5);
          });
      // cabeza, cuerpo y cola
      stroke("#2ee6ff", 6, () => g.ellipse(128, 96, 60, 40, 0, 0, Math.PI * 2));
      stroke("#2ee6ff", 6, () => {
        g.moveTo(96, 130);
        g.bezierCurveTo(88, 190, 118, 214, 150, 212);
        g.bezierCurveTo(196, 208, 214, 232, 184, 244);
        g.bezierCurveTo(170, 224, 150, 232, 132, 230);
        g.bezierCurveTo(170, 196, 162, 160, 162, 130);
      });
      for (const s of [-1, 1]) {
        stroke("#ffffff", 9, () => g.arc(128 + s * 28, 90, 3, 0, Math.PI * 2));
        stroke("#2ee6ff", 6, () => {
          g.moveTo(128 + s * 28, 146);
          g.quadraticCurveTo(128 + s * 50, 154, 128 + s * 56, 172);
        });
      }
      stroke("#ffc23d", 4, () => g.arc(128, 100, 20, 0.25 * Math.PI, 0.75 * Math.PI));
      g.globalCompositeOperation = "destination-out";
      g.shadowBlur = 0;
      for (let y = 0; y < 256; y += 5) g.fillRect(0, y, 256, 1.4);
    });
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    material.defines = { NOSNAP: "" };
    holo = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), material);
    holo.position.set(landmark.x, 17.5, landmark.z);
    holo.userData.noLod = true;
    scene.add(holo);
    const cone = new THREE.MeshBasicMaterial({
      color: 0x2ee6ff,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    beam = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 0.7, 6.4, 20, 1, true), cone);
    beam.position.set(landmark.x, 9.6, landmark.z);
    beam.userData.noLod = true;
    scene.add(beam);
    groundLight(landmark.x, landmark.z, 0x2ee6ff, 24, 24);
  }

  /* ---------- modelos colocados desde el manifiesto ---------- */
  async function placements() {
    for (const cfg of ASSETS.manifest.colocaciones || []) {
      try {
        const gltf = await ASSETS.loadFile(cfg.archivo);
        const model = ASSETS.transformed(gltf, cfg);
        model.position.set(cfg.x, cfg.y || 0, cfg.z);
        model.traverse((o) => (o.userData.noLod = true));
        scene.add(model);
        if (cfg.colision) {
          model.updateMatrixWorld(true);
          const box3 = new THREE.Box3().setFromObject(model);
          addBox(box3.min.x, box3.max.x, box3.min.z, box3.max.z, box3.max.y).nograb = true;
        }
        info.placements++;
      } catch (e) {
        ASSETS.errors.push("colocación: " + cfg.archivo);
        console.warn("[modelos] colocación", cfg.archivo, e.message || e);
      }
    }
  }

  /* ---------- construcción ---------- */
  const materials = {};
  function flush() {
    materials.lit = new THREE.MeshLambertMaterial({ vertexColors: true });
    materials.glow = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    materials.sign = new THREE.MeshBasicMaterial({ map: bladeAtlas() });
    materials.board = new THREE.MeshBasicMaterial({ map: adAtlas() });
    for (const kind of Object.keys(buckets)) {
      for (const b of buckets[kind].values()) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
        if (b.u.length) g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2));
        else g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
        g.computeBoundingSphere();
        const mesh = new THREE.Mesh(g, materials[kind]);
        mesh.matrixAutoUpdate = false;
        mesh.userData.farOnly = true; // solo se descartan si quedan detrás de la niebla
        scene.add(mesh);
      }
      buckets[kind].clear();
    }
  }

  return {
    info,
    benches,
    sights,
    get pools() {
      return pools;
    },
    get landmark() {
      return landmark;
    },
    async build() {
      upgradeSigns();
      for (const b of BLDL) {
        if (!b.ground) continue;
        dressRoof(b, pick(NEON));
        for (const [nx, nz] of SIDES) {
          dressFace(b, nx, nz);
          if (rand() < 0.55 && facesRoad(b.x + (nx * b.w) / 2, b.z + (nz * b.w) / 2, nx, nz))
            placeProp(b, nx, nz, (rand() - 0.5) * (b.w - 2.4));
        }
      }
      streetLife();
      sidewalkBenches();
      for (const [x, z, css] of NEONP) groundLight(x, z, parseInt(css.slice(1), 16), 5.5, 5.5);
      papelPicado();
      hologram();
      buildProps();
      await placements();
      flush();
      buildGroundLights();
      dayUpdate(0);
    },
    tick(now) {
      if (!materials.glow) return;
      const lit = 0.55 + 0.45 * night;
      materials.glow.color.setScalar(lit);
      materials.sign.color.setScalar(lit);
      // las pantallas "respiran" y a veces parpadean
      materials.board.color.setScalar(lit * (Math.sin(now / 97) > 0.995 ? 0.5 : 0.92 + 0.08 * Math.sin(now / 600)));
      if (lightMaterial) lightMaterial.opacity = night * (0.3 + 0.22 * WX.k);
      for (const mesh of pools) mesh.visible = QUALITY.cfg.pools;
      if (holo) {
        holo.visible = beam.visible = night > 0.15;
        holo.rotation.y = Math.atan2(cam.position.x - holo.position.x, cam.position.z - holo.position.z);
        holo.position.y = 17.5 + 0.6 * Math.sin(now / 900);
        holo.material.opacity = (0.72 + 0.12 * Math.sin(now / 140)) * night;
      }
    },
  };
})();
