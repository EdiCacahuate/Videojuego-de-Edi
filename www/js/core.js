/* Ciudad Neón · núcleo: mundo, simulación, render, audio, HUD.
   Las funciones que no han cambiado desde la v8 llevan sus nombres y comentarios originales;
   las modificadas después siguen con nombres locales cortos.
   Los puntos marcados [APP] son los enganches con state.js. */
const c = document.getElementById("c"),
  $ = (t) => document.getElementById(t),
  SNAP = { value: new THREE.Vector2(320, 240) };
((THREE.ShaderChunk.common += "\nuniform vec2 uSnap;"),
  (THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace(
    "gl_Position = projectionMatrix * mvPosition;",
    "gl_Position = projectionMatrix * mvPosition;\n#ifndef NOSNAP\nif(uSnap.x>0.&&gl_Position.w>0.){gl_Position.xy=floor(gl_Position.xy/gl_Position.w*uSnap+.5)/uSnap*gl_Position.w;}\n#endif",
  )),
  (THREE.Material.prototype.onBeforeCompile = function (t) {
    t.uniforms.uSnap = SNAP;
  }));
// rejilla del vertex snapping (0 = desactivado)
const renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !1 });
renderer.setPixelRatio(1);
const scene = new THREE.Scene();
((scene.background = new THREE.Color(10465480)),
  (scene.fog = new THREE.Fog(10465480, 120, 880)));
const cam = new THREE.PerspectiveCamera(65, 1, 0.5, 1e3);
let RH = 240;
function resize() {
  const a = c.clientWidth / c.clientHeight;
  renderer.setSize(Math.round(RH * a), RH, false);
  cam.aspect = a;
  cam.updateProjectionMatrix();
}
(addEventListener("resize", () => {
  if ("function" == typeof renderHeight)
    try {
      RH = renderHeight();
    } catch (t) {}
  resize();
}),
  resize());
// resolución interna según estilo y calidad
const hemi = new THREE.HemisphereLight(16777215, 5596757, 0.85);
scene.add(hemi);
const STY = {
  cur: "ps2", // estilo único (las pruebas internas y el CSS lo siguen consultando)
  q: 1, // 0..2, lo fija el perfil de calidad
  pro: "auto",
  fps: 0,
  wx: "auto",
  au: 1,
  vol: 1, // volumen general
  vm: 0.8, // música
  vs: 1, // efectos
  mute: 0,
};
try {
  const t = JSON.parse(localStorage.getItem("cn4") || "null");
  if (t) {
    if ("auto" === t.pro || QUALITY.KEYS.includes(t.pro)) STY.pro = t.pro;
    else {
      // versiones anteriores solo tenían Baja/Media/Alta: se respeta una elección distinta de la de fábrica
      const factory = matchMedia("(pointer:coarse)").matches ? 0 : 1;
      if ([0, 1, 2].includes(t.q) && t.q !== factory) STY.pro = ["eco", "bal", "high"][t.q];
    }
    (30 === t.fps || 60 === t.fps) && (STY.fps = t.fps);
    ["auto", "clear", "rain", "storm"].includes(t.wx) && (STY.wx = t.wx);
    0 === t.au && (STY.au = 0);
    1 === t.tut && (STY.tut = 1);
    1 === t.mute && (STY.mute = 1);
    for (const o of ["sens", "asens"])
      "number" == typeof t[o] && t[o] >= 0.2 && t[o] <= 2 && (STY[o] = t[o]);
    for (const o of ["vol", "vm", "vs"])
      "number" == typeof t[o] && t[o] >= 0 && t[o] <= 1 && (STY[o] = t[o]);
    0 === t.mu && void 0 === t.vm && (STY.vm = 0); // "Música: No" de antes
  }
} catch (t) {}
const HDH = [],
  BLDL = [];
let HDON = !1;
// piezas con versión de alto detalle
const NB = [],
  GLOW = [];
// materiales que se encienden de noche
function glow(day, night, o) {
  const m = new THREE.MeshBasicMaterial(Object.assign({ color: day }, o || {}));
  GLOW.push({ m, d: new THREE.Color(day), n: new THREE.Color(night) });
  return m;
}
const sun = new THREE.DirectionalLight(16773328, 0.7);
(sun.position.set(60, 100, 40), scene.add(sun));
const fillL = new THREE.DirectionalLight(10467583, 0);
(fillL.position.set(-70, 35, -60), scene.add(fillL));
const M = {},
  mat = (t) => M[t] || (M[t] = new THREE.MeshLambertMaterial({ color: t }));
function box(w, h, d, col, x, y, z, p) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col));
  m.position.set(x, y, z);
  (p || scene).add(m);
  return m;
}
// v7: la ciudad se genera con una semilla fija (así las posiciones guardadas siguen valiendo); al terminar se devuelve el azar real
const RAND0 = Math.random;
{
  let t = 1313165134;
  Math.random = () => {
    t = (t + 1831565813) | 0;
    let o = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (o = (o + Math.imul(o ^ (o >>> 7), 61 | o)) ^ o),
      ((o ^ (o >>> 14)) >>> 0) / 4294967296
    );
  };
}
const rnd = (t, o) => t + Math.floor(Math.random() * (o - t)),
  wrap = (t) => Math.atan2(Math.sin(t), Math.cos(t)),
  clamp = (t, o, e) => Math.max(o, Math.min(e, t)),
  R = () => Math.random() - 0.5;
// ---------- Estado global ----------
let hp = 100,
  kills = 0,
  cur = 6,
  cd = 0,
  inCar = null,
  camA = 0,
  dragT = 0,
  respT = 0,
  fo = 0,
  money = 0,
  heat = 0,
  hcd = 0,
  shake = 0,
  face = 0,
  tm = 0,
  stars = 0,
  copT = 0,
  footHit = 0,
  dmgT = 0,
  dmgA = 0,
  nitro = 100,
  dr = 0,
  dcomb = 0,
  dcT = 0,
  nsT = 0,
  mis = null,
  copT2 = 0,
  rbT = 6;
const WH = [],
  DS = [],
  RP = [],
  MK = [],
  SH = [],
  WHS = {
    "-1,-2,11,11": 1,
    "1,-2,-11,11": 1,
    "-2,1,11,-11": 1,
    "2,1,-11,11": 1,
    "0,-2,11,-11": 1,
    "-3,-3,11,11": 1,
    "3,-3,-11,11": 1,
    "-1,-4,11,-11": 1,
    "2,-4,-11,-11": 1,
  };
// estamina, salto, combos y bullet-time
let stamina = 100,
  stDelay = 0,
  tired = !1,
  boost = 0,
  cbN = 0,
  cbT = 0,
  btOn = !1,
  slowT = 0,
  aimT = 0,
  camY = 0,
  camDip = 0,
  lastDrift = -9,
  hideHelp = !1;
const PS = {
    vx: 0,
    vz: 0,
    vy: 0,
    gr: !0,
    coy: 0,
    buf: 0,
    jt: -9,
    landT: -9,
    spr: !1,
    long: !1,
    sq: 0,
    ph: 0,
    wt: 0,
    dg: 0,
    mv: !1,
    hitJ: !1,
    jumped: !1,
    vault: null,
  },
  TJ = { x: 0, y: 0 },
  STEP = 0.35;
let inBoat = null,
  seaDist = 0,
  pbT = 3;
const BOATS = [],
  AM = [1 / 0, 0, 0, 0, 0, 0, 1 / 0],
  OWN0 = [!0, !1, !1, !1, !1, !1, !0],
  OWN = OWN0.slice(),
  RL = [-270, -210, -150, -90, -30, 30, 90, 150, 210, 270],
  boxes = [],
  cars = [],
  enemies = [],
  PK = [];
let airT = 0;
// límites del mundo: la ciudad central y, cruzando la bahía hacia x negativa, las colinas (world/bay.js)
const MAPB = { x0: -1252, x1: 356, z: 356, west: 392 };
const zLimit = (x) => (x < -440 ? MAPB.west : MAPB.z);
const outMap = (x, z) => x < 600 && (x < MAPB.x0 || x > MAPB.x1 || Math.abs(z) > zLimit(x));
// ---------- Mapa orgánico: costa, bahía, río con puentes y distritos ----------
const E = 360,
  BR = [-210, -90, 30, 90, 210, -250, 270],
  CS = 1.25,
  NC = 576,
  TN = 1152,
  riverZ = (t) => 6 * Math.sin(t / 30) - 30,
  WY = -1.4,
  ns = (t) => ((t.defines = { NOSNAP: "" }), t);
function inland(x, z) {
  const a = Math.atan2(z, x);
  return (
    Math.hypot(x / 300, z / 260) <
    1 +
      0.08 * Math.sin(3 * a + 1) +
      0.06 * Math.sin(5 * a + 2) +
      0.04 * Math.sin(2 * a)
  );
}
function bridge(x, z) {
  for (const b of BR)
    if (Math.abs(x - b) < 8 && Math.abs(z + 30) < 19) return true;
  return false;
}
// ---------- Litoral: arenal norte ensanchado, Isla Coco y zonas de playa ----------
// máscara de agua por celdas: la MISMA para el suelo 3D, las orillas, la física y el minimapa
const seaRaw = (t, o) =>
    !inland(t, o) ||
    Math.hypot(t - 200, o + 190) < 55 ||
    Math.hypot(t + 200, o - 170) < 42 ||
    Math.abs(o - riverZ(t)) < 12,
  northEdge = (t) =>
    262 +
    5 * Math.sin(t / 23) +
    2 * Math.sin(t / 9) -
    0.95 * Math.max(0, t - 88) -
    0.95 * Math.max(0, -120 - t),
  sandN = (t, o) => t > -146 && t < 114 && o > 214 && o < northEdge(t),
  ISL = { x: -62, z: northEdge(-62) + 23, r: 10 },
  isle = (t, o) =>
    Math.hypot(t - ISL.x, o - ISL.z) <
    ISL.r + 1.2 * Math.sin(5 * Math.atan2(o - ISL.z, t - ISL.x)),
  zoneN = (t, o) => o > 218.5 && t > -150 && t < 118,
  zoneE = (t, o) => t > 278.5 && o > -14 && o < 150,
  beachZone = (t, o) =>
    zoneN(t, o) || zoneE(t, o) || Math.hypot(t - ISL.x, o - ISL.z) < ISL.r + 4,
  promenade = (t, o) =>
    (zoneN(t, o) && o < 225.5) || (zoneE(t, o) && t < 285.5),
  wRaw = (t, o) => !sandN(t, o) && !isle(t, o) && seaRaw(t, o),
  WV = new Uint8Array(NC * NC),
  WG = new Uint8Array(NC * NC);
for (let t = 0; t < NC; t++)
  for (let o = 0; o < NC; o++) {
    const e = (o + 0.5) * CS - E,
      n = (t + 0.5) * CS - E,
      a = wRaw(e, n) ? 1 : 0;
    ((WV[t * NC + o] = a), (WG[t * NC + o] = a && !bridge(e, n) ? 1 : 0));
  }
function water(x, z) {
  if (x > 600) return false;
  const i = Math.floor((x + E) / CS),
    j = Math.floor((z + E) / CS);
  return i < 0 || j < 0 || i >= NC || j >= NC || WG[j * NC + i] === 1;
}
// tableros elevados (puentes): los llena world/relief.js al construir la ciudad
const SPANS = [],
  OLDSPAN = []; // mallas del puente plano original, que relief.js retira
// `at` = altura de quien pregunta; los tableros `high` solo cuentan para quien ya va arriba
function spanAt(x, z, at) {
  for (const s of SPANS)
    if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) {
      const y = s.h(z, x);
      if (y > 0 && !(s.high && !(at >= y - 1))) return y;
    }
  return 0;
}
// waterWV incluye el agua bajo los puentes (para nadar y navegar)
function waterWV(x, z) {
  if (x > 600) return false;
  const i = Math.floor((x + E) / CS),
    j = Math.floor((z + E) / CS);
  return i < 0 || j < 0 || i >= NC || j >= NC || WV[j * NC + i] === 1;
}
// pendiente de las playas: altura por esquina de celda, derivada de la misma máscara WV
const NC1 = 577,
  SLC = new Float32Array(332929).fill(NaN);
{
  const t = (t, o) =>
    (o > 210 && t > -158 && t < 126) ||
    (t > 270 && o > -22 && o < 158) ||
    Math.hypot(t - ISL.x, o - ISL.z) < ISL.r + 10;
  for (let o = 0; o < 577; o++) {
    const e = o * CS - E;
    for (let n = 0; n < 577; n++) {
      const a = n * CS - E;
      if (!t(a, e)) continue;
      let s = 1e9,
        r = !1;
      for (let t = Math.max(0, o - 5); t < Math.min(NC, o + 5); t++)
        for (let o = Math.max(0, n - 5); o < Math.min(NC, n + 5); o++) {
          if (WV[t * NC + o]) continue;
          const n = o * CS - E,
            i = t * CS - E,
            c = a - Math.max(n, Math.min(a, n + CS)),
            l = e - Math.max(i, Math.min(e, i + CS)),
            f = c * c + l * l;
          f < s && ((s = f), (r = beachZone(n + CS / 2, i + CS / 2)));
        }
      r && (SLC[577 * o + n] = -Math.min(2.2, 0.45 * Math.sqrt(s)));
    }
  }
}
function slopeAt(x, z) {
  const fx = (x + E) / CS,
    fz = (z + E) / CS,
    i = Math.floor(fx),
    j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= NC || j >= NC || !WV[j * NC + i]) return null;
  const a = SLC[j * NC1 + i],
    b = SLC[j * NC1 + i + 1],
    c = SLC[(j + 1) * NC1 + i],
    d = SLC[(j + 1) * NC1 + i + 1];
  if (a !== a || b !== b || c !== c || d !== d) return null;
  const u = fx - i,
    v = fz - j;
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
// distancia a tierra de cada celda de agua (corriente mar adentro)
const DL = new Float32Array(NC * NC);
for (let t = 0; t < NC * NC; t++) DL[t] = WV[t] ? 999 : 0;
for (const t of [1, -1])
  for (let o = 0; o < NC; o++)
    for (let e = 0; e < NC; e++) {
      const n = t > 0 ? o : 575 - o,
        a = t > 0 ? e : 575 - e,
        s = n * NC + a;
      if (DL[s])
        for (const [o, e, r] of [
          [-1, 0, 1],
          [0, -1, 1],
          [-1, -1, 1.414],
          [1, -1, 1.414],
        ]) {
          const i = a + o * t,
            c = n + e * t;
          i >= 0 &&
            c >= 0 &&
            i < NC &&
            c < NC &&
            DL[c * NC + i] + r < DL[s] &&
            (DL[s] = DL[c * NC + i] + r);
        }
    }
function offshore(x, z) {
  const i = Math.max(0, Math.min(NC - 1, Math.floor((x + E) / CS))),
    j = Math.max(0, Math.min(NC - 1, Math.floor((z + E) / CS)));
  return (
    DL[j * NC + i] * CS +
    Math.hypot(Math.max(0, Math.abs(x) - E), Math.max(0, Math.abs(z) - E))
  );
}
// ---------- Red vial v5: autopista costera de circunvalación, glorietas de retorno y grafo de carriles ----------
// calles que antes morían en el río
const LOFF = 3.5,
  RBZ = 13,
  RBI = 4.6,
  RBD = 8.8,
  DEADX = [-150, -30, 150],
  RBS = [];
for (const t of DEADX)
  for (const o of [1, -1]) {
    let e = o > 0 ? -1e9 : 1e9;
    for (let n = -13; n <= 13; n += 1) {
      const a = riverZ(t + n) + 12 * o;
      e = o > 0 ? Math.max(e, a) : Math.min(e, a);
    }
    RBS.push({ x: t, z: e + 14.7 * o, s: o });
  }
// trazado de la autopista: tramos rectos (L) y curvas (Q)
// campo de distancia a la autopista (rejilla de 1u) y máscara del interior del anillo
const deadGap = (t, o) => {
    if (!DEADX.includes(t)) return !1;
    let e = 1e9,
      n = -1e9;
    for (const o of RBS)
      o.x === t && ((e = Math.min(e, o.z)), (n = Math.max(n, o.z)));
    return o > e && o < n;
  },
  RING = (() => {
    const t = [
        ["L", 120, 210],
        ["Q", 158, 210, 186, 188],
        ["L", 240, 141],
        ["Q", 270, 115, 270, 82],
        ["L", 270, -52],
        ["Q", 270, -90, 232, -90],
        ["L", 128, -90],
        ["Q", 90, -90, 90, -128],
        ["L", 90, -174],
        ["Q", 90, -210, 54, -210],
        ["L", -150, -210],
        ["Q", -196, -210, -224, -178],
        ["Q", -250, -148, -250, -105],
        ["L", -250, 40],
        ["Q", -250, 74, -226, 95],
        ["Q", -208, 111, -180, 110],
        ["Q", -137, 110, -137, 150],
        ["L", -137, 168],
        ["Q", -137, 210, -90, 210],
      ],
      o = [[-90, 210]];
    let e = -90,
      n = 210;
    for (const a of t) {
      const t = "L" == a[0],
        s = t ? a[1] : a[3],
        r = t ? a[2] : a[4],
        i = t ? (e + s) / 2 : a[1],
        c = t ? (n + r) / 2 : a[2],
        l = Math.max(
          2,
          Math.ceil((Math.hypot(i - e, c - n) + Math.hypot(s - i, r - c)) / 2),
        );
      for (let t = 1; t <= l; t++) {
        const a = t / l,
          f = 1 - a;
        o.push([
          f * f * e + 2 * f * a * i + a * a * s,
          f * f * n + 2 * f * a * c + a * a * r,
        ]);
      }
      ((e = s), (n = r));
    }
    o.pop();
    const a = [0];
    for (let t = 1; t <= o.length; t++) {
      const e = o[t - 1],
        n = o[t % o.length];
      a.push(a[t - 1] + Math.hypot(n[0] - e[0], n[1] - e[1]));
    }
    return { p: o, s: a, len: a[o.length] };
  })(),
  RFN = 721,
  RF = new Float32Array(519841).fill(40),
  RIN = new Uint8Array(519841);
for (let t = 0; t < RING.p.length; t++) {
  const [o, e] = RING.p[t],
    [n, a] = RING.p[(t + 1) % RING.p.length],
    s = n - o,
    r = a - e,
    i = s * s + r * r || 1;
  for (
    let t = Math.max(0, Math.floor(Math.min(e, a) - 20 + 360));
    t <= Math.min(720, Math.ceil(Math.max(e, a) + 20 + 360));
    t++
  )
    for (
      let a = Math.max(0, Math.floor(Math.min(o, n) - 20 + 360));
      a <= Math.min(720, Math.ceil(Math.max(o, n) + 20 + 360));
      a++
    ) {
      const n = a - 360,
        c = t - 360,
        l = Math.max(0, Math.min(1, ((n - o) * s + (c - e) * r) / i)),
        f = Math.hypot(n - o - s * l, c - e - r * l),
        p = 721 * t + a;
      f < RF[p] && (RF[p] = f);
    }
}
for (let t = 0; t < 721; t++) {
  const o = t - 360 + 0.001,
    e = [];
  for (let t = 0; t < RING.p.length; t++) {
    const [n, a] = RING.p[t],
      [s, r] = RING.p[(t + 1) % RING.p.length];
    a > o != r > o && e.push(n + ((s - n) * (o - a)) / (r - a));
  }
  e.sort((t, o) => t - o);
  for (let o = 0; o + 1 < e.length; o += 2)
    for (
      let n = Math.max(0, Math.ceil(e[o] + 360));
      n <= Math.min(720, Math.floor(e[o + 1] + 360));
      n++
    )
      RIN[721 * t + n] = 1;
}
function ringDist(x, z) {
  const fx = x + 360,
    fz = z + 360;
  if (fx < 0 || fz < 0 || fx >= 720 || fz >= 720) return 40;
  const i = fx | 0,
    j = fz | 0,
    u = fx - i,
    v = fz - j,
    n = j * RFN + i;
  return (
    (RF[n] * (1 - u) + RF[n + 1] * u) * (1 - v) +
    (RF[n + RFN] * (1 - u) + RF[n + RFN + 1] * u) * v
  );
}
const inRing = (t, o) => {
  const e = Math.round(t + 360),
    n = Math.round(o + 360);
  return e >= 0 && n >= 0 && e < 721 && n < 721 && 1 === RIN[721 * n + e];
};
function rbAt(x, z, m = 0) {
  for (const q of RBS)
    if (Math.abs(x - q.x) < RBZ + m && Math.hypot(x - q.x, z - q.z) < RBZ + m)
      return q;
  return null;
}
// v8: paseos peatonales. Rompen la cuadrícula: cada uno es un lugar propio; los coches los rodean, a pie y en moto se cruzan
const PROM = [
  {
    id: "luces",
    n: "✨ Paseo de las Luces",
    v: !0,
    r: -30,
    a: 98,
    b: 142,
    c: 4587504,
    c2: 16732120,
  },
  {
    id: "conte",
    n: "📦 Patio de Contenedores",
    v: !0,
    r: -90,
    a: -142,
    b: -98,
    c: 16757504,
    c2: 13840175,
  },
  {
    id: "mercado",
    n: "🏮 Mercado Linterna",
    v: !1,
    r: 90,
    a: 38,
    b: 82,
    c: 16738890,
    c2: 16765757,
  },
  {
    id: "holo",
    n: "🕹 Plaza Holográfica",
    v: !1,
    r: 30,
    a: 98,
    b: 142,
    c: 10456319,
    c2: 4587504,
  },
];
for (const t of PROM)
  ((t.x0 = t.v ? t.r - 8 : t.a),
    (t.x1 = t.v ? t.r + 8 : t.b),
    (t.z0 = t.v ? t.a : t.r - 8),
    (t.z1 = t.v ? t.b : t.r + 8),
    (t.cx = (t.x0 + t.x1) / 2),
    (t.cz = (t.z0 + t.z1) / 2));
const inProm = (t, o, e = 0) => {
    for (const n of PROM)
      if (t > n.x0 - e && t < n.x1 + e && o > n.z0 - e && o < n.z1 + e)
        return n;
    return null;
  },
  STUNT = { x: 180, z: 120, n: "🤸 Parque Extremo" },
  inStunt = (t, o) => Math.abs(t - STUNT.x) < 22 && Math.abs(o - STUNT.z) < 22;
function roadRaw(x, z) {
  if (zoneN(x, z) || zoneE(x, z) || inProm(x, z)) return false;
  if (ringDist(x, z) < 8) return true;
  const rb = rbAt(x, z);
  if (rb) return Math.hypot(x - rb.x, z - rb.z) > RBI;
  if (!inRing(x, z)) return false;
  for (const r of RL)
    if (
      (Math.abs(x - r) < 8 && !deadGap(r, z)) ||
      (r != -30 && Math.abs(z - r) < 8)
    )
      return true;
  return false;
}
function isRoad(x, z) {
  return roadRaw(x, z) && !water(x, z);
}
// distancia libre alrededor de un rectángulo: ¿toca la autopista o una glorieta?
function onHighway(x, z, w, d, pad = 0) {
  const hw = w / 2,
    hd = d / 2;
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 4; j++) {
      const qx = x - hw + (w * i) / 4,
        qz = z - hd + (d * j) / 4;
      if (ringDist(qx, qz) < 8 + pad) return true;
    }
  for (const q of RBS) {
    const dx = q.x - Math.max(x - hw, Math.min(q.x, x + hw)),
      dz = q.z - Math.max(z - hd, Math.min(q.z, z + hd));
    if (dx * dx + dz * dz < (RBZ + pad) ** 2) return true;
  }
  return false;
}
// ---- grafo: nodos (cruces, enlaces con la autopista y glorietas) y aristas con su eje central
const NODES = [],
  EDGES = [],
  mkNode = (t, o, e) => {
    const n = { x: t, z: o, type: e, out: [], light: !1 };
    return (NODES.push(n), n);
  };
function mkEdge(a, b, pts, ring) {
  if (a === b) return;
  const s = [0];
  for (let i = 1; i < pts.length; i++)
    s.push(
      s[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  if (s[s.length - 1] < 2) return;
  const e = { a, b, pts, s, len: s[s.length - 1], ring: !!ring };
  EDGES.push(e);
  a.out.push({ e, dir: 1 });
  b.out.push({ e, dir: -1 });
  return e;
}
function ptOn(pts, s, d) {
  let i = 1;
  while (i < pts.length - 1 && s[i] < d) i++;
  const a = pts[i - 1],
    b = pts[i],
    l = s[i] - s[i - 1] || 1,
    u = Math.max(0, Math.min(1, (d - s[i - 1]) / l));
  return {
    x: a[0] + (b[0] - a[0]) * u,
    z: a[1] + (b[1] - a[1]) * u,
    tx: (b[0] - a[0]) / l,
    tz: (b[1] - a[1]) / l,
  };
}
const edgeAt = (t, o) => ptOn(t.pts, t.s, o),
  ringPt = (t) =>
    ptOn(
      RING.p.concat([RING.p[0]]),
      RING.s,
      ((t % RING.len) + RING.len) % RING.len,
    );
function ringS(x, z) {
  let bd = 1e9,
    bs = 0;
  for (let i = 0; i < RING.p.length; i++) {
    const [ax, az] = RING.p[i],
      [bx, bz] = RING.p[(i + 1) % RING.p.length],
      dx = bx - ax,
      dz = bz - az,
      l2 = dx * dx + dz * dz || 1,
      u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)),
      d = Math.hypot(x - ax - dx * u, z - az - dz * u);
    if (d < bd) {
      bd = d;
      bs = RING.s[i] + u * Math.sqrt(l2);
    }
  }
  return { s: bs, d: bd };
}
{
  const t = [],
    o = (o) => {
      for (const e of t) {
        let t = Math.abs(e.s - o);
        if (((t = Math.min(t, RING.len - t)), t < 11)) return e.n;
      }
      const e = ringPt(o),
        n = mkNode(e.x, e.z, "ring");
      return (t.push({ s: o, n: n }), n);
    },
    e = RBS.map((t) => mkNode(t.x, t.z, "rb")),
    n = [];
  for (const t of [!1, !0])
    for (const o of RL) {
      if (t && -30 == o) continue;
      const e = (e) => {
        const n = t ? e : o,
          a = t ? o : e;
        return (
          inRing(n, a) &&
          ringDist(n, a) > 1.3 &&
          (t || !deadGap(o, e)) &&
          roadRaw(n, a) &&
          !water(n, a)
        );
      };
      let a = null;
      for (let s = -330; s <= 331; s += 0.5) {
        const r = s <= 330 && e(s);
        (r && null === a && (a = s),
          r ||
            null === a ||
            (s - 0.5 - a > 9 &&
              n.push({ hz: t, r: o, a: a, b: s - 0.5, cuts: [] }),
            (a = null)));
      }
    }
  const a = (t, n, a) => {
    const s = n + 2.5 * a,
      r = t.hz ? s : t.r,
      i = t.hz ? t.r : s;
    if (!t.hz && DEADX.includes(t.r)) {
      let o = null;
      if (
        (RBS.forEach((a, s) => {
          a.x === t.r && Math.abs(a.z - n) < 8 && (o = e[s]);
        }),
        o)
      )
        return o;
    }
    const c = t.hz ? n : t.r,
      l = t.hz ? t.r : n,
      f = ringS(c + 0.4 * (r - c), l + 0.4 * (i - l));
    return f.d < 4 ? o(f.s) : null;
  };
  for (const t of n) ((t.na = a(t, t.a, -1)), (t.nb = a(t, t.b, 1)));
  for (const t of n)
    if (!t.hz)
      for (const o of n) {
        if (!o.hz) continue;
        if (
          o.r < t.a - 1.4 ||
          o.r > t.b + 1.4 ||
          t.r < o.a - 1.4 ||
          t.r > o.b + 1.4
        )
          continue;
        const e = (t, o) =>
          Math.abs(o - t.a) < 10 && t.na
            ? t.na
            : Math.abs(o - t.b) < 10 && t.nb
              ? t.nb
              : null;
        let n = e(t, o.r) || e(o, t.r);
        (n || (n = mkNode(t.r, o.r, "x")),
          Math.abs(o.r - t.a) < 10
            ? t.na && t.na !== n
              ? t.cuts.push([o.r, n])
              : (t.na = n)
            : Math.abs(o.r - t.b) < 10
              ? t.nb && t.nb !== n
                ? t.cuts.push([o.r, n])
                : (t.nb = n)
              : t.cuts.push([o.r, n]),
          Math.abs(t.r - o.a) < 10
            ? o.na && o.na !== n
              ? o.cuts.push([t.r, n])
              : (o.na = n)
            : Math.abs(t.r - o.b) < 10
              ? o.nb && o.nb !== n
                ? o.cuts.push([t.r, n])
                : (o.nb = n)
              : o.cuts.push([t.r, n]));
      }
  for (const t of n) {
    const o = (o) => (t.hz ? [o, t.r] : [t.r, o]),
      e = [
        [t.a, t.na],
        ...t.cuts.sort((t, o) => t[0] - o[0]),
        [t.b, t.nb],
      ].filter((t) => t[1]);
    for (let n = 0; n + 1 < e.length; n++) {
      const [a, s] = e[n],
        [r, i] = e[n + 1];
      if (s === i) continue;
      const c = [[s.x, s.z]];
      for (const e of [a, r]) {
        const n = o(e),
          r = e === a ? s : i;
        Math.hypot(n[0] - r.x, n[1] - r.z) > 4 &&
          e >= t.a &&
          e <= t.b &&
          Math.hypot(n[0] - s.x, n[1] - s.z) > 3 &&
          Math.hypot(n[0] - i.x, n[1] - i.z) > 3 &&
          c.push(n);
      }
      (c.push([i.x, i.z]), mkEdge(s, i, c, !1));
    }
  }
  t.sort((t, o) => t.s - o.s);
  for (let o = 0; o < t.length; o++) {
    const e = t[o],
      n = t[(o + 1) % t.length],
      a = o + 1 < t.length ? n.s : n.s + RING.len,
      s = [[e.n.x, e.n.z]];
    for (let t = e.s + 3; t < a - 2; t += 3) {
      const o = ringPt(t);
      s.push([o.x, o.z]);
    }
    (s.push([n.n.x, n.n.z]), mkEdge(e.n, n.n, s, !0));
  }
}
for (const t of NODES) t.light = "x" == t.type && t.out.length >= 3;
const ROADP = [];
for (const t of EDGES)
  for (
    let o = Math.min(7, t.len / 2);
    o <= t.len - Math.min(7, t.len / 2) + 0.01;
    o += 6
  ) {
    const e = edgeAt(t, o);
    isRoad(e.x, e.z) &&
      ROADP.push({ x: e.x, z: e.z, h: Math.atan2(e.tx, e.tz), e: t, d: o });
  }
function mkTx(draw) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 32;
  draw(cv.getContext("2d"));
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const TXS = {
  win: mkTx((t) => {
    ((t.fillStyle = "#fff"),
      t.fillRect(0, 0, 32, 32),
      (t.fillStyle = "#26324d"),
      [
        [5, 5],
        [19, 5],
        [5, 19],
        [19, 19],
      ].forEach((o) => t.fillRect(o[0], o[1], 8, 8)));
  }),
  glass: mkTx((t) => {
    ((t.fillStyle = "#cfeaff"),
      t.fillRect(0, 0, 32, 32),
      (t.fillStyle = "#3f7fb5"));
    for (let o = 0; o < 32; o += 8) t.fillRect(0, o + 1, 32, 6);
    t.fillStyle = "#fff";
    for (let o = 0; o < 32; o += 8) t.fillRect(o, 0, 1, 32);
  }),
  ind: mkTx((t) => {
    ((t.fillStyle = "#d8d8d8"),
      t.fillRect(0, 0, 32, 32),
      (t.fillStyle = "#8f949a"));
    for (let o = 0; o < 32; o += 4) t.fillRect(o, 0, 2, 32);
    ((t.fillStyle = "#555"), t.fillRect(0, 28, 32, 2));
  }),
  brick: mkTx((t) => {
    ((t.fillStyle = "#d49a78"),
      t.fillRect(0, 0, 32, 32),
      (t.fillStyle = "#7a4a35"));
    for (let o = 0; o < 32; o += 8) {
      t.fillRect(0, o, 32, 1);
      for (let e = ((o / 8) % 2) * 8; e < 32; e += 16) t.fillRect(e, o, 1, 8);
    }
    ((t.fillStyle = "#223"),
      t.fillRect(7, 10, 7, 10),
      t.fillRect(20, 10, 7, 10));
  }),
  sea: mkTx((t) => {
    ((t.fillStyle = "#2a66aa"),
      t.fillRect(0, 0, 32, 32),
      (t.fillStyle = "#2f72b8"));
    for (let o = 0; o < 32; o += 8) t.fillRect(0, o, 32, 4);
    t.fillStyle = "#3d84cc";
    for (let o = 0; o < 8; o++) t.fillRect((11 * o) % 28, (5 * o) % 32, 4, 1);
  }),
  foam: mkTx((t) => {
    (t.clearRect(0, 0, 32, 32), (t.fillStyle = "rgba(225,242,255,.6)"));
    for (let o = 0; o < 9; o++)
      t.fillRect((13 * o + 3) % 29, (7 * o + 2) % 31, 3, 1);
  }),
  deck: mkTx((t) => {
    ((t.fillStyle = "#3c3c44"),
      t.fillRect(0, 0, 32, 32),
      (t.fillStyle = "#e8d25a"),
      t.fillRect(15, 0, 2, 16),
      (t.fillStyle = "#8b8b93"),
      t.fillRect(0, 0, 1, 32),
      t.fillRect(31, 0, 1, 32));
  }),
};
// mapas emisivos: ventanas que se encienden de noche (3 variantes por tipo de fachada)
function litTx(cells, w, h, cols, p) {
  return mkTx((g) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, 32, 32);
    for (const c of cells)
      if (Math.random() < p) {
        g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        g.fillRect(c[0], c[1], w, h);
      }
  });
}
const EMS = {};
{
  const t = [];
  for (let o = 1; o < 32; o += 8)
    for (let e = 1; e < 32; e += 8) t.push([e, o]);
  for (const [o, e, n, a, s, r] of [
    [
      "win",
      [
        [5, 5],
        [19, 5],
        [5, 19],
        [19, 19],
      ],
      8,
      8,
      ["#ffd36a", "#fff1b0", "#7fdcff"],
      0.55,
    ],
    ["glass", t, 7, 6, ["#4fd8ff", "#bfeaff", "#ffe38a", "#a070ff"], 0.34],
    [
      "brick",
      [
        [7, 10],
        [20, 10],
      ],
      7,
      10,
      ["#ffb84d", "#ffe08a"],
      0.6,
    ],
    [
      "ind",
      [
        [3, 8],
        [19, 8],
      ],
      10,
      3,
      ["#ff9a3d", "#9dffb0"],
      0.5,
    ],
  ])
    EMS[o] = [0, 1, 2].map(() => litTx(e, n, a, s, r));
}
// textura del suelo en 2048: la base sale de la máscara y las marcas se pintan solo sobre tierra (source-atop)
const zoneOf = (t, o) =>
    (!t && !o) || (3 == Math.abs(t) && 2 == o)
      ? "park"
      : o <= -2
        ? "port"
        : o >= 1 && o <= 3 && Math.abs(t) <= 2
          ? "fin"
          : Math.abs(t) >= 3
            ? "sub"
            : "res",
  ZC = {
    park: [64, 140, 72],
    fin: [150, 156, 172],
    port: [128, 128, 136],
    sub: [104, 150, 88],
    res: [176, 170, 152],
  },
  tcv = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = TN;
    const o = t.getContext("2d"),
      e = o.createImageData(TN, TN),
      n = e.data,
      a = (t, o) =>
        t < 0 || o < 0 || t >= NC || o >= NC || 1 === WV[o * NC + t];
    for (let t = 0; t < TN; t++)
      for (let o = 0; o < TN; o++) {
        const e = 4 * (t * TN + o),
          s = o >> 1,
          r = t >> 1;
        if (WV[r * NC + s]) {
          n[e + 3] = 0;
          continue;
        }
        const i = ((o + 0.5) / TN) * 2 * E - E,
          c = ((t + 0.5) / TN) * 2 * E - E;
        let l;
        if (roadRaw(i, c)) l = [62, 63, 71];
        else if (inProm(i, c))
          l = ((i + c + 900) / 3) & 1 ? [176, 142, 176] : [158, 126, 162];
        else if (inStunt(i, c)) l = [118, 112, 132];
        else if (beachZone(i, c))
          promenade(i, c)
            ? (l =
                ((((zoneN(i, c) ? i : c) + 500) / 1.4) | 0) % 2
                  ? [170, 128, 86]
                  : [150, 112, 76])
            : ((l =
                a(s - 3, r) || a(s + 3, r) || a(s, r - 3) || a(s, r + 3)
                  ? [196, 174, 118]
                  : [228, 208, 148]),
              (13 * o + 29 * t) % 23 == 0 && (l = [205, 183, 126]),
              (31 * o + 17 * t) % 97 == 0 && (l = [246, 232, 186]));
        else if (
          !inRing(i, c) &&
          Math.abs(c - riverZ(i)) > 19 &&
          (a(s - 5, r) ||
            a(s + 5, r) ||
            a(s, r - 5) ||
            a(s, r + 5) ||
            a(s - 4, r - 4) ||
            a(s + 4, r + 4) ||
            a(s - 4, r + 4) ||
            a(s + 4, r - 4))
        )
          l =
            ((((i + c + 900) / 2) | 0) % 2) ^ ((((i - c + 900) / 2) | 0) % 2)
              ? [188, 150, 132]
              : [168, 134, 122];
        else if (a(s - 3, r) || a(s + 3, r) || a(s, r - 3) || a(s, r + 3))
          l = [218, 200, 140];
        else {
          const t = Math.round(i / 60),
            o = Math.round(c / 60),
            e = 60 * t,
            n = 60 * o;
          l =
            Math.abs(t) <= 4 &&
            Math.abs(o) <= 4 &&
            Math.abs(i - e) < 22 &&
            Math.abs(c - n) < 22
              ? ZC[zoneOf(t, o)]
              : [84, 134, 80];
        }
        const f = ((73 * o + 151 * t) % 7) - 3;
        ((n[e] = l[0] + f),
          (n[e + 1] = l[1] + f),
          (n[e + 2] = l[2] + f),
          (n[e + 3] = 255));
      }
    return (o.putImageData(e, 0, 0), t);
  })(),
  GTN = 2048,
  gcv = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = GTN;
    const o = t.getContext("2d");
    o.imageSmoothingEnabled = !1;
    for (const [t, e] of [
      [-3, 0],
      [3, 0],
      [0, -3],
      [0, 3],
      [-3, -3],
      [3, 3],
      [-3, 3],
      [3, -3],
      [0, 0],
    ])
      o.drawImage(tcv, t, e, GTN, GTN);
    (o.drawImage(tcv, 0, 0, GTN, GTN),
      (o.globalCompositeOperation = "source-atop"));
    const e = GTN / 720,
      n = (t, n, a, s, r) => {
        ((o.fillStyle = r),
          o.fillRect((t + E) * e, (n + E) * e, (a - t) * e, (s - n) * e));
      };
    for (let t = -4; t <= 4; t++)
      for (let o = -4; o <= 4; o++) {
        const e = 60 * t,
          a = 60 * o,
          s = zoneOf(t, o);
        if (!beachZone(e, a))
          if ("park" == s) {
            (n(e - 22, a - 1.4, e + 22, a + 1.4, "#c9b992"),
              n(e - 1.4, a - 22, e + 1.4, a + 22, "#c9b992"));
            for (let t = 0; t < 70; t++)
              n(
                e - 21 + ((37 * t) % 42),
                a - 21 + ((53 * t) % 42),
                e - 20.2 + ((37 * t) % 42),
                a - 20.2 + ((53 * t) % 42),
                t % 3 ? "#5aa45e" : "#e6d25c",
              );
          } else if ("fin" == s) {
            for (let t = -22; t <= 22; t += 3.2)
              (n(e + t, a - 22, e + t + 0.28, a + 22, "rgba(60,66,90,.28)"),
                n(e - 22, a + t, e + 22, a + t + 0.28, "rgba(60,66,90,.28)"));
            n(e - 1.6, a - 22, e + 1.6, a + 22, "rgba(255,255,255,.14)");
          } else if ("port" == s) {
            for (let t = -20; t <= 20; t += 8)
              n(e + t, a - 21, e + t + 0.35, a + 21, "rgba(232,196,60,.55)");
            for (let t = 0; t < 26; t++)
              n(
                e - 20 + ((29 * t) % 40),
                a - 20 + ((17 * t) % 40),
                e - 18 + ((29 * t) % 40),
                a - 19 + ((17 * t) % 40),
                "rgba(30,30,34,.25)",
              );
          } else if ("res" == s)
            (n(e - 1.5, a - 22, e + 1.5, a + 22, "#9d978a"),
              n(e - 22, a - 1.5, e + 22, a + 1.5, "#9d978a"));
          else
            for (let t = 0; t < 44; t++)
              n(
                e - 21 + ((41 * t) % 42),
                a - 21 + ((23 * t) % 42),
                e - 20 + ((41 * t) % 42),
                a - 20 + ((23 * t) % 42),
                t % 4 ? "#5c8a4a" : "#7ba85e",
              );
      }
    for (const t of PROM) {
      const o = (t) => "#" + t.toString(16).padStart(6, "0");
      n(
        t.x0 - 1.5,
        t.z0 - (t.v ? 0 : 1.5),
        t.x1 + 1.5,
        t.z1 + (t.v ? 0 : 1.5),
        "#6f6678",
      );
      for (let o = 0; o < t.b - t.a; o += 2.5)
        for (let e = -7.5; e < 7.5; e += 2.5) {
          const a =
            (((o / 2.5) | 0) + (((e + 7.5) / 2.5) | 0)) & 1
              ? "#857a8f"
              : "#776d82";
          t.v
            ? n(t.r + e, t.a + o, t.r + e + 2.35, t.a + o + 2.35, a)
            : n(t.a + o, t.r + e, t.a + o + 2.35, t.r + e + 2.35, a);
        }
      for (const e of [-4.6, 4.4])
        t.v
          ? n(t.r + e, t.a, t.r + e + 0.22, t.b, o(t.c))
          : n(t.a, t.r + e, t.b, t.r + e + 0.22, o(t.c));
    }
    {
      const t = STUNT.x,
        o = STUNT.z;
      n(t - 22, o - 22, t + 22, o + 22, "#55505f");
      for (const e of [-12, 0, 13])
        for (let a = -21; a < 21; a += 5)
          (n(t + a, o + e - 4.2, t + a + 2.6, o + e - 3.9, "#ffd33d"),
            n(t + a, o + e + 3.9, t + a + 2.6, o + e + 4.2, "#ffd33d"));
      for (let e = -22; e < 22; e += 2)
        (n(t + e, o - 22, t + e + 1, o - 21, "#ff4fd8"),
          n(t + e + 1, o + 21, t + e + 2, o + 22, "#45fff0"));
    }
    const a = (t, o) => [(t + E) * e, (o + E) * e],
      s = (t) => {
        (o.beginPath(),
          t.forEach((t, e) => {
            const [n, s] = a(t[0], t[1]);
            e ? o.lineTo(n, s) : o.moveTo(n, s);
          }),
          o.stroke());
      },
      r = (t, n, s, r) => {
        const [i, c] = a(t, n);
        ((o.fillStyle = r),
          o.beginPath(),
          o.arc(i, c, s * e, 0, 6.2832),
          o.fill());
      },
      i = (t, n, s, r, i, c) => {
        const [l, f] = a(t, n);
        ((o.strokeStyle = r),
          (o.lineWidth = i * e),
          o.setLineDash(c ? [c[0] * e, c[1] * e] : []),
          o.beginPath(),
          o.arc(l, f, s * e, 0, 6.2832),
          o.stroke(),
          o.setLineDash([]));
      };
    o.lineJoin = "round";
    for (const [t, n, a] of [
      [16, "#a9a6a0", 13],
      [13.4, "#d9d5cb", 11.7],
      [12.7, "#3e3f47", 11.35],
    ]) {
      ((o.lineCap = "round"), (o.strokeStyle = n), (o.lineWidth = t * e));
      for (const t of EDGES) s(t.pts);
      for (const t of RBS) r(t.x, t.z, a, n);
    }
    const c = (t) => ("rb" == t.type ? 14.6 : t.out.length >= 3 ? 8.8 : 0),
      l = (t, n, a, r, i, l = 0) => {
        const f = c(t.a) + (c(t.a) ? l : 0),
          p = t.len - c(t.b) - (c(t.b) ? l : 0);
        if (p - f < 1) return;
        const h = [];
        for (let o = f; ; o += 2) {
          const e = Math.min(o, p),
            a = edgeAt(t, e);
          if ((h.push([a.x - a.tz * n, a.z + a.tx * n]), e >= p)) break;
        }
        ((o.lineCap = "butt"),
          (o.strokeStyle = a),
          (o.lineWidth = r * e),
          o.setLineDash(i ? [i[0] * e, i[1] * e] : []),
          s(h),
          o.setLineDash([]));
      };
    for (const t of EDGES) {
      for (const o of [-5.7, 5.7]) l(t, o, "rgba(235,238,245,.85)", 0.3);
      if (t.ring) {
        (l(t, -0.24, "#f2c93a", 0.24), l(t, 0.24, "#f2c93a", 0.24));
        for (const o of [-6.9, 6.9])
          l(t, o, "rgba(255,170,60,.75)", 0.5, [0.7, 3.3]);
      } else
        (l(t, -0.23, "#e8c63c", 0.22, [4, 2]), l(t, 0.23, "#e8c63c", 0.22));
    }
    for (const t of RBS) {
      (r(t.x, t.z, 4.6 + 1.1, "#d9d5cb"),
        r(t.x, t.z, 4.6 + 0.1, "#4f9a52"),
        i(t.x, t.z, 4.6 + 1.6, "#e8c63c", 0.26),
        i(t.x, t.z, 10.4, "rgba(235,238,245,.85)", 0.28, [2.2, 1.4]));
      for (let e = 0; e < 4; e++) {
        const n = 1.5708 * e + 0.78,
          s = t.x + 8.8 * Math.cos(n),
          r = t.z + 8.8 * Math.sin(n),
          i = Math.sin(n),
          c = -Math.cos(n),
          l = a(s + 1.5 * i, r + 1.5 * c),
          f = a(s - 0.8 * c - 0.4 * i, r + 0.8 * i - 0.4 * c),
          p = a(s + 0.8 * c - 0.4 * i, r - 0.8 * i - 0.4 * c);
        ((o.fillStyle = "rgba(235,238,245,.8)"),
          o.beginPath(),
          o.moveTo(...l),
          o.lineTo(...f),
          o.lineTo(...p),
          o.fill());
      }
    }
    for (const t of EDGES)
      if (!t.ring)
        for (const [n, a] of [
          [t.a, 0],
          [t.b, 1],
        ]) {
          if (n.out.length < 3 || t.len < 19) continue;
          const r = edgeAt(t, a ? t.len - 9.7 : 9.7),
            i = -r.tz,
            c = r.tx;
          if (((o.lineCap = "butt"), n.light))
            ((o.strokeStyle = "#e4e6ec"),
              (o.lineWidth = 2.6 * e),
              o.setLineDash([0.85 * e, 0.77 * e]),
              s([
                [r.x - 5.2 * i, r.z - 5.2 * c],
                [r.x + 5.2 * i, r.z + 5.2 * c],
              ]),
              o.setLineDash([]));
          else if ("ring" == n.type) {
            const n = edgeAt(t, a ? t.len - 9 : 9);
            ((o.strokeStyle = "#f2f4f8"),
              (o.lineWidth = 0.7 * e),
              o.setLineDash([1.1 * e, 0.6 * e]),
              s([
                [n.x - 5.6 * i, n.z - 5.6 * c],
                [n.x + 5.6 * i, n.z + 5.6 * c],
              ]),
              o.setLineDash([]));
          }
        }
    for (let t = 1; t < 575; t++)
      for (let o = 1; o < 575; o++) {
        if (WV[t * NC + o]) continue;
        const e = (o + 0.5) * CS - E,
          a = (t + 0.5) * CS - E;
        beachZone(e, a) ||
          ((WV[t * NC + o - 1] ||
            WV[t * NC + o + 1] ||
            WV[(t - 1) * NC + o] ||
            WV[(t + 1) * NC + o]) &&
            n(
              e - CS / 2,
              a - CS / 2,
              e + CS / 2,
              a + CS / 2,
              (o + t) % 2 ? "#8d8a83" : "#a29e95",
            ));
      }
    return t;
  })(),
  gt = new THREE.CanvasTexture(gcv);
((gt.magFilter = gt.minFilter = THREE.NearestFilter),
  (gt.generateMipmaps = !1));
// detalle fino y suelo mojado: se mezclan en el shader del suelo (la textura base no cambia)
const GU = {
  uDet: { value: 0 },
  uWet: { value: 0 },
  uSky: { value: new THREE.Color(10465480) },
  uNight: { value: 0 },
  uTime: { value: 0 },
  tDet: { value: null },
};
{
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const o = t.getContext("2d"),
    e = o.createImageData(128, 128),
    n = (t, o, e) => {
      const n = 128 / e,
        a = (t, o) => {
          const a =
            43758.5453 *
            Math.sin(
              (((t % n) + n) % n) * 127.1 + (((o % n) + n) % n) * 311.7 + e,
            );
          return a - Math.floor(a);
        },
        s = Math.floor(t / e),
        r = Math.floor(o / e),
        i = t / e - s,
        c = o / e - r,
        l = i * i * (3 - 2 * i),
        f = c * c * (3 - 2 * c);
      return (
        (a(s, r) * (1 - l) + a(s + 1, r) * l) * (1 - f) +
        (a(s, r + 1) * (1 - l) + a(s + 1, r + 1) * l) * f
      );
    };
  for (let t = 0; t < 128; t++)
    for (let o = 0; o < 128; o++) {
      const a = 4 * (128 * t + o);
      ((e.data[a] =
        255 * (0.45 * n(o, t, 2) + 0.35 * n(o, t, 8) + 0.2 * n(o, t, 32))),
        (e.data[a + 1] = 255 * (0.65 * n(o, t, 32) + 0.35 * n(o, t, 16))),
        (e.data[a + 2] = 255 * n(o, t, 4)),
        (e.data[a + 3] = 255));
    }
  o.putImageData(e, 0, 0);
  const a = new THREE.CanvasTexture(t);
  ((a.wrapS = a.wrapT = THREE.RepeatWrapping), (GU.tDet.value = a));
}
const groundM = ns(
  new THREE.MeshLambertMaterial({ map: gt, side: THREE.DoubleSide }),
);
((groundM.onBeforeCompile = (t) => {
  (Object.assign(t.uniforms, GU, { uSnap: SNAP }),
    (t.vertexShader = t.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;",
      )),
    (t.fragmentShader = t.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vWP;uniform float uDet,uWet,uNight,uTime;uniform vec3 uSky;uniform sampler2D tDet;",
      )
      .replace(
        "#include <map_fragment>",
        "#include <map_fragment>\nif(uDet>0.){float a=texture2D(tDet,vWP.xz/7.).r,b=texture2D(tDet,vWP.xz/61.).g;diffuseColor.rgb*=1.+uDet*((a-.5)*.34+(b-.5)*.2);}",
      )
      .replace(
        "#include <fog_fragment>",
        "if(uWet>0.){float pn=texture2D(tDet,vWP.xz/23.).g;float pud=smoothstep(.56,.66,pn)*uWet;\n  vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(V.y,0.,1.),3.);\n  gl_FragColor.rgb*=1.-.3*uWet-.12*pud;\n  float rp=texture2D(tDet,vWP.xz/3.1+vec2(uTime*.21,uTime*.17)).b*texture2D(tDet,vWP.xz/2.3-vec2(uTime*.19,-uTime*.23)).b;\n  gl_FragColor.rgb=mix(gl_FragColor.rgb,uSky*(1.+uNight*.9)+vec3(.04),clamp(pud*(.22+fr*.6)+uWet*fr*.16,0.,.75));\n  gl_FragColor.rgb+=vec3(smoothstep(.42,.62,rp))*.1*pud;}\n#include <fog_fragment>",
      )));
}),
  (groundM.customProgramCacheKey = () => "ground"),
  (function () {
    const t = [],
      o = [],
      e = [],
      n = [],
      a = 0.02;
    let s = 0;
    for (let r = 0; r < NC; r++) {
      let i = 0;
      for (; i < NC;) {
        if (WV[r * NC + i]) {
          i++;
          continue;
        }
        const c = i;
        for (; i < NC && !WV[r * NC + i];) i++;
        const l = c * CS - E - a,
          f = i * CS - E + a,
          p = r * CS - E - a,
          h = (r + 1) * CS - E + a;
        t.push(l, 0, p, f, 0, p, f, 0, h, l, 0, h);
        const d = (l + E + a + 0.06) / 720,
          u = (f + E - a - 0.06) / 720,
          m = 1 - (p + E + a + 0.06) / 720,
          x = 1 - (h + E - a - 0.06) / 720;
        o.push(d, m, u, m, u, x, d, x);
        for (let t = 0; t < 4; t++) e.push(0, 1, 0);
        (n.push(s, s + 2, s + 1, s, s + 3, s + 2), (s += 4));
      }
    }
    const r = new THREE.BufferGeometry();
    (r.setAttribute("position", new THREE.Float32BufferAttribute(t, 3)),
      r.setAttribute("uv", new THREE.Float32BufferAttribute(o, 2)),
      r.setAttribute("normal", new THREE.Float32BufferAttribute(e, 3)),
      r.setIndex(n),
      scene.add(new THREE.Mesh(r, groundM)));
    const i = [],
      c = [],
      l = [];
    let f = 0;
    const p = (t, o, e, n, a, s) => {
      i.push(t, 0, o, e, 0, n, e, WY, n, t, WY, o);
      for (let t = 0; t < 4; t++) l.push(a, 0, s);
      (c.push(f, f + 1, f + 2, f, f + 2, f + 3), (f += 4));
    };
    for (let t = 0; t < NC; t++)
      for (let o = 0; o < NC; o++) {
        if (WV[t * NC + o]) continue;
        const e = o * CS - E,
          n = e + CS,
          a = t * CS - E,
          s = a + CS;
        (o + 1 < NC && WV[t * NC + o + 1] && p(n, a, n, s, 1, 0),
          o > 0 && WV[t * NC + o - 1] && p(e, s, e, a, -1, 0),
          t + 1 < NC && WV[(t + 1) * NC + o] && p(n, s, e, s, 0, 1),
          t > 0 && WV[(t - 1) * NC + o] && p(e, a, n, a, 0, -1));
      }
    const h = new THREE.BufferGeometry();
    (h.setAttribute("position", new THREE.Float32BufferAttribute(i, 3)),
      h.setAttribute("normal", new THREE.Float32BufferAttribute(l, 3)),
      h.setIndex(c),
      scene.add(
        new THREE.Mesh(
          h,
          ns(
            new THREE.MeshLambertMaterial({
              color: 9074256,
              side: THREE.DoubleSide,
            }),
          ),
        ),
      ));
  })());
{
  const t = document.createElement("canvas");
  t.width = t.height = 32;
  const o = t.getContext("2d");
  for (let t = 0; t < 32; t++)
    for (let e = 0; e < 32; e++) {
      const n = (t / 32) * 2.2,
        a = Math.max(0, Math.min(1, (n - 0.2) / 0.7));
      let s =
        n > 1.22 && n < 1.5
          ? [226, 244, 250]
          : n >= 1.5
            ? [70, 125, 135]
            : [228 - 52 * a, 208 - 54 * a, 148 - 48 * a];
      ((13 * e + 29 * t) % 19 == 0 && (s = s.map((t) => t - 18)),
        (o.fillStyle = "rgb(" + s.map((t) => 0 | t).join(",") + ")"),
        o.fillRect(e, t, 1, 1));
    }
  const e = new THREE.CanvasTexture(t);
  ((e.magFilter = e.minFilter = THREE.NearestFilter),
    (e.generateMipmaps = !1),
    (e.wrapS = THREE.RepeatWrapping));
  const n = [],
    a = [],
    s = [],
    r = [];
  let i = 0;
  for (let t = 0; t < NC; t++)
    for (let o = 0; o < NC; o++) {
      if (!WV[t * NC + o]) continue;
      const e = [
        SLC[577 * t + o],
        SLC[577 * t + o + 1],
        SLC[577 * (t + 1) + o + 1],
        SLC[577 * (t + 1) + o],
      ];
      e.some((t) => t != t) ||
        Math.max(...e) < -1.6 ||
        ([
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ].forEach(([r, i], c) => {
          const l = (o + r) * CS - E,
            f = (t + i) * CS - E;
          (n.push(l, e[c], f),
            s.push(0, 1, 0),
            a.push(
              (l + 0.37 * f) / 7,
              Math.max(0.002, Math.min(0.998, 1 + e[c] / 2.2)),
            ));
        }),
        r.push(i, i + 2, i + 1, i, i + 3, i + 2),
        (i += 4));
    }
  const c = new THREE.BufferGeometry();
  (c.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)),
    c.setAttribute("uv", new THREE.Float32BufferAttribute(a, 2)),
    c.setAttribute("normal", new THREE.Float32BufferAttribute(s, 3)),
    c.setIndex(r),
    scene.add(
      new THREE.Mesh(
        c,
        ns(new THREE.MeshLambertMaterial({ map: e, side: THREE.DoubleSide })),
      ),
    ));
}
(TXS.sea.repeat.set(120, 120), TXS.foam.repeat.set(70, 70));
// suelo = malla real solo con celdas de tierra (sin alphaTest), más paredes de orilla hasta el nivel del agua
// agua: dos capas planas (base + destellos) al mismo nivel WY, sin snapping y con offset de polígono para evitar z-fighting
const seaM = new THREE.Mesh(
  new THREE.PlaneGeometry(4e3, 4e3).rotateX(-Math.PI / 2),
  ns(new THREE.MeshBasicMaterial({ map: TXS.sea })),
);
((seaM.position.y = WY), scene.add(seaM));
const foamM = new THREE.Mesh(
  new THREE.PlaneGeometry(4e3, 4e3).rotateX(-Math.PI / 2),
  ns(
    new THREE.MeshBasicMaterial({
      map: TXS.foam,
      transparent: !0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  ),
);
((foamM.position.y = WY + 0.06), scene.add(foamM));
for (const t of BR) {
  OLDSPAN.push(box(16, 0.4, 40, 5592413, t, -0.15, -30));
  const o = TXS.deck.clone();
  ((o.needsUpdate = !0), o.repeat.set(1, 4));
  const e = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 40).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({
      map: o,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  (e.position.set(t, 0.06, -30), scene.add(e), OLDSPAN.push(e));
  for (const o of [-5, 5])
    for (const e of [-44, -16])
      OLDSPAN.push(box(1.4, 2.6, 1.4, 8224134, t + o, -1.35, e));
  for (const o of [-8.25, 8.25])
    (OLDSPAN.push(box(0.5, 1.2, 38, 10395294, t + o, 0.6, -30)),
      boxes.push({
        oldSpan: true,
        x0: t + o - 0.25,
        x1: t + o + 0.25,
        z0: -49,
        z1: -11,
        h: 1.2,
      }));
}
// puentes con tablero, líneas, barandillas y pilares sobre el agua
// semáforos
const lzM = new THREE.MeshBasicMaterial({ color: 2284885 }),
  lxM = new THREE.MeshBasicMaterial({ color: 16720418 }),
  LC = [2284885, 16761856, 16720418],
  lgm = new THREE.BoxGeometry(1.2, 1.2, 1.2);
function lightOf(ax) {
  const t = tm % 16;
  if (ax == "z") return t < 6.5 ? 0 : t < 8 ? 1 : 2;
  return t < 8 ? 2 : t < 14.5 ? 0 : 1;
}
for (const t of NODES) {
  const o = t.x,
    e = t.z;
  if (
    !t.light ||
    water(o - 8.8, e - 8.8) ||
    water(o - 8.8, e + 8.8) ||
    ringDist(o - 8.8, e - 8.8) < 7.4 ||
    ringDist(o - 8.8, e + 8.8) < 7.4
  )
    continue;
  box(0.4, 6, 0.4, 5592405, o - 8.8, 3, e - 8.8);
  let n = new THREE.Mesh(lgm, lzM);
  (n.position.set(o - 8.8, 6.3, e - 8.8),
    scene.add(n),
    box(0.4, 6, 0.4, 5592405, o - 8.8, 3, e + 8.8),
    (n = new THREE.Mesh(lgm, lxM)),
    n.position.set(o - 8.8, 6.3, e + 8.8),
    scene.add(n));
}
// ---------- Edificios explorables: almacenes, tiendas, arcades, talleres y vestíbulos ----------
const RESV = [];
// franjas frente a las puertas que la decoración deja libres
function addWall(B, x0, x1, z0, z1, y0, y1, col, collide) {
  const m = box(
    x1 - x0,
    y1 - y0,
    z1 - z0,
    col,
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
  );
  B.walls.push({ m, x0, x1, z0, z1, y0, y1, k: 1 });
  if (collide) {
    const b = { x0, x1, z0, z1, h: y1, nograb: true };
    boxes.push(b);
  }
  return m;
}
function addDoor(B, nx, nz, off, w) {
  const ex = B.x + nx * B.hw + (nz ? off : 0),
    ez = B.z + nz * B.hw + (nx ? off : 0);
  B.doors.push({
    x: ex,
    z: ez,
    nx,
    nz,
    w,
    ix: ex - nx * 2.6,
    iz: ez - nz * 2.6,
    ox: ex + nx * 2.6,
    oz: ez + nz * 2.6,
  });
  const a = w / 2 + 0.4;
  RESV.push(
    nx
      ? {
          x0: Math.min(ex, ex + nx * 4.5),
          x1: Math.max(ex, ex + nx * 4.5),
          z0: ez - a,
          z1: ez + a,
        }
      : {
          x0: ex - a,
          x1: ex + a,
          z0: Math.min(ez, ez + nz * 4.5),
          z1: Math.max(ez, ez + nz * 4.5),
        },
  );
}
function newInt(x, z, type, name, H) {
  const B = { x, z, hw: 9.5, H, type, name, walls: [], roof: [], doors: [] };
  WH.push(B);
  return B;
}
function mkWH(x, z, ox) {
  const s = ox < 0 ? -1 : 1,
    hw = 9.5,
    H = 7,
    B = newInt(x, z, "almacen", "Almacén", H);
  const wl = (a, b, c2, d) => addWall(B, a, b, c2, d, 0, H, 0x8d6e63, true);
  wl(x - hw, x + hw, z - hw, z - hw + 1);
  wl(x - hw, x + hw, z + hw - 1, z + hw);
  const dxa = s < 0 ? x - hw : x + hw - 1,
    oxa = s < 0 ? x + hw - 1 : x - hw;
  wl(oxa, oxa + 1, z - hw, z + hw);
  wl(dxa, dxa + 1, z - hw, z - 2.5);
  wl(dxa, dxa + 1, z + 2.5, z + hw);
  addWall(B, dxa, dxa + 1, z - 2.5, z + 2.5, 4.6, H, 0x6d4c41, false);
  addDoor(B, s, 0, 0, 5);
  box(18, 0.1, 18, 0x666666, x, 0.05, z);
  box(0.3, 0.02, 5, 0xffd33d, dxa + 0.5, 0.1, z);
  const roof = box(19.4, 0.6, 19.4, 0x6d4c41, x, H + 0.3, z);
  B.roof.push(roof);
}
const ITY = {
    tienda: {
      name: "Tienda 24H",
      sign: ["TIENDA 24H", "#7dff8a"],
      wall: 15327952,
      trim: 3046747,
      H: 5.4,
    },
    arcade: {
      name: "Arcade Neón",
      sign: ["ARCADE", "#ff4fd8"],
      wall: 3878748,
      trim: 16732120,
      H: 5.4,
    },
    taller: {
      name: "Taller / Garaje",
      sign: ["TALLER", "#ffb04d"],
      wall: 9146519,
      trim: 16757504,
      H: 6,
    },
    hotel: {
      name: "Vestíbulo Hotel Luna",
      sign: ["HOTEL LUNA", "#9f8cff"],
      wall: 14208443,
      trim: 8019888,
      H: 5.8,
    },
  },
  INTSPEC = {
    "0,1,11,-11": "tienda",
    "0,-1,11,-11": "arcade",
    "2,0,-11,11": "taller",
    "-2,2,11,11": "hotel",
    "0,-3,11,11": "taller",
    "-3,1,11,-11": "tienda",
    "3,1,-11,-11": "arcade",
    "-1,2,11,-11": "hotel",
    "1,3,-11,-11": "tienda",
    "1,-3,11,11": "taller",
    "1,0,11,11": "arcade",
    "-2,-2,-11,-11": "tienda",
  },
  INTLOOT = [],
  INTCARS = [];
function floorTx(type) {
  const t = mkTx((g) => {
    const P = {
      tienda: ["#9c998c", "#858274"],
      arcade: ["#241a3e", "#332255"],
      taller: ["#6f7276", "#66696d"],
      hotel: ["#a3957a", "#8a7c63"],
    }[type];
    g.fillStyle = P[0];
    g.fillRect(0, 0, 32, 32);
    g.fillStyle = P[1];
    g.fillRect(0, 0, 16, 16);
    g.fillRect(16, 16, 16, 16);
    if (type == "arcade") {
      g.fillStyle = "#45fff0";
      g.fillRect(0, 0, 32, 1);
      g.fillStyle = "#ff4fd8";
      g.fillRect(0, 0, 1, 32);
    }
    if (type == "taller") {
      g.fillStyle = "#54565a";
      for (let k = 0; k < 20; k++)
        g.fillRect((k * 13) % 31, (k * 7) % 31, 2, 1);
    }
    if (type == "hotel") {
      g.fillStyle = "#a8946a";
      g.fillRect(15, 15, 2, 2);
    }
  });
  t.repeat.set(5, 5);
  return t;
}
function mkInterior(cx, cz, ox, oz, type) {
  const T = ITY[type],
    s = ox < 0 ? -1 : 1,
    t = oz < 0 ? -1 : 1,
    hw = 9.5,
    H = T.H,
    B = newInt(cx, cz, type, T.name, H),
    th = 0.8;
  const X = (u) => cx + s * u,
    Z = (v) => cz + t * v;
  const wallL = (u0, u1, v0, v1, y0, y1, col, col2) =>
    addWall(
      B,
      Math.min(X(u0), X(u1)),
      Math.max(X(u0), X(u1)),
      Math.min(Z(v0), Z(v1)),
      Math.max(Z(v0), Z(v1)),
      y0,
      y1,
      col,
      y0 < 1 && col2 !== false,
    );
  const dw = type == "taller" ? 9.4 : 4.8,
    d2 = 4.6,
    du = -3.2;
  // fachada principal (hacia la calle X), fachada lateral con segunda puerta (hacia la calle Z) y dos muros ciegos
  wallL(hw - th, hw, -hw, -dw / 2, 0, H, T.wall);
  wallL(hw - th, hw, dw / 2, hw, 0, H, T.wall);
  wallL(hw - th, hw, -dw / 2, dw / 2, 4.2, H, T.trim);
  wallL(-hw, du - d2 / 2, hw - th, hw, 0, H, T.wall);
  wallL(du + d2 / 2, hw - th, hw - th, hw, 0, H, T.wall);
  wallL(du - d2 / 2, du + d2 / 2, hw - th, hw, 4.2, H, T.trim);
  wallL(-hw, -hw + th, -hw, hw - th, 0, H, T.wall);
  wallL(-hw + th, hw - th, -hw, -hw + th, 0, H, T.wall);
  addDoor(B, s, 0, 0, dw);
  addDoor(B, 0, t, s * du, d2);
  // marcos luminosos: las entradas se leen desde la calle
  const EG = glow(0xbfefff, 0x9ff6ff);
  for (const v of [-dw / 2 - 0.12, dw / 2 + 0.12])
    sbox(0.18, 4.2, 0.18, EG, X(hw + 0.04), 2.1, Z(v));
  sbox(0.18, 0.18, dw + 0.4, EG, X(hw + 0.04), 4.22, Z(0));
  for (const u of [du - d2 / 2 - 0.12, du + d2 / 2 + 0.12])
    sbox(0.18, 4.2, 0.18, EG, X(u), 2.1, Z(hw + 0.04));
  sbox(d2 + 0.4, 0.18, 0.18, EG, X(du), 4.22, Z(hw + 0.04));
  sbox(1.8, 0.05, dw - 0.6, SM0(0x3a3f4a), X(hw + 0.9), 0.07, Z(0));
  sbox(d2 - 0.6, 0.05, 1.8, SM0(0x3a3f4a), X(du), 0.07, Z(hw + 0.9));
  // suelo propio y tiras de neón interiores
  const fm = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * hw - 0.1, 2 * hw - 0.1).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({
      map: floorTx(type),
      emissive: 0x1a1a1a,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  );
  fm.position.set(cx, 0.05, cz);
  scene.add(fm);
  const LG = new THREE.MeshBasicMaterial({
    color:
      type == "arcade"
        ? 0x45fff0
        : type == "taller"
          ? 0xfff0b0
          : type == "hotel"
            ? 0xffd9a0
            : 0xf2ffff,
  });
  sbox(0.14, 0.14, 12, LG, X(-hw + th + 0.1), 3.5, Z(-1));
  sbox(12, 0.14, 0.14, LG, X(-1), 3.5, Z(-hw + th + 0.1));
  // rótulo y tejado (se ocultan al entrar)
  const sg = new THREE.Mesh(sgG, mkSign(T.sign[0], T.sign[1]));
  sg.position.set(X(hw + 0.2), Math.min(H - 0.75, 4.95), Z(0));
  (window.NEONI || (window.NEONI = [])).push([
    sg.position.x + Math.sign(X(hw + 0.2) - X(0)) * 1.4,
    sg.position.z,
    T.sign[1],
  ]);
  sg.rotation.y = (s * Math.PI) / 2;
  sg.scale.set(0.9, 0.8, 1);
  scene.add(sg);
  const roof = box(2 * hw + 0.4, 0.5, 2 * hw + 0.4, T.trim, cx, H + 0.25, cz);
  B.roof.push(roof);
  B.roof.push(
    box(5, 0.9, 4, 0x6f757d, X(-3), H + 0.9, Z(-2)),
    box(2.2, 0.6, 2.2, 0x9aa0a8, X(4), H + 0.75, Z(3)),
  );
  // muebles: cajas bajas que sirven de cobertura (se pueden saltar)
  const furn = (u, v, du2, dv, h, col, top) => {
    const x = X(u),
      z = Z(v);
    sbox(du2, h, dv, SM0(col), x, h / 2, z);
    if (top !== undefined)
      sbox(du2 + 0.06, 0.12, dv + 0.06, SM0(top), x, h + 0.02, z);
    const b = {
      x0: x - du2 / 2,
      x1: x + du2 / 2,
      z0: z - dv / 2,
      z1: z + dv / 2,
      h,
      nograb: h < 2.2,
    };
    boxes.push(b);
  };
  const goods = (u, v, len, h) => {
    for (let k = 0; k < len * 2; k++)
      sbox(
        0.34,
        0.34,
        0.9,
        SM0(
          [0xff5a5a, 0xffd33d, 0x45c8ff, 0x7dff8a, 0xff8fd8][
            (k * 3 + (u | 0) + 9) % 5
          ],
        ),
        X(u - len / 2 + 0.25 + k * 0.5),
        h + 0.2,
        Z(v),
      );
  };
  const loot = (u, v, ty, val) =>
    INTLOOT.push({ x: X(u), z: Z(v), y: 0, t: ty, v: val || 0 });
  if (type == "tienda") {
    for (const [u, v, l] of [
      [-2, -5, 6],
      [-2, -1.9, 6],
      [2, 3.4, 3],
    ]) {
      furn(u, v, l, 0.8, 1.35, 0xc9ced8, 0x2e7d5b);
      goods(u, v, l, 1.38);
    }
    furn(5, 5.7, 1.1, 3.4, 1.3, 0x8d5a2b, 0xf5f5f5);
    furn(-7.9, -4.5, 0.9, 4.6, 2.9, 0xbfe8ff, 0xffffff);
    furn(-7.9, 3.5, 0.9, 3.4, 2.9, 0xff6a6a, 0xffffff);
    loot(6.8, 5.7, "cash", rnd(9, 20) * 10);
    loot(-6.4, -6.8, "med");
    loot(-2, -3.5, "cash", rnd(4, 10) * 10);
    loot(6.5, -6.8, "ammo");
  } else if (type == "arcade") {
    for (const [u, v] of [
      [-5.5, -5.2],
      [-2.4, -5.2],
      [0.7, -5.2],
      [3.8, -5.2],
      [-5.5, -1.6],
    ]) {
      furn(u, v, 1.3, 1.2, 2.5, 0x1c1636, 0xff4fd8);
      sbox(1, 0.7, 0.08, glow(0x2aa8a0, 0x66fff0), X(u), 1.75, Z(v + 0.65));
      sbox(1.1, 0.22, 0.12, glow(0xb04a96, 0xff7ae0), X(u), 2.32, Z(v + 0.66));
    }
    furn(4.6, 3.1, 6.6, 0.5, 3, 0x52407a, 0x45fff0);
    furn(-7.8, 1.6, 1, 5, 1.35, 0x7a2a5c, 0xffd33d);
    furn(2.5, 0.0, 1.6, 1.6, 0.9, 0x2fb8aa, 0xffffff);
    loot(6.8, 6.2, "chest", rnd(20, 36) * 10);
    loot(6.8, -6.8, "adr");
    loot(-6.4, 5.6, "cash", rnd(6, 14) * 10);
    loot(0.5, -3.2, "cash", rnd(4, 9) * 10);
  } else if (type == "taller") {
    for (const v of [-3.5, 3.5]) furn(-2.6, v, 0.5, 0.5, 3.2, 0xffb300);
    furn(-1, -7.9, 8, 1, 1.3, 0x5a6470, 0xd32f2f);
    for (let k = 0; k < 5; k++)
      sbox(
        0.8,
        1,
        0.12,
        SM0([0xd32f2f, 0x1976d2, 0xfbc02d][k % 3]),
        X(-4 + k * 1.7),
        2.6,
        Z(-hw + th + 0.08),
      );
    for (const [u, v] of [
      [6.4, 6.6],
      [-7.2, 2.2],
    ]) {
      for (let k = 0; k < 3; k++)
        sgeo(
          new THREE.CylinderGeometry(0.75, 0.75, 0.4, 10),
          SM0(0x17171c),
          X(u),
          0.2 + k * 0.42,
          Z(v),
        );
      boxes.push({
        x0: X(u) - 0.75,
        x1: X(u) + 0.75,
        z0: Z(v) - 0.75,
        z1: Z(v) + 0.75,
        h: 1.26,
        nograb: true,
      });
    }
    sbox(7, 0.04, 0.3, SM0(0xffd33d), X(2), 0.1, Z(-3.9));
    sbox(7, 0.04, 0.3, SM0(0xffd33d), X(2), 0.1, Z(3.9));
    INTCARS.push({
      x: X(-3.2),
      z: Z(0),
      h: s > 0 ? Math.PI / 2 : -Math.PI / 2,
    });
    loot(-7.2, -6, "fix");
    loot(6.6, -6.8, "ammo");
    loot(-7.2, 5.8, "cash", rnd(8, 18) * 10);
  } else {
    for (const u of [-2.8, 3.2])
      for (const v of [-3, 3.4]) {
        wallL(u - 0.55, u + 0.55, v - 0.55, v + 0.55, 0, H, T.trim);
      }
    furn(-6.4, 0.2, 1.1, 4.6, 1.45, 0x6b4a2b, 0xf0e2c0);
    wallL(-hw + th, 2.4, -6.1, -5.6, 0, 3, 0xb7a98c);
    furn(5.6, 6.6, 3.6, 1.2, 0.9, 0x7a3b4a, 0xb85a6e);
    furn(0.2, 6.9, 3, 1, 0.9, 0x7a3b4a, 0xb85a6e);
    for (const [u, v] of [
      [7.4, -4],
      [7.4, 3.6],
      [-7.6, -3.8],
    ]) {
      furn(u, v, 0.8, 0.8, 0.8, 0x8a5a3a);
      sgeo(
        new THREE.SphereGeometry(0.7, 6, 5),
        SM0(0x2e9a4a),
        X(u),
        1.35,
        Z(v),
      );
    }
    sbox(11, 0.03, 2.6, SM0(0x8a2a3a), X(2.8), 0.09, Z(0));
    loot(-6.6, -7.4, "chest", rnd(22, 40) * 10);
    loot(-7.7, 2, "cash", rnd(8, 16) * 10);
    loot(6.8, -7.4, "med");
    loot(0, 0, "cash", rnd(3, 8) * 10);
  }
  return B;
}
// los peatones y la policía entran y salen por las puertas: ruta en rejilla dentro y alrededor de cada local
const SM0 = (t) => mat(t),
  inInt = (t, o, e = 0) => {
    for (const n of WH)
      if (Math.abs(t - n.x) < n.hw - e && Math.abs(o - n.z) < n.hw - e)
        return n;
    return null;
  },
  NG = 29,
  NGH = 14;
// rejilla de 1u: cubre el local y las aceras frente a sus puertas
function navGrid(W) {
  if (W.grid) return W.grid;
  const g = (W.grid = new Uint8Array(NG * NG));
  for (let j = 0; j < NG; j++)
    for (let i = 0; i < NG; i++) {
      const x = W.x + i - NGH,
        z = W.z + j - NGH;
      g[j * NG + i] = water(x, z) || overlaps(x, z, 0.58, 0) ? 1 : 0;
    }
  return g;
}
const NQ = new Int16Array(841),
  NP = new Int16Array(841);
function navStep(W, p, tx, tz) {
  const g = navGrid(W),
    cell = (x, z) =>
      clamp(Math.round(z - W.z) + NGH, 0, NG - 1) * NG +
      clamp(Math.round(x - W.x) + NGH, 0, NG - 1);
  const open = (c) => {
    if (!g[c]) return c;
    for (let r = 1; r < 4; r++)
      for (let dj = -r; dj <= r; dj++)
        for (let di = -r; di <= r; di++) {
          const i = (c % NG) + di,
            j = ((c / NG) | 0) + dj;
          if (i >= 0 && j >= 0 && i < NG && j < NG && !g[j * NG + i])
            return j * NG + i;
        }
    return c;
  };
  const s = open(cell(p.x, p.z)),
    t = open(cell(tx, tz));
  if (s === t) return null;
  NP.fill(-1);
  let h = 0,
    n = 0;
  NQ[n++] = t;
  NP[t] = t;
  while (h < n) {
    const c = NQ[h++];
    if (c === s) break;
    const i = c % NG,
      j = (c / NG) | 0;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const a = i + di,
        b = j + dj;
      if (a < 0 || b < 0 || a >= NG || b >= NG) continue;
      const q = b * NG + a;
      if (NP[q] >= 0 || g[q] || (di && dj && (g[j * NG + a] || g[b * NG + i])))
        continue;
      NP[q] = c;
      NQ[n++] = q;
    }
  }
  if (NP[s] < 0) return null;
  let w = NP[s];
  for (let k2 = 0; k2 < 2 && w !== t; k2++) {
    const nx = NP[w],
      x = W.x + (nx % NG) - NGH,
      z = W.z + ((nx / NG) | 0) - NGH;
    let clear = true;
    for (let u = 0.2; u <= 1; u += 0.2)
      if (overlaps(p.x + (x - p.x) * u, p.z + (z - p.z) * u, 0.56, 0)) {
        clear = false;
        break;
      }
    if (!clear) break;
    w = nx;
  }
  return { x: W.x + (w % NG) - NGH, z: W.z + ((w / NG) | 0) - NGH };
}
function doorRoute(p, tx, tz) {
  const A = inInt(p.x, p.z, -4),
    G = inInt(tx, tz, 0.3);
  if (!A && !G) return null;
  const W = A || G;
  const door = () => {
    let best = null,
      bd = 1e9;
    for (const d of W.doors) {
      const q =
        Math.hypot(d.x - p.x, d.z - p.z) + Math.hypot(d.x - tx, d.z - tz);
      if (q < bd) {
        bd = q;
        best = d;
      }
    }
    return best;
  };
  if (!A) {
    const d = door();
    return { x: d.ox, z: d.oz, grid: false };
  }
  if (G !== A) {
    if (!inInt(p.x, p.z, 0.3) && !inInt(tx, tz, -4)) {
      const here = inInt(p.x, p.z, -0.9);
      if (!here) return null;
    }
    if (Math.abs(tx - W.x) > NGH || Math.abs(tz - W.z) > NGH) {
      const d = door();
      tx = d.ox + d.nx * 1.5;
      tz = d.oz + d.nz * 1.5;
    }
  }
  const w = navStep(W, p, tx, tz);
  return w ? { x: w.x, z: w.z, grid: true } : null;
}
// corte de paredes: al estar dentro se bajan las que quedan entre la cámara y el personaje
let curInt = null;
function segRect(ax, az, bx, bz, x0, x1, z0, z1) {
  let t0 = 0,
    t1 = 1;
  const dx = bx - ax,
    dz = bz - az;
  for (const [p, q] of [
    [-dx, ax - x0],
    [dx, x1 - ax],
    [-dz, az - z0],
    [dz, z1 - az],
  ]) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return true;
}
function cutaway(P, dt) {
  for (const w of WH) {
    const inside = w === curInt;
    if (!inside && !w.cut) continue;
    for (const r of w.roof) r.visible = !inside;
    let any = false;
    for (const q of w.walls) {
      let low = false;
      if (inside) {
        const vx = P.x - cam.position.x,
          vz = P.z - cam.position.z,
          l = Math.hypot(vx, vz) || 1,
          sx = (-vz / l) * 1.5,
          sz = (vx / l) * 1.5;
        for (const o of [0, 1, -1])
          if (
            segRect(
              cam.position.x + sx * o,
              cam.position.z + sz * o,
              P.x + sx * o * 0.6 - (vx / l) * 0.4,
              P.z + sz * o * 0.6 - (vz / l) * 0.4,
              q.x0 - 0.15,
              q.x1 + 0.15,
              q.z0 - 0.15,
              q.z1 + 0.15,
            )
          ) {
            low = true;
            break;
          }
      }
      const tg = low ? (q.y0 > 1 ? 0 : 0.2) : 1;
      q.k += (tg - q.k) * Math.min(1, 14 * dt);
      if (Math.abs(q.k - tg) < 0.01) q.k = tg;
      if (q.k < 1) any = true;
      const h = (q.y1 - q.y0) * Math.max(0.001, q.k);
      q.m.scale.y = Math.max(0.001, q.k);
      q.m.position.y = q.y0 + h / 2;
      q.m.visible = q.k > 0.02;
    }
    w.cut = inside || any;
  }
}
// edificios por distrito: centro financiero (norte), barrio residencial, puerto industrial (sur del río)
const YT = [],
  LOWB = [],
  PARKS = [],
  SIGNS = [
    ["NEÓN 24H", "#ff4fd8"],
    ["ARCADE", "#45fff0"],
    ["TACOS", "#ffd33d"],
    ["HOTEL LUNA", "#9f8cff"],
    ["BAR PÍXEL", "#7dff8a"],
    ["RAMEN", "#ff6a4a"],
  ].map(([t, o]) => {
    const e = document.createElement("canvas");
    ((e.width = 64), (e.height = 16));
    const n = e.getContext("2d");
    ((n.fillStyle = "#160c26"),
      n.fillRect(0, 0, 64, 16),
      (n.strokeStyle = o),
      n.strokeRect(0.5, 0.5, 63, 15),
      (n.fillStyle = o),
      (n.font = 'bold 10px "Courier New",monospace'),
      (n.textAlign = "center"),
      (n.textBaseline = "middle"),
      n.fillText(t, 32, 9, 60));
    const a = new THREE.CanvasTexture(e);
    return (
      (a.magFilter = a.minFilter = THREE.NearestFilter),
      (a.generateMipmaps = !1),
      glow(9079434, 16777215, { map: a })
    );
  }),
  sgG = new THREE.PlaneGeometry(7, 1.75),
  SIGNC = {};
function mkSign(t, col) {
  const key = t + col;
  if (!SIGNC[key]) {
    const cv = document.createElement("canvas");
    cv.width = 64;
    cv.height = 16;
    const g = cv.getContext("2d");
    g.fillStyle = "#160c26";
    g.fillRect(0, 0, 64, 16);
    g.strokeStyle = col;
    g.strokeRect(0.5, 0.5, 63, 15);
    g.fillStyle = col;
    g.font = 'bold 10px "Courier New",monospace';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(t, 32, 9, 60);
    const tx = new THREE.CanvasTexture(cv);
    tx.magFilter = tx.minFilter = THREE.NearestFilter;
    tx.generateMipmaps = false;
    SIGNC[key] = glow(0x8a8a8a, 0xffffff, { map: tx });
  }
  return SIGNC[key];
}
const NEONP = [];
function neonSign(x, z, w, h, ox) {
  const s = ox < 0 ? -1 : 1,
    si = rnd(0, SIGNS.length),
    m = new THREE.Mesh(sgG, SIGNS[si]);
  NEONP.push([
    x + s * (w / 2 + 1.6),
    z,
    ["#ff4fd8", "#45fff0", "#ffd33d", "#9f8cff", "#7dff8a", "#ff6a4a"][si],
    m, // para que world/city.js pueda ordenar los letreros
  ]);
  m.position.set(x + s * (w / 2 + 0.2), Math.min(4.2, h - 1.1), z);
  m.rotation.y = (s * Math.PI) / 2;
  scene.add(m);
}
// la geometría estática nueva se agrupa por material: una sola llamada de dibujo por color
const RIM = [
    glow(7173256, 4587504),
    glow(7628922, 16732120),
    glow(8025439, 16765757),
  ],
  BATCH = new Map();
function sgeo(geo, m, x, y, z) {
  let a = BATCH.get(m);
  if (!a) BATCH.set(m, (a = { p: [], n: [] }));
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.translate(x, y, z);
  a.p.push(...g.attributes.position.array);
  a.n.push(...g.attributes.normal.array);
  g.dispose();
}
function sbox(w, h, d, m, x, y, z) {
  sgeo(new THREE.BoxGeometry(w, h, d), m, x, y, z);
}
function flushBatch() {
  for (const [m, a] of BATCH) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(a.n, 3));
    const q = new THREE.Mesh(g, m);
    q.matrixAutoUpdate = false;
    scene.add(q);
  }
  BATCH.clear();
}
function band(x, z, w, d, y, m) {
  sbox(w + 0.12, 0.16, d + 0.12, m, x, y, z);
}
const pal = [
    14730144, 13220006, 14074819, 11913648, 14735272, 13609342, 14262432,
  ],
  CC = [13840175, 1668818, 16361509, 3046706, 7162945, 9315498];
function bld(x, z, w, h, col, tex, base) {
  const t = TXS[tex].clone();
  t.needsUpdate = true;
  t.repeat.set(w / 4, h / 4);
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, w),
    new THREE.MeshLambertMaterial({
      color: col,
      map: t,
      emissive: 0xffffff,
      emissiveMap: EMS[tex][rnd(0, 3)],
      emissiveIntensity: 0,
    }),
  );
  NB.push(m.material);
  m.position.set(x, (base || 0) + h / 2, z);
  m.updateMatrix();
  m.matrixAutoUpdate = false;
  scene.add(m);
  if (base === undefined)
    boxes.push({
      x0: x - w / 2,
      x1: x + w / 2,
      z0: z - w / 2,
      z1: z + w / 2,
      h,
    });
  BLDL.push({
    m,
    x,
    z,
    w,
    h,
    tex,
    col,
    ground: base === undefined,
    vi: Math.max(0, EMS[tex].indexOf(m.material.emissiveMap)),
  });
  return m;
}
function yard(x, z) {
  for (let u = 0; u < 4; u++)
    for (let v = 0; v < 2; v++) {
      const px = x - 6 + u * 4,
        pz = z - 4.5 + v * 9,
        n = rnd(1, 4);
      box(2.6, 2.6 * n, 6, CC[rnd(0, 6)], px, 1.3 * n, pz);
      boxes.push({
        x0: px - 1.3,
        x1: px + 1.3,
        z0: pz - 3,
        z1: pz + 3,
        h: 2.6 * n,
      });
      if (n > 1) YT.push({ x: px, z: pz, y: 2.6 * n });
    }
}
const ok4 = (t, o, e) =>
    !(
      water(t - e / 2 - 1, o - e / 2 - 1) ||
      water(t + e / 2 + 1, o - e / 2 - 1) ||
      water(t - e / 2 - 1, o + e / 2 + 1) ||
      water(t + e / 2 + 1, o + e / 2 + 1)
    ),
  fit = (t, o, e, n) => {
    for (let a = e; a >= n; a--)
      if (ok4(t, o, a) && !onHighway(t, o, a, a, 0.5)) return a;
    return 0;
  },
  SG = new THREE.SphereGeometry(2, 6, 4),
  TM = new THREE.MeshPhongMaterial({
    color: 3046706,
    flatShading: !0,
    shininess: 0,
  });
for (let t = -4; t <= 4; t++)
  for (let o = -4; o <= 4; o++) {
    const e = 60 * t,
      n = 60 * o,
      a = zoneOf(t, o);
    if ("park" != a)
      for (const s of [-11, 11])
        for (const r of [-11, 11]) {
          const i = e + s,
            c = n + r;
          if (!beachZone(i, c))
            if (WHS[t + "," + o + "," + s + "," + r] && fit(i, c, 19, 19))
              mkWH(i, c, s);
            else {
              {
                const e = INTSPEC[t + "," + o + "," + s + "," + r];
                if (e && fit(i, c, 19, 19)) {
                  const t = mkInterior(i, c, s, r, e);
                  if ("fin" == a) {
                    const o = bld(
                      i,
                      c,
                      19,
                      rnd(28, 60),
                      10406368,
                      "glass",
                      t.H + 0.5,
                    );
                    t.roof.push(o);
                  }
                  continue;
                }
              }
              if ("fin" == a) {
                const t = fit(i, c, 19, 11);
                if (!t) continue;
                const o = rnd(34, 96);
                (bld(
                  i,
                  c,
                  t,
                  o,
                  [9418968, 10406368, 8038088, 12044246][rnd(0, 4)],
                  "glass",
                ),
                  o > 60 && box(0.6, 8, 0.6, 14496563, i, o + 4, c),
                  Math.random() < 0.4 &&
                    band(i, c, t, t, o - 0.6, RIM[rnd(0, 2)]),
                  Math.random() < 0.14 && neonSign(i, c, t, o, s));
              } else if ("res" == a) {
                const t = fit(i, c, rnd(12, 19), 9);
                if (!t) continue;
                const o = rnd(5, 14);
                (bld(
                  i,
                  c,
                  t,
                  o,
                  pal[rnd(0, 7)],
                  Math.random() < 0.5 ? "brick" : "win",
                ),
                  Math.random() < 0.3 && neonSign(i, c, t, o, s));
              } else if ("sub" == a) {
                const t = fit(i, c, rnd(8, 12), 7);
                if (!t) continue;
                const o = rnd(4, 8);
                (bld(
                  i,
                  c,
                  t,
                  o,
                  pal[rnd(0, 7)],
                  Math.random() < 0.6 ? "brick" : "win",
                ),
                  o <= 6 && LOWB.push({ x: i, z: c, w: t, h: o, ox: s }));
              } else {
                const t = fit(i, c, 19, 10);
                if (!t) continue;
                t < 17 || Math.random() < 0.5
                  ? bld(i, c, t, rnd(5, 10), 13619926, "ind")
                  : yard(i, c);
              }
            }
        }
    else {
      PARKS.push([e, n]);
      for (let a = 0; a < 14; a++) {
        const a = e + 38 * R(),
          s = n + 38 * R();
        if (
          water(a, s) ||
          ringDist(a, s) < 9 ||
          rbAt(a, s, 1.5) ||
          (Math.abs(a - e - 6) < 13 && Math.abs(s - n - 7) < 12) ||
          (3 == t && 2 == o)
        )
          continue;
        box(0.6, 2.5, 0.6, 7031339, a, 1.25, s);
        const r = new THREE.Mesh(SG, TM);
        (r.position.set(a, 3.6, s), scene.add(r));
      }
    }
  }
{
  const t = mat(9407362),
    o = mat(13814975),
    e = glow(2911608, 4587504),
    n = (t, o) => (t < 0 || o < 0 || t >= NC || o >= NC ? 0 : WG[o * NC + t]),
    a = new Uint8Array(NC * NC);
  for (let t = 1; t < 575; t++)
    for (let o = 1; o < 575; o++) {
      if (WV[t * NC + o]) continue;
      const e = (o + 0.5) * CS - E,
        s = (t + 0.5) * CS - E;
      (n(o - 1, t) || n(o + 1, t) || n(o, t - 1) || n(o, t + 1)) &&
        (sandN(e, s) ||
          isle(e, s) ||
          zoneN(e, s) ||
          zoneE(e, s) ||
          beachZone(e, s) ||
          [
            [3, 0],
            [-3, 0],
            [0, 3],
            [0, -3],
          ].some(([t, o]) => beachZone(e + t, s + o)) ||
          (e > 43.5 && e < 52.5 && s > -20 && s < -7) ||
          (e > -161 && e < -154 && s > 167.4 && s < 172.6) ||
          (a[t * NC + o] = 1));
    }
  const s = (n, a, s, r) => {
    const i = a - n,
      c = r - s,
      l = (n + a) / 2,
      f = (s + r) / 2;
    (sbox(i, 0.56, c, t, l, 0.28, f),
      sbox(i + 0.08, 0.16, c + 0.08, o, l, 0.64, f),
      Math.abs(f - riverZ(l)) > 19 &&
        ((l + f) / 3) & 1 &&
        sbox(
          Math.min(i, 1.2) + 0.1,
          0.07,
          Math.min(c, 1.2) + 0.1,
          e,
          l,
          0.75,
          f,
        ),
      boxes.push({ x0: n, x1: a, z0: s, z1: r, h: 0.72, nograb: !0, par: !0 }));
  };
  for (let t = 0; t < NC; t++) {
    let o = 0;
    for (; o < NC;) {
      if (!a[t * NC + o]) {
        o++;
        continue;
      }
      let e = o;
      for (; e < NC && a[t * NC + e] && e - o < 8;) e++;
      if (e - o >= 2) {
        s(o * CS - E, e * CS - E, t * CS - E, (t + 1) * CS - E);
        for (let n = o; n < e; n++) a[t * NC + n] = 0;
      }
      o = e;
    }
  }
  for (let t = 0; t < NC; t++) {
    let o = 0;
    for (; o < NC;) {
      if (!a[o * NC + t]) {
        o++;
        continue;
      }
      let e = o;
      for (; e < NC && a[e * NC + t] && e - o < 8;) e++;
      (s(t * CS - E, (t + 1) * CS - E, o * CS - E, e * CS - E), (o = e));
    }
  }
}
{
  const t = mat(14276043),
    o = mat(4165448),
    e = mat(3356746),
    n = [
      glow(3127466, 4587504),
      glow(14246559, 16732120),
      glow(12099637, 16765757),
    ];
  RBS.forEach((a, s) => {
    (sgeo(new THREE.CylinderGeometry(4.6, 4.75, 0.5, 20), t, a.x, 0.25, a.z),
      sgeo(
        new THREE.CylinderGeometry(4.6 - 0.7, 4.6 - 0.7, 0.2, 20),
        o,
        a.x,
        0.55,
        a.z,
      ),
      sbox(0.7, 5.4, 0.7, e, a.x, 3, a.z));
    for (let t = 0; t < 3; t++)
      sgeo(
        new THREE.TorusGeometry(1.7 - 0.4 * t, 0.13, 6, 18).rotateX(
          Math.PI / 2,
        ),
        n[(t + s) % 3],
        a.x,
        2.6 + 1.35 * t,
        a.z,
      );
    sbox(0.9, 0.9, 0.9, n[(s + 1) % 3], a.x, 6.2, a.z);
    const r = 3.404;
    boxes.push({
      x0: a.x - r,
      x1: a.x + r,
      z0: a.z - r,
      z1: a.z + r,
      h: 1.4,
      nograb: !0,
      isle: !0,
    });
  });
}
// ---------- Pretil de contención: ningún coche cae al mar ni al río por accidente (se puede saltar a pie) ----------
// isletas de las glorietas con tótem de neón
// rejilla espacial: colisiones y rayos solo consultan las cajas de su celda
const BG = new Map(),
  BC = 24;
let bgOn = !1;
const NONE = [];
function buildBG() {
  BG.clear();
  for (const b of boxes)
    for (
      let i = Math.floor((b.x0 - 3) / BC);
      i <= Math.floor((b.x1 + 3) / BC);
      i++
    )
      for (
        let j = Math.floor((b.z0 - 3) / BC);
        j <= Math.floor((b.z1 + 3) / BC);
        j++
      ) {
        const k = i * 1000 + j;
        let a = BG.get(k);
        if (!a) BG.set(k, (a = []));
        a.push(b);
      }
  bgOn = true;
}
const bxs = (t, o) =>
  bgOn ? BG.get(1e3 * Math.floor(t / 24) + Math.floor(o / 24)) || NONE : boxes;
// y = altura de los pies: las cajas cuyo techo queda por debajo (más un escalón) no empujan
function pushN(p, r, y = 0, wet = false) {
  let nx = 0,
    nz = 0;
  const LIM = wet ? 440 : MAPB.x1,
    LIMZ = wet ? 440 : zLimit(p.x);
  for (const b of bxs(p.x, p.z)) {
    if (
      b.h <= y + STEP ||
      (wet && !b.wet) ||
      (b.y0 !== undefined && y + 3.2 <= b.y0)
    )
      continue;
    const cx = clamp(p.x, b.x0, b.x1),
      cz = clamp(p.z, b.z0, b.z1),
      dx = p.x - cx,
      dz = p.z - cz,
      d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        p.x = cx + (dx / d) * r;
        p.z = cz + (dz / d) * r;
        nx += dx / d;
        nz += dz / d;
      } else if (b.y0 === undefined || y > b.h - 1) {
        const l = p.x - b.x0,
          ri = b.x1 - p.x,
          t = p.z - b.z0,
          bt = b.z1 - p.z,
          m = Math.min(l, ri, t, bt);
        if (m === l) {
          p.x = b.x0 - r;
          nx -= 1;
        } else if (m === ri) {
          p.x = b.x1 + r;
          nx += 1;
        } else if (m === t) {
          p.z = b.z0 - r;
          nz -= 1;
        } else {
          p.z = b.z1 + r;
          nz += 1;
        }
      }
    }
  }
  if (p.x < 600) {
    if (p.x > LIM) {
      p.x = LIM;
      nx -= 1;
    }
    if (p.x < MAPB.x0) {
      p.x = MAPB.x0;
      nx += 1;
    }
    if (p.z > LIMZ) {
      p.z = LIMZ;
      nz -= 1;
    }
    if (p.z < -LIMZ) {
      p.z = -LIMZ;
      nz += 1;
    }
  }
  const l = Math.hypot(nx, nz);
  return l > 0 ? { x: nx / l, z: nz / l } : null;
}
buildBG();
const pushOut = (t, o, e) => !!pushN(t, o, e),
  overlaps = (t, o, e, n) =>
    outMap(t, o) ||
    bxs(t, o).some((a) => {
      if (
        a.h <= n + 0.35 ||
        (void 0 !== a.y0 &&
          (n + 3.2 <= a.y0 ||
            (n < a.h - 1 && t > a.x0 && t < a.x1 && o > a.z0 && o < a.z1)))
      )
        return !1;
      const s = t - clamp(t, a.x0, a.x1),
        r = o - clamp(o, a.z0, a.z1);
      return s * s + r * r < e * e;
    });
// suelo real: plataforma, tierra, pendiente de playa o superficie del agua (WY = hay que nadar)
function floorAt(x, z, y) {
  const g = groundAt(x, z, y);
  // bajo un puente elevado el agua sigue siendo agua aunque arriba haya tablero
  if (g > 0 || !(water(x, z) || (y < spanAt(x, z) - STEP && waterWV(x, z))))
    return g;
  const q = slopeAt(x, z);
  return q !== null && q > -0.95 ? q : WY;
}
function groundAt(x, z, y) {
  let g = 0;
  for (const b of bxs(x, z))
    if (b.h > g && b.h <= y + STEP) {
      const dx = x - clamp(x, b.x0, b.x1),
        dz = z - clamp(z, b.z0, b.z1);
      if (dx * dx + dz * dz < 0.2) g = b.h;
    }
  const s = spanAt(x, z, y);
  if (s > g && s <= y + STEP) g = s;
  return g;
}
function rayWall(ox, oz, dx, dz, max, y0 = 2.2, y1 = y0) {
  for (let t = 1; t < max; t += 1) {
    const x = ox + dx * t,
      z = oz + dz * t,
      ry = y0 + ((y1 - y0) * t) / max;
    for (const b of bxs(x, z))
      if (
        b.h > ry &&
        (b.y0 === undefined || ry > b.y0) &&
        x > b.x0 &&
        x < b.x1 &&
        z > b.z0 &&
        z < b.z1
      )
        return t;
  }
  return max;
}
function blocked(t, o) {
  if (outMap(t, o) || (t < 600 && water(t, o)))
    return !0;
  for (const e of bxs(t, o))
    if (
      e.h > 0.35 &&
      !e.thin &&
      !(e.y0 > 2.5) &&
      t > e.x0 - 0.9 &&
      t < e.x1 + 0.9 &&
      o > e.z0 - 0.9 &&
      o < e.z1 + 0.9
    )
      return !0;
  return !1;
}
function roadPt() {
  const p = ROADP[rnd(0, ROADP.length)];
  return { x: p.x, z: p.z, h: p.h };
}
// ---------- Parkour: muros bajos, cajas, rutas de azotea y pontones ----------
// addBox mantiene sincronizadas la lista de cajas y la rejilla espacial BG
function addBox(x0, x1, z0, z1, h) {
  const b = { x0, x1, z0, z1, h };
  boxes.push(b);
  if (bgOn)
    for (let i = Math.floor((x0 - 3) / BC); i <= Math.floor((x1 + 3) / BC); i++)
      for (
        let j = Math.floor((z0 - 3) / BC);
        j <= Math.floor((z1 + 3) / BC);
        j++
      ) {
        const k = i * 1000 + j;
        let a = BG.get(k);
        if (!a) BG.set(k, (a = []));
        a.push(b);
      }
  return b;
}
const TRIM = [
    glow(15251502, 16770906),
    glow(3127466, 4587504),
    glow(14246559, 16732120),
  ],
  LOOT = [];
function freeArea(x, z, w, d, pad) {
  const x0 = x - w / 2 - pad,
    x1 = x + w / 2 + pad,
    z0 = z - d / 2 - pad,
    z1 = z + d / 2 + pad;
  if (onHighway(x, z, w + 2 * pad, d + 2 * pad, 0.4)) return false;
  for (const px of [x0, x, x1])
    for (const pz of [z0, z, z1]) if (water(px, pz)) return false;
  return (
    boxes.every((b) => x1 <= b.x0 || x0 >= b.x1 || z1 <= b.z0 || z0 >= b.z1) &&
    RESV.every((b) => x1 <= b.x0 || x0 >= b.x1 || z1 <= b.z0 || z0 >= b.z1)
  );
}
// ¿cae donde sube un puente? (world/relief.js)
const onRamp = (x, z) =>
  BR.some((b) => Math.abs(x - b) < 9 && Math.abs(z - riverZ(b)) < 33);
function plat(x, z, w, d, h, col, tr) {
  // una caja que quedaría metida en la rampa se hunde fuera de la vista; se crea igual
  // para no alterar la secuencia aleatoria de la ciudad
  const sunk = onRamp(x, z) ? -60 : 0;
  sbox(w, h, d, mat(col), x, h / 2 + sunk, z);
  band(x, z, w, d, h - 0.13 + sunk, TRIM[tr || 0]);
  const solid = addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
  if (sunk) solid.oldSpan = true;
  return solid;
}
const tryPlat = (t, o, e, n, a, s, r, i) =>
  freeArea(t, o, e, n, i || 0) ? plat(t, o, e, n, a, s, r) : null;
for (const [t, o] of PARKS.filter((t) => 180 !== t[0] || 120 !== t[1]))
  for (const [e, n, a, s, r, i, c, l] of [
    [15, 10, 0.8, 6, 1.2, 10133672, 0],
    [12, 2, 2.4, 2.4, 1.4, 12159566, 0],
    [7.5, 2, 3, 3, 2.8, 8032166, 1],
    [2, 2, 3.6, 3.6, 4.4, 9072558, 2, "adr"],
    [2, 9, 3, 3, 5.8, 10907503, 2, "gold"],
    [10, 14, 6, 0.8, 1.4, 10133672, 0],
    [-6, 6, 0.8, 7, 1.5, 10133672, 1],
  ])
    tryPlat(t + e, o + n, a, s, r, i, c, 0.3) &&
      l &&
      LOOT.push({
        x: t + e,
        z: o + n,
        y: r,
        t: "adr" == l ? "adr" : "cash",
        v: 350,
      });
for (const t of WH)
  "almacen" == t.type &&
    (plat(t.x - 6, t.z - 6.2, 2.4, 2.4, 1.6, 12159566, 0),
    plat(t.x - 2.9, t.z - 6.4, 2.8, 2.8, 3.4, 9263659, 1),
    plat(t.x + 6, t.z + 6, 2.6, 2.6, 1.5, 10844997, 0),
    LOOT.push({ x: t.x - 2.9, z: t.z - 6.4, y: 3.4, t: "cash", v: 220 }));
{
  const t = LOWB.slice().sort(() => Math.random() - 0.5);
  let o = 0;
  for (const e of t) {
    if (o >= 20) break;
    const t = e.ox < 0 ? -1 : 1,
      n = e.x + t * (e.w / 2 + 1.15);
    if (e.h <= 4) {
      if (!tryPlat(n, e.z, 2.2, 2.2, 2.2, 12159566, 0)) continue;
    } else {
      if (!freeArea(n, e.z + 0.5, 2.2, 5.6, 0)) continue;
      (plat(n, e.z - 1.2, 2.2, 2.2, 5 == e.h ? 3.6 : 4, 8032166, 1),
        plat(n, e.z + 2.2, 2.2, 2.2, 2, 12159566, 0));
    }
    (band(e.x, e.z, e.w, e.w, e.h - 0.1, TRIM[1]),
      LOOT.push({
        x: e.x,
        z: e.z,
        y: e.h,
        t: o % 3 == 2 ? "adr" : "cash",
        v: 10 * rnd(15, 31),
      }),
      o++);
  }
}
for (const t of YT.slice()
  .sort(() => Math.random() - 0.5)
  .slice(0, 10))
  LOOT.push({ x: t.x, z: t.z, y: t.y, t: "cash", v: t.y > 6 ? 280 : 160 });
for (let t = 0, o = 0; t < 600 && o < 80; t++) {
  const t = RL[rnd(0, RL.length)],
    e = 590 * R();
  if (RL.some((t) => Math.abs(e - t) < 15)) continue;
  const n = Math.random() < 0.5,
    a = 7.4 * (Math.random() < 0.5 ? 1 : -1),
    s = n ? t + a : e,
    r = n ? e : t + a;
  if (
    (!n && -30 == t) ||
    !isRoad(n ? t : e, n ? e : t) ||
    Math.hypot(s - 30, r - 10) < 14
  )
    continue;
  const [i, c, l, f, p] = [
    [0.7, 4.6, 1.25, 12172484, 0],
    [1.6, 1.6, 1.6, 12159566, 1],
    [1.7, 3.2, 2.2, 3112283, 2],
  ][rnd(0, 3)];
  tryPlat(s, r, n ? i : c, n ? c : i, l, f, p, 0.4) && o++;
}
for (let t = -4; t <= 4; t++)
  for (let o = -4; o <= 4; o++) {
    if (
      "park" == zoneOf(t, o) ||
      beachZone(60 * t, 60 * o) ||
      Math.random() > 0.55
    )
      continue;
    const e = (Math.random() < 0.5 ? 1 : -1) * (14 + 5 * Math.random()),
      n = Math.random() < 0.5;
    tryPlat(
      60 * t + (n ? 0 : e),
      60 * o + (n ? e : 0),
      n ? 2.9 : 0.7,
      n ? 0.7 : 2.9,
      1.35 + 0.4 * Math.random(),
      9407104,
      rnd(0, 3),
    );
  }
for (const t of [-30, 150]) {
  const o = riverZ(t);
  for (const e of [-8.8, -4.4, 4.4, 8.8])
    (sbox(3.4, 1.75, 3.4, mat(9071170), t, -0.625, o + e),
      band(t, o + e, 3.4, 3.4, 0.14, TRIM[0]),
      (addBox(t - 1.7, t + 1.7, o + e - 1.7, o + e + 1.7, 0.25).wet = !0));
  LOOT.push({ x: t, z: o + 4.4, y: 0.25, t: "adr", v: 0 });
}
for (const t of BR)
  for (const o of [-5, 5])
    for (const e of [-44, -16])
      Object.assign(addBox(t + o - 0.7, t + o + 0.7, e - 0.7, e + 0.7, -0.05), {
        wet: !0,
        oldSpan: !0,
      });
// puerto: botín sobre algunos contenedores apilados
// obstáculos en las aceras (fuera de los carriles y lejos de los cruces)
// muros bajos en los callejones entre edificios: atajos para despistar a la policía
// pontones para cruzar el río saltando (canal central libre para las lanchas)
// ---------- Playa Neón (norte), Playa del Sol (este), muelles e Isla Coco ----------
const coastX = (t) => {
    let o = 286;
    for (; o < 380 && !seaRaw(o, t);) o += 1;
    return o;
  },
  PX = 62,
  PZ0 = northEdge(62) - 10,
  PZ1 = northEdge(62) + 30,
  KEEP = [
    [PX, PZ0, 8],
    [20, 238, 6],
    [298, 36, 6],
    [48, -9, 6],
  ];
// zonas que la decoración deja libres
function sandOK(x, z, w, d, pad) {
  return (
    beachZone(x, z) &&
    KEEP.every(
      (k) => Math.hypot(x - k[0], z - k[1]) > k[2] + Math.max(w, d) / 2,
    ) &&
    !(Math.abs(x - PX) < 5 + w / 2 && z > PZ0 - 3) &&
    freeArea(x, z, w, d, pad)
  );
}
const SM = (t) => mat(t);
function palm(x, z) {
  if (!sandOK(x, z, 0.7, 0.7, 1)) return;
  const a = Math.random() * 6.28,
    l = 0.5 + Math.random();
  let tx = x,
    tz = z;
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    tx = x + Math.cos(a) * l * t * t;
    tz = z + Math.sin(a) * l * t * t;
    sbox(
      0.6 - 0.06 * i,
      1.45,
      0.6 - 0.06 * i,
      SM(i % 2 ? 0x8a6234 : 0x7a5530),
      tx,
      0.7 + i * 1.34,
      tz,
    );
  }
  for (let i = 0; i < 7; i++) {
    const g = new THREE.BoxGeometry(3.3, 0.14, 0.85);
    g.translate(1.6, 0, 0);
    g.rotateZ(i % 2 ? -0.42 : -0.2);
    g.rotateY((i / 7) * 6.283);
    sgeo(g, SM(i % 2 ? 0x2c9a42 : 0x3dbb57), tx, 6.85, tz);
  }
  for (let i = 0; i < 3; i++)
    sbox(
      0.36,
      0.36,
      0.36,
      SM(0x6b4a22),
      tx + Math.cos(i * 2.1) * 0.35,
      6.5,
      tz + Math.sin(i * 2.1) * 0.35,
    );
  addBox(x - 0.35, x + 0.35, z - 0.35, z + 0.35, 6).nograb = true;
}
// sombrillas, camastros y bancas de la playa: world/beach.js les da uso
const UMBRELLAS = [],
  LOUNGERS = [],
  SEABENCH = [];
function umbrella(x, z, col) {
  if (!sandOK(x, z, 1, 1, 0.3)) return;
  // la pieza fija se entierra (mismas piezas, para no mover la semilla): la animada va aparte
  UMBRELLAS.push({ x, z, col });
  sbox(0.16, 2.9, 0.16, SM(0xeeeeee), x, -60, z);
  sgeo(new THREE.ConeGeometry(2.1, 0.85, 8), SM(col), x, -60, z);
  sbox(0.3, 0.3, 0.3, SM(0xffffff), x, -60, z);
}
function lounger(x, z, col) {
  if (!sandOK(x, z, 1.1, 2.4, 0.2)) return;
  LOUNGERS.push({ x, z });
  sbox(1.1, 0.22, 2.4, SM(col), x, 0.42, z);
  sbox(1.14, 0.28, 0.2, SM(0xf5f5f5), x, 0.16, z - 0.9);
  sbox(1.14, 0.28, 0.2, SM(0xf5f5f5), x, 0.16, z + 0.9);
  const g = new THREE.BoxGeometry(1.1, 0.18, 0.95);
  g.rotateX(0.65);
  sgeo(g, SM(col), x, 0.78, z - 1.15);
  addBox(x - 0.55, x + 0.55, z - 1.2, z + 1.2, 0.55);
}
const STRAW = SM(14264668);
function hut(x, z, col, base) {
  const y = base || 0,
    H = 3.2;
  sbox(5, H, 4, SM(col), x, y + H / 2, z);
  for (const o of [-1.7, 0, 1.7])
    sbox(0.35, H - 0.3, 4.06, SM(0xfff3d6), x + o, y + H / 2 - 0.1, z);
  sbox(1.2, 2, 0.12, SM(0x4a2f1d), x, y + 1, z - 2.05);
  band(x, z, 5.35, 4.35, y + H - 0.14, STRAW);
  addBox(x - 2.5, x + 2.5, z - 2, z + 2, y + H);
  LOOT.push({ x, z, y: y + H, t: "chest", v: rnd(18, 32) * 10 });
}
function beachHut(x, z, col) {
  if (!sandOK(x + 1.2, z, 7.6, 4, 0.4)) return;
  hut(x, z, col);
  plat(x + 3.8, z, 1.8, 1.8, 1.6, 0xb98a4e, 0);
}
function tower(x, z) {
  if (!sandOK(x + 1.3, z, 5.6, 3, 0.3)) return;
  for (const a of [-1.2, 1.2])
    for (const b of [-1.2, 1.2])
      sbox(0.3, 2.95, 0.3, SM(0xf2f2f2), x + a, 1.47, z + b);
  sbox(3, 0.35, 3, SM(0xe53935), x, 3.02, z);
  band(x, z, 3, 3, 3.06, TRIM[0]);
  sbox(0.14, 2.4, 0.14, SM(0xeeeeee), x - 1.35, 4.4, z - 1.35);
  sbox(1.1, 0.65, 0.08, SM(0xff3b30), x - 0.8, 5.25, z - 1.35);
  addBox(x - 1.5, x + 1.5, z - 1.5, z + 1.5, 3.2);
  plat(x + 2.9, z, 1.8, 1.8, 1.6, 0xe0c27a, 1);
  LOOT.push({ x, z, y: 3.2, t: "chest", v: 260 });
}
function surfboard(x, z, col) {
  if (!sandOK(x, z, 0.8, 0.8, 0.2)) return;
  const g = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 8);
  g.rotateX(Math.PI / 2);
  g.scale(1, 3, 1);
  g.rotateZ(R() * 0.3);
  sgeo(g, SM(col), x, 1.15, z);
  sbox(0.1, 2.3, 0.16, SM(0xffffff), x, 1.15, z);
}
const FLAME = glow(9062938, 16756789);
function torch(x, z) {
  if (!sandOK(x, z, 0.4, 0.4, 0.3)) return;
  sbox(0.18, 2, 0.18, SM(0x6b4a2b), x, 1, z);
  sbox(0.34, 0.4, 0.34, FLAME, x, 2.2, z);
}
const UC = [16732013, 16765757, 3590616, 16732120, 8119147, 16748288];
for (let t = -140; t <= 106; t += 10)
  Math.abs(t - PX) > 8 && tryPlat(t, 225.7, 6.4, 0.6, 1.05, 14998731, 1, 0.15);
for (let t = -6; t <= 142; t += 10)
  tryPlat(285.8, t, 0.6, 6.4, 1.05, 14998731, 2, 0.15);
for (let t = -125; t <= 100; t += 25)
  Math.abs(t - PX) > 8 &&
    freeArea(t, 222.3, 3, 0.9, 0.3) &&
    (SEABENCH.push({ x: t, z: 222.3 }),
    sbox(3, 0.2, 0.9, SM(9263659), t, 0.5, 222.3),
    sbox(3, 0.7, 0.14, SM(9263659), t, 0.95, 221.9),
    addBox(t - 1.5, t + 1.5, 221.85, 222.75, 0.6));
(beachHut(-112, 238, 3582408),
  beachHut(-24, 236, 16743001),
  beachHut(34, 247, 11693017),
  beachHut(84, 235, 5025650),
  tower(-86, 247),
  tower(94, 248),
  tower(-2, 252));
for (let t = -136; t <= 108; t += 15) palm(t + 7 * R(), 229.5 + 3 * R());
for (let t = 0; t < 16; t++) {
  const o = 15 * t - 130 + 6 * R(),
    e = 236 + Math.random() * Math.max(2, northEdge(o) - 244),
    n = UC[t % 6];
  (umbrella(o, e, n),
    lounger(o - 2.2, e + 0.3, n),
    lounger(o + 2.2, e + 0.3, n));
}
for (let t = 0; t < 14; t++) {
  const t = 230 * Math.random() - 132;
  palm(t, 236 + Math.random() * Math.max(1, northEdge(t) - 243));
}
for (let t = -128; t <= 100; t += 19) torch(t, northEdge(t) - 5);
{
  const t = 6,
    o = 243;
  if (sandOK(t, o, 9, 1, 0.5)) {
    for (const e of [-4.5, 4.5])
      (sbox(0.2, 2.8, 0.2, SM(15658734), t + e, 1.4, o),
        addBox(t + e - 0.1, t + e + 0.1, o - 0.1, o + 0.1, 2.8));
    for (const e of [1.9, 2.25, 2.6]) sbox(9, 0.1, 0.06, SM(16777215), t, e, o);
  }
}
for (const [t, o] of [
  [-106, 232],
  [-104, 233],
  [40, 240],
  [41.5, 240.5],
  [-16, 232],
])
  surfboard(t, o, UC[rnd(0, 6)]);
for (const [t, o] of [
  [14, 16743001],
  [104, 3582408],
])
  beachHut(Math.min(295, coastX(t) - 12), t, o);
tower(Math.min(298, coastX(64) - 11), 64);
for (let t = -6; t <= 136; t += 11) palm(290 + 3 * R(), t + 5 * R());
for (let t = 0; t < 11; t++) {
  const o = 2 + 12 * t + 5 * R(),
    e = coastX(o) - 294;
  if (e < 5) continue;
  const n = 292 + Math.random() * (e - 3),
    a = UC[(t + 2) % 6];
  (umbrella(n, o, a), lounger(n - 2.2, o, a), lounger(n + 2.2, o, a));
}
for (let t = 4; t <= 120; t += 17) torch(coastX(t) - 5, t);
// Playa del Sol
// faro con haz giratorio nocturno
const LH = { x: coastX(88) - 8, z: 88 };
for (let t = 0; t < 7; t++)
  sgeo(
    new THREE.CylinderGeometry(1.9 - 0.16 * t, 2.05 - 0.16 * t, 2.4, 8),
    SM(t % 2 ? 15921906 : 13840175),
    LH.x,
    1.2 + 2.4 * t,
    LH.z,
  );
(sbox(1.7, 1.3, 1.7, glow(13222560, 16774048), LH.x, 17.5, LH.z),
  sgeo(new THREE.ConeGeometry(1.5, 1.3, 8), SM(9054762), LH.x, 18.8, LH.z),
  addBox(LH.x - 1.9, LH.x + 1.9, LH.z - 1.9, LH.z + 1.9, 19));
const lhM = ns(
    new THREE.MeshBasicMaterial({
      color: 16773552,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: !1,
    }),
  ),
  lhBeam = new THREE.Mesh(
    new THREE.ConeGeometry(4.5, 46, 10, 1, !0)
      .translate(0, -23, 0)
      .rotateZ(Math.PI / 2),
    lhM,
  );
(lhBeam.position.set(LH.x, 17.5, LH.z), scene.add(lhBeam));
// muelle de madera sobre el mar (tablero transitable; los bolardos impiden el paso de coches)
const LAMPG = glow(10133672, 16770720);
function deck(x0, x1, z0, z1) {
  for (let z = z0, i = 0; z < z1 - 0.01; z += 1.5, i++) {
    const d = Math.min(1.5, z1 - z);
    sbox(
      x1 - x0,
      0.35,
      d,
      SM(i % 2 ? 0x9a7248 : 0x87613c),
      (x0 + x1) / 2,
      0.125,
      z + d / 2,
    );
  }
  for (let z = z0 + 1; z < z1; z += 6)
    for (const x of [x0 + 0.5, x1 - 0.5])
      if (waterWV(x, z)) sbox(0.6, 2.7, 0.6, SM(0x5d4230), x, -1.3, z);
  addBox(x0, x1, z0, z1, 0.3).wet = true;
}
(deck(PX - 3.5, PX + 3.5, PZ0, PZ1), deck(PX - 10, PX + 10, PZ1, PZ1 + 9));
for (const t of [-2.35, 0, 2.35])
  (sbox(0.5, 1.2, 0.5, SM(3817290), PX + t, 0.6, PZ0 + 0.5),
    addBox(PX + t - 0.25, PX + t + 0.25, PZ0 + 0.25, PZ0 + 0.75, 1.2));
for (let t = PZ0 + 5; t < PZ1; t += 9)
  for (const o of [-3.3, 3.3])
    (sbox(0.14, 2.3, 0.14, SM(3817290), PX + o, 1.35, t),
      sbox(0.42, 0.34, 0.42, LAMPG, PX + o, 2.6, t));
(hut(PX - 6.6, PZ1 + 4.6, 16732043, 0.3),
  plat(PX - 2.8, PZ1 + 4.6, 1.8, 1.8, 1.9, 12159566, 0),
  sbox(0.2, 4, 0.2, SM(15658734), PX + 9.4, 2.3, PZ1 + 8.4),
  sbox(1.6, 0.9, 0.08, SM(4587504), PX + 8.6, 3.8, PZ1 + 8.4),
  deck(45.5, 50.5, -16, -10));
for (const t of [45.8, 50.2])
  (sbox(0.14, 2.1, 0.14, SM(3817290), t, 1.35, -11),
    sbox(0.42, 0.34, 0.42, LAMPG, t, 2.5, -11));
for (const [t, o] of [
  [-5, 2],
  [4, 4],
  [5, -4],
  [-3, -5],
])
  palm(ISL.x + t, ISL.z + o);
(plat(ISL.x, ISL.z, 2.4, 2.4, 1.6, 12159566, 0),
  LOOT.push({ x: ISL.x, z: ISL.z, y: 1.6, t: "chest", v: 500 }),
  torch(ISL.x + 3, ISL.z - 1));
for (const [t, o] of [
  [-124, 246],
  [-60, 243],
  [-38, 252],
  [18, 255],
  [78, 250],
  [303, 28],
  [296, 120],
])
  blocked(t, o) ||
    LOOT.push({ x: t, z: o, y: 0, t: "chest", v: 10 * rnd(8, 18) });
for (const [t, o] of [
  [-100, northEdge(-100) + 19],
  [-34, northEdge(-34) + 26],
  [12, northEdge(12) + 22],
  [90, northEdge(84) + 21],
  [coastX(30) + 17, 30],
  [coastX(80) + 22, 80],
  [-168, riverZ(-168)],
  [-200, 171],
])
  waterWV(t, o) &&
    LOOT.push({ x: t, z: o, y: WY, t: "chest", v: 10 * rnd(15, 28) });
for (let t = -120; t <= 100; t += 11)
  if (Math.abs(t - PX) > 9 && Math.abs(t - ISL.x) > 14) {
    const o = northEdge(t) + 13;
    sgeo(
      new THREE.SphereGeometry(0.5, 6, 4),
      SM(t % 2 ? 16734774 : 16777215),
      t,
      -1.15,
      o,
    );
  }
// botines en la arena y cajones a flote
// línea de boyas que marca la zona de baño
// ---------- Rompeolas en mar abierto (límite físico natural) y faros perimetrales ----------
const BWP = [],
  BEAMS = [lhBeam];
{
  const t = 240,
    o = new Float32Array(t);
  for (let e = 0; e < t; e++) {
    const n = (e / t) * 6.28318,
      a = Math.cos(n),
      s = Math.sin(n);
    for (let t = 440; t > 0; t--)
      if (!waterWV(a * t, s * t)) {
        o[e] = t;
        break;
      }
  }
  let e = Array.from({ length: t }, (e, n) => {
    let a = 0;
    for (let e = -6; e <= 6; e++) a = Math.max(a, o[(n + e + t) % t]);
    return Math.min(428, a + 47);
  });
  for (let o = 0; o < 3; o++)
    e = e.map((o, n) => {
      let a = 0;
      for (let o = -4; o <= 4; o++) a += e[(n + o + t) % t];
      return a / 9;
    });
  const n = new Float32Array(t),
    a = (o, e) => {
      const a = Math.round((Math.atan2(e, o) / 6.28318) * t),
        s = Math.hypot(o, e) + 13;
      for (let o = -5; o <= 5; o++) {
        const e = (((a + o) % t) + t) % t;
        n[e] = Math.max(n[e], s);
      }
    };
  for (let t = -150; t <= 114; t += 6)
    a(t, northEdge(clamp(t, -145, 110)) + 66);
  for (let t = -18; t <= 153; t += 6) a(coastX(clamp(t, -15, 150)) + 56, t);
  for (let a = 0; a < t; a++) {
    const s = (a / t) * 6.28318,
      r = Math.max(e[a], o[a] + 34, n[a]);
    BWP.push([Math.cos(s) * r, Math.sin(s) * r]);
  }
  const s = [];
  for (let o = 0; o < t; o++) {
    const [e, n] = BWP[o],
      [a, r] = BWP[(o + 1) % t],
      i = Math.hypot(a - e, r - n),
      c = Math.max(1, Math.ceil(i / 3.1));
    for (let t = 0; t < c; t++) {
      const o = e + ((a - e) * t) / c,
        i = n + ((r - n) * t) / c,
        gap = o < -300 && Math.abs(i) < 322, // paso abierto hacia Las Colinas
        l = gap ? {} : addBox(o - 2.5, o + 2.5, i - 2.5, i + 2.5, 1.7);
      ((l.wet = !0), (l.nograb = !0), (l.rock = !0));
      // las rocas del paso se hunden en vez de quitarse: así la ciudad se genera igual que antes
      for (let t = 0; t < 2; t++)
        s.push([
          o + 2.6 * R_(),
          i + 2.6 * R_(),
          1.5 + 1.7 * Math.random(),
          WY + 0.7 * Math.random() + (t ? -0.2 : 0.5) - (gap ? 40 : 0),
        ]);
    }
  }
  chunkInst(
    new THREE.DodecahedronGeometry(1, 0),
    ns(new THREE.MeshLambertMaterial({ color: 16777215 })),
    s.map(([t, o, e, n], a) => ({ x: t, z: o, s: e, y: n, i: a })),
    (t, o) => {
      (t.position.set(o.x, o.y, o.z),
        t.rotation.set(3 * Math.random(), 6 * Math.random(), 3 * Math.random()),
        t.scale.set(o.s, o.s * (0.65 + 0.35 * Math.random()), o.s));
    },
    (t) => [7170662, 8222573, 6053734, 9077624][t.i % 4],
  );
}
function R_() {
  return Math.random() - 0.5;
}
for (const [t, o] of [
  [88, 13840175],
  [148, 1668818],
  [207, 13840175],
  [40, 1668818],
]) {
  const [e, n] = BWP[t];
  sgeo(new THREE.CylinderGeometry(4.2, 5, 2.6, 10), SM(9276035), e, 0.2, n);
  for (let t = 0; t < 6; t++)
    sgeo(
      new THREE.CylinderGeometry(1.7 - 0.15 * t, 1.85 - 0.15 * t, 2.3, 8),
      SM(t % 2 ? o : 15921906),
      e,
      2.6 + 2.3 * t,
      n,
    );
  (sbox(1.7, 1.3, 1.7, glow(13222560, 16774048), e, 16.5, n),
    sgeo(new THREE.ConeGeometry(1.5, 1.3, 8), SM(9054762), e, 17.8, n));
  const a = addBox(e - 3.6, e + 3.6, n - 3.6, n + 3.6, 17);
  ((a.wet = !0), (a.rock = !0), (a.nograb = !0));
  const s = lhBeam.clone();
  (s.position.set(e, 16.5, n), scene.add(s), BEAMS.push(s));
}
for (let t = 22; t < RING.len; t += 31) {
  const o = ringPt(t);
  let e = -o.tz,
    n = o.tx;
  inRing(o.x + 6 * e, o.z + 6 * n) && ((e = -e), (n = -n));
  let a = 0;
  for (let t = 10; t < 34; t++) {
    const s = o.x + e * t,
      r = o.z + n * t;
    if (water(s, r) || beachZone(s, r)) {
      a = t;
      break;
    }
  }
  if (!a || a < 14 || Math.abs(o.z + 30) < 30) continue;
  const s = a - 4.2,
    r = o.x + e * s,
    i = o.z + n * s;
  if (!blocked(r, i) && freeArea(r, i, 2, 2, 0.2)) {
    sbox(0.5, 4.6, 0.5, SM(8017200), r, 2.3, i);
    for (let t = 0; t < 6; t++) {
      const o = new THREE.BoxGeometry(2.6, 0.12, 0.7);
      (o.translate(1.25, 0, 0),
        o.rotateZ(-0.32),
        o.rotateY((t / 6) * 6.283),
        sgeo(o, SM(t % 2 ? 2923074 : 4045655), r, 4.7, i));
    }
    addBox(r - 0.3, r + 0.3, i - 0.3, i + 0.3, 4.5).nograb = !0;
  }
}
// bancas y palmeras del malecón, por fuera de la autopista
// ---------- v8: paseos peatonales y Parque Extremo (sin azar: se ven igual en cada partida) ----------
const SPIN8 = [];
// rótulo legible por ambas caras
function sign8(m, x, y, z, yaw, sc) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  g.scale.set(sc, sc, 1);
  const b = m.clone();
  m.position.set(0, 0, 0.04);
  b.position.set(0, 0, -0.04);
  b.rotation.y = Math.PI;
  g.add(m, b);
  scene.add(g);
  return g;
}
{
  const t = SM0(2764612),
    o = SM0(12170180),
    e = SM0(8016438),
    n = SM0(15330805),
    a = (t, o, e, n, a, s) => {
      boxes.push(
        Object.assign(
          { x0: t - e / 2, x1: t + e / 2, z0: o - n / 2, z1: o + n / 2, h: a },
          s || {},
        ),
      );
    },
    s = (t, o, e, n, s, r, i, c = 0) => {
      (sbox(e, s, n, r, t, c + s / 2, o), a(t, o, e, n, c + s, i));
    };
  for (const a of PROM) {
    const r = a.b - a.a,
      i = glow(new THREE.Color(a.c).multiplyScalar(0.6).getHex(), a.c),
      c = glow(new THREE.Color(a.c2).multiplyScalar(0.6).getHex(), a.c2),
      l = (t, o) => (a.v ? [a.r + t, a.a + o] : [a.a + o, a.r + t]),
      f = (t, o) => (a.v ? [t, o] : [o, t]),
      p = (t, o, e, n, a, r, i, c) => {
        const [p, h] = l(t, o),
          [d, u] = f(e, n);
        s(p, h, d, u, a, r, i, c);
      },
      h = (t, o, e, n, a, s, r) => {
        const [i, c] = l(t, o),
          [p, h] = f(e, n);
        sbox(p, a, h, s, i, r, c);
      };
    for (const o of [1.4, r - 1.4]) {
      for (const e of [-8.7, -6.75, -4.15, -1.55, 1.55, 4.15, 6.75, 8.7])
        (p(e, o, 0.6, 0.6, 1, t, { nograb: !0 }),
          h(e, o, 0.66, 0.66, 0.14, i, 1.04));
      for (const e of [-7.7, 7.7])
        (p(e, o + (o < r / 2 ? 1 : -1), 0.6, 0.6, 6.2, t, { nograb: !0 }),
          h(e, o + (o < r / 2 ? 1 : -1), 0.2, 0.68, 5.6, c, 3.1));
      (h(0, o + (o < r / 2 ? 1 : -1), 16, 0.5, 0.5, t, 6.35),
        h(0, o + (o < r / 2 ? 1 : -1), 15.4, 0.56, 0.12, i, 6));
      const [e, n] = l(0, o + (o < r / 2 ? 1 : -1));
      sign8(
        new THREE.Mesh(
          sgG,
          mkSign(
            a.n
              .replace(/^\S+\s/, "")
              .toUpperCase()
              .replace("PATIO DE CONTENEDORES", "CONTENEDORES")
              .replace("PASEO DE LAS LUCES", "LAS LUCES")
              .replace("PLAZA HOLOGRÁFICA", "HOLOPLAZA")
              .replace("MERCADO LINTERNA", "LINTERNAS"),
            "#" + a.c.toString(16).padStart(6, "0"),
          ),
        ),
        e,
        7.6,
        n,
        a.v ? 0 : Math.PI / 2,
        1.2,
      );
    }
    if ("luces" == a.id) {
      for (let t = 6; t < r - 5; t += 5.4)
        for (let o = 0; o < 9; o++)
          h(
            1.75 * o - 7,
            t,
            0.28,
            0.28,
            0.34,
            o % 2 ? i : c,
            5.3 - 0.8 * Math.sin((o / 8) * Math.PI),
          );
      for (const o of [9, 35])
        for (const e of [-6.4, 6.4])
          (p(e, o, 0.7, 0.7, 4.6, t, { nograb: !0 }),
            h(e, o, 0.8, 0.8, 0.3, c, 4.75),
            h(e, o, 0.76, 0.76, 0.12, i, 2.4));
      (p(0, 22, 6, 6, 0.55, o), h(0, 22, 6.2, 6.2, 0.12, i, 0.58));
      for (const [t, e] of [
        [-5.4, 15],
        [5.4, 29],
        [-5.4, 29],
        [5.4, 15],
      ])
        (p(t, e, 2.2, 1, 0.95, o, { nograb: !0 }),
          h(t, e, 2, 0.8, 0.45, SM0(3054154), 1.15));
    } else if ("conte" == a.id) {
      const o = [13840175, 1668818, 16361509, 3046706, 9315498];
      let e = 0;
      for (const [t, n, a] of [
        [-5.3, 10, 1],
        [-5.3, 16.6, 2],
        [5.3, 13, 2],
        [5.3, 19.6, 1],
        [-5.3, 28, 1],
        [5.3, 30, 1],
        [5.3, 36, 2],
        [-5.3, 34.6, 3],
      ]) {
        for (let s = 0; s < a; s++)
          p(
            t,
            n,
            4,
            6,
            2.5,
            SM0(o[e++ % 5]),
            s < a - 1 ? { nograb: !0 } : void 0,
            2.5 * s,
          );
        h(t, n, 4.1, 0.14, 0.12, i, 2.5 * a + 0.02);
      }
      for (const t of [-7.4, 7.4])
        p(t, 22.5, 0.8, 0.8, 19, SM0(16757504), { nograb: !0 });
      (h(0, 22.5, 19, 1.2, 1.1, SM0(16757504), 19.4),
        h(3, 22.5, 0.2, 0.2, 6, t, 15.9),
        h(3, 22.5, 2.8, 4, 1.8, SM0(1668818), 12.2));
      for (const t of [-7.4, 7.4]) h(t, 22.5, 0.95, 0.95, 0.35, c, 20.1);
    } else if ("mercado" == a.id) {
      const o = [13840175, 16765757, 2533018, 16732120, 2001125, 16742943];
      let a = 0;
      for (let s = 8.5; s < r - 7; s += 6.2)
        for (const r of [-1, 1]) {
          const i = 5.5 * r;
          (p(i, s, 1.5, 3.8, 1.2, e, { nograb: !0 }),
            h(i, s, 1.7, 4, 0.12, n, 1.26));
          for (const o of [-1.8, 1.8])
            h(i + 1.1 * r, s + o, 0.18, 0.18, 3.2, t, 1.6);
          h(i + 0.15 * r, s, 3, 4.4, 0.24, SM0(o[a++ % 6]), 3.3);
          for (let t = 0; t < 4; t++)
            h(
              i - 0.1 * r,
              s - 1.4 + 0.93 * t,
              0.4,
              0.4,
              0.34,
              SM0([16742943, 8257418, 16765757, 16734810][(a + t) % 4]),
              1.48,
            );
        }
      for (let t = 6; t < r - 5; t += 4)
        for (let o = 0; o < 5; o++)
          h(
            1.6 * o - 3.2,
            t,
            0.55,
            0.55,
            0.7,
            o % 2 ? i : c,
            4.7 - 0.5 * Math.sin((o / 4) * Math.PI),
          );
    } else {
      const [n, r] = l(0, 22);
      for (let t = 0; t < 8; t++) {
        const e = (t / 8) * 6.2832;
        s(n + 3.3 * Math.cos(e), r + 3.3 * Math.sin(e), 1.5, 1.5, 0.7, o);
      }
      (sbox(5, 0.16, 5, glow(2785178, 8382975), n, 0.16, r),
        s(n, r, 1.2, 1.2, 3.4, t, { nograb: !0 }));
      const c = new THREE.Group();
      c.position.set(n, 8.4, r);
      const f = (t) =>
        new THREE.MeshBasicMaterial({
          color: t,
          wireframe: !0,
          transparent: !0,
          opacity: 0.85,
          fog: !1,
        });
      (c.add(
        new THREE.Mesh(new THREE.IcosahedronGeometry(2.7, 0), f(a.c2)),
        new THREE.Mesh(
          new THREE.TorusGeometry(4, 0.14, 6, 28),
          new THREE.MeshBasicMaterial({ color: a.c, fog: !1 }),
        ),
        new THREE.Mesh(new THREE.OctahedronGeometry(1.3), f(16732120)),
      ),
        scene.add(c),
        SPIN8.push(c));
      for (const o of [10, 34])
        for (const n of [-5.6, 5.6])
          (p(n, o, 1, 3.4, 0.75, e),
            p(
              n + (n < 0 ? -1.3 : 1.3),
              o + (o < 22 ? 3 : -3),
              0.7,
              0.7,
              3.8,
              t,
              { nograb: !0 },
            ),
            h(
              n + (n < 0 ? -1.3 : 1.3),
              o + (o < 22 ? 3 : -3),
              0.85,
              0.85,
              0.35,
              i,
              3.95,
            ));
    }
  }
  const r = STUNT.x,
    i = STUNT.z,
    c = glow(10104708, 16732120),
    l = glow(2794906, 4587504);
  for (const [t, o, e, n] of [
    [r - 5, i - 12, Math.PI / 2, !1],
    [r - 3, i, Math.PI / 2, !0],
    [r + 5, i + 13, -Math.PI / 2, !1],
  ]) {
    const a = box(6, 0.5, 12, n ? 9055202 : 16757504, t, 0.6, o);
    ((a.rotation.order = "YXZ"),
      a.rotation.set(-0.22, e, 0),
      RP.push({ x: t, z: o, mega: n, fix: !0, fyaw: e, m: a }));
    for (const e of [-3.3, 3.3])
      sbox(11, 0.12, 0.18, n ? c : l, t, 0.12, o + e);
  }
  for (const [o, e] of [
    [-19, -19],
    [19, -19],
    [-19, 19],
    [19, 19],
  ])
    (s(r + o, i + e, 0.5, 0.5, 7, t, { nograb: !0 }),
      sbox(0.8, 0.5, 0.8, l, r + o, 7.2, i + e));
  for (const [t, o] of [
    [13, -6.2],
    [15.5, 6.6],
    [-16, 6.6],
    [-14, -18],
  ]) {
    for (let e = 0; e < 3; e++)
      sgeo(
        new THREE.CylinderGeometry(0.75, 0.75, 0.42, 10),
        SM0(e % 2 ? 13840175 : 1513244),
        r + t,
        0.22 + 0.43 * e,
        i + o,
      );
    a(r + t, i + o, 1.5, 1.5, 1.3, { nograb: !0 });
  }
  s(r + 17, i - 18, 1.6, 1.6, 17, t, { nograb: !0 });
  for (let t = 4; t < 17; t += 4) sbox(1.75, 0.25, 1.75, c, r + 17, t, i - 18);
  const f = new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.28, 6, 30),
    new THREE.MeshBasicMaterial({ color: 16765757, fog: !1 }),
  );
  (f.position.set(r + 9, 6.2, i), (f.rotation.y = Math.PI / 2), scene.add(f));
  const p = new THREE.Mesh(sgG, mkSign("EXTREMO", "#ff4fd8"));
  SPIN8.push(sign8(p, r + 17, 18.4, i - 18, Math.PI / 4, 1.5));
}
flushBatch();
// farolas (instanciadas) con charcos de luz nocturnos
const poolTx = mkTx((t) => {
    for (let o = 0; o < 32; o += 2)
      for (let e = 0; e < 32; e += 2) {
        const n = Math.hypot(e - 15, o - 15) / 16,
          a = Math.max(0, 1 - n);
        ((t.fillStyle = "rgba(255,214,140," + (a * a).toFixed(3) + ")"),
          t.fillRect(e, o, 2, 2));
      }
  }),
  poolM = ns(
    new THREE.MeshBasicMaterial({
      map: poolTx,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      fog: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  );
let lampPools;
{
  const t = [],
    o = (t, o) => !blocked(t, o) && ringDist(t, o) > 7.3 && !rbAt(t, o, 0.3);
  for (const e of RL)
    for (let n = -300; n <= 300; n += 60)
      (isRoad(e, n) && o(e + 7.8, n) && t.push([e + 7.8, n, -1, 0]),
        -30 != e &&
          isRoad(n, e) &&
          o(n, e + 7.8) &&
          t.push([n, e + 7.8, 0, -1]));
  for (let o = 9; o < RING.len; o += 27) {
    const e = ringPt(o);
    let n = -e.tz,
      a = e.tx;
    inRing(e.x + 6 * n, e.z + 6 * a) && ((n = -n), (a = -a));
    const s = e.x + 8.3 * n,
      r = e.z + 8.3 * a;
    blocked(s, r) || zoneN(s, r) || zoneE(s, r) || t.push([s, r, -n, -a]);
  }
  for (let o = -138; o <= 108; o += 22)
    Math.abs(o - PX) > 6 && !blocked(o, 220) && t.push([o, 220, 0, 1]);
  for (let o = -2; o <= 140; o += 22) blocked(280, o) || t.push([280, o, 1, 0]);
  const e = (o, e) => {
      const n = new THREE.InstancedMesh(o, e, t.length);
      return ((n.frustumCulled = !1), scene.add(n), n);
    },
    n = e(new THREE.BoxGeometry(0.22, 6, 0.22), mat(3817290)),
    a = e(new THREE.BoxGeometry(1, 0.28, 0.6), glow(9080729, 16770720));
  lampPools = e(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), poolM);
  const s = new THREE.Object3D();
  t.forEach(([t, o, e, r], i) => {
    ((s.rotation.y = Math.atan2(-r, e)),
      s.position.set(t, 3, o),
      s.updateMatrix(),
      n.setMatrixAt(i, s.matrix),
      s.position.set(t + 0.5 * e, 6, o + 0.5 * r),
      s.updateMatrix(),
      a.setMatrixAt(i, s.matrix),
      s.position.set(t + 2.4 * e, 0.09, o + 2.4 * r),
      s.updateMatrix(),
      lampPools.setMatrixAt(i, s.matrix));
  });
}
// estrellas y luz que acompaña a la protagonista de noche
const starM = new THREE.PointsMaterial({
    color: 16777215,
    size: 1.4,
    sizeAttenuation: !1,
    fog: !1,
    transparent: !0,
    opacity: 0,
    depthWrite: !1,
  }),
  starP = (() => {
    const t = [];
    for (let o = 0; o < 360; o++) {
      const o = 6.283 * Math.random(),
        e = 0.08 + 1.4 * Math.random();
      t.push(
        Math.cos(o) * Math.cos(e) * 800,
        800 * Math.sin(e),
        Math.sin(o) * Math.cos(e) * 800,
      );
    }
    const o = new THREE.BufferGeometry();
    o.setAttribute("position", new THREE.Float32BufferAttribute(t, 3));
    const e = new THREE.Points(o, starM);
    return ((e.frustumCulled = !1), scene.add(e), e);
  })(),
  pLight = new THREE.PointLight(16769712, 0, 28, 1.6);
scene.add(pLight);
// ---------- v6: Laguna Neón (malecón, rueda de la fortuna, mercado nocturno e isla escenario) ----------
const LAG = {
    x: -200,
    z: 170,
    wx: -153,
    wz: 212,
    wa: 0,
    walk: [],
    G: new THREE.Group(),
    wheel: null,
    cabs: [],
    jets: [],
    lant: null,
    lpos: [],
    halo: [],
  },
  nearLag = (t, o, e) => Math.hypot(t - LAG.x, o - LAG.z) < e;
{
  const t = LAG,
    o = glow(3127466, 4587504),
    e = glow(14246559, 16732120),
    n = glow(15251502, 16770906),
    a = glow(12568272, 16777215),
    s = SM(10119999),
    r = SM(2962240),
    i = (t, o, e) => !water(t, o) && !isRoad(t, o) && !overlaps(t, o, e, 0);
  for (let o = 0; o < 120; o++) {
    const e = (o / 120) * 6.2832,
      n = t.x + 47 * Math.cos(e),
      a = t.z + 47 * Math.sin(e);
    if (
      water(n, a) ||
      isRoad(n, a) ||
      water(t.x + 49 * Math.cos(e), t.z + 49 * Math.sin(e))
    )
      continue;
    const r = new THREE.BoxGeometry(4.2, 0.1, 2.55);
    (r.rotateY(-e),
      sgeo(r, o % 2 ? s : SM(9067830), n, 0.06 + (o % 2) * 0.004, a),
      i(n, a, 1.7) && t.walk.push({ x: n, z: a, i: o, a: e }));
  }
  const c = [];
  for (const a of t.walk) {
    if (a.i % 6) continue;
    const s = t.x + 49.4 * Math.cos(a.a),
      l = t.z + 49.4 * Math.sin(a.a);
    i(s, l, 0.4) &&
      (sbox(0.22, 3.8, 0.22, r, s, 1.9, l),
      sgeo(
        new THREE.SphereGeometry(0.38, 8, 6),
        [o, e, n][(a.i / 6) % 3],
        s,
        4,
        l,
      ),
      c.push({ x: s, z: l, i: a.i }));
  }
  for (let t = 1; t < c.length; t++) {
    const a = c[t - 1],
      s = c[t];
    if (!(s.i - a.i > 6))
      for (let t = 0.12; t < 0.95; t += 0.12)
        sbox(
          0.14,
          0.14,
          0.14,
          [n, e, o][Math.round(8 * t) % 3],
          a.x + (s.x - a.x) * t,
          3.75 - 0.55 * Math.sin(3.1416 * t),
          a.z + (s.z - a.z) * t,
        );
  }
  sbox(11, 0.35, 3.6, s, t.x + 39.5, 0.075, t.z);
  for (const e of [-1.65, 1.65])
    sbox(11, 0.08, 0.14, o, t.x + 39.5, 0.29, t.z + e);
  for (const o of [35, 39.5, 44])
    for (const e of [-1.6, 1.6])
      sbox(0.4, 1.8, 0.4, r, t.x + o, -0.75, t.z + e);
  ((addBox(t.x + 34, t.x + 45, t.z - 1.8, t.z + 1.8, 0.25).wet = !0),
    sgeo(
      new THREE.CylinderGeometry(9, 9.4, 1.9, 20),
      SM(4869990),
      t.x,
      -0.7,
      t.z,
    ),
    sgeo(
      new THREE.CylinderGeometry(8.4, 8.4, 0.08, 20),
      SM(7166604),
      t.x,
      0.24,
      t.z,
    ));
  for (const [n, a] of [
    [8.8, o],
    [5.4, e],
  ]) {
    const o = new THREE.TorusGeometry(n, 0.14, 5, 40);
    (o.rotateX(Math.PI / 2), sgeo(o, a, t.x, 0.3, t.z));
  }
  for (let o = -8; o < 8; o += 2) {
    const e = Math.sqrt(81 - Math.pow(Math.abs(o + 1), 2));
    addBox(t.x - e, t.x + e, t.z + o, t.z + o + 2, 0.25).wet = !0;
  }
  (sgeo(
    new THREE.CylinderGeometry(2.1, 2.4, 0.7, 12),
    SM(9278376),
    t.x,
    0.6,
    t.z,
  ),
    sgeo(new THREE.CylinderGeometry(1.75, 1.75, 0.1, 12), o, t.x, 0.97, t.z),
    (addBox(t.x - 1.6, t.x + 1.6, t.z - 1.6, t.z + 1.6, 0.95).nograb = !0),
    sbox(0.5, 3.2, 0.5, SM(9278376), t.x, 2.4, t.z),
    sgeo(new THREE.OctahedronGeometry(0.7), e, t.x, 4.6, t.z));
  for (let e = 0; e < 4; e++) {
    const a = 1.5708 * e + 0.785,
      s = t.x + 7.6 * Math.cos(a),
      i = t.z + 7.6 * Math.sin(a);
    (sbox(0.3, 4.6, 0.3, r, s, 2.5, i),
      sgeo(new THREE.OctahedronGeometry(0.45), e % 2 ? o : n, s, 5.1, i));
  }
  const l = [
    [13840175, "TACOS", "#ffd33d"],
    [1668818, "ELOTES", "#45fff0"],
    [9315498, "ARCADE", "#ff4fd8"],
    [3046706, "AGUAS", "#7dff8a"],
    [16088064, "RAMEN", "#ff6a4a"],
  ];
  let f = 0;
  for (const o of t.walk) {
    if (f >= 5) break;
    if (o.i % 5 != 2) continue;
    const e = t.x + 54 * Math.cos(o.a),
      s = t.z + 54 * Math.sin(o.a);
    if (
      !i(e, s, 2.6) ||
      Math.hypot(e - t.wx, s - t.wz) < 15 ||
      t.halo.some((t) => Math.hypot(t.x - e, t.z - s) < 7)
    )
      continue;
    const [c, p, h] = l[f++];
    (t.halo.push({ x: e, z: s }),
      sbox(3.2, 1.15, 3.2, SM(7162931), e, 0.58, s));
    for (const t of [-1.5, 1.5])
      for (const o of [-1.5, 1.5]) sbox(0.14, 2.6, 0.14, r, e + t, 1.3, s + o);
    for (let t = 0; t < 6; t++)
      sbox(0.62, 0.2, 3.9, t % 2 ? a : SM(c), e - 1.55 + 0.62 * t, 2.75, s);
    (sbox(3.3, 0.12, 3.3, n, e, 1.2, s),
      (addBox(e - 1.7, e + 1.7, s - 1.7, s + 1.7, 2.85).nograb = !0));
    const d = mkSign(p, h);
    for (const [t, o] of [
      [1.99, 0],
      [-1.99, Math.PI],
    ]) {
      const n = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), d);
      (n.position.set(e, 3.35, s + t), (n.rotation.y = o), scene.add(n));
    }
  }
  {
    const s = Math.atan2(t.x - t.wx, t.z - t.wz),
      i = 9,
      c = 11.2,
      l = t.G;
    ((t.wa = s),
      l.position.set(t.wx, 0, t.wz),
      (l.rotation.y = s),
      scene.add(l));
    const f = new THREE.Group();
    ((f.position.y = c), l.add(f), (t.wheel = f));
    const p = (t, o, e, n, a, s) => {
      const r = new THREE.Mesh(t, o);
      return (r.position.set(e, n, a), (s || f).add(r), r);
    };
    for (const t of [-0.8, 0.8])
      (p(new THREE.TorusGeometry(i, 0.16, 5, 48), t > 0 ? e : o, 0, 0, t),
        p(new THREE.TorusGeometry(0.55 * i, 0.1, 4, 32), n, 0, 0, t));
    const h = new THREE.BoxGeometry(0.14, 2 * i, 0.14),
      d = new THREE.BoxGeometry(0.18, 0.18, 1.7);
    for (let t = 0; t < 4; t++)
      for (const o of [-0.8, 0.8])
        p(h, a, 0, 0, o).rotation.z = (t * Math.PI) / 4;
    p(new THREE.CylinderGeometry(0.8, 0.8, 2.2, 10), n, 0, 0, 0).rotation.x =
      Math.PI / 2;
    const u = new THREE.BoxGeometry(1.7, 1.25, 1.25),
      m = new THREE.BoxGeometry(1.95, 0.2, 1.45);
    for (let n = 0; n < 8; n++) {
      const s = (n * Math.PI) / 4;
      p(d, a, Math.cos(s) * i, Math.sin(s) * i, 0);
      const r = new THREE.Group();
      (f.add(r),
        (r.userData.a = s),
        r.position.set(Math.cos(s) * i, Math.sin(s) * i, 0),
        p(
          u,
          mat([13840175, 1668818, 16361509, 9315498][n % 4]),
          0,
          -0.95,
          0,
          r,
        ),
        p(m, n % 2 ? o : e, 0, -0.28, 0, r),
        t.cabs.push(r));
    }
    for (const t of [-1, 1])
      for (const o of [-1.5, 1.5])
        p(
          new THREE.BoxGeometry(0.4, 12.4, 0.4),
          r,
          2.6 * t,
          5.6,
          o,
          l,
        ).rotation.z = 0.43 * t;
    (p(new THREE.BoxGeometry(8.4, 0.35, 3.8), r, 0, 0.18, 0, l),
      p(new THREE.BoxGeometry(0.5, 0.5, 3.4), r, 0, c, 0, l));
    const x = Math.cos(s),
      M = Math.sin(s);
    for (const o of [-5, 5]) {
      const e = t.wx + x * o,
        n = t.wz - M * o;
      addBox(e - 1.1, e + 1.1, n - 1.1, n + 1.1, 3.2).nograb = !0;
    }
  }
  {
    const o = new THREE.MeshBasicMaterial({
        color: 10483455,
        transparent: !0,
        opacity: 0.55,
        depthWrite: !1,
      }),
      e = new THREE.ConeGeometry(0.22, 1, 6);
    e.translate(0, 0.5, 0);
    for (let n = 0; n < 6; n++) {
      const a = (n / 6) * 6.2832,
        s = new THREE.Mesh(e, o);
      (s.position.set(t.x + 1.25 * Math.cos(a), 1, t.z + 1.25 * Math.sin(a)),
        scene.add(s),
        t.jets.push(s));
    }
    for (let o = 0; o < 26; o++) {
      const e = 2.39996 * o,
        n = 12 + ((7 * o) % 9) + (o % 2 ? 19 : 0);
      t.lpos.push({
        x: t.x + Math.cos(e) * n,
        z: t.z + Math.sin(e) * n,
        p: 1.7 * o,
      });
    }
    ((t.lant = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.34),
      glow(14262874, 16761962),
      t.lpos.length,
    )),
      (t.lant.frustumCulled = !1),
      scene.add(t.lant));
  }
  flushBatch();
}
const lagO = new THREE.Object3D();
function lakeUpdate(dt) {
  const L = LAG,
    near = Math.hypot(L.x - cam.position.x, L.z - cam.position.z) < 290;
  L.G.visible = near;
  L.lant.visible = near;
  for (const j of L.jets) j.visible = near;
  if (!near) return;
  L.wheel.rotation.z += dt * 0.16;
  for (const c of L.cabs) c.rotation.z = -L.wheel.rotation.z;
  L.jets.forEach((j, i) =>
    j.scale.set(1, 1.5 + Math.sin(tm * 3.1 + i * 1.05) * 0.9, 1),
  );
  L.lpos.forEach((q, i) => {
    lagO.position.set(
      q.x + Math.sin(tm * 0.3 + q.p) * 0.8,
      WY + 0.45 + Math.sin(tm * 1.8 + q.p) * 0.12,
      q.z + Math.cos(tm * 0.27 + q.p) * 0.8,
    );
    lagO.rotation.y = tm + q.p;
    lagO.updateMatrix();
    L.lant.setMatrixAt(i, lagO.matrix);
  });
  L.lant.instanceMatrix.needsUpdate = true;
}
// ---------- Ciclo día / atardecer / noche ----------
// [t, cielo, nieblaCerca, nieblaLejos, hemiCielo, hemiSuelo, hemiInt, sol, solInt, noche, alturaSol]
const DAY = [
    10465480, 120, 880, 16777215, 5596757, 0.85, 16773328, 0.7, 0, 100,
  ],
  NIGHT = [856627, 70, 540, 8557280, 2761796, 0.56, 9412863, 0.26, 1, 80],
  KF = [
    [0, ...DAY],
    [0.38, ...DAY],
    [
      0.47, 14712924, 100, 700, 16763304, 4864597, 0.68, 16747069, 0.78, 0.35,
      34,
    ],
    [0.57, ...NIGHT],
    [0.85, ...NIGHT],
    [
      0.93, 13209256, 100, 700, 15253720, 4210778, 0.66, 16756864, 0.55, 0.35,
      34,
    ],
    [1, ...DAY],
  ];
let tod = 0.06,
  todTo = null,
  night = 0,
  FK = [1, 1, 1, 1, 0];
// niebla cerca/lejos, hemisferio, sol y relleno según el estilo
const CA = new THREE.Color(),
  CB = new THREE.Color(),
  SEAN = new THREE.Color(3753340),
  WHITE = new THREE.Color(16777215);
function nextPhase() {
  const t = null === todTo ? tod : todTo;
  ((todTo = [0.47, 0.62, 0.93, 0.05].find((o) => o > t + 0.005)),
    void 0 === todTo && (todTo = 0.05),
    msg(
      todTo < 0.2
        ? "Amanece: día"
        : todTo < 0.55
          ? "Atardecer"
          : todTo < 0.9
            ? "Noche"
            : "Madrugada",
      1200,
    ));
}
function dayUpdate(dt) {
  if (todTo !== null) {
    const rem = (todTo - tod + 1) % 1,
      st = 0.14 * dt;
    if (rem <= st) {
      tod = todTo;
      todTo = null;
    } else tod = (tod + st) % 1;
  } else tod = (tod + dt / 320) % 1;
  let i = 0;
  while (i < KF.length - 2 && tod >= KF[i + 1][0]) i++;
  const a = KF[i],
    b = KF[i + 1],
    u = (tod - a[0]) / (b[0] - a[0]),
    L = (n) => a[n] + (b[n] - a[n]) * u,
    C = (n, out) => out.setHex(a[n]).lerp(CB.setHex(b[n]), u);
  C(1, scene.background);
  scene.fog.color.copy(scene.background);
  scene.fog.near = L(2) * FK[0];
  scene.fog.far = L(3) * FK[1];
  C(4, hemi.color);
  C(5, hemi.groundColor);
  hemi.intensity = L(6);
  C(7, sun.color);
  sun.intensity = L(8);
  night = L(9);
  sun.position.set(60, L(10), 40);
  hemi.intensity *= FK[2];
  sun.intensity *= FK[3];
  fillL.intensity = FK[4] * (1 - night * 0.45);
  for (const m of NB) m.emissiveIntensity = night * 0.9;
  for (const g of GLOW) g.m.color.copy(g.d).lerp(g.n, night);
  seaM.material.color.copy(WHITE).lerp(SEAN, night);
  foamM.material.color.copy(seaM.material.color);
  poolM.opacity = night * 0.5;
  lampPools.visible = night > 0.05;
  starM.opacity = Math.max(0, night - 0.35) * 1.4;
  beamM.opacity = night * 0.42;
  mat(0xffffcc).emissive.setHex(0xffffcc).multiplyScalar(night);
  mat(0xff2222)
    .emissive.setHex(0xff2222)
    .multiplyScalar(night * 0.8);
  pLight.intensity = night * 0.85;
  for (const o of cars) o.beam.visible = night > 0.15 && !o.dead;
  for (const o of BOATS) o.beam.visible = night > 0.15 && !o.dead;
  lhM.opacity = night * 0.17;
  for (let i = 0; i < BEAMS.length; i++) {
    BEAMS[i].visible = night > 0.05;
    BEAMS[i].rotation.y = tm * 0.7 + i * 1.9;
  }
  wkM.color.copy(WHITE).lerp(SEAN, night * 0.7);
  if (typeof skyApply == "function" && ATMOS) skyApply();
}
// ---------- Efectos: humo/chispas y marcas de derrape ----------
const PT = [],
  pg = new THREE.SphereGeometry(0.2, 5, 4),
  pm = {
    s: new THREE.MeshBasicMaterial({ color: 10066329 }),
    f: new THREE.MeshBasicMaterial({ color: 16763955 }),
    d: new THREE.MeshBasicMaterial({ color: 9268835 }),
    n: new THREE.MeshBasicMaterial({ color: 4905215 }),
    o: new THREE.MeshBasicMaterial({ color: 16738842 }),
    w: new THREE.MeshBasicMaterial({ color: 13352868 }),
    b: new THREE.MeshBasicMaterial({ color: 14263584 }),
    a: new THREE.MeshBasicMaterial({ color: 14677759 }),
  },
  WK = [],
  wkG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  wkM = ns(
    new THREE.MeshBasicMaterial({
      color: 16777215,
      transparent: !0,
      opacity: 0.42,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
  );
for (let t = 0; t < 150; t++) {
  const t = new THREE.Mesh(wkG, wkM);
  ((t.visible = !1),
    scene.add(t),
    WK.push({ m: t, l: 0, ml: 1, w: 1, d: 1, gr: 1 }));
}
let wki = 0;
function wake(x, z, h, w, d, l, gr) {
  const q = WK[(wki = (wki + 1) % WK.length)];
  q.m.position.set(
    x,
    WY +
      0.13 +
      (wki % 7) * 0.004 +
      (typeof waveH == "function" && seaAmp > 0.075 ? waveH(x, z, tm) : 0),
    z,
  );
  q.m.rotation.y = h;
  q.l = q.ml = l;
  q.w = w;
  q.d = d;
  q.gr = gr || 1;
  q.m.visible = true;
}
function wakeUpdate(dt) {
  for (const q of WK) {
    if (q.l <= 0) continue;
    q.l -= dt;
    if (q.l <= 0) {
      q.m.visible = false;
      continue;
    }
    const u = 1 - q.l / q.ml,
      k2 = u < 0.7 ? 1 : (1 - u) / 0.3;
    q.m.scale.set(q.w * (1 + u * q.gr) * k2, 1, q.d * k2);
  }
}
function spray(x, z, n, sp, up) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = Math.random() * sp;
    puff(
      x + Math.cos(a) * 0.4,
      WY + 0.25,
      z + Math.sin(a) * 0.4,
      Math.cos(a) * v,
      1.5 + Math.random() * up,
      Math.sin(a) * v,
      0.35 + Math.random() * 0.35,
      "a",
      0.5 + Math.random() * 0.7,
    );
  }
}
for (let t = 0; t < 220; t++) {
  const t = new THREE.Mesh(pg, pm.s);
  ((t.visible = !1),
    scene.add(t),
    PT.push({ m: t, l: 0, ml: 1, vx: 0, vy: 0, vz: 0, g: 0, sc: 1, k: "s" }));
}
let pi = 0;
function puff(x, y, z, vx, vy, vz, l, k, sc) {
  const p = PT[(pi = (pi + 1) % PT.length)];
  p.m.material = pm[k];
  p.m.position.set(x, y, z);
  p.vx = vx;
  p.vy = vy;
  p.vz = vz;
  p.l = p.ml = l;
  p.g = k == "s" || k == "n" || k == "w" ? 0 : k == "a" ? -15 : -12;
  p.sc = sc || 1;
  p.k = k;
  p.m.visible = true;
}
const SK = [],
  sg = new THREE.PlaneGeometry(0.35, 1).rotateX(-Math.PI / 2),
  smt = new THREE.MeshBasicMaterial({
    color: 657930,
    transparent: !0,
    opacity: 0.55,
    depthWrite: !1,
  });
for (let t = 0; t < 280; t++) {
  const t = new THREE.Mesh(sg, smt);
  ((t.visible = !1), scene.add(t), SK.push(t));
}
let si = 0;
function skid(x, z, h) {
  const m = SK[(si = (si + 1) % SK.length)];
  m.position.set(x, spanAt(x, z) + 0.1, z);
  m.rotation.y = h;
  m.visible = true;
}
function sparks(x, z, n) {
  for (let i = 0; i < n; i++)
    puff(x, 1, z, R() * 9, Math.random() * 4, R() * 9, 0.5, "f", 1);
}
// audio procedural (Web Audio): se activa con la primera tecla o toque
let ac,
  AG,
  NZ,
  skF,
  skG,
  siO,
  siL,
  siG,
  moA,
  moB,
  wvG,
  wvN = 0,
  wvK = 0,
  muted = !1,
  gesture = !1;
function sfxHorn() {
  tone(233, 228, 0.45, "square", 0.035);
  tone(294, 288, 0.45, "square", 0.03);
}
function audio() {
  if (!gesture) return null;
  try {
    if (!ac) {
      ((ac = new (window.AudioContext || window.webkitAudioContext)()),
        (AG = ac.createGain())); // AG = canal de efectos
      {
        const t = ac.createDynamicsCompressor();
        ((t.threshold.value = -14),
          (t.knee.value = 18),
          (t.ratio.value = 5),
          (t.attack.value = 0.004),
          (t.release.value = 0.2),
          MIXER.build(t),
          t.connect(ac.destination));
      }
      NZ = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const t = NZ.getChannelData(0);
      for (let o = 0; o < t.length; o++) t[o] = 2 * Math.random() - 1;
      const o = ac.createBufferSource();
      ((o.buffer = NZ),
        (o.loop = !0),
        (skF = ac.createBiquadFilter()),
        (skF.type = "bandpass"),
        (skF.Q.value = 9),
        (skF.frequency.value = 1300),
        (skG = ac.createGain()),
        (skG.gain.value = 0),
        o.connect(skF),
        skF.connect(skG),
        skG.connect(AG),
        o.start(),
        (siO = ac.createOscillator()),
        (siO.type = "triangle"),
        (siO.frequency.value = 760),
        (siL = ac.createOscillator()),
        (siL.frequency.value = 0.8));
      const e = ac.createGain();
      ((e.gain.value = 210),
        siL.connect(e),
        e.connect(siO.frequency),
        (siG = ac.createGain()),
        (siG.gain.value = 0),
        siO.connect(siG),
        siG.connect(AG),
        siO.start(),
        siL.start());
      const n = () => {
        const t = ac.createOscillator(),
          o = ac.createBiquadFilter(),
          e = ac.createGain(),
          n = ac.createOscillator(),
          a = ac.createGain();
        return (
          (t.type = "sawtooth"),
          (t.frequency.value = 60),
          (o.type = "lowpass"),
          (o.frequency.value = 420),
          (e.gain.value = 0),
          (n.frequency.value = 23),
          (a.gain.value = 9),
          n.connect(a),
          a.connect(t.frequency),
          t.connect(o),
          o.connect(e),
          e.connect(AG),
          t.start(),
          n.start(),
          { o: t, f: o, g: e }
        );
      };
      ((moA = n()), (moB = n()));
      const a = ac.createBufferSource();
      ((a.buffer = NZ), (a.loop = !0));
      const s = ac.createBiquadFilter();
      ((s.type = "lowpass"),
        (s.frequency.value = 480),
        (wvG = ac.createGain()),
        (wvG.gain.value = 0),
        a.connect(s),
        s.connect(wvG),
        wvG.connect(AG),
        a.start(),
        audioBuild());
    }
    return (
      "suspended" != ac.state || document.hidden || ac.resume(),
      MIXER.settle(),
      "running" == ac.state ? ac : null
    );
  } catch (t) {
    return null;
  }
}
// tope de efectos sueltos a la vez: con choques y disparos juntos no se satura el audio
const SFXQ = [],
  SFXMAX = 28;
function sfxRoom(d) {
  const t = ac.currentTime;
  for (let i = SFXQ.length - 1; i >= 0; i--)
    if (SFXQ[i] <= t || SFXQ[i] > t + 8) SFXQ.splice(i, 1);
  if (SFXQ.length >= SFXMAX) return false;
  SFXQ.push(t + d);
  return true;
}
function tone(f0, f1, d, type, v, pan) {
  if (!audio() || !sfxRoom(d)) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  o.type = type || "square";
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  g.gain.setValueAtTime(v || 0.05, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(panOut(pan));
  o.start(t);
  o.stop(t + d);
}
function panOut(p) {
  if (!p || !ac.createStereoPanner) return AG;
  const q = ac.createStereoPanner();
  q.pan.value = p;
  q.connect(AG);
  return q;
}
function noise(d, freq, v, type, q, f1, pan) {
  if (!audio() || !sfxRoom(d)) return;
  const s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain(),
    t = ac.currentTime;
  s.buffer = NZ;
  s.playbackRate.value = pv(0.09);
  f.type = type || "lowpass";
  f.frequency.value = freq;
  if (f1) {
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + d);
  }
  f.Q.value = q || 1;
  g.gain.setValueAtTime(Math.max(0.002, v), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(panOut(pan));
  s.start(t, Math.random() * 0.4, d + 0.02);
}
function snd(f, d, type, v) {
  tone(f * pv(0.08), 40, d, type, v);
}
const later = (t, o) => setTimeout(o, t);
function sfxJump(long) {
  const j = pv(0.07);
  tone(210 * j, (long ? 660 : 500) * j, 0.14, "square", 0.04);
  noise(0.2, (long ? 1700 : 1100) * pv(0.18), 0.06, "bandpass", 0.8);
}
function sfxLand(i) {
  tone(150, 42, 0.15, "sine", Math.min(0.24, 0.04 + i * 0.009));
  noise(0.13, 520, Math.min(0.2, 0.02 + i * 0.008), "lowpass");
}
function sfxSplash(k) {
  if (k > 0.35) {
    const P = pp();
    fxAdd(P.x, WY, P.z, 0xdff6ff, 2.5 + k * 3, 0.8, false, 2);
  }
  noise(0.38, 1300, 0.05 + 0.15 * k, "lowpass");
  noise(0.5, 3400, 0.02 + 0.05 * k, "highpass");
  tone(240, 70, 0.16, "sine", 0.03 + 0.07 * k);
}
function sfxStroke(fast) {
  noise(
    0.2,
    (fast ? 1000 : 720) + Math.random() * 200,
    fast ? 0.085 : 0.05,
    "bandpass",
    0.9,
  );
}
function sfxPant() {
  noise(0.22, 900, 0.08, "bandpass", 1.4);
  later(300, () => noise(0.26, 750, 0.07, "bandpass", 1.4));
}
function sfxReload() {
  noise(0.035, 2600, 0.11, "highpass");
  later(130, () => noise(0.06, 1500, 0.13, "bandpass", 2));
}
function sfxCasing(shotgun) {
  later(shotgun ? 430 : 230, () => {
    tone(3300, 2500, 0.05, "triangle", 0.022);
    later(90, () => tone(2700, 2200, 0.04, "triangle", 0.012));
  });
  if (shotgun) later(300, sfxReload);
}
function audioUpdate() {
  if (!ac || ac.state != "running") return;
  const t = ac.currentTime,
    o = inCar;
  const sk =
    o &&
    hp > 0 &&
    o.y < 0.1 &&
    o.sp > 7 &&
    (o.slip > 2.6 || (k.Space && o.sp > 10));
  skG.gain.setTargetAtTime(
    sk ? Math.min(0.13, 0.035 + o.slip * 0.007) : 0,
    t,
    0.05,
  );
  if (sk)
    skF.frequency.setTargetAtTime(
      900 + o.sp * 24 + Math.sin(tm * 34) * 170,
      t,
      0.03,
    );
  let d = 1e9;
  if (stars > 0 && hp > 0) {
    const P = pp();
    for (const q of cars)
      if (q.cop && !q.dead && q !== inCar)
        d = Math.min(d, Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z));
    for (const q of BOATS)
      if (q.police && !q.dead)
        d = Math.min(d, Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z));
  }
  siG.gain.setTargetAtTime(
    d < 170 ? 0.004 + 0.022 * (1 - d / 170) : 0,
    t,
    0.25,
  );
  siL.frequency.setTargetAtTime(stars >= 3 ? 2.6 : 0.75, t, 0.2);
  const set = (m, b, vol) => {
    const sp = b ? b.sp : 0;
    m.g.gain.setTargetAtTime(vol, t, 0.12);
    if (b) {
      m.o.frequency.setTargetAtTime(
        (b.ty == "moto" ? 78 : 48) + sp * (b.ty == "moto" ? 5 : 3.2),
        t,
        0.08,
      );
      m.f.frequency.setTargetAtTime(300 + sp * 26, t, 0.1);
    }
  };
  set(
    moA,
    inBoat,
    inBoat && hp > 0 ? 0.022 + Math.min(0.04, inBoat.sp * 0.0016) : 0,
  );
  let nb = null,
    nd3 = 55;
  const P = pp();
  for (const b of BOATS)
    if (b !== inBoat && !b.dead && b.sp > 2) {
      const dd = Math.hypot(b.g.position.x - P.x, b.g.position.z - P.z);
      if (dd < nd3) {
        nd3 = dd;
        nb = b;
      }
    }
  set(moB, nb, nb ? 0.034 * (1 - nd3 / 55) : 0);
  if (tm - wvN > 0.4 || tm < wvN) {
    wvN = tm;
    wvK = PS.swim || inBoat ? 1 : waterNear(P) ? 0.6 : 0;
  }
  wvG.gain.setTargetAtTime(
    wvK * (0.018 + 0.016 * Math.max(0, Math.sin(tm * 0.9))),
    t,
    0.4,
  );
  engineAudio(t);
}
// ---------- v5: audio dinámico (motor con marchas, rotor, jetpack, synthwave y efectos variados) ----------
const pv = (t) => 1 + (2 * Math.random() - 1) * t;
// variación aleatoria de tono y filtro
let ENG = null,
  HEA = null,
  JTA = null,
  musT = 0;
function noiseLoop() {
  const s = ac.createBufferSource();
  s.buffer = NZ;
  s.loop = true;
  s.start(0, Math.random() * 0.8);
  return s;
}
function audioBuild() {
  const t = (t, o) => {
      const e = ac.createGain();
      return ((e.gain.value = t), o && e.connect(o), e);
    },
    o = (t, o, e, n) => {
      const a = ac.createBiquadFilter();
      return (
        (a.type = t),
        (a.frequency.value = o),
        (a.Q.value = e),
        n && a.connect(n),
        a
      );
    },
    e = (t, o, e) => {
      const n = ac.createOscillator();
      return (
        (n.type = t),
        (n.frequency.value = o),
        e && n.connect(e),
        n.start(),
        n
      );
    };
  {
    const n = t(0, AG),
      a = t(0.8, n),
      s = o("lowpass", 500, 1.2, a),
      r = e("sawtooth", 50, s),
      i = e("square", 25, t(0.55, s)),
      c = e("sawtooth", 75, t(0.28, s)),
      l = t(0.2),
      f = e("square", 25, l);
    (l.connect(a.gain),
      (ENG = {
        g: n,
        f: s,
        o1: r,
        o2: i,
        o3: c,
        lf: f,
        rpm: 0.06,
        n: 0,
        dip: -9,
        on: !1,
      }));
  }
  {
    const n = t(0, AG),
      a = t(0.55, n),
      s = o("lowpass", 460, 1, a);
    noiseLoop().connect(s);
    const r = e("sine", 58, t(0.9, a)),
      i = t(0.45),
      c = e("sawtooth", 11, i),
      l = t(-1);
    (i.connect(l), l.connect(a.gain));
    const f = t(0, AG),
      p = e("triangle", 640, f);
    HEA = { g: n, lp: s, lf: c, o: r, w: p, wg: f };
  }
  {
    const e = t(0, AG),
      n = o("bandpass", 900, 0.7, e),
      a = o("lowpass", 260, 2, t(0.9, e)),
      s = noiseLoop();
    (s.connect(n), s.connect(a), (JTA = { g: e, bp: n, lp: a }));
  }
  musT || (musT = setInterval(audioTick, 40));
}
// ----- música synthwave generada nota a nota -----
// planificador: corre aunque el juego esté en pausa y adelanta las notas unas décimas
function audioTick() {
  if (!ac || "running" != ac.state) return;
  // con el mapa o los ajustes abiertos no deben quedar motores ni sirenas sonando
  if (mapOpen || cfgOpen)
    for (const o of [ENG.g, HEA.g, HEA.wg, JTA.g, moA.g, moB.g, skG, siG])
      o.gain.setTargetAtTime(0, ac.currentTime, 0.08);
  (MUSIC.tick(), SOUND.tick());
}
// motores continuos: se actualizan cada fotograma desde audioUpdate
function engineAudio(t) {
  if (!ENG) return;
  const o = inCar,
    on = !!(o && hp > 0 && !o.dead);
  if (on && !ENG.on) {
    noise(0.22, 240, 0.09, "lowpass", 1, 620);
    tone(48, 96, 0.32, "sawtooth", 0.045);
    ENG.rpm = 0.06;
    ENG.n = 0;
  }
  ENG.on = on;
  let vol = 0;
  if (on) {
    const q = gearOf(o.vf),
      thr = axis()[0];
    let r = q.rpm;
    if (q.n === 0 && q.g === "N" && thr) r = 0.3;
    if (o.y > 0.35 && thr > 0) r = Math.min(1, r + 0.3);
    if (q.n !== ENG.n) {
      if (q.n > ENG.n && ENG.n > 0) {
        ENG.dip = tm;
        noise(0.07, 520 * pv(0.2), 0.05, "bandpass", 2.5);
      } else if (q.n < ENG.n && q.n > 0)
        tone(90 * pv(0.1), 150, 0.09, "sawtooth", 0.02);
      ENG.n = q.n;
    }
    ENG.rpm += (r - ENG.rpm) * (r < ENG.rpm ? 0.3 : 0.16);
    const m =
        o.ty == "moto"
          ? 1.75
          : o.ty == "sport"
            ? 1.22
            : o.ty == "van"
              ? 0.74
              : 1,
      f = (36 + ENG.rpm * 104 + q.n * 4.5) * m,
      dip = tm - ENG.dip < 0.13;
    ENG.o1.frequency.setTargetAtTime(f, t, 0.025);
    ENG.o2.frequency.setTargetAtTime(f * 0.5, t, 0.025);
    ENG.o3.frequency.setTargetAtTime(f * 1.505, t, 0.025);
    ENG.lf.frequency.setTargetAtTime(f * 0.5, t, 0.03);
    ENG.f.frequency.setTargetAtTime(
      240 + ENG.rpm * 1300 + (thr > 0 ? 420 : 0) + (o.nit ? 1100 : 0),
      t,
      0.05,
    );
    vol =
      (0.016 + ENG.rpm * 0.018 + (thr > 0 ? 0.012 : 0) + (o.nit ? 0.008 : 0)) *
      (dip ? 0.35 : 1);
  }
  ENG.g.gain.setTargetAtTime(vol, t, vol ? 0.04 : 0.12);
  // rotor
  const H = HELI,
    P = pp(),
    hd = Math.hypot(H.x - P.x, H.z - P.z),
    hv =
      H.rpm > 0.02 && !PS.pk && hp > 0
        ? H.rpm * (PS.heli ? 1 : Math.max(0, 1 - hd / 90) * 0.7)
        : 0;
  HEA.g.gain.setTargetAtTime(hv * 0.13, t, 0.1);
  HEA.wg.gain.setTargetAtTime(hv * 0.006, t, 0.15);
  HEA.lf.frequency.setTargetAtTime(
    3 + H.rpm * 8.5 + Math.max(0, H.vy) * 0.12,
    t,
    0.1,
  );
  HEA.lp.frequency.setTargetAtTime(
    260 + H.rpm * 240 + Math.abs(H.vf) * 5,
    t,
    0.1,
  );
  HEA.w.frequency.setTargetAtTime(220 + H.rpm * 430 + H.vy * 7, t, 0.2);
  HEA.o.frequency.setTargetAtTime(40 + H.rpm * 20, t, 0.2);
  // jetpack (tose cuando queda poco combustible)
  const jon = PS.jet && hp > 0,
    burn = jon && PS.jetOn,
    glide = jon && PS.glide,
    cough = burn && PS.fuel < 20 && Math.sin(tm * 47) + Math.sin(tm * 31) > 0.7;
  JTA.g.gain.setTargetAtTime(
    burn ? (cough ? 0.018 : 0.11) : glide ? 0.028 : 0,
    t,
    cough ? 0.015 : 0.06,
  );
  JTA.bp.frequency.setTargetAtTime(
    (burn ? 760 + PS.fuel * 4 + Math.max(0, PS.vy) * 28 : 1700) * pv(0.04),
    t,
    0.05,
  );
}
// ----- efectos puntuales variados -----
let stepN = 0;
function sfxStep(t) {
  stepN++;
  const o = 1 & stepN ? 1 : 0.82,
    e = player.position,
    n = (t ? 0.12 : 0.07) * pv(0.2);
  // suelo mojado: cada paso salpica un poco
  WX.wet > 0.45 && !curInt && !PS.pk && noise(0.07, 3600 * pv(0.2), 0.3 * n * WX.wet, "highpass");
  curInt || PS.pk
    ? (noise(0.035, 520 * o * pv(0.2), 0.8 * n, "lowpass"),
      tone(128 * o * pv(0.1), 70, 0.06, "triangle", t ? 0.05 : 0.03))
    : e.y > 2
    ? (noise(0.04, 1900 * o * pv(0.22), 0.75 * n, "bandpass", 2.2),
      tone(175 * o * pv(0.12), 80, 0.05, "sine", t ? 0.045 : 0.025))
    : beachZone(e.x, e.z)
      ? (noise(0.1, 420 * o * pv(0.25), 0.9 * n, "lowpass"),
        noise(0.07, 2800 * pv(0.2), 0.25 * n, "highpass"))
      : (noise(
          0.045 + 0.025 * Math.random(),
          (t ? 950 : 660) * o * pv(0.24),
          n,
          Math.random() < 0.6 ? "lowpass" : "bandpass",
          0.7 + 0.9 * Math.random(),
        ),
        tone(96 * o * pv(0.16), 52, 0.05, "sine", t ? 0.05 : 0.026));
}
function sfxShot(w) {
  if (w == 3) {
    noise(0.06, 2600 * pv(0.2), 0.1, "highpass");
    noise(0.1, 820 * pv(0.2), 0.13, "bandpass", 1, 420);
    tone(180 * pv(0.12), 55, 0.08, "sawtooth", 0.055);
    return;
  }
  if (w == 4) {
    noise(0.1, 3200, 0.17, "bandpass", 0.7, 700);
    noise(0.55, 520 * pv(0.15), 0.15, "lowpass", 1, 90);
    tone(130 * pv(0.06), 28, 0.45, "sawtooth", 0.11);
    later(260, () => noise(0.4, 900, 0.045, "bandpass", 1.4));
    return;
  }
  if (w == 5) {
    noise(0.5, 900 * pv(0.2), 0.15, "lowpass", 1, 2600);
    tone(90, 300, 0.35, "sawtooth", 0.08);
    return;
  }
  if (w == 2) {
    noise(0.32, 820 * pv(0.18), 0.24, "lowpass", 1, 180);
    noise(0.08, 2900 * pv(0.2), 0.14, "bandpass", 0.8);
    tone(112 * pv(0.09), 32, 0.28, "sawtooth", 0.1);
    later(130, () => noise(0.3, 430 * pv(0.2), 0.045, "lowpass"));
  } else if (w == 1) {
    noise(0.045, 3300 * pv(0.24), 0.085, "highpass");
    noise(0.075, 1150 * pv(0.24), 0.11, "bandpass", 1.2, 600);
    tone(245 * pv(0.16), 70, 0.055, "sawtooth", 0.042);
  } else {
    noise(0.075, 2500 * pv(0.2), 0.13, "bandpass", 0.7, 900);
    noise(0.15, 720 * pv(0.18), 0.11, "lowpass", 1, 220);
    tone(195 * pv(0.12), 52, 0.11, "square", 0.048);
    later(95, () => noise(0.16, 1000 * pv(0.2), 0.018, "bandpass", 1.5));
  }
}
// disparos enemigos: con la distancia suenan más flojos y apagados, y vienen desde su lado
function sfxFoe(x, z) {
  const dx = x - cam.position.x,
    dz = z - cam.position.z,
    d = Math.hypot(dx, dz),
    k2 = 1 / (1 + d / 20),
    pan =
      d > 1
        ? clamp(-(dx * Math.cos(camA) - dz * Math.sin(camA)) / d, -1, 1) * 0.8
        : 0;
  noise(
    0.11,
    (500 + 3200 * k2) * pv(0.2),
    0.16 * k2 + 0.015,
    "lowpass",
    0.9,
    260,
    pan,
  );
  tone(205 * pv(0.14), 55, 0.1, "square", 0.05 * k2 + 0.006, pan);
}
function sfxHit() {
  noise(0.1, 520 * pv(0.28), 0.17, "lowpass", 1, 150);
  tone(155 * pv(0.18), 48, 0.12, "triangle", 0.11);
}
function sfxImpact(kind) {
  if (kind == "car") {
    tone(1500 * pv(0.3), 520, 0.05, "square", 0.018);
    noise(0.05, 2600 * pv(0.3), 0.05, "bandpass", 5);
  } else noise(0.07, 380 * pv(0.3), 0.11, "bandpass", 1.3, 180);
}
let crashT = -9;
function sfxCrash(v) {
  if (tm - crashT < 0.09 && tm >= crashT) return;
  crashT = tm;
  const a = Math.min(1, v / 30);
  noise(0.2 + a * 0.15, 300 * pv(0.3), 0.08 + a * 0.14, "lowpass", 1, 90);
  noise(0.1, 1700 * pv(0.4), 0.035 + a * 0.07, "bandpass", 4);
  tone((55 + v * 2.5) * pv(0.2), 34, 0.2, "sawtooth", 0.05 + a * 0.06);
}
// sonidos de interfaz al recoger recompensas
const arp = (t, o, e, n, a) =>
  t.forEach((t, s) => later(s * o, () => tone(t, 1.006 * t, e, n, a)));
function sfxPickup(kind) {
  if (kind == "cash") {
    tone(988, 992, 0.07, "square", 0.045);
    later(65, () => tone(1319, 1325, 0.16, "square", 0.045));
  } else if (kind == "med") arp([523, 659, 784, 1047], 55, 0.28, "sine", 0.07);
  else if (kind == "adr") {
    tone(280, 1500, 0.34, "sawtooth", 0.04);
    later(200, () => arp([880, 1175, 1568], 55, 0.13, "square", 0.035));
  } else if (kind == "chest") {
    noise(0.12, 500, 0.1, "lowpass");
    arp([587, 740, 880, 1175, 1480, 1760], 62, 0.2, "triangle", 0.065);
    later(380, () => noise(0.45, 7000, 0.04, "highpass"));
  } else if (kind == "ammo") {
    sfxReload();
    later(170, () => arp([700, 1050], 70, 0.07, "square", 0.04));
  } else {
    for (let i = 0; i < 3; i++)
      later(i * 75, () => noise(0.04, 1800 + i * 500, 0.09, "bandpass", 6));
    later(240, () => tone(660, 990, 0.18, "triangle", 0.06));
  }
}
function sfxUI() {
  tone(740 * pv(0.02), 980, 0.045, "square", 0.022);
}
function sfxDeath() {
  tone(420, 34, 1.7, "sawtooth", 0.1);
  tone(300, 28, 2.1, "square", 0.05);
  noise(1.5, 2600, 0.12, "lowpass", 1, 90);
  for (const ms of [420, 640, 700, 1150, 1700, 1760])
    later(ms, () =>
      tone(180 + Math.random() * 1900, 90, 0.035, "square", 0.035),
    );
}
function sfxReconnect() {
  arp([392, 523, 659, 784, 1047], 80, 0.16, "triangle", 0.055);
  noise(0.5, 900, 0.05, "bandpass", 1.2, 3800);
}
function sfx(n) {
  n.forEach((f, i) => later(i * 90, () => tone(f, 40, 0.12, "square", 0.05)));
}
let msgT = 0;
function msg(t, o) {
  const e = $("msg");
  ((e.textContent = t),
    (e.className = "on"),
    clearTimeout(msgT),
    (msgT = setTimeout(() => (e.className = ""), o || 2e3)));
}
const fv = new THREE.Vector3();
function flt(t, x, y, z, col) {
  fv.set(x, y, z).project(cam);
  if (fv.z > 1) return;
  {
    const L = document.getElementsByClassName("fl");
    if (L.length > 13) L[0].remove();
  }
  const d = document.createElement("div");
  d.className = "fl";
  d.textContent = t;
  d.style.color = col || "#fff";
  d.style.left = (fv.x * 0.5 + 0.5) * innerWidth + "px";
  d.style.top = (-fv.y * 0.5 + 0.5) * innerHeight + "px";
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}
const TRC = [];
let trcI = 0;
for (let t = 0; t < 28; t++) {
  const t = new THREE.BufferGeometry();
  t.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  const o = new THREE.Line(t, new THREE.LineBasicMaterial({ color: 16769162 }));
  ((o.visible = !1),
    (o.frustumCulled = !1),
    scene.add(o),
    TRC.push({ l: o, t: 0 }));
}
function tracer(x1, z1, x2, z2, col, y1 = 2.2, y2 = 2.2) {
  const q = TRC[(trcI = (trcI + 1) % TRC.length)],
    a = q.l.geometry.attributes.position;
  a.setXYZ(0, x1, y1, z1);
  a.setXYZ(1, x2, y2, z2);
  a.needsUpdate = true;
  q.l.material.color.setHex(col || 0xffe08a);
  q.l.visible = true;
  q.t = 0.07;
}
function tracerUpdate(dt) {
  for (const q of TRC)
    if (q.t > 0) {
      q.t -= dt;
      if (q.t <= 0) q.l.visible = false;
    }
}
function crime(n) {
  heat = Math.min(200, heat + n);
  WANT.grace = 6;
  const P = pp();
  WANT.x = P.x;
  WANT.z = P.z;
  WANT.seenT = 0;
}
// solo para eventos de misión
// ---------- Búsqueda policial v5: solo delitos graves y presenciados ----------
const WANT = {
    seen: !1,
    seenT: 99,
    x: 0,
    z: 0,
    grace: 0,
    chk: 0,
    hidden: "",
    pend: [],
    shots: [],
    shotCd: 0,
    quietT: -99,
    cars: [],
    patT: 0,
  },
  CRIME = {
    runover: { h: 36, t: "Atropello" },
    assault: { h: 38, t: "Agresión armada" },
    shots: { h: 30, t: "Disparos sostenidos", loud: !0 },
    explosion: { h: 48, t: "Explosión", loud: !0 },
    copcar: { h: 75, t: "Robo de patrulla" },
    copattack: { h: 42, t: "Ataque a la policía" },
  },
  VIS = { foot: [34, 0.98], car: [46, 1.08], boat: [55, 1.2] };
// recorre todas las "miradas" policiales activas: agentes a pie, patrullas y lanchas
function forCops(fn) {
  for (const e of enemies)
    if (e.pol && !e.dead)
      fn(e, e.g.position.x, e.g.position.z, e.g.rotation.y, "foot");
  for (const o of cars)
    if (o.cop && !o.dead && o !== inCar)
      fn(o, o.g.position.x, o.g.position.z, o.h, "car");
  for (const b of BOATS)
    if (b.police && !b.dead) fn(b, b.g.position.x, b.g.position.z, b.h, "boat");
}
function los(x, z, tx, tz, ty) {
  const dx = tx - x,
    dz = tz - z,
    d = Math.hypot(dx, dz);
  return (
    d < 1.5 || rayWall(x, z, dx / d, dz / d, d, 2.2, (ty || 0) + 2.2) >= d - 0.8
  );
}
function witnessCop(x, z, loud) {
  let r = false;
  forCops((c, cx, cz) => {
    if (r) return;
    const d = Math.hypot(cx - x, cz - z);
    if ((loud && d < 40) || (d < 60 && los(cx, cz, x, z, 0))) r = true;
  });
  return r;
}
function applyCrime(t, o, e) {
  const n = CRIME[t];
  ((heat = Math.min(200, heat + n.h)),
    (WANT.grace = 3.5),
    (WANT.seenT = Math.min(WANT.seenT, 1.5)));
  const a = pp();
  ((WANT.x = a.x),
    (WANT.z = a.z),
    flt(n.t, o, 4.4, e, "#ff6a6a"),
    tone(880, 440, 0.22, "square", 0.035));
}
// un delito solo cuenta si lo presencia un policía (al instante) o un civil (que tarda en avisar)
function report(t, o, e) {
  if (hp <= 0) return;
  const n = CRIME[t];
  if (witnessCop(o, e, n.loud)) return void applyCrime(t, o, e);
  let a = null,
    s = 34;
  for (const t of enemies) {
    if (!t.civ || t.dead || t.kd > 0) continue;
    const r = t.g.position.x,
      i = t.g.position.z,
      c = Math.hypot(r - o, i - e);
    c < s && ((n.loud && c < 22) || los(r, i, o, e, 0)) && ((a = t), (s = c));
  }
  a
    ? WANT.pend.some((o) => o.k == t) ||
      (WANT.pend.push({ k: t, x: o, z: e, t: 2, w: a }),
      flt("¡Testigo!", a.g.position.x, 3.8, a.g.position.z, "#ffd33d"),
      sfx([900, 700, 900]))
    : tm - WANT.quietT > 8 &&
      ((WANT.quietT = tm), flt("Sin testigos", o, 3.8, e, "#9ff6ff"));
}
// disparos sostenidos: una ráfaga larga, no un tiro suelto
function shotFired(x, z) {
  const s = WANT.shots;
  s.push(tm);
  while (s.length && tm - s[0] > 4.5) s.shift();
  if (
    ((s.length >= 4 && tm - s[0] >= 0.9) || s.length >= 10) &&
    tm > WANT.shotCd
  ) {
    WANT.shotCd = tm + 4.5;
    report("shots", x, z);
  }
}
function reportCop(o, x, z) {
  if (tm - (o.repT === undefined ? -9 : o.repT) > 3.5) {
    o.repT = tm;
    report("copattack", x, z);
  }
}
const playerDid = (t) => !!t && void 0 !== t.byP && tm - t.byP < 5;
function inAlley(P) {
  if (inCar || inBoat || PS.swim || (P.y || 0) > 1.5 || isRoad(P.x, P.z))
    return false;
  const w = (d) =>
    rayWall(P.x, P.z, Math.sin(d), Math.cos(d), 9, 2.6, 2.6) < 8.5;
  return (w(0) && w(3.14159)) || (w(1.5708) && w(-1.5708));
}
function searchPt() {
  const r = 9 + Math.min(48, WANT.seenT * 3.5),
    a = [];
  for (const q of ROADP)
    if (Math.abs(q.x - WANT.x) < r && Math.abs(q.z - WANT.z) < r) a.push(q);
  const q = a.length ? a[rnd(0, a.length)] : null;
  return q ? { x: q.x, z: q.z } : { x: WANT.x + R() * r, z: WANT.z + R() * r };
}
let sirenT = 0;
function sirenYield(dt) {
  sirenT -= dt;
  if (sirenT > 0) return;
  sirenT = 0.35;
  for (const o of cars) {
    if (o.dead || !(o.evDrive || o.evRun || (o.cop && stars > 0)) || o.sp < 7)
      continue;
    const q = o.g.position,
      fx = Math.sin(o.h),
      fz = Math.cos(o.h);
    for (const e of enemies) {
      if (!e.civ || e.dead || e.kd > 0 || e.fl > 1) continue;
      const dx = e.g.position.x - q.x,
        dz = e.g.position.z - q.z,
        al = dx * fx + dz * fz;
      if (al < 0 || al > 14) continue;
      const sd = dx * fz - dz * fx;
      if (Math.abs(sd) > 4.5) continue;
      const s = sd >= 0 ? 1 : -1;
      e.fl = 1.3;
      e.fx = fz * s;
      e.fz = -fx * s;
    }
  }
}
function wantUpdate(dt, P, alive) {
  for (let i = WANT.pend.length - 1; i >= 0; i--) {
    const q = WANT.pend[i];
    q.t -= dt;
    if (q.w.dead || q.w.kd > 0) {
      WANT.pend.splice(i, 1);
      continue;
    }
    if (q.t <= 0) {
      WANT.pend.splice(i, 1);
      if (alive) applyCrime(q.k, q.x, q.z);
    }
  }
  WANT.chk -= dt;
  if (WANT.chk <= 0) {
    WANT.chk = 0.12;
    let any = false;
    const py = P.y || 0,
      hid = pocketOn();
    forCops((c, x, z, h, ty) => {
      let s = false;
      if (alive && stars > 0 && !hid) {
        const [rg, half] = VIS[ty],
          dx = P.x - x,
          dz = P.z - z,
          d = Math.hypot(dx, dz);
        if (
          d < (py > 20 ? 70 : rg) &&
          (d < 6.5 || py > 20 || Math.abs(wrap(Math.atan2(dx, dz) - h)) < half)
        )
          s = los(x, z, P.x, P.z, py);
      }
      c.sees = s;
      if (s) any = true;
    });
    WANT.seen = any;
    WANT.hidden =
      hid || curInt ? "interior" : stars > 0 && inAlley(P) ? "callejón" : "";
  }
  if (WANT.seen) {
    WANT.seenT = 0;
    WANT.x = P.x;
    WANT.z = P.z;
  } else WANT.seenT += dt;
  WANT.grace -= dt;
  if (!(mis && mis.ty == 3) && !WANT.seen && WANT.seenT > 3 && WANT.grace <= 0)
    heat = Math.max(
      0,
      heat - (WANT.hidden == "interior" ? 14 : WANT.hidden ? 10 : 5) * dt,
    );
}
function pocketOn() {
  return !!PS.pk;
}
// conos de visión sobre el suelo (recortados por las paredes: detrás de ellas no te ven)
const CONES = [],
  CSEG = 14;
let coneT = 0,
  coneN = 0;
for (let t = 0; t < 14; t++) {
  const t = new THREE.BufferGeometry();
  t.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(48), 3),
  );
  const o = [];
  for (let t = 0; t < 14; t++) o.push(0, t + 2, t + 1);
  t.setIndex(o);
  const e = new THREE.Mesh(
    t,
    ns(
      new THREE.MeshBasicMaterial({
        color: 16765757,
        transparent: !0,
        opacity: 0.11,
        depthWrite: !1,
        side: THREE.DoubleSide,
        fog: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -6,
      }),
    ),
  );
  ((e.frustumCulled = !1),
    (e.visible = !1),
    scene.add(e),
    CONES.push({ m: e, pts: [], see: !1 }));
}
function coneUpdate(dt, P) {
  coneT -= dt;
  if (coneT > 0) return;
  coneT = 0.09;
  coneN = 0;
  const L = [];
  if (stars > 0 && hp > 0 && !pocketOn())
    forCops((c, x, z, h, ty) => {
      const d = Math.hypot(x - P.x, z - P.z);
      if (d < 120) L.push({ c, x, z, h, ty, d });
    });
  L.sort((a, b) => a.d - b.d);
  for (let i = 0; i < CONES.length; i++) {
    const C = CONES[i],
      q = L[i];
    if (!q) {
      C.m.visible = false;
      continue;
    }
    coneN++;
    const [rg, half] = VIS[q.ty],
      a = C.m.geometry.attributes.position.array,
      y = q.ty == "boat" ? WY + 0.25 : groundAt(q.x, q.z, 0.35) + 0.2;
    a[0] = q.x;
    a[1] = y;
    a[2] = q.z;
    C.pts.length = 0;
    C.pts.push([q.x, q.z]);
    for (let k = 0; k <= CSEG; k++) {
      const an = q.h - half + (2 * half * k) / CSEG,
        sx = Math.sin(an),
        cz = Math.cos(an),
        r = rayWall(q.x, q.z, sx, cz, rg, 2.2, 2.2),
        px = q.x + sx * r,
        pz = q.z + cz * r;
      a[(k + 1) * 3] = px;
      a[(k + 1) * 3 + 1] = y;
      a[(k + 1) * 3 + 2] = pz;
      C.pts.push([px, pz]);
    }
    C.m.geometry.attributes.position.needsUpdate = true;
    C.see = !!q.c.sees;
    C.m.material.color.setHex(C.see ? 0xff2a2a : 0xffd33d);
    C.m.material.opacity = C.see ? 0.2 : 0.13;
    C.m.visible = true;
  }
}
function drawConesMini() {
  for (let i = 0; i < coneN; i++) {
    const C = CONES[i];
    mc.fillStyle = C.see ? "rgba(255,60,50,.34)" : "rgba(255,211,61,.26)";
    mc.beginPath();
    C.pts.forEach(([x, z], k) => {
      const u = (E + MM - x - mx0) * K,
        v = (E + MM - z - my0) * K;
      k ? mc.lineTo(u, v) : mc.moveTo(u, v);
    });
    mc.closePath();
    mc.fill();
  }
}
// ---------- Colisiones físicas entre personajes (círculo-círculo) y contra cajas y coches ----------
const NR = 0.56,
  NHASH = new Map();
function stumble(e, nx, nz, sp) {
  if (e.dead || e.kd > 0 || e.stm > 0 || tm < (e.stmCd || 0)) return false;
  e.stm = 0.62;
  e.stmCd = tm + 1.5;
  const v = Math.min(7, 2 + sp * 0.45);
  e.svx = nx * v;
  e.svz = nz * v;
  const f = Math.sin(e.g.rotation.y) * nx + Math.cos(e.g.rotation.y) * nz;
  e.sdir = f >= 0 ? 1 : -1;
  if (
    Math.hypot(
      e.g.position.x - cam.position.x,
      e.g.position.z - cam.position.z,
    ) < 40
  )
    noise(0.07, 420 + Math.random() * 180, 0.09, "lowpass");
  return true;
}
function stumbleStep(e, dt) {
  const g = e.g,
    p = g.position;
  e.stm -= dt;
  const u = 1 - Math.max(0, e.stm) / 0.62,
    decay = Math.max(0, 1 - u * 1.2),
    s = Math.sin(Math.min(1, u) * Math.PI);
  p.x += e.svx * decay * dt;
  p.z += e.svz * decay * dt;
  pushOut(p, NR);
  g.rotation.x = e.sdir * 0.48 * s;
  g.rotation.z = Math.sin(u * 14) * 0.2 * (1 - u);
  const a = g.userData;
  a.aL.rotation.x = -2.4 * s;
  a.aL.rotation.z = -0.9 * s;
  a.aR.rotation.x = -1.4 - 0.9 * s;
  a.lL.rotation.x = Math.sin(u * 11) * 0.7 * (1 - u);
  a.lR.rotation.x = -a.lL.rotation.x;
  if (e.stm <= 0) {
    e.stm = 0;
    g.rotation.x = g.rotation.z = 0;
    a.aL.rotation.z = 0;
  }
}
function npcCollide(dt, P, alive) {
  const L = [];
  NHASH.clear();
  for (const e of enemies) {
    const p = e.g.position;
    if (e.dead || e.kd > 0) {
      e.px = undefined;
      continue;
    }
    if (e.px === undefined) {
      e.vx = e.vz = 0;
    } else {
      let vx = (p.x - e.px) / Math.max(dt, 0.001),
        vz = (p.z - e.pz) / Math.max(dt, 0.001);
      if (Math.abs(vx) + Math.abs(vz) > 30) vx = vz = 0;
      e.vx = vx;
      e.vz = vz;
    }
    const k2 = Math.floor(p.x / 2) * 4096 + Math.floor(p.z / 2);
    let a = NHASH.get(k2);
    if (!a) NHASH.set(k2, (a = []));
    a.push(L.length);
    L.push(e);
  }
  const moved = new Set();
  for (let it = 0; it < 2; it++)
    for (let i = 0; i < L.length; i++) {
      const e = L[i],
        p = e.g.position,
        cx = Math.floor(p.x / 2),
        cz = Math.floor(p.z / 2);
      for (let a = cx - 1; a <= cx + 1; a++)
        for (let b = cz - 1; b <= cz + 1; b++) {
          const arr = NHASH.get(a * 4096 + b);
          if (!arr) continue;
          for (const j of arr) {
            if (j <= i) continue;
            const o = L[j],
              q = o.g.position;
            let dx = q.x - p.x,
              dz = q.z - p.z,
              d = Math.hypot(dx, dz);
            if (d >= NR * 2) continue;
            if (d < 0.001) {
              dx = Math.cos(i * 2.4);
              dz = Math.sin(i * 2.4);
              d = 1;
            }
            const nx = dx / d,
              nz = dz / d,
              ov = (NR * 2 - Math.min(d, NR * 2)) * 0.5;
            p.x -= nx * ov;
            p.z -= nz * ov;
            q.x += nx * ov;
            q.z += nz * ov;
            moved.add(e);
            moved.add(o);
            if (!it) {
              const rel = (e.vx - o.vx) * nx + (e.vz - o.vz) * nz;
              if (rel > 3.2) {
                if (Math.hypot(e.vx, e.vz) > Math.hypot(o.vx, o.vz))
                  stumble(o, nx, nz, rel);
                else stumble(e, -nx, -nz, rel);
              } else if (rel > 0.4) {
                e.side *= -1;
              }
            }
          }
        }
    }
  // contra la protagonista
  if (alive && !inCar && !inBoat && !PS.climb && !PS.hang && !PS.swim) {
    const pp2 = player.position,
      mr = NR + 0.6;
    let hit = false;
    for (const e of L) {
      const q = e.g.position;
      if (Math.abs(q.y - pp2.y) > 2.4) continue;
      let dx = q.x - pp2.x,
        dz = q.z - pp2.z,
        d = Math.hypot(dx, dz);
      if (d >= mr) continue;
      if (d < 0.001) {
        dx = Math.sin(face);
        dz = Math.cos(face);
        d = 1;
      }
      const nx = dx / d,
        nz = dz / d,
        ov = mr - Math.min(d, mr);
      q.x += nx * ov * 0.72;
      q.z += nz * ov * 0.72;
      pp2.x -= nx * ov * 0.28;
      pp2.z -= nz * ov * 0.28;
      moved.add(e);
      hit = true;
      const rel = (PS.vx - (e.vx || 0)) * nx + (PS.vz - (e.vz || 0)) * nz;
      if (rel > 5.2) {
        if (stumble(e, nx, nz, rel)) {
          PS.vx *= 0.72;
          PS.vz *= 0.72;
          if (e.civ && Math.random() < 0.4)
            flt(
              ["¡Oye!", "¡Cuidado!", "¡Eh!"][rnd(0, 3)],
              q.x,
              3.5,
              q.z,
              "#ffffff",
            );
        }
      } else if (rel > 0) {
        PS.vx -= nx * rel * 0.25;
        PS.vz -= nz * rel * 0.25;
      }
    }
    if (hit) pushN(pp2, 0.6, pp2.y);
  }
  // contra la carrocería de los coches (dos círculos por vehículo)
  for (const o of cars) {
    const cp = o.g.position;
    const fx = Math.sin(o.h),
      fz = Math.cos(o.h),
      cx = Math.floor(cp.x / 2),
      cz = Math.floor(cp.z / 2);
    for (let a = cx - 2; a <= cx + 2; a++)
      for (let b = cz - 2; b <= cz + 2; b++) {
        const arr = NHASH.get(a * 4096 + b);
        if (!arr) continue;
        for (const j of arr) {
          const e = L[j],
            q = e.g.position;
          if (Math.abs(q.y - o.y) > 1.4) continue; // solo quien está a su altura
          for (const off of [-1.2, 1.2]) {
            const sx = cp.x + fx * off,
              sz = cp.z + fz * off,
              dx = q.x - sx,
              dz = q.z - sz,
              d = Math.hypot(dx, dz),
              rr = 1.18 + NR;
            if (d >= rr || d < 0.001) continue;
            const nx = dx / d,
              nz = dz / d;
            q.x += nx * (rr - d);
            q.z += nz * (rr - d);
            moved.add(e);
            const rel = o.vx * nx + o.vz * nz;
            if (rel > 2) stumble(e, nx, nz, rel * 1.6);
          }
        }
      }
  }
  for (const e of moved) pushOut(e.g.position, NR);
  for (const e of L) {
    e.px = e.g.position.x;
    e.pz = e.g.position.z;
  }
}
// ---------- Humanoides ----------
// caja con aristas redondeadas: se comparte entre personajes con las mismas medidas
const RGEO = {};
function roundGeo(w, h, d) {
  const key = w + "," + h + "," + d;
  if (RGEO[key]) return RGEO[key];
  const r = Math.min(w, h, d) * 0.38,
    g = new THREE.BoxGeometry(w, h, d, 3, 3, 3),
    P = g.attributes.position,
    N = g.attributes.normal,
    iw = w / 2 - r,
    ih = h / 2 - r,
    id = d / 2 - r,
    v = new THREE.Vector3(),
    c2 = new THREE.Vector3();
  const snapA = (x, s, i) => {
    const t = Math.round((x / s + 0.5) * 3);
    return t === 0 ? -s / 2 : t === 3 ? s / 2 : t === 1 ? -i : i;
  };
  for (let n = 0; n < P.count; n++) {
    v.set(
      snapA(P.getX(n), w, iw),
      snapA(P.getY(n), h, ih),
      snapA(P.getZ(n), d, id),
    );
    c2.set(clamp(v.x, -iw, iw), clamp(v.y, -ih, ih), clamp(v.z, -id, id));
    v.sub(c2).normalize();
    N.setXYZ(n, v.x, v.y, v.z);
    P.setXYZ(n, c2.x + v.x * r, c2.y + v.y * r, c2.z + v.z * r);
  }
  return (RGEO[key] = g);
}
function hdApply(q) {
  const on = HDON && STY.q > 0;
  if (on) {
    if (!q.hi) {
      const p = q.lo.parameters;
      q.hi = roundGeo(p.width, p.height, p.depth);
    }
    q.m.geometry = q.hi;
  } else q.m.geometry = q.lo;
}
function hdHuman(g) {
  if (HDH.length > 1200)
    for (let i = HDH.length - 1; i >= 0; i--)
      if (!HDH[i].g.parent) HDH.splice(i, 1); // se olvidan los personajes ya retirados
  g.traverse((m) => {
    if (m.isMesh && m.geometry.type == "BoxGeometry") {
      const p = m.geometry.parameters;
      if (Math.min(p.width, p.height, p.depth) >= 0.12) {
        const q = { m, lo: m.geometry, g };
        HDH.push(q);
        if (HDON) hdApply(q);
      }
    }
  });
}
// v8: escala. Las personas miden el 80 % de antes, así coches, puertas y edificios se ven en proporción y la ciudad se siente más grande
const HSC = 0.8,
  HS = 0.86 * 0.8;
function human(t, o) {
  const e = new THREE.Group();
  (box(0.8, 1, 0.4, t, 0, 1.9, 0, e),
    box(0.5, 0.5, 0.5, 15843965, 0, 2.7, 0, e),
    box(0.55, 0.2, 0.55, 2236962, 0, 2.98, 0, e));
  const n = (t, o, n, a) => {
      const s = new THREE.Group();
      return (
        s.position.set(t, o, 0),
        box(0.28, a, 0.28, n, 0, -a / 2, 0, s),
        e.add(s),
        s
      );
    },
    a = n(-0.55, 2.35, t, 0.95),
    s = n(0.55, 2.35, t, 0.95),
    r = n(-0.2, 1.4, o, 1.4),
    i = n(0.2, 1.4, o, 1.4);
  return (
    (s.rotation.x = -1.4),
    (box(0.12, 0.15, 0.5, 1118481, 0, -0.9, 0.25, s).visible = !1),
    (e.userData = { aL: a, aR: s, lL: r, lR: i }),
    e.scale.setScalar(HS),
    hdHuman(e),
    scene.add(e),
    e
  );
}
function walk(g, t, a) {
  const u = g.userData;
  u.lL.rotation.x = Math.sin(t) * a;
  u.lR.rotation.x = -Math.sin(t) * a;
  u.aL.rotation.x = -Math.sin(t) * a;
  if (u.tL) {
    const s = 0.1 + a * 0.55,
      w = Math.sin(t * 0.9 + 1) * 0.14 * (a + 0.25);
    u.tL.rotation.x = s + w;
    u.tR.rotation.x = s - w;
    u.tL.rotation.z = 0.12 + w * 0.5;
    u.tR.rotation.z = -0.12 - w * 0.5;
    u.tL2.rotation.x = s * 0.7 + Math.sin(t * 0.9) * 0.22 * a;
    u.tR2.rotation.x = s * 0.7 - Math.sin(t * 0.9) * 0.22 * a;
  }
}
// protagonista: chica de coletas turquesa, blusa gris, corbata cian, mangas oscuras, falda negra y botas altas
function heroine() {
  const g = new THREE.Group(),
    T = 0x2fe6d6,
    T2 = 0x1fb8ab,
    K = 0x14141a,
    SKN = 0xf6d3b3;
  box(0.8, 0.95, 0.42, 0xdadde2, 0, 1.93, 0, g);
  box(0.5, 0.1, 0.46, 0xffffff, 0, 2.43, 0, g);
  box(0.14, 0.6, 0.05, T, 0, 2.0, 0.23, g);
  box(0.18, 0.13, 0.07, T2, 0, 2.33, 0.23, g);
  box(0.84, 0.14, 0.46, 0x9aa0ab, 0, 1.5, 0, g);
  box(1.02, 0.42, 0.62, 0x15151b, 0, 1.32, 0, g);
  box(1.04, 0.07, 0.64, T, 0, 1.12, 0, g);
  box(0.55, 0.55, 0.55, SKN, 0, 2.72, 0, g);
  box(0.64, 0.26, 0.62, T, 0, 3.0, -0.02, g);
  box(0.64, 0.5, 0.16, T, 0, 2.78, -0.3, g);
  box(0.58, 0.14, 0.1, T, 0, 2.88, 0.3, g);
  box(0.08, 0.11, 0.02, 0x113344, -0.14, 2.72, 0.28, g);
  box(0.08, 0.11, 0.02, 0x113344, 0.14, 2.72, 0.28, g);
  const mk = (x, y, col, h) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    box(0.28, h, 0.28, col, 0, -h / 2, 0, p);
    g.add(p);
    return p;
  };
  const lg = (x) => {
    const p = mk(x, 1.15, K, 1.15);
    box(0.32, 0.5, 0.38, 0x0b0b10, 0, -0.9, 0.03, p);
    box(0.3, 0.06, 0.3, T, 0, -0.2, 0, p);
    return p;
  };
  const arm = (x) => {
    const p = mk(x, 2.35, 0x2a2d38, 0.95);
    box(0.3, 0.08, 0.3, T, 0, -0.55, 0, p);
    return p;
  };
  const lL = lg(-0.2),
    lR = lg(0.2),
    aL = arm(-0.55),
    aR = arm(0.55);
  aR.rotation.x = -1.4;
  box(0.12, 0.15, 0.5, 0x111111, 0, -0.9, 0.25, aR);
  const tail = (x) => {
    const p = new THREE.Group();
    p.position.set(x, 2.95, -0.12);
    g.add(p);
    box(0.24, 0.14, 0.24, 0xffffff, 0, -0.02, 0, p);
    box(0.2, 0.7, 0.2, T, 0, -0.4, 0, p);
    const q = new THREE.Group();
    q.position.set(0, -0.74, 0);
    p.add(q);
    box(0.18, 0.75, 0.18, T2, 0, -0.4, 0, q);
    return [p, q];
  };
  const [tL, tL2] = tail(-0.42),
    [tR, tR2] = tail(0.42);
  g.userData = { aL, aR, lL, lR, tL, tR, tL2, tR2 };
  hdHuman(g);
  scene.add(g);
  return g;
}
const player = heroine();
(player.position.set(30, 0, 10), (player.rotation.order = "YXZ"));
const rig = new THREE.Group();
((rig.position.y = 2 * HS), rig.scale.setScalar(HS));
for (const t of player.children.slice()) ((t.position.y -= 2), rig.add(t));
player.add(rig);
// detalles de la protagonista en alta definición (misma identidad y paleta)
const HDX = [];
{
  const t = player.userData,
    o = 16176051,
    e = (t, o, e, n, a, s, r, i) => {
      const c = box(t, o, e, n, a, s, r, i || rig);
      return ((c.visible = !1), HDX.push(c), c);
    };
  for (const t of [-0.14, 0.14])
    (e(0.045, 0.045, 0.012, 16777215, t + 0.022, 0.752, 0.295),
      e(0.13, 0.025, 0.012, 1127236, t, 0.808, 0.295));
  (e(0.13, 0.032, 0.012, 13194858, 0, 0.59, 0.281),
    e(0.07, 0.05, 0.04, 15646880, 0, 0.655, 0.285));
  for (const [t, o, n] of [
    [-0.2, 0.93, 0.35],
    [0.02, 0.955, -0.22],
    [0.21, 0.93, -0.4],
  ])
    e(0.19, 0.2, 0.09, 3139286, t, o, 0.3).rotation.z = n;
  e(0.16, 0.12, 0.03, 16765757, 0, -0.5, 0.245);
  for (const t of [-0.2, 0.2])
    e(0.2, 0.3, 0.04, 15922424, 0.95 * t, 0.33, 0.222).rotation.z = 1.4 * t;
  for (const n of [t.aL, t.aR]) e(0.24, 0.24, 0.26, o, 0, -1.02, 0, n);
  for (const n of [t.lL, t.lR])
    (e(0.38, 0.09, 0.48, 3139286, 0, -1.15, 0.06, n),
      e(0.29, 0.17, 0.29, o, 0, -0.42, 0, n));
}
const gun = player.userData.aR.children[2],
  shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.54, 10).rotateX(-Math.PI / 2),
    ns(
      new THREE.MeshBasicMaterial({
        color: 0,
        transparent: !0,
        opacity: 0.38,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
    ),
  );
scene.add(shadow);
// ---------- Coches ----------
// luces de neón bajo los deportivos
const pp = () =>
    inCar ? inCar.g.position : inBoat ? inBoat.g.position : player.position,
  carCols = [
    13840175, 1668818, 16498733, 3706428, 8069026, 15658734, 16740096, 3355443,
    48340, 15277667, 7951688, 10275941,
  ],
  beamTx = mkTx((t) => {
    for (let o = 0; o < 32; o += 2) {
      const e = 8 + 0.75 * o,
        n = 0.75 * (1 - o / 32);
      for (let a = 0; a < 32; a += 2) {
        const s = 1 - Math.abs(a + 1 - 16) / (e / 2);
        s > 0 &&
          ((t.fillStyle =
            "rgba(255,236,180," + (n * Math.min(1, 2 * s)).toFixed(3) + ")"),
          t.fillRect(a, o, 2, 2));
      }
    }
  }),
  beamG = new THREE.PlaneGeometry(9, 13).rotateX(-Math.PI / 2),
  beamM = ns(
    new THREE.MeshBasicMaterial({
      map: beamTx,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      fog: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  ),
  ugTx = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = 64;
    const o = t.getContext("2d");
    (o.translate(32, 32), o.scale(1, 1));
    const e = o.createRadialGradient(0, 0, 6, 0, 0, 31);
    return (
      e.addColorStop(0, "rgba(255,255,255,1)"),
      e.addColorStop(0.45, "rgba(255,255,255,.7)"),
      e.addColorStop(1, "rgba(255,255,255,0)"),
      (o.fillStyle = e),
      o.fillRect(-32, -32, 64, 64),
      new THREE.CanvasTexture(t)
    );
  })(),
  UGC = [2221823, 16725448, 9305914],
  ugG = new THREE.PlaneGeometry(4.6, 7.2).rotateX(-Math.PI / 2),
  stripG = new THREE.BoxGeometry(0.07, 0.09, 3.5),
  UGM = UGC.map((t) =>
    ns(
      new THREE.MeshBasicMaterial({
        map: ugTx,
        color: t,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1,
        blending: THREE.AdditiveBlending,
        fog: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      }),
    ),
  ),
  UGS = UGC.map((t) => ns(new THREE.MeshBasicMaterial({ color: t })));
let ugN = 0;
function addUnderglow(car) {
  const i = ugN++ % 3,
    q = new THREE.Group(),
    a = new THREE.Mesh(ugG, UGM[i]);
  a.position.y = 0.12;
  a.renderOrder = 1;
  q.add(a);
  for (const s of [-1.05, 1.05]) {
    const b = new THREE.Mesh(stripG, UGS[i]);
    b.position.set(s, 0.46, 0);
    q.add(b);
  }
  car.g.add(q);
  car.ug = q;
}
// v7: personalidad de cada vehículo · mx: velocidad máxima (m/s) · pw: aceleración · brk: frenada · ag: agilidad · roll/air: resistencia al soltar
// ---------- v8: moto de calle ----------
const VT = {
    sedan: { mx: 24, pw: 6, brk: 28, ag: 1.03, roll: 1.8, air: 0.0048 },
    taxi: { mx: 23.2, pw: 5.7, brk: 27, ag: 1, roll: 1.8, air: 0.0048 },
    van: { mx: 19.6, pw: 3.9, brk: 21, ag: 0.83, roll: 1.35, air: 0.0046 },
    sport: { mx: 29.5, pw: 7.9, brk: 35, ag: 1.14, roll: 1.9, air: 0.0037 },
    cop: { mx: 25.8, pw: 7.6, brk: 31, ag: 1.06, roll: 1.8, air: 0.0048 },
    moto: { mx: 28, pw: 9.6, brk: 30, ag: 1.38, roll: 1.7, air: 0.0044 },
  },
  MOTO_NEON = [2221823, 16725448, 9305914, 16765757];
function buildMoto(body, bm) {
  const dk = 0x15161c,
    gr = 0x8a8f9c;
  const paint = (w, h, d, x, y, z, rx) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bm);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    body.add(m);
    return m;
  };
  for (const [z, r] of [
    [1.02, 0.48],
    [-0.96, 0.5],
  ]) {
    const w = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.26, 12),
      mat(0x101014),
    );
    w.rotation.z = Math.PI / 2;
    w.position.set(0, r, z);
    body.add(w);
    const h = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.52, r * 0.52, 0.29, 10),
      mat(gr),
    );
    h.rotation.z = Math.PI / 2;
    h.position.set(0, r, z);
    body.add(h);
  }
  paint(0.46, 0.34, 0.82, 0, 1.0, 0.18);
  paint(0.4, 0.24, 0.72, 0, 1.02, -0.82, 0.16);
  paint(0.5, 0.46, 0.34, 0, 1.17, 0.76, 0.22);
  paint(0.16, 0.1, 0.62, 0, 0.98, 1.02);
  box(0.34, 0.14, 0.86, dk, 0, 0.99, -0.46, body);
  box(0.46, 0.42, 0.84, dk, 0, 0.64, 0, body);
  box(0.5, 0.14, 0.6, gr, 0, 0.5, 0.02, body);
  box(0.15, 0.15, 1.3, gr, 0.3, 0.52, -0.74, body);
  box(0.19, 0.19, 0.34, 0x44464e, 0.3, 0.54, -1.36, body);
  for (const s of [-0.17, 0.17]) {
    box(0.09, 0.92, 0.09, gr, s, 0.86, 0.92, body).rotation.x = -0.3;
    box(0.09, 0.1, 0.9, dk, s, 0.56, -0.55, body);
  }
  box(0.98, 0.08, 0.08, dk, 0, 1.42, 0.58, body);
  for (const s of [-0.46, 0.46])
    box(0.16, 0.12, 0.12, 0x333844, s, 1.42, 0.58, body);
  box(0.34, 0.24, 0.04, 0x9fd4ff, 0, 1.5, 0.86, body).rotation.x = -0.5;
  box(0.26, 0.18, 0.07, 0xffffcc, 0, 1.2, 0.95, body);
  box(0.24, 0.1, 0.05, 0xff2222, 0, 1.07, -1.19, body);
  for (const m of body.children) m.userData.stock = true; // world/moto_model.js las sustituye
}
function motoNeon(car, c) {
  if (!car.mn) {
    car.mn = new THREE.MeshBasicMaterial({ color: c });
    for (const s of [-0.245, 0.245]) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 1.25), car.mn);
      a.position.set(s, 0.84, 0.05);
      car.body.add(a);
    }
  }
  car.mn.color.setHex(c);
}
// piloto genérico sentado (tráfico)
function mkRider(sh) {
  const g = new THREE.Group();
  g.position.set(0, 1.1, -0.38);
  const pants = 0x23262f;
  box(0.42, 0.24, 0.36, pants, 0, 0, 0, g);
  const up = new THREE.Group();
  up.rotation.x = 0.42;
  g.add(up);
  box(0.56, 0.66, 0.32, sh, 0, 0.42, 0, up);
  box(0.32, 0.3, 0.32, 0xf1c27d, 0, 0.92, 0.02, up);
  box(0.42, 0.28, 0.42, 0x15151b, 0, 1.06, 0, up);
  box(0.34, 0.1, 0.04, 0x45fff0, 0, 0.96, 0.2, up);
  for (const s of [-0.37, 0.37]) {
    const a = new THREE.Group();
    a.position.set(s, 0.68, 0);
    a.rotation.x = -1.42;
    up.add(a);
    box(0.17, 0.74, 0.17, sh, 0, -0.34, 0, a);
  }
  for (const s of [-0.31, 0.31]) {
    const l = new THREE.Group();
    l.position.set(s, 0, 0);
    l.rotation.x = -1.12;
    g.add(l);
    box(0.2, 0.76, 0.2, pants, 0, -0.36, 0, l);
    box(0.22, 0.18, 0.34, 0x0b0b10, 0, -0.74, 0.08, l);
  }
  return g;
}
// la protagonista montada: copia de su propio modelo (comparte materiales, así conserva la ropa elegida)
function mkHeroRider() {
  const u = player.userData,
    wrap8 = new THREE.Group();
  wrap8.position.set(0, 1.13, -0.4);
  wrap8.rotation.x = 0.4;
  const r = rig.clone(true);
  r.position.set(0, 0.85 * HS, 0);
  r.rotation.set(0, 0, 0);
  r.scale.setScalar(HS);
  r.visible = true;
  const at = (m) => r.children[rig.children.indexOf(m)];
  for (const [m, s] of [
    [u.lL, -1],
    [u.lR, 1],
  ]) {
    const q = at(m);
    if (q) {
      q.position.x = s * 0.42;
      q.rotation.set(-1.52, 0, s * 0.05);
    }
  }
  for (const m of [u.aL, u.aR]) {
    const q = at(m);
    if (q) q.rotation.set(-1.42, 0, 0);
  }
  {
    const q = at(u.aR),
      i = u.aR.children.indexOf(gun);
    if (q && i >= 0) q.children[i].visible = false;
  }
  for (const m of [u.tL, u.tR]) {
    const q = at(m);
    if (q) q.rotation.set(0.9, 0, m === u.tL ? 0.2 : -0.2);
  }
  wrap8.add(r);
  return wrap8;
}
function motoUpdate(t) {
  for (const o of cars) {
    if (!o.moto) continue;
    const e = o === inCar && hp > 0;
    e && !o.pr
      ? ((o.pr = mkHeroRider()), o.body.add(o.pr))
      : !e && o.pr && (o.body.remove(o.pr), (o.pr = null));
    const n = o.ai && !o.dead && !e;
    (n &&
      !o.nr &&
      ((o.nr = mkRider(MOTO_NEON[(o.id8 || 0) % 4])), o.body.add(o.nr)),
      o.nr && (o.nr.visible = n));
    const a = t > 0 ? clamp(wrap(o.h - (o.lh ?? o.h)) / t, -3.2, 3.2) : 0;
    o.lh = o.h;
    const s = o.dead
      ? 1.25
      : !e && !o.ai && o.sp < 1
        ? 0.14
        : o.y < 0.3 && o.sp > 1.5
          ? clamp(-a * o.sp * 0.044, -0.72, 0.72)
          : 0;
    if (
      ((o.lean = (o.lean || 0) + (s - (o.lean || 0)) * Math.min(1, 9 * t)),
      (o.body.rotation.z += o.lean),
      o.ejectV)
    ) {
      const t = o.ejectV;
      if (((o.ejectV = 0), o === inCar && hp > 0)) {
        const e = o.ejX,
          n = o.ejZ;
        (exitCar(o),
          (player.position.y += 0.35),
          (PS.gr = !1),
          (PS.vy = 6.2),
          (PS.vx = e * Math.min(9, 0.4 * t)),
          (PS.vz = n * Math.min(9, 0.4 * t)),
          (PS.jumped = !1),
          (face = Math.atan2(e, n)),
          (o.vx *= 0.3),
          (o.vz *= 0.3),
          (o.sh = 1.6),
          (shake = Math.max(shake, 0.9)),
          (camDip = Math.max(camDip, 0.4)),
          msg("¡Saliste volando de la moto!", 1600));
      }
    }
  }
}
function mkCar(t, o, e, n, a) {
  const s = new THREE.Group(),
    r = new THREE.Group(),
    i = new THREE.MeshPhongMaterial({ color: t, specular: 0x4a5a80, shininess: 55 });
  s.add(r);
  const c = (a && a.ty) || "sedan";
  let l = null,
    f = null;
  if ("moto" == c) buildMoto(r, i);
  else {
    ((l = new THREE.Mesh(new THREE.BoxGeometry(2, 0.7, 4.2), i)),
      (l.position.y = 0.75),
      r.add(l),
      (f = box(1.7, 0.6, 2.2, 10474751, 0, 1.4, -0.2, r)));
    for (const t of [-1, 1])
      for (const o of [-1.3, 1.3]) {
        const e = new THREE.Mesh(
          new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10),
          mat(1118481),
        );
        ((e.rotation.z = Math.PI / 2), e.position.set(t, 0.4, o), s.add(e));
      }
    (box(0.4, 0.2, 0.1, 16777164, 0.6, 0.8, 2.1, r),
      box(0.4, 0.2, 0.1, 16777164, -0.6, 0.8, 2.1, r),
      box(0.4, 0.2, 0.1, 16720418, 0.6, 0.8, -2.1, r),
      box(0.4, 0.2, 0.1, 16720418, -0.6, 0.8, -2.1, r));
  }
  const p = Object.assign(
    {
      g: s,
      body: r,
      bm: i,
      vx: 0,
      vz: 0,
      h: n,
      grip: 8,
      hp: 100,
      m: 1,
      sh: 0,
      sk: 0,
      sp: 0,
      ai: !1,
      cop: !1,
      dead: !1,
      pan: 0,
      tc: 0,
      ax: "z",
      line: 0,
      sg: 1,
      tv: 11,
      stk: 0,
      rev: 0,
      sht: 2,
      y: 0,
      vy: 0,
      vf: 0,
      slip: 0,
      off: Math.random() < 0.5 ? 1 : -1,
      blk: !1,
      swat: !1,
      nit: !1,
      col0: t,
      ty: c,
    },
    a,
  );
  return (
    "van" == c
      ? (l.scale.set(1.05, 1.9, 1.1),
        (l.position.y = 1),
        f.scale.set(1, 0.55, 0.05),
        f.position.set(0, 1.35, 2.34),
        (p.hp = 140),
        (p.m = 1.5))
      : "sport" == c
        ? ((l.scale.y = 0.75),
          (l.position.y = 0.7),
          f.scale.set(0.95, 0.7, 0.8),
          f.position.set(0, 1.2, -0.1),
          box(1.8, 0.12, 0.5, 1118481, 0, 1.25, -1.9, r),
          (p.hp = 80))
        : "moto" == c
          ? ((p.moto = !0),
            (p.hp = 75),
            (p.m = 0.45),
            (p.id8 = cars.length),
            motoNeon(p, MOTO_NEON[cars.length % 4]))
          : "taxi" == c &&
            (i.color.set(16766464),
            (p.col0 = 16766464),
            box(0.6, 0.25, 0.3, 16777215, 0, 1.85, -0.2, r)),
    p.cop &&
      (i.color.set(15921906),
      (p.lr = box(0.5, 0.25, 0.4, 16716049, -0.45, 1.8, 0, r)),
      (p.lb = box(0.5, 0.25, 0.4, 1127423, 0.45, 1.8, 0, r)),
      (p.m = 1.2)),
    Object.assign(p, VT[p.cop ? "cop" : c] || VT.sedan),
    a && a.mx && (p.mx = a.mx),
    (p.nmCd = 0),
    (p.arm = 0),
    (p.stunt = !1),
    (p.safe = 0),
    (s.rotation.order = "YXZ"),
    (p.beam = new THREE.Mesh(beamG, beamM)),
    p.beam.position.set(0, 0.14, 8.6),
    (p.beam.visible = night > 0.15),
    s.add(p.beam),
    s.position.set(o, 0, e),
    (s.rotation.y = n),
    scene.add(s),
    cars.push(p),
    "sport" != c || p.cop || addUnderglow(p),
    p.moto && (addUnderglow(p), p.ug.scale.set(0.4, 1, 0.52)),
    HDON && carStyle(p),
    p
  );
}
const pickTy = () => {
  const t = Math.random();
  return t < 0.13
    ? "van"
    : t < 0.31
      ? "sport"
      : t < 0.39
        ? "taxi"
        : t < 0.51
          ? "moto"
          : "sedan";
};
function mkTraffic(o) {
  const q = laneSpot(25, { x: 30, z: 10 });
  if (!q) return null;
  const car = mkCar(
    carCols[rnd(0, 12)],
    q.x,
    q.z,
    q.h,
    Object.assign({ ai: true, tv: 9.5 + Math.random() * 4, ty: pickTy() }, o),
  );
  car.vx = Math.sin(q.h) * car.tv;
  car.vz = Math.cos(q.h) * car.tv;
  startLane(car, q.e, q.dir, q.s + 2);
  return car;
}
function mkPatrol() {
  return mkTraffic({ cop: true, patrol: true, ty: "sedan", tv: 11 });
}
function spawnCars() {
  for (let i = 0; i < 36; i++) mkTraffic();
  for (let i = 0; i < 4; i++) mkPatrol();
  for (let i = 0; i < 12; i++) {
    const p = roadPt(),
      x = p.x + Math.cos(p.h) * 5,
      z = p.z - Math.sin(p.h) * 5;
    if (Math.hypot(x - 30, z - 10) > 25 && isRoad(x, z) && !blocked(x, z))
      mkCar(carCols[rnd(0, 12)], x, z, p.h, { ty: pickTy() });
  }
  mkCar(0xff4081, 30, 24, 0, { ty: "sport" });
  // motos aparcadas: junto a la salida, en el Parque Extremo y en dos paseos
  for (const [x, z, h, c] of [
    [36.2, 17, 0, 0xff2f92],
    [161, 114.5, Math.PI / 2, 0x45fff0],
    [199, 126, -Math.PI / 2, 0xffd33d],
    [-33.4, 104, 0, 0x9f6bff],
    [104, 26.5, Math.PI / 2, 0x7dff8a],
  ]) {
    const q = mkCar(c, x, z, h, { ty: "moto" });
    q.parked8 = true;
  }
  for (const q of INTCARS)
    mkCar(carCols[rnd(0, 12)], q.x, q.z, q.h, { ty: "sport", garage: true });
}
function boom(t, o, e) {
  fxAdd(t, 0.2, o, 16754240, 13, 0.55, !0, 1);
  for (let e = 0; e < 34; e++) {
    const e = 6.28 * Math.random(),
      n = 3 + 9 * Math.random();
    puff(
      t,
      1 + Math.random(),
      o,
      Math.cos(e) * n,
      3 + 7 * Math.random(),
      Math.sin(e) * n,
      0.9,
      Math.random() < 0.5 ? "f" : "o",
      1.6,
    );
  }
  for (let e = 0; e < 10; e++)
    puff(
      t + 2 * R(),
      1.5,
      o + 2 * R(),
      3 * R(),
      2 + 3 * Math.random(),
      3 * R(),
      1.6,
      "s",
      2.4,
    );
  (snd(45, 0.7, "sawtooth", 0.2),
    snd(90, 0.4, "square", 0.1),
    (shake = Math.max(shake, 0.9)),
    flt("", t, 3.5, o, "#ffb04d"));
  const n = pp(),
    a = Math.hypot(n.x - t, n.y || 0, n.z - o);
  a < 10 && e !== inCar && hp > 0 && hurt(Math.round(28 * (1 - a / 10)), t, o);
  const s = playerDid(e) || e === inCar || e === inBoat;
  s && report("explosion", t, o);
  for (const e of enemies)
    !e.dead &&
      Math.hypot(e.g.position.x - t, e.g.position.z - o) < 8 &&
      killEnemy(e, !0, s ? "boom" : "ai");
  for (const n of BOATS)
    if (n !== e && !n.dead) {
      const e = Math.hypot(n.g.position.x - t, n.g.position.z - o);
      e < 9 && (s && (n.byP = tm), boatDmg(n, 45 * (1 - e / 9)));
    }
  for (const n of cars)
    if (n !== e && !n.dead) {
      const e = n.g.position.x - t,
        a = n.g.position.z - o,
        r = Math.hypot(e, a);
      if (r < 9) {
        const t = 1 - r / 9;
        ((n.vx += (e / (r || 1)) * 18 * t),
          (n.vz += (a / (r || 1)) * 18 * t),
          (n.vy = Math.max(n.vy, 5 * t)),
          n.y <= 0 && (n.y = 0.01),
          (n.pan = 3),
          s && (n.byP = tm),
          carDmg(n, 40 * t));
      }
    }
  scare(t, o, 40, "explosion");
}
spawnCars();
const stuntSafe = (t) => t.stunt || t.safe > 0;
// coche que vuela desde una rampa: el golpe no le hace daño
function stuntLand(t, o) {
  const e = t.g.position,
    n = Math.sin(t.h),
    a = Math.cos(t.h);
  ((t.stunt = !1), (t.safe = 0.9), (t.sh = Math.max(t.sh, 0.8)));
  for (const t of [-1.4, 1.4])
    (sparks(e.x + n * t, e.z + a * t, 6),
      dust(e.x + n * t, 0, e.z + a * t, 7, 4.5));
  for (let t = 0; t < 5; t++)
    puff(
      e.x + 2.5 * R(),
      0.5,
      e.z + 4 * R(),
      3 * R(),
      1 + Math.random(),
      3 * R(),
      0.9,
      "s",
      1.7,
    );
  if (
    (sfxLand(Math.min(24, 1.2 * o)),
    noise(0.22, 260, 0.2, "lowpass"),
    t === inCar &&
      ((shake = Math.max(shake, 0.45)), (camDip = Math.max(camDip, 0.5))),
    t === inCar && t.spun)
  ) {
    const e = Math.abs(wrap(t.spin));
    Math.abs(t.spin) > 1.1 &&
      e >= 0.7 &&
      msg("Aterrizaje torcido · sin premio", 1500);
  }
  ((t.spun = !1), (t.spinV = 0), (t.spin = wrap(t.spin || 0)));
}
function carDmg(c, d) {
  if (c.dead || (CHEAT.on && c === inCar)) return;
  c.hp -= d;
  if (c.hp <= 0) {
    if (c.ug) c.ug.visible = false;
    if (c.cop) {
      const rw = (c.swat ? 250 : 120) * Math.max(1, stars);
      money += rw;
      if (playerDid(c)) reportCop(c, c.g.position.x, c.g.position.z);
      flt(
        "Policía neutralizado +$" + rw,
        c.g.position.x,
        3,
        c.g.position.z,
        "#7dff8a",
      );
    }
    c.dead = true;
    c.ai = false;
    c.bm.color.set(0x1c1c1c);
    boom(c.g.position.x, c.g.position.z, c);
    if (c === inCar) {
      hurt(20);
      toggleCar(true);
    }
  }
}
function crash(t, o, e, n) {
  o > 9 && PEOPLE.event("crash", e, n, 26);
  if (
    (sparks(e, n, Math.min(10, 0 | o)),
    t.moto && t === inCar && o > 13 && !stuntSafe(t) && !t.dead && !CHEAT.on)
  ) {
    const e = (t.vf || 0) < 0 ? -1 : 1;
    ((t.ejectV = o), (t.ejX = Math.sin(t.h) * e), (t.ejZ = Math.cos(t.h) * e));
  }
  ((t === inCar || Math.hypot(e - cam.position.x, n - cam.position.z) < 45) &&
    sfxCrash(t === inCar ? o : 0.45 * o),
    (t.sh = Math.max(t.sh, o / 2)),
    t === inCar &&
      ((shake = Math.max(shake, o / 14)),
      o > 12 && !stuntSafe(t) && hurt(1.2 * (o - 12), e, n)));
}
// altura del coche sobre su suelo (0 = ruedas apoyadas)
const carH = (c) => c.y - (c.gy || 0);
function drive(c, thr, st, hb, dt, idle) {
  const air = c === inCar && carH(c) > 0.25;
  if (air) {
    NITRO.air(c, Math.sin(c.h), Math.cos(c.h), dt);
    thr = 0;
    hb = false;
  }
  const keepX = c.vx,
    keepZ = c.vz;
  const fx = Math.sin(c.h),
    fz = Math.cos(c.h),
    p = c.g.position;
  let vf = c.vx * fx + c.vz * fz,
    vl = -c.vx * fz + c.vz * fx;
  const a = c.dead ? 0 : thr,
    slip = Math.abs(vl),
    me = c === inCar;
  c.slip = slip;
  // derrape con turbo (world/handling.js): solo el vehículo del jugador
  const drifting = me && KART.drift(c, st, hb, vf, air, dt),
    wheelie = c.moto && c.wh > 0.6;
  const cap = c.nit ? c.mx + 7.5 : c.mx + (wheelie ? 2.5 : 0),
    braking = !!a && ((a > 0 && vf < -1) || (a < 0 && vf > 1));
  c.brkK = braking ? Math.min(1, (c.brkK || 0) + dt * (me ? 5 : 12)) : 0;
  // al jugador cada vehículo le pesa distinto: la furgoneta necesita más distancia
  const bite = me ? 0.85 / (1 + Math.max(0, c.m - 1) * 0.3) : 1;
  if (braking)
    vf -=
      Math.sign(vf) *
      Math.min(Math.abs(vf), c.brk * bite * (0.45 + 0.55 * c.brkK) * Math.abs(a) * dt);
  else if (a > 0) {
    // curva progresiva: arranque contenido, empuje pleno a media marcha y cada vez menos cerca de la punta
    if (vf > cap) vf -= (vf - cap) * Math.min(1, 1.1 * dt);
    else {
      const x = clamp(vf / cap, 0, 1),
        P2 = c.nit ? c.pw * 1.6 + 2.5 : c.pw;
      vf = Math.min(
        cap,
        vf +
          P2 *
            (0.86 + 0.14 * clamp(vf / 8, 0, 1)) *
            (1 - 0.82 * Math.pow(x, 2.2)) *
            a *
            dt,
      );
    }
  } else if (a < 0) vf = Math.max(Math.min(vf, -9), vf + a * 8 * dt);
  else
    vf -=
      Math.sign(vf) *
      Math.min(
        Math.abs(vf),
        (idle || c.dead ? 14 : c.roll + c.air * vf * vf) * dt,
      );
  if (hb) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (drifting ? 1.5 : 14) * dt);
  vf = clamp(vf, -12, 60);
  // volante del jugador: entra de forma gradual, así un toque corto de tecla no descoloca el coche
  if (me) {
    const cur2 = c.stw || 0,
      // la moto se acuesta antes de girar: entra y sale más suave que un coche
      rate = Math.abs(st) > Math.abs(cur2) && st * cur2 >= 0 ? (c.moto ? 4 : 5) : c.moto ? 8 : 13;
    c.stw = cur2 + clamp(st - cur2, -rate * dt, rate * dt);
    st = c.stw;
  }
  // el derrape sin freno de mano solo aparece si se mantiene el volante a fondo a mucha velocidad
  c.hsT =
    a > 0 && Math.abs(st) > 0.92 && vf > c.mx * 0.8 && c.ty != "van"
      ? (c.hsT || 0) + dt
      : 0;
  const tg = drifting ? (c.moto ? 6 : 3.8) : hb ? 1 : c.hsT > 0.55 ? 4.6 : c.moto ? 12 : 8;
  c.grip +=
    (tg - c.grip) * Math.min(1, dt * (tg < c.grip ? (hb ? 14 : 5) : 2.2));
  const total = Math.hypot(vf, vl);
  vl *= Math.exp(-c.grip * dt);
  // derrapando no se pierde velocidad: lo que se va de lado vuelve hacia delante
  if (drifting && a >= 0) {
    vf = Math.max(vf, Math.sqrt(Math.max(0, total * total - vl * vl)));
    const now = Math.hypot(vf, vl),
      limit = Math.max(cap, total - 4 * dt); // tampoco se gana más allá de la punta
    if (now > limit) ((vf *= limit / now), (vl *= limit / now));
  }
  c.vx = fx * vf - fz * vl;
  c.vz = fz * vf + fx * vl; // velocidad separada de la orientación
  // a más velocidad el volante responde menos: curvas amplias y estables
  const agil = me
    ? c.ag *
      (hb ? 1 : 1 / (1 + Math.max(0, Math.abs(vf) - 13) * 0.032)) *
      (!hb && Math.abs(vf) < 13 ? 1.06 : 1)
    : 1;
  // derrapando el giro queda fijado a un lado y el volante lo abre o lo cierra
  const turn = drifting ? clamp(c.driftDir * 0.66 + st * 0.48, -1.15, 1.15) * 1.55 : st * (hb ? 2.5 : 1.9);
  c.h += turn * dt * agil * (wheelie ? 0.45 : c.moto && !hb ? 1.12 : 1) * clamp(vf / 7, -1, 1);
  if (air) {
    // sin ruedas en el suelo el volante no cambia la trayectoria
    c.vx = keepX;
    c.vz = keepZ;
    vf = c.vx * Math.sin(c.h) + c.vz * Math.cos(c.h);
  }
  c.vf = vf;
  p.x += c.vx * dt;
  p.z += c.vz * dt;
  if (c.spin && carH(c) <= 0 && !c.stunt) {
    c.spin *= Math.exp(-14 * dt);
    if (Math.abs(c.spin) < 0.02) c.spin = 0;
  }
  c.g.rotation.y = c.h + (c.spin || 0);
  // altura del suelo bajo el coche (puentes) y velocidad vertical que impone la pendiente
  const gy = spanAt(p.x, p.z, c.y),
    was = c.gy || 0,
    rise = Math.abs(gy - was) < 0.3 && dt > 0 ? (gy - was) / dt : 0;
  if (c.up || c.y > was + 0.002 || c.vy > 0) {
    c.vy -= 26 * dt;
    c.y += c.vy * dt;
    if (c.y <= gy) {
      c.y = gy;
      c.up = false;
      const hit = Math.min(0, rise) - c.vy; // caer a favor de la bajada es un golpe suave
      if (hit > 3) NITRO.landed(c, hit);
      if (c.stunt) stuntLand(c, hit);
      else if (hit > 5) {
        crash(c, hit, p.x, p.z);
        sparks(p.x, p.z, 8);
      }
      c.vy = 0;
    }
  } else if ((c.gv || 0) - rise > 28 * dt && (c.gv || 0) > -1) {
    // cresta tomada rápido: el suelo se aleja antes de que la gravedad lo alcance
    c.vy = c.gv - 26 * dt;
    c.y = Math.max(gy, was + c.vy * dt);
    c.up = true;
  } else c.y = gy;
  c.gv = rise;
  c.gy = gy;
  p.y = c.y;
  if (c.safe > 0) c.safe -= dt;
  {
    const high = carH(c),
      slope =
        (spanAt(p.x + Math.sin(c.h) * 1.2, p.z + Math.cos(c.h) * 1.2, c.y) -
          spanAt(p.x - Math.sin(c.h) * 1.2, p.z - Math.cos(c.h) * 1.2, c.y)) /
        2.4,
      pt =
        high > 0.12
          ? clamp(-c.vy * 0.022, -0.24, 0.3)
          : -Math.atan(clamp(slope, -0.4, 0.4));
    c.g.rotation.order = "YXZ";
    c.g.rotation.x +=
      (pt - c.g.rotation.x) * Math.min(1, (high > 0.12 ? 5 : 16) * dt);
  }
  c.sp = Math.hypot(c.vx, c.vz);
  c.sk -= dt;
  if (c.sp > 5 && (slip > 3 || (hb && c.sp > 8)) && c.sk <= 0) {
    c.sk = 0.035;
    const rx = -fz,
      rz = fx,
      bx = p.x - fx * 1.4,
      bz = p.z - fz * 1.4,
      an = Math.atan2(c.vx, c.vz);
    skid(bx + rx * 0.85, bz + rz * 0.85, an);
    skid(bx - rx * 0.85, bz - rz * 0.85, an);
    puff(bx, 0.4, bz, R(), 1 + Math.random(), R(), 0.9, "s", 1.6);
  }
  if (c.hp < 40 && Math.random() < dt * 8)
    puff(p.x + fx * 1.6, 1.3, p.z + fz * 1.6, 0, 2, 0, 0.8, "s", 1.2);
  c.body.position.x = R() * c.sh * 0.15;
  c.body.rotation.z = R() * c.sh * 0.1;
  c.sh = Math.max(0, c.sh - dt * 5);
  NITRO.settle(c, dt);
}
function carWorld(c) {
  const p = c.g.position,
    fx = Math.sin(c.h),
    fz = Math.cos(c.h);
  const half = c.moto ? 0.78 : 1.3,
    rad = c.moto ? 0.55 : 1.15;
  if (!c.moto && carH(c) < 1)
    for (const q of PROM) {
      const u = (q.v ? p.x : p.z) - q.r;
      if (Math.abs(u) > 10) continue;
      const w = q.v ? p.z : p.x,
        ext = Math.abs(q.v ? fz : fx) * 2.1 + Math.abs(q.v ? fx : fz) * 1.05;
      for (const [L, out] of [
        [q.a + 1.4, -1],
        [q.b - 1.4, 1],
      ]) {
        const d = (w - L) * out;
        if (d < ext && d > -2.2) {
          const nv = L + out * ext,
            k8 = q.v ? "z" : "x",
            vk = q.v ? "vz" : "vx",
            vn = c[vk] * out;
          p[k8] = nv;
          if (vn < 0) {
            c[vk] -= 1.3 * vn * out;
            if (-vn > 5) {
              crash(c, -vn, p.x, p.z);
              if (-vn > 10 && !stuntSafe(c) && !(c.cop && c !== inCar))
                carDmg(c, (-vn - 10) * 3);
            }
          }
        }
      }
    }
  for (const o of [-half, half]) {
    const q = { x: p.x + fx * o, z: p.z + fz * o },
      ox = q.x,
      oz = q.z,
      n = pushN(q, rad, c.y);
    if (n) {
      p.x += q.x - ox;
      p.z += q.z - oz;
      const vn = c.vx * n.x + c.vz * n.z;
      if (vn < 0) {
        let bounce = 1.4;
        if (c === inCar) {
          // 0 = roce de costado, 1 = de frente
          const head = Math.min(1, -vn / (Math.hypot(c.vx, c.vz) || 1));
          bounce = 1.04 + 0.36 * head;
          const side = n.x * fz - n.z * fx; // hacia qué lado hay salida
          if (-vn > 1.5) {
            // el golpe en una esquina gira el coche y lo saca del muro
            c.h += clamp(o * side * Math.min(-vn, 12) * 0.006, -0.09, 0.09);
            if (head < 0.5) sparks(q.x - n.x * rad, q.z - n.z * rad, 4);
          }
          // acelerando en diagonal contra un muro, el morro se va acomodando para no atorarse
          if (-vn > 0.05 && head < 0.85 && o * (c.vf || 0) > 0) c.h += Math.sign(o * side) * 0.016;
        }
        c.vx -= bounce * vn * n.x;
        c.vz -= bounce * vn * n.z;
        if (-vn > 5) {
          crash(c, -vn, q.x, q.z);
          if (-vn > 10 && !stuntSafe(c) && !(c.cop && c !== inCar))
            carDmg(c, (-vn - 10) * 3);
        }
      }
    }
  }
}
function carCar() {
  for (let i = 0; i < cars.length; i++)
    for (let k2 = i + 1; k2 < cars.length; k2++) {
      const a = cars[i],
        b = cars[k2],
        pa = a.g.position,
        pb = b.g.position,
        dx = pb.x - pa.x,
        dz = pb.z - pa.z;
      if (Math.abs(dx) > 3 || Math.abs(dz) > 3 || Math.abs(pb.y - pa.y) > 2.2) continue;
      const d = Math.hypot(dx, dz),
        need = (a.moto ? 0.75 : 1.4) + (b.moto ? 0.75 : 1.4);
      if (d >= need || d < 0.01) continue;
      const nx = dx / d,
        nz = dz / d,
        ov = need - d,
        t = a.m + b.m;
      pa.x -= (nx * ov * b.m) / t;
      pa.z -= (nz * ov * b.m) / t;
      pb.x += (nx * ov * a.m) / t;
      pb.z += (nz * ov * a.m) / t;
      const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (rel > 4 && (a === inCar || b === inCar)) {
        a.byP = tm;
        b.byP = tm;
      }
      if (rel > 0) {
        const J = (1.4 * rel) / (1 / a.m + 1 / b.m);
        a.vx -= (J / a.m) * nx;
        a.vz -= (J / a.m) * nz;
        b.vx += (J / b.m) * nx;
        b.vz += (J / b.m) * nz;
        if (rel > 5) {
          const mx = (pa.x + pb.x) / 2,
            mz = (pa.z + pb.z) / 2;
          crash(a, rel, mx, mz);
          crash(b, rel, mx, mz);
          if (rel > 8) {
            const own = a !== inCar && b !== inCar;
            if (!stuntSafe(a) && !(own && a.cop))
              carDmg(a, (rel - 8) * 2.5 * b.m);
            if (!stuntSafe(b) && !(own && b.cop))
              carDmg(b, (rel - 8) * 2.5 * a.m);
          }
          if (a.ai) a.pan = 3;
          if (b.ai) b.pan = 3;
          if (a === inCar || b === inCar) {
            const o = a === inCar ? b : a;
            if (o.cop && !o.dead && rel > 14)
              reportCop(o, o.g.position.x, o.g.position.z);
          }
        }
      }
    }
}
// ---------- Lanchas y motos de agua ----------
const VC = new THREE.MeshLambertMaterial({ vertexColors: !0 });
function bake(group, skip, own) {
  const P = [],
    N = [],
    C = [],
    list = group.children.filter(
      (q) =>
        q.isMesh &&
        !(skip && skip.includes(q)) &&
        (own ? q.material === own : true),
    );
  if (list.length < 2) return;
  for (const q of list) {
    q.updateMatrix();
    const g = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone();
    g.applyMatrix4(q.matrix);
    const a = g.attributes.position.array,
      c = q.material.color;
    P.push(...a);
    N.push(...g.attributes.normal.array);
    for (let i = 0; i < a.length / 3; i++) C.push(c.r, c.g, c.b);
    g.dispose();
    group.remove(q);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  if (!own) g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  group.add(new THREE.Mesh(g, own || VC));
}
const BT = {
  lancha: {
    w: 1.15,
    bow: 2.9,
    stern: 1.8,
    r: 1.9,
    acc: 6.6,
    max: 20.5,
    turn: 1.45,
    hp: 100,
  },
  moto: {
    w: 0.55,
    bow: 1.5,
    stern: 1.05,
    r: 1.15,
    acc: 9.8,
    max: 23.5,
    turn: 2.15,
    hp: 60,
  },
};
function bowGeo(w, h, len) {
  const g = new THREE.CylinderGeometry(0.001, w * 0.7071, len, 4);
  g.rotateY(Math.PI / 4);
  g.rotateX(Math.PI / 2);
  g.scale(1, h / w, 1);
  return g;
}
function mkBoat(ty, x, z, h, o) {
  const T = BT[ty],
    col = (o && o.col) || carCols[rnd(0, 12)],
    g = new THREE.Group(),
    body = new THREE.Group(),
    bm = new THREE.MeshLambertMaterial({ color: col });
  g.add(body);
  const part = (geo, m, px, py, pz) => {
    const q = new THREE.Mesh(geo, m);
    q.position.set(px, py, pz);
    body.add(q);
    return q;
  };
  if (ty == "lancha") {
    part(new THREE.BoxGeometry(2.3, 0.6, 3.6), bm, 0, 0.2, 0);
    part(bowGeo(2.3, 0.6, 1.8), bm, 0, 0.2, 2.7);
    box(2.36, 0.14, 3.5, 0xf5f5f5, 0, 0.36, 0, body);
    box(1.8, 0.1, 2.7, 0x8d6e63, 0, 0.52, -0.3, body);
    box(1.8, 0.46, 0.12, 0x9fd4ff, 0, 0.76, 0.9, body);
    box(1.5, 0.3, 0.5, 0x333a44, 0, 0.7, -1.35, body);
    box(0.5, 0.62, 0.4, 0x22252c, 0, 0.35, -1.95, body);
  } else {
    part(new THREE.BoxGeometry(0.95, 0.45, 1.9), bm, 0, 0.17, -0.05);
    part(bowGeo(0.95, 0.45, 0.9), bm, 0, 0.17, 1.35);
    box(1.12, 0.16, 1.8, 0xf5f5f5, 0, 0.02, -0.1, body);
    box(0.5, 0.28, 1.15, 0x15151b, 0, 0.51, -0.4, body);
    box(0.34, 0.5, 0.34, 0x333a44, 0, 0.6, 0.42, body);
    box(0.92, 0.1, 0.1, 0x111111, 0, 0.88, 0.34, body);
  }
  const rider = new THREE.Group();
  body.add(rider);
  const police = !!(o && o.police);
  {
    const y = ty == "lancha" ? 0.55 : 0.62,
      z0 = ty == "lancha" ? -0.25 : -0.35,
      sh = police ? 0x1a237e : carCols[rnd(0, 12)];
    box(0.62, 0.62, 0.36, sh, 0, y + 0.34, z0, rider);
    box(0.38, 0.36, 0.38, 0xf1c27d, 0, y + 0.84, z0 + 0.05, rider);
    box(
      0.42,
      0.14,
      0.42,
      police ? 0x0d1330 : 0x222222,
      0,
      y + 1.05,
      z0 + 0.05,
      rider,
    );
    for (const a of [-0.4, 0.4])
      box(0.14, 0.14, 0.66, sh, a, y + 0.42, z0 + 0.34, rider);
    box(0.52, 0.2, 0.62, 0x263238, 0, y + 0.08, z0 + 0.2, rider);
  }
  const b = Object.assign(
    {
      g,
      body,
      bm,
      rider,
      ty,
      T,
      h,
      vx: 0,
      vz: 0,
      vf: 0,
      sp: 0,
      hp: T.hp,
      col0: col,
      ai: false,
      police,
      dead: false,
      route: null,
      wi: 0,
      stk: 0,
      rev: 0,
      nst: 0,
      sink: 0,
      resp: 0,
      home: { x, z, h },
      hornCd: 0,
      nmCd: 0,
      arm: 0,
      hitCd: 0,
      wkT: 0,
      sht: 2,
      wr: false,
      out: 0,
      tg: null,
      tgT: 0,
    },
    o,
  );
  if (police) {
    bm.color.set(0xf2f2f2);
    b.col0 = 0xf2f2f2;
    b.hp = 120;
    box(2.38, 0.16, 2.2, 0x1133ff, 0, 0.19, 0.2, body);
    box(1.5, 0.08, 0.1, 0x222222, 0, 1.62, -0.9, body);
    for (const a of [-0.7, 0.7])
      box(0.08, 1.1, 0.08, 0x222222, a, 1.05, -0.9, body);
    b.lr = box(0.46, 0.24, 0.36, 0xff1111, -0.4, 1.76, -0.9, body);
    b.lb = box(0.46, 0.24, 0.36, 0x1133ff, 0.4, 1.76, -0.9, body);
  }
  bake(body, null, bm);
  bake(body, [b.lr, b.lb, ...body.children.filter((q) => q.material === bm)]);
  bake(rider);
  rider.visible = b.ai || police;
  b.beam = new THREE.Mesh(beamG, beamM);
  b.beam.position.set(0, 0.3, T.bow + 6.4);
  b.beam.visible = night > 0.15;
  g.add(b.beam);
  g.position.set(x, WY + 0.12, z);
  g.rotation.y = h;
  scene.add(g);
  BOATS.push(b);
  return b;
}
// ¿cabe el casco aquí? comprueba proa, popa y costados contra la máscara de agua, la rampa de playa y los pilotes
function boatPt(x, z) {
  if (x > 440 || x < MAPB.x0 || Math.abs(z) > 440 || !waterWV(x, z)) return false;
  const q = slopeAt(x, z);
  if (q !== null && q > -0.9) return false;
  for (const b of bxs(x, z))
    if (
      b.wet &&
      x > b.x0 - 0.15 &&
      x < b.x1 + 0.15 &&
      z > b.z0 - 0.15 &&
      z < b.z1 + 0.15
    )
      return false;
  return true;
}
function boatFree(b, x, z, h) {
  const T = b.T,
    fx = Math.sin(h),
    fz = Math.cos(h),
    rx = fz,
    rz = -fx;
  for (const [a, c2] of [
    [0, 0],
    [T.bow, 0],
    [T.bow * 0.55, T.w * 0.65],
    [T.bow * 0.55, -T.w * 0.65],
    [-T.stern, T.w],
    [-T.stern, -T.w],
    [0, T.w],
    [0, -T.w],
    [-T.stern, 0],
  ])
    if (!boatPt(x + fx * a + rx * c2, z + fz * a + rz * c2)) return false;
  return true;
}
// altura visual del oleaje (misma función que usa el agua)
let seaAmp = 0.07;
const waveH = (t, o, e) =>
  (seaAmp *
    (Math.sin(0.19 * t + 1.7 * e) +
      Math.sin(0.23 * o - 1.35 * e) +
      0.6 * Math.sin(0.41 * (t + o) + 2.6 * e))) /
  2.6;
function launchBoat(t, o, e) {
  if (t.air || t.dead || tm < (t.airCd || 0)) return !1;
  ((t.air = !0), (t.ay = Math.max(0.05, t.ay || 0)), (t.avy = o));
  const [n, a] = axis();
  t.tr = {
    spin: 0,
    flip: 0,
    sup: 0,
    supT: 0,
    t: 0,
    lf: Math.sign(Math.abs(n) > 0.5 ? n : 0),
    lr: Math.sign(Math.abs(a) > 0.5 ? a : 0),
    ls: !(!k.ShiftLeft && !k.ShiftRight),
    did: !1,
    why: e,
  };
  const s = t.g.position;
  return (
    spray(s.x, s.z, 14, 4, 5),
    sfxSplash(0.35),
    tone(240, 620, 0.2, "square", 0.035),
    t === inBoat &&
      tm - (CDW.trickTip || -99) > 40 &&
      ((CDW.trickTip = tm),
      msg(
        document.body.classList.contains("tc")
          ? "En el aire: joystick = giros y mortales · SPRINT = superman"
          : "En el aire: A/D = 360 · W/S = mortal · Shift = superman. Suelta antes de caer",
        2600,
      )),
    !0
  );
}
function trickUpdate(b, dt) {
  const T = b.tr,
    TAU = 6.2832;
  T.t += dt;
  let [f, r] = axis();
  if (hp <= 0) {
    f = r = 0;
  }
  const sf = Math.abs(f) > 0.5 ? Math.sign(f) : 0,
    sr = Math.abs(r) > 0.5 ? Math.sign(r) : 0,
    sh = !!(k.ShiftLeft || k.ShiftRight);
  // solo cuentan las pulsaciones nuevas hechas en el aire (no el acelerador que ya venías pulsando)
  if (sf !== T.lf) T.lf = 0;
  if (sr !== T.lr) T.lr = 0;
  if (!sh) T.ls = false;
  const ctl = (v, input, rate) => {
    if (input) {
      T.did = true;
      return v + input * rate * dt;
    }
    const rem = wrap(v),
      done = v - rem;
    if (Math.abs(rem) < 0.02) return done;
    const go =
        Math.abs(v) > TAU * 0.55 && Math.sign(rem) !== Math.sign(v)
          ? Math.sign(v)
          : -Math.sign(rem),
      st2 = Math.min(Math.abs(rem), 6.5 * dt);
    return v + go * st2;
  };
  T.spin = ctl(T.spin, sr && !T.lr ? -sr : 0, 8.6);
  T.flip = ctl(T.flip, sf && !T.lf ? sf : 0, 8.2);
  const sup = sh && !T.ls;
  if (sup) {
    T.did = true;
    T.supT += dt;
  }
  T.sup += ((sup ? 1 : 0) - T.sup) * Math.min(1, 9 * dt);
}
function trickName(n, base) {
  return (n > 2 ? "Triple " : n > 1 ? "Doble " : "") + base;
}
function landBoat(t) {
  const o = t.tr,
    e = t.g.position,
    n = 6.2832;
  ((t.air = !1), (t.ay = 0), (t.avy = 0), (t.airCd = tm + 0.55));
  const a = Math.abs(wrap(o.spin)),
    s = Math.abs(wrap(o.flip)),
    r = Math.round(Math.abs(o.spin) / n),
    i = Math.round(Math.abs(o.flip) / n),
    c = o.supT > 0.35,
    l = a > 0.8 || s > 0.7 || o.sup > 0.6,
    f = (Math.sin(t.h), Math.cos(t.h), Math.min(1, o.t / 1.3));
  if (
    (spray(e.x, e.z, (12 + 16 * f) | 0, 3 + 4 * f, 3 + 5 * f),
    wake(e.x, e.z, t.h, 3 * t.T.w, 3.2, 1.1, 2.6),
    sfxSplash(0.35 + 0.5 * f),
    (t.tr = null),
    t !== inBoat)
  )
    return;
  if (((camDip = Math.max(camDip, 0.2 + 0.4 * f)), l))
    return (
      (shake = Math.max(shake, 0.75)),
      (t.vx *= 0.4),
      (t.vz *= 0.4),
      (t.wob = 1.1),
      spray(e.x, e.z, 26, 7, 7),
      sfxSplash(1),
      noise(0.3, 300, 0.18, "lowpass"),
      (cbN = 0),
      (cbT = 0),
      boatDmg(t, 7),
      void (inBoat === t && msg("¡Aterrizaje chueco!", 1100))
    );
  shake = Math.max(shake, 0.15 + 0.2 * f);
  const p = [];
  let h = 0;
  if (
    (i &&
      (p.push(trickName(i, o.flip < 0 ? "Backflip" : "Frontflip")),
      (h += 90 * i)),
    r && (p.push(trickName(r, "360")), (h += 60 * r)),
    c && (p.push("Superman"), (h += 50)),
    p.length)
  ) {
    const o = "¡" + p.join(" + ") + "!";
    ((nitro = Math.min(100, nitro + 20 + 10 * p.length)),
      (stamina = Math.min(100, stamina + 25)),
      (tired = !1),
      combo(o, h),
      sfx([600, 850, 1150, 1500]),
      msg(o + " Aterrizaje limpio", 1300),
      (t.tricks = (t.tricks || 0) + 1));
  } else
    o.t > 0.95 &&
      (comboCd("¡Gran vuelo!", 15, 6), (nitro = Math.min(100, nitro + 8)));
}
function driveBoat(b, thr, st, brake, turbo, dt) {
  const p = b.g.position,
    T = b.T;
  let fx = Math.sin(b.h),
    fz = Math.cos(b.h),
    vf = b.vx * fx + b.vz * fz,
    vl = -b.vx * fz + b.vz * fx;
  if (b.air) {
    thr = 0;
    st = 0;
    brake = false;
    turbo = false;
  }
  const cap = (turbo ? T.max * 1.34 : T.max) * Math.max(1, b.pw || 1);
  if (thr > 0) {
    if (vf > cap) vf -= (vf - cap) * Math.min(1, 0.9 * dt);
    else {
      const x = clamp(vf / cap, 0, 1);
      vf = Math.min(
        cap,
        vf +
          thr *
            T.acc *
            (turbo ? 1.5 : 1) *
            (b.pw || 1) *
            (0.75 + 0.25 * clamp(vf / 6, 0, 1)) *
            (1 - 0.8 * Math.pow(x, 2.2)) *
            dt,
      );
    }
  } else if (thr < 0) vf += thr * (vf > 1 ? 17 : 6) * dt;
  else if (b.air) vf *= Math.exp(-0.1 * dt);
  else {
    vf *= Math.exp(-0.3 * dt);
    vf -= Math.sign(vf) * Math.min(Math.abs(vf), 1.1 * dt);
  }
  if (brake) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 15 * dt);
  vf = clamp(vf, -8, 42);
  vl *= Math.exp((b.air ? -0.6 : -2.4) * dt);
  const ctl =
      clamp(Math.abs(vf) / 6, thr || brake ? 0.38 : 0, 1) *
      (vf < -0.5 ? -1 : 1),
    nh =
      b.h +
      st *
        dt *
        T.turn *
        ctl *
        (brake ? 1.4 : 1 / (1 + Math.max(0, vf - 14) * 0.022));
  if (st && (boatFree(b, p.x, p.z, nh) || !boatFree(b, p.x, p.z, b.h)))
    b.h = nh;
  fx = Math.sin(b.h);
  fz = Math.cos(b.h);
  b.vx = fx * vf - fz * vl;
  b.vz = fz * vf + fx * vl;
  const free0 = boatFree(b, p.x, p.z, b.h),
    n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vz) * dt) / 0.4));
  let hit = 0;
  for (let i = 0; i < n; i++) {
    const ax = (b.vx * dt) / n,
      az = (b.vz * dt) / n;
    if (ax) {
      if (!free0 || boatFree(b, p.x + ax, p.z, b.h)) {
        if (free0 || waterWV(p.x + ax, p.z)) p.x += ax;
      } else {
        hit = Math.max(hit, Math.abs(b.vx));
        b.vx *= -0.28;
      }
    }
    if (az) {
      if (!free0 || boatFree(b, p.x, p.z + az, b.h)) {
        if (free0 || waterWV(p.x, p.z + az)) p.z += az;
      } else {
        hit = Math.max(hit, Math.abs(b.vz));
        b.vz *= -0.28;
      }
    }
  }
  // si quedó encallada, se desliza hacia aguas más profundas
  if (!boatFree(b, p.x, p.z, b.h)) {
    let bx = 0,
      bz = 0;
    for (let a = 0; a < 8; a++) {
      const dx = Math.sin(a * 0.785),
        dz = Math.cos(a * 0.785);
      if (boatPt(p.x + dx * 3.2, p.z + dz * 3.2)) {
        bx += dx;
        bz += dz;
      }
    }
    const l = Math.hypot(bx, bz);
    if (l > 0.1) {
      const x = p.x + (bx / l) * 3 * dt,
        z = p.z + (bz / l) * 3 * dt;
      if (waterWV(x, z)) {
        p.x = x;
        p.z = z;
      }
    }
  }
  if (hit > 7) {
    sfxSplash(0.4);
    spray(p.x + fx * T.bow, p.z + fz * T.bow, 10, 4, 4);
    if (b === inBoat) {
      shake = Math.max(shake, hit / 18);
      if (hit > 12) {
        boatDmg(b, (hit - 12) * 1.6);
        if (hit > 17 && hp > 0) hurt((hit - 17) * 1.2);
      }
    }
  }
  b.sp = Math.hypot(b.vx, b.vz);
  b.vf = vf;
  let bx2 =
      -Math.min(0.13, Math.max(0, vf) * 0.0052) +
      Math.sin(tm * 2.1 + p.z) * 0.014,
    by2 = 0,
    bz2 = -st * Math.min(0.16, b.sp * 0.008) + Math.sin(tm * 1.7 + p.x) * 0.02;
  if (b.air) {
    trickUpdate(b, dt);
    b.avy -= 19 * dt;
    b.ay += b.avy * dt;
    const Q = b.tr;
    bx2 = Q.flip + clamp(-b.avy * 0.025, -0.22, 0.22) + Q.sup * 0.28;
    by2 = Q.spin;
    bz2 = Q.sup * Math.sin(Q.t * 3) * 0.12;
    if (b.ay <= 0 && b.avy < 0) {
      landBoat(b);
      bx2 = 0.18;
      by2 = 0;
    }
  } else if (b.wob > 0) {
    b.wob -= dt;
    bz2 += Math.sin(b.wob * 26) * 0.3 * Math.max(0, b.wob);
  }
  b.g.rotation.y = b.h;
  p.y =
    WY +
    0.12 +
    waveH(p.x, p.z, tm) +
    Math.min(0.14, b.sp * 0.006) +
    (b.ay || 0) +
    rampRide(b, dt) +
    Math.sin(Math.min(6.28, Math.abs(bx2)) / 2) * (b.air ? 0.35 : 0);
  b.body.rotation.set(bx2, by2, bz2, "YXZ");
  if (b.air) {
    if (b.sp > 3 && Math.random() < dt * 14 && b.ay < 1)
      spray(p.x - Math.sin(b.h), p.z - Math.cos(b.h), 1, 1, 2);
  }
  // estela y salpicaduras
  b.wkT -= dt;
  if (
    !b.air &&
    b.sp > 3 &&
    b.wkT <= 0 &&
    Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < 170
  ) {
    b.wkT = 0.08;
    const sx = p.x - fx * (T.stern + 0.5),
      sz = p.z - fz * (T.stern + 0.5);
    wake(sx, sz, b.h, T.w * 1.4, 1.3 + b.sp * 0.07, 0.75 + b.sp * 0.02, 2.4);
    if (b.sp > 11) {
      spray(sx, sz, 2, 2.5, 2.5);
      const bx = p.x + fx * T.bow * 0.5,
        bz = p.z + fz * T.bow * 0.5;
      spray(bx + fz * T.w, bz - fx * T.w, 1, 2, 2);
      spray(bx - fz * T.w, bz + fx * T.w, 1, 2, 2);
    }
  }
  if (!b.dead && b.hp < T.hp * 0.4 && Math.random() < dt * 7)
    puff(p.x - fx * 1.4, p.y + 1, p.z - fz * 1.4, 0, 2, 0, 0.8, "s", 1.2);
}
function boatDmg(b, d) {
  if (b.dead || (CHEAT.on && b === inBoat)) return;
  b.hp -= d;
  if (b.hp > 0) return;
  b.hp = 0;
  b.dead = true;
  b.air = false;
  b.ay = 0;
  b.tr = null;
  b.wasPol = b.police || !!b.police0;
  if (b.route) b.parkR = b.route;
  b.sink = 3;
  b.rider.visible = false;
  b.beam.visible = false;
  if (b.lr) {
    b.lr.visible = b.lb.visible = false;
  }
  b.bm.color.set(0x1c1c1c);
  const p = b.g.position;
  if (b === inBoat) {
    inBoat = null;
    player.visible = true;
    resetPS(0);
    player.position.set(p.x, WY, p.z);
    startSwim(10);
    msg("¡La lancha se hunde! Nada a la orilla", 2400);
    hurt(18);
  }
  if (b.police) {
    const rw = 200 * Math.max(1, stars);
    money += rw;
    if (playerDid(b)) reportCop(b, p.x, p.z);
    flt("Lancha policial hundida +$" + rw, p.x, 3, p.z, "#7dff8a");
  }
  boom(p.x, p.z, b);
  spray(p.x, p.z, 26, 7, 7);
  sfxSplash(1);
}
// subir, robar y bajar
function boardBoat(b, air) {
  const p = b.g.position;
  if (b.police) report("copcar", p.x, p.z);
  if (b.ai || b.police) {
    msg(
      b.police ? "¡Robaste una lancha policial!" : "¡Embarcación robada!",
      1600,
    );
    spray(p.x + Math.cos(b.h) * 2.4, p.z - Math.sin(b.h) * 2.4, 14, 3, 4);
    sfxSplash(0.6);
    flt(
      b.police
        ? "¡Agente al agua!"
        : ["¡Eh, mi lancha!", "¡Socorro!", "¡Pirata!"][rnd(0, 3)],
      p.x + Math.cos(b.h) * 2.4,
      1.5,
      p.z - Math.sin(b.h) * 2.4,
      "#ffb04d",
    );
  }
  if (b.police) b.police0 = true;
  if (b.route) b.parkR = b.route;
  b.ai = false;
  b.police = false;
  b.route = null;
  b.rider.visible = false;
  if (b.lr) {
    b.lr.visible = b.lb.visible = false;
  }
  resetPS(0);
  inBoat = b;
  btOn = false;
  camA = b.h;
  b.air = false;
  b.ay = 0;
  b.tr = null;
  b.hop = false;
  tone(160, 420, 0.18, "square", 0.04);
  if (air) comboCd("¡Abordaje aéreo!", 40, 6);
  seatPlayer(b);
}
const _sv = new THREE.Vector3(),
  _sq = new THREE.Quaternion(),
  _sq2 = new THREE.Quaternion(),
  _se = new THREE.Euler();
function seatPlayer(b) {
  const p = b.g.position,
    m = b.ty == "moto",
    u = player.userData,
    fx = Math.sin(b.h),
    fz = Math.cos(b.h),
    o = m ? -0.45 : -0.3;
  player.visible = true;
  b.body.rotation.order = "YXZ";
  b.g.updateWorldMatrix(false, false);
  b.body.updateWorldMatrix(false, false);
  const sup = b.tr ? b.tr.sup : 0;
  _sv
    .set(0, (m ? -0.36 : -0.5) + sup * 1.15, o - sup * 0.9)
    .applyMatrix4(b.body.matrixWorld);
  player.position.copy(_sv);
  _sq.setFromRotationMatrix(b.body.matrixWorld);
  _se.set((m ? 0.12 : 0) + sup * 1.0, 0, 0);
  player.quaternion.copy(_sq).multiply(_sq2.setFromEuler(_se));
  player.scale.set(1, 1, 1);
  face = b.h;
  u.lL.rotation.x = u.lR.rotation.x = -1.42;
  u.aL.rotation.set(-1.2, 0, 0);
  u.aR.rotation.set(-1.2, 0, 0);
  gun.visible = false;
  if (sup > 0.05) {
    u.lL.rotation.x = -1.42 + sup * 1.9;
    u.lR.rotation.x = -1.42 + sup * 1.7;
    u.aL.rotation.set(-1.2 - sup * 1.2, 0, 0);
    u.aR.rotation.set(-1.2 - sup * 1.2, 0, 0);
  } else if (b.air) {
    u.lL.rotation.x = u.lR.rotation.x = -1.05;
  }
  if (u.tL) {
    const a = 0.3 + Math.min(1, b.sp / 22);
    u.tL.rotation.x = u.tR.rotation.x = a;
    u.tL2.rotation.x = u.tR2.rotation.x = a * 0.4 + Math.sin(tm * 11) * 0.12;
  }
}
function exitBoat() {
  if (inBoat.air) {
    msg("¡Espera a tocar el agua!", 700);
    return;
  }
  const b = inBoat,
    p = b.g.position;
  inBoat = null;
  player.quaternion.identity();
  resetPS(0);
  const tg = climbTarget(p.x, p.z, b.h + Math.PI / 2, 5.6);
  if (tg) {
    player.position.set(p.x, p.y + 0.5, p.z);
    startClimb(tg);
    return;
  }
  const lx = Math.cos(b.h),
    lz = -Math.sin(b.h),
    d = b.T.w + 1;
  let sx = p.x,
    sz = p.z;
  for (const [ux, uz, r] of [
    [lx, lz, d],
    [-lx, -lz, d],
    [-Math.sin(b.h), -Math.cos(b.h), b.T.stern + 1.2],
    [Math.sin(b.h), Math.cos(b.h), b.T.bow + 1],
  ]) {
    const x = p.x + ux * r,
      z = p.z + uz * r;
    if (waterWV(x, z) && !overlaps(x, z, 0.65, WY)) {
      sx = x;
      sz = z;
      break;
    }
  }
  player.position.set(sx, WY, sz);
  face = b.h;
  PS.jumped = false;
  startSwim(6);
  const q = slopeAt(sx, sz);
  if (q !== null && q > -0.8) standUp(q);
}
// rampas flotantes, olas grandes y estelas: todo sirve para despegar
const KICK = [],
  SWELL = [];
function rampRide(b, dt) {
  const p = b.g.position;
  let h = 0;
  if (!b.air)
    for (const q of KICK) {
      const dx = p.x - q.x,
        dz = p.z - q.z,
        al = dx * Math.sin(q.h) + dz * Math.cos(q.h),
        sd = dx * Math.cos(q.h) - dz * Math.sin(q.h);
      if (
        Math.abs(sd) < 2.5 &&
        al > -2.8 &&
        al < 3 &&
        Math.abs(wrap(b.h - q.h)) < 0.75
      ) {
        h = clamp((al + 2.8) / 4.6, 0, 1) * 1.65;
        break;
      }
    }
  b.lift = h > (b.lift || 0) ? h : Math.max(h, (b.lift || 0) - 5 * dt);
  return b.lift;
}
function kickCheck(b) {
  const p = b.g.position,
    v = b.vf;
  if (v < 9.5 || tm < (b.airCd || 0)) return;
  for (const q of KICK) {
    const dx = p.x - q.x,
      dz = p.z - q.z,
      al = dx * Math.sin(q.h) + dz * Math.cos(q.h),
      sd = dx * Math.cos(q.h) - dz * Math.sin(q.h);
    if (
      Math.abs(sd) < 2.5 &&
      al > 0.7 &&
      al < 3.4 &&
      Math.abs(wrap(b.h - q.h)) < 0.75
    ) {
      const l = b.lift || 0;
      if (launchBoat(b, 7.9 + v * 0.215, "rampa")) {
        rampDone("k" + KICK.indexOf(q));
        b.ay = Math.max(b.ay, l);
        b.lift = 0;
        flt("¡Rampa!", p.x, 2, p.z, "#45fff0");
      }
      return;
    }
  }
  for (const w of SWELL) {
    if (w.k < 0.6) continue;
    const al = p.z - w.z,
      sd = p.x - w.x;
    if (
      Math.abs(sd) < w.len * 0.46 &&
      Math.abs(al) < 1.5 &&
      Math.abs(Math.cos(b.h)) > 0.45
    ) {
      if (launchBoat(b, (6 + v * 0.23) * w.k, "ola"))
        flt("¡Ola grande!", p.x, 2, p.z, "#9ff6ff");
      return;
    }
  }
  if (v > 13)
    for (const o of BOATS) {
      if (o === b || o.dead || o.sp < 7) continue;
      const ox = o.g.position.x - p.x,
        oz = o.g.position.z - p.z;
      if (Math.abs(ox) > 16 || Math.abs(oz) > 16) continue;
      const fx = Math.sin(o.h),
        fz = Math.cos(o.h),
        al = ox * fx + oz * fz,
        sd = ox * fz - oz * fx;
      if (
        al > 3.5 &&
        al < 13 &&
        Math.abs(sd) > 0.6 &&
        Math.abs(sd) < 2.6 + al * 0.12 &&
        Math.abs(Math.sin(b.h - o.h)) > 0.4
      ) {
        if (launchBoat(b, 5.1 + v * 0.17, "estela"))
          flt("¡Salto de estela!", p.x, 2, p.z, "#9ff6ff");
        return;
      }
    }
}
function wedgeGeo(w, h, len) {
  const a = w / 2,
    b = len / 2,
    V = [
      [-a, 0, -b],
      [a, 0, -b],
      [a, 0, b],
      [-a, 0, b],
      [-a, h, b],
      [a, h, b],
    ],
    F = [
      [0, 5, 1],
      [0, 4, 5],
      [3, 2, 5],
      [3, 5, 4],
      [0, 3, 4],
      [1, 5, 2],
      [0, 1, 2],
      [0, 2, 3],
    ],
    P = [];
  for (const f of F) for (const i of f) P.push(...V[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
}
const KY = -1.04;
function mkKicker(x, z, h) {
  const g = new THREE.Group(),
    sl = Math.atan2(1.55, 4.6);
  const w = new THREE.Mesh(
    wedgeGeo(4.4, 1.55, 4.6),
    new THREE.MeshLambertMaterial({ color: 0xff7a1f, side: THREE.DoubleSide }),
  );
  w.position.y = -0.12;
  g.add(w);
  for (const t of [-1.3, 0.1, 1.5]) {
    const s = box(
      4.42,
      0.05,
      0.45,
      0xffffff,
      0,
      -0.1 + ((t + 2.3) * 1.55) / 4.6 + 0.04,
      t,
      g,
    );
    s.rotation.x = -sl;
  }
  for (const sx of [-2.45, 2.45]) {
    box(0.5, 0.5, 5, 0x35414f, sx, -0.02, 0, g);
    box(0.1, 1.7, 0.1, 0xeeeeee, sx, 1, -2.2, g);
    const f = box(
      0.55,
      0.36,
      0.06,
      0x45fff0,
      sx + (sx > 0 ? -0.3 : 0.3),
      1.65,
      -2.2,
      g,
    );
  }
  for (const sx of [-2.45, 2.45]) {
    box(0.85, 0.34, 5.4, 0x222a35, sx, -0.24, 0, g);
    box(0.87, 0.07, 5.42, 0x45fff0, sx, -0.12, 0, g);
  }
  bake(g, [w]);
  g.position.set(x, KY, z);
  g.rotation.y = h;
  scene.add(g);
  KICK.push({ x, z, h, g });
}
// las dos del río van en el tramo sin puentes ni pontones, alineadas con la curva del cauce
const riverKick = (t, o, e) => {
  const n = Math.atan2(42 * e, riverZ(t + 42 * e) - riverZ(t));
  return [t, riverZ(t) + o, n];
};
for (const [t, o, e] of [
  [-178, -20.5, Math.PI / 2],
  riverKick(-119, -7.4, -1),
  [84, 288, Math.PI / 2],
  [PX - 37, northEdge(PX - 37) + 40, -Math.PI / 2],
  [-104, northEdge(-104) + 37, Math.PI / 2],
  [coastX(40) + 24, 40, 0],
  [323, 90, 0],
])
  boatPt(t, o) && mkKicker(t, o, e);
// olas grandes que avanzan hacia la Playa Neón
const swellM = ns(
  new THREE.MeshLambertMaterial({ vertexColors: !0, side: THREE.DoubleSide }),
);
function swellGeo(len) {
  const P = [],
    C = [],
    I = [],
    NX = 14,
    NV = 8,
    cw = new THREE.Color(0x2f7cc4),
    cf = new THREE.Color(0xeefaff),
    cm = new THREE.Color(0x56bcd8);
  for (let i = 0; i <= NX; i++) {
    const u = (i / NX) * 2 - 1,
      tp = Math.max(0, 1 - u * u * u * u);
    for (let j = 0; j <= NV; j++) {
      const v = (j / NV) * 2 - 1,
        y =
          1.25 *
          tp *
          Math.pow(Math.cos((v * Math.PI) / 2), 2) *
          (v < 0 ? 1 : 0.92);
      P.push((u * len) / 2, y - 0.04, v * 2.5 + (v < 0 ? -0.25 * y : 0));
      const q =
        j == 3 || (j == 4 && i % 3 == 0) ? cf : j == 2 || j == 4 ? cm : cw;
      C.push(q.r, q.g, q.b);
    }
  }
  for (let i = 0; i < NX; i++)
    for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j,
        b = a + NV + 1;
      I.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
function swellUpdate(dt) {
  for (const q of KICK) q.g.position.y = KY + waveH(q.x, q.z, tm) * 0.6;
  for (const w of SWELL) {
    w.ph = (w.ph + dt * (0.062 + seaAmp * 0.04)) % 1;
    const z0 = northEdge(w.x) + 74,
      z1 = northEdge(w.x) + 22;
    w.z = z0 + (z1 - z0) * w.ph;
    w.k =
      Math.max(0, Math.min(1, Math.min(w.ph / 0.14, (1 - w.ph) / 0.2))) *
      (0.9 + seaAmp * 1.4);
    w.m.position.set(w.x, WY, w.z);
    w.m.scale.y = Math.max(0.001, w.k);
    w.m.visible =
      w.k > 0.03 &&
      Math.hypot(w.x - cam.position.x, w.z - cam.position.z) < 260;
    if (w.m.visible && w.k > 0.5 && Math.random() < dt * 9)
      spray(w.x + R() * w.len * 0.8, w.z - 0.8, 2, 1.5, 1.6);
  }
}
[
  [-112, 0],
  [-50, 0.5],
  [14, 0.25],
  [96, 0.75],
].forEach(([t, o]) => {
  const e = new THREE.Mesh(swellGeo(22), swellM);
  (scene.add(e), SWELL.push({ x: t, len: 22, ph: o, z: 0, k: 0, m: e }));
});
// rutas de patrulla
const ROUTE = {};
{
  const t = (t, o) =>
      riverZ(t) +
      3.2 *
        o *
        clamp((Math.min(Math.abs(t + 30), Math.abs(t - 150)) - 8) / 22, 0, 1),
    o = [];
  for (let e = -280; e <= 340; e += 10) o.push([e, t(e, 1)]);
  for (let e = 340; e >= -280; e -= 10) o.push([e, t(e, -1)]);
  ROUTE.rio = o;
  const e = [];
  for (let t = -145; t <= 110; t += 17) e.push([t, northEdge(t) + 50]);
  for (let t = 110; t >= -145; t -= 17) e.push([t, northEdge(t) + 66]);
  ROUTE.norte = e;
  const n = [];
  for (let t = -15; t <= 150; t += 15) n.push([coastX(t) + 38, t]);
  for (let t = 150; t >= -15; t -= 15) n.push([coastX(t) + 56, t]);
  ROUTE.este = n;
  const a = [];
  for (let t = 0; t < 12; t++)
    a.push([
      26 * Math.cos((t / 12) * 6.283) - 200,
      170 + 26 * Math.sin((t / 12) * 6.283),
    ]);
  ROUTE.lago = a;
}
for (const [t, o, e, n] of [
  ["rio", "lancha", 0.04, 13],
  ["rio", "moto", 0.3, 17],
  ["rio", "lancha", 0.55, 12],
  ["rio", "moto", 0.8, 16],
  ["norte", "lancha", 0.1, 13],
  ["norte", "moto", 0.45, 18],
  ["norte", "moto", 0.75, 16],
  ["este", "lancha", 0.2, 13],
  ["este", "moto", 0.65, 17],
  ["lago", "moto", 0, 11],
]) {
  const a = ROUTE[t],
    s = Math.floor(e * a.length),
    r = a[s],
    i = a[(s + 1) % a.length];
  mkBoat(o, r[0], r[1], Math.atan2(i[0] - r[0], i[1] - r[1]), {
    ai: !0,
    route: a,
    wi: (s + 1) % a.length,
    tv: n,
  });
}
function steerTo(b, tx, tz) {
  return wrap(Math.atan2(tx - b.g.position.x, tz - b.g.position.z) - b.h);
}
function aiBoat(b, dt, P) {
  const p = b.g.position,
    w = b.route[b.wi];
  let d = Math.hypot(w[0] - p.x, w[1] - p.z);
  if (d < 8) {
    b.wi = (b.wi + 1) % b.route.length;
    b.nst = 0;
  }
  let e = steerTo(b, w[0], w[1]),
    tv = b.tv;
  const fx = Math.sin(b.h),
    fz = Math.cos(b.h);
  b.hornCd -= dt;
  // esquiva otras embarcaciones; ante alguien nadando toca la bocina y afloja un poco
  for (const o of BOATS) {
    if (o === b || o.dead) continue;
    const dx = o.g.position.x - p.x,
      dz = o.g.position.z - p.z,
      a = dx * fx + dz * fz,
      sd = dx * fz - dz * fx;
    if (a > 0 && a < 13 && Math.abs(sd) < 3.6) {
      e += sd > 0 ? -0.8 : 0.8;
      tv = Math.min(tv, a < 7 ? 3 : 8);
    }
  }
  if (PS.swim && hp > 0) {
    const dx = P.x - p.x,
      dz = P.z - p.z,
      a = dx * fx + dz * fz,
      sd = dx * fz - dz * fx;
    if (a > 0 && a < 22 && Math.abs(sd) < 4) {
      if (b.hornCd <= 0) {
        b.hornCd = 5;
        sfxHorn();
      }
      tv = Math.min(tv, 9);
      e += sd > 0 ? -0.25 : 0.25;
    }
  }
  if (b.rev > 0) {
    b.rev -= dt;
    driveBoat(b, -1, -clamp(e * 2, -1, 1), false, false, dt);
    return;
  }
  if (Math.abs(e) > 1.2) tv = Math.min(tv, 6);
  driveBoat(
    b,
    b.vf < tv ? 1 : 0,
    clamp(e * 2.2, -1, 1),
    b.vf > tv + 3,
    false,
    dt,
  );
  b.stk = b.sp < 1.6 ? b.stk + dt : 0;
  if (b.stk > 2) {
    b.stk = 0;
    b.rev = 1.1;
    b.nst++;
    if (b.nst >= 3) {
      b.nst = 0;
      const far = Math.hypot(p.x - P.x, p.z - P.z) > 90,
        q = b.route[b.wi];
      if (far) {
        p.x = q[0];
        p.z = q[1];
        const n2 = b.route[(b.wi + 1) % b.route.length];
        b.h = Math.atan2(n2[0] - q[0], n2[1] - q[1]);
        b.vx = b.vz = 0;
        b.rev = 0;
      }
      b.wi = (b.wi + 1) % b.route.length;
    }
  }
}
function copBoat(b, dt, P) {
  const p = b.g.position,
    f = Math.floor(tm * 6) % 2;
  b.lr.visible = !!f;
  b.lb.visible = !f;
  if (stars == 0) {
    driveBoat(b, 0.3, 0, false, false, dt);
    return;
  }
  b.tgT -= dt;
  if (b.tgT <= 0 || !b.tg) {
    b.tgT = 0.7;
    b.tg = { x: P.x, z: P.z };
    if (!waterWV(P.x, P.z)) {
      let bd = 1e9;
      for (let r = 6; r <= 42; r += 4)
        for (let a = 0; a < 16; a++) {
          const x = P.x + Math.sin(a * 0.3927) * r,
            z = P.z + Math.cos(a * 0.3927) * r;
          if (boatPt(x, z)) {
            const dd = r + Math.hypot(x - p.x, z - p.z) * 0.15;
            if (dd < bd) {
              bd = dd;
              b.tg = { x, z };
            }
          }
        }
    }
  }
  const dd = Math.hypot(b.tg.x - p.x, b.tg.z - p.z),
    dP = Math.hypot(P.x - p.x, P.z - p.z) || 1;
  let e = steerTo(b, b.tg.x, b.tg.z);
  const a0 = b.h + e;
  if (dd > 8)
    for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
      const a = a0 + o,
        sx = Math.sin(a),
        sz = Math.cos(a);
      if (
        boatPt(p.x + sx * 6, p.z + sz * 6) &&
        boatPt(p.x + sx * 11, p.z + sz * 11)
      ) {
        e = wrap(a - b.h);
        break;
      }
    }
  if (b.rev > 0) {
    b.rev -= dt;
    driveBoat(b, -1, -clamp(e * 2, -1, 1), false, false, dt);
  } else {
    const want = dd < 9 ? (PS.swim ? 3 : 5) : dd < 22 ? 11 : 14 + stars * 2;
    b.pw = 0.9 + stars * 0.07;
    driveBoat(
      b,
      b.vf < want && dd > 5 ? 1 : 0,
      clamp(e * 2.4, -1, 1),
      b.vf > want + 4 || dd < 5,
      false,
      dt,
    );
  }
  b.stk = b.sp < 1.5 && dd > 14 ? b.stk + dt : 0;
  if (b.stk > 1.4) {
    b.stk = 0;
    b.rev = 1;
  }
  b.sht -= dt;
  if (b.sht < 0.5) {
    const can =
      dP < 36 &&
      hp > 0 &&
      rayWall(
        p.x,
        p.z,
        (P.x - p.x) / dP,
        (P.z - p.z) / dP,
        dP,
        0.9,
        (P.y || 0) + 2,
      ) >=
        dP - 0.5;
    if (!can) {
      b.sht = 0.5;
      b.wr = false;
    } else if (b.sht > 0) {
      warn(p.x, 2.4, p.z);
      if (!b.wr) {
        b.wr = true;
        tone(1500, 1500, 0.05, "square", 0.014);
      }
    } else {
      b.wr = false;
      b.sht = [0, 3, 2.8, 2, 1.6, 1.3][stars];
      const hit = evade([0, 0.05, 0.1, 0.22, 0.3, 0.4][stars]),
        miss = hit ? 1.5 : 7;
      tracer(
        p.x,
        p.z,
        P.x + R() * miss,
        P.z + R() * miss,
        0xff6a6a,
        0.9,
        (P.y || 0) + (PS.swim ? 1.6 : 2),
      );
      sfxFoe(p.x, p.z);
      if (hit) {
        hurt(3 + stars, p.x, p.z);
        if (inBoat) boatDmg(inBoat, 3);
      }
    }
  }
}
function spawnCopBoat(t) {
  for (let o = 0; o < 60; o++) {
    const o = 6.283 * Math.random(),
      e = 48 + 60 * Math.random(),
      n = t.x + Math.sin(o) * e,
      a = t.z + Math.cos(o) * e,
      s = Math.atan2(t.x - n, t.z - a),
      r = { T: BT.lancha };
    if (
      offshore(n, a) < 70 &&
      boatFree(r, n, a, s) &&
      !BOATS.some((t) => Math.hypot(t.g.position.x - n, t.g.position.z - a) < 7)
    )
      return (
        mkBoat("lancha", n, a, s, { police: !0, out: 0 }),
        msg("¡Lancha policial a la vista!", 1800),
        !0
      );
  }
  return !1;
}
function waterNear(P) {
  if (PS.swim || inBoat) return true;
  for (const r of [9, 18, 28])
    for (let a = 0; a < 8; a++)
      if (water(P.x + Math.sin(a * 0.785) * r, P.z + Math.cos(a * 0.785) * r))
        return true;
  return false;
}
function boatsUpdate(dt, rdt, P, alive) {
  for (let i = BOATS.length - 1; i >= 0; i--) {
    const b = BOATS[i],
      p = b.g.position;
    if (b.dead) {
      if (b.sink > 0) {
        b.sink -= dt;
        p.y -= dt * 0.8;
        b.body.rotation.x -= dt * 0.35;
        if (Math.random() < dt * 10)
          spray(p.x + R() * 2, p.z + R() * 2, 2, 1, 2);
        if (b.sink <= 0) {
          b.g.visible = false;
          b.resp = b.route ? 25 : 40;
        }
      } else {
        b.resp -= dt;
        if (b.wasPol) {
          scene.remove(b.g);
          BOATS.splice(i, 1);
          continue;
        }
        if (b.resp <= 0 && Math.hypot(b.home.x - P.x, b.home.z - P.z) > 60) {
          p.set(b.home.x, WY + 0.12, b.home.z);
          b.h = b.home.h;
          b.g.rotation.y = b.h;
          b.body.rotation.set(0, 0, 0);
          b.vx = b.vz = b.sp = 0;
          b.hp = b.T.hp;
          b.dead = false;
          b.bm.color.setHex(b.col0);
          b.g.visible = true;
          if (b.parkR) {
            b.route = b.parkR;
            b.ai = true;
            b.wi = 0;
          }
          b.rider.visible = b.ai;
        }
      }
      continue;
    }
    if (b === inBoat) {
      const [axT, rt] = axis(),
        tb = NITRO.step(alive && !!(k.ShiftLeft || k.ShiftRight) && axT > -0.35, dt),
        thr = tb ? 1 : axT;
      NITRO.effects(b, tb, dt, true);
      if (b.hop) {
        b.hop = false;
        if (alive && !b.air && b.vf > 9 && tm > (b.hopCd || 0)) {
          if (launchBoat(b, tb ? 8.9 : 7.8, "salto")) b.hopCd = tm + 1.5;
        }
      }
      driveBoat(
        b,
        alive ? thr : 0,
        alive ? -rt : 0,
        alive && k.Space && b.vf <= 9 && !(tm < (b.hopCd || 0)),
        tb,
        dt,
      );
      if (inBoat === b) {
        if (!b.air) kickCheck(b);
        seatPlayer(b);
        if (dragT <= 0 && b.sp > 2 && b.vf > 0)
          camA += wrap(b.h - camA) * Math.min(1, 2 * dt);
      }
    } else if (b.police) copBoat(b, dt, P);
    else if (b.ai && b.route) aiBoat(b, dt, P);
    else if (
      b.sp > 0.15 ||
      Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < 150
    )
      driveBoat(b, 0, 0, b.sp < 3, false, dt);
    b.g.visible = Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < 230;
    // choques y casi-choques contra quien nada
    b.nmCd -= rdt;
    b.hitCd -= rdt;
    if (PS.swim && alive && hp > 0 && !inBoat) {
      const P2 = player.position,
        fx = Math.sin(b.h),
        fz = Math.cos(b.h),
        dx = P2.x - p.x,
        dz = P2.z - p.z,
        a = clamp(dx * fx + dz * fz, -b.T.stern + 0.4, b.T.bow - 0.9),
        ex = dx - fx * a,
        ez = dz - fz * a,
        d = Math.hypot(ex, ez) || 0.01,
        rr = b.T.w + 0.65,
        toward = b.vx * dx + b.vz * dz;
      if (
        b.sp > 7 &&
        b.nmCd <= 0 &&
        d >= rr + 0.2 &&
        d < rr + 2.6 &&
        toward > 0 &&
        Math.hypot(dx, dz) < 7
      )
        b.arm = 0.9;
      if (b.arm > 0) {
        b.arm -= rdt;
        if (d < rr) b.arm = 0;
        else if (toward <= 0) {
          b.arm = 0;
          b.nmCd = 6;
          stamina = Math.min(100, stamina + 10);
          comboCd("¡Esquive acuático!", 20, 4);
        }
      }
      if (d < rr) {
        if (b.sp > 5 && b.hitCd <= 0) {
          b.hitCd = 1.2;
          spray(P2.x, P2.z, 14, 4, 5);
          sfxSplash(0.7);
          hurt(Math.round(b.sp * 0.9), p.x, p.z);
          PS.vx += (ex / d) * 7;
          PS.vz += (ez / d) * 7;
        }
        const nx = P2.x + (ex / d) * (rr - d),
          nz = P2.z + (ez / d) * (rr - d);
        if (waterWV(nx, nz) && !overlaps(nx, nz, 0.55, WY)) {
          P2.x = nx;
          P2.z = nz;
        } else if (b !== inBoat) {
          b.vx *= 0.5;
          b.vz *= 0.5;
        }
      }
    }
    if (b.police) {
      if (stars == 0) {
        b.out += dt;
        if (b.out > 6) {
          scene.remove(b.g);
          BOATS.splice(i, 1);
          continue;
        }
      } else {
        b.out = 0;
        if (Math.hypot(p.x - P.x, p.z - P.z) > 260) {
          scene.remove(b.g);
          BOATS.splice(i, 1);
        }
      }
    }
  }
  // choques entre embarcaciones
  for (let i = 0; i < BOATS.length; i++)
    for (let j = i + 1; j < BOATS.length; j++) {
      const a = BOATS[i],
        b = BOATS[j];
      if (a.dead || b.dead) continue;
      const pa = a.g.position,
        pb = b.g.position,
        dx = pb.x - pa.x,
        dz = pb.z - pa.z,
        rr = a.T.r + b.T.r;
      if (Math.abs(dx) > rr || Math.abs(dz) > rr) continue;
      const d = Math.hypot(dx, dz);
      if (d >= rr || d < 0.01) continue;
      if ((a.ay || 0) > 1.3 || (b.ay || 0) > 1.3) continue;
      const nx = dx / d,
        nz = dz / d,
        ov = (rr - d) / 2;
      if (boatFree(a, pa.x - nx * ov, pa.z - nz * ov, a.h)) {
        pa.x -= nx * ov;
        pa.z -= nz * ov;
      }
      if (boatFree(b, pb.x + nx * ov, pb.z + nz * ov, b.h)) {
        pb.x += nx * ov;
        pb.z += nz * ov;
      }
      const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (rel > 0) {
        const J = rel * 0.7;
        a.vx -= J * nx;
        a.vz -= J * nz;
        b.vx += J * nx;
        b.vz += J * nz;
        if (rel > 8) {
          sfxSplash(0.6);
          sparks((pa.x + pb.x) / 2, (pa.z + pb.z) / 2, 6);
          boatDmg(a, (rel - 8) * 2);
          boatDmg(b, (rel - 8) * 2);
          if (a === inBoat || b === inBoat) {
            shake = Math.max(shake, rel / 18);
          }
        }
      }
    }
  // refuerzos acuáticos con 3 o más estrellas
  pbT -= dt;
  if (stars >= 3 && alive && pbT <= 0) {
    let n = 0;
    for (const b of BOATS) if (b.police && !b.dead) n++;
    pbT = 1.5;
    if (n < Math.min(3, stars - 2) && waterNear(P))
      pbT = spawnCopBoat(P) ? 5 : 1.5;
  }
}
// ---------- IA de tráfico (sigue el grafo de carriles) y policía ----------
function lanePt(e, dir, s) {
  const q = edgeAt(e, dir > 0 ? s : e.len - s),
    tx = q.tx * dir,
    tz = q.tz * dir;
  return { x: q.x - tz * LOFF, z: q.z + tx * LOFF, tx, tz };
}
function trimOf(n, e) {
  return Math.min(
    n.type == "rb" ? 15.5 : n.type == "ring" ? 12 : 9.5,
    e.len * 0.46,
  );
}
function endNd(l) {
  return l.dir > 0 ? l.e.b : l.e.a;
}
function bez(c, A, B, v) {
  const d = Math.hypot(B.x - A.x, B.z - A.z),
    k = d * 0.4,
    ax = A.x + A.tx * k,
    az = A.z + A.tz * k,
    bx = B.x - B.tx * k,
    bz = B.z - B.tz * k,
    n = Math.max(2, Math.ceil(d / 2.4));
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      u = 1 - t;
    c.way.push({
      x:
        u * u * u * A.x +
        3 * u * u * t * ax +
        3 * u * t * t * bx +
        t * t * t * B.x,
      z:
        u * u * u * A.z +
        3 * u * u * t * az +
        3 * u * t * t * bz +
        t * t * t * B.z,
      v,
      b: null,
    });
  }
}
// añade el tramo recto del carril actual desde la distancia s y el giro hacia el siguiente
function laneSeg(c, s) {
  const L = c.lane,
    e = L.e,
    B = endNd(L),
    T = trimOf(B, e),
    end = e.len - T;
  for (let d = s; d < end - 0.5; d += 3) {
    const q = lanePt(e, L.dir, d),
      bb = lanePt(e, L.dir, end);
    c.way.push({
      x: q.x,
      z: q.z,
      v: c.tv,
      b: B,
      ax: Math.abs(bb.tx) > Math.abs(bb.tz) ? "x" : "z",
    });
  }
  const A = lanePt(e, L.dir, end);
  c.way.push({
    x: A.x,
    z: A.z,
    v: c.tv,
    b: B,
    ax: Math.abs(A.tx) > Math.abs(A.tz) ? "x" : "z",
  });
  let nx = null;
  if (B.type != "rb") {
    const opt = [];
    let tw = 0;
    for (const o of B.out) {
      if (o.e === e) continue;
      const q = lanePt(
          o.e,
          o.dir,
          Math.min(trimOf(o.dir > 0 ? o.e.a : o.e.b, o.e), o.e.len * 0.46),
        ),
        dt2 = q.tx * A.tx + q.tz * A.tz;
      if (dt2 < -0.5 || (B.over && dt2 < 0.8)) continue;
      const w = dt2 > 0.8 ? 2.6 : 1;
      opt.push({ e: o.e, dir: o.dir, w, dt2 });
      tw += w;
    }
    if (opt.length) {
      let r = Math.random() * tw;
      for (const o of opt) {
        r -= o.w;
        if (r <= 0) {
          nx = o;
          break;
        }
      }
      nx = nx || opt[0];
    }
  }
  if (!nx) nx = { e, dir: -L.dir, dt2: -1 };
  const T2 = trimOf(nx.dir > 0 ? nx.e.a : nx.e.b, nx.e),
    Bq = lanePt(nx.e, nx.dir, T2);
  if (B.type == "rb") {
    const th0 = Math.atan2(-A.tz, -A.tx),
      a0 = th0 - 0.85,
      a1 = th0 + 0.85 - 6.28318,
      P = (a) => ({
        x: B.x + Math.cos(a) * RBD,
        z: B.z + Math.sin(a) * RBD,
        tx: Math.sin(a),
        tz: -Math.cos(a),
      });
    bez(c, A, P(a0), 9.5);
    for (let a = a0 - 0.27; a > a1 + 0.12; a -= 0.27) {
      const q = P(a);
      c.way.push({ x: q.x, z: q.z, v: 9.5, b: null, rb: B });
    }
    const q1 = P(a1);
    c.way.push({ x: q1.x, z: q1.z, v: 9.5, b: null });
    bez(c, q1, Bq, 10);
  } else bez(c, A, Bq, nx.dt2 > 0.85 ? c.tv : nx.dt2 > 0.45 ? 11 : 8.5);
  c.lane = { e: nx.e, dir: nx.dir };
  c.next = T2;
}
function startLane(c, e, dir, s) {
  c.way = [];
  c.lane = { e, dir };
  laneSeg(c, s);
  c.lostT = 0;
  c.stk = 0;
  c.still = 0;
  c.rev = 0;
}
function relane(c) {
  const p = c.g.position;
  let best = null,
    bd = 1e9;
  for (const q of ROADP) {
    const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2;
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  const q = edgeAt(best.e, best.d),
    dir = Math.sin(c.h) * q.tx + Math.cos(c.h) * q.tz >= 0 ? 1 : -1;
  startLane(
    c,
    best.e,
    dir,
    Math.min(best.e.len, (dir > 0 ? best.d : best.e.len - best.d) + 4),
  );
}
function laneSpot(minD, P, maxD) {
  const L =
    maxD && P
      ? ROADP.filter((r) => {
          const d = Math.hypot(r.x - P.x, r.z - P.z);
          return d >= minD - 6 && d <= maxD + 6;
        })
      : ROADP;
  if (!L.length) return null;
  for (let n = 0; n < 40; n++) {
    const q = L[rnd(0, L.length)],
      dir = Math.random() < 0.5 ? 1 : -1,
      s = dir > 0 ? q.d : q.e.len - q.d,
      l = lanePt(q.e, dir, s);
    if (
      P &&
      (Math.hypot(l.x - P.x, l.z - P.z) < minD ||
        (maxD && Math.hypot(l.x - P.x, l.z - P.z) > maxD))
    )
      continue;
    if (
      !isRoad(l.x, l.z) ||
      cars.some(
        (o) =>
          Math.abs(o.g.position.x - l.x) < 7 &&
          Math.abs(o.g.position.z - l.z) < 7,
      )
    )
      continue;
    return { e: q.e, dir, s, x: l.x, z: l.z, h: Math.atan2(l.tx, l.tz) };
  }
  return null;
}
function placeAI(c) {
  const q = laneSpot(70, pp()) || laneSpot(0, null);
  if (!q) {
    return;
  }
  c.g.position.set(q.x, spanAt(q.x, q.z), q.z);
  c.h = q.h;
  c.g.rotation.y = q.h;
  c.vx = c.vz = c.vy = 0;
  c.y = c.gy = c.g.position.y;
  c.gv = 0;
  c.up = false;
  c.sand = 0;
  startLane(c, q.e, q.dir, q.s + 2);
}
function aiCar(c, dt) {
  const p = c.g.position;
  c.pan -= dt;
  if (!c.way || !c.way.length) relane(c);
  const fx = Math.sin(c.h),
    fz = Math.cos(c.h),
    L = 3 + Math.max(0, c.vf) * 0.3;
  for (let g = 0; g < 40; g++) {
    while (c.way.length < 14) laneSeg(c, c.next);
    const w = c.way[0],
      dx = w.x - p.x,
      dz = w.z - p.z,
      d = Math.hypot(dx, dz);
    if (d < L || (dx * fx + dz * fz < 0 && d < 9)) c.way.shift();
    else break;
  }
  while (c.way.length < 14) laneSeg(c, c.next);
  const w = c.way[0],
    wd = Math.hypot(w.x - p.x, w.z - p.z);
  if (wd > 19) {
    c.lostT += dt;
    if (c.lostT > 0.6) {
      relane(c);
      return;
    }
  } else c.lostT = 0;
  const hd = Math.atan2(w.x - p.x, w.z - p.z),
    err = wrap(hd - c.h);
  let vmax = c.tv;
  for (let i = 0; i < 7 && i < c.way.length; i++)
    vmax = Math.min(vmax, c.way[i].v + i * 1.1);
  let blk = false;
  const chk = (q) => {
    const rx = q.x - p.x,
      rz = q.z - p.z,
      a = rx * fx + rz * fz;
    return (
      a > 0 &&
      a < 4.5 + Math.max(0, c.vf) * 0.55 &&
      Math.abs(-rx * fz + rz * fx) < 2.5
    );
  };
  for (const o of cars)
    if (o !== c && Math.abs(o.y - c.y) < 2 && chk(o.g.position)) {
      blk = true;
      break;
    }
  if (
    !blk &&
    !inCar &&
    !inBoat &&
    hp > 0 &&
    player.position.y > c.y - 0.5 &&
    player.position.y < c.y + 1.8 &&
    chk(player.position)
  )
    blk = true;
  if (!blk)
    for (const e of enemies)
      if (!e.dead && Math.abs(e.g.position.y - c.y) < 2 && chk(e.g.position)) {
        blk = true;
        break;
      }
  if (!blk && c.pan <= 0 && w.b && w.b.light && w.b.over !== w.ax) {
    const d = Math.hypot(w.b.x - p.x, w.b.z - p.z),
      lg = lightOf(w.ax);
    if (
      (w.b.x - p.x) * fx + (w.b.z - p.z) * fz > 0 &&
      d > 9.3 &&
      d < 9.3 + (c.vf * c.vf) / 90 + 1.6 &&
      (lg == 2 || (lg == 1 && d > 13))
    )
      blk = true;
  }
  // anti-atasco: si lleva mucho parado empuja; si está contra algo, da marcha atrás
  if (blk && c.sp < 0.7) {
    c.stk += dt;
    if (c.stk > 7) {
      c.pan = 1.3;
      c.stk = 0;
    }
  } else c.stk = 0;
  if (!blk && c.sp < 1) {
    c.still += dt;
    if (c.still > 2.5) {
      c.rev = 1.1;
      c.still = 0;
    }
  } else c.still = 0;
  if (c.rev > 0) {
    c.rev -= dt;
    drive(c, -1, -clamp(err * 2, -1, 1), false, dt);
    return;
  }
  if (Math.abs(err) > 1.1) vmax = Math.min(vmax, 7);
  const tv = c.pan > 0 ? Math.min(18, vmax + 4) : vmax;
  drive(
    c,
    blk && c.pan <= 0
      ? c.vf > 0.5
        ? -1
        : 0
      : c.vf < tv
        ? 1
        : c.vf > tv + 2.5
          ? -0.45
          : 0,
    clamp(err * 2.7, -1, 1),
    false,
    dt,
  );
}
(mkBoat("moto", 48, -17.5, Math.PI / 2, { col: 16728193 }),
  mkBoat("moto", PX - 5.8, PZ1 - 6, 0, { col: 4587504 }),
  mkBoat("moto", PX + 5.8, PZ1 - 6, 0, { col: 16765757 }),
  mkBoat("lancha", PX + 14.5, PZ1 + 4, 0, { col: 13840175 }),
  mkBoat("moto", coastX(46) + 9, 46, 0, { col: 8119147 }),
  mkBoat("lancha", -162.5, 175, 1.5708, { col: 1668818 }),
  mkBoat("moto", -162.5, 165.6, 1.5708, { col: 16732120 }),
  mkBoat("lancha", 200, -190, 2.4, { col: 16740096 }));
let pathTm = -1;
const waterLine = (t, o, e, n) => {
  for (let a = 1; a < 9; a++)
    if (water(t + ((e - t) * a) / 9, o + ((n - o) * a) / 9)) return !0;
  return !1;
};
function copCar(c, dt, P) {
  const p = c.g.position,
    f = Math.floor(tm * 6) % 2;
  c.lr.visible = !!f;
  c.lb.visible = !f;
  c.way = null;
  if (c.hold > 0) {
    c.hold -= dt;
    drive(c, 0, 0, true, dt, true);
    return;
  }
  if (c.blk) {
    drive(c, 0, 0, false, dt, true);
    return;
  }
  const chase = c.sees || WANT.seenT < 1.4;
  let tx = P.x,
    tz = P.z;
  if (!chase) {
    c.srchT = (c.srchT || 0) - dt;
    if (
      !c.srch ||
      c.srchT <= 0 ||
      Math.hypot(c.srch.x - p.x, c.srch.z - p.z) < 9
    ) {
      c.srch = searchPt();
      c.srchT = 7;
    }
    tx = c.srch.x;
    tz = c.srch.z;
  }
  const dd = Math.hypot(tx - p.x, tz - p.z) || 1;
  if (chase && stars >= 3 && dd > 22) {
    const px = -(tz - p.z) / dd,
      pz = (tx - p.x) / dd;
    tx += px * c.off * 14 + (inCar ? inCar.vx : 0) * 0.6;
    tz += pz * c.off * 14 + (inCar ? inCar.vz : 0) * 0.6;
  } // cerco/intercepción
  // sin línea recta: sigue una ruta por las calles (como mucho un cálculo por fotograma)
  c.rtT = (c.rtT || 0) - dt;
  if (dd > 18) {
    if (c.rtT <= 0 && tm !== pathTm) {
      c.rtT = 1.1 + Math.random() * 0.5;
      pathTm = tm;
      const gl =
        rayWall(p.x, p.z, (tx - p.x) / dd, (tz - p.z) / dd, dd, 1.2, 1.2) >=
          dd - 2 &&
        dd < 45 &&
        !waterLine(p.x, p.z, tx, tz);
      const r = gl ? null : findPath("car", p.x, p.z, tx, tz);
      c.rt = r && r.pts.length > 2 ? r.pts.slice(1) : null;
    }
  } else c.rt = null;
  let turnSlow = false;
  if (c.rt) {
    while (
      c.rt.length > 1 &&
      Math.hypot(c.rt[0][0] - p.x, c.rt[0][1] - p.z) <
        7 + Math.max(0, c.vf) * 0.32
    )
      c.rt.shift();
    tx = c.rt[0][0];
    tz = c.rt[0][1];
  }
  const e = wrap(Math.atan2(tx - p.x, tz - p.z) - c.h);
  turnSlow =
    (Math.abs(e) > 0.85 && c.vf > 14) || (Math.abs(e) > 0.4 && c.vf > 21);
  c.stk = c.sp < 2 ? c.stk + dt : 0;
  if (c.stk > 1.2) {
    c.rev = 1;
    c.stk = 0;
  }
  const wa =
    c.vf > 4 &&
    water(
      p.x + Math.sin(c.h) * (5 + c.vf * 0.45),
      p.z + Math.cos(c.h) * (5 + c.vf * 0.45),
    );
  if (c.rev > 0) {
    c.rev -= dt;
    drive(c, -1, -clamp(e * 2, -1, 1), false, dt);
  } else if (wa) drive(c, -1, clamp(e * 2.5, -1, 1), true, dt);
  else
    drive(
      c,
      turnSlow
        ? -0.7
        : !chase
          ? c.vf < 11
            ? 0.7
            : c.vf > 13.5
              ? -0.4
              : 0
          : dd > 9
            ? stars == 1
              ? 0.75
              : 1
            : stars >= 3
              ? 1
              : dd < 5
                ? -0.3
                : 0.3,
      clamp(e * 2.5, -1, 1),
      dd < 25 && Math.abs(e) > 1.2,
      dt,
    );
  c.sht -= dt;
  if (c.sht < 0.45) {
    const can =
      !!c.sees &&
      stars >= 2 &&
      dd < 35 &&
      hp > 0 &&
      rayWall(
        p.x,
        p.z,
        (P.x - p.x) / dd,
        (P.z - p.z) / dd,
        dd,
        2.2,
        (P.y || 0) + 2.2,
      ) >=
        dd - 0.5;
    if (!can) {
      c.sht = 0.45;
      c.wr = false;
    } else if (c.sht > 0) {
      warn(p.x, 3.5, p.z);
      if (!c.wr) {
        c.wr = true;
        tone(1500, 1500, 0.05, "square", 0.014);
      }
    } else {
      c.wr = false;
      c.sht = [0, 2.6, 2, 1.4, 1.1, 0.9][stars];
      const hit = evade(
          [0, 0.05, 0.12, 0.24, 0.32, 0.42][stars] * coverHit(p.x, p.z).k,
        ),
        m = stars < 2 ? 8 : 2,
        miss = hit ? m : 7;
      tracer(
        p.x,
        p.z,
        P.x + R() * miss,
        P.z + R() * miss,
        0xff6a6a,
        2.2,
        (P.y || 0) + 2.2,
      );
      sfxFoe(p.x, p.z);
      if (hit) hurt(5 + stars, p.x, p.z);
    }
  }
}
function spawnCop() {
  let p,
    t = 0,
    d2 = 0;
  do {
    p = roadPt();
    t++;
    d2 = Math.hypot(p.x - pp().x, p.z - pp().z);
  } while ((d2 < 70 || d2 > 170) && t < 80);
  const o = mkCar(0xf2f2f2, p.x, p.z, 0, { cop: true });
  if (stars >= 4 && Math.random() < 0.5) {
    o.swat = true;
    o.hp = 220;
    o.m = 1.8;
    o.mx = 33;
    o.pw = 9.5;
    o.brk = 30;
    o.bm.color.set(0x1c1c22);
  } else {
    o.mx = 27.5 + stars * 1.5;
    o.pw = 7.4 + stars * 0.65;
  }
}
function spawnFoot() {
  const e = {
    g: human(stars >= 4 ? 0x111827 : 0x1a237e, 0x0d1330),
    pol: true,
    dead: false,
    t: 0,
  };
  spawnEnemy(e);
  e.st = WANT.seen ? "attack" : "alert";
  e.hp = stars >= 4 ? 110 : 70;
  e.pref = 9 + Math.random() * 7;
  e.lx = WANT.x;
  e.lz = WANT.z;
  e.lost = 0;
  enemies.push(e);
}
function dismount(o) {
  o.dm = (o.dm || 0) + 1;
  o.dmT = 7;
  o.hold = 1.6;
  const n = stars >= 3 ? 2 : 1;
  for (let q = 0; q < n; q++) {
    const e = {
      g: human(stars >= 4 ? 0x111827 : 0x1a237e, 0x0d1330),
      pol: true,
      dead: false,
      t: 0,
    };
    spawnEnemy(e);
    const s = q ? -1 : 1,
      lx = Math.cos(o.h) * s,
      lz = -Math.sin(o.h) * s,
      p = o.g.position;
    e.g.position.set(p.x + lx * 2.2, 0, p.z + lz * 2.2);
    pushOut(e.g.position, 0.6);
    e.st = "attack";
    e.hp = stars >= 4 ? 110 : 70;
    e.pref = 8 + Math.random() * 8;
    e.lx = pp().x;
    e.lz = pp().z;
    e.lost = 0;
    e.flank = s;
    enemies.push(e);
  }
  snd(300, 0.08, "square", 0.04);
  flt("¡Alto! ¡Policía!", o.g.position.x, 3.5, o.g.position.z, "#6ec1ff");
}
function roadblock(P) {
  for (let i = cars.length - 1; i >= 0; i--)
    if (cars[i].blk && cars[i] !== inCar) {
      scene.remove(cars[i].g);
      cars.splice(i, 1);
    }
  const vx = inCar ? inCar.vx : 0,
    vz = inCar ? inCar.vz : 0,
    l = Math.hypot(vx, vz) || 1;
  let x = clamp(P.x + (vx / l) * 75, MAPB.x0 + 40, 250),
    z = clamp(P.z + (vz / l) * 75, -250, 250);
  let best = null,
    bd = 1e9;
  for (const q of ROADP) {
    const d = Math.hypot(q.x - x, q.z - z);
    if (d < bd && Math.hypot(q.x - P.x, q.z - P.z) > 40) {
      bd = d;
      best = q;
    }
  }
  if (!best || bd > 45) return;
  for (const o of [-3.5, 3.5]) {
    const q = mkCar(
      0xf2f2f2,
      best.x + Math.cos(best.h) * o,
      best.z - Math.sin(best.h) * o,
      best.h + Math.PI / 2,
      { cop: true, blk: true },
    );
    q.hp = 140;
  }
  msg("¡Bloqueo policial adelante!", 1500);
}
// ---------- Pickups ----------
const beac = {
  wpn: 16742943,
  chest: 16754470,
  med: 5036388,
  cash: 16765757,
  ammo: 16748288,
  fix: 2201331,
  adr: 16727536,
};
function spot() {
  for (let n = 0; n < 40; n++) {
    let x, z;
    if (Math.random() < 0.5) {
      const p = roadPt();
      x = p.x + R() * 10;
      z = p.z + R() * 10;
    } else {
      x = rnd(-4, 5) * 60 + R() * 2;
      z = rnd(-4, 5) * 60 + R() * 38;
    }
    if (!blocked(x, z)) return { x, z };
  }
  const p = roadPt();
  return { x: p.x, z: p.z };
}
function mkPk(t, x, z, v, life, y = 0) {
  const g = new THREE.Group(),
    it = new THREE.Group();
  g.add(it);
  if (t == "med") {
    box(0.9, 0.9, 0.9, 0xffffff, 0, 0, 0, it);
    box(1, 0.25, 1, 0xe53935, 0, 0, 0, it);
    box(0.25, 1, 1, 0xe53935, 0, 0, 0, it);
  } else if (t == "cash") {
    box(1, 0.15, 0.55, 0x2e7d32, 0, 0, 0, it);
    box(0.3, 0.17, 0.3, 0xffd54f, 0, 0, 0, it);
  } else if (t == "chest") {
    box(1.1, 0.62, 0.78, 0x8d5a2b, 0, 0, 0, it);
    box(1.14, 0.2, 0.82, 0xb9793a, 0, 0.34, 0, it);
    box(0.16, 0.86, 0.84, 0xffd54f, -0.34, 0.08, 0, it);
    box(0.16, 0.86, 0.84, 0xffd54f, 0.34, 0.08, 0, it);
    box(0.22, 0.24, 0.9, 0xfff3a0, 0, 0.12, 0, it);
    bake(it);
  } else if (t == "ammo") {
    box(0.9, 0.5, 0.6, 0xff8f00, 0, 0, 0, it);
    box(0.2, 0.52, 0.62, 0x333333, 0, 0, 0, it);
  } else if (t == "wpn") {
    const S = GUNSTY[v],
      len = 0.5 * S[2] * 2.1;
    box(0.3 * S[0], 0.34 * S[1], len, S[3], 0, 0, 0, it);
    box(0.22, 0.55, 0.26, 0x15151b, 0, -0.34, -len * 0.22, it);
    box(0.34 * S[0], 0.08, len * 0.7, 0xff7a1f, 0, 0.2 * S[1], 0, it);
    const rg = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.08, 5, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd33d }),
    );
    rg.rotation.x = Math.PI / 2;
    rg.position.y = -0.75;
    g.add(rg);
  } else if (t == "adr") {
    box(0.55, 1.05, 0.55, 0xff3df0, 0, 0, 0, it);
    box(0.6, 0.22, 0.6, 0xffffff, 0, 0.08, 0, it);
    box(0.4, 0.14, 0.4, 0xc9ced8, 0, 0.6, 0, it);
    const o = new THREE.Mesh(
      new THREE.OctahedronGeometry(1),
      new THREE.MeshBasicMaterial({ color: 0x45fff0, wireframe: true }),
    );
    it.add(o);
  } else {
    box(0.9, 0.9, 0.9, 0x1e88ff, 0, 0, 0, it);
    box(0.5, 0.5, 0.95, 0xffffff, 0, 0, 0, it);
  }
  const b = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 6, 8),
    new THREE.MeshBasicMaterial({
      color: beac[t],
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  b.position.y = 2;
  g.add(b);
  g.position.set(x, y + 1.2, z);
  scene.add(g);
  PK.push({ t, g, it, x, y, z, v: v || 0, cd: 0, life: life || 0 });
}
for (let t = 0; t < 16; t++) {
  const t = spot();
  mkPk("med", t.x, t.z);
}
for (let t = 0; t < 34; t++) {
  const t = spot();
  mkPk("cash", t.x, t.z, 10 * rnd(2, 10));
}
for (let t = 0; t < 10; t++) {
  const t = spot();
  mkPk("ammo", t.x, t.z);
}
for (let t = 0; t < 7; t++) {
  const t = spot();
  mkPk("fix", t.x, t.z);
}
for (let t = 0; t < 18; t++) {
  const t = spot();
  mkPk("adr", t.x, t.z, 0);
}
(mkPk("adr", 18, 15, 0), mkPk("adr", 30, 40, 0));
for (const t of LOOT) mkPk(t.t, t.x, t.z, t.v, 0, t.y);
for (const t of INTLOOT) mkPk(t.t, t.x, t.z, t.v, 0, t.y);
for (const t of WH)
  "almacen" == t.type &&
    (mkPk("med", t.x - 3, t.z, 0),
    mkPk("ammo", t.x + 3, t.z, 0),
    mkPk("cash", t.x, t.z + 4, 100),
    mkPk("cash", t.x, t.z - 4, 100));
// dos orbes cerca del punto de inicio
// estructuras derribables
const DK = [
  [() => box(1.4, 1.4, 1.4, 12159566, 0, 0.7, 0), 1],
  [() => box(0.3, 5, 0.3, 5592405, 0, 2.5, 0), 0.6],
  [() => box(4, 1.2, 0.25, 13619151, 0, 0.6, 0), 2],
  [() => box(3, 2.5, 3, 15022389, 0, 1.25, 0), 2.1],
];
for (let t = 0; t < 420; t++) {
  let t, o;
  do {
    ((t = RL[rnd(0, RL.length)]), (o = 620 * R()));
  } while (RL.some((t) => Math.abs(o - t) < 13));
  const e = DK[rnd(0, 4)],
    n = (Math.random() < 0.5 ? 1 : -1) * (Math.random() < 0.5 ? 6.8 : 8.8),
    a = Math.random() < 0.5,
    s = a ? t + n : o,
    r = a ? o : t + n,
    i = a ? Math.PI / 2 : 0;
  if (
    blocked(s, r) ||
    beachZone(s, r) ||
    inInt(s, r, -4.5) ||
    ringDist(s, r) < 7.4 ||
    rbAt(s, r, 1) ||
    !inRing(s, r)
  )
    continue;
  const c = e[0]();
  ((c.position.x = s),
    (c.position.z = r),
    (c.rotation.y = i),
    DS.push({
      m: c,
      x: s,
      z: r,
      y0: c.position.y,
      rot: i,
      r: e[1],
      ft: 0,
      cd: 0,
      vx: 0,
      vy: 0,
      vz: 0,
    }));
}
function smash(c) {
  const p = c.g.position;
  if (c.sp < 4) return;
  for (const d of DS) {
    if (
      d.cd > 0 ||
      d.ft > 0 ||
      Math.abs(d.x - p.x) > 3.6 ||
      Math.abs(d.z - p.z) > 3.6
    )
      continue;
    if (Math.hypot(d.x - p.x, d.z - p.z) < d.r + 1.3) {
      d.ft = 1.2;
      d.vx = c.vx * 1.1 + R() * 3;
      d.vy = 6 + Math.random() * 4;
      d.vz = c.vz * 1.1 + R() * 3;
      c.vx *= 0.95;
      c.vz *= 0.95;
      sparks(d.x, d.z, 5);
      for (let i = 0; i < 5; i++)
        puff(d.x, 1, d.z, R() * 8, 2 + Math.random() * 4, R() * 8, 0.8, "d", 1);
      snd(150, 0.1, "sawtooth", 0.06);
      if (c === inCar) {
        dcT = 3;
        dcomb++;
        const b = 10 * dcomb;
        money += b;
        flt("+$" + b + (dcomb > 1 ? " x" + dcomb : ""), d.x, 3, d.z, "#ffd33d");
        nitro = Math.min(100, nitro + 6);
      }
    }
  }
}
function dsUpdate(dt) {
  for (const d of DS) {
    if (d.ft > 0) {
      d.ft -= dt;
      d.vy -= 22 * dt;
      d.m.position.x += d.vx * dt;
      d.m.position.y += d.vy * dt;
      d.m.position.z += d.vz * dt;
      d.m.rotation.x += dt * 6;
      d.m.rotation.z += dt * 4;
      if (d.ft <= 0 || d.m.position.y < 0) {
        d.ft = 0;
        d.m.visible = false;
        d.cd = 40;
      }
    } else if (d.cd > 0) {
      d.cd -= dt;
      if (d.cd <= 0) {
        d.m.visible = true;
        d.m.position.set(d.x, d.y0, d.z);
        d.m.rotation.set(0, d.rot, 0);
      }
    } else
      d.m.visible =
        Math.abs(d.x - cam.position.x) < 240 &&
        Math.abs(d.z - cam.position.z) < 240;
  }
  for (const m of MK) m.ring.rotation.z += dt * 2;
  for (const s of SH) s.ring.rotation.z -= dt * 2;
}
for (const t of [
  [30, -60],
  [-90, 0],
  [90, 60],
  [-150, 60],
  [-30, -120],
  [210, 60],
  [-210, -60],
  [-30, 180],
  [30, -180],
]) {
  if (!isRoad(t[0], t[1])) continue;
  const o = box(6, 0.5, 12, 16757504, t[0], 0.6, t[1]);
  ((o.rotation.x = -0.22), RP.push({ x: t[0], z: t[1], m: o }));
  for (const t of [-3.05, 3.05]) box(0.28, 0.34, 12.1, 2764088, t, 0.2, 0, o);
  for (const t of [-3, 0, 3])
    for (const e of [-1, 1])
      box(2.3, 0.04, 0.55, 1908519, 0.85 * e, 0.28, t - 0.1, o).rotation.y =
        0.55 * e;
  bake(o);
}
for (const [t, o] of [
  [-150, -120],
  [90, 150],
  [210, -120],
  [-210, 60],
]) {
  if (!isRoad(t, o) || RP.some((e) => Math.hypot(e.x - t, e.z - o) < 20))
    continue;
  const e = box(6, 0.5, 12, 9055202, t, 0.6, o);
  ((e.rotation.x = -0.22), RP.push({ x: t, z: o, mega: !0, m: e }));
  const n = glow(14246559, 16732120),
    a = glow(3127466, 4587504);
  for (const t of [-3.05, 3.05]) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 12.1), n);
    (o.position.set(t, 0.2, 0), e.add(o));
  }
  for (const t of [-3, 0, 3])
    for (const o of [-1, 1]) {
      const n = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.55), a);
      (n.position.set(0.85 * o, 0.29, t - 0.1),
        (n.rotation.y = 0.55 * o),
        e.add(n));
    }
}
// mega rampas de neón para giros de 360° y 720°
// misiones
const MT = [
  "Contrarreloj",
  "Entrega de paquete",
  "Eliminar banda",
  "Sobrevive",
  "Regata de boyas",
  "Tesoros de la playa",
];
for (const [t, o, e, n] of [
  ...[
    [-30, 45],
    [90, -75],
    [-90, -75],
    [30, 75],
    [-90, 150],
    [210, 120],
    [30, -150],
    [-150, -150],
  ].map((t, o) => [t[0], t[1], o % 4, 0]),
  [PX, PZ1 + 2.2, 4, 0.3],
  [20, 238, 5, 0],
  [298, 36, 5, 0],
]) {
  const a = 16765757,
    s = new THREE.Group(),
    r = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.25, 6, 24),
      new THREE.MeshBasicMaterial({ color: a }),
    );
  ((r.rotation.x = Math.PI / 2), (r.position.y = 0.4), s.add(r));
  const i = new THREE.Mesh(
    new THREE.CylinderGeometry(3, 3, 10, 16, 1, !0),
    new THREE.MeshBasicMaterial({
      color: a,
      transparent: !0,
      opacity: 0.3,
      depthWrite: !1,
    }),
  );
  ((i.position.y = 5),
    s.add(i),
    s.position.set(t, n, o),
    scene.add(s),
    MK.push({ x: t, z: o, ring: r, ty: e }));
}
for (const t of ["gun", "spray", "gun", "spray", "gun", "spray"]) {
  let o = roadPt();
  for (
    let t = 0;
    t < 60 && MK.concat(SH).some((t) => Math.hypot(t.x - o.x, t.z - o.z) < 12);
    t++
  )
    o = roadPt();
  const e = "gun" == t ? 16748288 : 12159999,
    n = new THREE.Group(),
    a = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.25, 6, 24),
      new THREE.MeshBasicMaterial({ color: e }),
    );
  ((a.rotation.x = Math.PI / 2), (a.position.y = 0.4), n.add(a));
  const s = new THREE.Mesh(
    new THREE.CylinderGeometry(3, 3, 8, 16, 1, !0),
    new THREE.MeshBasicMaterial({
      color: e,
      transparent: !0,
      opacity: 0.3,
      depthWrite: !1,
    }),
  );
  ((s.position.y = 4),
    n.add(s),
    n.position.set(o.x, 0, o.z),
    scene.add(n),
    SH.push({
      x: o.x,
      z: o.z,
      ring: a,
      k: t,
      c: "gun" == t ? 150 : 250,
      n: "gun" == t ? "Munición ×60" : "Pay'n'Spray",
    }));
}
// tiendas: munición y Pay'n'Spray (repara, repinta y limpia la búsqueda)
const shopCost = (t) =>
  "gun" == t.k && PROG.unlock.armero ? Math.round(0.5 * t.c) : t.c;
function shop(s) {
  const cost = shopCost(s);
  if (money < cost) {
    msg("Te faltan $" + (cost - money), 1500);
    return;
  }
  if (s.k == "gun") {
    if (!ammoOwned().length) {
      msg("Aún no tienes armas que usen munición: recoge una primero", 2300);
      return;
    }
    money -= cost;
    addAmmo(0.5);
    sfxReload();
    sfx([500, 700]);
    msg("Munición comprada", 1500);
  } else {
    if (!inCar) {
      msg("Entra con un coche", 1500);
      return;
    }
    money -= cost;
    inCar.hp = inCar.maxHp || 100;
    inCar.bm.color.setHex(Math.floor(Math.random() * 0xffffff));
    inCar.col0 = inCar.bm.color.getHex();
    heat = 0;
    WANT.pend.length = 0;
    sfx([400, 600, 900]);
    msg("¡Coche repintado! Búsqueda eliminada", 2200);
  }
}
const wpM = new THREE.Mesh(
  new THREE.CylinderGeometry(2.5, 2.5, 16, 16, 1, !0),
  new THREE.MeshBasicMaterial({
    color: 3535103,
    transparent: !0,
    opacity: 0.4,
    depthWrite: !1,
  }),
);
((wpM.visible = !1), scene.add(wpM));
const rp = () => {
  const t = roadPt();
  return { x: t.x, z: t.z };
};
function startMission(i, mk) {
  if (mis || hp <= 0) return;
  const route = (q) => {
    const P0 = pp();
    let d = 0,
      a = { x: P0.x, z: P0.z };
    for (const b of q) {
      d += Math.hypot(b.x - a.x, b.z - a.z);
      a = b;
    }
    return d;
  };
  if (i == 0) {
    if (!inCar) {
      msg("Necesitas un coche para la contrarreloj", 2000);
      return;
    }
    mis = { ty: 0, pts: [rp(), rp(), rp(), rp(), rp()], i: 0, rw: 500 };
    mis.t = Math.round(Math.max(60, 18 + route(mis.pts) / 15.5));
  } else if (i == 1) {
    mis = { ty: 1, pts: [rp(), rp()], i: 0, rw: 450 };
    mis.t = Math.round(Math.max(80, 30 + route(mis.pts) / 14));
  } else if (i == 2) mis = { ty: 2, t: 100, k0: kills, n: 4, rw: 400 };
  else if (i == 3) {
    mis = { ty: 3, t: 45, rw: 600 };
    heat = Math.max(heat, 125);
    crime(0);
  } else if (i == 4) {
    mis = { ty: 4, t: 70, i: 0, rw: 600, boat: !!inBoat, meshes: [] };
    mis.pts = BUOYS.map(([x, z]) => ({ x, z }));
    for (const q of mis.pts) mis.meshes.push(mkBuoy(q.x, q.z));
  } else {
    const east = mk && mk.x > 200,
      pool = (east ? CH_E : CH_N)
        .slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, 5);
    mis = { ty: 5, t: 80, i: 0, rw: 550, pts: [], meshes: [] };
    for (const [x, z] of pool) {
      const [px, pz] = sandSpot(x, z);
      mis.pts.push({ x: px, z: pz, got: false });
      mis.meshes.push(mkChest(px, pz));
    }
  }
  mis.ty = i;
  mis.id = mk ? MK.indexOf(mk) : -1;
  sfx([523, 659, 784]);
  msg(
    i == 4
      ? "Regata: pasa las 7 boyas nadando o en lancha (¡a nado paga más!)"
      : i == 5
        ? "Encuentra los 5 cofres antes de que suba la marea"
        : "Misión: " + MT[i],
    i >= 4 ? 3200 : 2000,
  );
}
const BUOYS = [
    [PX - 19, northEdge(PX - 19) + 31],
    [24, northEdge(24) + 22],
    [-2, northEdge(-2) + 36],
    [-34, northEdge(-34) + 24],
    [-86, northEdge(-86) + 31],
    [-112, northEdge(-112) + 18],
    [-82, northEdge(-82) + 13],
  ],
  CH_N = [
    [-100, 252],
    [-70, 240],
    [-30, 251],
    [0, 234],
    [48, 243],
    [96, 237],
    [ISL.x + 3.4, ISL.z + 3],
    [-124, 236],
  ],
  CH_E = [
    [300, 6],
    [304, 52],
    [298, 86],
    [302, 112],
    [292, 128],
    [296, 28],
    [300, 70],
    [292, 44],
  ];
function sandSpot(x, z) {
  const ok = (a, b) =>
    beachZone(a, b) &&
    !blocked(a, b) &&
    !blocked(a + 1.2, b) &&
    !blocked(a - 1.2, b) &&
    !blocked(a, b + 1.2) &&
    !blocked(a, b - 1.2);
  for (let r = 0; r < 22; r += 1)
    for (let a = 0; a < 12; a++) {
      const px = x + Math.sin(a * 0.5236) * r,
        pz = z + Math.cos(a * 0.5236) * r;
      if (ok(px, pz)) return [px, pz];
    }
  return [10, 234];
}
function mkBuoy(x, z) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(new THREE.SphereGeometry(0.95, 7, 5), mat(0xff5a36));
  a.position.y = 0.3;
  g.add(a);
  box(1.4, 0.28, 1.4, 0xffffff, 0, 0.42, 0, g);
  box(0.14, 2.4, 0.14, 0xeeeeee, 0, 2, 0, g);
  box(1.1, 0.7, 0.08, 0x35f0ff, 0.56, 2.9, 0, g);
  g.position.set(x, WY, z);
  scene.add(g);
  return g;
}
function mkChest(x, z) {
  const g = new THREE.Group(),
    it = new THREE.Group();
  g.add(it);
  box(1.1, 0.62, 0.78, 0x6d3f1e, 0, 0, 0, it);
  box(1.14, 0.2, 0.82, 0xffd54f, 0, 0.34, 0, it);
  box(0.18, 0.86, 0.84, 0xffe082, -0.34, 0.08, 0, it);
  box(0.18, 0.86, 0.84, 0xffe082, 0.34, 0.08, 0, it);
  const bm2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 9, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x45fff0,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
  bm2.position.y = 3.6;
  g.add(bm2);
  g.userData.it = it;
  g.position.set(x, groundAt(x, z, 0.35) + 0.9, z);
  scene.add(g);
  return g;
}
function endMission(t) {
  const o = mis;
  if (!o) return;
  if (o.meshes) for (const t of o.meshes) scene.remove(t);
  dropFoes();
  const e = 6 == o.ty ? STORY[o.ch].n : MT[o.ty];
  if (t) {
    let t = o.rw;
    const n = 6 != o.ty && o.id >= 0 && !!PROG.side[o.id];
    (n && (t = Math.round(0.5 * t)),
      6 != o.ty && o.id >= 0 && (PROG.side[o.id] = (PROG.side[o.id] || 0) + 1),
      (money += t),
      PROG.stats.ok++,
      msg("¡Misión completada! +$" + t + (n ? " (repetida: 50 %)" : ""), 2500),
      sfx([523, 659, 784, 1047]),
      flt("+$" + t, pp().x, 4, pp().z, "#7dff8a"),
      note(
        "MISIÓN COMPLETADA",
        e +
          " · +$" +
          t +
          (6 == o.ty
            ? ""
            : " · secundarias " + sideCount() + "/" + sideTotal()),
        "#35e07a",
        0,
      ),
      3 == o.ty && (heat = 0));
  } else
    (PROG.stats.fail++,
      msg(
        6 == o.ty
          ? "Misión fallida · vuelve al marcador para reintentar"
          : "Misión fallida",
        2400,
      ),
      sfx([300, 200, 120]));
  ((mis = null),
    (wpM.visible = !1),
    (RINGM.visible = !1),
    ($("mis").style.display = "none"),
    t &&
      (6 == o.ty && storyReward(o.ch),
      checkUnlocks(),
      paintMarkers(),
      autoSoon()));
}
function tryMission() {
  if (useSpot()) return;
  if (hp <= 0) return;
  const t = pp();
  if (!((t.y || 0) < -0.7)) {
    for (const o of SH)
      if (Math.hypot(o.x - t.x, o.z - t.z) < 5) return void shop(o);
    if (ACTS.busy() || ACTS.use()) return;
    if (!mis && !PS.pk)
      if (PROG.story < STORY.length && Math.hypot(STM.x - t.x, STM.z - t.z) < 5)
        startStory();
      else
        for (const o of MK)
          if (Math.hypot(o.x - t.x, o.z - t.z) < 5)
            return void startMission(o.ty, o);
  }
}
function missionUpdate(t, o) {
  if (!mis) return void ($("mis").style.display = "none");
  if (6 == mis.ty) return void storyUpdate(t, o);
  mis.t -= t;
  let e = null,
    n = "";
  if (0 == mis.ty) {
    if (
      ((e = mis.pts[mis.i]),
      (n =
        "Checkpoint " +
        (mis.i + 1) +
        "/5" +
        (inCar ? "" : " · ¡Vuelve al coche!")),
      inCar &&
        Math.hypot(e.x - o.x, e.z - o.z) < 6 &&
        (mis.i++, (mis.t += 8), sfx([800, 1100]), mis.i >= 5))
    )
      return void endMission(!0);
  } else if (1 == mis.ty) {
    if (
      ((e = mis.pts[mis.i]),
      (n = mis.i ? "Entrega el paquete" : "Recoge el paquete"),
      Math.hypot(e.x - o.x, e.z - o.z) < (inCar ? 5 : 3) &&
        (mis.i++,
        sfx([800, 1100]),
        1 == mis.i && (crime(44), msg("¡La policía te busca!", 1500)),
        mis.i >= 2))
    )
      return void endMission(!0);
  } else if (2 == mis.ty) {
    const t = kills - mis.k0;
    n =
      "Abate pandilleros " +
      Math.min(mis.n, t) +
      "/" +
      mis.n +
      " (están tranquilos: provócalos)";
    let a = null,
      s = 1e9;
    for (const t of enemies)
      if (!t.dead && !t.civ && !t.pol) {
        const e = Math.hypot(t.g.position.x - o.x, t.g.position.z - o.z);
        e < s && ((s = e), (a = t.g.position));
      }
    if ((a && (e = { x: a.x, z: a.z }), t >= mis.n)) return void endMission(!0);
  } else if (3 == mis.ty) {
    if (
      ((n = "Sobrevive y despista a la policía"),
      (heat = Math.max(heat, 125)),
      mis.t <= 0)
    )
      return void endMission(!0);
  } else if (4 == mis.ty) {
    if (
      (inBoat && (mis.boat = !0),
      (e = mis.pts[mis.i]),
      (n = "Boya " + (mis.i + 1) + "/7" + (mis.boat ? "" : " · ¡todo a nado!")),
      mis.meshes.forEach((t, o) => {
        ((t.visible = o >= mis.i),
          (t.position.y = WY + 0.12 * Math.sin(3 * tm + o)),
          (t.rotation.y = o == mis.i ? 2.5 * tm : 0),
          t.scale.setScalar(o == mis.i ? 1.35 : 0.85));
      }),
      (PS.swim || inBoat) &&
        Math.hypot(e.x - o.x, e.z - o.z) < 4.6 &&
        (mis.i++,
        (mis.t += 6),
        spray(e.x, e.z, 16, 4, 6),
        sfx([800, 1100]),
        mis.i >= 7))
    )
      return (
        mis.boat ||
          ((mis.rw = 900), flt("¡Todo a nado! x1.5", o.x, 2, o.z, "#9ff6ff")),
        void endMission(!0)
      );
  } else {
    let a = 0,
      s = 1e9;
    if (
      (mis.pts.forEach((n, r) => {
        const i = mis.meshes[r];
        if (n.got) return;
        i.userData.it.rotation.y += 2 * t;
        const c = Math.hypot(n.x - o.x, n.z - o.z);
        if (c < 2.6 && Math.abs((o.y || 0) - (i.position.y - 0.9)) < 2.4)
          return (
            (n.got = !0),
            (i.visible = !1),
            mis.i++,
            (mis.t += 4),
            flt("Cofre " + mis.i + "/5", n.x, 3, n.z, "#ffd33d"),
            sfx([700, 950, 1300]),
            void dust(n.x, 0, n.z, 6, 3)
          );
        (a++, c < s && ((s = c), (e = n)));
      }),
      (n = "Cofres " + mis.i + "/5"),
      !a)
    )
      return void endMission(!0);
  }
  mis.t <= 0 && 3 != mis.ty
    ? endMission(!1)
    : ((mis.wp = e),
      ($("mis").style.display = "block"),
      ($("mis").textContent =
        MT[mis.ty] + " · " + n + " · " + Math.ceil(mis.t) + "s"),
      e
        ? ((wpM.visible = !0), wpM.position.set(e.x, 8, e.z))
        : (wpM.visible = !1));
}
function pickups(t, o) {
  for (let e = PK.length - 1; e >= 0; e--) {
    const n = PK[e];
    if (n.life && ((n.life -= t), n.life <= 0)) {
      (scene.remove(n.g), PK.splice(e, 1));
      continue;
    }
    if (n.cd > 0) {
      ((n.cd -= t), n.cd <= 0 && (n.g.visible = !0));
      continue;
    }
    const a = "chest" == n.t ? 150 : 240;
    if (
      ((n.g.visible =
        Math.abs(n.x - cam.position.x) < a &&
        Math.abs(n.z - cam.position.z) < a),
      !n.g.visible && Math.hypot(n.x - o.x, n.z - o.z) > 5)
    )
      continue;
    ((n.it.rotation.y += t * (n.y < 0 ? 0.7 : 2.5)),
      (n.it.position.y =
        n.y < 0
          ? 0.14 * Math.sin(2.2 * tm + n.x) - 0.85
          : 0.25 * Math.sin(3 * tm + n.x)));
    const s = (o.y || 0) - n.y;
    if (
      hp <= 0 ||
      s > 2.7 ||
      s < -1.7 ||
      Math.hypot(n.x - o.x, n.z - o.z) >
        (inBoat ? 3.8 : inCar ? 3.4 : PS.swim ? 2.5 : 2)
    )
      continue;
    let r = !0;
    if ("med" == n.t)
      hp >= 100
        ? (r = !1)
        : ((hp = Math.min(100, hp + 40)),
          flt("+40 HP", n.x, 2.5, n.z, "#7dff8a"));
    else if ("cash" == n.t)
      ((money += n.v),
        flt("+$" + n.v, n.x, n.y + 2.5, n.z, "#ffd33d"),
        n.y >= 2.5 && !n.life && !inCar && combo("Botín en las alturas", 20));
    else if ("adr" == n.t)
      ((stamina = 100),
        (tired = !1),
        (boost = 6),
        inCar && (nitro = Math.min(100, nitro + 50)),
        flt("¡Adrenalina!", n.x, n.y + 3, n.z, "#ff8cf5"));
    else if ("chest" == n.t)
      ((money += n.v),
        flt("Cofre +$" + n.v, n.x, n.y + 2.8, n.z, "#ffc04d"),
        n.y < 0
          ? comboCd("¡Botín a flote!", 20, 6)
          : n.y >= 1.5 && !inCar && comboCd("Tesoro en las alturas", 25, 6));
    else if ("ammo" == n.t)
      ammoOwned().length
        ? (addAmmo(0.34), flt("+Munición", n.x, 2.5, n.z, "#ffb04d"))
        : ((r = !1),
          tm - (CDW.noAm || -99) > 12 &&
            ((CDW.noAm = tm),
            msg("Esta munición te servirá cuando tengas otra arma", 1800)));
    else if ("wpn" == n.t) {
      const t = OWN[n.v];
      t && AM[n.v] >= 3 * WP[n.v].give
        ? (r = !1)
        : (giveWeapon(n.v),
          t && flt("+Munición · " + WP[n.v].n, n.x, n.y + 2.8, n.z, "#ffb04d"));
    } else
      !inCar || inCar.hp >= 100 || inCar.dead
        ? (r = !1)
        : ((inCar.hp = 100),
          inCar.bm.color.set(inCar.col0),
          flt("Reparado", n.x, 2.5, n.z, "#6ec1ff"));
    r &&
      (sfxPickup(n.t),
      n.life
        ? (scene.remove(n.g), PK.splice(e, 1))
        : ((n.g.visible = !1),
          (n.cd = "chest" == n.t ? 60 : "wpn" == n.t ? 45 : 30)));
  }
}
// ---------- Enemigos (estados: patrulla, alerta, ataque, cobertura) ----------
function sandPt() {
  for (let n = 0; n < 40; n++) {
    const north = Math.random() < 0.65,
      x = north ? -132 + Math.random() * 232 : 292 + Math.random() * 30,
      z = north ? 229 + Math.random() * 30 : Math.random() * 130;
    if (
      beachZone(x, z) &&
      !blocked(x, z) &&
      !blocked(x + 1.5, z) &&
      !blocked(x - 1.5, z)
    )
      return { x, z };
  }
  return { x: 10, z: 232 };
}
function spawnEnemy(t) {
  let o,
    e = 0;
  do {
    ((o = roadPt()), (o.x += 6 * R()), (o.z += 6 * R()), e++);
  } while (Math.hypot(o.x - pp().x, o.z - pp().z) < 50 && e < 30);
  if (
    (t.g.position.set(o.x, 0, o.z),
    (t.g.rotation.order = "YXZ"),
    t.g.rotation.set(0, 0, 0),
    (t.stm = 0),
    (t.fs = 0),
    "undefined" != typeof PEOPLE && PEOPLE.reset(t), // al arrancar el mundo aún no existe
    (t.fall = void 0),
    (t.px = void 0),
    (t.sees = !1),
    Object.assign(t, {
      hostile: !1,
      idle: 3 * Math.random(),
      home: { x: o.x, z: o.z },
      hp: 60,
      dead: !1,
      st: "patrol",
      react: 0,
      aim: 0,
      shoot: 1,
      pref: 12 + 10 * Math.random(),
      flank: Math.random() < 0.5 ? 1 : -1,
      side: Math.random() < 0.5 ? 1 : -1,
      cv: 0,
      cvt: 0,
      lost: 0,
      al: 0,
      tx: o.x,
      tz: o.z,
      lx: o.x,
      lz: o.z,
    }),
    t.beach)
  ) {
    const o = sandPt();
    (t.g.position.set(o.x, 0, o.z), (t.tx = o.x), (t.tz = o.z));
  }
  if (t.lake && LAG.walk.length) {
    const o = LAG.walk[rnd(0, LAG.walk.length)];
    (t.g.position.set(o.x, 0, o.z),
      (t.home = { x: o.x, z: o.z }),
      (t.tx = o.x),
      (t.tz = o.z));
  }
}
const cc = [16758605, 8505220, 12216520, 5227511, 15753874, 16773494];
function mkCiv() {
  const e = {
    g: human(cc[rnd(0, 6)], [0x37474f, 0x5d4037, 0x1b5e20][rnd(0, 3)]),
    dead: false,
    t: 0,
    civ: true,
    fl: 0,
    fx: 0,
    fz: 0,
  };
  e.g.userData.aR.rotation.x = 0;
  e.g.userData.aR.children[1].visible = false;
  return e;
}
function spawnPeople() {
  for (let i = 0; i < 24; i++) {
    const e = { g: human(0xc62828, 0x111111), dead: false, t: 0 };
    spawnEnemy(e);
    enemies.push(e);
  }
  for (let i = 0; i < 36; i++) {
    const e = mkCiv();
    spawnEnemy(e);
    civPt(e);
    enemies.push(e);
  }
  for (let i = 0; i < 16; i++) {
    const e = {
      g: human(
        i % 3 ? 0xf1c27d : cc[rnd(0, 6)],
        [0xff4f6d, 0x1e88e5, 0xffd33d, 0x26a69a][i % 4],
      ),
      dead: false,
      t: 0,
      civ: true,
      beach: true,
      fl: 0,
      fx: 0,
      fz: 0,
    };
    e.g.userData.aR.rotation.x = 0;
    e.g.userData.aR.children[1].visible = false;
    spawnEnemy(e);
    civPt(e);
    enemies.push(e);
  }
  for (let i = 0; i < 12; i++) {
    const e = mkCiv();
    e.lake = true;
    spawnEnemy(e);
    enemies.push(e);
  }
}
// al robar un coche el conductor sale despedido al costado, cae al suelo y huye (o el policía se levanta y ataca)
function ejectDriver(b) {
  const pol = b.cop,
    e = pol
      ? { g: human(0x1a237e, 0x0d1330), pol: true, dead: false, t: 0 }
      : mkCiv();
  spawnEnemy(e);
  const lx = Math.cos(b.h),
    lz = -Math.sin(b.h),
    p = b.g.position;
  e.g.position.set(p.x + lx * 1.9, 0, p.z + lz * 1.9);
  pushOut(e.g.position, 0.6);
  e.kd = 1.4;
  e.kvx = lx * 5 + b.vx * 0.25;
  e.kvz = lz * 5 + b.vz * 0.25;
  e.tmp = true;
  e.g.rotation.y = Math.atan2(-lx, -lz);
  if (pol) {
    e.st = "attack";
    e.hp = 70;
    e.pref = 9 + Math.random() * 7;
    e.lx = p.x;
    e.lz = p.z;
    e.lost = 0;
  }
  enemies.push(e);
  flt(
    pol
      ? "¡Agente a tierra!"
      : ["¡Eh, mi coche!", "¡Socorro!", "¡Ladrona!"][rnd(0, 3)],
    p.x,
    3.5,
    p.z,
    "#ffb04d",
  );
}
function stepTo(e, tx, tz, sp, dt) {
  sp *= 0.84;
  const p = e.g.position,
    via = doorRoute(p, tx, tz);
  if (via) {
    tx = via.x;
    tz = via.z;
  }
  e.skT = (e.skT || 0) + dt;
  if (e.skT > 1) {
    e.skT = 0;
    if (e.skP && Math.hypot(p.x - e.skP[0], p.z - e.skP[1]) < sp * 0.25)
      e.side *= -1;
    e.skP = [p.x, p.z];
  }
  const a0 = Math.atan2(tx - p.x, tz - p.z);
  let a = a0;
  if (via && via.grid) {
    p.x += Math.sin(a) * sp * dt;
    p.z += Math.cos(a) * sp * dt;
    pushOut(p, 0.56);
    return a;
  }
  for (const o of [0, 0.7, -0.7, 1.4, -1.4]) {
    const aa = a0 + o * e.side;
    const L = via ? 1.25 : 2.2;
    if (!blocked(p.x + Math.sin(aa) * L, p.z + Math.cos(aa) * L)) {
      a = aa;
      break;
    }
  }
  p.x += Math.sin(a) * sp * dt;
  p.z += Math.cos(a) * sp * dt;
  pushOut(p, 0.6);
  return a;
}
function coverPt(e, P) {
  let b = null,
    bd = 1e9;
  const p = e.g.position;
  const scan = (L) => {
    for (const q of L) {
      if (q.thin || q.h < 2.4 || q.y0 > 2.5 || q.x1 - q.x0 > 40 || q.z1 - q.z0 > 40)
        continue;
      const d = Math.hypot((q.x0 + q.x1) / 2 - p.x, (q.z0 + q.z1) / 2 - p.z);
      if (d < bd) {
        bd = d;
        b = q;
      }
    }
  };
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) scan(bxs(p.x + i * 18, p.z + j * 18));
  if (!b) scan(boxes);
  if (!b) {
    e.tx = p.x;
    e.tz = p.z;
    return;
  }
  const cx = (b.x0 + b.x1) / 2,
    cz = (b.z0 + b.z1) / 2,
    ux = cx - P.x,
    uz = cz - P.z,
    l = Math.hypot(ux, uz) || 1;
  const off = Math.min(12.5, Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + 3);
  e.tx = cx + (ux / l) * off;
  e.tz = cz + (uz / l) * off;
}
function homePt(e) {
  for (let n = 0; n < 14; n++) {
    const q = roadPt();
    if (Math.hypot(q.x - e.home.x, q.z - e.home.z) < 45) return q;
  }
  return roadPt();
}
// v7: ¿hay camino libre? devuelve -1 si choca; si no, cuántos tramos pisan el asfalto
function walkScore(ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.6);
  let road = 0;
  for (let s = 1; s <= n; s++) {
    const x = ax + ((bx - ax) * s) / n,
      z = az + ((bz - az) * s) / n;
    if (blocked(x, z)) return -1;
    if (isRoad(x, z)) road++;
  }
  return road / n;
}
function civPt(t) {
  if (t.lake && LAG.walk.length) {
    const o = t.g.position,
      e = [];
    let n = null,
      a = 1e9;
    for (const t of LAG.walk) {
      const s = Math.hypot(t.x - o.x, t.z - o.z);
      (s > 4 && s < 17 && e.push(t), s > 3.2 && s < a && ((a = s), (n = t)));
    }
    const s = e.length ? e[rnd(0, e.length)] : n;
    return ((t.tx = s.x), void (t.tz = s.z));
  }
  if (t.beach) {
    for (let o = 0; o < 8; o++) {
      const o = sandPt();
      if (Math.hypot(o.x - t.g.position.x, o.z - t.g.position.z) < 45)
        return ((t.tx = o.x), void (t.tz = o.z));
    }
    return;
  }
  const o = t.g.position,
    e = Math.sin(t.g.rotation.y),
    n = Math.cos(t.g.rotation.y),
    a = Math.round(o.x / 60),
    s = Math.round(o.z / 60);
  let r = null,
    i = -1e9,
    c = 0;
  for (let t = 0; t < 22 && c < 5; t++) {
    const t = clamp(a + rnd(-1, 2), -4, 4),
      l = clamp(s + rnd(-1, 2), -4, 4),
      f = rnd(0, 4);
    let p = 60 * t + (f < 2 ? (f ? 21.7 : -21.7) : 40 * R()),
      h = 60 * l + (f < 2 ? 40 * R() : 2 == f ? 21.7 : -21.7);
    Math.random() < 0.65 &&
      (f < 2
        ? (h = clamp(o.z + 50 * R(), 60 * l - 21.7, 60 * l + 21.7))
        : (p = clamp(o.x + 50 * R(), 60 * t - 21.7, 60 * t + 21.7)));
    const d = Math.hypot(p - o.x, h - o.z);
    if (d < 7 || d > 50 || blocked(p, h)) continue;
    const u = walkScore(o.x, o.z, p, h);
    if (u < 0) continue;
    c++;
    const m =
      (((p - o.x) * e + (h - o.z) * n) / d) * 0.8 + Math.random() - 2.2 * u;
    m > i && ((i = m), (r = { x: p, z: h }));
  }
  if (!r)
    for (let t = 0; t < 12; t++) {
      const t = 6.283 * Math.random(),
        e = 5 + 14 * Math.random(),
        n = o.x + Math.sin(t) * e,
        a = o.z + Math.cos(t) * e;
      if (!blocked(n, a) && walkScore(o.x, o.z, n, a) >= 0) {
        r = { x: n, z: a };
        break;
      }
    }
  (r || (r = roadPt()), (t.tx = r.x), (t.tz = r.z));
}
// peatones con un papel en un evento: miran, bailan o esperan heridos en el suelo
function civStay(e, dt) {
  const g = e.g,
    p = g.position,
    S1 = e.stay,
    u = g.userData;
  if (S1.lying) {
    g.rotation.x = -1.45;
    p.y = 0.42;
    walk(g, 0, 0);
    return;
  }
  const d = Math.hypot(S1.x - p.x, S1.z - p.z);
  if (d > 1) {
    const fa = stepTo(e, S1.x, S1.z, 2.2, dt);
    g.rotation.y += wrap(fa - g.rotation.y) * Math.min(1, 8 * dt);
    walk(g, tm * 9, 0.6);
    return;
  }
  const fa = Math.atan2(S1.fx - p.x, S1.fz - p.z);
  g.rotation.y +=
    wrap(
      fa + (S1.dance ? Math.sin(tm * 2.4 + e.ws * 7) * 1.1 : 0) - g.rotation.y,
    ) * Math.min(1, 6 * dt);
  if (S1.dance) {
    p.y = Math.abs(Math.sin(tm * 5.2 + e.ws * 5)) * 0.22;
    walk(g, tm * 9 + e.ws, 0.55);
    u.aL.rotation.x = -2.2 + Math.sin(tm * 5.2 + e.ws) * 0.7;
    u.aR.rotation.x = -2.2 - Math.sin(tm * 5.2 + e.ws) * 0.7;
  } else {
    walk(g, 0, 0);
    u.aL.rotation.x = Math.sin(tm * 3 + e.ws * 8) > 0.7 ? -1.5 : 0;
  }
}
function killEnemy(t, o, e) {
  if (t.dead) return;
  ((t.dead = !0),
    (t.stm = 0),
    (t.g.rotation.z = 0),
    (t.t = t.civ ? 8 : 10),
    FOES.die(t));
  const n = t.g.position.x,
    a = t.g.position.z;
  if (t.civ)
    return (
      e || report(o ? "runover" : "assault", n, a),
      scare(n, a, 30, "violence"),
      void flt("¡Civil herido!", n, 3, a, "#ff6a6a")
    );
  ("ai" !== e &&
    (t.pol || (kills++, PROG.stats.kills++, provoke(null, n, a, 24)),
    e || report(t.pol ? "copattack" : o ? "runover" : "assault", n, a)),
    mkPk(
      "cash",
      n,
      a,
      t.pol ? 10 * rnd(10, 26) * (stars > 3 ? 2 : 1) : 10 * rnd(2, 13),
      30,
    ),
    Math.random() < 0.3 && mkPk("med", n + 1.5, a, 0, 30));
}
function enemyAI(t, o, e, n) {
  if (t.dead)
    return (
      FOES.fall(t, o),
      (t.t -= o),
      void (
        t.t <= 0 &&
        (t.pol || t.tmp
          ? (scene.remove(t.g), enemies.splice(enemies.indexOf(t), 1))
          : spawnEnemy(t))
      )
    );
  if (t.kd > 0) {
    t.kd -= o;
    const n = t.g.position,
      a = t.kd,
      s = Math.max(0, Math.min(1, Math.min((1.4 - a) / 0.3, a / 0.4)));
    if (
      ((n.x += t.kvx * o * Math.min(1, a)),
      (n.z += t.kvz * o * Math.min(1, a)),
      pushOut(n, 0.6),
      (t.g.rotation.x = -1.4 * s),
      (n.y = 0.45 * s),
      t.kd <= 0 && ((t.g.rotation.x = 0), (n.y = 0), t.civ))
    ) {
      t.fl = 5;
      const o = n.x - e.x,
        a = n.z - e.z,
        s = Math.hypot(o, a) || 1;
      ((t.fx = o / s), (t.fz = a / s));
    }
    return;
  }
  if (t.stm > 0) return void stumbleStep(t, o);
  if (t.civ) return void civAI(t, o);
  if (t.rivals && !t.hostile && fightAI(t, o)) return;
  FOES.update(t, o, e, n);
}
// ---------- Estamina, combos y esquives ----------
function useSt(n) {
  if (boost > 0 || n <= 0) return;
  stamina = Math.max(0, stamina - n);
  stDelay = Math.max(stDelay, 0.75);
  if (stamina <= 0 && !tired) {
    tired = true;
    stDelay = 1.2;
    const P = pp();
    flt("¡Fatiga!", P.x, (P.y || 0) + 3.6, P.z, "#ff9a3d");
    sfxPant();
    if (PS.swim) msg("¡Sin aliento! Nada despacio o flota para recuperarte", 2600);
  }
}
function stUpdate(dt, rdt) {
  PS.dg -= rdt;
  aimT -= rdt;
  if (boost > 0) {
    boost -= dt;
    stamina = 100;
    tired = false;
  }
  stDelay -= dt;
  const rg =
    inCar || inBoat
      ? 34
      : PS.swim
        ? PS.spr
          ? 0
          : PS.mv
            ? 9
            : 24
        : PS.gr
          ? PS.mv
            ? 22
            : 34
          : 0;
  if (stDelay <= 0) stamina = Math.min(100, stamina + rg * dt);
  if (tired && stamina >= 25) tired = false;
  if (cbT > 0) {
    cbT -= rdt;
    if (cbT <= 0) cbN = 0;
  }
}
spawnPeople();
// cada acción encadenada antes de que se vacíe la barra sube el multiplicador (máx. x8)
const CDW = {};
function comboCd(name, base, s2) {
  if (tm - (CDW[name] === undefined ? -999 : CDW[name]) < s2) return false;
  CDW[name] = tm;
  combo(name, base);
  return true;
}
function combo(name, base) {
  cbN++;
  cbT = 4.5;
  const m = Math.min(cbN, 8),
    b = base * m,
    P = pp();
  money += b;
  banner(
    name,
    "+$" + b + (m > 1 ? "  ·  COMBO x" + m : ""),
    m >= 6 ? "#ffd33d" : m >= 3 ? "#45fff0" : "#ff4fd8",
  );
  flt(
    name + " +$" + b + (m > 1 ? " x" + m : ""),
    P.x + R() * 2,
    (P.y || 0) + 3.8 + Math.random(),
    P.z,
    "#ff8cf5",
  );
  tone(450 + m * 90, 900 + m * 130, 0.11, "square", 0.035);
}
// marcas rojas sobre quien está a punto de disparar
const WARN = [];
{
  const t = new THREE.OctahedronGeometry(0.38),
    o = new THREE.MeshBasicMaterial({ color: 16722474, fog: !1 });
  for (let e = 0; e < 16; e++) {
    const e = new THREE.Mesh(t, o);
    ((e.visible = !1), scene.add(e), WARN.push(e));
  }
}
let wn = 0;
function warn(x, y, z) {
  const m = WARN[wn];
  if (!m) return;
  wn++;
  m.visible = true;
  m.position.set(x, y, z);
  m.rotation.y = tm * 9;
  m.scale.setScalar(1 + 0.3 * Math.sin(tm * 28));
}
// decide si un disparo enemigo acierta: saltar o esprintar reduce la probabilidad
function evade(prob) {
  if (inCar || inBoat || hp <= 0)
    return Math.random() < prob * (inBoat && inBoat.sp > 14 ? 0.6 : 1);
  const air = !PS.gr && !PS.swim && !PS.climb,
    fast = PS.spr && Math.hypot(PS.vx, PS.vz) > (PS.swim ? 7 : 9);
  if (air && PS.jumped && tm - PS.jt < 0.38) {
    if (PS.dg <= 0) {
      PS.dg = 1.4;
      slowT = 0.6;
      stamina = Math.min(100, stamina + 10);
      combo("¡Esquive perfecto!", 30);
      noise(0.35, 700, 0.08, "bandpass", 2);
    }
    return false;
  }
  const r = Math.random();
  if (r >= prob) return false;
  if ((air && r >= prob * 0.45) || (fast && r >= prob * 0.65)) {
    if (PS.dg <= 0) {
      PS.dg = 1;
      money += 5;
      const P = player.position;
      flt("¡Bala esquivada! +$5", P.x, P.y + 3.6, P.z, "#9ff6ff");
      tone(1800, 700, 0.08, "sine", 0.04);
    }
    return false;
  }
  return true;
}
// ---------- Movimiento a pie ----------
function axis() {
  let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0),
    r = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
  if (!f && !r && Math.hypot(TJ.x, TJ.y) > 0.22) {
    f = -TJ.y;
    r = TJ.x;
  }
  if (!f && !r && PAD.on) return padAxis();
  return [f, r];
}
function unswim() {
  rig.rotation.x = 0;
  rig.position.y = 2 * HS;
  const u = player.userData;
  u.aL.rotation.set(0, 0, 0);
  u.aR.rotation.set(-1.4, 0, 0);
  u.lL.rotation.x = u.lR.rotation.x = 0;
  gun.visible = true;
}
function resetPS(y) {
  PS.vx = PS.vz = PS.vy = PS.coy = PS.buf = PS.sq = PS.off = 0;
  PS.gr = true;
  PS.long = PS.spr = PS.jumped = PS.mv = PS.swim = false;
  PS.vault = PS.climb = PS.hang = PS.lad = PS.pad = null;
  PS.jetOn = PS.glide = false;
  gun.visible = true;
  unswim();
  btOn = false;
  camY = y || 0;
  player.rotation.x = player.rotation.z = 0;
  player.scale.set(1, 1, 1);
  const u = player.userData;
  u.aL.rotation.set(0, 0, 0);
  u.lL.rotation.x = u.lR.rotation.x = 0;
}
function dust(x, y, z, n, sp) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + Math.random();
    puff(
      x + Math.cos(a) * 0.4,
      y + 0.2,
      z + Math.sin(a) * 0.4,
      Math.cos(a) * sp,
      0.4 + Math.random(),
      Math.sin(a) * sp,
      0.35 + Math.random() * 0.25,
      "w",
      1.5,
    );
  }
}
function jump() {
  const p = player.position,
    kind = MOVES.takeoff(); // normal, doble, triple o lateral (world/moves.js)
  useSt(kind.cost);
  PS.gr = false;
  PS.coy = PS.buf = 0;
  PS.jt = tm;
  PS.long = kind.big;
  PS.jumped = true;
  PS.hitJ = false;
  PS.vault = null;
  sfxJump(kind.big);
  dust(p.x, p.y, p.z, 5, 2.5);
}
// ---------- Agarre de borde (ledge grab) ----------
const HAND = 2.85 * 0.8;
// altura de las manos sobre los pies con los brazos arriba
function ledgeFind(p, dx, dz) {
  for (const b of bxs(p.x + dx * 0.7, p.z + dz * 0.7)) {
    if (b.nograb || b.wet) continue;
    const rise = b.h - p.y,
      w = b.x1 - b.x0,
      d = b.z1 - b.z0;
    if (rise <= STEP + 0.01 || rise > 3.15 || w < 0.55 || d < 0.55) continue;
    const ox = p.x - clamp(p.x, b.x0, b.x1),
      oz = p.z - clamp(p.z, b.z0, b.z1),
      dist = Math.hypot(ox, oz);
    if (dist > 1 || dist < 0.01) continue;
    let nx = 0,
      nz = 0;
    if (Math.abs(ox) > Math.abs(oz)) nx = Math.sign(ox);
    else nz = Math.sign(oz);
    if (-(dx * nx + dz * nz) < 0.55) continue;
    const mw = Math.min(0.45, w / 2),
      md = Math.min(0.45, d / 2),
      ex = nx ? (nx > 0 ? b.x1 : b.x0) : clamp(p.x, b.x0 + mw, b.x1 - mw),
      ez = nz ? (nz > 0 ? b.z1 : b.z0) : clamp(p.z, b.z0 + md, b.z1 - md);
    const x = ex + nx * 0.62,
      z = ez + nz * 0.62,
      inw = Math.min(0.75, (nx ? w : d) / 2),
      ix = ex - nx * inw,
      iz = ez - nz * inw,
      fb = floorAt(x, z, p.y);
    if (b.h - fb < 2.2) continue;
    const y = Math.max(b.h - HAND, fb);
    if (overlaps(x, z, 0.55, Math.max(y, 0)) || overlaps(ix, iz, 0.45, b.h))
      continue;
    return { top: b.h, x, z, y, ix, iz, nx, nz };
  }
  return null;
}
// borde de muelle u orilla cuando el salto se queda corto sobre el agua
function ledgeWater(p, dx, dz) {
  if (p.y > -0.32 || p.y < WY + 0.02 || !waterWV(p.x, p.z)) return null;
  let nx = 0,
    nz = 0;
  if (Math.abs(dx) > Math.abs(dz)) nx = -Math.sign(dx);
  else nz = -Math.sign(dz);
  const ux = -nx,
    uz = -nz;
  for (let s = 0.3; s <= 1.25; s += 0.1) {
    const qx = p.x + ux * s,
      qz = p.z + uz * s,
      g = groundAt(qx, qz, 0.75),
      dk = deckAt(qx + ux * 0.3, qz + uz * 0.3) > 0.05;
    if (g > 0.05 || dk || !waterWV(qx, qz)) {
      let ix = 0,
        iz = 0,
        top = 0,
        ok = false;
      for (const in2 of [0.7, 1, 1.3]) {
        ix = qx + ux * in2;
        iz = qz + uz * in2;
        const q = deckAt(ix, iz);
        if (q > 0.05 && !overlaps(ix, iz, 0.5, q)) {
          top = q;
          ok = true;
          break;
        }
        if (solidLand(ix, iz) && !overlaps(ix, iz, 0.55, 0)) {
          top = groundAt(ix, iz, 0.35);
          ok = true;
          break;
        }
      }
      if (!ok || top - p.y <= STEP || top > 0.75) return null;
      const x = qx - ux * 0.55,
        z = qz - uz * 0.55;
      if (overlaps(x, z, 0.45, Math.max(0, top - 0.3))) return null;
      return { top, x, z, y: top - HAND + 0.25, ix, iz, nx, nz, water: true };
    }
  }
  return null;
}
function startHang(t) {
  const o = player.position,
    [e, n] = axis();
  ((PS.hang = Object.assign(t, {
    t: 0,
    grip: 3.6,
    hold: 0,
    rel: !(e || n),
    fx: o.x,
    fy: o.y,
    fz: o.z,
    warned: !1,
  })),
    (PS.gr = !1),
    (PS.vx = PS.vz = PS.vy = PS.buf = PS.coy = 0),
    (PS.long = PS.jumped = PS.spr = !1),
    (PS.vault = null),
    (btOn = !1),
    (face = Math.atan2(-t.nx, -t.nz)),
    noise(0.07, 700, 0.14, "lowpass"),
    tone(190, 120, 0.08, "triangle", 0.07),
    dust(t.x - 0.6 * t.nx, t.top, t.z - 0.6 * t.nz, 3, 1.2),
    tm - (CDW.hangTip || -99) > 45 &&
      ((CDW.hangTip = tm),
      msg(
        document.body.classList.contains("tc")
          ? "En el borde · SALTO o adelante: trepar · atrás: soltar"
          : "En el borde · Espacio o W: trepar · S: soltarte",
        2400,
      )));
}
function dropHang(slip) {
  const h = PS.hang;
  PS.hang = null;
  PS.gr = false;
  PS.vy = -1;
  PS.vx = h.nx * 2.4;
  PS.vz = h.nz * 2.4;
  PS.regrab = tm + 0.8;
  PS.jumped = false;
  const u = player.userData;
  u.aL.rotation.set(0, 0, 0);
  u.aR.rotation.set(-1.4, 0, 0);
  if (slip) {
    msg("¡Resbalaste!", 800);
    noise(0.1, 500, 0.08, "bandpass", 1);
  }
}
function hangUpdate(dt, rdt) {
  const h = PS.hang,
    p = player.position,
    [f, r] = axis(),
    u = player.userData;
  h.t += dt;
  const a = Math.min(1, h.t / 0.1),
    sw = Math.sin(h.t * 5.5) * Math.max(0, 1 - h.t * 0.8);
  p.set(
    h.fx + (h.x - h.fx) * a,
    h.fy + (h.y - h.fy) * a - Math.max(0, sw) * 0.07,
    h.fz + (h.z - h.fz) * a,
  );
  player.rotation.y = face;
  player.rotation.x = 0;
  player.scale.set(1, 1, 1);
  const shake2 = h.grip < 1.2 ? Math.sin(tm * 40) * 0.05 : 0;
  u.aL.rotation.set(-2.95 + shake2, 0, 0.06);
  u.aR.rotation.set(-2.95 - shake2, 0, -0.06);
  u.lL.rotation.x = -0.15 + sw * 0.35;
  u.lR.rotation.x = 0.2 - sw * 0.3;
  gun.visible = false;
  if (u.tL) {
    u.tL.rotation.x = u.tR.rotation.x = 0.12 + sw * 0.2;
    u.tL2.rotation.x = u.tR2.rotation.x = 0.08;
  }
  useSt(8 * dt);
  h.grip -= dt * (tired ? 2.6 : 1);
  let mx = Math.sin(camA) * f - Math.cos(camA) * r,
    mz = Math.cos(camA) * f + Math.sin(camA) * r;
  const l = Math.hypot(mx, mz) || 1,
    toward = (mx * -h.nx + mz * -h.nz) / l,
    fwd = (f || r) && toward > 0.45,
    back = (f || r) && toward < -0.6;
  if (!fwd) {
    h.rel = true;
    h.hold = 0;
  } else h.hold += dt;
  const press = PS.buf > 0;
  PS.buf -= rdt;
  if (h.t > 0.22 && (press || (fwd && (h.rel || h.hold > 0.6)))) {
    PS.buf = 0;
    if (!tired && stamina >= 10) {
      useSt(12);
      startMantle();
      return;
    }
    if (!h.warned) {
      h.warned = true;
      msg("Sin fuerzas para trepar", 900);
    }
  }
  if (back && h.t > 0.25) {
    dropHang(false);
    return;
  }
  if (h.grip <= 0 || (tired && h.t > 0.9)) dropHang(true);
}
function startMantle() {
  const h = PS.hang,
    p = player.position;
  PS.hang = null;
  PS.climb = {
    t: 0,
    d: 0.52,
    mantle: true,
    x0: p.x,
    y0: p.y,
    z0: p.z,
    x1: h.ix,
    y1: h.top,
    z1: h.iz,
  };
  gun.visible = false;
  sfxJump(false);
  if (h.water) {
    spray(p.x, p.z, 12, 3, 4);
    sfxSplash(0.4);
  }
}
// ---------- Nado ----------
function startSwim(t) {
  const o = player.position,
    e = PS.jumped,
    n = PS.long;
  ((PS.swim = !0),
    (PS.gr = !1),
    (PS.climb = null),
    (PS.vy = 0),
    (btOn = !1),
    (PS.long = PS.jumped = PS.spr = !1),
    (PS.vault = null),
    (PS.coy = PS.buf = 0),
    (PS.vx *= 0.45),
    (PS.vz *= 0.45),
    (o.y = WY));
  const a = Math.min(1, 0.3 + (t || 0) / 20);
  (spray(o.x, o.z, (6 + 18 * a) | 0, 2 + 4 * a, 2 + 5 * a),
    wake(o.x, o.z, face, 1.6, 1.6, 0.9, 2),
    sfxSplash(a),
    (camDip = Math.min(0.7, 0.035 * (t || 0))),
    (stars > 0 || heat > 40) && (PS.escT = tm),
    e &&
      t > 11 &&
      comboCd(n ? "¡Clavado largo!" : "¡Clavado!", n ? 25 : 15, 12),
    tm - (CDW.swimTip || -99) > 60 &&
      ((CDW.swimTip = tm),
      msg(
        document.body.classList.contains("tc")
          ? "Nadando"
          : "Nadando · Shift: rápido · Espacio: subir a tierra",
        2200,
      )));
}
function standUp(y) {
  const p = player.position;
  PS.swim = false;
  PS.gr = true;
  p.y = y;
  PS.vy = 0;
  PS.landT = tm;
  unswim();
}
// punto de salida: muelle, pontón o plataforma baja, o tierra firme (nunca bajo un puente ni a través de muros)
const solidLand = (t, o) =>
    !(
      waterWV(t, o) ||
      waterWV(t + 0.55, o) ||
      waterWV(t - 0.55, o) ||
      waterWV(t, o + 0.55) ||
      waterWV(t, o - 0.55)
    ),
  deckAt = (t, o) => {
    let e = 0;
    for (const n of bxs(t, o))
      !n.par &&
        n.h > e &&
        n.h <= 0.75 &&
        t > n.x0 + 0.2 &&
        t < n.x1 - 0.2 &&
        o > n.z0 + 0.2 &&
        o < n.z1 - 0.2 &&
        (e = n.h);
    return e;
  };
function climbTarget(x, z, a0, reach) {
  for (const off of [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.2, -2.2, 3.14]) {
    const a = a0 + off,
      sx = Math.sin(a),
      sz = Math.cos(a);
    for (let d = 0.9; d <= reach; d += 0.3) {
      const qx = x + sx * d,
        qz = z + sz * d;
      if (
        bxs(qx, qz).some(
          (b) =>
            b.h > 0.75 &&
            !(b.y0 > 2) &&
            qx > b.x0 &&
            qx < b.x1 &&
            qz > b.z0 &&
            qz < b.z1,
        )
      )
        break;
      const top = groundAt(qx, qz, 0.75);
      if (top > 0.05) {
        for (const in2 of [0.9, 0.6, 0.35]) {
          const ix = qx + sx * in2,
            iz = qz + sz * in2,
            g = deckAt(ix, iz);
          if (g > 0.05 && !overlaps(ix, iz, 0.55, g))
            return { x: ix, z: iz, y: g };
        }
        continue;
      }
      if (!waterWV(qx, qz)) {
        for (const in2 of [1.3, 0.9, 0.6]) {
          const ix = qx + sx * in2,
            iz = qz + sz * in2;
          if (
            solidLand(ix, iz) &&
            solidLand(ix + sx * 0.6, iz + sz * 0.6) &&
            !overlaps(ix, iz, 0.6, 0)
          )
            return { x: ix, z: iz, y: groundAt(ix, iz, 0.35) };
        }
      }
    }
  }
  // donde un edificio queda pegado al pretil no hay banqueta: se puede subir encima del muro
  for (const off of [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5]) {
    const a = a0 + off,
      sx = Math.sin(a),
      sz = Math.cos(a);
    for (let d = 0.7; d <= reach; d += 0.3) {
      const qx = x + sx * d,
        qz = z + sz * d,
        w = bxs(qx, qz).find(
          (b) => b.par && qx > b.x0 && qx < b.x1 && qz > b.z0 && qz < b.z1,
        );
      if (!w) continue;
      const ix = qx + sx * 0.35,
        iz = qz + sz * 0.35;
      if (!overlaps(ix, iz, 0.5, w.h)) return { x: ix, z: iz, y: w.h };
      break;
    }
  }
  return null;
}
function startClimb(tg) {
  const p = player.position;
  PS.climb = {
    t: 0,
    d: 0.5,
    x0: p.x,
    y0: p.y,
    z0: p.z,
    x1: tg.x,
    y1: tg.y,
    z1: tg.z,
  };
  PS.swim = false;
  PS.gr = false;
  PS.buf = PS.vx = PS.vz = PS.vy = 0;
  btOn = false;
  face = Math.atan2(tg.x - p.x, tg.z - p.z);
  spray(p.x, p.z, 12, 3, 4);
  wake(p.x, p.z, face, 1.4, 1.4, 0.7, 2);
  sfxSplash(0.5);
  sfxJump(false);
  unswim();
}
function climbUpdate(dt) {
  const p = player.position,
    q = PS.climb;
  q.t += dt;
  const u = Math.min(1, q.t / q.d);
  if (q.mantle) {
    const a = player.userData,
      s1 = Math.min(1, u / 0.62),
      s2 = clamp((u - 0.45) / 0.55, 0, 1),
      e1 = s1 * s1 * (3 - 2 * s1),
      e2 = s2 * s2 * (3 - 2 * s2);
    p.set(
      q.x0 + (q.x1 - q.x0) * e2,
      q.y0 + (q.y1 + 0.08 - q.y0) * e1 - 0.08 * e2,
      q.z0 + (q.z1 - q.z0) * e2,
    );
    player.rotation.y = face;
    player.rotation.x = Math.sin(u * Math.PI) * 0.45;
    a.aL.rotation.set(-2.95 + e1 * 2.9, 0, 0.06);
    a.aR.rotation.set(-2.95 + e1 * 2.4, 0, -0.06);
    a.lL.rotation.x = -1.35 * Math.sin(u * Math.PI);
    a.lR.rotation.x = 0.35 * Math.sin(u * Math.PI);
    if (u >= 1) {
      PS.climb = null;
      p.set(q.x1, q.y1, q.z1);
      PS.gr = true;
      PS.landT = tm;
      PS.vx = PS.vz = 0;
      player.rotation.x = 0;
      unswim();
      dust(p.x, p.y, p.z, 5, 2);
      sfxLand(7);
      comboCd("¡Agarre y arriba!", 15, 5);
    }
    return;
  }
  p.x = q.x0 + (q.x1 - q.x0) * u;
  p.z = q.z0 + (q.z1 - q.z0) * u;
  p.y = q.y0 + (q.y1 - q.y0) * u + Math.sin(Math.PI * u) * 1.6;
  const a = player.userData;
  a.aL.rotation.x = -2.9 + u * 2.4;
  a.lL.rotation.x = -1.1 * (1 - u);
  a.lR.rotation.x = 0.5 * (1 - u);
  player.rotation.y = face;
  player.rotation.x = 0.35 * (1 - u);
  if (u >= 1) {
    PS.climb = null;
    p.y = q.y1;
    PS.gr = true;
    PS.landT = tm;
    PS.vx = PS.vz = 0;
    player.rotation.x = 0;
    unswim();
    dust(p.x, p.y, p.z, 5, 2);
    sfxLand(8);
    comboCd("¡Salto a la orilla!", 15, 8);
  }
}
function swimJump() {
  const p = player.position,
    [f, r] = axis(),
    a =
      Math.hypot(f, r) > 0.2
        ? Math.atan2(
            Math.sin(camA) * f - Math.cos(camA) * r,
            Math.cos(camA) * f + Math.sin(camA) * r,
          )
        : face;
  const tg = climbTarget(p.x, p.z, a, 3.5);
  if (tg) {
    useSt(8);
    startClimb(tg);
    return;
  }
  if (tm - (PS.hopT || -9) < 0.7) return;
  if (tired || stamina < 8) {
    msg("Sin fuerzas para impulsarte", 900);
    return;
  }
  PS.hopT = tm;
  useSt(8);
  PS.vx += Math.sin(a) * 5;
  PS.vz += Math.cos(a) * 5;
  spray(p.x, p.z, 10, 2.5, 5);
  wake(p.x, p.z, a, 1.3, 1.3, 0.8, 2);
  sfxSplash(0.35);
}
function swimUpdate(dt, rdt) {
  const p = player.position,
    [f, r] = axis();
  let mx = Math.sin(camA) * f - Math.cos(camA) * r,
    mz = Math.cos(camA) * f + Math.sin(camA) * r;
  const l = Math.hypot(mx, mz);
  if (l > 0) {
    mx /= l;
    mz /= l;
  }
  PS.spr =
    !!(k.ShiftLeft || k.ShiftRight) &&
    l > 0 &&
    !tired &&
    (stamina > 0 || boost > 0);
  let top = tired ? 2.6 : PS.spr ? 9 : 4.8;
  if (boost > 0) top *= 1.22;
  const q = Math.min(1, (l > 0 ? 5 : 2.4) * dt);
  PS.vx += ((l > 0 ? mx * top : 0) - PS.vx) * q;
  PS.vz += ((l > 0 ? mz * top : 0) - PS.vz) * q;
  if (PS.spr) useSt(14 * dt);
  PS.buf -= rdt;
  if (PS.buf > 0) {
    PS.buf = 0;
    swimJump();
    if (PS.climb) return;
  }
  const hs = Math.hypot(PS.vx, PS.vz);
  PS.mv = hs > 1;
  // corriente mar adentro: avisa, empuja de vuelta y, muy lejos, hace daño
  const off = offshore(p.x, p.z);
  seaDist = off;
  let cx = 0,
    cz = 0;
  if (off > 46) {
    let gx = offshore(p.x + 4, p.z) - offshore(p.x - 4, p.z),
      gz = offshore(p.x, p.z + 4) - offshore(p.x, p.z - 4);
    const gl = Math.hypot(gx, gz) || 1,
      pu = Math.min(12, (off - 46) * 0.25);
    cx = (-gx / gl) * pu;
    cz = (-gz / gl) * pu;
  }
  if (off > 52) {
    PS.off += rdt;
    if (PS.off >= 1) {
      PS.off = 0;
      hurt(6);
      if (hp <= 0) return;
    }
  } else PS.off = 0;
  const tvx = PS.vx + cx,
    tvz = PS.vz + cz,
    n = Math.max(1, Math.ceil((Math.hypot(tvx, tvz) * dt) / 0.25));
  for (let i = 0; i < n; i++) {
    const ax = (tvx * dt) / n,
      az = (tvz * dt) / n;
    if (ax) {
      if (waterWV(p.x + ax + Math.sign(ax) * 0.45, p.z)) p.x += ax;
      else PS.vx = 0;
    }
    if (az) {
      if (waterWV(p.x, p.z + az + Math.sign(az) * 0.45)) p.z += az;
      else PS.vz = 0;
    }
    const nn = pushN(p, 0.6, WY, true);
    if (nn) {
      const vn = PS.vx * nn.x + PS.vz * nn.z;
      if (vn < 0) {
        PS.vx -= vn * nn.x;
        PS.vz -= vn * nn.z;
      }
    }
  }
  p.y = WY;
  // al hacer pie en la rampa de la playa se pone de pie
  const sl = slopeAt(p.x, p.z);
  if (sl !== null && sl > -0.8) {
    standUp(sl);
    spray(p.x, p.z, 5, 2, 2);
    return;
  }
  animSwim(l, mx, mz, dt, hs);
}
function animSwim(l, mx, mz, dt, hs) {
  const p = player.position,
    u = player.userData,
    q = Math.min(1, 9 * dt),
    mv = hs > 1.2,
    aim = aimT > 0,
    fast = PS.spr;
  if (l > 0)
    face += wrap(Math.atan2(mx, mz) - face) * Math.min(1, (aim ? 2.5 : 7) * dt);
  player.rotation.y = face;
  player.rotation.x *= 1 - q;
  player.scale.set(1, 1, 1);
  const tx = aim ? 0.12 : mv ? (fast ? 1.35 : 1.2) : 0.18,
    ty = (aim ? 0.1 : mv ? 0.19 : 0.05) + Math.sin(tm * (mv ? 7 : 3)) * 0.07;
  rig.rotation.x += (tx - rig.rotation.x) * q;
  rig.position.y += (ty - rig.position.y) * q;
  const prev = PS.ph;
  PS.ph += dt * (mv ? (fast ? 9.5 : 5.6) : 3.2);
  const a = PS.ph;
  if (mv && !aim) {
    u.aL.rotation.set(-(a % 6.283), 0, -0.15);
    u.aR.rotation.set(-((a + 3.1416) % 6.283), 0, 0.15);
    u.lL.rotation.x = Math.sin(a * 2.6) * 0.42;
    u.lR.rotation.x = -u.lL.rotation.x;
  } else {
    u.aL.rotation.set(-0.35 + Math.sin(a) * 0.4, 0, -1.15 + Math.cos(a) * 0.25);
    if (!aim)
      u.aR.rotation.set(
        -0.35 - Math.sin(a) * 0.4,
        0,
        1.15 - Math.cos(a) * 0.25,
      );
    u.lL.rotation.x = Math.sin(a * 1.5) * 0.35;
    u.lR.rotation.x = -u.lL.rotation.x;
  }
  if (aim) u.aR.rotation.set(-1.5, 0, 0);
  gun.visible = aim;
  if (u.tL) {
    u.tL.rotation.x = u.tR.rotation.x = 0.3 + Math.sin(a) * 0.12;
    u.tL2.rotation.x = u.tR2.rotation.x = 0.2 + Math.sin(a + 1) * 0.15;
  }
  if (mv) {
    if (Math.floor(prev / Math.PI) !== Math.floor(a / Math.PI)) {
      const sd = Math.floor(a / Math.PI) % 2 ? 1 : -1,
        fx = Math.sin(face),
        fz = Math.cos(face);
      sfxStroke(fast);
      spray(
        p.x + fx * 1.1 - fz * 0.55 * sd,
        p.z + fz * 1.1 + fx * 0.55 * sd,
        fast ? 6 : 3,
        fast ? 2.5 : 1.4,
        fast ? 3 : 1.8,
      );
    }
    PS.wkT = (PS.wkT || 0) - dt;
    if (PS.wkT <= 0) {
      PS.wkT = fast ? 0.09 : 0.16;
      wake(
        p.x - Math.sin(face) * 1.2,
        p.z - Math.cos(face) * 1.2,
        face,
        0.8,
        0.9,
        fast ? 1.2 : 0.9,
        fast ? 2.6 : 1.8,
      );
      if (fast)
        spray(p.x - Math.sin(face) * 1.5, p.z - Math.cos(face) * 1.5, 2, 1, 2);
    }
  } else {
    PS.wkT = (PS.wkT || 0) - dt;
    if (PS.wkT <= 0) {
      PS.wkT = 0.8;
      wake(p.x, p.z, face, 1.1, 1.1, 1.1, 1.4);
    }
  }
}
function land(imp) {
  const p = player.position;
  btOn = false;
  PS.pad = null;
  if (p.y <= WY + 0.01) {
    startSwim(imp);
    return;
  }
  PS.gr = true;
  PS.landT = tm;
  MOVES.landed();
  if (imp > 4) {
    dust(p.x, p.y, p.z, Math.min(16, (imp * 0.6) | 0), 3.5);
    sfxLand(imp);
    PS.sq = Math.min(1, imp / 18);
    camDip = Math.min(0.9, imp * 0.034);
  }
  if (imp > 25) {
    hurt(Math.round((imp - 25) * 3));
    msg("¡Caída fuerte!", 900);
  }
  const v = PS.vault;
  if (
    v &&
    hp > 0 &&
    p.y < 0.1 &&
    (Math.abs(p.x - clamp(p.x, v.x0, v.x1)) > 0.45 ||
      Math.abs(p.z - clamp(p.z, v.z0, v.z1)) > 0.45)
  ) {
    v.vt = tm + 25;
    combo("Salto limpio", 10);
  }
  PS.vault = null;
  PS.long = PS.jumped = false;
}
// coches: rebote en el techo, salto por encima, esquive de atropellos
function playerCars(prevY, rdt) {
  const p = player.position;
  for (const o of cars) {
    o.nmCd -= rdt;
    const dx = p.x - o.g.position.x,
      dz = p.z - o.g.position.z;
    if (Math.abs(dx) > 5 || Math.abs(dz) > 5) {
      o.arm = 0;
      continue;
    }
    if (o.moto) {
      const d = Math.hypot(dx, dz);
      if (
        d < 1.15 &&
        d > 0.01 &&
        p.y < o.g.position.y + 1.5 &&
        p.y > o.g.position.y - 2
      ) {
        if (o.sp > 6 && footHit <= 0) {
          footHit = 0.8;
          hurt(o.sp * 0.8, o.g.position.x, o.g.position.z);
        }
        p.x = o.g.position.x + (dx / d) * 1.15;
        p.z = o.g.position.z + (dz / d) * 1.15;
        pushOut(p, 0.6, p.y);
      }
      continue;
    }
    const d = Math.hypot(dx, dz),
      top = o.g.position.y + 1.65,
      toward = o.vx * dx + o.vz * dz,
      under = p.y < top - 0.1 && p.y > o.g.position.y - 2.8;
    if (
      !o.dead &&
      o.sp > 9 &&
      o.nmCd <= 0 &&
      d >= 2.4 &&
      d < 4.2 &&
      toward > 0 &&
      (PS.spr || !PS.gr)
    )
      o.arm = 0.9;
    if (o.arm > 0) {
      o.arm -= rdt;
      if (d < 2.4 && under) o.arm = 0;
      else if (toward <= 0 && d >= 2.4) {
        o.arm = 0;
        o.nmCd = 5;
        stamina = Math.min(100, stamina + 10);
        combo("¡Esquive!", 20);
      }
    }
    if (
      d < 2.4 &&
      !PS.gr &&
      p.y >= top - 0.1 &&
      o.sp > 5 &&
      o.nmCd <= 0 &&
      !o.dead
    ) {
      o.nmCd = 5;
      combo("¡Sobre el capó!", 25);
    }
    if (d < 2.2 && !PS.gr && PS.vy < 0 && prevY >= top - 0.1 && p.y < top) {
      p.y = top;
      PS.vy = 8.5;
      o.sh = Math.max(o.sh, 1.2);
      noise(0.1, 300, 0.14);
      continue;
    }
    if (d < 2.4 && d > 0.01 && under) {
      if (o.sp > 6 && footHit <= 0) {
        footHit = 0.8;
        hurt(o.sp * 1.2, o.g.position.x, o.g.position.z);
      }
      p.x = o.g.position.x + (dx / d) * 2.4;
      p.z = o.g.position.z + (dz / d) * 2.4;
      pushOut(p, 0.6, p.y);
    }
  }
}
function footUpdate(dt, rdt) {
  if (PS.lad) {
    ladUpdate(dt, rdt);
    return;
  }
  if (PS.climb) {
    climbUpdate(dt);
    return;
  }
  if (PS.hang) {
    hangUpdate(dt, rdt);
    return;
  }
  if (PS.swim) {
    swimUpdate(dt, rdt);
    return;
  }
  const p = player.position,
    [f, r] = axis(),
    wade = p.y < -0.2;
  let mx = Math.sin(camA) * f - Math.cos(camA) * r,
    mz = Math.cos(camA) * f + Math.sin(camA) * r;
  const l = Math.hypot(mx, mz);
  if (l > 0) {
    mx /= l;
    mz /= l;
  }
  const tilt = Math.min(1, Math.hypot(f, r)); // joystick a medias = caminar
  PS.spr =
    !!(k.ShiftLeft || k.ShiftRight) &&
    l > 0 &&
    !tired &&
    (stamina > 0 || boost > 0);
  if (AIM.on) PS.spr = false;
  MOVES.steer(dt, tilt, l > 0, mx, mz, wade);
  let hs = Math.hypot(PS.vx, PS.vz);
  PS.mv = hs > 1;
  if (PS.spr && PS.gr && hs > 6.1) useSt(17 * dt);
  PS.coy = PS.gr ? 0.13 : PS.coy - dt;
  PS.buf -= rdt;
  if (PS.buf > 0 && (PS.gr || PS.coy > 0) && !tired) jump();
  else if (!PS.gr) MOVES.air();
  if (PS.pad) {
    const q = PS.pad;
    q.t += dt;
    if (p.y < q.ty + 0.15 && PS.vy > 0) {
      PS.vx = PS.vz = 0;
    } else if (q.t < q.T - 0.05) {
      const rem = Math.max(0.14, q.T - q.t);
      PS.vx = clamp((q.tx - p.x) / rem, -32, 32);
      PS.vz = clamp((q.tz - p.z) / rem, -32, 32);
    } else {
      const dg = Math.exp(-5 * dt);
      PS.vx *= dg;
      PS.vz *= dg;
    }
    if (q.t > q.T + 1.4 || (PS.gr && q.t > 0.2)) PS.pad = null;
  }
  jetPre(dt, l, mx, mz);
  // horizontal en subpasos para no atravesar muros finos
  const prevY = p.y,
    n = Math.max(1, Math.ceil((Math.hypot(PS.vx, PS.vz) * dt) / 0.25));
  for (let i = 0; i < n; i++) {
    const ox = p.x,
      oz = p.z;
    p.x += (PS.vx * dt) / n;
    p.z += (PS.vz * dt) / n;
    // por debajo del nivel de la calle no se puede atravesar el borde de la orilla
    if (
      p.y < -0.36 &&
      !water(p.x, p.z) &&
      !(spanAt(p.x, p.z) > 0 && waterWV(p.x, p.z)) &&
      groundAt(p.x, p.z, 0) - p.y > STEP + 0.1
    ) {
      p.x = ox;
      p.z = oz;
      PS.vx *= 0.3;
      PS.vz *= 0.3;
    }
    const nn = pushN(p, 0.6, p.y);
    if (nn) {
      const vn = PS.vx * nn.x + PS.vz * nn.z;
      if (vn < 0) {
        PS.vx -= vn * nn.x;
        PS.vz -= vn * nn.z;
        if (!PS.gr) MOVES.wall(nn);
      }
    }
  }
  if (!PS.gr) {
    PS.vy -= 28 * dt;
    jetPost();
    p.y += PS.vy * dt;
  }
  // techo de los interiores: un salto o el jetpack topan en vez de atravesarlo
  if (!PS.gr && p.y > prevY)
    for (const b of bxs(p.x, p.z)) {
      if (
        b.y0 === undefined ||
        b.y0 <= 2.5 ||
        p.x <= b.x0 ||
        p.x >= b.x1 ||
        p.z <= b.z0 ||
        p.z >= b.z1
      )
        continue;
      const top = b.y0 - 1.2;
      if (prevY <= top && p.y > top) {
        p.y = top;
        PS.vy = Math.min(0, PS.vy);
      }
    }
  const gnd = floorAt(p.x, p.z, Math.max(p.y, prevY));
  if (PS.gr && gnd <= WY + 0.01 && p.y < -0.4) {
    startSwim(0);
    return;
  }
  if (PS.gr) {
    if (gnd < p.y - STEP - 0.01) {
      PS.gr = false;
      PS.vy = 0;
    } else p.y = gnd;
  }
  if (!PS.gr && PS.vy < 0)
    for (const b of BOATS) {
      if (b.dead) continue;
      const bp = b.g.position,
        top = bp.y + 0.7;
      if (
        prevY >= top - 0.05 &&
        p.y < top &&
        Math.hypot(p.x - bp.x, p.z - bp.z) < b.T.w + 1
      ) {
        boardBoat(b, true);
        return;
      }
    }
  if (
    !PS.gr &&
    !PS.pad &&
    !PS.jetOn &&
    PS.vy < 1.2 &&
    p.y > gnd + 0.02 &&
    !tired &&
    stamina > 4 &&
    tm > (PS.regrab || 0)
  ) {
    const dx = l > 0 ? mx : Math.sin(face),
      dz = l > 0 ? mz : Math.cos(face),
      lg = ledgeFind(p, dx, dz) || (PS.vy < 0 ? ledgeWater(p, dx, dz) : null);
    if (lg && (l > 0 || hs > 2)) {
      startHang(lg);
      return;
    }
  }
  if (!PS.gr && PS.vy <= 0 && p.y <= gnd) {
    const imp = -PS.vy;
    p.y = gnd;
    PS.vy = 0;
    land(imp);
    if (hp <= 0) return;
  }
  if (!PS.gr && PS.jumped)
    for (const b of bxs(p.x, p.z))
      if (
        b.h > 0.5 &&
        b.h <= 1.9 &&
        p.y > b.h &&
        p.x > b.x0 &&
        p.x < b.x1 &&
        p.z > b.z0 &&
        p.z < b.z1 &&
        !(b.vt > tm)
      )
        PS.vault = b;
  if (p.y > -0.5) {
    playerCars(prevY, rdt);
    if (hp <= 0) return;
  }
  if (PS.gr && p.y < -0.15 && hs > 2) {
    PS.wkT = (PS.wkT || 0) - dt;
    if (PS.wkT <= 0) {
      PS.wkT = 0.14;
      spray(p.x, p.z, 3, 1.8, 2);
      if (p.y < -0.5) wake(p.x, p.z, face, 1, 1, 0.7, 1.6);
    }
  }
  animFoot(l, mx, mz, dt);
}
function animFoot(l, mx, mz, dt) {
  const u = player.userData,
    hs = Math.hypot(PS.vx, PS.vz),
    q = Math.min(1, 14 * dt);
  if (PS.gr) {
    u.aL.rotation.z *= 1 - q;
    if (hs > 0.6) {
      const prev = PS.ph,
        run = hs > 8.5;
      PS.ph += hs * dt * (run ? 1.22 : 1.6);
      walk(player, PS.ph, run ? 1.05 : 0.62);
      if (Math.floor(prev / Math.PI) !== Math.floor(PS.ph / Math.PI)) {
        sfxStep(run);
        if (run || tired)
          puff(
            player.position.x - mx * 0.5,
            player.position.y + 0.2,
            player.position.z - mz * 0.5,
            -mx,
            0.8,
            -mz,
            0.35,
            "w",
            1.2,
          );
      }
    } else walk(player, tm * 2.2, 0);
  } else {
    const to = (m, a, ax) =>
        (m.rotation[ax || "x"] += (a - m.rotation[ax || "x"]) * q),
      lg = PS.long,
      fall = clamp(-PS.vy / 14, 0, 1);
    to(u.lL, lg ? -1.2 : -1.05 + fall * 0.6);
    to(u.lR, lg ? 0.8 : -0.25 + fall * 0.45);
    to(u.aL, lg ? -2.7 : -2.3 + fall * 0.7);
    to(u.aL, lg ? -0.2 : -0.55, "z");
    u.aR.rotation.x = -1.4;
    if (u.tL) {
      const a = clamp(0.55 - PS.vy * 0.075, -0.2, 1.7);
      to(u.tL, a);
      to(u.tR, a);
      to(u.tL2, a * 0.55);
      to(u.tR2, a * 0.55);
      to(u.tL, 0.3, "z");
      to(u.tR, -0.3, "z");
    }
  }
  PS.kick = Math.max(0, (PS.kick || 0) - dt * 2.6);
  // brazo derecho: balanceo con las manos vacías, arma baja en guardia o apuntando (con la sacudida del retroceso)
  if (WP[cur].melee) {
    PS.punch = Math.max(0, (PS.punch || 0) - dt);
    u.aR.rotation.x =
      PS.punch > 0
        ? -1.75 * Math.sin(Math.PI * Math.min(1, 1 - PS.punch / 0.26))
        : -u.aL.rotation.x;
    u.aR.rotation.z = u.aL.rotation.z * -1;
  } else {
    u.aR.rotation.z = 0;
    if (AIM.on) u.aR.rotation.x = -1.57 - clamp(AIM.p, -0.8, 1) - PS.kick * 0.7;
    else if (aimT > 0) u.aR.rotation.x = -1.55 - PS.kick;
    else u.aR.rotation.x += (-0.5 - u.aR.rotation.x) * Math.min(1, 10 * dt);
  }
  if (AIM.on) face += wrap(camA + AIM.ry - face) * Math.min(1, 22 * dt);
  else if (l > 0)
    face +=
      wrap(Math.atan2(mx, mz) - face) * Math.min(1, (aimT > 0 ? 2.5 : 13) * dt);
  player.rotation.y = face;
  const lean = AIM.on
    ? 0
    : !PS.gr
      ? PS.long
        ? 0.4
        : 0.06
      : hs > 10
        ? 0.17
        : 0;
  player.rotation.x += (lean - player.rotation.x) * Math.min(1, 10 * dt);
  PS.sq = Math.max(0, PS.sq - dt * 5);
  player.scale.set(1 + 0.12 * PS.sq, 1 - 0.2 * PS.sq, 1 + 0.12 * PS.sq);
}
// ---------- v5: exploración vertical (puertas, escaleras, ductos, cornisas, jump pads) ----------
const VB = [],
  LAD = [],
  DOORS = [],
  PADS = [],
  ROUTES = [],
  rectBusy = (t, o, e, n, a, s) =>
    boxes.some(
      (r) =>
        o > r.x0 &&
        t < r.x1 &&
        n > r.z0 &&
        e < r.z1 &&
        r.h > a &&
        (void 0 === r.y0 || r.y0 < s),
    ),
  FACES = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
function facePt(B, n, off, out) {
  return {
    x: B.x + n[0] * (B.hw + out) - n[1] * off,
    z: B.z + n[1] * (B.hw + out) + n[0] * off,
  };
}
function openAt(x, z) {
  return (
    Math.abs(x) < 350 &&
    Math.abs(z) < 350 &&
    !water(x, z) &&
    !overlaps(x, z, 0.55, 0)
  );
}
// punto libre en la azotea, entrando desde una cara
function roofSpot(B, n, off) {
  for (const [dp, o] of [
    [1.6, 0],
    [2.6, 0],
    [1.6, 1.5],
    [1.6, -1.5],
    [3.4, 0],
    [2.6, 3],
    [2.6, -3],
    [1, 0],
  ]) {
    const q = facePt(B, n, clamp(off + o, -B.hw + 0.8, B.hw - 0.8), -dp);
    if (
      !overlaps(q.x, q.z, 0.6, B.top) &&
      groundAt(q.x, q.z, B.top) >= B.top - 0.1
    )
      return q;
  }
  return null;
}
for (const t of WH) {
  const o = BLDL.find(
      (o) =>
        !o.ground && Math.abs(o.x - t.x) < 0.1 && Math.abs(o.z - t.z) < 0.1,
    ),
    e = o ? t.H + 0.5 + o.h : t.H + 0.5,
    n = o ? 9.5 : 9.9;
  ((addBox(t.x - n, t.x + n, t.z - n, t.z + n, e).y0 = t.H),
    VB.push({
      x: t.x,
      z: t.z,
      hw: n,
      top: e,
      wh: t,
      tw: o,
      door: !0,
      lad: null,
      idx: VB.length,
    }));
}
for (const t of BLDL)
  t.ground &&
    VB.push({
      x: t.x,
      z: t.z,
      hw: t.w / 2,
      top: t.h,
      q: t,
      door: null,
      lad: null,
      idx: VB.length,
    });
// azoteas de premio: helipuerto y rascacielos con mochila cohete
const bySize = VB.filter((t) => t.q && t.hw >= 7),
  HB =
    bySize
      .filter((t) => t.top >= 38 && t.top <= 64 && t.hw >= 7.4)
      .sort(
        (t, o) =>
          Math.hypot(t.x - 30, t.z - 60) - Math.hypot(o.x - 30, o.z - 60),
      )[0] || bySize.slice().sort((t, o) => o.top - t.top)[0],
  JB = [];
for (const t of bySize.filter((t) => t !== HB).sort((t, o) => o.top - t.top))
  if (
    (JB.every((o) => Math.hypot(o.x - t.x, o.z - t.z) > 150) && JB.push(t),
    2 == JB.length)
  )
    break;
for (const t of [HB, ...JB]) t.q.clear = !0;
for (const t of VB) {
  const o = Math.sign(t.x - 60 * Math.round(t.x / 60)) || 1,
    e = Math.sign(t.z - 60 * Math.round(t.z / 60)) || 1,
    n = (t) => (t[0] ? (t[0] > 0 ? 2 : 3) : t[1] > 0 ? 0 : 1);
  if (!t.wh)
    t: for (const a of [
      [o, 0],
      [0, e],
      [-o, 0],
      [0, -e],
    ])
      for (const o of [
        0,
        0.45 * -t.hw,
        0.45 * t.hw,
        0.68 * -t.hw,
        0.68 * t.hw,
      ]) {
        if (Math.abs(o) > t.hw - 1.7) continue;
        const e = facePt(t, a, o, 0.85),
          s = facePt(t, a, o, 1.6);
        if (openAt(e.x, e.z) && !water(s.x, s.z)) {
          ((t.door = {
            B: t,
            n: a,
            off: o,
            x: e.x,
            z: e.z,
            wx: t.x + a[0] * t.hw - a[1] * o,
            wz: t.z + a[1] * t.hw + a[0] * o,
          }),
            DOORS.push(t.door),
            t.q && (t.q.skipF || (t.q.skipF = [])).push(n(a)));
          break t;
        }
      }
  t: for (const a of [
    [0, e],
    [o, 0],
    [0, -e],
    [-o, 0],
  ])
    for (const o of [
      0.58 * t.hw,
      0.58 * -t.hw,
      0.3 * t.hw,
      0.3 * -t.hw,
      0.8 * t.hw,
      0.8 * -t.hw,
      0,
    ]) {
      if (
        t.door &&
        !0 !== t.door &&
        t.door.n &&
        t.door.n[0] == a[0] &&
        t.door.n[1] == a[1] &&
        Math.abs(t.door.off - o) < 3.4
      )
        continue;
      if (
        t.wh &&
        t.wh.doors.some((e) => {
          const n = facePt(t, a, o, 0.7);
          return Math.hypot(e.x - n.x, e.z - n.z) < 4.2;
        })
      )
        continue;
      const e = facePt(t, a, o, 0.66);
      if (!openAt(e.x, e.z)) continue;
      if (rectBusy(e.x - 0.5, e.x + 0.5, e.z - 0.5, e.z + 0.5, 0.35, t.top + 1))
        continue;
      const s = roofSpot(t, a, o);
      if (s) {
        ((t.lad = {
          B: t,
          n: a,
          off: o,
          x: e.x,
          z: e.z,
          top: t.top,
          ix: s.x,
          iz: s.z,
          duct: t.idx % 3 == 1,
          wx: t.x + a[0] * t.hw - a[1] * o,
          wz: t.z + a[1] * t.hw + a[0] * o,
        }),
          LAD.push(t.lad),
          t.q && (t.q.skipF || (t.q.skipF = [])).push(n(a)));
        break t;
      }
    }
}
{
  const t = mat(2764613);
  for (const o of VB.filter(
    (t) => t.q && t.top >= 7.5 && t.top <= 27 && t.hw >= 4.6,
  ).sort(() => Math.random() - 0.5)) {
    if (ROUTES.length >= 34) break;
    if (!ROUTES.some((t) => Math.hypot(t.x - o.x, t.z - o.z) < 26))
      for (const e of FACES) {
        const n = o.lad && o.lad.n[0] == e[0] && o.lad.n[1] == e[1],
          a = o.door && o.door.n && o.door.n[0] == e[0] && o.door.n[1] == e[1];
        if (n || a) continue;
        const s = (t, n, a, s) => {
          const r = facePt(o, e, t - s, n),
            i = facePt(o, e, t + s, a);
          return [
            Math.min(r.x, i.x),
            Math.max(r.x, i.x),
            Math.min(r.z, i.z),
            Math.max(r.z, i.z),
          ];
        };
        let r = rectBusy(...s(0, 0.03, 2.5, 3.6), 0, o.top + 3);
        for (const t of [-3, -1.7, 0, 1.7, 3])
          for (const n of [0.9, 2.1, 2.9]) {
            const a = facePt(o, e, t, n);
            (water(a.x, a.z) || (n < 2.5 && isRoad(a.x, a.z))) && (r = !0);
          }
        if (r) continue;
        const i = { x: o.x, z: o.z, B: o, n: e, steps: [] };
        for (let n = 0, a = 2.7; a < o.top - 1.1; n++, a += 2.8) {
          const r = n % 2 ? 1.75 : -1.75,
            c = s(r, 0, 1.75, 1.28),
            l = (c[0] + c[1]) / 2,
            f = (c[2] + c[3]) / 2;
          sbox(c[1] - c[0], 0.24, c[3] - c[2], t, l, a - 0.12, f);
          const p = facePt(o, e, r, 1.76);
          if (
            (sbox(
              e[0] ? 0.09 : 2.56,
              0.13,
              e[0] ? 2.56 : 0.09,
              TRIM[(n + o.idx) % 3],
              p.x,
              a - 0.07,
              p.z,
            ),
            (addBox(c[0], c[1], c[2], c[3], a).y0 = a - 0.25),
            i.steps.push({ x: l, z: f, y: a }),
            o.top - a <= 3.1)
          )
            break;
        }
        ROUTES.push(i);
        break;
      }
  }
}
// rutas de cornisas de neón: plataformas alternadas piso por piso (se agarran con ledge grab)
// puertas: marcos, portales y rótulos instanciados
const DNAMES = [
    ["OFICINAS", "#45fff0"],
    ["TIENDA", "#7dff8a"],
    ["CLUB NEÓN", "#ff4fd8"],
    ["LOFT", "#ffd33d"],
  ],
  DTHEME = ["oficina", "tienda", "club", "depa"];
for (const t of DOORS) {
  const o = t.B,
    e = o.idx;
  t.th =
    "glass" == o.q.tex
      ? e % 4 == 0
        ? 2
        : 0
      : "ind" == o.q.tex
        ? e % 2
          ? 2
          : 0
        : o.top <= 8
          ? e % 3 == 0
            ? 3
            : 1
          : [3, 1, 3, 2][e % 4];
}
function chunkInst(geo, m, list, place, color) {
  const CH = new Map();
  for (const it of list) {
    const k2 =
      Math.floor((it.x + 360) / 180) + "," + Math.floor((it.z + 360) / 180);
    let a = CH.get(k2);
    if (!a) CH.set(k2, (a = []));
    a.push(it);
  }
  const M = new THREE.Object3D(),
    C = new THREE.Color();
  for (const [key, a] of CH) {
    const [i, j] = key.split(",").map(Number),
      g = geo.clone();
    g.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(i * 180 - 270, 50, j * 180 - 270),
      170,
    );
    const q = new THREE.InstancedMesh(g, m, a.length);
    q.frustumCulled = true;
    a.forEach((it, n) => {
      M.position.set(0, 0, 0);
      M.rotation.set(0, 0, 0);
      M.scale.set(1, 1, 1);
      place(M, it);
      M.updateMatrix();
      q.setMatrixAt(n, M.matrix);
      if (color) {
        C.set(color(it));
        q.setColorAt(n, C);
      }
    });
    scene.add(q);
  }
}
{
  const t = (t) => {
      const o = [],
        e = [];
      for (const [n, a, s, r, i, c] of t) {
        const t = new THREE.BoxGeometry(n, a, s).toNonIndexed();
        (t.translate(r, i, c),
          o.push(...t.attributes.position.array),
          e.push(...t.attributes.normal.array));
      }
      const n = new THREE.BufferGeometry();
      return (
        n.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)),
        n.setAttribute("normal", new THREE.Float32BufferAttribute(e, 3)),
        n
      );
    },
    o = (t, o, e, n, a, s) => {
      (t.position.set(e + o.n[0] * a, s, n + o.n[1] * a),
        (t.rotation.y = Math.atan2(o.n[0], o.n[1])));
    },
    e = DOORS.map((t) => ({ x: t.x, z: t.z, n: t.n, D: t }));
  chunkInst(
    new THREE.BoxGeometry(2.2, 3, 0.1),
    ns(new THREE.MeshBasicMaterial({ color: 1379626 })),
    e,
    (t, e) => o(t, e, e.D.wx, e.D.wz, 0.17, 1.5),
  );
  const n = (t) => DNAMES[t.D.th][1];
  (chunkInst(
    t([
      [0.16, 3.2, 0.14, -1.18, 1.6, 0],
      [0.16, 3.2, 0.14, 1.18, 1.6, 0],
      [2.52, 0.16, 0.14, 0, 3.16, 0],
      [0.07, 2.3, 0.04, 0, 1.35, 0.02],
      [1.5, 0.07, 0.04, 0, 2.45, 0.02],
      [2.1, 0.06, 0.95, 0, 0.07, 0.55],
    ]),
    ns(new THREE.MeshBasicMaterial({ color: 16777215 })),
    e,
    (t, e) => o(t, e, e.D.wx, e.D.wz, 0.2, 0),
    n,
  ),
    DNAMES.forEach(([t, n], a) =>
      chunkInst(
        sgG,
        mkSign(t, n),
        e.filter((t) => t.D.th == a),
        (t, e) => {
          (o(t, e, e.D.wx, e.D.wz, 0.34, 3.78), t.scale.set(0.46, 0.52, 1));
        },
      ),
    ));
  const a = [],
    s = [],
    r = [],
    i = [],
    c = [];
  for (const t of LAD) {
    const o = { x: t.x, z: t.z, n: t.n, L: t };
    c.push(o);
    for (const t of [-0.55, 0.55]) a.push(Object.assign({ s: t }, o));
    for (let e = 0.5; e < t.top + 0.2; e += 0.78)
      s.push(Object.assign({ y: e }, o));
    if (t.duct) {
      r.push(o);
      for (const t of [-0.8, 0.8]) i.push(Object.assign({ s: t }, o));
    }
  }
  const l = (t, o, e, n, a) => {
      (t.position.set(
        o.L.wx + o.n[0] * n - o.n[1] * e,
        a,
        o.L.wz + o.n[1] * n + o.n[0] * e,
      ),
        (t.rotation.y = Math.atan2(o.n[0], o.n[1])));
    },
    f = new THREE.BoxGeometry(1, 1, 1);
  (chunkInst(f, mat(13226726), a, (t, o) => {
    (l(t, o, o.s, 0.3, (o.L.top + 0.9) / 2),
      t.scale.set(0.11, o.L.top + 0.9, 0.11));
  }),
    chunkInst(f, glow(12174556, 14284543), s, (t, o) => {
      (l(t, o, 0, 0.28, o.y), t.scale.set(1.1, 0.08, 0.09));
    }),
    chunkInst(f, mat(7107718), r, (t, o) => {
      (l(t, o, 0, 0.12, o.L.top / 2), t.scale.set(1.5, o.L.top, 0.2));
    }),
    chunkInst(f, glow(3127466, 4587504), i, (t, o) => {
      (l(t, o, o.s, 0.24, o.L.top / 2), t.scale.set(0.09, o.L.top, 0.07));
    }),
    chunkInst(
      new THREE.RingGeometry(0.55, 0.75, 16).rotateX(-Math.PI / 2),
      ns(
        new THREE.MeshBasicMaterial({
          color: 4587504,
          transparent: !0,
          opacity: 0.75,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      ),
      c,
      (t, o) => t.position.set(o.L.x, floorAt(o.x, o.z, 0.35) + 0.09, o.z),
    ));
}
// ---- jump pads (paneles impulsadores) ----
const PADM = ns(new THREE.MeshBasicMaterial({ color: 4587504 })),
  PADM2 = ns(
    new THREE.MeshBasicMaterial({
      color: 16732120,
      transparent: !0,
      opacity: 0.55,
      depthWrite: !1,
    }),
  ),
  padChevG = (() => {
    const t = new THREE.Shape();
    return (
      [
        [-0.8, -0.35],
        [0, 0.35],
        [0.8, -0.35],
        [0.8, -0.75],
        [0, -0.05],
        [-0.8, -0.75],
      ].forEach(([o, e], n) => (n ? t.lineTo(o, e) : t.moveTo(o, e))),
      new THREE.ShapeGeometry(t).rotateX(-Math.PI / 2)
    );
  })();
function mkPad(x, y, z, tx, ty, tz, kind) {
  sbox(2.3, 0.16, 2.3, mat(0x1a1432), x, y + 0.08, z);
  for (const o of [-1.12, 1.12]) {
    sbox(2.34, 0.1, 0.12, PADM, x, y + 0.2, z + o);
    sbox(0.12, 0.1, 2.1, PADM, x + o, y + 0.2, z);
  }
  const g = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(padChevG, PADM2);
    m.position.z = i * 0.75 - 0.2;
    g.add(m);
  }
  g.position.set(x, y + 0.24, z);
  g.rotation.y = Math.atan2(tx - x, tz - z) + Math.PI;
  scene.add(g);
  PADS.push({ x, y, z, tx, ty, tz, g, kind });
}
function padArcClear(x, y, z, tx, ty, tz) {
  const apex = Math.max(y, ty) + 3.5;
  if (rectBusy(x - 0.6, x + 0.6, z - 0.6, z + 0.6, y + 0.5, apex + 3))
    return false;
  const d = Math.hypot(tx - x, tz - z);
  for (let t = 0.8; t < d - 0.5; t += 1) {
    const qx = x + ((tx - x) * t) / d,
      qz = z + ((tz - z) * t) / d;
    if (
      bxs(qx, qz).some(
        (b) =>
          b.h > ty + 0.2 &&
          (b.y0 === undefined || b.y0 < apex + 3) &&
          qx > b.x0 - 0.6 &&
          qx < b.x1 + 0.6 &&
          qz > b.z0 - 0.6 &&
          qz < b.z1 + 0.6,
      )
    )
      return false;
  }
  return true;
}
{
  let t = 0;
  for (const o of VB.filter((t) => t.q && t.top >= 5 && t.top <= 22).sort(
    () => Math.random() - 0.5,
  )) {
    if (t >= 22) break;
    if (!PADS.some((t) => Math.hypot(t.x - o.x, t.z - o.z) < 34))
      for (const e of FACES) {
        const n = facePt(o, e, 0, 2);
        if (!roofSpot(o, e, 0)) continue;
        if (
          isRoad(n.x, n.z) ||
          water(n.x, n.z) ||
          rectBusy(n.x - 1.3, n.x + 1.3, n.z - 1.3, n.z + 1.3, 0.05, o.top + 6)
        )
          continue;
        if (o.lad && Math.hypot(o.lad.x - n.x, o.lad.z - n.z) < 2.6) continue;
        if (
          o.door &&
          o.door.n &&
          Math.hypot(o.door.x - n.x, o.door.z - n.z) < 3
        )
          continue;
        const a = facePt(o, e, 0, -3);
        if (!overlaps(a.x, a.z, 0.7, o.top)) {
          (mkPad(n.x, 0, n.z, a.x, o.top, a.z, "street"), t++);
          break;
        }
      }
  }
  let o = 0;
  const e = new Set();
  for (const t of VB.filter((t) => t.q && t.top <= 40).sort(
    () => Math.random() - 0.5,
  )) {
    if (o >= 18) break;
    if (e.has(t) || t === HB || JB.includes(t)) continue;
    const n = VB.filter(
      (o) =>
        o !== t &&
        o.q &&
        o !== HB &&
        o.top - t.top >= 2.5 &&
        o.top - t.top <= 24 &&
        Math.hypot(o.x - t.x, o.z - t.z) < 34,
    ).sort(
      (o, e) =>
        Math.hypot(o.x - t.x, o.z - t.z) - Math.hypot(e.x - t.x, e.z - t.z),
    );
    for (const a of n) {
      const n = a.x - t.x,
        s = a.z - t.z,
        r = Math.abs(n) > Math.abs(s) ? [Math.sign(n), 0] : [0, Math.sign(s)],
        i = [-r[0], -r[1]],
        c = roofSpot(t, r, 0),
        l = roofSpot(a, i, 0);
      if (
        c &&
        l &&
        !rectBusy(
          c.x - 1.2,
          c.x + 1.2,
          c.z - 1.2,
          c.z + 1.2,
          t.top + 0.1,
          t.top + 6,
        ) &&
        !(t.lad && Math.hypot(t.lad.ix - c.x, t.lad.iz - c.z) < 2.4) &&
        padArcClear(c.x, t.top, c.z, l.x, a.top, l.z)
      ) {
        (mkPad(c.x, t.top, c.z, l.x, a.top, l.z, "roof"), e.add(t), o++);
        break;
      }
    }
  }
}
function padLaunch(pd) {
  const p = player.position,
    apex = Math.max(pd.y, pd.ty) + 3.5,
    vy = Math.sqrt(56 * (apex - p.y)),
    T = vy / 28 + Math.sqrt((apex - pd.ty) / 14);
  PS.pad = { tx: pd.tx, ty: pd.ty, tz: pd.tz, t: 0, T, pd };
  PS.vy = vy;
  PS.vx = PS.vz = 0;
  PS.gr = false;
  PS.coy = PS.buf = 0;
  PS.jumped = PS.long = false;
  PS.vault = null;
  PS.hitJ = false;
  PS.padCd = tm + 0.7;
  face = Math.atan2(pd.tx - p.x, pd.tz - p.z);
  tone(180, 980, 0.32, "square", 0.06);
  noise(0.28, 1800, 0.09, "bandpass", 0.7);
  dust(p.x, p.y + 0.2, p.z, 10, 4);
  fxAdd(p.x, p.y + 0.3, p.z, 0x45fff0, 3.5, 0.45, false, 2);
  comboCd("¡Jump pad!", 15, 3);
}
flushBatch();
// ---- escaleras ----
const ladTop = (t) =>
  LAD.find(
    (o) =>
      Math.abs((t.y || 0) - o.top) < 0.6 &&
      Math.hypot(t.x - o.ix, t.z - o.iz) < 2.2,
  );
function ladOn(t, o) {
  const e = player.position;
  (resetPS(o),
    (PS.lad = { L: t, y: o, ph: 0, cd: tm + 0.25 }),
    (PS.gr = !1),
    e.set(t.x, o, t.z),
    (face = Math.atan2(-t.n[0], -t.n[1])),
    (gun.visible = !1),
    noise(0.07, 900, 0.1, "bandpass", 1.2));
  let n = face,
    a = -1;
  for (const e of [0, 0.75, -0.75, 1.35, -1.35]) {
    const s = face + e,
      r =
        clearT(
          t.x,
          o + 2,
          t.z,
          t.x - 8 * Math.sin(s),
          o + 5,
          t.z - 8 * Math.cos(s),
        ) -
        0.06 * Math.abs(e);
    r > a && ((a = r), (n = s));
  }
  ((PS.lad.cam = n),
    tm - (CDW.ladTip || -99) > 40 &&
      ((CDW.ladTip = tm),
      msg(
        document.body.classList.contains("tc")
          ? "Joystick: subir/bajar · SALTO: soltarse"
          : "W/S: subir y bajar · Shift: rápido · Espacio: soltarse",
        2400,
      )));
}
function ladOff(jumpAway) {
  const Q = PS.lad;
  if (!Q) return;
  const L = Q.L;
  PS.lad = null;
  PS.ladCd = tm + 0.6;
  gun.visible = true;
  unswim();
  PS.gr = false;
  PS.vy = jumpAway ? 7 : 0;
  PS.vx = L.n[0] * (jumpAway ? 6 : 1.5);
  PS.vz = L.n[1] * (jumpAway ? 6 : 1.5);
  if (jumpAway) {
    face = Math.atan2(L.n[0], L.n[1]);
    sfxJump(false);
    PS.jumped = true;
  }
}
function ladUpdate(dt, rdt) {
  const Q = PS.lad,
    L = Q.L,
    p = player.position,
    [f] = axis(),
    u = player.userData,
    fast = !!(k.ShiftLeft || k.ShiftRight) && !tired;
  PS.buf -= rdt;
  if (PS.buf > 0 && tm > Q.cd) {
    PS.buf = 0;
    ladOff(true);
    return;
  }
  const v = f * (fast ? 12 : 7.5);
  if (fast && f) useSt(7 * dt);
  const prev = Q.y;
  Q.y += v * dt;
  if (Math.floor(prev / 0.9) !== Math.floor(Q.y / 0.9))
    noise(0.035, 1300 + Math.random() * 500, 0.045, "bandpass", 3);
  const floor = floorAt(L.x, L.z, 0.35);
  if (Q.y >= L.top - 0.35 && f > 0.2) {
    PS.lad = null;
    PS.ladCd = tm + 0.6;
    PS.climb = {
      t: 0,
      d: 0.45,
      mantle: true,
      x0: L.x,
      y0: L.top - 1.4,
      z0: L.z,
      x1: L.ix,
      y1: L.top,
      z1: L.iz,
    };
    face = Math.atan2(-L.n[0], -L.n[1]);
    return;
  }
  Q.y = Math.min(Q.y, L.top - 0.35);
  if (Q.y <= floor + 0.02 && f < -0.2) {
    PS.lad = null;
    PS.ladCd = tm + 0.6;
    p.set(L.x, floor, L.z);
    PS.gr = true;
    gun.visible = true;
    unswim();
    return;
  }
  Q.y = Math.max(Q.y, floor);
  p.set(L.x, Q.y, L.z);
  PS.vx = PS.vz = PS.vy = 0;
  PS.gr = false;
  const s = Math.sin(Q.y * 3.1);
  u.aL.rotation.set(-2.5 + s * 0.55, 0, 0.1);
  u.aR.rotation.set(-2.5 - s * 0.55, 0, -0.1);
  u.lL.rotation.x = -0.55 - s * 0.55;
  u.lR.rotation.x = -0.55 + s * 0.55;
  gun.visible = false;
  player.rotation.y = face;
  player.rotation.x = 0;
  player.scale.set(1, 1, 1);
  if (u.tL) {
    u.tL.rotation.x = u.tR.rotation.x = 0.1;
    u.tL2.rotation.x = u.tR2.rotation.x = 0.06;
  }
}
// fracción despejada del segmento personaje→cámara
function clearT(ax, ay, az, bx, by, bz) {
  const d = Math.hypot(bx - ax, by - ay, bz - az),
    n = Math.ceil(d / 0.45);
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t,
      z = az + (bz - az) * t;
    for (const b of bxs(x, z))
      if (
        y < b.h + 0.1 &&
        (b.y0 === undefined || y > b.y0) &&
        x > b.x0 - 0.25 &&
        x < b.x1 + 0.25 &&
        z > b.z0 - 0.25 &&
        z < b.z1 + 0.25
      )
        return (i - 1) / n;
  }
  return 1;
}
function camClip(P) {
  const y = (P.y || 0) + 2.4,
    t = clearT(P.x, y, P.z, cam.position.x, cam.position.y, cam.position.z);
  PS.cc = Math.min(t, (PS.cc === undefined ? 1 : PS.cc) + 0.06);
  if (PS.cc < 0.999) {
    const q = Math.max(PS.cc, 0.16);
    cam.position.set(
      P.x + (cam.position.x - P.x) * q,
      y + (cam.position.y - y) * q + (1 - q) * 5.2,
      P.z + (cam.position.z - P.z) * q,
    );
    cam.lookAt(P.x, (P.y || 0) + 1.8, P.z);
  }
}
// ---------- v5: interiores accesibles de los edificios (una sala por temática, lejos del mapa) ----------
const PKX = 900,
  ROOMS = {},
  PKW = 10,
  PKD = 8,
  eMat = (t) =>
    new THREE.MeshLambertMaterial({
      color: t,
      emissive: new THREE.Color(t).multiplyScalar(0.42),
    });
function mkRoom(th, i) {
  const cz = i * 70,
    G = new THREE.Group(),
    R2 = {
      x: PKX,
      z: cz,
      G,
      anim: [],
      walls: [],
      trims: [],
      spots: [],
      people: [],
    };
  scene.add(G);
  G.visible = false;
  const pal2 = {
    oficina: [0x66718a, 0x45fff0, 0x3a4152],
    tienda: [0x7d7564, 0x7dff8a, 0x4c4842],
    club: [0x2a1a4a, 0xff4fd8, 0x17102b],
    depa: [0x8a6e5c, 0xffd33d, 0x523a2c],
  }[th];
  const mesh = (g, m, x, y, z, ry) => {
    const q = new THREE.Mesh(g, m);
    q.position.set(PKX + x, y, cz + z);
    if (ry) q.rotation.y = ry;
    G.add(q);
    return q;
  };
  const bb = (w, h, d, c2, x, y, z, m) =>
    mesh(new THREE.BoxGeometry(w, h, d), m || eMat(c2), x, y, z);
  const solid = (w, h, d, c2, x, z, y) => {
    bb(w, h, d, c2, x, (y || 0) + h / 2, z);
    const b = addBox(
      PKX + x - w / 2,
      PKX + x + w / 2,
      cz + z - d / 2,
      cz + z + d / 2,
      h,
    );
    b.nograb = true;
    return b;
  };
  const basic = (c2) => ns(new THREE.MeshBasicMaterial({ color: c2 }));
  mesh(
    new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2),
    basic(0x06040d),
    0,
    -0.03,
    0,
  );
  const fm = ns(new THREE.MeshBasicMaterial({ color: pal2[2] }));
  mesh(
    new THREE.PlaneGeometry(2 * PKW, 2 * PKD).rotateX(-Math.PI / 2),
    fm,
    0,
    0.02,
    0,
  );
  for (let a = -PKW + 2.5; a < PKW; a += 2.5)
    mesh(
      new THREE.PlaneGeometry(0.05, 2 * PKD).rotateX(-Math.PI / 2),
      basic(new THREE.Color(pal2[2]).multiplyScalar(1.45)),
      a,
      0.035,
      0,
    );
  const wm = ns(new THREE.MeshBasicMaterial({ color: pal2[0] })),
    wm2 = ns(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(pal2[0]).multiplyScalar(0.82),
      }),
    ),
    tr = basic(pal2[1]);
  R2.walls = [wm, wm2];
  R2.trim = tr;
  R2.base = pal2[0];
  // muros de una sola cara: el que queda entre la cámara y el personaje no se dibuja
  for (const [w, x, z, ry, m] of [
    [2 * PKW, 0, PKD, Math.PI, wm],
    [2 * PKW, 0, -PKD, 0, wm],
    [2 * PKD, PKW, 0, -Math.PI / 2, wm2],
    [2 * PKD, -PKW, 0, Math.PI / 2, wm2],
  ]) {
    mesh(new THREE.PlaneGeometry(w, 6), m, x, 3, z, ry);
    for (const y of [0.25, 5.5]) {
      const q = mesh(new THREE.PlaneGeometry(w, 0.16), tr, x, y, z, ry);
      q.translateZ(0.04);
    }
  }
  for (const [x0, x1, z0, z1] of [
    [-PKW - 2, -PKW, -PKD - 2, PKD + 2],
    [PKW, PKW + 2, -PKD - 2, PKD + 2],
    [-PKW, PKW, PKD, PKD + 2],
    [-PKW, PKW, -PKD - 2, -PKD],
  ]) {
    const b = addBox(PKX + x0, PKX + x1, cz + z0, cz + z1, 14);
    b.nograb = true;
  }
  // portales: salida a la calle (oeste) y ascensor a la azotea (este)
  R2.exits = [];
  for (const [x, col, t, act] of [
    [-PKW, "#45fff0", "SALIR", "out"],
    [PKW, "#ffd33d", "AZOTEA ▲", "roof"],
  ]) {
    const s = Math.sign(x),
      c3 = parseInt(col.slice(1), 16);
    const door = mesh(
      new THREE.PlaneGeometry(2.6, 3.4),
      basic(0x0d0820),
      x - s * 0.03,
      1.7,
      1.5,
      (-s * Math.PI) / 2,
    );
    for (const o of [-1.38, 1.38])
      bb(0.14, 3.6, 0.14, 0, x - s * 0.1, 1.8, 1.5 + o, basic(c3));
    bb(0.14, 0.14, 2.9, 0, x - s * 0.1, 3.6, 1.5, basic(c3));
    const sg = mesh(
      sgG,
      mkSign(t, col),
      x - s * 0.12,
      4.4,
      1.5,
      (-s * Math.PI) / 2,
    );
    sg.scale.set(0.55, 0.7, 1);
    const ring = mesh(
      new THREE.RingGeometry(0.8, 1.05, 20).rotateX(-Math.PI / 2),
      basic(c3),
      x - s * 1.2,
      0.07,
      1.5,
    );
    R2.anim.push((t2) => ring.scale.setScalar(1 + 0.08 * Math.sin(t2 * 5)));
    R2.exits.push({ x: PKX + x - s * 1.2, z: cz + 1.5, act });
  }
  const person = (x, z, ry, c1, c2, dance) => {
    const h = human(c1, c2);
    scene.remove(h);
    G.add(h);
    h.position.set(PKX + x, 0, cz + z);
    h.rotation.y = ry;
    R2.people.push({ h, dance, ph: Math.random() * 6 });
  };
  const glowB = (w, h, d, col, x, y, z) => bb(w, h, d, 0, x, y, z, basic(col));
  if (th == "tienda") {
    for (const x of [-5, 0, 5]) {
      solid(3.2, 1.5, 1, 0xc9ced8, x, 3.6);
      for (let q = 0; q < 6; q++)
        bb(
          0.4,
          0.45,
          0.7,
          [0xff5a5a, 0xffd33d, 0x45c8ff, 0x7dff8a, 0xff8fd8][(q + x + 10) % 5],
          x - 1.25 + q * 0.5,
          1.72,
          3.6,
        );
    }
    solid(5, 1.25, 1.1, 0x8d5a2b, 4.2, -4.6);
    bb(5.1, 0.12, 1.2, 0xf5f5f5, 4.2, 1.3, -4.6);
    person(4.2, -5.9, 0, 0x2e7d5b, 0x1c2b22);
    for (let q = 0; q < 5; q++)
      glowB(
        2.6,
        3,
        0.12,
        [0x8fdcff, 0xff9a9a, 0xbfffd0][q % 3],
        -6 + q * 3,
        1.8,
        PKD - 0.1,
      );
    R2.spots = [
      [-7.5, 6],
      [7.5, 5.8],
      [0, 1.4],
      [-6, -5.5],
      [7.5, -1.5],
    ];
  } else if (th == "oficina") {
    for (const x of [-5, 0, 5])
      for (const z of [-3.8, 4]) {
        solid(2.6, 1.15, 1.3, 0x7b6a55, x, z);
        glowB(
          1.2,
          0.7,
          0.08,
          [0x45fff0, 0x7dff8a, 0x9f8cff][((x + z + 20) | 0) % 3],
          x,
          1.65,
          z + 0.2,
        );
        bb(0.9, 1.1, 0.9, 0x2b3142, x, 0.55, z + 1.35 * Math.sign(-z));
      }
    for (let q = -3; q <= 3; q++) {
      glowB(2.3, 3.2, 0.06, 0x24407a, q * 2.7, 3, PKD - 0.07);
      for (let r = 0; r < 9; r++)
        glowB(
          0.2,
          0.2,
          0.05,
          [0xffe9a8, 0x9ff6ff][r % 2],
          q * 2.7 - 0.8 + (r % 3) * 0.8,
          2 + ((r / 3) | 0) * 0.8,
          PKD - 0.12,
        );
    }
    for (const x of [-8.8, 8.8]) {
      solid(0.9, 0.9, 0.9, 0x8a5a3a, x, -6.6);
      bb(1.1, 1.3, 1.1, 0x2e9a4a, x, 1.5, -6.6);
    }
    person(-5, 5.4, 3.14, 0x37474f, 0x263238);
    R2.spots = [
      [-2.5, 0],
      [2.5, 6.2],
      [8.2, 5.8],
      [-8.2, 5.8],
      [2.5, -6],
    ];
  } else if (th == "club") {
    const tiles = [0xff4fd8, 0x45fff0, 0xffd33d, 0x9f8cff].map(basic);
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 4; b++)
        mesh(
          new THREE.PlaneGeometry(1.55, 1.55).rotateX(-Math.PI / 2),
          tiles[(a + b * 3) % 4],
          -4 + a * 1.62,
          0.05,
          -1.8 + b * 1.62,
        );
    const cols = [0xff4fd8, 0x45fff0, 0xffd33d, 0x9f8cff],
      C = new THREE.Color();
    R2.anim.push((t2) => {
      const s = Math.floor(t2 * 2.4);
      tiles.forEach((m, q) => {
        m.color
          .copy(C.set(cols[(q + s) % 4]))
          .multiplyScalar((q + s) & 1 ? 0.95 : 0.45);
      });
    });
    solid(5.4, 1.3, 1.2, 0x52206a, 0, 6.2);
    glowB(5.5, 0.12, 1.25, 0x45fff0, 0, 1.34, 6.2);
    person(0, 7.2, 3.14, 0x111111, 0x222222);
    for (const x of [-2.1, 2.1]) solid(0.9, 2.2, 0.9, 0x17102b, x, 6.9);
    solid(1.2, 1.3, 6, 0x3a1a52, -6.8, -3.4);
    for (let q = 0; q < 7; q++)
      glowB(0.25, 0.55, 0.25, cols[q % 4], -8.9, 2.2, -6 + q * 0.85);
    for (const [x, z, c1] of [
      [-2.8, -0.2, 0xff4fd8],
      [1.2, 0.8, 0x45fff0],
      [3.4, -1.2, 0xffd33d],
      [-0.4, 2.6, 0x7dff8a],
    ])
      person(x, z, Math.random() * 6, c1, 0x1c1030, true);
    const rg = [-5, 0, 5].map((x, q) => {
      const m = mesh(
        new THREE.TorusGeometry(1.2, 0.07, 6, 24),
        basic(cols[q]),
        x,
        4.6,
        PKD - 0.3,
      );
      return m;
    });
    R2.anim.push((t2) =>
      rg.forEach((m, q) => {
        m.scale.setScalar(1 + 0.16 * Math.sin(t2 * 7 + q * 2));
      }),
    );
    R2.spots = [
      [-8, 5.5],
      [7.5, 5.5],
      [7.5, -5.5],
      [-4.6, -6],
      [0, 0],
    ];
  } else {
    solid(4.6, 1, 1.5, 0x8a3a5a, -2, 4.6);
    bb(4.6, 1.1, 0.35, 0xb85a6e, -2, 1.4, 5.4);
    glowB(4.2, 2.2, 0.1, 0x1a6f8a, -2, 2.6, PKD - 0.1);
    solid(2.2, 0.6, 1.2, 0x5a3a28, -2, 1.9);
    mesh(
      new THREE.PlaneGeometry(7, 4.4).rotateX(-Math.PI / 2),
      basic(0x7a2a46),
      -2,
      0.05,
      2.4,
    );
    solid(3.4, 0.9, 5, 0x34507a, 7.6, -4.2);
    bb(3, 0.35, 1.2, 0xf2efe6, 7.6, 1.05, -5.9);
    solid(6, 1.25, 1, 0xb0a48c, -6.4, -5.9);
    bb(1.6, 2.6, 0.9, 0xd9dee8, -8.8, 1.3, -3.8);
    for (const x of [8.8, -8.8]) {
      solid(0.9, 0.8, 0.9, 0x8a5a3a, x, 6.4);
      bb(1.1, 1.2, 1.1, 0x2e9a4a, x, 1.35, 6.4);
    }
    glowB(0.2, 2.6, 0.2, 0xffd9a0, 3.2, 1.3, 6.6);
    R2.spots = [
      [3.5, 2],
      [-6.5, 0],
      [2, -5.5],
      [7.5, 3.8],
      [-6, 5.8],
    ];
  }
  return R2;
}
DTHEME.forEach((t, o) => (ROOMS[t] = mkRoom(t, o)));
const PKN = {
  oficina: [
    "Oficinas Nimbus",
    "Torre Datos",
    "Agencia Pixel",
    "Estudio Vector",
  ],
  tienda: ["Mini Súper Luna", "Retro Shop", "Tienda Kappa", "Super Neón"],
  club: ["Club Pulso", "Club Láser", "Bar Órbita", "Sala Synth"],
  depa: ["Loft 8-Bit", "Depa Aurora", "Suite Cometa", "Loft Magenta"],
};
let pkSeen = {};
// botín ya recogido por edificio (se reinicia con la partida)
function fadeFx() {
  const el = $("fade");
  el.style.transition = "none";
  el.style.opacity = 1;
  el.offsetWidth;
  el.style.transition = "opacity .5s";
  el.style.opacity = 0;
}
function enterPocket(t) {
  if (PS.pk || inCar || inBoat || PS.heli || hp <= 0) return;
  const o = DTHEME[t.th],
    e = ROOMS[o],
    n = t.B.idx,
    a = (t, o) => Math.floor(1e4 * Math.abs(Math.sin(91.7 * n + 47.3 * t))) % o,
    s = new THREE.Color(e.base).offsetHSL(
      0.035 * (a(1, 9) - 4),
      0,
      0.035 * (a(2, 5) - 2),
    );
  (e.walls[0].color.copy(s), e.walls[1].color.copy(s).multiplyScalar(0.82));
  const r = PKN[o][a(3, 4)];
  (resetPS(0),
    (PS.pk = { D: t, R: e, name: r, face: face, items: [], arm: !1 }),
    (e.G.visible = !0),
    player.position.set(e.x, 0, e.z - 4.8),
    (face = camA = 0),
    (player.rotation.y = 0),
    (camY = 0),
    (curInt = null));
  const i = pkSeen[n] || (pkSeen[n] = {}),
    c = ["cash", ["med", "ammo", "adr", "cash"][a(4, 4)]];
  ((0 == a(5, 6) || t.B.top > 40) && c.push("chest"),
    c.forEach((t, o) => {
      if (i[o]) return;
      const s = e.spots[(a(6, 5) + 2 * o) % e.spots.length];
      mkPk(
        t,
        e.x + s[0],
        e.z + s[1],
        "cash" == t
          ? 60 + 10 * a(7 + o, 20)
          : "chest" == t
            ? 220 + 10 * a(8, 20)
            : 0,
        1e9,
      );
      const r = PK[PK.length - 1];
      ((r.room = !0), PS.pk.items.push({ q: r, n: o, i: n }));
    }),
    fadeFx(),
    tone(300, 760, 0.18, "square", 0.04),
    zoneToast(r + (stars > 0 ? " · a cubierto" : "")));
}
function leaveRoom() {
  const Q = PS.pk;
  if (!Q) return;
  for (const it of Q.items) {
    const j = PK.indexOf(it.q);
    if (j >= 0) {
      scene.remove(it.q.g);
      PK.splice(j, 1);
    } else pkSeen[it.i][it.n] = true;
  }
  Q.R.G.visible = false;
  PS.pk = null;
}
function pocketExit(t) {
  const o = PS.pk;
  if (!o) return;
  const e = o.D,
    n = e.B;
  if ((leaveRoom(), (PS.cc = 1), "roof" == t)) {
    const t =
      roofSpot(n, e.n, e.off) || (n.lad ? { x: n.lad.ix, z: n.lad.iz } : null);
    if (t)
      return (
        resetPS(n.top),
        player.position.set(t.x, n.top, t.z),
        (face = camA = Math.atan2(-e.n[0], -e.n[1])),
        fadeFx(),
        sfx([400, 600, 900]),
        void msg("Azotea · " + Math.round(n.top) + " m", 1500)
      );
  }
  (resetPS(0),
    player.position.set(
      e.x + 0.7 * e.n[0],
      floorAt(e.x, e.z, 0.35),
      e.z + 0.7 * e.n[1],
    ),
    (face = camA = Math.atan2(e.n[0], e.n[1])),
    (PS.doorCd = tm + 1.2),
    fadeFx(),
    tone(700, 320, 0.15, "square", 0.04));
}
function roomUpdate(dt) {
  const Q = PS.pk;
  if (!Q) return;
  const R2 = Q.R,
    p = player.position;
  for (const f of R2.anim) f(tm);
  for (const q of R2.people) {
    if (q.dance) {
      q.h.position.y = Math.abs(Math.sin(tm * 5 + q.ph)) * 0.18;
      q.h.rotation.y += dt * 1.1 * Math.sin(tm + q.ph);
      walk(q.h, tm * 7 + q.ph, 0.5);
    } else walk(q.h, tm * 1.6 + q.ph, 0.04);
  }
  let on = null;
  for (const e of R2.exits) if (Math.hypot(p.x - e.x, p.z - e.z) < 1.15) on = e;
  if (!on) Q.arm = true;
  else if (Q.arm) pocketExit(on.act);
}
// ---------- v5: helicóptero ----------
const HELI = {
  g: new THREE.Group(),
  body: new THREE.Group(),
  x: HB.x,
  y: HB.top,
  z: HB.z,
  h: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  vf: 0,
  rpm: 0,
  ang: 0,
  home: { x: HB.x, y: HB.top, z: HB.z, h: Math.atan2(-HB.x, -HB.z) },
};
{
  const t = HELI.g,
    o = HELI.body;
  (t.add(o),
    (t.rotation.order = "YXZ"),
    box(2.3, 1.5, 3.6, 8073174, 0, 1.45, 0, o),
    box(1.9, 0.5, 3.2, 2823760, 0, 0.62, 0, o),
    box(1.9, 1.1, 1.2, 8073174, 0, 1.3, 2.2, o),
    box(2, 0.9, 1.5, 10481919, 0, 1.85, 1.85, o),
    box(1.5, 0.5, 1, 10481919, 0, 1.5, 2.65, o),
    box(0.55, 0.6, 4.2, 8073174, 0, 1.7, -3.6, o),
    box(0.16, 1.5, 0.9, 16732120, 0, 2.4, -5.4, o),
    box(2, 0.12, 0.6, 16732120, 0, 1.75, -4.9, o),
    box(0.5, 0.7, 0.5, 3158090, 0, 2.4, 0, o));
  for (const t of [-1.35, 1.35]) {
    box(0.18, 0.16, 4.4, 13226726, t, 0.08, 0.2, o);
    for (const e of [-1, 1.3])
      box(0.12, 0.7, 0.12, 13226726, 0.86 * t, 0.42, e, o);
  }
  const e = glow(3127466, 4587504),
    n = glow(14246559, 16732120);
  for (const t of [-1.17, 1.17]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 3.5), e);
    (a.position.set(t, 1.2, 0), o.add(a));
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 3.9), n);
    (s.position.set(0.25 * t, 1.7, -3.6), o.add(s));
  }
  const a = new THREE.Group();
  ((a.position.y = 2.82),
    o.add(a),
    box(11, 0.07, 0.34, 2105388, 0, 0, 0, a),
    box(0.34, 0.07, 11, 2105388, 0, 0, 0, a),
    box(0.5, 0.2, 0.5, 16765757, 0, 0.05, 0, a));
  for (const [t, o] of [
    [5.3, 0],
    [-5.3, 0],
    [0, 5.3],
    [0, -5.3],
  ])
    box(0.45, 0.09, 0.45, 16765757, t, 0, o, a);
  const s = new THREE.Mesh(
    new THREE.CircleGeometry(5.5, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 10479871,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      side: THREE.DoubleSide,
    }),
  );
  ((s.position.y = 2.84), o.add(s));
  const r = new THREE.Group();
  (r.position.set(0.36, 2, -5.5),
    o.add(r),
    box(0.06, 1.9, 0.18, 2105388, 0, 0, 0, r),
    box(0.06, 0.18, 1.9, 2105388, 0, 0, 0, r),
    (HELI.rot = a),
    (HELI.tail = r),
    (HELI.disc = s),
    (HELI.bl = box(0.28, 0.28, 0.28, 16722474, 0, 2.35, -5.9, o)),
    scene.add(t));
}
{
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const o = t.getContext("2d");
  ((o.fillStyle = "#232a3c"),
    o.beginPath(),
    o.arc(64, 64, 63, 0, 6.29),
    o.fill(),
    (o.strokeStyle = "#ffd33d"),
    (o.lineWidth = 6),
    o.beginPath(),
    o.arc(64, 64, 55, 0, 6.29),
    o.stroke(),
    (o.strokeStyle = "#45fff0"),
    (o.lineWidth = 2),
    o.beginPath(),
    o.arc(64, 64, 46, 0, 6.29),
    o.stroke(),
    (o.fillStyle = "#ffffff"),
    o.fillRect(42, 36, 11, 56),
    o.fillRect(75, 36, 11, 56),
    o.fillRect(42, 59, 44, 10));
  const e = new THREE.Mesh(
    new THREE.CircleGeometry(6.4, 32).rotateX(-Math.PI / 2),
    ns(
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(t),
        polygonOffset: !0,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
    ),
  );
  (e.position.set(HB.x, HB.top + 0.09, HB.z), scene.add(e));
  const n = glow(12099637, 16765757);
  for (let t = 0; t < 12; t++) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), n);
    (o.position.set(
      HB.x + 6.2 * Math.cos((t / 12) * 6.283),
      HB.top + 0.25,
      HB.z + 6.2 * Math.sin((t / 12) * 6.283),
    ),
      scene.add(o));
  }
}
// helipuerto pintado en la azotea
function beacon(x, y, z, col, h) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.9, h, 10, 1, true),
    ns(
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  m.position.set(x, y + h / 2, z);
  scene.add(m);
  return m;
}
function heliPlace() {
  const H = HELI,
    o = H.home;
  H.x = o.x;
  H.y = o.y;
  H.z = o.z;
  H.h = o.h;
  H.vx = H.vy = H.vz = H.vf = H.rpm = 0;
  H.g.position.set(H.x, H.y, H.z);
  H.g.rotation.set(0, H.h, 0);
}
((HELI.beam = beacon(HB.x, HB.top + 4.5, HB.z, 16732120, 34)), heliPlace());
const heliNear = () =>
  !PS.heli &&
  !inCar &&
  !inBoat &&
  !PS.pk &&
  Math.hypot(player.position.x - HELI.x, player.position.z - HELI.z) < 4.6 &&
  Math.abs(player.position.y - HELI.y) < 3;
function boardHeli() {
  (resetPS(HELI.y),
    (PS.heli = !0),
    (player.visible = !1),
    (camA = HELI.h),
    (PS.cc = 1),
    fadeFx(),
    sfx([300, 420, 560]),
    msg(
      document.body.classList.contains("tc")
        ? "SALTO: ascender · SPRINT: descender · joystick: volar y girar"
        : "Espacio: ascender · Shift: descender · W/S: avanzar · A/D: girar · F: bajar",
      4200,
    ));
}
function heliGround(x, z, y) {
  let g = 0,
    wet = false;
  for (const [a, b] of [
    [0, 0],
    [1.7, 0],
    [-1.7, 0],
    [0, 1.7],
    [0, -1.7],
  ]) {
    const q = groundAt(x + a, z + b, y + 0.45);
    if (q > g) g = q;
    if (!a && !b && q < 0.05 && water(x, z)) wet = true;
  }
  return wet && g < 0.05 ? { y: WY + 1.6, wet: true } : { y: g, wet: false };
}
function exitHeli() {
  const t = HELI,
    o = heliGround(t.x, t.z, t.y),
    e = !o.wet && t.y - o.y < 0.9,
    n = player.position,
    a = Math.cos(t.h),
    s = Math.sin(t.h);
  if (e)
    for (const o of [3.4, 4.4])
      for (const [e, r] of [
        [-a, s],
        [a, -s],
        [s, a],
        [-s, -a],
      ]) {
        const a = t.x + e * o,
          s = t.z + r * o,
          i = floorAt(a, s, t.y + 0.45);
        if (!(i < t.y - 1.2 || i < -0.3 || overlaps(a, s, 0.65, i)))
          return (
            (PS.heli = !1),
            resetPS(i),
            n.set(a, i, s),
            (player.visible = !0),
            (face = Math.atan2(e, r)),
            !0
          );
      }
  if (e && !overlaps(t.x, t.z, 0.65, t.y + 0.5))
    return (
      (PS.heli = !1),
      resetPS(t.y),
      n.set(t.x, t.y + 0.2, t.z),
      (player.visible = !0),
      (PS.gr = !1),
      !0
    );
  if (PS.jet) {
    PS.heli = !1;
    const o = { x: t.x - 3.8 * a, z: t.z + 3.8 * s };
    return (
      pushN(o, 0.65, t.y),
      resetPS(t.y),
      n.set(o.x, t.y + 0.4, o.z),
      (player.visible = !0),
      (PS.gr = !1),
      (PS.jumped = !0),
      msg("¡Salto con jetpack! Mantén Espacio", 1700),
      !0
    );
  }
  return (
    msg(
      o.wet
        ? "No puedes bajar sobre el agua"
        : "Aterriza para bajar (Shift) — o consigue el jetpack para saltar",
      1900,
    ),
    !1
  );
}
function heliUpdate(dt, rdt) {
  const H = HELI;
  let [f, r] = axis();
  if (hp <= 0) {
    f = r = 0;
  }
  const up = hp > 0 && !!k.Space,
    dn = !!(k.ShiftLeft || k.ShiftRight || k.ControlLeft || k.ControlRight);
  PS.buf = 0;
  H.rpm = Math.min(1, H.rpm + dt * 0.75);
  const lift = H.rpm > 0.62,
    gr = heliGround(H.x, H.z, H.y),
    landed = H.y <= gr.y + 0.06;
  H.vy +=
    ((lift ? (up ? 10.5 : dn ? -9.5 : 0) : 0) - H.vy) * Math.min(1, 2.6 * dt);
  const fly = !landed || H.vy > 0.5;
  H.yw = (H.yw || 0) + ((fly ? r : 0) - (H.yw || 0)) * Math.min(1, 6 * dt);
  if (fly) {
    H.h -= H.yw * 1.45 * dt;
    const tv = f > 0 ? 19 : f < 0 ? -9 : 0;
    H.vf += (tv - H.vf) * Math.min(1, (f ? 0.7 : 0.95) * dt);
  } else H.vf *= Math.exp(-6 * dt);
  const q2 = Math.min(1, 2.6 * dt);
  H.vx += (Math.sin(H.h) * H.vf - H.vx) * q2;
  H.vz += (Math.cos(H.h) * H.vf - H.vz) * q2;
  const n = Math.max(1, Math.ceil((Math.hypot(H.vx, H.vz) * dt) / 0.6));
  for (let i = 0; i < n; i++) {
    const q = { x: H.x + (H.vx * dt) / n, z: H.z + (H.vz * dt) / n },
      nn = pushN(q, 2.5, H.y);
    H.x = q.x;
    H.z = q.z;
    if (nn) {
      const vn = H.vx * nn.x + H.vz * nn.z;
      if (vn < 0) {
        H.vx -= 1.3 * vn * nn.x;
        H.vz -= 1.3 * vn * nn.z;
        H.vf *= 0.55;
        if (vn < -7) {
          shake = Math.max(shake, 0.5);
          sparks(H.x - nn.x * 2.4, H.z - nn.z * 2.4, 6);
          snd(90, 0.2, "sawtooth", 0.1);
        }
      }
    }
  }
  H.y += H.vy * dt;
  const g2 = heliGround(H.x, H.z, Math.max(H.y, gr.y)).y;
  if (H.y < g2) {
    H.y = Math.min(g2, H.y + 14 * dt + Math.max(0, -H.vy * dt));
    if (H.vy < 0) {
      if (H.vy < -7) {
        sfxLand(14);
        shake = 0.35;
        dust(H.x, g2, H.z, 14, 5);
      }
      H.vy = 0;
    }
  }
  if (H.y > 165) {
    H.y = 165;
    H.vy = Math.min(0, H.vy);
  }
  if (gr.wet && H.y - gr.y < 4 && Math.random() < dt * 20)
    spray(H.x + R() * 7, H.z + R() * 7, 2, 3, 2);
  H.g.rotation.x +=
    ((fly ? (H.vf / 22) * 0.2 + f * 0.05 : 0) - H.g.rotation.x) *
    Math.min(1, 5 * dt);
  H.g.rotation.z +=
    ((fly ? r * (0.09 + (Math.abs(H.vf) / 22) * 0.17) : 0) - H.g.rotation.z) *
    Math.min(1, 5 * dt);
  player.position.set(H.x, H.y, H.z);
  face = H.h;
  player.visible = false;
  PS.gr = false;
  if (dragT <= 0) camA += wrap(H.h - camA) * Math.min(1, 2.6 * dt);
}
function heliAnim(dt) {
  const H = HELI;
  if (!PS.heli) {
    if (H.rpm > 0) {
      H.rpm = Math.max(0, H.rpm - dt * 0.35);
    }
    const gr = heliGround(H.x, H.z, H.y);
    if (H.y > gr.y + 0.05) {
      H.vy = Math.max(-7, H.vy - 9 * dt);
      H.y = Math.max(gr.y, H.y + H.vy * dt);
      H.rpm = Math.max(H.rpm, 0.6);
    } else H.vy = 0;
    H.vx *= 0.9;
    H.vz *= 0.9;
    H.vf = 0;
    H.g.rotation.x *= 0.9;
    H.g.rotation.z *= 0.9;
    // el helicóptero aparcado es sólido para la protagonista
    const p = player.position,
      dx = p.x - H.x,
      dz = p.z - H.z,
      d = Math.hypot(dx, dz);
    if (
      d < 2.1 &&
      d > 0.01 &&
      p.y < H.y + 2.2 &&
      p.y > H.y - 2 &&
      !inCar &&
      !inBoat &&
      !PS.pk &&
      !PS.lad &&
      !PS.climb
    ) {
      p.x = H.x + (dx / d) * 2.1;
      p.z = H.z + (dz / d) * 2.1;
    }
  }
  H.g.position.set(H.x, H.y, H.z);
  H.g.rotation.y = H.h;
  H.ang += dt * H.rpm * 34;
  H.rot.rotation.y = H.ang;
  H.tail.rotation.x = H.ang * 1.4;
  H.disc.material.opacity = H.rpm * 0.16;
  H.bl.visible = Math.floor(tm * 2.5) % 2 == 0;
  H.beam.visible = !PS.heli && Math.hypot(H.x - H.home.x, H.z - H.home.z) < 8;
  H.g.visible = Math.hypot(H.x - cam.position.x, H.z - cam.position.z) < 320;
}
// ---------- v5: mochila cohete ----------
const jetMesh = new THREE.Group(),
  jetFl = [];
function jetModel(g, fl) {
  box(0.34, 1.05, 0.34, 0xd8dde8, -0.24, 0, 0, g);
  box(0.34, 1.05, 0.34, 0xd8dde8, 0.24, 0, 0, g);
  box(0.5, 0.55, 0.18, 0xff7a1a, 0, 0.1, 0.12, g);
  for (const x of [-0.24, 0.24]) {
    box(0.38, 0.14, 0.38, 0x45fff0, x, 0.38, 0, g);
    box(0.24, 0.18, 0.24, 0x30304a, x, -0.6, 0, g);
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 1, 7).rotateX(Math.PI).translate(0, -0.5, 0),
      ns(
        new THREE.MeshBasicMaterial({
          color: 0x6ff3ff,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    f.position.set(x, -0.68, 0);
    f.visible = false;
    g.add(f);
    if (fl) fl.push(f);
  }
}
(jetModel(jetMesh, jetFl),
  jetMesh.position.set(0, 2.2, -0.52),
  (jetMesh.visible = !1),
  player.add(jetMesh));
const JETS = JB.map((t) => {
  const o = roofSpot(t, [0, 1], 0) || { x: t.x, z: t.z },
    e = (o.x + t.x) / 2,
    n = (o.z + t.z) / 2,
    a = new THREE.Group();
  (jetModel(a),
    a.scale.setScalar(1.3),
    a.position.set(e, t.top + 1.6, n),
    scene.add(a));
  const s = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.25, 0.3, 16),
    glow(14254639, 16751165),
  );
  return (
    s.position.set(e, t.top + 0.15, n),
    scene.add(s),
    {
      x: e,
      y: t.top,
      z: n,
      g: a,
      got: !1,
      cd: 0,
      beam: beacon(e, t.top + 3, n, 16751165, 30),
    }
  );
});
function jetEquip(t) {
  ((PS.jet = !0),
    (PS.fuel = 100),
    (t.got = !0),
    (t.cd = 45),
    (t.g.visible = !1),
    (t.beam.visible = !1),
    (jetMesh.visible = !0),
    sfx([500, 700, 950, 1300]),
    flt("¡JETPACK!", t.x, t.y + 4, t.z, "#ff9a3d"),
    msg(
      document.body.classList.contains("tc")
        ? "Jetpack: salta y mantén SALTO para volar · SPRINT en el aire: planear"
        : "Jetpack: salta y mantén Espacio para volar · Shift en el aire: planear · el combustible se recarga",
      4800,
    ));
}
function jetPre(dt, l, mx, mz) {
  // empuje y planeo: se llama dentro de footUpdate antes de integrar la caída
  PS.jetOn = false;
  PS.glide = false;
  if (!PS.jet) return;
  if (PS.gr) {
    PS.jetHold = 0;
    PS.fuel = Math.min(100, PS.fuel + 26 * dt);
    if (k.Space && tired && PS.buf > 0) {
      PS.vy = 7;
      PS.gr = false;
      PS.buf = 0;
    }
    return;
  }
  PS.jetHold = k.Space ? (PS.jetHold || 0) + dt : 0;
  const shift = !!(k.ShiftLeft || k.ShiftRight);
  if (k.Space && PS.jetHold > 0.15 && PS.fuel > 0) {
    PS.jetOn = true;
    PS.pad = null;
    PS.vy = Math.min(10, PS.vy + 58 * dt);
    if (player.position.y > 150) PS.vy = Math.min(PS.vy, 28 * dt);
    PS.fuel = Math.max(0, PS.fuel - 19 * dt);
    PS.coy = 0;
    PS.jumped = false;
    PS.long = false;
  } else {
    PS.fuel = Math.min(100, PS.fuel + (shift ? 7 : 11) * dt);
    if (shift && PS.vy < -2.5) {
      PS.glide = true;
      PS.pad = null;
    }
  }
  if (PS.jetOn || PS.glide) {
    const tx = l > 0 ? mx : PS.glide ? Math.sin(face) : 0,
      tz = l > 0 ? mz : PS.glide ? Math.cos(face) : 0,
      sp = PS.glide ? 15 : shift ? 18 : 12,
      q = Math.min(1, 2.8 * dt);
    PS.vx += (tx * sp - PS.vx) * q;
    PS.vz += (tz * sp - PS.vz) * q;
  }
}
function jetPost() {
  if (PS.glide && PS.vy < -3.4) PS.vy = -3.4;
}
function jetAnim(dt) {
  for (const j of JETS) {
    if (j.got && !PS.jet) {
      j.cd -= dt;
      if (j.cd <= 0) {
        j.got = false;
        j.g.visible = true;
        j.beam.visible = true;
      }
    }
    if (!j.got) {
      j.g.rotation.y += dt * 2;
      j.g.position.y = j.y + 1.6 + Math.sin(tm * 3) * 0.2;
      if (
        !PS.pk &&
        !inCar &&
        !PS.heli &&
        hp > 0 &&
        Math.hypot(player.position.x - j.x, player.position.z - j.z) < 2.2 &&
        Math.abs(player.position.y - j.y) < 2.6
      )
        jetEquip(j);
    }
  }
  jetMesh.visible = !!PS.jet;
  const on = !!(PS.jet && PS.jetOn);
  for (const f of jetFl) {
    f.visible = on || !!(PS.jet && PS.glide);
    f.scale.set(1, (on ? 1 : 0.35) * (0.8 + Math.random() * 0.5), 1);
  }
  if (on) {
    const p = player.position;
    if (Math.random() < dt * 34)
      puff(
        p.x - Math.sin(face) * 0.7 + R() * 0.4,
        p.y + 1.3,
        p.z - Math.cos(face) * 0.7 + R() * 0.4,
        R(),
        -5,
        R(),
        0.35,
        "n",
        1.2,
      );
  }
}
// ---------- v5: orbes neón coleccionables ----------
const ORBS = [];
let orbN = 0;
function addOrb(x, y, z, kind) {
  if (ORBS.some((o) => Math.hypot(o.x - x, o.y - y, o.z - z) < 5)) return false;
  ORBS.push({ x, y, z, kind, got: false });
  return true;
}
{
  const t = (t, o, e) => {
    let n = 0;
    for (const a of t.slice().sort(() => Math.random() - 0.5)) {
      if (n >= o) break;
      e(a) && n++;
    }
  };
  (t(ROUTES, 12, (t) => {
    const o = t.steps[t.steps.length - 1];
    return addOrb(o.x, o.y + 1.5, o.z, "cornisa");
  }),
    t(
      LAD.filter((t) => t.top >= 14),
      14,
      (t) => addOrb(t.x, 0.55 * t.top + 1.6, t.z, "escalera"),
    ),
    t(PADS, 14, (t) => addOrb(t.x, Math.max(t.y, t.ty) + 3.6, t.z, "pad")),
    t(
      VB.filter((t) => t.lad && t !== HB && t.top < 70),
      12,
      (t) =>
        addOrb(
          (t.lad.ix + t.x) / 2,
          t.top + 1.4,
          (t.lad.iz + t.z) / 2,
          "azotea",
        ),
    ),
    t(RP, 8, (t) => addOrb(t.x, 2.3, t.z + (t.mega ? 0 : 1), "rampa")),
    t(
      VB.filter((t) => t.top > 45),
      8,
      (t) => addOrb(t.x, t.top + 13, t.z, "cielo"),
    ));
}
const orbG = new THREE.OctahedronGeometry(0.62),
  orbM = new THREE.InstancedMesh(
    orbG,
    ns(new THREE.MeshBasicMaterial({ color: 16777215, fog: !1 })),
    ORBS.length,
  ),
  orbH = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1.15),
    ns(
      new THREE.MeshBasicMaterial({
        color: 16777215,
        transparent: !0,
        opacity: 0.2,
        depthWrite: !1,
        blending: THREE.AdditiveBlending,
        fog: !1,
      }),
    ),
    ORBS.length,
  );
{
  const t = new THREE.Color();
  ORBS.forEach((o, e) => {
    const n = [4587504, 16732120, 16765757][e % 3];
    (orbM.setColorAt(e, t.set(n)), orbH.setColorAt(e, t));
  });
}
((orbM.frustumCulled = orbH.frustumCulled = !1), scene.add(orbM, orbH));
const orbO = new THREE.Object3D();
function orbUpdate() {
  const P = pp(),
    py = (P.y || 0) + 1.5,
    reach = PS.heli ? 4.4 : inCar ? 3.4 : 2.3;
  for (let i = 0; i < ORBS.length; i++) {
    const o = ORBS[i];
    let s = 0;
    if (!o.got) {
      const y = o.y + Math.sin(tm * 2.6 + i) * 0.22;
      s = 1;
      if (
        hp > 0 &&
        !PS.pk &&
        Math.abs(P.x - o.x) < reach &&
        Math.abs(P.z - o.z) < reach &&
        Math.hypot(P.x - o.x, py - y, P.z - o.z) < reach
      ) {
        takeOrb(o);
        s = 0;
      }
      orbO.position.set(o.x, y, o.z);
      orbO.rotation.set(0, tm * 2.2 + i, 0);
    }
    orbO.scale.setScalar(s);
    orbO.updateMatrix();
    orbM.setMatrixAt(i, orbO.matrix);
    if (s) orbO.scale.setScalar(1 + 0.18 * Math.sin(tm * 6 + i));
    orbO.updateMatrix();
    orbH.setMatrixAt(i, orbO.matrix);
  }
  orbM.instanceMatrix.needsUpdate = orbH.instanceMatrix.needsUpdate = true;
}
function takeOrb(t) {
  ((t.got = !0),
    orbN++,
    PROG.orbs.push(ORBS.indexOf(t)),
    30 == orbN && unlock("oro"),
    autoSoon());
  const o = 60 + (PS.gr ? 0 : 40) + (PS.heli ? 0 : "cielo" == t.kind ? 100 : 0);
  ((money += o),
    PS.jet && (PS.fuel = Math.min(100, PS.fuel + 35)),
    (stamina = Math.min(100, stamina + 18)),
    (nitro = Math.min(100, nitro + 12)),
    sfxOrb(orbN),
    fxAdd(t.x, t.y, t.z, 4587504, 2.6, 0.4, !1, 0),
    PS.gr || inCar || PS.heli || combo("Orbe al vuelo", 15),
    banner("Orbe " + orbN + "/" + ORBS.length, "+$" + o, "#45fff0"),
    orbN == ORBS.length
      ? ((money += 5e3), msg("¡TODOS LOS ORBES NEÓN! +$5000", 3600))
      : orbN % 10 == 0 &&
        ((money += 500), msg(orbN + " orbes · bono +$500", 2200)));
}
function sfxOrb(n) {
  const base = 620 * Math.pow(2, (n % 8) / 12);
  [1, 1.26, 1.5, 2].forEach((m, i) =>
    later(i * 55, () =>
      tone(base * m, base * m * 1.01, 0.13, "triangle", 0.06),
    ),
  );
}
(VB.filter((t) => t.lad && t !== HB && !JB.includes(t) && t.top >= 30)
  .sort((t, o) => o.top - t.top)
  .filter((t, o) => o % 2 == 0)
  .slice(0, 10)
  .forEach((t) =>
    mkPk(
      "chest",
      t.lad.ix + 0.45 * (t.x - t.lad.ix),
      t.lad.iz + 0.45 * (t.z - t.lad.iz),
      Math.round(200 + 5 * t.top),
      0,
      t.top,
    ),
  ),
  addEventListener("beforeunload", (t) => {
    PS.heli && (t.preventDefault(), (t.returnValue = ""));
  }));
// cofres de recompensa en las azoteas altas a las que se llega explorando
// Ctrl+W no cierra el juego en pleno vuelo sin avisar
// ---------- v5: lógica común de la exploración ----------
const nearDoor = (t) =>
  DOORS.find(
    (o) =>
      Math.abs(player.position.x - o.x) < t &&
      Math.abs(player.position.z - o.z) < t &&
      player.position.y < 1.2,
  );
function vertTriggers(t) {
  const o = player.position;
  if (
    PS.pk ||
    PS.lad ||
    PS.heli ||
    inCar ||
    inBoat ||
    PS.climb ||
    PS.hang ||
    PS.swim ||
    hp <= 0
  )
    return;
  const [e, n] = axis(),
    a = Math.hypot(e, n);
  let s = 0,
    r = 0;
  if (a > 0.2) {
    ((s = Math.sin(camA) * e - Math.cos(camA) * n),
      (r = Math.cos(camA) * e + Math.sin(camA) * n));
    const t = Math.hypot(s, r) || 1;
    ((s /= t), (r /= t));
  }
  if (!(tm < (PS.padCd || 0)))
    for (const t of PADS)
      if (
        Math.abs(o.x - t.x) < 1.25 &&
        Math.abs(o.z - t.z) < 1.25 &&
        o.y > t.y - 0.3 &&
        o.y < t.y + 0.55 &&
        PS.vy <= 0.5
      )
        return void padLaunch(t);
  if (a <= 0.2) return void (PS.doorT = 0);
  if (!(tm < (PS.ladCd || 0)))
    for (const t of LAD) {
      const e = o.x - t.x,
        n = o.z - t.z;
      if (
        !(
          Math.abs(e) > 0.9 ||
          Math.abs(n) > 0.9 ||
          o.y > t.top - 1.1 ||
          o.y < -0.4
        ) &&
        -(s * t.n[0] + r * t.n[1]) > 0.6
      )
        return void ladOn(t, Math.max(0, o.y));
    }
  let i = null;
  if (PS.gr && !(tm < (PS.doorCd || 0)))
    for (const t of DOORS) {
      const e = o.x - t.x,
        n = o.z - t.z;
      if (
        !(Math.abs(e) > 1.25 || Math.abs(n) > 1.25 || o.y > 1.2) &&
        Math.abs(-e * t.n[1] + n * t.n[0]) < 1 &&
        -(s * t.n[0] + r * t.n[1]) > 0.78
      ) {
        i = t;
        break;
      }
    }
  i
    ? ((PS.doorT = (PS.doorT || 0) + t),
      PS.doorT > 0.16 && ((PS.doorT = 0), enterPocket(i)))
    : (PS.doorT = 0);
}
function vertUpdate(dt) {
  for (const s of SPIN8) s.rotation.y += dt * 0.55;
  vertTriggers(dt);
  roomUpdate(dt);
  heliAnim(dt);
  jetAnim(dt);
  orbUpdate();
  PADM2.opacity = 0.35 + 0.4 * Math.abs(Math.sin(tm * 4.5));
  for (const pd of PADS) {
    const near =
      Math.abs(pd.x - cam.position.x) < 120 &&
      Math.abs(pd.z - cam.position.z) < 120;
    pd.g.visible = near;
    if (near)
      pd.g.position.y = pd.y + 0.24 + Math.abs(Math.sin(tm * 4 + pd.x)) * 0.18;
  }
}
function drawVertMini(MP) {
  const dd = (x, z, col, r) => {
    const u = (E + MM - x - mx0) * K,
      v = (E + MM - z - my0) * K;
    if (u < -4 || v < -4 || u > 164 || v > 164) return;
    mc.fillStyle = col;
    mc.beginPath();
    mc.moveTo(u, v - r);
    mc.lineTo(u + r, v);
    mc.lineTo(u, v + r);
    mc.lineTo(u - r, v);
    mc.closePath();
    mc.fill();
  };
  for (const o of ORBS)
    if (!o.got && Math.abs(o.x - MP.x) < 75 && Math.abs(o.z - MP.z) < 75)
      dd(o.x, o.z, "#45fff0", 3);
  for (const p of PADS)
    if (
      p.kind == "street" &&
      Math.abs(p.x - MP.x) < 75 &&
      Math.abs(p.z - MP.z) < 75
    )
      dd(p.x, p.z, "#ff4fd8", 2.6);
  if (!PS.heli) dd(HELI.x, HELI.z, "#ff4fd8", 6);
  for (const j of JETS) if (!j.got) dd(j.x, j.z, "#ff9a3d", 5.5);
}
// ---------- v5: estética neón (aristas emisivas, puentes, hologramas y estelas luminosas) ----------
const VSTATS = {
    total: VB.length,
    explorable: VB.filter((t) => t.door || t.wh).length,
    climbable: VB.filter((t) => t.lad).length,
    both: VB.filter((t) => (t.door || t.wh) && t.lad).length,
    walkin: WH.length,
    doors: DOORS.length,
    ladders: LAD.length,
    routes: ROUTES.length,
    pads: PADS.length,
    orbs: ORBS.length,
    jets: JETS.length,
    heli: [HB.x, HB.z, HB.top],
  },
  NEDGE = [
    glow(3116952, 4587504),
    glow(9848970, 16732120),
    glow(9930038, 16765757),
  ];
{
  let t = 0;
  const o = (t, o, e, n, a, s) => {
    const r = NEDGE[s],
      i = e + 0.31;
    for (const e of [-1, 1])
      for (const s of [-1, 1])
        sbox(0.2, a - n, 0.2, r, t + e * i, (n + a) / 2, o + s * i);
    for (const e of [-1, 1])
      (sbox(2 * i + 0.2, 0.2, 0.2, r, t, a + 0.3, o + e * i),
        sbox(0.2, 0.2, 2 * i - 0.2, r, t + e * i, a + 0.3, o));
    if (a > 58) {
      const r = n + 0.66 * (a - n),
        c = NEDGE[(s + 1) % 3];
      for (const n of [-1, 1])
        (sbox(2 * i, 0.14, 0.1, c, t, r, o + n * (e + 0.1)),
          sbox(0.1, 0.14, 2 * i, c, t + n * (e + 0.1), r, o));
    }
  };
  for (const e of BLDL) {
    const n = e.ground ? 0 : e.m.position.y - e.h / 2;
    n + e.h <= 30 || o(e.x, e.z, e.w / 2, n, n + e.h, t++ % 3);
  }
  // el neón de los puentes elevados lo dibuja world/relief.js; esto queda oculto bajo el mapa
  for (const t of BR) {
    const o = Math.abs(Math.round(t / 60)) % 2;
    for (const e of [-1, 1]) {
      const n = t + 8.25 * e;
      (sbox(0.2, 0.12, 38, NEDGE[o], n, 1.27 - 60, -30),
        sbox(0.08, 0.1, 38, NEDGE[1 - o], n + 0.28 * e, 0.34 - 60, -30));
      for (const t of [-48.6, -11.4])
        (sbox(0.5, 5.2, 0.5, mat(3817301), n, 2.6 - 60, t),
          sbox(0.18, 5.2, 0.18, NEDGE[1 - o], n + 0.32 * e, 2.6 - 60, t),
          sbox(0.62, 0.4, 0.62, NEDGE[o], n, 5.35 - 60, t));
    }
  }
  flushBatch();
}
// hologramas animados: un solo atlas, una sola malla y todo el movimiento en el shader
const HOLO = {
  u: { uTime: { value: 0 }, uNight: { value: 0 }, map: { value: null } },
  count: 0,
};
{
  const t = [
      ["CIUDAD NEÓN", "#45fff0"],
      ["SYNTHWAVE FM", "#ff4fd8"],
      ["CYBER RAMEN", "#ffb04d"],
      ["ネオン都市", "#9f8cff"],
      ["HOLO COLA", "#ff5a7a"],
      ["GALAXIA 88", "#7dff8a"],
      ["BANCO PÍXEL", "#45fff0"],
      ["NEO MOTORS", "#ffd33d"],
      ["VOLT ENERGY", "#c6ff3d"],
      ["★ ARCADE ★", "#ff4fd8"],
      ["ONDA RADIO", "#6ec1ff"],
      ["SUEÑA EN 8-BIT", "#d9a6ff"],
    ],
    o = t.length,
    e = document.createElement("canvas");
  ((e.width = 512), (e.height = 128 * o));
  const n = e.getContext("2d");
  t.forEach(([t, o], e) => {
    const a = 128 * e;
    ((n.fillStyle = "rgba(14,6,34,.62)"),
      n.fillRect(4, a + 8, 504, 112),
      (n.strokeStyle = o),
      (n.lineWidth = 6),
      n.strokeRect(8, a + 12, 496, 104),
      (n.lineWidth = 2),
      n.strokeRect(18, a + 22, 476, 84),
      (n.fillStyle = o));
    for (const t of [30, 466])
      (n.beginPath(),
        n.moveTo(t, a + 48),
        n.lineTo(t + 16, a + 64),
        n.lineTo(t, a + 80),
        n.fill());
    ((n.font = '900 52px Orbitron,"Arial Black",sans-serif'),
      (n.textAlign = "center"),
      (n.textBaseline = "middle"),
      (n.shadowColor = o),
      (n.shadowBlur = 18),
      n.fillText(t, 256, a + 66, 380),
      (n.fillStyle = "#fff"),
      (n.globalAlpha = 0.65),
      (n.shadowBlur = 4),
      n.fillText(t, 256, a + 66, 380),
      (n.globalAlpha = 1),
      (n.shadowBlur = 0));
  });
  const a = new THREE.CanvasTexture(e);
  ((a.minFilter = a.magFilter = THREE.LinearFilter),
    (a.generateMipmaps = !1),
    (HOLO.u.map.value = a),
    (HOLO.canvas = e),
    (HOLO.redraw = () => {
      (n.clearRect(0, 0, e.width, e.height),
        t.forEach(([t, o], e) => {
          const a = 128 * e;
          ((n.fillStyle = "rgba(14,6,34,.62)"),
            n.fillRect(4, a + 8, 504, 112),
            (n.strokeStyle = o),
            (n.lineWidth = 6),
            n.strokeRect(8, a + 12, 496, 104),
            (n.lineWidth = 2),
            n.strokeRect(18, a + 22, 476, 84),
            (n.fillStyle = o));
          for (const t of [30, 466])
            (n.beginPath(),
              n.moveTo(t, a + 48),
              n.lineTo(t + 16, a + 64),
              n.lineTo(t, a + 80),
              n.fill());
          ((n.font = '900 52px Orbitron,"Arial Black",sans-serif'),
            (n.textAlign = "center"),
            (n.textBaseline = "middle"),
            (n.shadowColor = o),
            (n.shadowBlur = 18),
            n.fillText(t, 256, a + 66, 380),
            (n.fillStyle = "#fff"),
            (n.globalAlpha = 0.65),
            (n.shadowBlur = 4),
            n.fillText(t, 256, a + 66, 380),
            (n.globalAlpha = 1),
            (n.shadowBlur = 0));
        }),
        (a.needsUpdate = !0));
    }));
  const s = [],
    r = [],
    i = [],
    c = [],
    l = [];
  let f = 0;
  const p = (t, e, n, a, p, h, d, u) => {
    const m = Math.cos(a),
      x = -Math.sin(a);
    ([
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].forEach(([a, l]) => {
      s.push(t + (m * a * p) / 2, e + (l * h) / 2, n + (x * a * p) / 2);
      const f = (a + 1) / 2,
        M = (l + 1) / 2;
      (r.push(f, 1 - (d + 1 - M) / o), i.push(f, M), c.push(u));
    }),
      l.push(f, f + 1, f + 2, f, f + 2, f + 3),
      (f += 4),
      HOLO.count++);
  };
  let h = 0;
  const d = [];
  for (const t of VB.filter((t) => t.q && t.top >= 24 && t !== HB).sort(
    (t, o) => Math.hypot(t.x, t.z - 60) - Math.hypot(o.x, o.z - 60),
  )) {
    if (h >= 18) break;
    if (d.some((o) => Math.hypot(o.x - t.x, o.z - t.z) < 52)) continue;
    d.push(t);
    const e = Math.sign(t.x - 60 * Math.round(t.x / 60)) || 1,
      n = Math.sign(t.z - 60 * Math.round(t.z / 60)) || 1,
      a = h % 2 ? [e, 0] : [0, n],
      s = Math.min(2 * t.hw - 1, 13),
      r = Math.min(t.top - 4, 11 + (h % 4) * 4.5);
    (HOLO.faces || (HOLO.faces = [])).push({ x: t.x + a[0] * t.hw, z: t.z + a[1] * t.hw, y: r });
    (p(
      t.x + a[0] * (t.hw + 0.75),
      r,
      t.z + a[1] * (t.hw + 0.75),
      Math.atan2(a[0], a[1]),
      s,
      0.25 * s,
      h % o,
      h,
    ),
      h++);
  }
  RBS.forEach((t, e) => {
    for (const n of [0, Math.PI])
      p(t.x, 10.5, t.z, n + 0.5 * e, 9, 2.25, (2 * e + 1) % o, 30 + e);
  });
  const u = new THREE.BufferGeometry();
  (u.setAttribute("position", new THREE.Float32BufferAttribute(s, 3)),
    u.setAttribute("uv", new THREE.Float32BufferAttribute(r, 2)),
    u.setAttribute("aLocal", new THREE.Float32BufferAttribute(i, 2)),
    u.setAttribute("aId", new THREE.Float32BufferAttribute(c, 1)),
    u.setIndex(l));
  const m = new THREE.ShaderMaterial({
      uniforms: HOLO.u,
      transparent: !0,
      depthWrite: !1,
      side: THREE.FrontSide,
      vertexShader:
        "uniform float uTime;attribute vec2 aLocal;attribute float aId;varying vec2 vUv,vL;varying float vId;void main(){vUv=uv;vL=aLocal;vId=aId;vec3 p=position;p.y+=sin(uTime*1.4+aId*1.7)*.22;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
      fragmentShader:
        "uniform sampler2D map;uniform float uTime,uNight;varying vec2 vUv,vL;varying float vId;float h(float n){return fract(sin(n)*43758.5453);}void main(){vec2 uv=vUv;float g=step(.93,h(floor(uTime*5.)+vId*7.1));uv.x+=g*.025*step(.6,h(floor(vL.y*14.)+floor(uTime*11.)))*sin(uTime*40.);vec4 t=texture2D(map,uv);float scan=.8+.2*sin(vL.y*190.-uTime*9.);float fl=1.-.45*step(.965,h(floor(uTime*12.)+vId*17.));float sweep=smoothstep(.09,0.,abs(fract(uTime*.23+vId*.37)*1.5-.25-vL.x));vec3 c=t.rgb*(.95+.4*uNight)*scan*fl+t.rgb*sweep*.9+vec3(.18,.5,.55)*sweep*.25;gl_FragColor=vec4(c,t.a*(.8+.18*uNight)*fl*(.88+.12*scan));if(gl_FragColor.a<.03)discard;}",
    }),
    x = new THREE.Mesh(u, m);
  (u.computeBoundingSphere(),
    (x.renderOrder = 2),
    scene.add(x),
    (HOLO.mesh = x));
}
document.fonts &&
  document.fonts.load &&
  document.fonts
    .load("900 52px Orbitron")
    .then(() => HOLO.redraw())
    .catch(() => {});
// estelas luminosas en el agua (lanchas, motos de agua y nado)
const TRN = 420,
  TRL = [],
  trG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  trM = ns(
    new THREE.MeshBasicMaterial({
      color: 16777215,
      transparent: !0,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      fog: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
    }),
  );
{
  const t = document.createElement("canvas");
  t.width = t.height = 64;
  const o = t.getContext("2d"),
    e = o.createImageData(64, 64);
  for (let t = 0; t < 64; t++)
    for (let o = 0; o < 64; o++) {
      const n = (o - 31.5) / 31.5,
        a = (t - 31.5) / 31.5,
        s = Math.max(0, 1 - n * n) * Math.max(0, 1 - a * a),
        r = 4 * (64 * t + o),
        i = Math.round(255 * Math.pow(s, 1.25));
      ((e.data[r] = e.data[r + 1] = e.data[r + 2] = i), (e.data[r + 3] = 255));
    }
  (o.putImageData(e, 0, 0),
    (trM.map = new THREE.CanvasTexture(t)),
    (trM.needsUpdate = !0));
}
const trail = new THREE.InstancedMesh(trG, trM, 420),
  trO = new THREE.Object3D(),
  trC = new THREE.Color();
for (let t = 0; t < 420; t++)
  (TRL.push({
    l: 0,
    ml: 1,
    x: 0,
    y: 0,
    z: 0,
    h: 0,
    w: 1,
    d: 1,
    c: new THREE.Color(),
  }),
    trO.scale.setScalar(0),
    trO.updateMatrix(),
    trail.setMatrixAt(t, trO.matrix),
    trail.setColorAt(t, trC.setHex(0)));
((trail.frustumCulled = !1), scene.add(trail));
let tri_ = 0,
  trT = 0;
function trailSeg(x, z, h, w, d, life, col) {
  const q = TRL[(tri_ = (tri_ + 1) % TRN)];
  q.x = x;
  q.z = z;
  q.h = h;
  q.w = w;
  q.d = d;
  q.l = q.ml = life;
  q.c.setHex(col);
  q.y = WY + 0.2 + (seaAmp > 0.075 ? waveH(x, z, tm) : 0) + (tri_ % 5) * 0.003;
}
const TRCOL = [2287871, 16728016, 9071615, 16765757];
function trailUpdate(dt) {
  trT -= dt;
  if (trT <= 0) {
    trT = 0.04;
    for (let i = 0; i < BOATS.length; i++) {
      const b = BOATS[i];
      if (b.dead || b.air || b.sp < 4.5) continue;
      const p = b.g.position;
      if (
        Math.abs(p.x - cam.position.x) > 150 ||
        Math.abs(p.z - cam.position.z) > 150
      )
        continue;
      const fx = Math.sin(b.h),
        fz = Math.cos(b.h),
        back = b.ty == "moto" ? 1.7 : 3.1,
        len = Math.min(4.6, b.sp * 0.14 + 0.9),
        col = b.police
          ? i % 2
            ? 0x3b6bff
            : 0xff3b30
          : b === inBoat
            ? b.ty == "moto"
              ? TRCOL[1]
              : TRCOL[0]
            : TRCOL[i % 3];
      for (const s of [-1, 1]) {
        const off = s * (b.T.w * 0.62);
        trailSeg(
          p.x - fx * back + fz * off,
          p.z - fz * back - fx * off,
          b.h + s * 0.07,
          0.5,
          len,
          b === inBoat ? 1.5 : 1,
          col,
        );
      }
    }
    if (PS.swim && PS.mv && !inCar && !inBoat) {
      const p = player.position;
      trailSeg(
        p.x - Math.sin(face) * 1.2,
        p.z - Math.cos(face) * 1.2,
        face,
        0.5,
        0.9,
        0.9,
        TRCOL[0],
      );
    }
  }
  const gain = 0.55 + 0.45 * night;
  for (let i = 0; i < TRN; i++) {
    const q = TRL[i];
    if (q.l <= -1) continue;
    q.l -= dt;
    if (q.l <= 0) {
      trO.scale.setScalar(0);
      trO.updateMatrix();
      trail.setMatrixAt(i, trO.matrix);
      q.l = -2;
      continue;
    }
    const u = q.l / q.ml;
    trO.position.set(q.x, q.y, q.z);
    trO.rotation.set(0, q.h, 0);
    trO.scale.set(q.w * (1 + (1 - u) * 1.7), 1, q.d);
    trO.updateMatrix();
    trail.setMatrixAt(i, trO.matrix);
    trail.setColorAt(i, trC.copy(q.c).multiplyScalar(u * u * gain));
  }
  trail.instanceMatrix.needsUpdate = true;
  if (trail.instanceColor) trail.instanceColor.needsUpdate = true;
}
function trailClear() {
  for (const q of TRL) if (q.l > 0) q.l = 0.001;
}
function neonUpdate(dt) {
  HOLO.u.uTime.value = tm % 1000;
  HOLO.u.uNight.value = night;
  for (let i = 0; i < 3; i++) UGM[i].opacity = 0.5 + 0.45 * night;
  trailUpdate(dt);
}
// ---------- v5: HUD arcade cyberpunk ----------
const HUDC = {};
function setTxt(id, t) {
  if (HUDC[id] !== t) {
    HUDC[id] = t;
    $(id).textContent = t;
  }
}
const GEARS = [0, 5.7, 10.7, 15.6, 20.5, 26, 60];
// umbrales de marcha (m/s), compartidos con el sonido del motor
function gearOf(vf) {
  if (vf < -0.6) return { g: "R", n: 0, rpm: clamp(-vf / 12, 0, 1) };
  if (vf < 0.6) return { g: "N", n: 0, rpm: 0.06 };
  let n = 1;
  while (n < 6 && vf >= GEARS[n]) n++;
  const a = GEARS[n - 1],
    b = GEARS[n];
  return {
    g: String(n),
    n,
    rpm: clamp(0.28 + (0.72 * (vf - a)) / (b - a), 0, 1),
  };
}
const TACH = [];
{
  const t = $("tach");
  for (let o = 0; o < 20; o++) {
    const o = document.createElement("i");
    (t.appendChild(o), TACH.push(o));
  }
}
function hudUpdate() {
  const t = !(!inCar && !inBoat && !PS.heli) && hp > 0,
    o = $("spd");
  if (
    (HUDC.spd !== t &&
      ((HUDC.spd = t),
      o.classList.toggle("on", t),
      document.body.classList.toggle("drv", t)),
    t)
  ) {
    let t, o, e, n;
    if (PS.heli)
      ((t = 4.2 * Math.hypot(HELI.vx, HELI.vz)),
        (o = "ALT " + Math.max(0, Math.round(HELI.y)) + " m"),
        (e = "ROTOR " + Math.round(100 * HELI.rpm) + "%"),
        (n = HELI.rpm * Math.min(1, 0.45 + Math.abs(HELI.vy) / 24 + t / 260)));
    else if (inCar) {
      const a = gearOf(inCar.vf);
      ((t = 4.3 * inCar.sp),
        (o = "MARCHA " + a.g),
        (e =
          "CHASIS " +
          Math.max(0, Math.round((inCar.hp / (inCar.maxHp || 100)) * 100)) +
          "%"),
        (n = a.rpm));
    } else
      ((t = 3.6 * inBoat.sp),
        (o = "moto" == inBoat.ty ? "MOTO AGUA" : "LANCHA"),
        (e =
          "CASCO " +
          Math.max(0, Math.round((inBoat.hp / inBoat.T.hp) * 100)) +
          "%"),
        (n = Math.min(1, inBoat.sp / 30)));
    (setTxt("spn", String(Math.round(t))), setTxt("spg", o), setTxt("spi", e));
    const a = Math.round(20 * n);
    HUDC.tach !== a &&
      ((HUDC.tach = a),
      TACH.forEach(
        (t, o) =>
          (t.className = o < a ? (o > 15 ? "r" : o > 10 ? "y" : "c") : ""),
      ));
  }
  const e = Math.max(0, Math.round(hp));
  (setTxt("hpn", String(e)),
    setTxt("stn", String(Math.round(stamina))),
    HUDC.low !== (e > 0 && e <= 25) &&
      ((HUDC.low = e > 0 && e <= 25),
      $("bar").classList.toggle("low", HUDC.low)));
  const n = stars < 1 ? "" : WANT.seen ? "seen" : WANT.hidden ? "hid" : "srch";
  if (
    (HUDC.wcls !== n &&
      ((HUDC.wcls = n), ($("wanted").className = n ? "on " + n : "")),
    setTxt(
      "wst",
      stars < 1
        ? ""
        : WANT.seen
          ? "¡TE VEN!"
          : WANT.hidden
            ? "OCULTA · " + WANT.hidden.toUpperCase()
            : "TE BUSCAN",
    ),
    HUDC.stars !== stars)
  ) {
    const t = stars > (HUDC.stars || 0);
    ((HUDC.stars = stars), ($("stars").innerHTML = ""));
    for (let t = 0; t < 5; t++) {
      const o = document.createElement("span");
      ((o.innerHTML = ICON("star")),
        t < stars && (o.className = "f"),
        $("stars").appendChild(o));
    }
    if (t) {
      const t = $("wanted");
      (t.classList.remove("pop"), t.offsetWidth, t.classList.add("pop"));
    }
  }
}
let banT = 0;
function banner(title, sub, col) {
  const el = $("banner");
  $("bant").textContent = title;
  $("bans").textContent = sub || "";
  el.style.setProperty("--bc", col || "#ff4fd8");
  el.classList.remove("on");
  el.offsetWidth;
  el.classList.add("on");
  clearTimeout(banT);
  banT = setTimeout(() => el.classList.remove("on"), 1500);
}
function hideBanner() {
  clearTimeout(banT);
  $("banner").classList.remove("on");
}
// ---------- v6: cámara libre (órbita, inclinación, zoom y esquive suave de obstáculos) ----------
const CF = { pitch: 0, zoom: 1, lift: 0, pull: 1 },
  SENS = [0.4, 0.6, 0.8, 1, 1.25, 1.5, 1.8],
  camLook = (t, o) => {
    const e = (AIM.on ? STY.asens : STY.sens) || 1;
    if (((t *= e), (o *= e), AIM.on)) {
      const e =
        ((WP[cur].fov || 50) / 65) *
        0.85 *
        ("foe" == AIM.hot &&
        ((PAD.on && PAD.last) || document.body.classList.contains("tc"))
          ? 0.6
          : 1);
      ((camA += t * e), (AIM.p = clamp(AIM.p - o * e, -0.75, 0.95)));
    } else ((camA += t), (CF.pitch = clamp(CF.pitch + o, -0.62, 1.05)));
    dragT = 3.2;
  },
  camZoom = (t) => {
    CF.zoom = clamp(CF.zoom * t, 0.55, 1.9);
  };
function camReset() {
  AIM.p = 0;
  CF.pitch = 0;
  CF.zoom = 1;
  CF.lift = 0;
  dragT = 0;
  camA = inCar ? inCar.h : inBoat ? inBoat.h : PS.heli ? HELI.h : face;
}
function camKeys(dt, rdt) {
  if (hp <= 0) return;
  if (k.KeyQ) camLook(rdt * 2.2, 0);
  if (k.KeyE) camLook(-rdt * 2.2, 0);
  if (k.KeyR) camLook(0, rdt * 1.3);
  if (k.KeyX) camLook(0, -rdt * 1.3);
  if (drag && drag.m) dragT = Math.max(dragT, 1.2);
}
// como clearT, pero ignora postes, bancas y muretes para que la cámara no se atore con cosas pequeñas
function camSight(ax, ay, az, bx, by, bz) {
  const d = Math.hypot(bx - ax, by - ay, bz - az),
    n = Math.ceil(d / 0.5);
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t,
      z = az + (bz - az) * t;
    for (const b of bxs(x, z))
      if (
        b.h >= 2.3 &&
        y < b.h + 0.1 &&
        (b.y0 === undefined || y > b.y0) &&
        x > b.x0 - 0.2 &&
        x < b.x1 + 0.2 &&
        z > b.z0 - 0.2 &&
        z < b.z1 + 0.2 &&
        (b.x1 - b.x0 > 2.2 || b.z1 - b.z0 > 2.2)
      )
        return (i - 1) / n;
  }
  return 1;
}
function freeCam(P, dist, cyy, lky, ub, indoor, rdt) {
  const dy = cyy - lky,
    e0 = Math.atan2(dy, dist),
    r0 = Math.hypot(dist, dy),
    sx = -Math.sin(camA),
    sz = -Math.cos(camA);
  let e = clamp(e0 + CF.pitch, -0.14, 1.36);
  if (indoor) e = Math.max(e, e0 - 0.12);
  const r = r0 * (indoor ? clamp(CF.zoom, 0.8, 1.25) : CF.zoom),
    ty = (P.y || 0) + 1.9;
  const sight = (el) => {
    const h = Math.cos(el) * r;
    return camSight(
      P.x,
      ty,
      P.z,
      P.x + sx * h,
      lky + Math.sin(el) * r,
      P.z + sz * h,
    );
  };
  const solid = !indoor && ub < 0.5,
    veh = !!(inCar || inBoat || PS.heli);
  let lift = 0,
    t = 1;
  // primero intenta pasar por encima del obstáculo; solo si no puede, se acerca
  if (solid) {
    t = sight(e);
    if (t < 0.97) {
      let best = t;
      for (const up of [0.2, 0.4, 0.62]) {
        if (e + up > 1.36) break;
        const q = sight(e + up);
        if (q > best + 0.05) {
          best = q;
          lift = up;
        }
        if (q >= 0.97) break;
      }
    }
  }
  CF.lift += (lift - CF.lift) * Math.min(1, (lift > CF.lift ? 6 : 2.2) * rdt);
  const el = Math.min(1.36, e + CF.lift);
  let want = 1;
  if (solid) {
    const q = sight(el);
    if (q < 0.999) {
      want = Math.max(Math.min(1, (veh ? 5 : 2.6) / r), q - 0.02);
      // a pie y con el muro muy cerca: acercarse más antes que quedar detrás de él
      if (!veh && q < want - 0.02) want = Math.max(q - 0.03, 0.9 / r);
    }
  }
  CF.pull += (want - CF.pull) * Math.min(1, (want < CF.pull ? 13 : 3.2) * rdt);
  const rr = r * CF.pull,
    h = Math.cos(el) * rr,
    cx = P.x + sx * h,
    cz = P.z + sz * h;
  let cy = lky + Math.sin(el) * rr + (1 - CF.pull) * 2.6,
    ly = lky + Math.max(0, 0.14 - el) * r * 1.5;
  if (!indoor && ub < 0.5) cy = Math.max(cy, (water(cx, cz) ? WY : 0) + 0.7);
  {
    const deck = spanAt(cx, cz, lky);
    if (deck && lky > deck) cy = Math.max(cy, deck + 0.7);
  }
  cam.position.set(
    cx + R() * shake,
    cy + (-0.62 - cy) * ub + R() * shake,
    cz + R() * shake,
  );
  // pegado a un muro la cámara queda alta: mira un poco por delante para ver a dónde vas
  const ahead =
    solid && !(typeof AIM !== "undefined" && AIM.on)
      ? Math.max(0, 1 - CF.pull - 0.2) * 1.3
      : 0;
  cam.lookAt(P.x - sx * ahead, ly + (-0.85 - ly) * ub, P.z - sz * ahead);
}
// ---------- v6: inventario de armas, puño, lanzacohetes ----------
// aspecto del arma en la mano: [ancho, alto, largo, color]
const GUNSTY = [
    [1, 1, 1, 1118481],
    [1.2, 1.35, 1.15, 2766160],
    [1.25, 1.15, 1.75, 6964006],
    [1.15, 1.35, 2.05, 3103288],
    [1, 1.15, 2.8, 4864618],
    [2.5, 2.2, 2.3, 7174714],
  ],
  NOGUN = new THREE.MeshBasicMaterial({ visible: !1 });
function gunLook() {
  const S = GUNSTY[cur];
  if (!S) {
    gun.material = NOGUN;
    return;
  }
  gun.material = mat(S[3]);
  gun.scale.set(S[0], S[1], S[2]);
  gun.rotation.x = Math.PI / 2;
  gun.position.set(0, -0.98 - 0.12 * S[2], 0.1);
}
gunLook();
const ammoOwned = () => [1, 2, 3, 4, 5].filter((t) => OWN[t]);
function addAmmo(f) {
  for (const i of ammoOwned())
    if (AM[i] !== Infinity)
      AM[i] = Math.min(WP[i].give * 3, AM[i] + Math.ceil(WP[i].give * f));
}
function giveWeapon(i) {
  const fresh = !OWN[i];
  OWN[i] = true;
  if (AM[i] !== Infinity)
    AM[i] = Math.min(Math.max(WP[i].give * 3, AM[i]), AM[i] + WP[i].give);
  if (fresh) {
    const armed = cur != HANDS;
    if (armed) setWeapon(i);
    banner(
      WP[i].ic + " " + WP[i].n,
      armed
        ? document.body.classList.contains("tc")
          ? "Nueva arma equipada · toca GUARDAR para esconderla"
          : "Nueva arma equipada · 0 para guardarla"
        : document.body.classList.contains("tc")
          ? "Nueva arma en tu inventario · toca ARMA para sacarla"
          : "Nueva arma en tu inventario · tecla " + WKEY(i) + " para sacarla",
      "#ff7a1f",
    );
    sfx([440, 660, 990, 1320]);
  }
}
function punch() {
  ((cd = WP[HANDS].cd),
    (aimT = 0.28),
    (PS.punch = 0.26),
    noise(0.09, 700 * pv(0.25), 0.07, "bandpass", 1.4, 260));
  const t = player.position;
  let o = null,
    e = WP[HANDS].rng;
  for (const n of enemies) {
    if (n.dead) continue;
    const a = n.g.position.x - t.x,
      s = n.g.position.z - t.z,
      r = Math.hypot(a, s);
    r < e &&
      Math.abs(n.g.position.y - t.y) < 1.8 &&
      Math.abs(wrap(Math.atan2(a, s) - face)) < 1.15 &&
      ((e = r), (o = n));
  }
  if (!o) return;
  const n = o.g.position,
    a = (n.x - t.x) / (e || 1),
    s = (n.z - t.z) / (e || 1);
  ((face = Math.atan2(a, s)),
    (player.rotation.y = face),
    sfxImpact("body"),
    noise(0.08, 240 * pv(0.2), 0.14, "lowpass", 1, 90),
    sparks(n.x, n.z, 2),
    (shake = Math.max(shake, 0.18)),
    (o.hp -= WP[HANDS].dmg),
    o.pol ? reportCop(o, n.x, n.z) : o.civ || provoke(o, t.x, t.z, 10),
    o.hp <= 0
      ? killEnemy(o, !1)
      : ((n.x += 0.55 * a),
        (n.z += 0.55 * s),
        pushOut(n, 0.6),
        (o.stmCd = 0),
        stumble(o, a, s, 5),
        o.civ &&
          (scare(t.x, t.z, 14, "violence"),
          tm - (void 0 === o.repT ? -99 : o.repT) > 6 &&
            ((o.repT = tm), report("assault", n.x, n.z)))));
}
// cohetes: viajan, chocan con muros, personas, coches y lanchas, y explotan
const ROCKETS = [],
  rkG = new THREE.CylinderGeometry(0.16, 0.22, 0.95, 7).rotateX(Math.PI / 2),
  rkM = new THREE.MeshBasicMaterial({ color: 16769162 });
function fireRocket(w) {
  const o = player.position,
    ey = o.y + 1.76;
  aimT = 0.5;
  let best = null,
    ba = 0.4,
    tx = 0,
    ty = ey,
    tz = 0;
  if (AIM.on) {
    const S3 = muzzleCheck(aimRay(0, w.rng)),
      m0 = muzzlePos(camA + AIM.ry, AIM.p + AIM.rp);
    let dx = S3.x - m0.x,
      dy = S3.y - m0.y,
      dz = S3.z - m0.z;
    const l = Math.hypot(dx, dy, dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
    face = camA + AIM.ry;
    player.rotation.y = face;
    AIM.last = [S3];
    rocketSpawn(w, m0.x, m0.y, m0.z, dx * 48, dy * 48, dz * 48);
    return;
  }
  for (const q of enemies
    .filter((e) => !e.dead && !e.civ)
    .concat(cars.filter((c) => !c.dead && c !== inCar))) {
    const g = q.g.position,
      dx = g.x - o.x,
      dz = g.z - o.z,
      d = Math.hypot(dx, dz),
      a = Math.abs(wrap(Math.atan2(dx, dz) - face));
    if (a < ba && d < w.rng && d > 4) {
      ba = a;
      best = q;
    }
  }
  if (best) {
    tx = best.g.position.x;
    tz = best.g.position.z;
    ty = best.g.position.y + 1.2;
    face = Math.atan2(tx - o.x, tz - o.z);
    player.rotation.y = face;
  }
  const dx = Math.sin(face),
    dz = Math.cos(face),
    d = best ? Math.hypot(tx - o.x, tz - o.z) : 1;
  rocketSpawn(
    w,
    o.x + dx * 1.2,
    ey,
    o.z + dz * 1.2,
    dx * 48,
    best ? ((ty - ey) / d) * 48 : 0,
    dz * 48,
  );
}
function rocketSpawn(t, o, e, n, a, s, r) {
  const i = player.position,
    c = new THREE.Mesh(rkG, rkM),
    l = { m: c, x: o, y: e, z: n, vx: a, vy: s, vz: r, l: 0, rng: t.rng };
  (c.position.set(o, e, n),
    c.rotation.set(
      -Math.atan2(s, Math.hypot(a, r)),
      Math.atan2(a, r),
      0,
      "YXZ",
    ),
    scene.add(c),
    ROCKETS.push(l),
    (shake = Math.max(shake, 0.3)),
    INTERIORS.shot(),
    shotFired(i.x, i.z),
    FOES.hear(i.x, i.z, 55, "shot"),
    scare(i.x, i.z, 45, "shot"),
    sfxShot(5));
}
function rocketHit(r) {
  for (const b of bxs(r.x, r.z))
    if (
      r.y < b.h &&
      (b.y0 === undefined || r.y > b.y0) &&
      r.x > b.x0 &&
      r.x < b.x1 &&
      r.z > b.z0 &&
      r.z < b.z1
    )
      return {};
  if (r.y < (water(r.x, r.z) ? WY : 0)) return {};
  for (const e of enemies)
    if (
      !e.dead &&
      Math.hypot(e.g.position.x - r.x, e.g.position.z - r.z) < 1.5 &&
      Math.abs(e.g.position.y + 1.1 - r.y) < 1.6
    )
      return { e };
  for (const c of cars)
    if (
      !c.dead &&
      c !== inCar &&
      Math.hypot(c.g.position.x - r.x, c.g.position.z - r.z) < 2.4 &&
      Math.abs(c.g.position.y + 1.1 - r.y) < 2
    )
      return { c };
  for (const q of BOATS)
    if (
      !q.dead &&
      Math.hypot(q.g.position.x - r.x, q.g.position.z - r.z) < q.T.w + 1.2 &&
      Math.abs(q.g.position.y + 1 - r.y) < 2.4
    )
      return { q };
  return null;
}
function rocketUpdate(dt) {
  for (let i = ROCKETS.length - 1; i >= 0; i--) {
    const r = ROCKETS[i];
    let hit = null;
    const n = Math.max(1, Math.ceil((48 * dt) / 0.5));
    for (let s = 0; s < n && !hit; s++) {
      r.x += (r.vx * dt) / n;
      r.y += (r.vy * dt) / n;
      r.z += (r.vz * dt) / n;
      r.l += (48 * dt) / n;
      hit = rocketHit(r);
      if (!hit && r.l > r.rng) hit = {};
    }
    r.m.position.set(r.x, r.y, r.z);
    if (Math.random() < dt * 50)
      puff(r.x, r.y, r.z, R(), R() + 0.5, R(), 0.5, "s", 1.1);
    if (hit) {
      scene.remove(r.m);
      ROCKETS.splice(i, 1);
      const src = { byP: tm };
      if (hit.c) {
        const c = hit.c;
        c.byP = tm;
        if (c.cop) reportCop(c, r.x, r.z);
        carDmg(c, 140);
      }
      if (hit.q) {
        const q = hit.q;
        q.byP = tm;
        if (q.police) reportCop(q, r.x, r.z);
        boatDmg(q, 140);
      }
      boom(r.x, r.z, src);
    }
  }
}
function clearRockets() {
  for (const r of ROCKETS) scene.remove(r.m);
  ROCKETS.length = 0;
}
// ---------- v7: apuntado con mira, retroceso y disparo hacia la mira ----------
const AIM = {
    on: !1,
    k: 0,
    p: 0,
    rp: 0,
    ry: 0,
    bloom: 0,
    mb: 0,
    tch: !1,
    hot: "",
    hotT: 0,
    fireT: 0,
    hitT: 0,
    killT: 0,
    hid: !1,
    warned: !1,
    gap: -1,
    cls: null,
  },
  aimHeld = () =>
    !!(2 & AIM.mb) || !!k.KeyK || (PAD.on && PAD.lt > 0.35) || AIM.tch,
  armed = () => !!OWN[cur] && !WP[cur].melee;
function aimAllowed() {
  return !(
    !(hp > 0) ||
    DEATH.on ||
    inCar ||
    inBoat ||
    PS.heli ||
    PS.lad ||
    PLACE.safe() ||
    PS.hang ||
    PS.climb
  );
}
function aimSet(on) {
  if (on === AIM.on) return;
  AIM.on = on;
  if (on) {
    AIM.p = clamp(-CF.pitch * 0.7, -0.4, 0.45);
    AIM.rp = AIM.ry = 0;
    AIM.bloom = 0;
    if (drag) {
      drag.shot = true;
    }
  } else {
    camA += AIM.ry;
    CF.pitch = clamp(-AIM.p * 0.45, -0.45, 0.7);
    AIM.rp = AIM.ry = 0;
    dragT = Math.max(dragT, 1.6);
    if (document.pointerLockElement === c && !(AIM.mb & 2))
      document.exitPointerLock();
  }
}
function aimClear() {
  AIM.mb = 0;
  AIM.tch = false;
  aimSet(false);
  AIM.k = 0;
  if (AIM.hid) {
    AIM.hid = false;
    if (!inCar && !inBoat && !PS.heli) player.visible = true;
  }
  if (document.pointerLockElement === c) document.exitPointerLock();
  crossUpdate();
}
function aimUpdate(t) {
  const o = aimHeld(),
    e = aimAllowed();
  (o && e && !armed()
    ? AIM.warned ||
      ((AIM.warned = !0),
      msg(
        "Manos vacías: saca un arma para apuntar (" +
          (document.body.classList.contains("tc")
            ? "botón ARMA"
            : PAD.on && PAD.last
              ? "LB / RB"
              : "teclas 1-6") +
          ")",
        1800,
      ))
    : o || (AIM.warned = !1),
    !AIM.tch || (e && armed()) || (AIM.tch = !1),
    aimSet(o && e && armed()),
    (AIM.k += ((AIM.on ? 1 : 0) - AIM.k) * Math.min(1, (AIM.on ? 15 : 12) * t)),
    !AIM.on && AIM.k < 0.01 && (AIM.k = 0));
  const n = Math.exp(-7.5 * t);
  ((AIM.rp *= n),
    (AIM.ry *= n),
    (AIM.bloom *= Math.exp(-5 * t)),
    (AIM.fireT -= t),
    (AIM.hitT -= t),
    (AIM.killT -= t),
    AIM.on && PS.swim && (face = camA + AIM.ry),
    AIM.on && 1 & AIM.mb && fire());
  const a = $("taim");
  a &&
    a.classList.contains("on") !== AIM.tch &&
    a.classList.toggle("on", AIM.tch);
}
// ¿hay materia sólida en este punto? (usa las mismas cajas de colisión que el resto del juego)
function solidAt(x, y, z) {
  for (const b of bxs(x, z))
    if (
      y < b.h &&
      (b.y0 === undefined || y > b.y0) &&
      x > b.x0 &&
      x < b.x1 &&
      z > b.z0 &&
      z < b.z1
    )
      return true;
  return false;
}
function freeLen(x, y, z, dx, dy, dz, max) {
  for (let t = 0.15; t <= max + 0.2; t += 0.15)
    if (solidAt(x + dx * t, y + dy * t, z + dz * t))
      return Math.max(0, Math.min(max, t - 0.35));
  return max;
}
// primer muro o suelo a lo largo de un rayo 3D (afina el punto de impacto)
function rayStatic(o, d, t0, t1) {
  const hit = (t) => {
    const x = o.x + d.x * t,
      y = o.y + d.y * t,
      z = o.z + d.z * t;
    return y < WY || (y < -0.02 && !water(x, z)) || solidAt(x, y, z);
  };
  for (let t = t0; t < t1; t += 0.3)
    if (hit(t)) {
      let a = Math.max(t0, t - 0.3),
        b = t;
      for (let i = 0; i < 4; i++) {
        const m = (a + b) / 2;
        if (hit(m)) b = m;
        else a = m;
      }
      return b;
    }
  return t1;
}
function rayCyl(o, d, cx, cz, r, y0, y1) {
  const ox = o.x - cx,
    oz = o.z - cz,
    A = d.x * d.x + d.z * d.z;
  if (A < 1e-6) return -1;
  const B = ox * d.x + oz * d.z,
    D = B * B - A * (ox * ox + oz * oz - r * r);
  if (D < 0) return -1;
  const s = Math.sqrt(D);
  let a = (-B - s) / A,
    b = (-B + s) / A;
  if (Math.abs(d.y) > 1e-6) {
    let u = (y0 - o.y) / d.y,
      v = (y1 - o.y) / d.y;
    if (u > v) {
      const w = u;
      u = v;
      v = w;
    }
    a = Math.max(a, u);
    b = Math.min(b, v);
  } else if (o.y < y0 || o.y > y1) return -1;
  return b < a || b < 0 ? -1 : Math.max(0, a);
}
function rayBox(o, d, cx, cz, h, hw, y0, y1, hl) {
  const ch = Math.cos(h),
    sh = Math.sin(h),
    ox = o.x - cx,
    oz = o.z - cz;
  let a = 0,
    b = 1e9;
  for (const [p, v, lo, hi] of [
    [ox * ch - oz * sh, d.x * ch - d.z * sh, -hw, hw],
    [o.y, d.y, y0, y1],
    [ox * sh + oz * ch, d.x * sh + d.z * ch, -hl, hl],
  ]) {
    if (Math.abs(v) < 1e-7) {
      if (p < lo || p > hi) return -1;
      continue;
    }
    let u = (lo - p) / v,
      w = (hi - p) / v;
    if (u > w) {
      const s = u;
      u = w;
      w = s;
    }
    if (u > a) a = u;
    if (w < b) b = w;
    if (a > b) return -1;
  }
  return a;
}
function rayActors(o, d, t0, t1) {
  const R2 = { t: t1, hit: null, kind: "" },
    take = (t, h, k2) => {
      if (t >= t0 && t < R2.t) {
        R2.t = t;
        R2.hit = h;
        R2.kind = k2;
      }
    },
    far = (q) => Math.abs(q.x - o.x) > t1 + 4 || Math.abs(q.z - o.z) > t1 + 4;
  for (const e of enemies) {
    if (e.dead || far(e.g.position)) continue;
    const q = e.g.position;
    take(rayCyl(o, d, q.x, q.z, 0.6, q.y, q.y + 2.2), e, "e");
  }
  for (const c2 of cars) {
    if (c2 === inCar || far(c2.g.position)) continue;
    const q = c2.g.position;
    take(
      rayBox(
        o,
        d,
        q.x,
        q.z,
        c2.h + (c2.spin || 0),
        c2.moto ? 0.5 : 1.15,
        c2.y + 0.15,
        c2.y + (c2.ty == "van" ? 2.55 : c2.moto ? 2.3 : 1.85),
        c2.moto ? 1.4 : 2.2,
      ),
      c2,
      "c",
    );
  }
  for (const b of BOATS) {
    if (b.dead || b === inBoat || far(b.g.position)) continue;
    const q = b.g.position;
    take(rayCyl(o, d, q.x, q.z, b.T.w + 0.45, q.y - 0.15, q.y + 1.9), b, "b");
  }
  return R2;
}
// rayo que sale de la cámara y pasa exactamente por el centro de la pantalla
const _cd = new THREE.Vector3(),
  _cr = new THREE.Vector3(),
  _cu = new THREE.Vector3();
function aimRay(spread, rng) {
  const o = cam.position.clone();
  cam.getWorldDirection(_cd);
  const d = _cd.clone();
  if (spread > 0) {
    _cr.crossVectors(d, cam.up).normalize();
    _cu.crossVectors(_cr, d);
    const r = Math.sqrt(Math.random()) * spread * 0.5,
      a = Math.random() * 6.2832;
    d.addScaledVector(_cr, Math.cos(a) * r)
      .addScaledVector(_cu, Math.sin(a) * r)
      .normalize();
  }
  const p = player.position,
    t0 = Math.max(
      0.2,
      (p.x - o.x) * d.x + (p.y + 1.6 - o.y) * d.y + (p.z - o.z) * d.z + 0.25,
    );
  const A = rayActors(o, d, t0, t0 + rng),
    tw = rayStatic(o, d, t0, A.t);
  const t = Math.min(tw, A.t),
    wall = tw < A.t - 1e-3;
  return {
    o,
    d,
    t,
    x: o.x + d.x * t,
    y: o.y + d.y * t,
    z: o.z + d.z * t,
    hit: wall ? null : A.hit,
    kind: wall ? "" : A.kind,
  };
}
// la bala sale del arma hacia ese punto: si el personaje está tras una cobertura, la cobertura la detiene
function muzzleCheck(R3) {
  const p = player.position,
    cx = p.x,
    cy = p.y + (PS.swim ? 1.55 : 1.72),
    cz = p.z,
    dx = R3.x - cx,
    dy = R3.y - cy,
    dz = R3.z - cz,
    l = Math.hypot(dx, dy, dz) || 1,
    d = { x: dx / l, y: dy / l, z: dz / l };
  const t = rayStatic({ x: cx, y: cy, z: cz }, d, 0.3, Math.max(0.3, l - 0.45));
  if (t < l - 0.5) {
    R3.x = cx + d.x * t;
    R3.y = cy + d.y * t;
    R3.z = cz + d.z * t;
    R3.hit = null;
    R3.kind = "";
    R3.blocked = true;
  }
  return R3;
}
function muzzlePos(yaw, pitch) {
  const p = player.position,
    fx = Math.sin(yaw),
    fz = Math.cos(yaw),
    cp = Math.cos(pitch);
  const m = {
    x: p.x + fx * 0.98 * cp + fz * 0.38,
    y: p.y + (PS.swim ? 1.5 : 1.62) + Math.sin(pitch) * 0.98,
    z: p.z + fz * 0.98 * cp - fx * 0.38,
  };
  if (solidAt(m.x, m.y, m.z)) {
    m.x = p.x;
    m.z = p.z;
  }
  return m;
}
function aimSpreadNow(w) {
  const moving = Math.hypot(PS.vx, PS.vz) > 1.2,
    air = !PS.gr && !PS.swim;
  return (
    w.aspr +
    AIM.bloom * (w.pel > 1 ? 0.35 : w.scope ? 0.15 : 1) +
    (moving ? w.aspr * 0.4 + (w.scope ? 0.012 : 0.012) : 0) +
    (air ? w.spr * 0.5 + 0.02 : 0) +
    (PS.swim ? w.spr * 0.25 : 0)
  );
}
const falloff = (t, o) =>
  t.fall
    ? 1 - clamp((o - t.fall[0]) / (t.rng - t.fall[0]), 0, 1) * (1 - t.fall[1])
    : 1;
function recoil(w) {
  const i = WP.indexOf(w);
  AIM.bloom = Math.min(w.pel > 1 ? 0.07 : 0.075, AIM.bloom + w.blm);
  AIM.fireT = 0.09;
  PS.kick = Math.min(0.55, (PS.kick || 0) + w.kick * 4.2);
  if (AIM.on) {
    AIM.rp += w.kick * (0.85 + Math.random() * 0.3);
    AIM.ry += R() * w.kick * 0.6;
  }
  shake = Math.max(shake, [0.07, 0.045, 0.28, 0.08, 0.3, 0.34][i] || 0.05);
}
// efectos del impacto: los mismos daños, delitos y recompensas de siempre
function applyHit(S3, dmg, air, from, first) {
  const hit = S3.hit,
    hx = S3.x,
    hz = S3.z;
  if (!hit) {
    if (first && S3.t !== undefined) {
      for (let i = 0; i < 3; i++)
        puff(
          hx,
          S3.y,
          hz,
          R() * 3,
          Math.random() * 2.5,
          R() * 3,
          0.35,
          S3.y < WY + 0.1 ? "w" : "s",
          0.55,
        );
    }
    return;
  }
  sparks(hx, hz, 2);
  if (first) sfxImpact(S3.kind == "e" ? "body" : "car");
  AIM.hitT = 0.13;
  if (!AIM.scored) {
    AIM.scored = true;
    PROG.stats.hits++;
  }
  if (S3.kind == "b") {
    const wd = hit.dead;
    hit.byP = tm;
    const wasP = hit.police;
    boatDmg(hit, dmg * 0.6);
    if (wasP) reportCop(hit, hx, hz);
    if (!wd && hit.dead) {
      AIM.killT = 0.25;
      if (!hit.wasPol) {
        money += 60;
        flt("¡Embarcación destruida! +$60", hx, 3, hz, "#ffd33d");
        if (air) comboCd("Demolición aérea", 30, 4);
      }
    }
  } else if (S3.kind == "c") {
    const wd = hit.dead;
    hit.byP = tm;
    if (hit.cop && !wd) reportCop(hit, hx, hz);
    carDmg(hit, dmg * 0.6);
    hit.pan = 4;
    if (!wd && hit.dead) {
      AIM.killT = 0.25;
      if (!hit.cop) {
        money += 60;
        flt(
          "¡Coche destruido! +$60",
          hit.g.position.x,
          4,
          hit.g.position.z,
          "#ffd33d",
        );
        if (air) combo("Demolición aérea", 30);
      }
    }
  } else {
    if (hit.dead) return;
    hit.hp -= dmg * (air ? 1.25 : 1);
    const foe = !hit.civ;
    if (foe && !hit.pol) provoke(hit, from.x, from.z, 24);
    if (air && foe && !PS.hitJ) {
      PS.hitJ = true;
      combo("Tiro aéreo", 15);
    }
    if (hit.hp <= 0 && !hit.dead) {
      AIM.killT = 0.25;
      killEnemy(hit, false);
      if (foe) {
        if (air) combo("¡Abatido en el aire!", 40);
        else if (tm - PS.landT < 1.2) combo("Aterrizaje letal", 25);
      }
    } else if (!hit.dead && dmg > 9) {
      const q = hit.g.position,
        l = Math.hypot(q.x - from.x, q.z - from.z) || 1;
      if (tm > (hit.flinch || 0)) {
        hit.flinch = tm + 0.5;
        stumble(hit, (q.x - from.x) / l, (q.z - from.z) / l, 2.2);
      }
    }
  }
}
function shotExtras(t, o, e, n) {
  const a = player.position;
  (puff(
    o.x,
    o.y,
    o.z,
    3 * e,
    0,
    3 * n,
    0.07,
    "f",
    2 == cur ? 2.2 : 4 == cur ? 1.9 : 1.5,
  ),
    puff(
      a.x + 0.56 * n,
      a.y + 1.68,
      a.z - 0.56 * e,
      n * (2 + 2 * Math.random()),
      2.5 + 2 * Math.random(),
      -e * (2 + 2 * Math.random()),
      0.55,
      "b",
      0.5,
    ),
    sfxCasing(2 == cur),
    INTERIORS.shot(),
    shotFired(a.x, a.z),
    FOES.hear(a.x, a.z, 38, "shot"),
    scare(a.x, a.z, 45, "shot"),
    sfxShot(cur));
}
// disparo apuntando: va donde indica la mira
function fireAimed(w) {
  const o = player.position,
    air = !PS.gr && !PS.swim;
  aimT = 0.3;
  face = camA + AIM.ry;
  player.rotation.y = face;
  const sp = aimSpreadNow(w),
    pitch = clamp(AIM.p + AIM.rp, -0.8, 1),
    m = muzzlePos(face, pitch);
  AIM.last = [];
  for (let i = 0; i < w.pel; i++) {
    const S3 = muzzleCheck(aimRay(sp, w.rng));
    if (
      air &&
      i == 0 &&
      S3.kind == "e" &&
      !S3.hit.civ &&
      !btOn &&
      !tired &&
      stamina > 8
    ) {
      btOn = true;
      tone(520, 110, 0.35, "sine", 0.1);
    }
    applyHit(
      S3,
      w.dmg * falloff(w, Math.hypot(S3.x - o.x, S3.z - o.z)),
      air,
      o,
      i < 3,
    );
    AIM.last.push(S3);
    tracer(m.x, m.z, S3.x, S3.z, 0xffe08a, m.y, S3.y);
    tutShot(m.x, m.y, m.z, S3.x, S3.y, S3.z);
  }
  shotExtras(w, m, Math.sin(face), Math.cos(face));
  recoil(w);
}
// pose de la cámara por encima del hombro (mira telescópica: a la altura de los ojos)
const _ac = new THREE.Vector3(),
  _ap = new THREE.Vector3(),
  _aq = new THREE.Quaternion();
function aimCam(rdt) {
  if (AIM.k <= 0) {
    if (AIM.hid) {
      AIM.hid = false;
      if (!inCar && !inBoat && !PS.heli) player.visible = true;
    }
    return;
  }
  const w = WP[cur],
    sc = !!w.scope,
    p = player.position,
    yaw = camA + AIM.ry,
    pit = clamp(AIM.p + AIM.rp, -0.8, 1),
    cp = Math.cos(pit),
    fx = Math.sin(yaw) * cp,
    fy = Math.sin(pit),
    fz = Math.cos(yaw) * cp,
    rx = -Math.cos(yaw),
    rz = Math.sin(yaw);
  const hy = p.y + (PS.swim ? 1.8 : 1.98),
    side = sc ? 0 : freeLen(p.x, hy, p.z, -rx, 0, -rz, 0.92),
    px = p.x - rx * side,
    pz = p.z - rz * side,
    py = hy + (sc ? 0 : 0.34),
    D = sc ? 0 : freeLen(px, py, pz, -fx, -fy, -fz, 3.8);
  const cx = px - fx * D,
    cz = pz - fz * D;
  _ac.set(cx, Math.max(py - fy * D, (water(cx, cz) ? WY : 0) + 0.35), cz);
  _ap.copy(cam.position);
  _aq.copy(cam.quaternion);
  cam.position.copy(_ac);
  cam.lookAt(_ac.x + fx, _ac.y + fy, _ac.z + fz);
  cam.position.lerpVectors(_ap, _ac, AIM.k);
  _aq.slerp(cam.quaternion, AIM.k);
  cam.quaternion.copy(_aq);
  if (shake > 0) {
    cam.position.x += R() * shake * 0.12;
    cam.position.y += R() * shake * 0.12;
  }
  const hide = AIM.on && AIM.k > 0.6 && (sc || D < 1.1);
  if (hide) {
    player.visible = false;
    AIM.hid = true;
  } else if (AIM.hid) {
    AIM.hid = false;
    if (!inCar && !inBoat && !PS.heli) player.visible = true;
  }
  cam.updateMatrixWorld();
}
// mira: punto central y cuatro líneas que se abren con la dispersión y el retroceso
function crossUpdate() {
  const el = $("xh"),
    show = AIM.on && AIM.k > 0.55 && hp > 0,
    w = WP[cur];
  if (!show) {
    if (AIM.cls !== "") {
      AIM.cls = "";
      el.className = "";
      document.body.classList.remove("aiming");
    }
    AIM.hot = "";
    return;
  }
  if (--AIM.hotT <= 0) {
    AIM.hotT = 4;
    const S3 = aimRay(0, w.rng);
    AIM.hot =
      S3.kind == "e" ? (S3.hit.civ ? "civ" : "foe") : S3.kind ? "obj" : "";
  }
  const cls =
    "on" +
    (w.scope ? " scope" : "") +
    (WP[cur].rocket ? " rk" : "") +
    (AIM.fireT > 0 ? " fire" : "") +
    (AIM.hot == "foe" ? " hot" : AIM.hot == "civ" ? " civ" : "") +
    (AIM.hitT > 0 ? " hit" : "") +
    (AIM.killT > 0 ? " kill" : "");
  if (AIM.cls !== cls) {
    AIM.cls = cls;
    el.className = cls;
    document.body.classList.add("aiming");
  }
  const pxr = innerHeight / 2 / Math.tan((cam.fov * Math.PI) / 360),
    gap = Math.round(
      clamp(aimSpreadNow(w) * 0.5 * pxr + 3 + AIM.bloom * pxr * 0.35, 4, 90),
    );
  if (AIM.gap !== gap) {
    AIM.gap = gap;
    el.style.setProperty("--g", gap + "px");
  }
}
// ---------- v6: mando externo (Gamepad API, disposición estándar tipo Xbox) ----------
const PAD = {
  on: !1,
  last: !1,
  mx: 0,
  my: 0,
  rx: 0,
  ry: 0,
  lt: 0,
  rt: 0,
  prev: [],
  held: new Set(),
  rep: 0,
  focus: null,
};
// zona muerta radial: descarta la deriva del stick y reescala el resto de 0 a 1
function padDZ(x, y, d = 0.18) {
  const m = Math.hypot(x, y);
  if (m < d) return [0, 0];
  const s = Math.min(1, (m - d) / (1 - d)) / m;
  return [x * s, y * s];
}
const padTrig = (t) => (t < 0.08 ? 0 : Math.min(1, (t - 0.08) / 0.9));
function padAxis() {
  const veh = inCar || (inBoat && !inBoat.air),
    st = Math.sign(PAD.mx) * Math.pow(Math.abs(PAD.mx), 1.25);
  if (veh) {
    const f = PAD.rt - PAD.lt;
    return [Math.abs(f) < 0.04 ? 0 : f, st];
  }
  let f = -PAD.my;
  if (PS.heli && PAD.rt > f) f = PAD.rt;
  return [f, PAD.mx];
}
// teclas virtuales: el mando solo suelta lo que él mismo pulsó, así no estorba al teclado ni al táctil
function padHold(code, on) {
  if (on) {
    PAD.held.add(code);
    k[code] = true;
  } else if (PAD.held.has(code)) {
    PAD.held.delete(code);
    k[code] = false;
  }
}
function padUnhold() {
  for (const c2 of [...PAD.held]) padHold(c2, false);
}
function padRelease() {
  padUnhold();
  PAD.mx = PAD.my = PAD.rx = PAD.ry = PAD.lt = PAD.rt = 0;
}
function padUse() {
  if (!PAD.last) {
    PAD.last = true;
  }
  document.body.classList.add("pad");
}
function padPoll(t) {
  if (!navigator.getGamepads) return;
  let o = null;
  for (const t of navigator.getGamepads())
    t &&
      t.connected &&
      (!o || ("standard" == t.mapping && "standard" != o.mapping)) &&
      (o = t);
  if (!o)
    return void (
      PAD.on &&
      ((PAD.on = PAD.last = !1),
      (PAD.prev = []),
      padRelease(),
      padClearFocus(),
      document.body.classList.remove("pad"),
      msg("Mando desconectado · sigue con teclado o táctil", 2600))
    );
  PAD.on ||
    ((PAD.on = !0),
    (PAD.prev = []),
    msg("Mando conectado · botón Menú: ajustes y controles", 3200));
  const e = o.buttons,
    n = (t) => (e[t] ? e[t].value : 0),
    a = e.map((t, o) =>
      ((t) =>
        !(
          !e[t] ||
          !(e[t].pressed || e[t].value > (6 == t || 7 == t ? 0.35 : 0.5))
        ))(o),
    ),
    s = (t) => a[t] && !PAD.prev[t],
    r = (t) => o.axes[t] || 0;
  if (
    (([PAD.mx, PAD.my] = padDZ(r(0), r(1))),
    ([PAD.rx, PAD.ry] = padDZ(r(2), r(3), 0.2)),
    (PAD.lt = padTrig(n(6))),
    (PAD.rt = padTrig(n(7))),
    (PAD.mx ||
      PAD.my ||
      PAD.rx ||
      PAD.ry ||
      PAD.lt ||
      PAD.rt ||
      a.some((t) => t)) &&
      padUse(),
    document.body.classList.contains("pad"))
  ) {
    if (
      (PAD.last || document.body.classList.remove("pad"), DEATH.on || hp <= 0)
    )
      (padRelease(), (s(0) || s(9)) && deathSkip());
    else if (mapOpen) (padUnhold(), padMap(o, t, s));
    else if (cfgOpen || APP.inMenu) (padUnhold(), padMenu(t, s, a)); /* [APP] */
    else if (askOpen() && (s(0) || s(1))) (padRelease(), tutAnswer(s(0)));
    else {
      padClearFocus();
      const o = !(!inCar && !inBoat),
        e = !!PS.heli,
        n = !o && !e;
      (padHold("Space", a[0] || (!n && a[5])),
        padHold(
          "ShiftLeft",
          a[1] || (n && a[10]) || (o && a[2]) || (e && a[6]),
        ),
        padHold("KeyC", n && a[7]),
        padHold("KeyV", o && a[4]),
        (PAD.rx || PAD.ry) && camLook(2.9 * -PAD.rx * t, 1.7 * PAD.ry * t),
        !n ||
          !a[7] ||
          AIM.on ||
          PAD.mx ||
          PAD.my ||
          ((face = camA), (player.rotation.y = face)),
        s(0) && queueJump(),
        s(3) && toggleCar(),
        s(2) && n && (CONTEXT.act() || !AMMO.reload()) && tryMission(),
        s(7) && n && fire(),
        n && (s(4) || s(14)) && cycleWeapon(-1),
        n && (s(5) || s(15)) && cycleWeapon(1),
        s(12) && tryMission(),
        s(13) && n && setWeapon(HANDS),
        s(11) && camReset(),
        s(8) ? openMap() : s(9) && openCfg());
    }
    PAD.prev = a;
  } else PAD.prev = a;
}
function padMap(g, rdt, down) {
  if (PAD.mx || PAD.my) {
    BM.x -= (PAD.mx * 760 * bdpr * rdt) / BM.s;
    BM.z -= (PAD.my * 760 * bdpr * rdt) / BM.s;
    bmClamp();
    drawBigMap();
  }
  const zf = PAD.rt - PAD.lt - PAD.ry;
  if (Math.abs(zf) > 0.05) bmZoom(Math.exp(zf * 1.6 * rdt));
  if (down(0)) bmTap(bmc.width / 2, bmc.height / 2);
  if (down(2)) {
    clearDest();
    drawBigMap();
    bmInfo();
  }
  if (down(3)) {
    const P = pp();
    BM.x = P.x;
    BM.z = P.z;
    drawBigMap();
  }
  if (down(1) || down(8) || down(9)) closeMap();
}
const padItems = () =>
  [
    ...document.querySelectorAll(
      APP.inMenu && !cfgOpen ? "#menu button" : "#cfg button,#cfg input" /* [APP] */,
    ),
  ].filter(
    (t) => t.offsetParent,
  );
function padClearFocus() {
  if (PAD.focus) {
    PAD.focus.classList.remove("gpf");
    PAD.focus = null;
  }
}
function padMenu(rdt, down, now) {
  const L = padItems();
  if (!L.length) return;
  if (!L.includes(PAD.focus)) {
    padClearFocus();
    PAD.focus = L[0];
  }
  const dx =
      (now[15] || PAD.mx > 0.6 ? 1 : 0) - (now[14] || PAD.mx < -0.6 ? 1 : 0),
    dy = (now[13] || PAD.my > 0.6 ? 1 : 0) - (now[12] || PAD.my < -0.6 ? 1 : 0);
  PAD.rep -= rdt;
  if (!dx && !dy) PAD.rep = 0;
  else if (PAD.rep <= 0) {
    PAD.rep = 0.22;
    let nx = PAD.focus;
    if (dx) nx = L[(L.indexOf(PAD.focus) + dx + L.length) % L.length];
    else {
      const a = PAD.focus.getBoundingClientRect(),
        cx = a.left + a.width / 2;
      let bd = 1e9;
      for (const el of L) {
        const r = el.getBoundingClientRect(),
          gap = (r.top - a.top) * dy;
        if (gap < 8) continue;
        const sc = gap * 10 + Math.abs(r.left + r.width / 2 - cx);
        if (sc < bd) {
          bd = sc;
          nx = el;
        }
      }
    }
    PAD.focus.classList.remove("gpf");
    PAD.focus = nx;
    if (nx.scrollIntoView) nx.scrollIntoView({ block: "nearest" });
  }
  PAD.focus.classList.add("gpf");
  if (down(0)) {
    if (PAD.focus.id == "code") PAD.focus.focus();
    else PAD.focus.click();
  } else if (down(1) || down(9)) {
    padClearFocus();
    if (WARD.on && down(1)) {
      leaveWard();
      refreshCfg();
    } else closeCfg();
  }
}
/* traduce una pista de teclado a los botones táctiles visibles en ese momento */
function touchTip(t) {
  if (!t) return t;
  // al volante los botones ya dicen qué hacen
  if (t.includes("Espacio: derrape · Shift: nitro")) return "";
  if (t.startsWith("Shift: turbo")) return "En el aire: joystick = trucos";
  if (t.includes("W/S: avanzar · A/D: girar")) return "Joystick: volar y girar";
  return t
    .replace("Pulsa F", () => "Toca " + CONTEXT.useLabel())
    .replace("Pulsa G", () => "Toca " + CONTEXT.actLabel())
    .replace("A/D: gira", "joystick: gira")
    .replace("W/S: trepar", "Joystick: trepar")
    .replace("Shift:", "SPRINT:")
    .replace(/Espacio/g, "SALTO");
}
function padTip(t) {
  return t
    .replace(
      "Espacio: derrape · Shift: nitro · F: bajar",
      "RT/LT: acelerar/frenar · A: derrape · X: nitro · Y: bajar",
    )
    .replace(
      "Shift: turbo · Espacio: saltar (rápido) o frenar · F: bajar · en el aire: A/D, W/S y Shift = trucos",
      "X: turbo · A: saltar o frenar · Y: bajar · en el aire: stick y B = trucos",
    )
    .replace("W/S: avanzar · A/D: girar", "stick: volar")
    .replace("A/D: gira", "stick: gira")
    .replace("W/S: trepar", "stick: trepar")
    .replace("Pulsa F", "Pulsa Y")
    .replace("Pulsa G", "Pulsa cruceta ↑")
    .replace("F: bajar", "Y: bajar")
    .replace("Shift: bajar", "B o LT: bajar")
    .replace("Shift:", "B:")
    .replace(/Espacio/g, "A");
}
// ---------- v6: código secreto, trucos y herramientas de prueba ----------
// acepta "Cacahuate" sin importar mayúsculas, acentos ni espacios
const CHEAT = { on: !1 },
  normCode = (t) =>
    String(t)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/\s+/g, "");
function applyCode() {
  const t = $("code");
  if (normCode(t.value) !== normCode("Cacahuate"))
    return (
      ($("codemsg").className = ""),
      void ($("codemsg").textContent = t.value.trim()
        ? "Código incorrecto"
        : "Escribe un código")
    );
  ((t.value = ""), t.blur(), closeCfg(), cheatOn());
}
function cheatOn() {
  ((CHEAT.on = !0),
    (SAVE.cheated = !0),
    document.body.classList.add("cheat"),
    (heat = 0),
    (WANT.pend.length = 0),
    cheatTick(),
    banner(
      "¡CACAHUATE!",
      "Todas las armas · invencible · sin límites",
      "#ffd33d",
    ),
    later(1800, () => {
      CHEAT.on &&
        msg(
          "TRUCOS ACTIVADOS · en Ajustes tienes herramientas de prueba",
          3600,
        );
    }),
    later(120, () => sfx([523, 659, 784, 1047, 1319])));
}
function cheatTick() {
  if (!CHEAT.on || hp <= 0) return;
  hp = 100;
  stamina = 100;
  tired = false;
  nitro = 100;
  PS.fuel = 100;
  money = Math.max(money, 999999);
  for (let i = 0; i < WP.length; i++) {
    OWN[i] = true;
    AM[i] = Infinity;
  }
  if (inCar && !inCar.dead) inCar.hp = 100;
  if (inBoat && !inBoat.dead) inBoat.hp = inBoat.T.hp;
}
function cheatOff() {
  if (!CHEAT.on) return;
  CHEAT.on = false;
  document.body.classList.remove("cheat");
  for (let i = 1; i <= 5; i++) AM[i] = WP[i].give;
  msg("Trucos apagados · conservas las armas y el dinero", 2600);
}
function warpOut() {
  if (mis) endMission(false);
  leaveRoom();
  if (PS.heli) {
    PS.heli = false;
    heliPlace();
  }
  inCar = null;
  inBoat = null;
  player.visible = true;
  player.quaternion.identity();
  resetPS(0);
  CF.pitch = 0;
  CF.zoom = 1;
  CF.lift = 0;
  CF.pull = 1;
  PS.cc = 1;
}
function testTool(t) {
  if (!(hp <= 0))
    if ("wanted" == t)
      ((heat = 0),
        (stars = 0),
        (prevStars = 0),
        (WANT.pend.length = 0),
        msg("Búsqueda eliminada", 1400));
    else if ("off" == t) cheatOff();
    else if ("die" == t) (cheatOff(), hurt(999));
    else if ("lake" == t)
      (warpOut(),
        player.position.set(LAG.x + 49, 0, LAG.z + 4),
        pushOut(player.position, 0.6, 0),
        (face = camA = -1.75),
        (player.rotation.y = face),
        msg("Laguna Neón: el lanzacohetes está en la isla", 3e3));
    else if ("ramp" == t) {
      warpOut();
      const t = RP[0],
        o = mkCar(16728193, t.x, t.z - 42, 0, { ty: "sport" });
      ((inCar = o),
        (player.visible = !1),
        player.position.copy(o.g.position),
        (camA = 0),
        msg("Acelera de frente: la rampa se despliega sola", 3200));
    } else if ("wramp" == t) {
      const t = BOATS.find(
          (t) => "moto" == t.ty && !t.ai && !t.police && !t.dead,
        ),
        o = KICK[0];
      if (!t || !o) return void msg("No quedan motos de agua libres", 1600);
      (warpOut(),
        t.g.position.set(
          o.x - 20 * Math.sin(o.h),
          WY,
          o.z - 20 * Math.cos(o.h),
        ),
        (t.h = o.h),
        (t.vx = t.vz = 0),
        (t.air = !1),
        (t.ay = 0),
        player.position.copy(t.g.position),
        boardBoat(t),
        msg("Acelera hacia la rampa naranja", 3e3));
    }
}
function refreshInv() {
  const t = $("inv");
  if (!t.querySelector("button"))
    for (const o of WORDER) {
      const e = document.createElement("button");
      ((e.dataset.wp = o),
        t.appendChild(e),
        e.addEventListener("click", () => {
          if (OWN[o]) (setWeapon(o), ($("invnote").textContent = ""));
          else {
            const t = WSPOTS.find((t) => t.w == o);
            $("invnote").textContent =
              "Bloqueada: " + WP[o].n + (t ? " · está en: " + t.place : "");
          }
          refreshInv();
        }));
    }
  for (const o of t.querySelectorAll("button")) {
    const t = +o.dataset.wp;
    ((o.innerHTML =
      ICON(OWN[t] ? WP[t].ic : "lock") +
      "<span>" +
      WP[t].n +
      (OWN[t] && t != HANDS
        ? " (" + (AM[t] === 1 / 0 ? "∞" : AM[t]) + ")"
        : "") +
      "</span>"),
      (o.className = t == cur ? "sel" : OWN[t] ? "" : "lk"));
  }
}
// ---------- Entrada ----------
// índices 0-2 como en v5; 3-5 son nuevas y 6 es la mano vacía. give = munición que trae cada recogida
const WP = [
  {
    n: "Pistola",
    ic: "pistol",
    dmg: 30,
    cd: 0.35,
    pel: 1,
    spr: 0.03,
    rng: 60,
    give: 0,
  },
  {
    n: "Subfusil",
    ic: "gun",
    dmg: 12,
    cd: 0.09,
    pel: 1,
    spr: 0.09,
    rng: 55,
    give: 120,
  },
  {
    n: "Escopeta",
    ic: "gun",
    dmg: 14,
    cd: 0.8,
    pel: 6,
    spr: 0.28,
    rng: 32,
    give: 24,
  },
  {
    n: "Rifle de asalto",
    ic: "gun",
    dmg: 22,
    cd: 0.13,
    pel: 1,
    spr: 0.04,
    rng: 75,
    give: 150,
  },
  {
    n: "Francotirador",
    ic: "aim",
    dmg: 130,
    cd: 1.25,
    pel: 1,
    spr: 0.004,
    rng: 150,
    give: 15,
  },
  {
    n: "Lanzacohetes",
    ic: "rocket",
    dmg: 0,
    cd: 1.25,
    pel: 1,
    spr: 0,
    rng: 95,
    give: 8,
    rocket: !0,
  },
  {
    n: "Manos libres",
    ic: "hands",
    dmg: 22,
    cd: 0.42,
    pel: 0,
    spr: 0,
    rng: 2.7,
    give: 0,
    melee: !0,
  },
];
[
  { aspr: 0.008, kick: 0.026, blm: 0.016, fov: 50 },
  { aspr: 0.03, kick: 0.011, blm: 0.007, fov: 52, fall: [24, 0.6] },
  { aspr: 0.17, kick: 0.085, blm: 0.04, fov: 54, fall: [10, 0.45] },
  { aspr: 0.012, kick: 0.016, blm: 0.009, fov: 45 },
  { aspr: 6e-4, kick: 0.085, blm: 0.03, fov: 24, scope: !0 },
  { aspr: 0, kick: 0.1, blm: 0.04, fov: 52 },
].forEach((t, o) => Object.assign(WP[o], t));
// aspr: dispersión apuntando (rad) · kick: salto de cámara · blm: apertura de la mira por disparo · fov: zoom · fall: [metros sin pérdida, daño mínimo]
const HANDS = 6,
  WORDER = [6, 0, 1, 2, 3, 4, 5],
  WKEY = (t) => (t == HANDS ? "0" : String(t + 1)),
  k = {};
let drag = null;
function setWeapon(t) {
  if (t !== HANDS && OWN[t] && PLACE.safe()) return (PLACE.deny(), !1);
  return OWN[t]
    ? (cur !== t &&
        ((cur = t), (cd = Math.max(cd, 0.18)), sfxReload(), gunLook()),
      !0)
    : (msg(
        "Aún no tienes " + WP[t].n + " · búscala en el mapa (rombo naranja)",
        2e3,
      ),
      !1);
}
function cycleWeapon(t) {
  if (PLACE.safe()) return void PLACE.deny();
  let o = WORDER.indexOf(cur);
  for (let e = 0; e < WORDER.length; e++)
    if (((o = (o + t + WORDER.length) % WORDER.length), OWN[WORDER[o]]))
      return void setWeapon(WORDER[o]);
}
function queueJump() {
  if (!inCar && !inBoat && hp > 0) PS.buf = 0.16;
  else if (inBoat && hp > 0) inBoat.hop = true;
}
function toggleMute() {
  msg(MIXER.toggle() ? "Sonido activado" : "Sonido apagado", 900);
}
(addEventListener("keydown", (t) => {
  if (((gesture = !0), t.target && "code" == t.target.id))
    "Enter" == t.key
      ? (t.preventDefault(), applyCode())
      : "Escape" == t.key && (t.preventDefault(), t.target.blur());
  else {
    if (APP.inMenu && !cfgOpen) return; /* [APP] */
    if (
      ((PAD.last = !1), PS.heli && (t.ctrlKey || t.code.startsWith("Control")))
    )
      return (t.preventDefault(), void (k[t.code] = !0));
    if ((mapOpen || cfgOpen || APP.inMenu || audio(), DEATH.on || hp <= 0))
      return (
        t.preventDefault(),
        void (t.repeat || ("Space" != t.code && "Enter" != t.code)
          ? "KeyM" != t.code || t.repeat || toggleMute()
          : deathSkip())
      );
    if (cfgOpen)
      return (
        t.preventDefault(),
        void ("Escape" == t.code && WARD.on
          ? (leaveWard(), refreshCfg())
          : "Escape" == t.code || "KeyO" == t.code
            ? closeCfg()
            : "KeyB" != t.code || t.repeat
              ? "KeyT" != t.code || t.repeat || nextWeather()
              : nextQuality())
      );
    if ("Tab" == t.code)
      return (t.preventDefault(), void (t.repeat || toggleMap()));
    if (mapOpen) {
      if ((t.preventDefault(), "Escape" == t.code)) closeMap();
      else if ("Delete" == t.code || "Backspace" == t.code || "KeyX" == t.code)
        (clearDest(), drawBigMap(), bmInfo());
      else if ("+" == t.key || "=" == t.key) bmZoom(1.3);
      else if ("-" == t.key) bmZoom(1 / 1.3);
      else if ("KeyC" == t.code) {
        const t = pp();
        ((BM.x = t.x), (BM.z = t.z), drawBigMap());
      }
    } else if (
      (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
        t.code,
      ) && t.preventDefault(),
      !t.repeat)
    ) {
      ((k[t.code] = !0),
        "Space" == t.code && queueJump(),
        ("KeyC" != t.code && "KeyJ" != t.code) || fire());
      {
        const o = /^(?:Digit|Numpad)([0-6])$/.exec(t.code);
        o && setWeapon(+o[1] ? +o[1] - 1 : HANDS);
      }
      ("KeyF" == t.code && toggleCar(), "KeyG" == t.code && tryMission());
      "KeyL" == t.code && AMMO.reload();
      if (
        askOpen() &&
        ("Enter" == t.code || "NumpadEnter" == t.code || "Backspace" == t.code)
      )
        return (
          t.preventDefault(),
          void (t.repeat || tutAnswer("Backspace" != t.code))
        );
      if (TUT.on && "KeyP" == t.code) tutSkipStep();
      else {
        if (TUT.on && "Backspace" == t.code)
          return (t.preventDefault(), void tutSkipAll());
        ("KeyZ" == t.code && camReset(),
          "KeyN" == t.code && nextPhase(),
          "KeyM" == t.code && toggleMute(),
          "KeyB" != t.code || t.repeat || nextQuality(),
          "KeyT" != t.code || t.repeat || nextWeather(),
          "KeyH" != t.code || t.repeat || setHelp(hideHelp),
          "KeyO" != t.code || t.repeat || openCfg());
      }
    }
  }
}),
  addEventListener("keyup", (t) => (k[t.code] = !1)),
  addEventListener("blur", () => {
    ((AIM.mb = 0), (AIM.tch = !1), PAD.held.clear());
    for (const t in k) k[t] = !1;
    ((TJ.x = TJ.y = 0), (drag = null));
  }),
  addEventListener(
    "pointerdown",
    (t) => {
      ((gesture = !0),
        mapOpen || cfgOpen || APP.inMenu || audio(),
        DEATH.on && (t.stopPropagation(), t.preventDefault(), deathSkip()));
    },
    !0,
  ),
  c.addEventListener("contextmenu", (t) => t.preventDefault()));
// ratón/táctil: arrastrar gira la cámara; clic o toque dispara; mantener quieto = ráfaga
let pin = null;
const pinD = () => Math.hypot(pin.x - drag.x, pin.y - drag.y);
// con el puntero bloqueado el navegador no permite capturar el puntero
function capPtr(id) {
  if (!document.pointerLockElement)
    try {
      c.setPointerCapture(id);
    } catch (_) {}
}
function mouseButtons(e) {
  if (e.pointerType != "mouse") return;
  const prev = AIM.mb;
  AIM.mb = e.buttons;
  if (AIM.mb & 2 && !(prev & 2)) {
    aimUpdate(0);
    if (AIM.on && c.requestPointerLock) {
      try {
        const q = c.requestPointerLock();
        if (q && q.catch) q.catch(() => {});
      } catch (_) {}
    }
  } else if (!(AIM.mb & 2) && prev & 2) {
    aimUpdate(0);
    if (document.pointerLockElement === c) document.exitPointerLock();
  }
  if (AIM.mb & 1 && !(prev & 1) && AIM.on) {
    if (drag) drag.shot = true;
    fire();
  }
}
(c.addEventListener("pointerdown", (t) => {
  ((PAD.last = !1),
    mouseButtons(t),
    drag
      ? pin ||
        "touch" != t.pointerType ||
        ((pin = { id: t.pointerId, x: t.clientX, y: t.clientY, d: 0 }),
        (pin.d = pinD()),
        (drag.m = !0),
        capPtr(t.pointerId))
      : ((drag = {
          id: t.pointerId,
          x: t.clientX,
          y: t.clientY,
          sx: t.clientX,
          sy: t.clientY,
          m: !1,
          t: performance.now(),
          btn: t.button,
          mouse: "mouse" == t.pointerType,
          shot: !1,
        }),
        capPtr(t.pointerId)));
}),
  c.addEventListener("pointermove", (t) => {
    if (
      "mouse" == t.pointerType &&
      (mouseButtons(t), document.pointerLockElement === c)
    )
      return (
        camLook(0.0036 * -(t.movementX || 0), 0.003 * (t.movementY || 0)),
        void (drag && (drag.m = !0))
      );
    if (drag) {
      if (pin && (t.pointerId === pin.id || t.pointerId === drag.id)) {
        t.pointerId === pin.id
          ? ((pin.x = t.clientX), (pin.y = t.clientY))
          : ((drag.x = t.clientX), (drag.y = t.clientY));
        const o = pinD();
        return (pin.d > 10 && o > 10 && camZoom(pin.d / o), void (pin.d = o));
      }
      t.pointerId === drag.id &&
        (Math.hypot(t.clientX - drag.sx, t.clientY - drag.sy) >
          (drag.mouse ? 5 : 9) && (drag.m = !0),
        drag.m &&
          camLook(0.006 * -(t.clientX - drag.x), 0.0042 * (t.clientY - drag.y)),
        (drag.x = t.clientX),
        (drag.y = t.clientY));
    }
  }),
  c.addEventListener(
    "wheel",
    (t) => {
      (t.preventDefault(),
        mapOpen ||
          cfgOpen ||
          camZoom(Math.exp(0.0011 * clamp(t.deltaY, -120, 120))));
    },
    { passive: !1 },
  ),
  c.addEventListener("pointerup", (t) => {
    (mouseButtons(t),
      pin && t.pointerId === pin.id
        ? (pin = null)
        : drag &&
          t.pointerId === drag.id &&
          (0 !== drag.btn || drag.m || drag.shot || (!drag.mouse && !LAYOUT.state.tapFire) || fire(),
          (drag = null),
          (pin = null)));
  }),
  c.addEventListener("pointercancel", (t) => {
    ((AIM.mb = 0),
      pin && t.pointerId === pin.id
        ? (pin = null)
        : drag && t.pointerId === drag.id && ((drag = null), (pin = null)));
  }));
// botones táctiles
// ---------- Coche: subir y bajar sin atascarse ----------
function freeSpot(x, z, y, self) {
  if (y < 0.1 && water(x, z) && groundAt(x, z, 0.35) < 0.05) {
    const q = slopeAt(x, z);
    if (q === null || q < -0.6) return false;
  }
  if (overlaps(x, z, 0.65, y)) return false;
  for (const o of cars)
    if (
      o !== self &&
      Math.hypot(o.g.position.x - x, o.g.position.z - z) < (o.moto ? 1.5 : 2.5)
    )
      return false;
  return true;
}
function exitCar(o) {
  const p = o.g.position,
    y = o.y > 0.3 ? o.y : 0,
    ch = Math.cos(o.h),
    sh = Math.sin(o.h);
  let spotP = null;
  const dirs = [
    [-ch, sh],
    [ch, -sh],
    [-sh, -ch],
    [sh, ch],
  ];
  search: for (const r of [3, 3.8, 5, 6.5])
    for (const [ux, uz] of dirs) {
      const x = p.x + ux * r,
        z = p.z + uz * r;
      if (!freeSpot(x, z, y, o)) continue;
      // no se permite salir atravesando una pared
      let clear = true;
      for (let t = 1; t < r; t += 0.5) {
        const qx = p.x + ux * t,
          qz = p.z + uz * t;
        if (
          bxs(qx, qz).some(
            (b) =>
              b.h > y + 1.7 &&
              !(b.y0 > y + 2.2) &&
              qx > b.x0 &&
              qx < b.x1 &&
              qz > b.z0 &&
              qz < b.z1,
          )
        ) {
          clear = false;
          break;
        }
      }
      if (clear) {
        spotP = { x, z };
        break search;
      }
    }
  if (!spotP) {
    let bd = 1e9;
    for (const q of ROADP) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d > 2.6 && d < bd && freeSpot(q.x, q.z, 0, o)) {
        bd = d;
        spotP = q;
      }
    }
    if (!spotP) spotP = roadPt();
  }
  resetPS(y);
  player.position.set(
    spotP.x,
    y > 0 ? y : floorAt(spotP.x, spotP.z, 0.35),
    spotP.z,
  );
  if (y > 0) {
    PS.gr = false;
  }
  player.visible = true;
  o.nit = false;
  inCar = null;
}
function nearBoat(P) {
  let b = null,
    bd = 1e9;
  for (const o of BOATS) {
    if (o.dead) continue;
    const q = o.g.position,
      dy = P.y - q.y;
    if (dy < -1.6 || dy > 3) continue;
    const d = Math.hypot(q.x - P.x, q.z - P.z) - o.T.w;
    if (d < (PS.swim ? 3.6 : 4.6) && d < bd) {
      bd = d;
      b = o;
    }
  }
  return b;
}
function toggleCar(force) {
  if (hp <= 0 && !force) return;
  if (PS.heli) {
    exitHeli();
    return;
  }
  if (inCar) {
    exitCar(inCar);
    return;
  }
  if (inBoat) {
    exitBoat();
    return;
  }
  if (PS.lad) {
    ladOff(false);
    return;
  }
  if (PS.pk) {
    let e = null,
      bd = 3.4;
    for (const q of PS.pk.R.exits) {
      const d = Math.hypot(player.position.x - q.x, player.position.z - q.z);
      if (d < bd) {
        bd = d;
        e = q;
      }
    }
    if (e) pocketExit(e.act);
    else msg("Acércate a SALIR o al ascensor", 1200);
    return;
  }
  if (PS.climb || PS.hang) return;
  if (heliNear()) {
    boardHeli();
    return;
  }
  if (!PS.swim) {
    const L = ladTop(player.position);
    if (L && PS.gr) {
      ladOn(L, L.top - 0.7);
      return;
    }
  }
  const nb = nearBoat(player.position);
  let cbd = 1e9;
  if (!PS.swim)
    for (const o of cars)
      if (!o.dead && Math.abs(o.g.position.y - player.position.y) <= 2.2)
        cbd = Math.min(
          cbd,
          Math.hypot(
            o.g.position.x - player.position.x,
            o.g.position.z - player.position.z,
          ),
        );
  {
    const D = !PS.swim && nearDoor(2.3);
    if (D && cbd > 3.8) {
      enterPocket(D);
      return;
    }
  }
  if (
    nb &&
    (cbd > 6.5 ||
      Math.hypot(
        nb.g.position.x - player.position.x,
        nb.g.position.z - player.position.z,
      ) < cbd)
  ) {
    boardBoat(nb, false);
    return;
  }
  if (PS.swim) return;
  let b = null,
    bd = 6.5;
  for (const o of cars) {
    if (o.dead || Math.abs(o.g.position.y - player.position.y) > 2.2) continue;
    const d = Math.hypot(
      o.g.position.x - player.position.x,
      o.g.position.z - player.position.z,
    );
    if (d < bd) {
      bd = d;
      b = o;
    }
  }
  if (b) {
    const wasCop = b.cop;
    if (b.ai || b.cop) {
      msg(b.cop ? "¡Robaste un coche patrulla!" : "¡Coche robado!", 1500);
      ejectDriver(b);
    }
    if (wasCop) {
      b.patrol = false;
      report("copcar", b.g.position.x, b.g.position.z);
    }
    b.ai = false;
    b.cop = false;
    b.blk = false;
    b.hold = 0;
    b.pan = 0;
    if (b.lr) {
      b.lr.visible = false;
      b.lb.visible = false;
    }
    resetPS(0);
    inCar = b;
    player.visible = false;
    camA = b.h;
  }
}
// ---------- Combate ----------
function fire() {
  if (
    hp <= 0 ||
    inCar ||
    inBoat ||
    PS.heli ||
    PS.lad ||
    cd > 0 ||
    PS.hang ||
    (PS.climb && PS.climb.mantle)
  )
    return;
  if (PLACE.safe()) return ((cd = 0.3), void PLACE.deny());
  OWN[cur] || ((cur = HANDS), gunLook());
  const t = WP[cur];
  if (t.melee) return void punch();
  if (AM[cur] <= 0)
    return (
      (cd = 0.3),
      snd(80, 0.05, "square", 0.03),
      (AIM.fireT = 0.06),
      void (
        tm - (CDW.dry || -9) > 2 && ((CDW.dry = tm), msg("Sin munición", 900))
      )
    );
  if (!AMMO.shot(cur)) return;
  if (
    ((cd = t.cd),
    AM[cur] !== 1 / 0 && AM[cur]--,
    PROG.stats.shots++,
    (AIM.scored = !1),
    t.rocket)
  )
    return (fireRocket(t), void recoil(t));
  if (AIM.on) return void fireAimed(t);
  const o = player.position,
    e = !PS.gr && !PS.swim && !PS.climb,
    n = o.y + (PS.swim ? 1.6 : 1.76);
  aimT = 0.45;
  let a = null,
    s = e ? 0.7 : 0.45;
  for (const e of enemies) {
    if (e.dead || e.civ) continue;
    const r = e.g.position.x - o.x,
      i = e.g.position.z - o.z,
      c = Math.abs(wrap(Math.atan2(r, i) - face)),
      l = Math.hypot(r, i);
    c < s &&
      l < t.rng &&
      rayWall(o.x, o.z, r / (l || 1), i / (l || 1), l, n, 2.2) >= l - 0.5 &&
      ((s = c), (a = e));
  }
  let r = a ? Math.atan2(a.g.position.x - o.x, a.g.position.z - o.z) : face,
    i = !1;
  if (TUT.on) {
    let t = 0.5;
    for (const e of TUT.holos) {
      if (e.hit) continue;
      const n = Math.abs(wrap(Math.atan2(e.x - o.x, e.z - o.z) - face));
      n < t && ((t = n), (i = !0), (r = Math.atan2(e.x - o.x, e.z - o.z)));
    }
  }
  const g = ACTS.assist(o, face); // galería: orienta el disparo a una diana
  null !== g && ((r = g), (i = !0));
  ((face = r),
    (player.rotation.y = face),
    e &&
      a &&
      !btOn &&
      !tired &&
      stamina > 8 &&
      ((btOn = !0), tone(520, 110, 0.35, "sine", 0.1)));
  const c = i
    ? 0
    : t.spr * (e ? 0.5 : PS.swim ? 1.25 : 1) +
      AIM.bloom * (t.pel > 1 ? 0.3 : 0.7);
  for (let a = 0; a < t.pel; a++) {
    const s = r + R() * c,
      i = Math.sin(s),
      l = Math.cos(s);
    let f = t.rng,
      p = null,
      h = "";
    for (const t of enemies) {
      if (t.dead) continue;
      const n = t.g.position.x - o.x,
        a = t.g.position.z - o.z,
        s = n * i + a * l;
      s > 0 &&
        s < f &&
        Math.abs(n * l - a * i) < (e ? 1.05 : 0.9) &&
        ((f = s), (p = t), (h = "e"));
    }
    for (const t of cars) {
      const e = t.g.position.x - o.x,
        n = t.g.position.z - o.z,
        a = e * i + n * l;
      a > 0 &&
        a < f &&
        Math.abs(e * l - n * i) < 1.7 &&
        ((f = a), (p = t), (h = "c"));
    }
    for (const t of BOATS) {
      if (t.dead) continue;
      const e = t.g.position.x - o.x,
        n = t.g.position.z - o.z,
        a = e * i + n * l;
      a > 0 &&
        a < f &&
        Math.abs(e * l - n * i) < t.T.w + 0.45 &&
        ((f = a), (p = t), (h = "b"));
    }
    const d = p
        ? "b" == h
          ? p.g.position.y + 1
          : 2.2 + ("c" == h ? p.y : 0)
        : n,
      u = rayWall(o.x, o.z, i, l, f, n, d);
    (u < f && ((f = u), (p = null), (h = "")),
      applyHit(
        { hit: p, kind: h, x: o.x + i * f, y: p ? d : n, z: o.z + l * f },
        t.dmg * falloff(t, f),
        e,
        o,
        0 == a,
      ),
      tracer(
        o.x + 0.8 * i,
        o.z + 0.8 * l,
        o.x + i * f,
        o.z + l * f,
        16769162,
        n,
        p ? d : n,
      ),
      tutShot(o.x, n, o.z, o.x + i * f, p ? d : n, o.z + l * f));
  }
  const l = Math.sin(r),
    f = Math.cos(r);
  (shotExtras(
    t,
    { x: o.x + 1.2 * l + 0.47 * f, y: n, z: o.z + 1.2 * f - 0.47 * l },
    l,
    f,
  ),
    recoil(t));
}
function hurt(n, sx, sz) {
  if (hp <= 0 || CHEAT.on || TUT.on) return;
  hp = Math.max(0, hp - n);
  fo = 0.7;
  sfxHit();
  cbN = 0;
  cbT = 0;
  if (sx !== undefined) {
    const P = pp(),
      dx = sx - P.x,
      dz = sz - P.z,
      fx = Math.sin(camA),
      fz = Math.cos(camA);
    dmgA = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
    dmgT = 1.2;
  }
  if (hp <= 0) {
    if (mis) endMission(false);
    if (inCar) {
      player.position.copy(inCar.g.position);
      player.visible = true;
      inCar = null;
    }
    if (inBoat) {
      player.position.copy(inBoat.g.position);
      player.position.y = WY;
      PS.swim = true;
      inBoat = null;
    }
    const wet =
        PS.swim ||
        (player.position.y < -0.5 &&
          waterWV(player.position.x, player.position.z)),
      y = wet
        ? WY
        : floorAt(player.position.x, player.position.z, player.position.y);
    if (wet && seaDist > 46) DEATH.why = "La corriente te arrastró";
    resetPS(y);
    boost = 0;
    pushN(player.position, 0.6, y, wet);
    player.rotation.x = -Math.PI / 2;
    player.position.y = y + (wet ? 0.22 : 0.4);
  }
}
// ---------- Minimapa (misma máscara de terreno que el mundo 3D) ----------
const MR = 110,
  MM = 120,
  OW = 720 + 2 * MM,
  K = 160 / 220,
  mc = $("mc").getContext("2d"),
  off = document.createElement("canvas");
// el lienzo mide el doble de lo que se ve: nítido en pantallas densas (se dibuja en 160×160)
((off.width = OW + 900), (off.height = OW), mc.setTransform(2, 0, 0, 2, 0, 0));
let mx0 = 0,
  my0 = 0;
const oc = off.getContext("2d");
((oc.imageSmoothingEnabled = !1),
  (oc.fillStyle = "#2a66aa"),
  oc.fillRect(0, 0, off.width, OW),
  oc.save(),
  oc.translate(MM + 720, MM + 720),
  oc.scale(-1, -1),
  oc.drawImage(tcv, 0, 0, 720, 720),
  oc.restore(),
  (oc.fillStyle = "#3c3c44"));
for (const t of BR) oc.fillRect(E + MM - t - 8, E + MM + 10, 16, 40);
oc.fillStyle = "#5fc3d6";
for (let t = 0; t < NC; t++)
  for (let o = 0; o < NC; o++) {
    const e = SLC[577 * t + o];
    WV[t * NC + o] &&
      e == e &&
      e > -1.5 &&
      oc.fillRect(
        E + MM - (o + 1) * CS + E,
        E + MM - (t + 1) * CS + E,
        1.6,
        1.6,
      );
  }
for (const t of boxes)
  t.h <= 0 ||
    t.y0 > 2.5 ||
    ((oc.fillStyle = t.rock
      ? "#6f6a62"
      : t.par
        ? "#cfc9bd"
        : t.isle
          ? "#4f9a52"
          : t.h < 3
            ? "#d9b45a"
            : "#8a8a92"),
    oc.fillRect(
      E + MM - t.x1,
      E + MM - t.z1,
      Math.max(1, t.x1 - t.x0),
      Math.max(1, t.z1 - t.z0),
    ));
((oc.font = 'bold 13px "Courier New",monospace'), (oc.textAlign = "center"));
for (const [t, o, e] of [
  ["PLAYA NEÓN", -20, 242],
  ["PLAYA DEL SOL", 301, 58],
])
  (oc.save(),
    oc.translate(E + MM - o, E + MM - e),
    o > 200 && oc.rotate(-Math.PI / 2),
    (oc.lineWidth = 3),
    (oc.strokeStyle = "#3a2a10"),
    oc.strokeText(t, 0, 0),
    (oc.fillStyle = "#fff2b8"),
    oc.fillText(t, 0, 0),
    oc.restore());
oc.strokeStyle = "#ff9800";
for (const t of WH)
  oc.strokeRect(E + MM - t.x - 9.5, E + MM - t.z - 9.5, 19, 19);
function dot(x, z, col, r, cl) {
  let u = (E + MM - x - mx0) * K,
    v = (E + MM - z - my0) * K;
  if (cl) {
    u = clamp(u, 4, 156);
    v = clamp(v, 4, 156);
  } else if (u < 0 || v < 0 || u > 160 || v > 160) return;
  mc.fillStyle = col;
  mc.fillRect(u - r / 2, v - r / 2, r, r);
}
const SINK = [];
function sinkCar(o) {
  const p = o.g.position;
  inCar = null;
  player.visible = true;
  resetPS(0);
  const lx = Math.cos(o.h),
    lz = -Math.sin(o.h);
  let sx = p.x,
    sz = p.z;
  for (const s2 of [2.4, -2.4, 0]) {
    const x = p.x + lx * s2,
      z = p.z + lz * s2;
    if (waterWV(x, z) && !overlaps(x, z, 0.65, WY)) {
      sx = x;
      sz = z;
      break;
    }
  }
  player.position.set(sx, WY, sz);
  face = o.h;
  startSwim(10);
  if (!waterWV(sx, sz)) standUp(0);
  const i = cars.indexOf(o);
  if (i >= 0) cars.splice(i, 1);
  o.nit = false;
  o.beam.visible = false;
  SINK.push({ o, t: 0 });
  spray(p.x, p.z, 30, 6, 7);
  airT = 0;
  dr = 0;
  mkTraffic();
  msg("¡El coche se hunde! Nada a la orilla", 2600);
}
function sinkUpdate(dt) {
  for (let i = SINK.length - 1; i >= 0; i--) {
    const q = SINK[i],
      g = q.o.g;
    q.t += dt;
    g.position.y -= (0.35 + q.t * 0.55) * dt;
    g.rotation.x += dt * 0.28;
    g.position.x += q.o.vx * dt * 0.25;
    g.position.z += q.o.vz * dt * 0.25;
    q.o.vx *= 1 - dt * 2;
    q.o.vz *= 1 - dt * 2;
    if (Math.random() < dt * 14)
      spray(g.position.x + R() * 2, g.position.z + R() * 3, 2, 1, 2);
    if (q.t > 2.8) {
      scene.remove(g);
      SINK.splice(i, 1);
    }
  }
}
// ---------- Zonas con nombre ----------
function zoneName(x, z) {
  if (Math.hypot(x - ISL.x, z - ISL.z) < ISL.r + 3) return "🌴 Isla Coco";
  if (x > PX - 12 && x < PX + 12 && z > PZ0 && z < PZ1 + 11)
    return "⚓ Muelle Neón";
  if (zoneN(x, z)) return "🏖 Playa Neón";
  if (zoneE(x, z)) return "🌅 Playa del Sol";
  if (nearLag(x, z, 68)) return "🎡 Laguna Neón";
  {
    const q = inProm(x, z, 1);
    if (q) return q.n;
  }
  if (inStunt(x, z)) return STUNT.n;
  if (waterWV(x, z))
    return Math.abs(z - riverZ(x)) < 14 ? "🌊 Río" : "🌊 Bahía";
  if (rbAt(x, z)) return "🔄 Glorieta de retorno";
  if (ringDist(x, z) < 8) return "🛣 Autopista Costera";
  if (!inRing(x, z)) return "🌊 Malecón";
  const i = Math.round(x / 60),
    j = Math.round(z / 60);
  if (Math.abs(i) > 4 || Math.abs(j) > 4) return "🌿 Afueras";
  return {
    park: "🌳 Parque",
    fin: "🏙 Centro Financiero",
    port: "🏗 Puerto Industrial",
    sub: "🏡 Suburbios",
    res: "🏘 Barrio Residencial",
  }[zoneOf(i, j)];
}
let zoneT = 0,
  zoneCur = "",
  zoneHide = 0,
  zoneCand = "",
  zoneN2 = 0;
function zoneToast(t) {
  const o = $("zone");
  ((o.textContent = plain(t)), (o.className = "on"), (zoneHide = 2.6));
}
function zoneUpdate(t, o) {
  if (
    (zoneHide > 0 &&
      ((zoneHide -= o), zoneHide <= 0 && ($("zone").className = "")),
    (zoneT -= o),
    zoneT > 0)
  )
    return;
  if (((zoneT = 0.5), curInt || PS.pk)) return;
  const e = zoneName(t.x, t.z);
  if (e !== zoneCand) return ((zoneCand = e), void (zoneN2 = 0));
  ++zoneN2 >= 2 &&
    e !== zoneCur &&
    ((zoneCur = e), zoneToast(e), discover(e, e));
}
// ---------- Mapa expandible, destino y guía de ruta ----------
// rejillas de coste por modo de viaje (se calculan la primera vez que se usan)
const NAV = { dest: null, path: null, t: 0, key: "", tx: 0, tz: 0 },
  RC = 4,
  RNX = 402,
  RNZ = 196,
  RX0 = 1252,
  RZ0 = 392,
  RGR = {};
function routeGrid(mode) {
  if (RGR[mode]) return RGR[mode];
  const g = new Float32Array(RNX * RNZ),
    probe = (x, z) =>
      boatPt(x, z) &&
      boatPt(x + 2, z) &&
      boatPt(x - 2, z) &&
      boatPt(x, z + 2) &&
      boatPt(x, z - 2);
  for (let j = 0; j < RNZ; j++)
    for (let i = 0; i < RNX; i++) {
      const x = (i + 0.5) * RC - RX0,
        z = (j + 0.5) * RC - RZ0;
      let c = 0;
      // a pie no se traza cruzando la bahía a nado: se va por los puentes
      if (mode == "foot" && x < -362 && water(x, z)) continue;
      if (mode == "boat") c = probe(x, z) ? 1 : 0;
      else if (mode == "car") {
        if (!water(x, z) && !overlaps(x, z, 1.5, 0) && !inProm(x, z, 1))
          c = isRoad(x, z)
            ? RL.some(
                (r) => Math.abs(x - r) < 6 || (r != -30 && Math.abs(z - r) < 6),
              )
              ? 1
              : 1.5
            : 4.5;
      } else {
        const deck = groundAt(x, z, 0.35) > 0.05;
        if (!overlaps(x, z, 0.75, 1.9))
          c = water(x, z) && !deck ? 6 : isRoad(x, z) ? 1.05 : 1.2;
      }
      g[j * RNX + i] = c;
    }
  if (mode != "boat") {
    const E4 = new Uint8Array(RNX * RNZ),
      rr = mode == "car" ? 1.5 : 0.75;
    for (let j = 0; j < RNZ; j++)
      for (let i = 0; i < RNX; i++) {
        if (!g[j * RNX + i]) continue;
        ED.forEach(([di, dj], n) => {
          const a = i + di,
            b = j + dj;
          if (a < 0 || b < 0 || a >= RNX || b >= RNZ || !g[b * RNX + a]) return;
          if (
            !segClear(
              (i + 0.5) * RC - RX0,
              (j + 0.5) * RC - RZ0,
              (a + 0.5) * RC - RX0,
              (b + 0.5) * RC - RZ0,
              rr,
              0.9,
            )
          )
            E4[j * RNX + i] |= 1 << n;
        });
      }
    g.edges = E4;
  }
  return (RGR[mode] = g);
}
const ED = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1],
];
function segClear(ax, az, bx, bz, r, step) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / step);
  for (let s = 1; s < n; s++)
    if (overlaps(ax + ((bx - ax) * s) / n, az + ((bz - az) * s) / n, r, 1.9))
      return false;
  return true;
}
function edgeOpen(g, i, j, di, dj) {
  const E4 = g.edges;
  if (!E4) return true;
  if (dj < 0 || (!dj && di < 0)) {
    i += di;
    j += dj;
    di = -di;
    dj = -dj;
  }
  const n = dj === 0 ? 0 : di === 0 ? 1 : di > 0 ? 2 : 3;
  return !(E4[j * RNX + i] & (1 << n));
}
const rCell = (t, o) =>
    clamp(Math.floor((o + RZ0) / 4), 0, RNZ - 1) * RNX +
    clamp(Math.floor((t + RX0) / 4), 0, RNX - 1),
  rPos = (t) => [4 * ((t % RNX) + 0.5) - RX0, 4 * (0.5 + ((t / RNX) | 0)) - RZ0];
function rNear(g, c) {
  if (g[c]) return c;
  const i = c % RNX,
    j = (c / RNX) | 0;
  for (let r = 1; r < 24; r++) {
    let best = -1,
      bd = 1e9;
    for (let b = j - r; b <= j + r; b++)
      for (let a = i - r; a <= i + r; a++) {
        if (a < 0 || b < 0 || a >= RNX || b >= RNZ || !g[b * RNX + a]) continue;
        const d = (a - i) ** 2 + (b - j) ** 2;
        if (d < bd) {
          bd = d;
          best = b * RNX + a;
        }
      }
    if (best >= 0) return best;
  }
  return -1;
}
const AG2 = new Float32Array(RNX * RNZ),
  APR = new Int32Array(RNX * RNZ),
  ACL = new Uint8Array(RNX * RNZ);
function findPath(mode, sx, sz, tx, tz) {
  const g = routeGrid(mode),
    s = rNear(g, rCell(sx, sz)),
    t = rNear(g, rCell(tx, tz));
  if (s < 0 || t < 0) return null;
  AG2.fill(1e12);
  ACL.fill(0);
  const H = [],
    K2 = [],
    push = (c, f) => {
      let i = H.length;
      H.push(c);
      K2.push(f);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (K2[p] <= f) break;
        H[i] = H[p];
        K2[i] = K2[p];
        i = p;
      }
      H[i] = c;
      K2[i] = f;
    },
    pop = () => {
      const r = H[0],
        c = H.pop(),
        f = K2.pop(),
        n = H.length;
      if (n) {
        let i = 0;
        for (;;) {
          let a = 2 * i + 1;
          if (a >= n) break;
          if (a + 1 < n && K2[a + 1] < K2[a]) a++;
          if (K2[a] >= f) break;
          H[i] = H[a];
          K2[i] = K2[a];
          i = a;
        }
        H[i] = c;
        K2[i] = f;
      }
      return r;
    };
  const ti = t % RNX,
    tj = (t / RNX) | 0,
    hh = (c) => {
      const a = Math.abs((c % RNX) - ti),
        b = Math.abs(((c / RNX) | 0) - tj);
      return Math.max(a, b) + 0.414 * Math.min(a, b);
    };
  AG2[s] = 0;
  APR[s] = s;
  push(s, hh(s));
  let found = false,
    best = s,
    bh = hh(s);
  while (H.length) {
    const c = pop();
    if (ACL[c]) continue;
    ACL[c] = 1;
    if (c === t) {
      found = true;
      break;
    }
    const ch = hh(c);
    if (ch < bh) {
      bh = ch;
      best = c;
    }
    const i = c % RNX,
      j = (c / RNX) | 0;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const a = i + di,
          b = j + dj;
        if (a < 0 || b < 0 || a >= RNX || b >= RNZ) continue;
        const q = b * RNX + a;
        if (
          !g[q] ||
          ACL[q] ||
          (di && dj && (!g[j * RNX + a] || !g[b * RNX + i])) ||
          !edgeOpen(g, i, j, di, dj)
        )
          continue;
        const v = AG2[c] + ((di && dj ? 1.414 : 1) * (g[q] + g[c])) / 2;
        if (v < AG2[q]) {
          AG2[q] = v;
          APR[q] = c;
          push(q, v + hh(q));
        }
      }
  }
  let c = found ? t : best;
  const cells = [c];
  while (c !== s) {
    c = APR[c];
    cells.push(c);
  }
  cells.reverse();
  // suavizado: solo se atajan tramos que no empeoran el terreno
  const pts = [[sx, sz]];
  let a = 0;
  const see = (i0, i1) => {
    const [ax, az] = rPos(cells[i0]),
      [bx, bz] = rPos(cells[i1]),
      lim = Math.max(g[cells[i0]], g[cells[i1]]) + 0.01,
      n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5);
    for (let k2 = 1; k2 < n; k2++) {
      const v = g[rCell(ax + ((bx - ax) * k2) / n, az + ((bz - az) * k2) / n)];
      if (!v || v > lim) return false;
    }
    return (
      mode == "boat" || segClear(ax, az, bx, bz, mode == "car" ? 1.5 : 0.7, 0.7)
    );
  };
  while (a < cells.length - 1) {
    let b = a + 1;
    while (b + 1 < cells.length && b - a < 30 && see(a, b + 1)) b++;
    pts.push(rPos(cells[b]));
    a = b;
  }
  if (found) pts.push([tx, tz]);
  return { pts, full: found };
}
const travelMode = () => (inCar ? "car" : inBoat ? "boat" : "foot");
function navTarget() {
  if (NAV.dest)
    return { x: NAV.dest.x, z: NAV.dest.z, label: NAV.dest.label, user: true };
  if (mis && mis.wp)
    return { x: mis.wp.x, z: mis.wp.z, label: "Objetivo", user: false };
  return null;
}
function setDest(x, z, label) {
  NAV.dest = {
    x: clamp(x, MAPB.x0, MAPB.x1),
    z: clamp(z, -zLimit(x), zLimit(x)),
    label: label || "Punto marcado",
  };
  NAV.path = null;
  NAV.t = 0;
}
function clearDest() {
  NAV.dest = null;
  NAV.path = null;
  NAV.t = 0;
}
const roomAt = (t, o) =>
    WH.find(
      (e) => Math.abs(t - e.x) < e.hw - 0.3 && Math.abs(o - e.z) < e.hw - 0.3,
    ),
  bestDoor = (t, o, e) =>
    t.doors.reduce((t, n) =>
      Math.hypot(n.ox - o.x, n.oz - o.z) + Math.hypot(n.ox - e.x, n.oz - e.z) <
      Math.hypot(t.ox - o.x, t.oz - o.z) + Math.hypot(t.ox - e.x, t.oz - e.z)
        ? n
        : t,
    );
function computeRoute(P, T) {
  let mode = travelMode();
  const wp = mode == "foot" ? roomAt(P.x, P.z) : null,
    wt = mode != "boat" ? roomAt(T.x, T.z) : null;
  if (wp && wp === wt) {
    NAV.path = [
      [P.x, P.z],
      [T.x, T.z],
    ];
    NAV.key = mode;
    NAV.tx = T.x;
    NAV.tz = T.z;
    return;
  }
  const di = wp ? bestDoor(wp, P, T) : null,
    dd = wt ? bestDoor(wt, P, T) : null;
  let r = findPath(
    mode,
    di ? di.ox : P.x,
    di ? di.oz : P.z,
    dd ? dd.ox : T.x,
    dd ? dd.oz : T.z,
  );
  if (r && di) r.pts.splice(0, 1, [P.x, P.z], [di.ix, di.iz], [di.ox, di.oz]);
  if (r && dd && mode == "foot") r.pts.push([dd.ix, dd.iz], [T.x, T.z]);
  // en lancha, si el destino está tierra adentro la guía continúa a pie desde la orilla más cercana
  if (mode == "boat" && r) {
    const e = r.pts[r.pts.length - 1];
    if (!r.full || Math.hypot(e[0] - T.x, e[1] - T.z) > 6) {
      const q = findPath("foot", e[0], e[1], T.x, T.z);
      if (q) r = { pts: r.pts.concat(q.pts.slice(1)), full: q.full };
    }
  }
  if (mode == "car" && r) {
    const e = r.pts[r.pts.length - 1];
    if (Math.hypot(e[0] - T.x, e[1] - T.z) > 5) {
      const q = findPath("foot", e[0], e[1], T.x, T.z);
      if (q) r = { pts: r.pts.concat(q.pts.slice(1)), full: q.full };
    }
  }
  NAV.path = r ? r.pts : null;
  NAV.key = mode;
  NAV.tx = T.x;
  NAV.tz = T.z;
}
function pathDist(P) {
  const q = NAV.path;
  if (!q || q.length < 2) return { d: 1e9, i: 0, u: 0 };
  let best = { d: 1e9, i: 0, u: 0 };
  for (let i = 0; i < q.length - 1; i++) {
    const [ax, az] = q[i],
      [bx, bz] = q[i + 1],
      dx = bx - ax,
      dz = bz - az,
      l2 = dx * dx + dz * dz || 1,
      u = clamp(((P.x - ax) * dx + (P.z - az) * dz) / l2, 0, 1),
      d = Math.hypot(P.x - ax - dx * u, P.z - az - dz * u);
    if (d < best.d) best = { d, i, u };
  }
  return best;
}
// flechas en el suelo, columna de destino y brújula
const chevG = (() => {
    const t = new THREE.Shape();
    return (
      t.moveTo(0, 1.5),
      t.lineTo(1.75, -0.2),
      t.lineTo(1.75, -1.15),
      t.lineTo(0, 0.45),
      t.lineTo(-1.75, -1.15),
      t.lineTo(-1.75, -0.2),
      t.closePath(),
      new THREE.ShapeGeometry(t).rotateX(Math.PI / 2)
    );
  })(),
  chevM = ns(
    new THREE.MeshBasicMaterial({
      color: 16732120,
      transparent: !0,
      opacity: 0.82,
      depthWrite: !1,
      side: THREE.DoubleSide,
      polygonOffset: !0,
      polygonOffsetFactor: -5,
      polygonOffsetUnits: -5,
    }),
  ),
  chev = new THREE.InstancedMesh(chevG, chevM, 16);
((chev.frustumCulled = !1), (chev.count = 0), scene.add(chev));
const destG = new THREE.Group();
{
  const t = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 22, 10, 1, !0),
    new THREE.MeshBasicMaterial({
      color: 16732120,
      transparent: !0,
      opacity: 0.3,
      depthWrite: !1,
    }),
  );
  ((t.position.y = 11), destG.add(t));
  const o = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.25),
    new THREE.MeshBasicMaterial({ color: 16732120 }),
  );
  ((o.position.y = 6), destG.add(o), (destG.userData.d = o));
}
((destG.visible = !1), scene.add(destG));
const _cm = new THREE.Object3D();
function navUpdate(t, o) {
  const e = navTarget(),
    n = $("nav");
  if (
    ((destG.visible = !!NAV.dest),
    NAV.dest &&
      (destG.position.set(
        NAV.dest.x,
        water(NAV.dest.x, NAV.dest.z)
          ? WY
          : groundAt(NAV.dest.x, NAV.dest.z, 40),
        NAV.dest.z,
      ),
      (destG.userData.d.rotation.y = 3 * tm),
      (destG.userData.d.position.y = 6 + 0.5 * Math.sin(3 * tm))),
    !e)
  )
    return ((chev.count = 0), (n.className = ""), void (NAV.path = null));
  const a = Math.hypot(e.x - o.x, e.z - o.z);
  if (e.user && a < (inCar ? 7 : inBoat ? 9 : 4) && hp > 0)
    return (
      clearDest(),
      msg("¡Llegaste a tu destino!", 1700),
      sfx([700, 950]),
      (chev.count = 0),
      void (n.className = "")
    );
  NAV.t -= t;
  let s = pathDist(o);
  NAV.t <= 0 &&
    (!NAV.path ||
      NAV.key !== travelMode() ||
      s.d > 9 ||
      Math.hypot(e.x - NAV.tx, e.z - NAV.tz) > 5 ||
      NAV.t < -5) &&
    ((NAV.t = 1), computeRoute(o, e), (s = pathDist(o)));
  let r = e.x,
    i = e.z,
    c = a,
    l = 0;
  const f = NAV.path;
  if ((chevM.color.setHex(e.user ? 16732120 : 3535103), f && f.length > 1)) {
    c = 0;
    let t = s.i,
      e = s.u,
      n = f[t][0] + (f[t + 1][0] - f[t][0]) * e,
      a = f[t][1] + (f[t + 1][1] - f[t][1]) * e,
      p = 6 + ((5 * tm) % 5.5),
      h = !1;
    for (; t < f.length - 1;) {
      const e = f[t + 1][0],
        s = f[t + 1][1],
        d = Math.hypot(e - n, s - a),
        u = Math.atan2(e - n, s - a);
      for (; l < 16 && d > 0 && c + d >= p;) {
        const t = (p - c) / d,
          r = n + (e - n) * t,
          i = a + (s - a) * t,
          f =
            water(r, i) && groundAt(r, i, 0.35) < 0.05
              ? -0.95
              : groundAt(r, i, Math.max(0.35, (o.y || 0) + 0.3)) + 0.22;
        (_cm.position.set(r, f, i),
          _cm.rotation.set(0, u, 0),
          _cm.scale.setScalar(Math.max(0.5, 1 - 0.03 * l)),
          _cm.updateMatrix(),
          chev.setMatrixAt(l++, _cm.matrix),
          (p += 5.5));
      }
      if (!h && c + d >= 11) {
        const t = clamp((11 - c) / (d || 1), 0, 1);
        ((r = n + (e - n) * t), (i = a + (s - a) * t), (h = !0));
      }
      ((c += d), (n = e), (a = s), t++);
    }
  }
  ((chev.count = l),
    (chev.instanceMatrix.needsUpdate = !0),
    (n.className = "on"));
  const p = wrap(Math.atan2(r - o.x, i - o.z) - camA);
  ($("navar").setAttribute(
    "transform",
    "rotate(" + (57.2958 * -p).toFixed(0) + ")",
  ),
    $("navar").setAttribute("fill", e.user ? "#ff4fd8" : "#35f0ff"),
    ($("navt").textContent =
      e.label + " · " + Math.round(Math.max(a, c)) + " m"));
}
function drawRouteMini() {
  const q = NAV.path;
  if (q && q.length > 1) {
    const T = navTarget();
    mc.strokeStyle = T && T.user ? "#ff4fd8" : "#35f0ff";
    mc.lineWidth = 2.5;
    mc.beginPath();
    q.forEach(([x, z], i) => {
      const u = (E + MM - x - mx0) * K,
        v = (E + MM - z - my0) * K;
      i ? mc.lineTo(u, v) : mc.moveTo(u, v);
    });
    mc.stroke();
  }
  if (NAV.dest) dot(NAV.dest.x, NAV.dest.z, "#ff4fd8", 7, true);
}
// --- mapa grande
let mapOpen = !1;
const BM = {
    x: 0,
    z: 0,
    s: 2,
    base: null,
    ptr: new Map(),
    moved: 0,
    pinch: 0,
    hover: null,
    f: { mis: !0, shop: !0, ref: !0, loot: !0, veh: !0, foe: !0 },
    t: 0,
  },
  bmc = $("bmc"),
  bx2 = bmc.getContext("2d"),
  BR2 = 400,
  BEXT = 880, // franja extra hacia x negativa (las colinas)
  BPX = 2.4;
function bigBase() {
  const N = (BR2 * 2 * BPX) | 0,
    cv = document.createElement("canvas");
  cv.height = N;
  cv.width = ((BR2 * 2 + BEXT) * BPX) | 0;
  const g = cv.getContext("2d");
  g.fillStyle = "#1f5f9c";
  g.fillRect(0, 0, cv.width, N);
  g.imageSmoothingEnabled = false;
  const X = (x) => (BR2 - x) * BPX,
    R3 = (x0, z0, x1, z1, c) => {
      g.fillStyle = c;
      g.fillRect(X(x1), X(z1), (x1 - x0) * BPX, (z1 - z0) * BPX);
    };
  g.save();
  g.translate(X(-E), X(-E));
  g.scale(-1, -1);
  g.drawImage(tcv, 0, 0, 2 * E * BPX, 2 * E * BPX);
  g.restore();
  for (let j = 0; j < NC; j++)
    for (let i = 0; i < NC; i++) {
      const v = SLC[j * NC1 + i];
      if (WV[j * NC + i] && v === v && v > -1.5)
        R3(
          i * CS - E,
          j * CS - E,
          i * CS - E + CS + 0.2,
          j * CS - E + CS + 0.2,
          "#55bcd2",
        );
    }
  for (const b of BR) {
    R3(b - 8, -49, b + 8, -11, "#4a4b56");
    R3(b - 0.3, -49, b + 0.3, -11, "#e8c63c");
    R3(b - 8.5, -49, b - 7.8, -11, "#d9d5cb");
    R3(b + 7.8, -49, b + 8.5, -11, "#d9d5cb");
  }
  // aceras para leer las calles (siguen el grafo, curvas incluidas)
  g.lineJoin = "round";
  g.lineCap = "butt";
  for (const e of EDGES)
    for (const s2 of [-7.2, 7.2]) {
      const a = e.a.out.length >= 3 ? 9 : 0,
        b = e.len - (e.b.out.length >= 3 ? 9 : 0);
      if (b - a < 2) continue;
      g.strokeStyle = e.ring ? "#ffb347" : "#9d9a95";
      g.lineWidth = (e.ring ? 1.5 : 1.2) * BPX;
      g.beginPath();
      for (let d = a; ; d += 3) {
        const dd = Math.min(d, b),
          q = edgeAt(e, dd),
          u = X(q.x - q.tz * s2),
          v = X(q.z + q.tx * s2);
        d === a ? g.moveTo(u, v) : g.lineTo(u, v);
        if (dd >= b) break;
      }
      g.stroke();
    }
  for (const q of RBS) {
    g.strokeStyle = "#9d9a95";
    g.lineWidth = 1.2 * BPX;
    g.beginPath();
    g.arc(X(q.x), X(q.z), (RBZ - 0.7) * BPX, 0, 6.2832);
    g.stroke();
    g.fillStyle = "#4f9a52";
    g.beginPath();
    g.arc(X(q.x), X(q.z), RBI * BPX, 0, 6.2832);
    g.fill();
  }
  for (const b of boxes) {
    if (b.h <= 0 || b.y0 > 2.5 || (b.wet && b.h < 0) || b.isle) continue;
    const w = b.x1 - b.x0,
      d = b.z1 - b.z0;
    if (w < 0.55 && d < 0.55) continue;
    if (b.rock || b.par) {
      R3(b.x0, b.z0, b.x1, b.z1, b.rock ? "#6f6a62" : "#cfc9bd");
      continue;
    }
    if (b.wet) R3(b.x0, b.z0, b.x1, b.z1, "#a97c4e");
    else if (b.h >= 4 && w >= 6) {
      R3(b.x0 - 0.5, b.z0 - 0.5, b.x1 + 0.5, b.z1 + 0.5, "#262a38");
      R3(
        b.x0 + 0.6,
        b.z0 + 0.6,
        b.x1 - 0.6,
        b.z1 - 0.6,
        b.h > 30 ? "#8fa6c4" : b.h > 9 ? "#a9a4b8" : "#c4b3a0",
      );
    } else R3(b.x0, b.z0, b.x1, b.z1, b.h < 2 ? "#e6c56a" : "#9a7650");
  }
  for (const w of WH) {
    R3(w.x - 9.5, w.z - 9.5, w.x + 9.5, w.z + 9.5, "#f4f1e6");
    R3(
      w.x - 8.4,
      w.z - 8.4,
      w.x + 8.4,
      w.z + 8.4,
      w.type == "arcade"
        ? "#7a4a9e"
        : w.type == "taller"
          ? "#8a8f96"
          : w.type == "hotel"
            ? "#b39a74"
            : w.type == "tienda"
              ? "#6fae8a"
              : "#a47864",
    );
    for (const d of w.doors)
      R3(
        d.x - (d.nx ? 1.2 : d.w / 2),
        d.z - (d.nz ? 1.2 : d.w / 2),
        d.x + (d.nx ? 1.2 : d.w / 2),
        d.z + (d.nz ? 1.2 : d.w / 2),
        "#35f0ff",
      );
  }
  return cv;
}
const bsx = (t) => bmc.width / 2 + (BM.x - t) * BM.s,
  bsy = (t) => bmc.height / 2 + (BM.z - t) * BM.s,
  bwx = (t) => BM.x - (t - bmc.width / 2) / BM.s,
  bwz = (t) => BM.z - (t - bmc.height / 2) / BM.s;
let bdpr = 1;
const MCOL = {
  wpn: "#ff7a1f",
  story: "#ff4fd8",
  event: "#ff9a1f",
  mis: "#ffd33d",
  gun: "#ff8f00",
  spray: "#b98bff",
  ref: "#f4f1e6",
  cash: "#7dff8a",
  chest: "#2fd873",
  adr: "#ff8cf5",
  med: "#ffffff",
  boat: "#9fe8ff",
  car: "#7fa8ff",
  foe: "#ff3b30",
  obj: "#35f0ff",
  dest: "#ff4fd8",
};
function mapPOIs() {
  const t = [];
  if (BM.f.mis)
    for (let o = 0; o < MK.length; o++) {
      const e = MK[o];
      t.push({
        x: e.x,
        z: e.z,
        k: "mis",
        n: "Misión: " + MT[e.ty] + (PROG.side[o] ? " completada" : ""),
        pri: 3,
      });
    }
  if (
    (EVT.cur &&
      !EVT.cur.done &&
      t.push({
        x: EVT.cur.x,
        z: EVT.cur.z,
        k: "event",
        n: "Evento: " + EVT.cur.D.n,
        pri: 3.5,
      }),
    BM.f.mis &&
      !mis &&
      PROG.story < STORY.length &&
      t.push({
        x: STM.x,
        z: STM.z,
        k: "story",
        n: "Historia " + (PROG.story + 1) + ": " + STORY[PROG.story].n,
        pri: 4,
      }),
    BM.f.shop)
  )
    for (const o of SH)
      t.push({
        x: o.x,
        z: o.z,
        k: o.k,
        n: ("gun" == o.k ? "Armería: " : "") + o.n + " ($" + shopCost(o) + ")",
        pri: 3,
      });
  if (BM.f.ref)
    for (const o of WH)
      t.push({
        x: o.x,
        z: o.z,
        k: "ref",
        n: "Refugio: " + o.name,
        pri: 2,
        go: o.doors[0],
      });
  if (BM.f.loot)
    for (const o of PK)
      o.cd <= 0 &&
        ("chest" == o.t || "cash" == o.t || "adr" == o.t || "med" == o.t) &&
        t.push({
          x: o.x,
          z: o.z,
          k: o.t,
          n:
            {
              chest: "Cofre $" + o.v,
              cash: "Dinero $" + o.v,
              adr: "Adrenalina",
              med: "Botiquín",
            }[o.t] + (o.y > 1.5 ? " (en altura)" : ""),
          pri: "chest" == o.t ? 1.5 : 1,
        });
  if (BM.f.loot)
    for (const o of PK)
      "wpn" == o.t &&
        o.cd <= 0 &&
        t.push({
          x: o.x,
          z: o.z,
          k: "wpn",
          n:
            "Arma: " +
            WP[o.v].n +
            (OWN[o.v] ? " (munición)" : "") +
            (o.y > 1.5 ? " · en azotea" : ""),
          pri: 2.6,
        });
  if (BM.f.veh) {
    for (const o of BOATS)
      o.dead ||
        o.police ||
        o === inBoat ||
        t.push({
          x: o.g.position.x,
          z: o.g.position.z,
          k: "boat",
          h: o.h,
          n:
            ("moto" == o.ty ? "Moto de agua" : "Lancha") +
            (o.ai ? " (patrullando)" : " (libre)"),
          pri: o.ai ? 0.8 : 1.6,
        });
    for (const o of cars)
      o.dead ||
        o.ai ||
        o.cop ||
        o === inCar ||
        t.push({
          x: o.g.position.x,
          z: o.g.position.z,
          k: "car",
          n: o.moto ? "Moto aparcada" : "Coche aparcado",
          pri: 0.6,
        });
  }
  if (BM.f.foe) {
    for (const o of enemies)
      o.dead ||
        o.civ ||
        t.push({
          x: o.g.position.x,
          z: o.g.position.z,
          k: "foe",
          pol: o.pol,
          n: o.pol ? "Policía" : "Pandillero",
          pri: 0.7,
        });
    for (const o of cars)
      o.cop &&
        !o.dead &&
        t.push({
          x: o.g.position.x,
          z: o.g.position.z,
          k: "foe",
          pol: !0,
          n: "Patrulla",
          pri: 0.9,
        });
    for (const o of BOATS)
      o.police &&
        !o.dead &&
        t.push({
          x: o.g.position.x,
          z: o.g.position.z,
          k: "foe",
          pol: !0,
          n: "Lancha policial",
          pri: 0.9,
        });
  }
  return t;
}
function drawBigMap() {
  const t = bx2,
    o = bmc.width,
    e = bmc.height,
    n = BM.s,
    a = bdpr;
  (BM.base || (BM.base = bigBase()),
    (BM.t = performance.now() / 1e3),
    t.setTransform(1, 0, 0, 1, 0, 0),
    (t.fillStyle = "#1f5f9c"),
    t.fillRect(0, 0, o, e),
    (t.imageSmoothingEnabled = n < 1.5 * BPX),
    t.drawImage(BM.base, bsx(BR2), bsy(BR2), (2 * BR2 + BEXT) * n, 2 * BR2 * n));
  const s = (o, e, n, s, r) => {
      ((t.font = "bold " + s * a + 'px "Courier New",monospace'),
        (t.textAlign = "center"),
        (t.textBaseline = "middle"),
        (t.lineWidth = 3.5 * a),
        (t.strokeStyle = "rgba(5,8,18,.9)"),
        t.strokeText(o, e, n),
        (t.fillStyle = r),
        t.fillText(o, e, n));
    },
    r = clamp(n / (2.2 * a), 0.75, 1.25);
  for (const [t, o, e, n] of [
    ["PLAYA NEÓN", -45, 244, "#fff2b8"],
    ["PLAYA DEL SOL", 303, 70, "#fff2b8"],
    ["ISLA COCO", ISL.x, ISL.z + 17, "#d6ffb0"],
    ["MUELLE", PX, PZ1 + 22, "#ffe0b0"],
    ["RÍO NEÓN", -60, riverZ(-60), "#bfeaff"],
    ["BAHÍA", 205, -205, "#bfeaff"],
    ["CENTRO FINANCIERO", 0, 120, "#dfe6ff"],
    ["PUERTO INDUSTRIAL", -60, -180, "#ffd9a0"],
    ["BARRIO RESIDENCIAL", -120, 28, "#f2e6d0"],
    ["SUBURBIOS", -232, 60, "#c8f0b0"],
    ["SUBURBIOS", 232, -90, "#c8f0b0"],
    ["PARQUE CENTRAL", 0, 14, "#b0f5a0"],
    ["LAGUNA NEÓN", LAG.x, LAG.z - 17, "#ff9fe6"],
  ])
    s(t, bsx(o), bsy(e), 12 * r, n);
  const i = Math.floor(4 * BM.t) % 2,
    c = navTarget(),
    l = NAV.path;
  if (c && l && l.length > 1) {
    t.lineJoin = t.lineCap = "round";
    for (const [o, e] of [
      [8, "rgba(10,5,20,.75)"],
      [4.5, c.user ? "#ff4fd8" : "#35f0ff"],
    ])
      ((t.strokeStyle = e),
        (t.lineWidth = o * a),
        t.beginPath(),
        l.forEach(([o, e], n) =>
          n ? t.lineTo(bsx(o), bsy(e)) : t.moveTo(bsx(o), bsy(e)),
        ),
        t.stroke());
  }
  const f = (o, e, n, s) => {
      (t.beginPath(),
        t.moveTo(o, e - n),
        t.lineTo(o + n, e),
        t.lineTo(o, e + n),
        t.lineTo(o - n, e),
        t.closePath(),
        (t.fillStyle = s),
        t.fill(),
        (t.lineWidth = 2 * a),
        (t.strokeStyle = "#0a0c14"),
        t.stroke());
    },
    p = (o, e, n, s) => {
      ((t.fillStyle = "#0a0c14"),
        t.fillRect(
          o - n - 1.5 * a,
          e - n - 1.5 * a,
          2 * n + 3 * a,
          2 * n + 3 * a,
        ),
        (t.fillStyle = s),
        t.fillRect(o - n, e - n, 2 * n, 2 * n));
    },
    h = (o, e, n, s) => {
      (t.beginPath(),
        t.arc(o, e, n, 0, 6.283),
        (t.fillStyle = s),
        t.fill(),
        (t.lineWidth = 1.5 * a),
        (t.strokeStyle = "#0a0c14"),
        t.stroke());
    },
    d = (o, e, n, s, r, i) => {
      (t.save(),
        t.translate(o, e),
        t.rotate(Math.atan2(-Math.sin(s), Math.cos(s))),
        t.beginPath(),
        t.moveTo(0, 1.25 * -n),
        t.lineTo(0.8 * n, 0.9 * n),
        t.lineTo(0, 0.4 * n),
        t.lineTo(0.8 * -n, 0.9 * n),
        t.closePath(),
        (t.fillStyle = r),
        t.fill(),
        (t.lineWidth = (i ? 2.5 : 1.5) * a),
        (t.strokeStyle = i || "#0a0c14"),
        t.stroke(),
        t.restore());
    },
    u = mapPOIs().sort((t, o) => t.pri - o.pri);
  BM.pois = u;
  for (const c of u) {
    const l = bsx(c.x),
      u = bsy(c.z);
    if (!(l < -20 || u < -20 || l > o + 20 || u > e + 20))
      if ("event" == c.k)
        (f(l, u, 12 * a * r, "#ff9a1f"),
          s("!", l, u + 0.5 * a, 14 * r, "#fff"));
      else if ("story" == c.k)
        (f(l, u, 14 * a * r, "#ffffff"),
          f(l, u, 11.5 * a * r, MCOL.story),
          s("★", l, u + 0.5 * a, 14 * r, "#fff"));
      else if ("mis" == c.k) {
        const t = /completada/.test(c.n);
        (f(l, u, 10 * a * r, t ? "#35e07a" : MCOL.mis),
          s(t ? "✔" : "★", l, u + 0.5 * a, 11 * r, "#3a2800"));
      } else if ("act" == c.k)
        (f(l, u, 10 * a * r, c.medal > 2 ? "#ffd33d" : "#b26bff"),
          s("R", l, u + 0.5 * a, 11 * r, "#1b0b33"));
      else if ("hosp" == c.k) {
        const q = 7.5 * a * r;
        t.fillStyle = "#fff";
        t.fillRect(l - q, u - q, 2 * q, 2 * q);
        t.lineWidth = 2 * a;
        t.strokeStyle = "#0a0c14";
        t.strokeRect(l - q, u - q, 2 * q, 2 * q);
        t.fillStyle = "#e53935";
        t.fillRect(l - 0.7 * q, u - 0.22 * q, 1.4 * q, 0.44 * q);
        t.fillRect(l - 0.22 * q, u - 0.7 * q, 0.44 * q, 1.4 * q);
        n > 2.8 * a && s(c.n, l, u + 17 * a, 10, "#fff");
      }
      else if ("wpn" == c.k)
        (f(l, u, 8 * a * r, MCOL.wpn), s("W", l, u + 0.5 * a, 9 * r, "#fff"));
      else if ("gun" == c.k || "spray" == c.k)
        (p(l, u, 7 * a * r, MCOL[c.k]),
          s("gun" == c.k ? "A" : "P", l, u + 0.5 * a, 11 * r, "#fff"));
      else if ("ref" == c.k) {
        const o = 6.5 * a * r;
        (t.beginPath(),
          t.moveTo(l - o, u),
          t.lineTo(l, u - o),
          t.lineTo(l + o, u),
          t.lineTo(l + o, u + o),
          t.lineTo(l - o, u + o),
          t.closePath(),
          (t.fillStyle = MCOL.ref),
          t.fill(),
          (t.lineWidth = 2 * a),
          (t.strokeStyle = "#0a0c14"),
          t.stroke(),
          n > 2.8 * a &&
            s(c.n.replace("Refugio: ", ""), l, u + 16 * a, 10, "#fff"));
      } else
        "chest" == c.k
          ? p(l, u, 3.6 * a * r, MCOL.chest)
          : "med" == c.k
            ? (h(l, u, 3.8 * a * r, "#fff"),
              (t.fillStyle = "#e53935"),
              t.fillRect(l - 2.4 * a * r, u - 0.8 * a, 4.8 * a * r, 1.6 * a),
              t.fillRect(l - 0.8 * a, u - 2.4 * a * r, 1.6 * a, 4.8 * a * r))
            : "cash" == c.k || "adr" == c.k
              ? h(l, u, 2.6 * a * r, MCOL[c.k])
              : "boat" == c.k
                ? d(l, u, 5 * a * r, c.h, MCOL.boat)
                : "car" == c.k
                  ? p(l, u, 2.4 * a * r, MCOL.car)
                  : h(
                      l,
                      u,
                      (c.pol ? 4 : 3.4) * a * r,
                      c.pol ? (i ? "#ff3b30" : "#3b6bff") : MCOL.foe,
                    );
  }
  if (
    mis &&
    (mis.pts &&
      mis.pts.forEach((t, o) => {
        !t.got &&
          (5 == mis.ty || o >= mis.i) &&
          h(bsx(t.x), bsy(t.z), 4 * a, MCOL.obj);
      }),
    mis.wp)
  ) {
    const o = bsx(mis.wp.x),
      e = bsy(mis.wp.z),
      n = (11 + 4 * Math.sin(5 * BM.t)) * a;
    ((t.strokeStyle = MCOL.obj),
      (t.lineWidth = 3 * a),
      t.beginPath(),
      t.arc(o, e, n, 0, 6.283),
      t.stroke(),
      s("OBJETIVO", o, e - 20 * a, 11, MCOL.obj));
  }
  if (NAV.dest) {
    const o = bsx(NAV.dest.x),
      e = bsy(NAV.dest.z);
    ((t.strokeStyle = "#0a0c14"),
      (t.lineWidth = 5 * a),
      t.beginPath(),
      t.moveTo(o, e),
      t.lineTo(o, e - 24 * a),
      t.stroke(),
      (t.strokeStyle = "#fff"),
      (t.lineWidth = 2 * a),
      t.stroke(),
      t.beginPath(),
      t.moveTo(o, e - 25 * a),
      t.lineTo(o + 17 * a, e - 19 * a),
      t.lineTo(o, e - 13 * a),
      t.closePath(),
      (t.fillStyle = MCOL.dest),
      t.fill(),
      (t.lineWidth = 1.5 * a),
      (t.strokeStyle = "#0a0c14"),
      t.stroke(),
      h(o, e, 3.5 * a, MCOL.dest),
      s("DESTINO", o, e + 13 * a, 11, "#ffc4f0"));
  }
  for (const t of ORBS)
    !t.got && n > 1.7 * a && f(bsx(t.x), bsy(t.z), 3.4 * a * r, "#45fff0");
  if (!PS.heli) {
    const t = bsx(HELI.x),
      o = bsy(HELI.z);
    (h(t, o, 9 * a * r, "#ff4fd8"),
      s("H", t, o + 0.5 * a, 11 * r, "#fff"),
      s("HELICÓPTERO", t, o - 17 * a, 10, "#ffd0f4"));
  }
  for (const t of JETS)
    if (!t.got) {
      const o = bsx(t.x),
        e = bsy(t.z);
      (h(o, e, 8 * a * r, "#ff9a3d"),
        s("J", o, e + 0.5 * a, 10 * r, "#2a1200"),
        s("JETPACK", o, e - 16 * a, 10, "#ffd9b0"));
    }
  const m = PS.pk ? { x: PS.pk.D.x, z: PS.pk.D.z } : pp(),
    x = inCar ? inCar.h : inBoat ? inBoat.h : face,
    M = bsx(m.x),
    y = bsy(m.z);
  ((t.strokeStyle = "rgba(53,240,255,.8)"),
    (t.lineWidth = 2 * a),
    t.beginPath(),
    t.arc(M, y, (13 + 3 * Math.sin(4 * BM.t)) * a, 0, 6.283),
    t.stroke(),
    d(M, y, 9 * a, x, "#ffffff", "#0a8f9e"),
    s("TÚ", M, y + 24 * a, 11, "#fff"),
    s("▲ N", o - 34 * a, 78 * a, 13, "#fff"));
}
function bmInfo() {
  const t = $("bminfo"),
    o = pp(),
    e = NAV.dest,
    n = BM.hover,
    a = document.body.classList.contains("tc");
  t.innerHTML = "";
  const s = (o) => {
    const e = document.createElement("div");
    ((e.textContent = o), t.appendChild(e));
  };
  (n &&
    s("▸ " + n.n + " · " + Math.round(Math.hypot(n.x - o.x, n.z - o.z)) + " m"),
    e
      ? s(
          "Destino: " +
            e.label +
            " · " +
            Math.round(Math.hypot(e.x - o.x, e.z - o.z)) +
            " m en línea recta",
        )
      : mis && s("Misión activa: " + MT[mis.ty]),
    s(
      a
        ? "Toca para marcar destino · arrastra y pellizca"
        : "Clic: marcar destino · arrastra: mover · rueda: zoom · Supr: quitar · Tab: cerrar",
    ));
}
function bmPick(X, Y) {
  let best = null,
    bd = 17 * bdpr;
  for (const p of BM.pois || []) {
    const d = Math.hypot(bsx(p.x) - X, bsy(p.z) - Y) - p.pri * 2 * bdpr;
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
function bmTap(X, Y) {
  if (
    NAV.dest &&
    Math.hypot(bsx(NAV.dest.x) - X, bsy(NAV.dest.z) - Y) < 15 * bdpr
  ) {
    clearDest();
    tone(500, 300, 0.08, "square", 0.03);
  } else {
    const p = bmPick(X, Y);
    if (p) {
      const g = p.go;
      setDest(
        g ? g.ox : p.x,
        g ? g.oz : p.z,
        p.n.replace(/ \(\$\d+\)| \$\d+/, ""),
      );
    } else setDest(bwx(X), bwz(Y));
    const T = navTarget();
    NAV.t = 1;
    computeRoute(pp(), T);
  }
  bmInfo();
  drawBigMap();
}
function bmClamp() {
  const fit = Math.min(bmc.width / 1700, bmc.height / 820);
  BM.s = clamp(BM.s, fit, 9 * bdpr);
  BM.x = clamp(BM.x, MAPB.x0, 360);
  BM.z = clamp(BM.z, -360, 360);
}
function bmZoom(f, X, Y) {
  if (X === undefined) {
    X = bmc.width / 2;
    Y = bmc.height / 2;
  }
  const wx = bwx(X),
    wz = bwz(Y);
  BM.s *= f;
  bmClamp();
  BM.x = wx + (X - bmc.width / 2) / BM.s;
  BM.z = wz + (Y - bmc.height / 2) / BM.s;
  bmClamp();
  drawBigMap();
}
function bmResize() {
  bdpr = Math.min(2, window.devicePixelRatio || 1);
  bmc.width = Math.round(innerWidth * bdpr);
  bmc.height = Math.round(innerHeight * bdpr);
}
function openMap() {
  aimClear();
  if (mapOpen) return;
  mapOpen = true;
  TUT.mapSeen = true;
  for (const q in k) k[q] = false;
  TJ.x = TJ.y = 0;
  drag = null;
  PS.buf = 0;
  if (inBoat) inBoat.hop = false;
  $("bigmap").className = "on";
  document.body.classList.add("mapon");
  bmResize();
  const P = pp();
  BM.x = P.x;
  BM.z = P.z;
  BM.s = Math.max(Math.min(bmc.width, bmc.height) / 360, 1.4 * bdpr);
  BM.hover = null;
  BM.ptr.clear();
  bmClamp();
  const T = navTarget();
  if (T) {
    computeRoute(P, T);
    NAV.t = 1;
  }
  if (ac && ac.state == "running") ac.suspend();
  drawBigMap();
  bmInfo();
}
function closeMap() {
  if (!mapOpen) return;
  mapOpen = false;
  $("bigmap").className = "";
  document.body.classList.remove("mapon");
  if (ac && !document.hidden) ac.resume();
  NAV.t = 0;
  last = performance.now();
}
const toggleMap = () => (mapOpen ? closeMap() : openMap());
{
  for (const [t, o, e] of [
    ["mis", "Misiones", MCOL.mis],
    ["shop", "Tiendas", MCOL.gun],
    ["ref", "Refugios", MCOL.ref],
    ["loot", "Botín", MCOL.cash],
    ["veh", "Vehículos", MCOL.boat],
    ["foe", "Amenazas", MCOL.foe],
  ]) {
    const n = document.createElement("button"),
      a = document.createElement("i");
    ((a.style.background = e),
      n.appendChild(a),
      n.appendChild(document.createTextNode(o)),
      n.addEventListener("click", () => {
        ((BM.f[t] = !BM.f[t]),
          (n.className = BM.f[t] ? "" : "off"),
          drawBigMap());
      }),
      $("bmleg").appendChild(n));
  }
  for (const t of document.querySelectorAll("#bmtop button"))
    t.addEventListener("click", () => {
      const o = t.dataset.m;
      if ("in" == o) bmZoom(1.4);
      else if ("out" == o) bmZoom(1 / 1.4);
      else if ("me" == o) {
        const t = pp();
        ((BM.x = t.x),
          (BM.z = t.z),
          (BM.s = Math.max(BM.s, 2.6 * bdpr)),
          bmClamp());
      } else if ("all" == o) ((BM.x = (MAPB.x0 + MAPB.x1) / 2), (BM.z = 0), (BM.s = 0), bmClamp());
      else {
        if ("clear" != o) return void closeMap();
        clearDest();
      }
      (drawBigMap(), bmInfo());
    });
  const t = (t) => [t.clientX * bdpr, t.clientY * bdpr];
  (bmc.addEventListener("pointerdown", (o) => {
    o.preventDefault();
    try {
      bmc.setPointerCapture(o.pointerId);
    } catch (t) {}
    if (
      (BM.ptr.size || (BM.moved = 0),
      BM.ptr.set(o.pointerId, t(o)),
      2 == BM.ptr.size)
    ) {
      const [t, o] = [...BM.ptr.values()];
      ((BM.pinch = Math.hypot(t[0] - o[0], t[1] - o[1])), (BM.moved = 99));
    }
  }),
    bmc.addEventListener("pointermove", (o) => {
      const [e, n] = t(o),
        a = BM.ptr.get(o.pointerId);
      if (!a) {
        const t = bmPick(e, n);
        return void (t !== BM.hover && ((BM.hover = t), bmInfo()));
      }
      if ((BM.ptr.set(o.pointerId, [e, n]), 1 == BM.ptr.size)) {
        const t = e - a[0],
          o = n - a[1];
        ((BM.moved += Math.abs(t) + Math.abs(o)),
          BM.moved > 9 * bdpr &&
            ((BM.x += t / BM.s), (BM.z += o / BM.s), bmClamp(), drawBigMap()));
      } else {
        const [t, o] = [...BM.ptr.values()],
          e = Math.hypot(t[0] - o[0], t[1] - o[1]);
        (BM.pinch > 10 &&
          bmZoom(e / BM.pinch, (t[0] + o[0]) / 2, (t[1] + o[1]) / 2),
          (BM.pinch = e));
      }
    }));
  const o = (o) => {
    if (!BM.ptr.has(o.pointerId)) return;
    const [e, n] = t(o);
    (BM.ptr.delete(o.pointerId),
      "pointerup" == o.type &&
        !BM.ptr.size &&
        BM.moved <= 9 * bdpr &&
        (0 === o.button || void 0 === o.button || "mouse" != o.pointerType) &&
        bmTap(e, n));
  };
  (bmc.addEventListener("pointerup", o),
    bmc.addEventListener("pointercancel", o),
    bmc.addEventListener(
      "wheel",
      (t) => {
        (t.preventDefault(),
          bmZoom(
            t.deltaY < 0 ? 1.18 : 1 / 1.18,
            t.clientX * bdpr,
            t.clientY * bdpr,
          ));
      },
      { passive: !1 },
    ),
    bmc.addEventListener("contextmenu", (t) => t.preventDefault()),
    $("map").addEventListener("pointerdown", (t) => {
      (t.preventDefault(), t.stopPropagation(), openMap());
    }),
    addEventListener("resize", () => {
      mapOpen && (bmResize(), bmClamp(), drawBigMap());
    }));
}
// ---------- Apariencia (un solo estilo; la calidad la deciden los perfiles) ----------
// fachadas de 128 px: marcos, alféizares y reflejos que con mipmaps no generan ruido a lo lejos
function hdCanvas(draw) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  draw(cv.getContext("2d"));
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
let HDT = null;
function mkHD() {
  const rn = (() => {
    let s = 7;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  const speck = (g, n, a) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle =
        rn() < 0.5 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a + ")";
      g.fillRect((rn() * 128) | 0, (rn() * 128) | 0, 2, 2);
    }
  };
  const grad = (g, y0, y1, c0, c1) => {
    const q = g.createLinearGradient(0, y0, 0, y1);
    q.addColorStop(0, c0);
    q.addColorStop(1, c1);
    return q;
  };
  const pane = (g, x, y, w, h, mull) => {
    g.fillStyle = "#6b6f7a";
    g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = grad(g, y, y + h, "#4d6f9c", "#1b2540");
    g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(205,232,255,.28)";
    g.beginPath();
    g.moveTo(x, y + h * 0.62);
    g.lineTo(x + w * 0.62, y);
    g.lineTo(x + w * 0.9, y);
    g.lineTo(x, y + h * 0.92);
    g.fill();
    if (mull) {
      g.fillStyle = "#8a8f9a";
      g.fillRect(x + w / 2 - 1, y, 2, h);
    }
    g.fillStyle = "#fff";
    g.fillRect(x - 5, y + h + 3, w + 10, 3);
    g.fillStyle = "rgba(0,0,0,.28)";
    g.fillRect(x - 5, y + h + 6, w + 10, 4);
  };
  const WIN = [
      [20, 18],
      [76, 18],
      [20, 82],
      [76, 82],
    ],
    GRID = [];
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) GRID.push([x * 32 + 3, y * 32 + 4]);
  const base = {
    win: (g) => {
      g.fillStyle = "#f4f1ea";
      g.fillRect(0, 0, 128, 128);
      speck(g, 500, 0.035);
      g.fillStyle = "rgba(0,0,0,.14)";
      g.fillRect(0, 60, 128, 3);
      g.fillRect(0, 124, 128, 4);
      g.fillStyle = "rgba(255,255,255,.7)";
      g.fillRect(0, 63, 128, 2);
      for (const [x, y] of WIN) pane(g, x, y, 32, 30, true);
    },
    glass: (g) => {
      g.fillStyle = "#d4ecfa";
      g.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 4; y++) {
        g.fillStyle = grad(g, y * 32 + 4, y * 32 + 30, "#8cc4e6", "#35709f");
        g.fillRect(0, y * 32 + 4, 128, 26);
        for (let x = 0; x < 4; x++) {
          g.fillStyle =
            "rgba(255,255,255," + (0.03 + rn() * 0.12).toFixed(2) + ")";
          g.fillRect(x * 32 + 2, y * 32 + 4, 29, 26);
        }
        g.fillStyle = "rgba(20,40,70,.35)";
        g.fillRect(0, y * 32 + 30, 128, 2);
      }
      g.fillStyle = "#eef8ff";
      for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 3, 128);
    },
    brick: (g) => {
      g.fillStyle = "#b98d74";
      g.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 8; x++) {
          const v = rn() * 26 - 13;
          g.fillStyle =
            "rgb(" +
            ((212 + v) | 0) +
            "," +
            ((154 + v * 0.8) | 0) +
            "," +
            ((122 + v * 0.7) | 0) +
            ")";
          g.fillRect(x * 16 + (y % 2) * 8 + 1, y * 8 + 1, 14, 6);
        }
      speck(g, 260, 0.05);
      for (const [x, y] of [
        [28, 38],
        [80, 38],
      ]) {
        g.fillStyle = "#e6d8c6";
        g.fillRect(x - 5, y - 9, 38, 6);
        pane(g, x, y, 28, 42, true);
        g.fillStyle = "#8a8f9a";
        g.fillRect(x, y + 19, 28, 2);
      }
    },
    ind: (g) => {
      g.fillStyle = "#d6d8da";
      g.fillRect(0, 0, 128, 128);
      for (let x = 0; x < 128; x += 16) {
        const q = g.createLinearGradient(x, 0, x + 16, 0);
        q.addColorStop(0, "#eceeef");
        q.addColorStop(0.45, "#c3c7cb");
        q.addColorStop(0.55, "#9a9fa6");
        q.addColorStop(1, "#d2d5d8");
        g.fillStyle = q;
        g.fillRect(x, 0, 16, 128);
      }
      for (let i = 0; i < 9; i++) {
        const x = (rn() * 124) | 0,
          y = (rn() * 60) | 0;
        g.fillStyle = grad(
          g,
          y,
          y + 55,
          "rgba(150,84,40,.3)",
          "rgba(150,84,40,0)",
        );
        g.fillRect(x, y, 3, 55);
      }
      g.fillStyle = "#6d737b";
      g.fillRect(0, 62, 128, 3);
      g.fillRect(0, 118, 128, 10);
      for (const x of [10, 76]) {
        pane(g, x, 30, 42, 13, true);
      }
    },
  };
  const lit = {
    win: [WIN, 32, 30, ["#ffd36a", "#fff1b0", "#7fdcff"], 0.55],
    glass: [GRID, 27, 24, ["#4fd8ff", "#bfeaff", "#ffe38a", "#a070ff"], 0.34],
    brick: [
      [
        [28, 38],
        [80, 38],
      ],
      28,
      42,
      ["#ffb84d", "#ffe08a"],
      0.6,
    ],
    ind: [
      [
        [10, 30],
        [76, 30],
      ],
      42,
      13,
      ["#ff9a3d", "#9dffb0"],
      0.5,
    ],
  };
  HDT = {};
  for (const key in base) {
    const [cells, w, h, cols, p] = lit[key];
    HDT[key] = {
      map: hdCanvas(base[key]),
      em: [0, 1, 2].map(() =>
        hdCanvas((g) => {
          g.fillStyle = "#000";
          g.fillRect(0, 0, 128, 128);
          for (const [x, y] of cells)
            if (rn() < p) {
              const c2 = cols[(rn() * cols.length) | 0];
              g.fillStyle = grad(g, y, y + h, c2, c2);
              g.fillRect(x, y, w, h);
              g.fillStyle = "rgba(0,0,0,.35)";
              g.fillRect(x + w / 2 - 1, y, 2, h);
              if (rn() < 0.4) g.fillRect(x, y, w, h * 0.4);
            }
        }),
      ),
    };
  }
}
function facades(hd) {
  if (hd && !HDT) mkHD();
  for (const q of BLDL) {
    const m = q.m.material;
    if (!q.lo) q.lo = { map: m.map, em: m.emissiveMap, geo: q.m.geometry };
    if (hd) {
      if (!q.hiG) {
        const g = q.lo.geo.clone(),
          uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, (uv.getX(i) * q.w) / 4, (uv.getY(i) * q.h) / 4);
        q.hiG = g;
      }
      q.m.geometry = q.hiG;
      m.map = HDT[q.tex].map;
      m.emissiveMap = HDT[q.tex].em[q.vi];
    } else {
      q.m.geometry = q.lo.geo;
      m.map = q.lo.map;
      m.emissiveMap = q.lo.em;
    }
  }
}
// detalle arquitectónico (cornisas, zócalos, escaparates, toldos y equipos de azotea) fusionado por sectores
let DETG = null;
const ROOFGEAR = []; // [x, z, ancho, fondo, base, techo] de los equipos de azotea (colisión en world/solids.js)
function mkDetail() {
  DETG = new THREE.Group();
  const CH = new Map(),
    Cx = new THREE.Color();
  const put = (geo, col, x, y, z) => {
    const key = Math.floor((x + E) / 130) + "," + Math.floor((z + E) / 130);
    let a = CH.get(key);
    if (!a) CH.set(key, (a = { p: [], n: [], c: [] }));
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.translate(x, y, z);
    const P = g.attributes.position.array,
      N = g.attributes.normal.array;
    Cx.set(col);
    for (let i = 0; i < P.length; i += 3) {
      a.p.push(P[i], P[i + 1], P[i + 2]);
      a.n.push(N[i], N[i + 1], N[i + 2]);
      a.c.push(Cx.r, Cx.g, Cx.b);
    }
    g.dispose();
  };
  const bx = (w, h, d, col, x, y, z) =>
    put(new THREE.BoxGeometry(w, h, d), col, x, y, z);
  const AWN = [0xd8434e, 0x2f9e8f, 0xe59a2f, 0x5566c8, 0xc04fa0];
  for (const q of BLDL) {
    if (!q.ground) continue;
    const { x, z, w, h, tex } = q,
      hw = w / 2,
      base2 = new THREE.Color(q.col),
      roof = base2.clone().lerp(new THREE.Color(0x4a4e5a), 0.72),
      trim = base2
        .clone()
        .lerp(new THREE.Color(0xffffff), tex == "glass" ? 0.25 : 0.42),
      dark = base2.clone().multiplyScalar(0.38);
    const rf = new THREE.PlaneGeometry(w - 0.1, w - 0.1).rotateX(-Math.PI / 2);
    put(rf, roof, x, h + 0.03, z);
    for (const s2 of [-1, 1]) {
      bx(w + 0.34, 0.3, 0.34, trim, x, h + 0.09, z + s2 * hw);
      bx(0.34, 0.3, w - 0.34, trim, x + s2 * hw, h + 0.09, z);
      bx(w + 0.12, 0.62, 0.14, dark, x, 0.31, z + s2 * (hw + 0.02));
      bx(0.14, 0.62, w - 0.16, dark, x + s2 * (hw + 0.02), 0.31, z);
    }
    if (tex == "glass")
      for (const a2 of [-1, 1])
        for (const b2 of [-1, 1])
          bx(0.55, h, 0.55, trim, x + a2 * hw, h / 2, z + b2 * hw);
    if (h >= 5 && tex != "ind") {
      const vr = Math.abs(Math.round(x * 7 + z * 13));
      for (let f = 0; f < 4; f++) {
        if (q.skipF && q.skipF.includes(f)) continue;
        if (h > 14 && f % 2 !== vr % 2) continue;
        if (h <= 14 && f !== vr % 4) continue;
        const ax = f < 2,
          s2 = f % 2 ? -1 : 1,
          L2 = w * 0.72,
          at = (u, dp, y) =>
            ax
              ? [x + u, y, z + s2 * (hw + dp)]
              : [x + s2 * (hw + dp), y, z + u],
          sz = (len, ht, th) => (ax ? [len, ht, th] : [th, ht, len]);
        bx(...sz(L2, 1.75, 0.07), 0x26384f, ...at(0, 0.05, 1.5));
        for (let u = -L2 / 2; u <= L2 / 2 + 0.01; u += L2 / 4)
          bx(...sz(0.11, 1.85, 0.1), trim, ...at(u, 0.07, 1.5));
        bx(...sz(1.15, 2.15, 0.1), 0x3a2c28, ...at(0, 0.08, 1.08));
        bx(
          ...sz(L2 + 0.5, 0.16, 0.62),
          AWN[(vr + f) % 5],
          ...at(0, 0.34, 2.72),
        );
        for (let u = -L2 / 2; u < L2 / 2; u += 1.3)
          bx(...sz(0.65, 0.2, 0.05), 0xf2efe6, ...at(u + 0.32, 0.65, 2.66));
      }
    }
    if (h > 14 && !q.clear) {
      const rr = Math.abs(Math.round(x * 3 + z)) % 5;
      for (let i = 0; i < 2 + (rr % 3); i++) {
        const ux = x + ((((i * 37 + rr * 11) % 10) - 4.5) * w) / 14,
          uz = z + ((((i * 53 + rr * 7) % 10) - 4.5) * w) / 14;
        ROOFGEAR.push([ux, uz, 1.8, 1.4, h, h + 1.03]);
        bx(1.8, 0.9, 1.4, 0xa9adb4, ux, h + 0.5, uz);
        bx(1.4, 0.08, 1, 0x41454e, ux, h + 0.99, uz);
      }
      if (rr < 2) {
        const tk = new THREE.CylinderGeometry(1.3, 1.3, 2.2, 10);
        ROOFGEAR.push([x + w * 0.24, z - w * 0.22, 2.2, 2.2, h, h + 3.3]);
        put(tk, 0x8b6a4e, x + w * 0.24, h + 2.2, z - w * 0.22);
        for (const o of [-0.8, 0.8])
          bx(
            0.18,
            1.2,
            0.18,
            0x3a3f4a,
            x + w * 0.24 + o,
            h + 0.6,
            z - w * 0.22 + o,
          );
      }
      ROOFGEAR.push([x - w * 0.2, z + w * 0.2, 3, 2.4, h, h + 1.71]);
      bx(3, 1.7, 2.4, dark, x - w * 0.2, h + 0.86, z + w * 0.2);
    }
  }
  const dm = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const a of CH.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(a.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(a.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(a.c, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, dm);
    m.matrixAutoUpdate = false;
    DETG.add(m);
  }
  scene.add(DETG);
}
// oclusión de contacto al pie de edificios y locales
let AOM = null;
function mkAO() {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 32;
  const g = cv.getContext("2d"),
    q = g.createLinearGradient(0, 0, 0, 32);
  q.addColorStop(0, "rgba(8,8,20,0)");
  q.addColorStop(0.55, "rgba(8,8,20,.16)");
  q.addColorStop(1, "rgba(8,8,20,.5)");
  g.fillStyle = q;
  g.fillRect(0, 0, 4, 32);
  const P = [],
    U = [],
    I = [];
  let n = 0;
  const OW = 1.7;
  const ring = (x, z, hw) => {
    const C = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (let i = 0; i < 4; i++) {
      const [a, b] = C[i],
        [c2, d] = C[(i + 1) % 4];
      P.push(
        x + a * hw,
        0.055,
        z + b * hw,
        x + c2 * hw,
        0.055,
        z + d * hw,
        x + c2 * (hw + OW),
        0.055,
        z + d * (hw + OW),
        x + a * (hw + OW),
        0.055,
        z + b * (hw + OW),
      );
      U.push(0, 0, 1, 0, 1, 1, 0, 1);
      I.push(n, n + 1, n + 2, n, n + 2, n + 3);
      n += 4;
    }
  };
  for (const b of BLDL) if (b.ground) ring(b.x, b.z, b.w / 2);
  for (const w of WH) ring(w.x, w.z, w.hw);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  geo.setIndex(I);
  const t = new THREE.CanvasTexture(cv);
  AOM = new THREE.Mesh(
    geo,
    ns(
      new THREE.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  AOM.renderOrder = -1;
  scene.add(AOM);
}
// coches en alta definición: carrocería perfilada, cabina inclinada, parachoques, retrovisores y llantas
const CARHD = {};
function profGeo(pts, width, bev) {
  const s = new THREE.Shape();
  pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: width - bev * 2,
    bevelEnabled: true,
    bevelThickness: bev,
    bevelSize: bev * 0.8,
    bevelSegments: 2,
    steps: 1,
  });
  g.rotateY(-Math.PI / 2);
  g.translate((width - bev * 2) / 2, 0, 0);
  g.computeVertexNormals();
  return g;
}
function mergeCol(list) {
  const p = [],
    n = [],
    c2 = [],
    C = new THREE.Color();
  for (const [geo, col] of list) {
    const g = geo.index ? geo.toNonIndexed() : geo,
      P = g.attributes.position.array,
      N = g.attributes.normal.array;
    C.set(col);
    for (let i = 0; i < P.length; i += 3) {
      p.push(P[i], P[i + 1], P[i + 2]);
      n.push(N[i], N[i + 1], N[i + 2]);
      c2.push(C.r, C.g, C.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(c2, 3));
  return g;
}
const trimM = new THREE.MeshLambertMaterial({ vertexColors: !0 }),
  glassM = new THREE.MeshPhongMaterial({
    color: 2901862,
    specular: 10474751,
    shininess: 60,
    emissive: 661030,
  });
function paintGeo(list) {
  const p = [],
    n = [];
  for (const geo of list) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    p.push(...g.attributes.position.array);
    n.push(...g.attributes.normal.array);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  return g;
}
function carGeos(T) {
  const key = T == "taxi" ? "sedan" : T;
  if (CARHD[key]) return CARHD[key];
  const bx = (w, h, d, x, y, z) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    return g;
  };
  let paint,
    glass,
    front,
    rear,
    wide = 2.04,
    trim = [];
  if (key == "van") {
    paint = [
      profGeo(
        [
          [-2.28, 0.5],
          [-2.28, 2.08],
          [1.1, 2.08],
          [1.22, 2],
          [1.22, 1.2],
          [2.28, 1.08],
          [2.3, 0.5],
        ],
        2.18,
        0.12,
      ),
    ];
    glass = profGeo(
      [
        [1.2, 2.0],
        [1.55, 1.98],
        [2.2, 1.18],
        [1.2, 1.18],
      ],
      2.12,
      0.05,
    );
    front = 2.42;
    rear = -2.4;
    wide = 2.18;
    for (const s2 of [-1, 1])
      trim.push(
        [bx(0.05, 0.55, 1.0, s2 * 1.1, 1.65, 0.45), 0x22344e],
        [bx(0.05, 0.08, 3.3, s2 * 1.11, 1.18, -0.55), 0x2a2d36],
      );
  } else if (key == "sport") {
    paint = [
      profGeo(
        [
          [-2.14, 0.42],
          [-2.16, 0.95],
          [-1.5, 1.03],
          [-0.1, 0.93],
          [1.0, 0.9],
          [2.14, 0.66],
          [2.18, 0.42],
        ],
        2.08,
        0.12,
      ),
      profGeo(
        [
          [-0.72, 1.4],
          [-0.6, 1.47],
          [0.12, 1.47],
          [0.28, 1.4],
        ],
        1.5,
        0.05,
      ),
    ];
    glass = profGeo(
      [
        [-1.25, 0.96],
        [-0.68, 1.42],
        [0.22, 1.42],
        [1.04, 0.9],
      ],
      1.7,
      0.07,
    );
    front = 2.3;
    rear = -2.28;
    trim.push(
      [bx(1.9, 0.09, 0.42, 0, 1.28, -2.0), 0x16181f],
      [bx(0.1, 0.28, 0.2, -0.75, 1.12, -1.98), 0x16181f],
      [bx(0.1, 0.28, 0.2, 0.75, 1.12, -1.98), 0x16181f],
      [bx(0.5, 0.07, 0.6, 0, 0.99, 1.2), 0x16181f],
    );
  } else {
    paint = [
      profGeo(
        [
          [-2.1, 0.46],
          [-2.13, 1.02],
          [-1.45, 1.14],
          [1.15, 1.1],
          [2.05, 0.92],
          [2.14, 0.5],
        ],
        2.04,
        0.12,
      ),
      profGeo(
        [
          [-1.0, 1.66],
          [-0.9, 1.76],
          [0.28, 1.76],
          [0.46, 1.66],
        ],
        1.6,
        0.05,
      ),
      bx(0.1, 0.62, 0.12, 0.83, 1.38, -0.3),
      bx(0.1, 0.62, 0.12, -0.83, 1.38, -0.3),
    ];
    glass = profGeo(
      [
        [-1.52, 1.1],
        [-0.98, 1.7],
        [0.42, 1.7],
        [1.15, 1.08],
      ],
      1.74,
      0.07,
    );
    front = 2.27;
    rear = -2.25;
  }
  for (const s2 of [-1, 1]) {
    trim.push(
      [bx(0.24, 0.17, 0.16, s2 * (wide / 2 + 0.1), 1.2, 0.95), 0x16181f],
      [bx(0.06, 0.28, 4.0, s2 * (wide / 2), 0.46, 0), 0x23262e],
    );
    for (const wz of [-1.3, 1.3])
      trim.push([
        bx(0.08, 0.14, 1.12, s2 * (wide / 2 + 0.01), 0.9, wz),
        0x23262e,
      ]);
  }
  trim.push(
    [bx(wide * 0.98, 0.24, 0.24, 0, 0.5, front - 0.17), 0x2b2f39],
    [bx(wide * 0.98, 0.24, 0.24, 0, 0.5, rear + 0.17), 0x2b2f39],
    [bx(0.82, 0.2, 0.07, 0, 0.76, front - 0.08), 0x101218],
    [bx(0.82, 0.04, 0.08, 0, 0.76, front - 0.07), 0xaab2c0],
    [bx(0.55, 0.2, 0.05, 0, 0.72, rear + 0.06), 0xf2f2f2],
  );
  const hub = [];
  for (const sx of [-1, 1])
    for (const sz of [-1.3, 1.3]) {
      const ty = new THREE.CylinderGeometry(0.43, 0.43, 0.34, 14);
      ty.rotateZ(Math.PI / 2);
      ty.translate(sx, 0.43, sz);
      const h1 = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10);
      h1.rotateZ(Math.PI / 2);
      h1.translate(sx, 0.43, sz);
      hub.push(
        [ty, 0x14151a],
        [h1, 0xc9ced8],
        [bx(0.39, 0.1, 0.34, sx, 0.43, sz), 0x8d93a0],
      );
    }
  return (CARHD[key] = {
    paint: paintGeo(paint),
    glass,
    trim: mergeCol(trim),
    wheels: mergeCol(hub),
    front,
    rear,
  });
}
function carStyle(c) {
  if (c.moto) return;
  const on = HDON && STY.q > 0;
  if (on && !c.hd) {
    const G = carGeos(c.ty),
      add = (geo, m, p) => {
        const q = new THREE.Mesh(geo, m);
        p.add(q);
        return q;
      };
    const lights = c.body.children.filter(
      (m) =>
        m.isMesh &&
        m.geometry.parameters &&
        m.geometry.parameters.width === 0.4 &&
        m.geometry.parameters.height === 0.2,
    );
    const lowW = c.g.children.filter(
      (m) => m.isMesh && m.geometry.type == "CylinderGeometry",
    );
    c.hd = {
      mesh: [
        add(G.paint, c.bm, c.body),
        add(G.glass, glassM, c.body),
        add(G.trim, trimM, c.body),
        add(G.wheels, trimM, c.g),
      ],
      lo: [c.body.children[0], c.body.children[1], ...lowW],
      lights: lights.map((m) => ({ m, z: m.position.z, y: m.position.y })),
      G,
    };
  }
  if (!c.hd) return;
  for (const m of c.hd.mesh) m.visible = on;
  for (const m of c.hd.lo) m.visible = !on;
  for (const l of c.hd.lights) {
    l.m.position.z = on
      ? l.z > 0
        ? c.hd.G.front - 0.07
        : c.hd.G.rear + 0.07
      : l.z;
    l.m.position.y = on && c.ty == "sport" ? 0.74 : l.y;
  }
  if (c.lr) {
    const y = on ? (c.ty == "van" ? 2.34 : c.ty == "sport" ? 1.63 : 1.93) : 1.8;
    c.lr.position.y = c.lb.position.y = y;
  }
}
// sombras suaves bajo coches, personas, botín y lanchas
const softTx = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = 64;
    const o = t.getContext("2d"),
      e = o.createRadialGradient(32, 32, 4, 32, 32, 31);
    return (
      e.addColorStop(0, "rgba(0,0,0,.85)"),
      e.addColorStop(0.55, "rgba(0,0,0,.55)"),
      e.addColorStop(1, "rgba(0,0,0,0)"),
      (o.fillStyle = e),
      o.fillRect(0, 0, 64, 64),
      new THREE.CanvasTexture(t)
    );
  })(),
  NSH = 170,
  blobM = ns(
    new THREE.MeshBasicMaterial({
      map: softTx,
      transparent: !0,
      opacity: 0.55,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
  ),
  blobs = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    blobM,
    170,
  );
((blobs.frustumCulled = !1), (blobs.count = 0), scene.add(blobs));
const _bo = new THREE.Object3D();
_bo.rotation.order = "YXZ";
const ering = new THREE.Mesh(
  new THREE.RingGeometry(0.78, 0.98, 24).rotateX(-Math.PI / 2),
  ns(
    new THREE.MeshBasicMaterial({
      color: 3535103,
      transparent: !0,
      opacity: 0.75,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -5,
      polygonOffsetUnits: -5,
    }),
  ),
);
scene.add(ering);
// marcas flotantes: enemigos hostiles, misiones y tiendas
const foeMk = new THREE.InstancedMesh(
  new THREE.ConeGeometry(0.34, 0.62, 4).rotateX(Math.PI),
  ns(new THREE.MeshBasicMaterial({ color: 16777215, fog: !1 })),
  48,
);
((foeMk.frustumCulled = !1), scene.add(foeMk));
const FRED = new THREE.Color(16723245),
  FBLU = new THREE.Color(3898367);
for (let t = 0; t < 48; t++) foeMk.setColorAt(t, FRED);
foeMk.count = 0;
const ICONS = [];
{
  const t = (t, o, e) => {
      const n = document.createElement("canvas");
      n.width = n.height = 64;
      const a = n.getContext("2d");
      return (
        a.translate(32, 32),
        (a.fillStyle = o),
        (a.strokeStyle = "#0a0c14"),
        (a.lineWidth = 5),
        a.beginPath(),
        a.moveTo(0, -28),
        a.lineTo(28, 0),
        a.lineTo(0, 28),
        a.lineTo(-28, 0),
        a.closePath(),
        a.fill(),
        a.stroke(),
        (a.fillStyle = e),
        (a.font = 'bold 30px "Courier New",monospace'),
        (a.textAlign = "center"),
        (a.textBaseline = "middle"),
        a.fillText(t, 0, 2),
        new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(n),
          transparent: !0,
          depthWrite: !1,
        })
      );
    },
    o = {
      mis: t("★", "#ffd33d", "#4a3200"),
      gun: t("A", "#ff8f00", "#ffffff"),
      spray: t("P", "#b98bff", "#ffffff"),
    },
    e = (t, o, e, n) => {
      const a = new THREE.Sprite(n);
      (a.position.set(t, o, e),
        a.scale.set(2.2, 2.2, 1),
        scene.add(a),
        ICONS.push({ s: a, y: o }));
    };
  for (const t of MK) e(t.x, (water(t.x, t.z), 6.6), t.z, o.mis);
  for (const t of SH) e(t.x, 6.2, t.z, o[t.k]);
}
function marksUpdate(t) {
  let o = 0,
    e = 0;
  const n = "ps1" != STY.cur,
    a = (t, e, n, a, s, r) => {
      o >= 170 ||
        (_bo.position.set(t, e, n),
        _bo.rotation.set(0, r || 0, 0),
        _bo.scale.set(a, 1, s),
        _bo.updateMatrix(),
        blobs.setMatrixAt(o++, _bo.matrix));
    },
    s = QUALITY.cfg.blobs,
    r = (o) => Math.abs(o.x - t.x) < s && Math.abs(o.z - t.z) < s;
  if (n) {
    for (const t of cars) {
      const o = t.g.position;
      if (!r(o)) continue;
      const e = groundAt(o.x, o.z, o.y + 0.3);
      if (water(o.x, o.z) && e < 0.05) continue;
      const n = clamp(1 - 0.09 * (o.y - e), 0.35, 1);
      a(
        o.x,
        e + 0.07,
        o.z,
        (t.moto ? 1.5 : 3.5) * n,
        (t.moto ? 3.3 : 6) * n,
        t.h,
      );
    }
    for (const t of BOATS) {
      const o = t.g.position;
      !t.dead &&
        r(o) &&
        a(
          o.x,
          -1.24,
          o.z,
          "moto" == t.ty ? 2.4 : 4.2,
          "moto" == t.ty ? 4.4 : 8,
          t.h,
        );
    }
    for (const t of enemies) {
      const o = t.g.position;
      if (!t.g.visible || !r(o)) continue;
      const e = floorAt(o.x, o.z, Math.max(0, o.y) + 0.3);
      e < -0.5 ||
        a(o.x, e + 0.065, o.z, 1.7, t.dead ? 2.9 : 1.7, t.g.rotation.y);
    }
    for (const t of PK)
      t.cd > 0 ||
        (!t.m && !t.g) ||
        (r((t.g || t.m).position) &&
          !water(t.x, t.z) &&
          a(t.x, (t.y || 0) + 0.075, t.z, 1.6, 1.6));
  }
  ((blobs.count = o), (blobs.instanceMatrix.needsUpdate = !0));
  const i = Math.floor(5 * tm) % 2;
  for (const o of enemies) {
    if (o.dead || o.civ || e >= 48) continue;
    const n = o.g.position;
    Math.abs(n.x - t.x) > 65 ||
      Math.abs(n.z - t.z) > 65 ||
      (_bo.position.set(n.x, n.y + 3.45 + 0.14 * Math.sin(6 * tm + n.x), n.z),
      _bo.rotation.set(0, 3 * tm, 0),
      _bo.scale.setScalar("ps1" == STY.cur ? 0.85 : 1),
      _bo.updateMatrix(),
      foeMk.setMatrixAt(e, _bo.matrix),
      foeMk.setColorAt(e, o.pol && i ? FBLU : FRED),
      e++);
  }
  ((foeMk.count = e),
    (foeMk.instanceMatrix.needsUpdate = !0),
    foeMk.instanceColor && (foeMk.instanceColor.needsUpdate = !0));
  for (const o of ICONS) {
    const e = o.s,
      n = Math.hypot(e.position.x - t.x, e.position.z - t.z);
    if (((e.visible = n < 170 && n > 14), e.visible)) {
      e.position.y = o.y + 0.35 * Math.sin(2.5 * tm + e.position.x);
      const t = clamp(n / 32, 1, 3.2);
      e.scale.set(2.1 * t, 2.1 * t, 1);
    }
  }
  const c = !inCar && !inBoat && hp > 0 && !PS.swim;
  ((ering.visible = n && c && PS.gr),
    ering.visible &&
      ering.position.set(
        player.position.x,
        floorAt(player.position.x, player.position.z, player.position.y) +
          0.085,
        player.position.z,
      ));
}
// filtrado de texturas según el estilo
const TEXSEEN = new Map();
function texFilters() {
  const t = STY.cur,
    o = Math.min(renderer.capabilities.getMaxAnisotropy(), QUALITY.cfg.aniso),
    e = new Set();
  scene.traverse((t) => {
    const o = t.material
      ? Array.isArray(t.material)
        ? t.material
        : [t.material]
      : [];
    for (const n of o)
      for (const o of [n.map, n.emissiveMap])
        o && o.isCanvasTexture && !t.isSprite && e.add(o);
  });
  for (const t of BLDL) t.lo && (e.add(t.lo.map), e.add(t.lo.em));
  if (HDT)
    for (const t in HDT) {
      e.add(HDT[t].map);
      for (const o of HDT[t].em) e.add(o);
    }
  for (const n of e) {
    if (n === softTx || (AOM && n === AOM.material.map)) continue;
    const e = n.image,
      a =
        e &&
        THREE.MathUtils.isPowerOfTwo(e.width) &&
        THREE.MathUtils.isPowerOfTwo(e.height),
      s = "ps1" != t && (a || renderer.capabilities.isWebGL2),
      r = "ps2" == t ? THREE.LinearFilter : THREE.NearestFilter,
      i = s
        ? THREE.LinearMipmapLinearFilter
        : "ps2" == t
          ? THREE.LinearFilter
          : THREE.NearestFilter,
      c = s ? o : 1,
      l = r + "|" + i + "|" + c;
    if (TEXSEEN.get(n) === l) continue;
    const f = !TEXSEEN.has(n);
    (TEXSEEN.set(n, l),
      (f && "ps1" == t) ||
        ((n.magFilter = r),
        (n.minFilter = i),
        (n.generateMipmaps = s),
        (n.anisotropy = c),
        n.dispose(),
        (n.needsUpdate = !0)));
  }
}
const FOGK = [0.55, 0.82, 0.74, 0.94, 0.18];
function renderHeight() {
  return Math.min(
    QUALITY.cfg.height,
    Math.max(240, Math.round(c.clientHeight * (window.devicePixelRatio || 1))),
  );
}
function applyStyle() {
  QUALITY.init(renderer);
  const t = QUALITY.cfg;
  ((STY.q = t.q),
    (HDON = !0),
    (FK = [FOGK[0] * t.fog, FOGK[1] * t.fog, FOGK[2], FOGK[3], FOGK[4]]),
    SNAP.value.set(0, 0),
    document.body.classList.remove("q0", "q1", "q2"),
    document.body.classList.add("s-ps2", "q" + t.q),
    facades(!0),
    (RH = renderHeight()),
    t.detail && !DETG && mkDetail(),
    DETG && (DETG.visible = t.detail),
    AOM || mkAO(),
    (AOM.visible = !0));
  for (const t of HDH) hdApply(t);
  for (const t of HDX) t.visible = HDON;
  for (const t of cars) carStyle(t);
  ((GU.uDet.value = t.ground),
    (shadow.material.map = softTx),
    (shadow.material.opacity = 0.75),
    (shadow.material.needsUpdate = !0),
    texFilters(),
    styleExtras(),
    resize(),
    dayUpdate(0),
    refreshCfg());
}
function saveCfg() {
  try {
    localStorage.setItem(
      "cn4",
      JSON.stringify({
        cur: STY.cur,
        q: STY.q,
        pro: STY.pro,
        fps: STY.fps,
        wx: STY.wx,
        mu: STY.vm > 0 ? 1 : 0,
        au: STY.au,
        tut: STY.tut || 0,
        sens: STY.sens || 1,
        asens: STY.asens || 1,
        vol: STY.vol,
        vm: STY.vm,
        vs: STY.vs,
        mute: STY.mute,
      }),
    );
  } catch (t) {}
}
function setProfile(t, o) {
  ((STY.pro = t),
    PERF.reset(),
    applyStyle(),
    saveCfg(),
    o || msg("Calidad: " + ("auto" === t ? "Automática" : QUALITY.PROFILES[t].name), 1300));
}
const nextQuality = () => {
  const t = ["auto", ...QUALITY.KEYS];
  setProfile(t[(t.indexOf(STY.pro) + 1) % t.length]);
};
// ---------- Atmósfera: clima, cielo, agua, reflejos, efectos y posprocesado ----------
let ATMOS = !1;
const WX = {
    k: 0,
    s: 0,
    wet: 0,
    cur: "clear",
    t: 110,
    flash: 0,
    bolt: 6,
    thunder: 0,
    thT: 0,
  },
  WXN = {
    auto: "Automático",
    clear: "Despejado",
    rain: "Lluvia ligera",
    storm: "Tormenta",
  };
function setWeather(t, o) {
  ((STY.wx = t),
    saveCfg(),
    "auto" != t ? (WX.cur = t) : (WX.t = Math.min(WX.t, 40)),
    o ||
      msg(
        ("storm" == t
          ? ""
          : "rain" == t
            ? ""
            : "clear" == t
              ? ""
              : "") +
          "Clima: " +
          WXN[t],
        1500,
      ),
    refreshCfg());
}
const nextWeather = () => {
  const t = ["auto", "clear", "rain", "storm"];
  setWeather(t[(t.indexOf(STY.wx) + 1) % 4]);
};
function weatherUpdate(t) {
  "auto" == STY.wx
    ? ((WX.t -= t),
      WX.t <= 0 &&
        ("clear" == WX.cur
          ? ((WX.cur = Math.random() < 0.28 ? "storm" : "rain"),
            (WX.t = 45 + 45 * Math.random()),
            msg(
              "storm" == WX.cur
                ? "Se acerca una tormenta"
                : "Empieza a llover",
              1800,
            ))
          : ((WX.cur = "clear"), (WX.t = 110 + 100 * Math.random()))))
    : (WX.cur = STY.wx);
  const o = "clear" == WX.cur ? 0 : "rain" == WX.cur ? 0.6 : 1,
    e = "storm" == WX.cur ? 1 : 0,
    n = 0.16 * t;
  ((WX.k += clamp(o - WX.k, -n, n)),
    (WX.s += clamp(e - WX.s, -n, n)),
    (WX.wet = clamp(
      WX.wet + (WX.k > 0.12 ? 0.085 * t * WX.k : 0.018 * -t),
      0,
      1,
    )),
    (seaAmp = 0.07 + 0.075 * WX.k + 0.12 * WX.s),
    (WX.flash = Math.max(0, WX.flash - 3.2 * t)),
    WX.s > 0.6 &&
      ((WX.bolt -= t),
      WX.bolt <= 0 &&
        ((WX.bolt = 6 + 10 * Math.random()),
        (WX.flash = 1),
        (WX.thunder = 1),
        (WX.thT = 0.35 + 1.6 * Math.random()))),
    WX.thunder &&
      ((WX.thT -= t),
      WX.thT <= 0 &&
        ((WX.thunder = 0),
        noise(2.4, 150, 0.2, "lowpass"),
        noise(1.1, 80, 0.22, "lowpass"),
        noise(0.35, 900, 0.06, "bandpass", 0.6),
        tone(70, 32, 1.3, "sine", 0.1))));
}
// sonido de lluvia continuo
let rainG = null,
  rainF = null;
function rainAudio() {
  if (!ac || ac.state != "running") return;
  if (!rainG) {
    const s = ac.createBufferSource();
    s.buffer = NZ;
    s.loop = true;
    rainF = ac.createBiquadFilter();
    rainF.type = "bandpass";
    rainF.frequency.value = 2600;
    rainF.Q.value = 0.45;
    rainG = ac.createGain();
    rainG.gain.value = 0;
    s.connect(rainF);
    rainF.connect(rainG);
    rainG.connect(AG);
    s.start();
  }
  rainG.gain.setTargetAtTime(
    WX.k * (curInt ? 0.022 : 0.065),
    ac.currentTime,
    0.5,
  );
  rainF.frequency.setTargetAtTime(curInt ? 700 : 2600, ac.currentTime, 0.4);
}
// cielo: degradado, nubes, sol y luna (el horizonte coincide con la niebla)
const SU = {
    uTop: { value: new THREE.Color(5080793) },
    uHor: { value: new THREE.Color(10465480) },
    uSun: { value: new THREE.Vector3(0.45, 0.3, 0.84) },
    uSunC: { value: new THREE.Color(16773824) },
    uCloudC: { value: new THREE.Color(16777215) },
    uCov: { value: 0.45 },
    uNight: { value: 0 },
    uTime: { value: 0 },
    uOct: { value: 1 },
    uSunK: { value: 1 },
    tN: GU.tDet,
  },
  sky = new THREE.Mesh(
    new THREE.SphereGeometry(880, 24, 14),
    new THREE.ShaderMaterial({
      uniforms: SU,
      side: THREE.BackSide,
      depthWrite: !1,
      fog: !1,
      vertexShader:
        "varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec3 vD;uniform vec3 uTop,uHor,uSun,uSunC,uCloudC;uniform float uCov,uNight,uTime,uOct,uSunK;uniform sampler2D tN;\nvoid main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 col=mix(uHor,uTop,pow(clamp(y*2.2,0.,1.),.75));\n vec3 S=normalize(uSun);float c=dot(d,S);\n float disk=smoothstep(.99915,.99945,c);if(uNight>.5)disk*=1.-.35*texture2D(tN,d.xy*9.).r;\n col+=uSunC*(disk*1.1+pow(max(c,0.),220.)*.34+pow(max(c,0.),14.)*.12*(1.-uNight*.8))*uSunK;\n vec2 uv=d.xz/(y+.16)*.16+vec2(uTime*.0023,uTime*.0011);\n float n=texture2D(tN,uv).g*.78+texture2D(tN,uv*2.7+.3).g*.22;if(uOct>.5)n+=(texture2D(tN,uv*7.3-uTime*.001).r-.5)*.1;\n float a=smoothstep(1.-uCov,1.-uCov+.22,n)*smoothstep(.015,.14,d.y);\n float edge=smoothstep(1.-uCov+.08,1.-uCov+.36,n);\n vec3 cc=mix(uCloudC,uCloudC*.72+uTop*.1,edge)+uSunC*pow(max(c,0.),9.)*.22*uSunK;\n col=mix(col,cc,a*.92);gl_FragColor=vec4(col,1.);}",
    }),
  );
((sky.frustumCulled = !1),
  (sky.renderOrder = -10),
  (sky.visible = !1),
  scene.add(sky));
const SKC = {
    dayTop: new THREE.Color(4161496),
    duskTop: new THREE.Color(4540303),
    nightTop: new THREE.Color(395812),
    gray: new THREE.Color(7173766),
    storm: new THREE.Color(4014934),
    white: new THREE.Color(16777215),
    duskC: new THREE.Color(16755082),
    nightC: new THREE.Color(2305109),
    sunD: new THREE.Color(16773828),
    sunS: new THREE.Color(16751178),
    moon: new THREE.Color(13490431),
  },
  _t1 = new THREE.Color(),
  _t2 = new THREE.Color();
function skyApply() {
  const k2 = WX.k,
    s2 = WX.s,
    dusk = clamp(1 - Math.abs(night - 0.4) / 0.4, 0, 1),
    dim = 1 - 0.62 * night;
  // niebla y cielo se agrisan con la lluvia
  _t1.copy(SKC.gray).lerp(SKC.storm, s2).multiplyScalar(dim);
  scene.background.lerp(_t1, k2 * 0.75);
  scene.fog.color.copy(scene.background);
  scene.fog.near *= 1 - 0.38 * k2;
  scene.fog.far *= 1 - 0.3 * k2;
  sun.intensity *= 1 - 0.55 * k2;
  hemi.intensity *= 1 - 0.14 * k2 - 0.06 * s2;
  fillL.intensity *= 1 - 0.4 * k2;
  _t2.setHex(0x1b2140);
  const wetSea = seaM.material.color;
  wetSea.lerp(_t2, k2 * 0.35);
  foamM.material.color.copy(wetSea);
  if (WX.flash > 0) {
    const f = WX.flash * WX.flash;
    hemi.intensity += 0.55 * f;
    scene.background.lerp(SKC.white, 0.32 * f);
    scene.fog.color.copy(scene.background);
  }
  SU.uHor.value.copy(scene.fog.color);
  SU.uTop.value
    .copy(SKC.dayTop)
    .lerp(SKC.duskTop, dusk)
    .lerp(SKC.nightTop, clamp((night - 0.4) / 0.6, 0, 1))
    .lerp(_t1, k2 * 0.8);
  if (WX.flash > 0) SU.uTop.value.lerp(SKC.white, 0.25 * WX.flash * WX.flash);
  SU.uCloudC.value
    .copy(SKC.white)
    .lerp(SKC.duskC, dusk * 0.75)
    .lerp(SKC.nightC, clamp((night - 0.4) / 0.6, 0, 1))
    .lerp(_t1, k2 * 0.7);
  const moon = night > 0.75;
  if (moon) {
    SU.uSun.value.set(-0.46, 0.27, 0.85);
    SU.uSunC.value.copy(SKC.moon);
  } else {
    SU.uSun.value.set(0.46, 0.3 - 0.4 * clamp(night / 0.75, 0, 1) * 0.62, 0.84);
    SU.uSunC.value.copy(SKC.sunD).lerp(SKC.sunS, clamp(night * 2.4, 0, 1));
  }
  SU.uSunK.value = (1 - k2 * 0.92) * (moon ? 0.75 : 1);
  SU.uNight.value = night;
  SU.uCov.value = 0.42 + 0.33 * k2 + 0.2 * s2;
  GU.uSky.value.copy(SU.uHor.value).lerp(SU.uTop.value, 0.35);
  GU.uNight.value = night;
  GU.uWet.value = WX.wet;
}
// lluvia: segmentos animados en el propio shader alrededor de la cámara
// reflejos alargados de farolas y neones sobre el pavimento mojado (de noche)
const RAINN = 1600,
  RU = {
    uC: { value: new THREE.Vector3() },
    uT: { value: 0 },
    uA: { value: 0 },
    uW: { value: 3 },
  },
  rain = (() => {
    const t = new Float32Array(9600),
      o = new Float32Array(3200);
    for (let e = 0; e < 1600; e++) {
      const n = Math.random(),
        a = Math.random(),
        s = Math.random();
      (t.set([n, a, s, n, a, s], 6 * e), o.set([0, 1], 2 * e));
    }
    const e = new THREE.BufferGeometry();
    (e.setAttribute("position", new THREE.BufferAttribute(t, 3)),
      e.setAttribute("tail", new THREE.BufferAttribute(o, 1)));
    const n = new THREE.ShaderMaterial({
        uniforms: RU,
        transparent: !0,
        depthWrite: !1,
        fog: !1,
        vertexShader:
          "attribute float tail;uniform vec3 uC;uniform float uT,uW;varying float vT;\nvoid main(){vec3 B=vec3(46.,26.,46.);vec3 p=position*B+vec3(uW*uT,-34.*uT,uW*.4*uT);p=mod(p-uC,B)-B*.5+uC;p+=vec3(-uW*.035,1.15,-uW*.014)*tail;vT=tail;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
        fragmentShader:
          "uniform float uA;varying float vT;void main(){gl_FragColor=vec4(.74,.82,1.,uA*(1.-vT*.75));}",
      }),
      a = new THREE.LineSegments(e, n);
    return (
      (a.frustumCulled = !1),
      (a.visible = !1),
      (a.renderOrder = 6),
      scene.add(a),
      a
    );
  })(),
  RFL = [];
{
  const t = new THREE.Matrix4();
  for (let o = 0; o < lampPools.count; o++)
    (lampPools.getMatrixAt(o, t),
      RFL.push([t.elements[12], t.elements[14], new THREE.Color(16767120)]));
  for (const [t, o, e] of NEONP.concat(window.NEONI || []))
    RFL.push([t, o, new THREE.Color(e)]);
}
const rflTx = (() => {
    const t = document.createElement("canvas");
    ((t.width = 32), (t.height = 64));
    const o = t.getContext("2d"),
      e = o.createImageData(32, 64);
    for (let t = 0; t < 64; t++)
      for (let o = 0; o < 32; o++) {
        const n = (o - 15.5) / 15.5,
          a = (t - 31.5) / 31.5,
          s =
            Math.max(0, 1 - n * n) *
            Math.max(0, 1 - a * a) *
            (0.62 + 0.38 * Math.sin(1.7 * t + 2 * Math.sin(0.6 * o))),
          r = 4 * (32 * t + o);
        ((e.data[r] = e.data[r + 1] = e.data[r + 2] = 255),
          (e.data[r + 3] = s * s * 255));
      }
    return (o.putImageData(e, 0, 0), new THREE.CanvasTexture(t));
  })(),
  rflM = ns(
    new THREE.MeshBasicMaterial({
      map: rflTx,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      fog: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  ),
  rfl = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    rflM,
    90,
  );
((rfl.frustumCulled = !1),
  rfl.setColorAt(0, new THREE.Color(1, 1, 1)),
  (rfl.count = 0),
  scene.add(rfl));
const _ro = new THREE.Object3D();
function reflUpdate() {
  const t = WX.wet * clamp(1.6 * (night - 0.15), 0, 1);
  const a = QUALITY.cfg.refl;
  if (((rflM.opacity = 0.82 * t), (rfl.visible = t > 0.03 && a > 0), !rfl.visible))
    return void (rfl.count = 0);
  let o = 0;
  const e = cam.position.x,
    n = cam.position.z;
  for (const [t, s, r] of RFL) {
    if (o >= 90) break;
    if (Math.abs(t - e) > a || Math.abs(s - n) > a || water(t, s)) continue;
    const i = e - t,
      c = n - s,
      l = Math.hypot(i, c) || 1,
      f = clamp(0.28 * l, 3, 10);
    (_ro.position.set(t + (i / l) * f * 0.42, 0.1, s + (c / l) * f * 0.42),
      _ro.rotation.set(0, Math.atan2(i, c), 0),
      _ro.scale.set(2.3, 1, f),
      _ro.updateMatrix(),
      rfl.setMatrixAt(o, _ro.matrix),
      rfl.setColorAt(o, r),
      o++);
  }
  ((rfl.count = o),
    (rfl.instanceMatrix.needsUpdate = !0),
    (rfl.instanceColor.needsUpdate = !0));
}
// agua con oleaje real, espuma en la orilla, reflejo del cielo y destellos del sol
const dlTx = (() => {
    const t = new Uint8Array(NC * NC);
    for (let o = 0; o < NC * NC; o++) t[o] = Math.min(255, DL[o] * CS * 8);
    const o = new THREE.DataTexture(
      t,
      NC,
      NC,
      THREE.LuminanceFormat,
      THREE.UnsignedByteType,
    );
    return (
      (o.magFilter = o.minFilter = THREE.LinearFilter),
      (o.generateMipmaps = !1),
      (o.needsUpdate = !0),
      o
    );
  })(),
  OU = {
    uT: { value: 0 },
    uAmp: { value: 0.07 },
    uFogC: { value: new THREE.Color() },
    uFogN: { value: 100 },
    uFogF: { value: 600 },
    uSky: SU.uHor,
    uTop: SU.uTop,
    uSun: SU.uSun,
    uSunC: SU.uSunC,
    uSunK: SU.uSunK,
    uNight: SU.uNight,
    uRain: { value: 0 },
    tN: GU.tDet,
    tD: { value: dlTx },
    uE: { value: E },
  },
  oceanM = new THREE.ShaderMaterial({
    uniforms: OU,
    fog: !1,
    vertexShader:
      "uniform float uT,uAmp;varying vec3 vW;varying float vH;\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);float fade=1.-smoothstep(70.,170.,distance(w.xz,cameraPosition.xz));\n float h=uAmp*(sin(w.x*.19+uT*1.7)+sin(w.z*.23-uT*1.35)+.6*sin((w.x+w.z)*.41+uT*2.6))/2.6;w.y+=h*fade;vW=w.xyz;vH=h/max(uAmp,.01);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:
      "uniform float uT,uAmp,uFogN,uFogF,uNight,uSunK,uRain,uE;uniform vec3 uFogC,uSky,uTop,uSun,uSunC;uniform sampler2D tN,tD;varying vec3 vW;varying float vH;\nvoid main(){vec2 p=vW.xz;vec2 uv=(p+uE)/(2.*uE);float dl=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?32.:texture2D(tD,uv).r*31.875;\n float n1=texture2D(tN,p/17.+vec2(uT*.021,uT*.013)).r,n2=texture2D(tN,p/9.-vec2(uT*.026,-uT*.019)).r;\n float gx=texture2D(tN,p/17.+vec2(uT*.021+.012,uT*.013)).r-n1,gz=texture2D(tN,p/9.-vec2(uT*.026,-uT*.019+.016)).r-n2;\n float cdist=distance(cameraPosition,vW),calm=1./(1.+cdist*.012);\n vec3 N=normalize(vec3(-gx*(.9+uRain*.9)*calm-cos(p.x*.19+uT*1.7)*uAmp*.16,1.,-gz*(.9+uRain*.9)*calm-cos(p.y*.23-uT*1.35)*uAmp*.19));\n vec3 shallow=vec3(.16,.66,.72),mid=vec3(.08,.42,.66),deep=vec3(.045,.22,.46);\n vec3 col=mix(shallow,mid,smoothstep(1.,8.,dl));col=mix(col,deep,smoothstep(8.,30.,dl));col*=1.-uNight*.68;col=mix(col,vec3(dot(col,vec3(.33)))*.82,uRain*.55);\n col*=.93+(n1+n2-1.)*.2*calm+vH*.05;\n vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(dot(V,N),0.,1.),4.);vec3 R=reflect(-V,N);\n col=mix(col,mix(uSky,uTop,clamp(R.y*2.,0.,1.)),clamp(fr*.7+.04,0.,.75));\n vec3 S=normalize(uSun);float sp=pow(max(dot(R,S),0.),90.);col+=uSunC*(sp*.9+pow(max(dot(R,S),0.),14.)*.12)*uSunK;\n float glint=step(.8,n1*n2*2.1)*pow(max(dot(R,S),0.),6.);col+=uSunC*glint*.55*uSunK*calm;\n float edge=smoothstep(2.1,.25,dl)*smoothstep(.3,.62,n2+.22*sin(uT*2.1-dl*3.4));\n float ring=(1.-smoothstep(0.,.42,abs(dl-(3.1+1.1*sin(uT*.85+(p.x+p.y)*.07)))))*smoothstep(.46,.66,n1)*.65;\n float caps=smoothstep(.6,.95,vH)*smoothstep(.55,.72,n2)*clamp((uAmp-.1)*7.,0.,1.)*calm;\n float foam=clamp(edge+ring*step(dl,6.)+caps,0.,1.);col=mix(col,vec3(.9,.96,1.)*(1.-uNight*.55),foam*.82);\n gl_FragColor=vec4(mix(col,uFogC,smoothstep(uFogN,uFogF,cdist)),1.);}",
  }),
  OGEO = {};
function oceanGeo(n) {
  if (OGEO[n]) return OGEO[n];
  const g = new THREE.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2),
    P = g.attributes.position,
    f = (v) =>
      Math.sign(v) * (Math.abs(v) * 130 + Math.pow(Math.abs(v), 4) * 1870);
  for (let i = 0; i < P.count; i++) {
    P.setX(i, f(P.getX(i)));
    P.setZ(i, f(P.getZ(i)));
  }
  return (OGEO[n] = g);
}
const ocean = new THREE.Mesh(oceanGeo(100), oceanM);
((ocean.position.y = WY),
  (ocean.frustumCulled = !1),
  (ocean.visible = !1),
  scene.add(ocean));
// destellos de explosión, ondas de choque y anillos de salpicadura
const FXP = [],
  fxRing = new THREE.RingGeometry(0.82, 1, 28).rotateX(-Math.PI / 2),
  glowTx = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = 64;
    const o = t.getContext("2d"),
      e = o.createRadialGradient(32, 32, 0, 32, 32, 32);
    return (
      e.addColorStop(0, "rgba(255,255,255,1)"),
      e.addColorStop(0.3, "rgba(255,255,255,.6)"),
      e.addColorStop(1, "rgba(255,255,255,0)"),
      (o.fillStyle = e),
      o.fillRect(0, 0, 64, 64),
      new THREE.CanvasTexture(t)
    );
  })();
for (let t = 0; t < 14; t++) {
  const t = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTx,
        transparent: !0,
        depthWrite: !1,
        blending: THREE.AdditiveBlending,
        fog: !1,
      }),
    ),
    o = new THREE.Mesh(
      fxRing,
      ns(
        new THREE.MeshBasicMaterial({
          transparent: !0,
          depthWrite: !1,
          side: THREE.DoubleSide,
          fog: !1,
        }),
      ),
    );
  ((t.visible = o.visible = !1),
    scene.add(t),
    scene.add(o),
    FXP.push({ s: t, r: o, l: 0 }));
}
let fxi = 0;
function fxAdd(x, y, z, col, size, life, glowOn, ringOn) {
  if (!ATMOS || STY.cur == "ps1") return;
  const f = FXP[(fxi = (fxi + 1) % FXP.length)];
  f.l = f.ml = life;
  f.size = size;
  f.s.visible = !!glowOn;
  f.r.visible = !!ringOn;
  f.s.material.color.set(col);
  f.r.material.color.set(ringOn === 2 ? 0xeaf8ff : col);
  f.s.position.set(x, y + 1.2, z);
  f.r.position.set(x, y + 0.2, z);
}
function fxUpdate(dt) {
  for (const f of FXP) {
    if (f.l <= 0) continue;
    f.l -= dt;
    if (f.l <= 0) {
      f.s.visible = f.r.visible = false;
      continue;
    }
    const u = 1 - f.l / f.ml,
      a = 1 - u;
    f.s.scale.setScalar(f.size * (0.5 + u * 1.1));
    f.s.material.opacity = a * a;
    f.r.scale.setScalar(f.size * (0.12 + Math.sqrt(u) * 0.75));
    f.r.material.opacity = a * 0.6;
  }
}
function atmosUpdate(t, o) {
  ((OU.uT.value = tm),
    (OU.uAmp.value = seaAmp),
    (OU.uRain.value = WX.k),
    OU.uFogC.value.copy(scene.fog.color),
    (OU.uFogN.value = scene.fog.near),
    (OU.uFogF.value = scene.fog.far),
    (ocean.position.x = 2 * Math.round(cam.position.x / 2)),
    (ocean.position.z = 2 * Math.round(cam.position.z / 2)),
    sky.position.copy(cam.position),
    (SU.uTime.value = tm),
    (GU.uTime.value = tm % 600));
  const e = WX.k > 0.03 && !curInt && !PS.pk;
  ((rain.visible = e),
    e &&
      (RU.uC.value.set(
        cam.position.x + 14 * Math.sin(camA),
        cam.position.y + 5,
        cam.position.z + 14 * Math.cos(camA),
      ),
      (RU.uT.value = tm % 97),
      (RU.uW.value = 2.5 + 6 * WX.s),
      (RU.uA.value = (0.22 + 0.2 * WX.k) * Math.min(1, 3 * WX.k)),
      rain.geometry.setDrawRange(
        0,
        2 * Math.round(QUALITY.cfg.rain * clamp(WX.k, 0.15, 1)),
      )),
    "ps1" != STY.cur && starM.opacity > 0 && (starM.opacity *= 1 - WX.k),
    "ps1" == STY.cur && (starM.opacity = Math.min(starM.opacity, 1 - WX.k)),
    reflUpdate(),
    fxUpdate(t),
    rainAudio());
}
// --- posprocesado (calidad media y alta): resplandor de neones, suavizado de bordes y color
const POST = { on: !1, w: 0, h: 0, ms: 0 },
  pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  pScene = new THREE.Scene(),
  pQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
((pQuad.frustumCulled = !1), pScene.add(pQuad));
const PVS =
    "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
  mkPass = (t, o) =>
    new THREE.ShaderMaterial({
      uniforms: o,
      vertexShader: PVS,
      fragmentShader: "varying vec2 vUv;" + t,
      depthTest: !1,
      depthWrite: !1,
    }),
  mBright = mkPass(
    "uniform sampler2D t;uniform vec2 px;uniform float th,sw;\nvoid main(){vec3 c=(texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px).rgb)*.25;\n float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.001),l=dot(c,vec3(.3,.55,.15));\n float w=max(smoothstep(th,th+.14,l),smoothstep(.7,.95,mx)*smoothstep(.5,.82,sat)*sw);gl_FragColor=vec4(c*w,1.);}",
    {
      t: { value: null },
      px: { value: new THREE.Vector2() },
      th: { value: 0.9 },
      sw: { value: 0.2 },
    },
  ),
  mBlur = mkPass(
    "uniform sampler2D t;uniform vec2 d;\nvoid main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}",
    { t: { value: null }, d: { value: new THREE.Vector2() } },
  ),
  mComp = mkPass(
    "uniform sampler2D t,tB;uniform vec2 px;uniform float bk,aa,sat,con,vig;\nfloat L(vec3 c){return dot(c,vec3(.299,.587,.114));}\nvoid main(){vec3 c=texture2D(t,vUv).rgb;\n if(aa>.5){vec3 a=texture2D(t,vUv+vec2(-px.x,0.)).rgb,b=texture2D(t,vUv+vec2(px.x,0.)).rgb,u=texture2D(t,vUv+vec2(0.,px.y)).rgb,dn=texture2D(t,vUv+vec2(0.,-px.y)).rgb;\n  float lc=L(c),la=L(a),lb=L(b),lu=L(u),ld=L(dn),rg=max(lc,max(max(la,lb),max(lu,ld)))-min(lc,min(min(la,lb),min(lu,ld)));\n  if(rg>.09){float horiz=abs(lu+ld-2.*lc)-abs(la+lb-2.*lc);vec3 m=horiz>0.?(u+dn):(a+b);c=mix(c,m*.5,.45);}}\n vec3 bl=texture2D(tB,vUv).rgb;c+=bl*bk*(1.-c*.55);\n c=mix(vec3(L(c)),c,sat);c=(c-.5)*con+.5;\n vec2 q=vUv-.5;c*=1.-vig*smoothstep(.34,.78,length(q*vec2(1.,1.15)));\n gl_FragColor=vec4(c,1.);}",
    {
      t: { value: null },
      tB: { value: null },
      px: { value: new THREE.Vector2() },
      bk: { value: 0.5 },
      aa: { value: 1 },
      sat: { value: 1.14 },
      con: { value: 1.05 },
      vig: { value: 0.3 },
    },
  );
function postFree() {
  for (const key of ["rt", "b1", "b2"])
    if (POST[key]) {
      POST[key].dispose();
      POST[key] = null;
    }
  POST.w = 0;
}
function postSetup(t, o) {
  postFree();
  const e = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: !1,
      stencilBuffer: !1,
    },
    n =
      QUALITY.cfg.msaa > 0 &&
      renderer.capabilities.isWebGL2 &&
      THREE.WebGLMultisampleRenderTarget;
  ((POST.rt = n
    ? new THREE.WebGLMultisampleRenderTarget(
        t,
        o,
        Object.assign({}, e, { depthBuffer: !0 }),
      )
    : new THREE.WebGLRenderTarget(
        t,
        o,
        Object.assign({}, e, { depthBuffer: !0 }),
      )),
    n && (POST.rt.samples = QUALITY.cfg.msaa),
    (POST.ms = n ? QUALITY.cfg.msaa : 0),
    (POST.b1 = new THREE.WebGLRenderTarget(
      Math.max(2, t >> 2),
      Math.max(2, o >> 2),
      e,
    )),
    (POST.b2 = POST.b1.clone()),
    (POST.w = t),
    (POST.h = o));
}
const _sz = new THREE.Vector2();
function pass(m, target) {
  pQuad.material = m;
  renderer.setRenderTarget(target);
  renderer.render(pScene, pCam);
}
function renderFrame() {
  if (!POST.on) return void renderer.render(scene, cam);
  (renderer.getDrawingBufferSize(_sz),
    (POST.w === _sz.x && POST.h === _sz.y) || postSetup(_sz.x, _sz.y),
    renderer.setRenderTarget(POST.rt),
    renderer.render(scene, cam),
    (POST.calls = renderer.info.render.calls));
  const t = POST.b1.width,
    o = POST.b1.height;
  ((mBright.uniforms.t.value = POST.rt.texture),
    mBright.uniforms.px.value.set(1 / POST.w, 1 / POST.h),
    (mBright.uniforms.th.value = 0.975 - 0.39 * night),
    (mBright.uniforms.sw.value = 0.07 + 0.93 * night),
    pass(mBright, POST.b1));
  for (let e = 0; e < QUALITY.cfg.blur; e++)
    ((mBlur.uniforms.t.value = POST.b1.texture),
      mBlur.uniforms.d.value.set((1 + e) / t, 0),
      pass(mBlur, POST.b2),
      (mBlur.uniforms.t.value = POST.b2.texture),
      mBlur.uniforms.d.value.set(0, (1 + e) / o),
      pass(mBlur, POST.b1));
  const e = mComp.uniforms;
  ((e.t.value = POST.rt.texture),
    (e.tB.value = POST.b1.texture),
    e.px.value.set(1 / POST.w, 1 / POST.h),
    (e.bk.value = 0.22 + 0.9 * night + WX.wet * night * 0.2),
    (e.aa.value = POST.ms ? 0 : 1),
    (e.sat.value = 1.13),
    (e.con.value = 1.05),
    (e.vig.value = 0.3),
    pass(mComp, null));
}
// lo que cambia al elegir estilo o calidad
function styleExtras() {
  const t = "ps1" != STY.cur;
  ((sky.visible = t),
    (ocean.visible = t),
    (seaM.visible = foamM.visible = !t),
    t && (ocean.geometry = oceanGeo(QUALITY.cfg.ocean)),
    (SU.uOct.value = STY.q > 0 ? 1 : 0),
    (pm.s.transparent = t),
    (pm.s.opacity = t ? 0.55 : 1),
    (pm.s.depthWrite = !t));
  for (const o of ["f", "o"])
    ((pm[o].blending = t ? THREE.AdditiveBlending : THREE.NormalBlending),
      (pm[o].transparent = t),
      (pm[o].depthWrite = !t));
  for (const t in pm) pm[t].needsUpdate = !0;
  ((wkM.map = t ? glowTx : null),
    (wkM.opacity = t ? 0.68 : 0.42),
    (wkM.needsUpdate = !0),
    (POST.on = QUALITY.cfg.post),
    document.body.classList.toggle("post", POST.on),
    POST.on || postFree());
}
// ---------- Ajustes, persistencia y HUD despejado ----------
let cfgOpen = !1,
  helpAuto = !0,
  tipLast = "",
  tipAge = 0;
function setHelp(show) {
  hideHelp = !show;
  helpAuto = false;
  $("keys").style.display = show ? "" : "none";
  $("hchip").style.display = show ? "none" : "block";
}
function openCfg() {
  aimClear();
  if (cfgOpen || mapOpen || DEATH.on) return;
  cfgOpen = true;
  $("savenote").textContent = "";
  for (const q in k) k[q] = false;
  TJ.x = TJ.y = 0;
  drag = null;
  PS.buf = 0;
  if (inBoat) inBoat.hop = false;
  $("cfg").className = "on";
  refreshCfg();
  if (ac && ac.state == "running") ac.suspend();
}
function closeCfg() {
  cfgOpen &&
    (leaveWard(),
    (cfgOpen = !1),
    showProg(!1),
    ($("garnote").textContent = ""),
    $("code").blur(),
    ($("codemsg").textContent = ""),
    ($("invnote").textContent = ""),
    ($("cfg").className = ""),
    ac && !document.hidden && !APP.inMenu && ac.resume() /* [APP] */,
    (last = performance.now()));
}
function refreshCfg() {
  for (const t of document.querySelectorAll("#cfg button")) {
    const o = t.dataset;
    o.pro
      ? (t.className = o.pro == STY.pro ? "sel" : "")
      : void 0 !== o.fps
        ? (t.className = +o.fps === STY.fps ? "sel" : "")
        : o.wx && (t.className = o.wx == STY.wx ? "sel" : "");
  }
  (($("cfgtnext").style.display = $("cfgtskip").style.display =
      TUT.on ? "" : "none"),
    ($("cfgtut").textContent = TUT.on ? "Reiniciar" : "Jugar el tutorial"),
    refreshInv(),
    refreshGarage(),
    refreshSave(),
    ($("savenote").dataset.k = ""),
    ($("cfgabort").style.display = mis ? "" : "none"),
    ($("padinfo").textContent =
      (PAD.on
        ? "Mando conectado. "
        : "Mando: conéctalo y pulsa un botón. ") +
      "Stick izq. mover · stick der. cámara (R3 centra) · A saltar/freno · B sprint · X acción (en coche: nitro) · Y subir/bajar · RT disparar/acelerar · LT apuntar/frenar · LB/RB arma · cruceta ↑ misión, ↓ manos · Vista mapa · Menú ajustes"),
    ($("cfgnote").textContent = QUALITY.describe()));
}
for (const t of document.querySelectorAll("#cfg button"))
  t.addEventListener("click", () => {
    const o = t.dataset;
    (o.pro
      ? setProfile(o.pro, !0)
      : void 0 !== o.fps
        ? ((STY.fps = +o.fps), saveCfg())
        : o.wx
          ? setWeather(o.wx, !0)
          : "time" == o.c
            ? ((tod = null === todTo ? tod : todTo),
              (tod =
                [0.47, 0.62, 0.93, 0.05].find((t) => t > tod + 0.005) ?? 0.05),
              (todTo = null),
              dayUpdate(0))
            : "help" == o.c
                  ? (closeCfg(), setHelp(!0))
                  : "close" == o.c
                    ? closeCfg()
                    : "prog" == o.c
                      ? showProg(!0)
                      : "progclose" == o.c
                        ? showProg(!1)
                        : "abort" == o.c
                          ? (mis && endMission(!1), closeCfg())
                          : o.c && saveAction(o.c),
      refreshCfg());
  });
($("cfg").addEventListener("pointerdown", (t) => {
  if ((t.stopPropagation(), t.target === $("cfg")))
    if (WARD.on) {
      WARD.drag = { x: t.clientX, yaw: WARD.yaw };
      try {
        $("cfg").setPointerCapture(t.pointerId);
      } catch (t) {}
    } else closeCfg();
}),
  $("cfg").addEventListener("pointermove", (t) => {
    WARD.on &&
      WARD.drag &&
      (WARD.yaw = WARD.drag.yaw - 0.011 * (t.clientX - WARD.drag.x));
  }));
for (const t of ["pointerup", "pointercancel"])
  $("cfg").addEventListener(t, () => {
    WARD.drag = null;
  });
for (const t of document.querySelectorAll("#cfg button[data-w]"))
  t.addEventListener("click", () => {
    const [o, e] = t.dataset.w.split(":");
    (t.blur(),
      sfxUI(),
      "x" != o &&
        ("open" == o
          ? openWard()
          : "close" == o
            ? (leaveWard(), closeCfg())
            : ("tab" == o ? (WARD.tab = e) : (WARD.veh = e),
              (WARD.msg = ""),
              (WARD.try = null),
              wardShow(),
              wardUI())));
  });
for (const t of document.querySelectorAll("#trows button"))
  t.addEventListener("click", () => {
    const o = t.dataset.t;
    ("wanted" != o && closeCfg(), testTool(o), cfgOpen && refreshCfg());
  });
document
  .querySelector("#cfg button[data-c=code]")
  .addEventListener("click", () => applyCode());
for (const [t, o] of [
  ["gear", openCfg],
  ["hchip", () => setHelp(!0)],
])
  ($(t).addEventListener("pointerdown", (t) => t.stopPropagation()),
    $(t).addEventListener("click", (e) => {
      ($(t).blur(), o());
    }));
// ---------- Bucle ----------
let last = performance.now(),
  prevStars = 0,
  fl = 0;
function update(t, o) {
  ((tm += t), stUpdate(t, o), weatherUpdate(o), dayUpdate(o));
  for (const t of WARN) t.visible = !1;
  ((wn = 0),
    (slowT -= o),
    TXS.sea.offset.set((0.012 * tm) % 1, (0.008 * tm) % 1),
    TXS.foam.offset.set((0.02 * -tm) % 1, (0.015 * tm) % 1),
    lzM.color.setHex(LC[lightOf("z")]),
    lxM.color.setHex(LC[lightOf("x")]),
    (cd -= o),
    AMMO.update(o),
    INTERIORS.tick(o),
    (dragT -= o),
    (footHit -= t),
    (fo = Math.max(0, fo - 1.5 * t)),
    ($("flash").style.opacity = Math.max(
      fo,
      hp > 0 && hp < 30 ? 0.2 + 0.15 * Math.sin(9 * tm) : 0,
    )),
    (dmgT -= t),
    ($("dmg").style.opacity = Math.max(0, dmgT)),
    ($("dmg").style.transform = "rotate(" + dmgA + "rad)"),
    cheatTick(),
    aimUpdate(o),
    tracerUpdate(o),
    hp <= 0 && !DEATH.on && startDeath(),
    deathUpdate(o));
  const e = hp > 0;
  (camKeys(t, o),
    PS.heli && !e && ((PS.heli = !1), (player.visible = !0)),
    PS.heli
      ? (heliUpdate(t, o), (btOn = !1))
      : !e || inCar || inBoat
        ? (btOn = !1)
        : (footUpdate(t, o),
          btOn &&
            (useSt(15 * o), (PS.gr || PS.swim || stamina <= 0) && (btOn = !1)),
          (k.KeyC || k.KeyJ) && fire(),
          !AIM.on &&
            drag &&
            drag.mouse &&
            0 === drag.btn &&
            1 & AIM.mb &&
            (drag.shot || (!drag.m && performance.now() - drag.t > 230)) &&
            ((drag.shot = !0), fire())));
  for (const o of cars)
    if (o === inCar) {
      const [n, a] = axis(),
        s = -a,
        // el botón de nitro acelera por sí solo; no entra si se está frenando
        r = NITRO.step(e && !!(k.ShiftLeft || k.ShiftRight) && n > -0.35, t);
      if (((o.nit = r || o.boostT > 0), o.nit)) {
        const e = Math.sin(o.h),
          n = Math.cos(o.h);
        puff(
          o.g.position.x - 2.3 * e + 0.5 * R(),
          o.g.position.y + 0.7,
          o.g.position.z - 2.3 * n + 0.5 * R(),
          6 * -e,
          R(),
          6 * -n,
          0.35,
          "n",
          1.4,
        );
      }
      NITRO.effects(o, o.nit, t);
      const i = o.stunt && carH(o) > 0.35;
      if (
        (i &&
          e &&
          ((o.spinV =
            (o.spinV || 0) +
            (10.5 * -a - (o.spinV || 0)) * Math.min(1, 10 * t)),
          (o.spin = (o.spin || 0) + o.spinV * t),
          a && (o.spun = !0)),
        drive(o, e ? (r ? 1 : n) : 0, e && !i ? s : 0, e && k.Space && !i, t),
        o.slip > 3 && o.sp > 8 && o.y < 0.1)
      )
        dr += t;
      else {
        dr = 0; // el premio del derrape lo da STUNTS (world/progress.js)
      }
      dr > 0.45 && (lastDrift = tm);
    } else
      o.evDrive && !o.dead
        ? o.evDrive(o, t)
        : o.cop && !o.dead
          ? o.patrol && 0 == stars
            ? ((o.lr.visible = o.lb.visible = !1), aiCar(o, t))
            : copCar(o, t, pp())
          : o.ai && !o.dead
            ? aiCar(o, t)
            : drive(o, 0, 0, !1, t, !0);
  for (const t of cars) carWorld(t);
  carCar();
  for (const t of cars) smash(t);
  (motoUpdate(t), cosUpdate(t));
  for (const o of cars)
    o.sand =
      o.ai && o.sp < 1.5 && beachZone(o.g.position.x, o.g.position.z)
        ? (o.sand || 0) + t
        : 0;
  for (const t of cars)
    t !== inCar &&
      ((t.y < 0.3 &&
        water(t.g.position.x, t.g.position.z) &&
        groundAt(t.g.position.x, t.g.position.z, 0) < 0.2) ||
        (t.sand > 5 &&
          Math.hypot(
            t.g.position.x - cam.position.x,
            t.g.position.z - cam.position.z,
          ) > 60)) &&
      placeAI(t);
  if (
    inCar &&
    inCar.y < 0.3 &&
    water(inCar.g.position.x, inCar.g.position.z) &&
    groundAt(inCar.g.position.x, inCar.g.position.z, 0) < 0.2
  ) {
    const o = inCar,
      e = slopeAt(o.g.position.x, o.g.position.z);
    if (null !== e && e > -0.55) {
      o.g.position.y = e;
      const n = Math.exp(-1.7 * t);
      ((o.vx *= n),
        (o.vz *= n),
        o.sp > 4 &&
          Math.random() < 30 * t &&
          spray(o.g.position.x + 2 * R(), o.g.position.z + 3 * R(), 3, 3, 3));
    } else sinkCar(o);
  }
  if (
    (sinkUpdate(t),
    wakeUpdate(t),
    swellUpdate(t),
    boatsUpdate(t, o, pp(), e),
    rampUpdate(t),
    inCar)
  ) {
    const t = inCar;
    for (const o of RP)
      if (t.y < 0.3 && t.vy <= 0.1 && t.sp > 10 && rampHit(o, t)) {
        (rampDone("r" + RP.indexOf(o)),
          (t.vy = o.mega ? 11.2 + 0.23 * t.sp : 7.7 + 0.17 * t.sp),
          (t.y = 0.05),
          (t.stunt = !0),
          (t.spin = t.spinV = 0),
          (t.spun = !1));
        (sfx([400, 700, 1e3]),
          tm - lastDrift < 2.5 &&
            ((t.vy += 2), (lastDrift = -9), (t.driftRamp = !0)));
      }
  }
  if (inCar) {
    const o = inCar;
    if (carH(o) > 0.3) airT += t;
    else {
      (airT > 0.3 && sfxLand(14), (airT = 0));
    }
  } else airT = 0;
  if (((dcT -= t), dcT <= 0 && (dcomb = 0), inCar && e)) {
    const o = inCar;
    for (const t of enemies)
      !t.dead &&
        o.sp > 7 &&
        o.g.position.y < 2.2 &&
        Math.hypot(
          t.g.position.x - o.g.position.x,
          t.g.position.z - o.g.position.z,
        ) < 2.6 &&
        (killEnemy(t, !0),
        snd(80, 0.2, "sawtooth", 0.1),
        flt("¡Atropellado!", t.g.position.x, 3, t.g.position.z, "#ff6a6a"));
    dragT <= 0 && o.sp > 1 && (camA += wrap(o.h - camA) * Math.min(1, 2.2 * t));
  }
  (vertUpdate(t), neonUpdate(t), lakeUpdate(t), rocketUpdate(t));
  const n = pp(),
    a = PS.pk ? { x: PS.pk.D.x, y: 0, z: PS.pk.D.z } : n;
  let s = null;
  if (!inBoat) {
    const t = inInt(n.x, n.z, 0.35);
    t && (n.y || 0) < t.H - 0.4 && (s = t);
  }
  if (s !== curInt && ((curInt = s), s)) {
    discover("int:" + s.type, s.name);
    const t = tm - (CDW["int" + s.x + s.z] || -99) > 20;
    ((CDW["int" + s.x + s.z] = tm),
      t && zoneToast(s.name + (stars > 0 ? " · a cubierto" : "")));
  }
  if (
    (PEOPLE.tick(t),
    PROGRESS.update(t),
    npcStep(t, n, e),
    sirenYield(t),
    npcCollide(t, n, e),
    wantUpdate(t, n, e),
    stars > 0 && (PS.swim || inBoat) && (PS.escT = tm),
    (stars = Math.min(5, Math.ceil(heat / 40))),
    stars > prevStars && msg("Nivel de búsqueda " + stars, 1800),
    0 == stars && prevStars > 0 && e)
  ) {
    const t = 150 * prevStars;
    ((money += t),
      msg("¡Los despistaste! +$" + t, 2200),
      sfx([600, 800, 1e3, 1300]),
      void 0 !== PS.escT &&
        tm - PS.escT < 20 &&
        comboCd("¡Escape acuático!", 80, 30));
  }
  ((prevStars = stars), (copT -= t), (copT2 -= t));
  let r = 0,
    i = 0;
  for (const t of cars)
    (t.patrol && !t.dead && i++,
      !t.cop ||
        t.blk ||
        t.dead ||
        (t.patrol &&
          !(Math.hypot(t.g.position.x - n.x, t.g.position.z - n.z) < 110)) ||
        r++);
  if (
    ((WANT.patT -= t),
    i < 4 && 0 == stars && WANT.patT <= 0 && ((WANT.patT = 14), mkPatrol()),
    stars > 0 && !PS.pk)
  ) {
    let o = 0;
    for (const t of enemies) t.pol && !t.dead && o++;
    (r < [0, 2, 3, 4, 5, 6][stars] &&
      copT <= 0 &&
      ((copT = stars > 3 ? 2.5 : 4), spawnCop()),
      stars >= 2 &&
        o < 2 * (stars - 1) &&
        copT2 <= 0 &&
        ((copT2 = 5), spawnFoot()),
      stars >= 5 && ((rbT -= t), rbT <= 0 && ((rbT = 14), roadblock(n))));
  } else if (0 == stars)
    for (let o = enemies.length - 1; o >= 0; o--) {
      const e = enemies[o];
      e.pol &&
        ((e.out = (e.out || 0) + t),
        e.out > 6 && (scene.remove(e.g), enemies.splice(o, 1)));
    }
  for (let o = cars.length - 1; o >= 0; o--) {
    const e = cars[o];
    e.cop &&
    e.dead &&
    e !== inCar &&
    ((e.wk = (e.wk || 0) + t),
    e.wk > 18 && Math.hypot(e.g.position.x - n.x, e.g.position.z - n.z) > 45)
      ? (scene.remove(e.g), cars.splice(o, 1))
      : !e.cop ||
        (e.patrol && !e.dead) ||
        (0 == stars
          ? ((e.out = (e.out || 0) + t),
            e.out > 6 && e !== inCar && (scene.remove(e.g), cars.splice(o, 1)))
          : (e.out = 0));
  }
  if (stars > 0 && e && !PS.pk) {
    let o = 0;
    for (const t of enemies) t.pol && !t.dead && o++;
    for (const e of cars)
      if (
        e.cop &&
        !e.dead &&
        e !== inCar &&
        !(
          e.patrol &&
          !e.sees &&
          Math.hypot(e.g.position.x - n.x, e.g.position.z - n.z) > 60
        )
      ) {
        e.dmT = (e.dmT || 0) - t;
        const a = Math.hypot(e.g.position.x - n.x, e.g.position.z - n.z);
        e.dmT <= 0 &&
          WANT.seenT < 2 &&
          o < 10 &&
          (e.dm || 0) < (stars >= 3 ? 2 : 1) &&
          ((!inCar && a < 30 && e.sp < 11) ||
            (e.sp < 2.5 && a < 45) ||
            (e.hp < 50 && a < 45) ||
            (e.blk && a < 40)) &&
          (dismount(e), (o += 2));
      }
  }
  (pickups(t, n),
    missionUpdate(t, n),
    evUpdate(t, o, pp()),
    coverUpdate(t),
    spotUpdate(t),
    arcadeUpdate(o),
    progTick(t, o),
    saveTick(o),
    navUpdate(o, a),
    tutUpdate(t, o, pp()),
    dsUpdate(t));
  for (const o of PT) {
    if (o.l <= 0) continue;
    if (((o.l -= t), o.l <= 0)) {
      o.m.visible = !1;
      continue;
    }
    ((o.m.position.x += o.vx * t),
      (o.m.position.y = Math.max(
        "a" == o.k ? WY : 0.1,
        o.m.position.y + o.vy * t,
      )),
      (o.m.position.z += o.vz * t),
      (o.vy += o.g * t));
    const e = o.l / o.ml;
    o.m.scale.setScalar(
      "s" == o.k
        ? o.sc * (2 - e)
        : "w" == o.k
          ? o.sc * e * 1.4
          : "b" == o.k
            ? o.sc
            : 1.2 * e * o.sc,
    );
  }
  const c = inCar ? 0 : Math.hypot(PS.vx, PS.vz),
    l = !inCar && e && PS.gr && c > 7.8,
    f = PS.swim && !inCar && !inBoat,
    p = !(!inCar || !inCar.moto),
    h = PS.heli
      ? 15.5
      : PS.pk
        ? 7.6
        : PS.lad
          ? 7
          : s
            ? inCar
              ? 8
              : 5.8
            : p
              ? 8.6
              : inCar
                ? 11.2
                : inBoat
                  ? 12.2
                  : f
                    ? 7
                    : l
                      ? 7.4
                      : 6.9,
    d = PS.heli
      ? 6.6
      : PS.pk
        ? 6.2
        : PS.lad
          ? 3.1
          : s
            ? inCar
              ? 13
              : 10.4
            : p
              ? 3.7
              : inCar
                ? 4.6
                : inBoat
                  ? 5.3
                  : f
                    ? 4.6
                    : 3.75,
    u =
      (f || !!inBoat) &&
      !water(n.x, n.z) &&
      waterWV(n.x, n.z) &&
      waterWV(n.x - 6 * Math.sin(camA), n.z - 6 * Math.cos(camA));
  PS.ub = (PS.ub || 0) + ((u ? 1 : 0) - (PS.ub || 0)) * Math.min(1, 6 * o);
  const m = PS.ub,
    x = h + (6.2 - h) * m;
  ((shake = Math.max(0, shake - 3 * t)),
    (camDip = Math.max(0, camDip - 3.2 * o)),
    (camY +=
      ((inCar
        ? (inCar.gy || 0) + 0.5 * (inCar.g.position.y - (inCar.gy || 0))
        : inBoat
          ? inBoat.g.position.y
          : player.position.y) -
        camY) *
      Math.min(1, 9 * o)),
    PS.lad &&
      dragT <= 0 &&
      (camA += wrap(PS.lad.cam - camA) * Math.min(1, 4 * o)));
  const M = l ? 0.2 * Math.abs(Math.sin(PS.ph)) : 0;
  (freeCam(
    n,
    x,
    d + camY + M - camDip,
    (p || inCar ? 1.45 : inBoat || f ? 1.5 : 1.95) + camY - 0.45 * camDip,
    m,
    !(!PS.pk && !s),
    o,
  ),
    aimCam(o),
    l && !AIM.on && cam.rotateZ(0.011 * Math.sin(PS.ph)));
  {
    const e = inCar || inBoat,
      n = e ? e.h : 0,
      a =
        e && PS.lastVeh === e && t > 0
          ? clamp(wrap(n - PS.lastH) / t, -3, 3)
          : 0;
    ((PS.lastVeh = e),
      (PS.lastH = n),
      (PS.roll =
        (PS.roll || 0) +
        ((e && "ps2" == STY.cur
          ? a * Math.min(1, (e.sp || 0) / 22) * 0.016
          : 0) -
          (PS.roll || 0)) *
          Math.min(1, 5 * o)),
      Math.abs(PS.roll) > 4e-4 && cam.rotateZ(PS.roll));
  }
  const y = AIM.on
    ? WP[cur].fov
    : inCar
      ? inCar.nit
        ? 83
        : 65 + clamp(0.6 * (inCar.sp - 17), 0, 10)
      : inBoat
        ? inBoat.sp > 28
          ? 84
          : inBoat.sp > 18
            ? 74
            : 66
        : e
          ? f
            ? PS.spr
              ? 74
              : 65
            : btOn
              ? 55
              : !PS.gr && PS.long
                ? 81
                : c > 7.8
                  ? boost > 0
                    ? 82
                    : 76
                  : 65
          : 65;
  if (
    (Math.abs(cam.fov - y) > 0.1 &&
      ((cam.fov +=
        (y - cam.fov) * Math.min(1, (AIM.on || AIM.k > 0 ? 13 : 6) * o)),
      cam.updateProjectionMatrix()),
    deathCam(n),
    cutaway(n, o),
    zoneUpdate(n, o),
    crossUpdate(),
    marksUpdate(n),
    atmosUpdate(o, n),
    coneUpdate(o, n),
    (shadow.visible =
      !inCar &&
      !inBoat &&
      !PS.heli &&
      !PS.lad &&
      e &&
      !PS.swim &&
      !(
        player.position.y < -0.36 &&
        waterWV(player.position.x, player.position.z)
      )),
    shadow.visible)
  ) {
    const t = player.position,
      o = floorAt(t.x, t.z, t.y);
    (shadow.position.set(t.x, o + (o > 0 ? 0.04 : 0.09), t.z),
      shadow.scale.setScalar(clamp(1 - 0.12 * (t.y - o), 0.45, 1)));
  }
  (pLight.position.set(
    n.x + (inCar ? 5 * Math.sin(inCar.h) : 3 * -Math.sin(camA)),
    (n.y || 0) + 4.5,
    n.z + (inCar ? 5 * Math.cos(inCar.h) : 3 * -Math.cos(camA)),
  ),
    starP.position.copy(cam.position),
    audioUpdate(),
    ($("slow").style.opacity = btOn ? 1 : slowT > 0 ? 0.7 : 0),
    ($("hp").style.width = hp + "%"),
    ($("hp").style.background =
      hp > 50
        ? "linear-gradient(90deg,#00d97e,#5dffb4)"
        : hp > 25
          ? "#ffcc00"
          : "#ff2e63"),
    ($("money").textContent = "$" + money),
    ($("stam").style.width = stamina + "%"),
    ($("stam").style.background =
      boost > 0
        ? "#ff4fd8"
        : tired
          ? "#ff3b30"
          : stamina < 30
            ? "#ff9a3d"
            : "#c6ff3d"),
    ($("fatiga").className = tired ? "stat stm tired" : "stat stm"),
    ($("stt").textContent =
      boost > 0
        ? "Adrenalina " + Math.ceil(boost) + " s"
        : tired
          ? "Fatiga"
          : ""),
    ($("cmb").style.display = cbN > 0 ? "block" : "none"),
    cbN > 0 &&
      (($("cmbt").textContent = "COMBO x" + Math.min(cbN, 8)),
      ($("cmbbar").style.width = Math.max(0, (cbT / 4.5) * 100) + "%")));
  {
    const t = PS.jet && !inCar && !inBoat && !PS.heli;
    (($("nitw").className =
      (inCar || inBoat || t ? "on" : "") + (t ? " jet" : "")),
      ($("nitl").textContent = t ? "JETPACK" : "NITRO " + Math.floor(nitro)),
      (PS.fuelHud = t));
  }
  (helpAuto &&
    tm > 16 &&
    ((hideHelp = !0),
    (helpAuto = !1),
    ($("keys").style.display = "none"),
    ($("hchip").style.display = "block")),
    ($("tod").textContent =
      orbN +
      "/" +
      ORBS.length),
    ($("nit").style.width = (PS.fuelHud ? PS.fuel : nitro) + "%"),
    hudUpdate(),
    ($("sea").style.display = e && PS.swim && seaDist > 40 ? "block" : "none"),
    PS.swim && seaDist > 52
      ? ($("sea").textContent =
          "¡MAR ADENTRO! La corriente te hace daño: regresa")
      : ($("sea").textContent = "¡Corriente fuerte! Regresa a la orilla"),
    ($("wp").textContent = PS.heli
      ? "Helicóptero"
      : PS.pk
        ? PS.pk.name
        : inBoat
          ? "moto" == inBoat.ty
            ? "Moto de agua"
            : "Lancha"
          : inCar
            ? inCar.moto
              ? "En moto"
              : "Al volante"
            : (PS.swim
                ? document.body.classList.contains("tc")
                  ? ""
                  : "Nadando · "
                : "") +
              WP[cur].n +
              " (" +
              WKEY(cur) +
              ")" +
              (cur == HANDS
                ? ""
                : " · " + AMMO.text(cur)) +
              (AIM.on ? " · APUNTANDO" : "")),
    ($("kl").style.display = kills > 0 ? "" : "none"),
    ($("kl").textContent = "Abatidos: " + kills));
  const g = !inCar && !inBoat && e && nearBoat(player.position);
  ((PS.tipT = (PS.tipT || 0) - o),
    PS.tipT <= 0 &&
      ((PS.tipT = 0.2),
      (PS.canOut =
        PS.swim &&
        e &&
        !!climbTarget(player.position.x, player.position.z, face, 3.5))));
  let b = !1;
  if (!inCar && !inBoat && !PS.swim && !PS.heli && !PS.pk && e)
    for (const t of cars)
      !t.dead &&
        Math.abs(t.g.position.y - n.y) < 2.2 &&
        Math.hypot(t.g.position.x - n.x, t.g.position.z - n.z) < 5 &&
        (b = !0);
  let T = "";
  if (!mis && (n.y || 0) > -0.7)
    for (const t of MK)
      Math.hypot(t.x - n.x, t.z - n.z) < 5 &&
        (T = "Pulsa G: misión «" + MT[t.ty] + "»");
  if (
    (!mis &&
      PROG.story < STORY.length &&
      Math.hypot(STM.x - n.x, STM.z - n.z) < 5 &&
      (T = "Pulsa G: HISTORIA «" + STORY[PROG.story].n + "»"),
    (n.y || 0) > -0.7)
  )
    for (const t of SH)
      Math.hypot(t.x - n.x, t.z - n.z) < 5 &&
        (T = "Pulsa G: " + t.n + " ($" + shopCost(t) + ")");
  const S = nearSpot();
  S && (T = "\u2063Pulsa G: " + SPOTN[S.t]);
  const Q = !T && !mis && !ACTS.busy() && ACTS.nearest();
  Q && (T = "\u2063Pulsa G: reto «" + Q.n + "»");
  const z = document.body.classList.contains("tc");
  let v = "";
  PS.heli
    ? (v =
        "Espacio: subir · Shift: bajar · W/S: avanzar · A/D: girar · F: bajar")
    : PS.lad
      ? (v = "W/S: trepar · Shift: rápido · Espacio: soltarse")
      : PS.pk
        ? (v = "Camina a SALIR o al ascensor de la AZOTEA")
        : inCar
          ? inCar.stunt &&
            carH(inCar) > 0.35 &&
            (v = "A/D: gira en el aire y aterriza alineado")
          : inBoat ||
            PS.swim ||
            !e ||
            (heliNear()
              ? (v = "\u2063Pulsa F para pilotar el helicóptero")
              : PS.gr && ladTop(player.position)
                ? (v = "\u2063Pulsa F para bajar por la escalera")
                : nearDoor(2.3) &&
                  (v = "\u2063Pulsa F o empuja la puerta para entrar"));
  let w =
    T ||
    (EVT.cur && EVT.cur.tip) ||
    v ||
    (inCar
      ? inCar.moto
        ? "Espacio: derrape · Shift: nitro · F: bajar · pasa entre bolardos"
        : "Espacio: derrape · Shift: nitro · F: bajar"
      : inBoat
        ? "Shift: turbo · Espacio: saltar (rápido) o frenar · F: bajar · en el aire: A/D, W/S y Shift = trucos"
        : g
          ? "\u2063Pulsa F para subir a la " +
            ("moto" == g.ty ? "moto de agua" : "lancha") +
            (PS.swim && PS.canOut ? " · Espacio: subir a tierra" : "")
          : PS.swim
            ? PS.canOut
              ? "\u2063Espacio: subir a tierra"
              : "Shift: nado rápido · Espacio: impulso · puedes disparar"
            : b
              ? "\u2063Pulsa F para subir al coche"
              : "");
  (z && (w = touchTip(w)),
    PAD.on && PAD.last && (w = padTip(w)),
    w !== tipLast ? ((tipLast = w), (tipAge = 0)) : (tipAge += o),
    w && !T && !/^\u2063/.test(w) && tipAge > 7 && (w = ""),
    ($("tip").textContent = w),
    ($("help").className =
      "hud" + (w ? "" : " empty") + (hideHelp ? " nk" : "")),
    (mx0 = E + MM - a.x - MR),
    (my0 = E + MM - a.z - MR),
    mc.drawImage(off, mx0, my0, 220, 220, 0, 0, 160, 160));
  for (let t = 0; t < MK.length; t++)
    dot(MK[t].x, MK[t].z, PROG.side[t] ? "#35e07a" : "#ffd33d", 5);
  for (const t of SH) dot(t.x, t.z, "gun" == t.k ? "#ff8f00" : "#b98bff", 5);
  (STM.g.visible &&
    (dot(STM.x, STM.z, "#ffffff", 7.5, !0),
    dot(STM.x, STM.z, "#ff4fd8", 5.5, !0)),
    EVT.cur &&
      !EVT.cur.done &&
      Math.floor(3 * tm) % 3 &&
      (dot(EVT.cur.x, EVT.cur.z, "#ffffff", 7, !0),
      dot(EVT.cur.x, EVT.cur.z, "#ff9a1f", 5, !0)),
    mis && mis.wp && dot(mis.wp.x, mis.wp.z, "#35f0ff", 5.5, !0));
  for (const t of PK)
    t.cd <= 0 &&
      ("med" == t.t || "cash" == t.t || "adr" == t.t || "chest" == t.t) &&
      dot(
        t.x,
        t.z,
        "med" == t.t
          ? "#ffffff"
          : "adr" == t.t
            ? "#ff8cf5"
            : "chest" == t.t
              ? "#2fd873"
              : "#7dff8a",
        "adr" == t.t || "chest" == t.t ? 3 : 2.4,
      );
  for (const t of BOATS) {
    const o = t.police && !t.dead;
    t === inBoat ||
      t.dead ||
      dot(
        t.g.position.x,
        t.g.position.z,
        o ? (Math.floor(6 * tm) % 2 ? "#ff3b30" : "#3b6bff") : "#ffffff",
        o ? 4 : 2.4,
        o && stars > 0,
      );
  }
  for (const t of cars) {
    const o = t.cop && !t.dead;
    dot(
      t.g.position.x,
      t.g.position.z,
      o
        ? Math.floor(6 * tm) % 2
          ? "#ff3b30"
          : "#3b6bff"
        : t.dead
          ? "#444"
          : "#4aa3ff",
      o ? 4 : 2.6,
      o && stars > 0,
    );
  }
  for (const t of enemies)
    t.dead ||
      dot(
        t.g.position.x,
        t.g.position.z,
        t.civ ? "#bbb" : t.pol ? "#3b6bff" : "#ff3b30",
        t.civ ? 2 : 3,
      );
  for (const t of PK)
    "wpn" == t.t && t.cd <= 0 && !OWN[t.v] && dot(t.x, t.z, "#ff7a1f", 5.5);
  (drawConesMini(),
    drawRouteMini(),
    drawVertMini(a),
    dot(a.x, a.z, "#fff", 4.5),
    stars > 0 &&
      ((mc.strokeStyle = Math.floor(4 * tm) % 2 ? "#ff3b30" : "#3b6bff"),
      (mc.lineWidth = 3),
      mc.strokeRect(1.5, 1.5, 157, 157)));
}
function loop(t) {
  const o = Math.max(0, Math.min(0.05, (t - last) / 1e3));
  return (
    (last = t),
    padPoll(o),
    /* [APP] menú principal: sin simulación */
    APP.inMenu && !cfgOpen
      ? (APP.menuFrame(t), void requestAnimationFrame(loop))
      : mapOpen
      ? (t - (BM.drawn || 0) > 120 && ((BM.drawn = t), drawBigMap()),
        void requestAnimationFrame(loop))
      : cfgOpen
        ? (WARD.on
            ? wardFrame(o)
            : t - (BM.drawn || 0) > 90 && ((BM.drawn = t), renderFrame()),
          void requestAnimationFrame(loop))
        : (update(
            o *
              (hp <= 0
                ? 0.2
                : hp > 0 && !inCar && btOn
                  ? 0.38
                  : hp > 0 && slowT > 0
                    ? 0.5
                    : 1),
            o,
          ),
          renderFrame(),
          void requestAnimationFrame(loop))
  );
}
for (const t of RP)
  ((t.axX = isRoad(t.x + 11, t.z) && isRoad(t.x - 11, t.z)),
    (t.axZ = isRoad(t.x, t.z + 11) && isRoad(t.x, t.z - 11)),
    (t.k = 0),
    (t.yaw = 0),
    (t.on = !1),
    (t.m.rotation.order = "YXZ"),
    (t.m.visible = !1));
// ---------- v6: rampas de calle que solo existen al conducir y miran hacia donde vas ----------
const RAMP_LOCK = 9.5;
// a menos de esta distancia la rampa ya no aparece ni cambia (nunca bajo el coche)
function rampUpdate(dt) {
  const o = hp > 0 ? inCar : null;
  for (const r of RP) {
    if (r.fix) {
      r.on = true;
      r.k = 1;
      r.yaw = r.fyaw;
      r.m.visible = true;
      r.m.rotation.set(-0.22, r.yaw, 0);
      r.m.position.y = 0.6;
      continue;
    }
    if (!o) r.on = false;
    else {
      const p = o.g.position,
        d = Math.hypot(p.x - r.x, p.z - r.z);
      if (d > 150) r.on = false;
      else {
        const moving = Math.hypot(o.vx, o.vz) > 3,
          vx = moving ? o.vx : Math.sin(o.h),
          vz = moving ? o.vz : Math.cos(o.h),
          l = Math.hypot(vx, vz) || 1;
        const useX = r.axX && (!r.axZ || Math.abs(vx) > Math.abs(vz)),
          comp = (useX ? vx : vz) / l;
        if (Math.abs(comp) > 0.45 && d > RAMP_LOCK) {
          const yaw = useX
            ? comp > 0
              ? Math.PI / 2
              : -Math.PI / 2
            : comp > 0
              ? 0
              : Math.PI;
          if (!r.on || r.yaw !== yaw) {
            r.yaw = yaw;
            r.k = 0;
            r.on = true;
          }
        }
      }
    }
    r.k = clamp(r.k + (r.on ? dt * 3.2 : -dt * 6), 0, 1);
    r.m.visible = r.k > 0.02;
    if (r.m.visible) {
      r.m.rotation.set(-0.22 * r.k, r.yaw, 0);
      r.m.position.y = -0.32 + 0.92 * r.k;
    }
  }
}
// solo lanza si la rampa ya se desplegó y entras por su lado bajo
function rampHit(r, o) {
  if (!r.on || r.k < 0.9) return false;
  const p = o.g.position,
    dx = Math.sin(r.yaw),
    dz = Math.cos(r.yaw),
    al = (p.x - r.x) * dx + (p.z - r.z) * dz,
    sd = (p.x - r.x) * dz - (p.z - r.z) * dx;
  return Math.abs(sd) < 3.6 && Math.abs(al) < 6 && o.vx * dx + o.vz * dz > 7;
}
// ---------- v6: armas escondidas por zonas ----------
const WSPOTS = [];
{
  const t = (t, o) => {
      for (let e = 0; e < 16; e += 0.8)
        for (let n = 0; n < 16; n++) {
          const a = t + Math.sin(0.3927 * n) * e,
            s = o + Math.cos(0.3927 * n) * e;
          if (!water(a, s) && !isRoad(a, s) && !overlaps(a, s, 1.3, 0))
            return { x: a, z: s, y: 0 };
        }
      return { x: t, z: o, y: 0 };
    },
    o = (t, o, e) => {
      (mkPk("wpn", o.x, o.z, t, 0, o.y),
        WSPOTS.push({ w: t, x: o.x, z: o.z, y: o.y, place: e }));
    };
  (o(1, t(12, 22), "Parque Central, junto al inicio"),
    o(2, t(-60, -178), "Puerto Industrial"),
    o(3, t(ISL.x - 3, ISL.z), "Isla Coco (llega nadando o en lancha)"));
  {
    let t = null,
      e = 1e9;
    for (const o of LAD) {
      if (o.top < 18 || o.top > 48) continue;
      const n = Math.hypot(o.x - 66, o.z - 82);
      n < e && ((e = n), (t = o));
    }
    t = t || LAD[0];
    let n = { x: t.ix, z: t.iz, y: t.top };
    for (const o of [2.2, 1.4, 0.7]) {
      const e = t.ix - t.n[0] * o,
        a = t.iz - t.n[1] * o;
      if (!overlaps(e, a, 0.5, t.top)) {
        n = { x: e, z: a, y: t.top };
        break;
      }
    }
    o(
      4,
      n,
      "Azotea con escalera en el Centro Financiero (" +
        Math.round(t.top) +
        " m)",
    );
  }
  o(
    5,
    { x: LAG.x, z: LAG.z - 5.6, y: 0.25 },
    "Isla escenario de la Laguna Neón",
  );
  for (const [t, o, e, n] of [
    [LAG.x + 6, LAG.z + 2, 180, 0.25],
    [LAG.x - 6, LAG.z - 1, 180, 0.25],
  ])
    mkPk("cash", t, o, e, 0, n);
  {
    const o = t(LAG.x + 8, LAG.z + 51);
    mkPk("adr", o.x, o.z);
  }
  for (const t of PK) ("wpn" != t.t && 0.25 != t.y) || (t.it.position.y = 0);
}
// ---------- v7: progresión: historia, actividades, descubrimientos y desbloqueos ----------
// ---------- v8: Vestidor — personalización de la protagonista y de sus vehículos ----------
// [id, nombre, color, precio, desbloqueo gratuito]
// materiales propios por prenda: la copia montada en la moto y la del vestidor los comparten
const newStats = () => ({
    play: 0,
    foot: 0,
    car: 0,
    boat: 0,
    heli: 0,
    shots: 0,
    hits: 0,
    kills: 0,
    ok: 0,
    fail: 0,
    jumps: 0,
    air: 0,
    earned: 0,
    deaths: 0,
  }),
  COL8 = {
    turq: ["Turquesa", 3139286],
    rosa: ["Rosa neón", 16732120],
    oro: ["Dorado", 16765757],
    violeta: ["Violeta", 10447871],
    rojo: ["Rojo", 15022139],
    lima: ["Verde lima", 9305914],
    platino: ["Platino", 15526626],
    noche: ["Azabache", 2762291],
  },
  cI = (t, o, e) => [t, COL8[t][0], COL8[t][1], o, e],
  COS = {
    hair: {
      n: "Cabello",
      tab: "ropa",
      it: [
        cI("turq", 0),
        cI("rosa", 600, "rosa"),
        cI("oro", 600, "oro"),
        cI("violeta", 400),
        cI("rojo", 400),
        cI("lima", 400),
        cI("noche", 300),
        cI("platino", 500),
      ],
    },
    acc: {
      n: "Detalles",
      tab: "ropa",
      it: [
        cI("turq", 0),
        cI("rosa", 200, "rosa"),
        cI("oro", 200, "oro"),
        cI("violeta", 200),
        cI("rojo", 200),
        cI("lima", 200),
        cI("platino", 200),
      ],
    },
    top: {
      n: "Blusa",
      tab: "ropa",
      it: [
        ["gris", "Gris perla", 14343650, 0],
        ["negra", "Negra", 2303020, 250],
        ["rosa", "Rosa", 16748487, 300],
        ["roja", "Roja", 12988219, 300],
        ["azul", "Azul", 3829720, 300],
        ["amarilla", "Amarilla", 15909424, 300],
      ],
    },
    skirt: {
      n: "Falda",
      tab: "ropa",
      it: [
        ["negra", "Negra", 1381659, 0],
        ["morada", "Morada", 5977231, 200],
        ["roja", "Roja", 10101296, 200],
        ["mezclilla", "Mezclilla", 4022944, 200],
        ["blanca", "Blanca", 15132910, 200],
        ["rosa", "Rosa", 14236300, 200],
      ],
    },
    sleeve: {
      n: "Mangas",
      tab: "ropa",
      it: [
        ["grafito", "Grafito", 2764088, 0],
        ["blancas", "Blancas", 15132910, 150],
        ["vino", "Vino", 8004418, 150],
        ["azul", "Azules", 2772118, 150],
        ["moradas", "Moradas", 5977231, 150],
      ],
    },
    legs: {
      n: "Medias",
      tab: "ropa",
      it: [
        ["negras", "Negras", 1315866, 0],
        ["vino", "Vino", 5642284, 150],
        ["grises", "Grises", 6514549, 150],
        ["blancas", "Blancas", 14212066, 150],
      ],
    },
    boots: {
      n: "Botas",
      tab: "ropa",
      it: [
        ["negras", "Negras", 723728, 0],
        ["blancas", "Blancas", 14935790, 200],
        ["rosas", "Rosas", 14236300, 250],
        ["rojas", "Rojas", 11543086, 250],
        ["moradas", "Moradas", 5977231, 250],
      ],
    },
    paint: {
      n: "Pintura",
      tab: "veh",
      it: [
        ["orig", "La original", null, 0],
        ["rojo", "Rojo carrera", 13840175, 300],
        ["azul", "Azul", 1668818, 300],
        ["negro", "Negro", 1776674, 300],
        ["blanco", "Blanco", 15659252, 300],
        ["rosa", "Rosa chicle", 16728193, 300],
        ["lima", "Lima", 7788602, 300],
        ["naranja", "Naranja", 16742943, 300],
        ["morado", "Morado", 8073202, 300],
        ["oro", "Oro", 14725690, 900],
      ],
    },
    neon: {
      n: "Neón inferior",
      tab: "veh",
      it: [
        ["orig", "El original", null, 0],
        ["off", "Sin neón", null, 0],
        ["cian", "Cian", 2221823, 250],
        ["rosa", "Rosa", 16725448, 250],
        ["lima", "Lima", 9305914, 250],
        ["violeta", "Violeta", 10447871, 250],
        ["oro", "Dorado", 16761375, 350],
        ["arco", "Arcoíris", "arco", 1200],
      ],
    },
    trail: {
      n: "Estela",
      tab: "veh",
      it: [
        ["no", "Sin estela", null, 0],
        ["cian", "Cian", 2221823, 500],
        ["rosa", "Rosa", 16725448, 500],
        ["lima", "Lima", 9305914, 500],
        ["fuego", "Fuego", "fuego", 800],
        ["arco", "Arcoíris", "arco", 1500],
      ],
    },
  },
  newCos = () => ({
    own: {},
    eq: Object.fromEntries(Object.keys(COS).map((t) => [t, COS[t].it[0][0]])),
  }),
  cosItem = (t, o) => COS[t].it.find((t) => t[0] == o) || COS[t].it[0],
  cosOwned = (t, o) =>
    !o[3] || !!PROG.cos.own[t + ":" + o[0]] || !(!o[4] || !PROG.unlock[o[4]]),
  SLOTM = {};
for (const t of [
  "hair",
  "hair2",
  "acc",
  "acc2",
  "top",
  "skirt",
  "sleeve",
  "legs",
  "boots",
])
  SLOTM[t] = new THREE.MeshLambertMaterial({ color: 16777215 });
{
  const t = player.userData,
    o = (o) => {
      for (let e = o.parent; e; e = e.parent)
        if (e === t.tL || e === t.tR) return !0;
      return !1;
    },
    e = {
      14343650: "top",
      1381659: "skirt",
      2764088: "sleeve",
      1315866: "legs",
      723728: "boots",
    },
    n = [];
  rig.traverse((t) => {
    t.isMesh && t !== gun && n.push(t);
  });
  for (const t of n) {
    const n = Object.keys({ 3139286: 1, 2078891: 1, ...e })
      .map(Number)
      .find((o) => t.material === M[o]);
    if (void 0 !== n)
      if (3139286 === n || 2078891 === n) {
        const e =
          (o(t) || (t.parent === rig && t.position.y > 0.5) ? "hair" : "acc") +
          (2078891 === n ? "2" : "");
        t.material = SLOTM[e];
      } else t.material = SLOTM[e[n]];
  }
}
function applyChar(eq) {
  for (const s of ["hair", "acc", "top", "skirt", "sleeve", "legs", "boots"])
    SLOTM[s].color.setHex(cosItem(s, eq[s])[2]);
  for (const s of ["hair", "acc"])
    SLOTM[s + "2"].color.copy(SLOTM[s].color).multiplyScalar(0.76);
}
let COSV = 1;
// pintura y neón sobre cualquier vehículo; 'orig' devuelve lo que traía
function vehCos(car, eq) {
  if (!car || car.dead) return;
  const P = cosItem("paint", eq.paint),
    N = cosItem("neon", eq.neon);
  if (P[2] === null) {
    if (car.base8 !== undefined) {
      car.col0 = car.base8;
      car.bm.color.setHex(car.base8);
      delete car.base8;
    }
  } else if (!car.cop) {
    if (car.base8 === undefined) car.base8 = car.col0;
    car.col0 = P[2];
    car.bm.color.setHex(P[2]);
  }
  const custom = N[2] !== null;
  if (custom && !car.ug) {
    addUnderglow(car);
    car.ugAdded = true;
    if (car.moto) car.ug.scale.set(0.4, 1, 0.52);
  }
  if (car.ug) {
    if (!car.ug0) car.ug0 = car.ug.children.map((m) => m.material);
    if (custom) {
      if (!car.ugM) car.ugM = [car.ug0[0].clone(), car.ug0[1].clone()];
      car.ug.children.forEach((m, i) => (m.material = car.ugM[i ? 1 : 0]));
      if (N[2] !== "arco") for (const m of car.ugM) m.color.setHex(N[2]);
    } else car.ug.children.forEach((m, i) => (m.material = car.ug0[i]));
    car.ug.visible = N[0] !== "off" && !(N[0] === "orig" && car.ugAdded);
  }
  if (car.moto && car.mn) {
    if (car.mn0 === undefined) car.mn0 = car.mn.color.getHex();
    car.mn.color.setHex(custom && N[2] !== "arco" ? N[2] : car.mn0);
    car.mn.visible = N[0] !== "off";
  }
}
// estela: dos cintas de luz (una en la moto) que se desvanecen
const RB = new THREE.Color(),
  rainbow = (t) =>
    RB.setHSL((performance.now() / 2600 + (t || 0)) % 1, 1, 0.58),
  RIBN = 30;
function mkRibbon(sc) {
  const g = new THREE.BufferGeometry(),
    pos = new Float32Array(RIBN * 6),
    col = new Float32Array(RIBN * 6),
    idx = [];
  for (let i = 0; i < RIBN - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(
    g,
    ns(
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    ),
  );
  m.frustumCulled = false;
  m.visible = false;
  sc.add(m);
  return { m, pts: [] };
}
function ribbonDraw(R, kind) {
  const L = R.pts;
  R.m.visible = L.length > 1;
  if (L.length < 2) return;
  const pos = R.m.geometry.attributes.position.array,
    col = R.m.geometry.attributes.color.array,
    C = new THREE.Color();
  for (let i = 0; i < RIBN; i++) {
    const q = L[Math.min(i, L.length - 1)],
      f = Math.max(0, 1 - q.age / 0.5) * (i < L.length ? 1 : 0),
      w = 0.07 + 0.2 * f;
    pos.set(
      [
        q.x - q.lx * w,
        q.y,
        q.z - q.lz * w,
        q.x + q.lx * w,
        q.y + 0.16 * f,
        q.z + q.lz * w,
      ],
      i * 6,
    );
    if (kind === "arco") C.copy(rainbow(i * 0.028));
    else if (kind === "fuego") C.setHSL(0.13 * f, 1, 0.55);
    else C.setHex(kind);
    C.multiplyScalar(f);
    col.set([C.r, C.g, C.b, C.r, C.g, C.b], i * 6);
  }
  R.m.geometry.attributes.position.needsUpdate = true;
  R.m.geometry.attributes.color.needsUpdate = true;
}
const TRAIL = [mkRibbon(scene), mkRibbon(scene)];
let ribT = 0;
function ribClear() {
  for (const R of TRAIL) {
    R.pts.length = 0;
    R.m.visible = false;
  }
}
function cosUpdate(dt) {
  const o = inCar,
    eq = PROG.cos.eq;
  if (o && o.cosV !== COSV) {
    vehCos(o, eq);
    o.cosV = COSV;
  }
  if (o && eq.neon === "arco") {
    const c = rainbow();
    if (o.ugM) for (const m of o.ugM) m.color.copy(c);
    if (o.mn) o.mn.color.copy(c);
  }
  const kind = cosItem("trail", eq.trail)[2];
  ribT -= dt;
  const emit = kind !== null && o && !o.dead && o.sp > 8;
  for (let j = 0; j < 2; j++) {
    const R = TRAIL[j];
    for (const q of R.pts) q.age += dt;
    while (R.pts.length && R.pts[R.pts.length - 1].age > 0.5) R.pts.pop();
    if (emit && (j === 0 || !o.moto)) {
      const fx = Math.sin(o.h),
        fz = Math.cos(o.h),
        s = o.moto ? 0 : j ? 0.82 : -0.82,
        back = o.moto ? 1.3 : 2.2,
        p = o.g.position,
        q = {
          x: p.x - fx * back + fz * s,
          y: p.y + (o.moto ? 0.92 : 0.7),
          z: p.z - fz * back - fx * s,
          lx: fz,
          lz: -fx,
          age: 0,
        };
      if (R.pts.length && Math.hypot(R.pts[0].x - q.x, R.pts[0].z - q.z) > 7)
        R.pts.length = 0;
      if (ribT <= 0 || R.pts.length < 2) {
        R.pts.unshift(q);
        if (R.pts.length > RIBN) R.pts.pop();
      } else Object.assign(R.pts[0], q);
    }
    ribbonDraw(R, kind === null ? 0 : kind);
  }
  if (ribT <= 0) ribT = 0.018;
}
// escaparate aparte, con su propia cámara: funciona estés donde estés (agua, interiores, dentro del coche)
const WARD = {
  on: !1,
  tab: "ropa",
  veh: "moto",
  try: null,
  yaw: 0.5,
  spin: 0,
  drag: null,
  scene: null,
  cam: null,
  obj: null,
  car: {},
  rib: null,
};
function wardBuild() {
  const S = (WARD.scene = new THREE.Scene());
  S.background = new THREE.Color(0x1b1136);
  S.add(new THREE.HemisphereLight(0xe8eeff, 0x4a3c63, 0.92));
  const d = new THREE.DirectionalLight(0xfff1dd, 0.6);
  d.position.set(3, 6, 4);
  S.add(d);
  const fl = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.9, 0.2, 32),
    new THREE.MeshLambertMaterial({ color: 0x2b2350 }),
  );
  fl.position.y = -0.11;
  S.add(fl);
  for (const [r, c] of [
    [3.62, 0x45fff0],
    [2.6, 0xff4fd8],
  ]) {
    const t = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.04, 6, 48),
      ns(new THREE.MeshBasicMaterial({ color: c })),
    );
    t.rotation.x = Math.PI / 2;
    t.position.y = 0.02;
    S.add(t);
  }
  WARD.cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  WARD.rib = [mkRibbon(S), mkRibbon(S)];
}
const wardEq = () => {
  const t = Object.assign({}, PROG.cos.eq);
  return (WARD.try && (t[WARD.try[0]] = WARD.try[1]), t);
};
function wardCar(ty) {
  if (WARD.car[ty]) return WARD.car[ty];
  const c = mkCar(ty == "moto" ? 0xff2f92 : 0x23c9ff, 0, 0, 0, { ty });
  cars.splice(cars.indexOf(c), 1);
  scene.remove(c.g);
  c.beam.visible = false;
  if (ty == "moto") c.mn.color.setHex((c.mn0 = 0x21e6ff));
  return (WARD.car[ty] = c);
}
function wardShow() {
  if (!WARD.scene) wardBuild();
  const eq = wardEq();
  applyChar(eq);
  if (WARD.obj) WARD.scene.remove(WARD.obj);
  if (WARD.tab == "ropa") {
    const d = rig.clone(true);
    d.position.set(0, 2 * HS, 0);
    d.rotation.set(0, 0, 0);
    d.scale.setScalar(HS);
    d.visible = true;
    const at = (m) => d.children[rig.children.indexOf(m)],
      u = player.userData;
    for (const m of [u.aL, u.aR, u.lL, u.lR]) {
      const q = at(m);
      if (q) q.rotation.set(0, 0, 0);
    }
    {
      const q = at(u.aL),
        r = at(u.aR);
      if (q) q.rotation.z = -0.12;
      if (r) {
        r.rotation.z = 0.12;
        const i = u.aR.children.indexOf(gun);
        if (i >= 0) r.children[i].visible = false;
      }
    }
    WARD.obj = d;
  } else {
    const c = wardCar(WARD.veh);
    vehCos(c, eq);
    WARD.obj = c.g;
  }
  WARD.scene.add(WARD.obj);
}
function wardFrame(rdt) {
  const W = WARD,
    veh = W.tab == "veh",
    eq = wardEq();
  if (!W.drag) W.yaw += rdt * 0.45;
  const w = innerWidth,
    h = innerHeight,
    tall = w < h * 1.05,
    cm = W.cam;
  cm.aspect = w / h;
  const dist = (veh ? (W.veh == "moto" ? 7.2 : 11) : 6.2) * (tall ? 1.25 : 1),
    hy = veh ? 0.8 : 1.2;
  cm.position.set(
    Math.sin(W.yaw) * dist,
    hy + (veh ? 2.3 : 0.8),
    Math.cos(W.yaw) * dist,
  );
  cm.lookAt(0, hy, 0);
  cm.setViewOffset(w, h, tall ? 0 : w * 0.2, tall ? h * 0.23 : 0, w, h);
  cm.updateProjectionMatrix();
  const kind = veh ? cosItem("trail", eq.trail)[2] : null,
    moto = W.veh == "moto";
  for (let j = 0; j < 2; j++) {
    const R = W.rib[j];
    R.pts.length = 0;
    if (kind !== null && (j === 0 || !moto))
      for (let i = 0; i < RIBN; i++) {
        const s = moto ? 0 : j ? 0.82 : -0.82;
        R.pts.push({
          x: s + (Math.sin(i * 0.35 + performance.now() / 260) * 0.06 * i) / 8,
          y: moto ? 0.92 : 0.7,
          z: -(moto ? 1.3 : 2.2) - i * 0.12,
          lx: 1,
          lz: 0,
          age: (i / RIBN) * 0.5,
        });
      }
    ribbonDraw(R, kind === null ? 0 : kind);
  }
  if (veh && eq.neon === "arco") {
    const c = W.car[W.veh],
      k = rainbow();
    if (c.ugM) for (const m of c.ugM) m.color.copy(k);
    if (c.mn) c.mn.color.copy(k);
  }
  renderer.setRenderTarget(null);
  renderer.render(W.scene, cm);
}
function wardUI() {
  $("wmoney").textContent = "$" + Math.round(money);
  const t = $("wslots");
  t.innerHTML = "";
  for (const t of document.querySelectorAll("#wtabs button"))
    t.classList.toggle("sel", t.dataset.w == "tab:" + WARD.tab);
  $("wveh").style.display = "veh" == WARD.tab ? "flex" : "none";
  for (const t of document.querySelectorAll("#wveh button"))
    t.classList.toggle("sel", t.dataset.w == "veh:" + WARD.veh);
  for (const o in COS) {
    const e = COS[o];
    if (e.tab != WARD.tab) continue;
    const n = document.createElement("div");
    ((n.className = "wr"), (n.innerHTML = "<span>" + e.n + "</span>"));
    for (const t of e.it) {
      const e = document.createElement("button"),
        a = cosOwned(o, t),
        s = PROG.cos.eq[o] == t[0],
        r = WARD.try && WARD.try[0] == o && WARD.try[1] == t[0];
      ((e.className =
        "sw" + (s ? " eq" : "") + (r ? " try" : "") + (a ? "" : " lk")),
        (e.title = t[1]),
        e.setAttribute("aria-label", t[1] + (a ? "" : " $" + t[3])));
      const i =
        null === t[2]
          ? "#2a2f45"
          : "arco" === t[2]
            ? "linear-gradient(90deg,#ff3b30,#ffd33d,#7dff8a,#45fff0,#9f6bff)"
            : "fuego" === t[2]
              ? "linear-gradient(0deg,#ff3b00,#ffd33d)"
              : "#" + t[2].toString(16).padStart(6, "0");
      ((e.innerHTML =
        '<i style="background:' +
        i +
        '">' +
        (null === t[2] ? ICON("off" == t[0] || "no" == t[0] ? "close" : "star") : "") +
        "</i><small>" +
        (s ? ICON("check") : a ? "" : "$" + t[3]) +
        "</small>"),
        e.addEventListener("click", () => wardPick(o, t)),
        (e.dataset.k = o + ":" + t[0]),
        n.appendChild(e));
    }
    t.appendChild(n);
  }
  const o = $("wbuy");
  if (((o.innerHTML = ""), WARD.try)) {
    const [t, e] = WARD.try,
      n = cosItem(t, e),
      a = document.createElement("span");
    ((a.textContent = "Probando: " + COS[t].n + " · " + n[1]),
      o.appendChild(a));
    const s = document.createElement("button");
    ((s.id = "wbuybtn"),
      (s.textContent =
        money >= n[3]
          ? "Comprar y usar · $" + n[3]
          : "Te faltan $" + Math.ceil(n[3] - money)),
      (s.disabled = money < n[3]),
      s.addEventListener("click", wardBuy),
      o.appendChild(s));
  } else
    o.textContent =
      WARD.msg ||
      ("ropa" == WARD.tab
        ? "Toca un color para probarlo. Gana dinero con misiones, rampas y acrobacias."
        : "Se aplica a cualquier vehículo que conduzcas, también a los del garaje.");
}
function wardPick(t, o) {
  ((WARD.msg = ""),
    cosOwned(t, o)
      ? ((PROG.cos.eq[t] = o[0]),
        (WARD.try = null),
        COSV++,
        (WARD.msg = "Puesto: " + COS[t].n + " · " + o[1]),
        autoSoon(),
        sfxUI())
      : ((WARD.try = [t, o[0]]), sfxUI()),
    wardShow(),
    wardRefocus(t + ":" + o[0]));
}
function wardBuy() {
  if (!WARD.try) return;
  const [t, o] = WARD.try,
    e = cosItem(t, o);
  money < e[3] ||
    cosOwned(t, e) ||
    ((money -= e[3]),
    (PROG.cos.own[t + ":" + o] = 1),
    (PROG.cos.eq[t] = o),
    (WARD.try = null),
    COSV++,
    (WARD.msg = "Comprado: " + COS[t].n + " · " + e[1]),
    sfx([600, 900, 1200]),
    autoSoon(),
    wardShow(),
    wardRefocus(t + ":" + o));
}
function wardRefocus(key) {
  wardUI();
  if (PAD.focus) {
    const el = document.querySelector('#wslots button[data-k="' + key + '"]');
    padClearFocus();
    if (el) {
      PAD.focus = el;
      el.classList.add("gpf");
    }
  }
}
function openWard() {
  if (!cfgOpen) openCfg();
  if (!cfgOpen) return;
  WARD.on = true;
  WARD.try = null;
  WARD.msg = "";
  if (inCar) {
    WARD.tab = "veh";
    WARD.veh = inCar.moto ? "moto" : "auto";
  } else WARD.tab = "ropa";
  $("cfg").classList.add("ward");
  document.body.classList.add("warding");
  padClearFocus();
  wardShow();
  wardUI();
  if (ac && ac.state != "running") ac.resume();
}
function leaveWard() {
  if (!WARD.on) return;
  WARD.on = false;
  WARD.try = null;
  WARD.drag = null;
  $("cfg").classList.remove("ward");
  document.body.classList.remove("warding");
  applyChar(PROG.cos.eq);
  if (inCar) inCar.cosV = 0;
  padClearFocus();
}
// carga segura de lo guardado (incluye las partidas de v7, que solo tenían "acento")
function loadCos(raw, accent) {
  const c = newCos();
  if (raw && typeof raw == "object") {
    for (const key in raw.own && typeof raw.own == "object" ? raw.own : {}) {
      const [s, id] = key.split(":");
      if (
        Object.prototype.hasOwnProperty.call(COS, s) &&
        COS[s].it.some((q) => q[0] === id)
      )
        c.own[key] = 1;
    }
    for (const s in COS) {
      const id = raw.eq && raw.eq[s],
        it = COS[s].it.find((q) => q[0] === id);
      if (
        it &&
        (!it[3] || c.own[s + ":" + id] || (it[4] && PROG.unlock[it[4]]))
      )
        c.eq[s] = id;
    }
  } else if ((accent === "rosa" || accent === "oro") && PROG.unlock[accent])
    c.eq.hair = c.eq.acc = accent;
  return c;
}
const newProg = () => ({
  story: 0,
  side: {},
  places: {},
  ramps: {},
  orbs: [],
  rec: {},
  med: {},
  col: {},
  unlock: {},
  cos: newCos(),
  paid: {},
  stats: newStats(),
});
let PROG = newProg();
// avisos en cola, para que dos recompensas no se tapen entre sí
const PM = { money: 0, x: 0, z: 0, mode: "", t: 0 },
  PLACES = [
    "🌳 Parque",
    "🏙 Centro Financiero",
    "🏗 Puerto Industrial",
    "🏡 Suburbios",
    "🏘 Barrio Residencial",
    "🌿 Afueras",
    "🌊 Malecón",
    "🛣 Autopista Costera",
    "🔄 Glorieta de retorno",
    "🌊 Río",
    "🌊 Bahía",
    "⚓ Muelle Neón",
    "🏖 Playa Neón",
    "🌅 Playa del Sol",
    "🌴 Isla Coco",
    "🎡 Laguna Neón",
    "✨ Paseo de las Luces",
    "📦 Patio de Contenedores",
    "🏮 Mercado Linterna",
    "🕹 Plaza Holográfica",
    "🤸 Parque Extremo",
    "int:almacen",
    "int:tienda",
    "int:arcade",
    "int:taller",
    "int:hotel",
  ],
  UNL = {
    rayo: { n: "Deportivo Rayo", k: "veh", how: "Historia · capítulo 2" },
    furgon: {
      n: "Furgón blindado",
      k: "veh",
      how: "Completa 4 misiones secundarias distintas",
    },
    fantasma: { n: "Fantasma Neón", k: "veh", how: "Termina la historia" },
    rosa: {
      n: "Rosa neón gratis (Vestidor)",
      k: "look",
      how: "Descubre 10 lugares",
    },
    oro: { n: "Dorado gratis (Vestidor)", k: "look", how: "Reúne 30 orbes" },
    nitro: {
      n: "Nitro mejorado (+60 % de recarga)",
      k: "perk",
      how: "Salta 6 rampas distintas (calle o agua)",
    },
    armero: {
      n: "Armería a mitad de precio",
      k: "perk",
      how: "Abate 20 pandilleros",
    },
  },
  VEHU = {
    rayo: { ty: "sport", col: 2345471, hp: 90 },
    furgon: { ty: "van", col: 2106412, hp: 300, m: 2.3 },
    fantasma: { ty: "sport", col: 1511967, hp: 140, mx: 32.5, pw: 9 },
    centella: {
      ty: "moto",
      col: 16723858,
      hp: 90,
      free: !0,
      n: "Moto Centella",
    },
  },
  sideTotal = () => MK.length,
  sideCount = () => Object.keys(PROG.side).length,
  placeCount = () => Object.keys(PROG.places).length,
  rampCount = () => Object.keys(PROG.ramps).length,
  NOTEQ = [];
let noteT = 0;
function note(t, s, col, snd2) {
  if (NOTEQ.length < 8) NOTEQ.push([t, s, col, snd2]);
}
function noteUpdate(rdt) {
  noteT -= rdt;
  if (noteT <= 0 && NOTEQ.length && !DEATH.on) {
    const [t, s, col, n] = NOTEQ.shift();
    banner(t, s, col);
    if (n !== 0) sfx([660, 880, 1180]);
    noteT = 1.75;
  }
}
function unlock(t) {
  if (PROG.unlock[t]) return !1;
  PROG.unlock[t] = 1;
  const o = UNL[t];
  return (
    note(
      o.n,
      "veh" == o.k
        ? "Pídelo en Ajustes → Garaje"
        : "look" == o.k
          ? "Gratis en Ajustes → Vestidor"
          : "heli" == o.k
            ? "Te espera en la azotea del helipuerto"
            : "Mejora activada",
      "#ffd33d",
    ),
    autoSoon(),
    !0
  );
}
function payOnce(id, n, t, s) {
  if (PROG.paid[id]) return;
  PROG.paid[id] = 1;
  money += n;
  note(t, s + " · +$" + n, "#ffd33d");
}
function checkUnlocks() {
  (sideCount() >= 4 && unlock("furgon"),
    placeCount() >= 10 && unlock("rosa"),
    orbN >= 30 && unlock("oro"),
    rampCount() >= 6 && unlock("nitro"),
    PROG.stats.kills >= 20 && unlock("armero"),
    PROG.stats.kills >= 10 &&
      payOnce("k10", 500, "Actividad de combate", "10 pandilleros abatidos"),
    PROG.stats.kills >= 40 &&
      payOnce("k40", 2e3, "Actividad de combate", "40 pandilleros abatidos"),
    placeCount() >= PLACES.length &&
      payOnce(
        "expl",
        2500,
        "Explorador total",
        "Descubriste toda la ciudad",
      ),
    RP.length &&
      Object.keys(PROG.ramps).filter((t) => "r" == t[0]).length >= RP.length &&
      payOnce("ramps", 1500, "Saltador total", "Todas las rampas de calle"),
    sideCount() >= sideTotal() &&
      payOnce(
        "sides",
        3e3,
        "Ciudad dominada",
        "Todas las misiones secundarias",
      ));
}
function discover(t, o) {
  !PROG.places[t] &&
    PLACES.includes(t) &&
    ((PROG.places[t] = 1),
    PROG.stats.play > 8 &&
      ((money += 120),
      note(
        "Lugar descubierto",
        plain(o) + " · +$120 · " + placeCount() + "/" + PLACES.length,
        "#45fff0",
      ),
      autoSoon()),
    checkUnlocks());
}
function rampDone(t) {
  (PROG.stats.jumps++,
    PROG.ramps[t] ||
      ((PROG.ramps[t] = 1),
      (money += 100),
      note(
        "Rampa nueva",
        ("r" == t[0] ? "Rampa de calle" : "Rampa de agua") +
          " · +$100 · " +
          rampCount() +
          " distintas",
        "#9f8cff",
        0,
      ),
      checkUnlocks(),
      autoSoon()));
}
// garaje: los vehículos desbloqueados se piden desde Ajustes y aparecen en la calle más cercana
function summonVeh(t) {
  const o = VEHU[t];
  if (!o || (!o.free && !PROG.unlock[t])) return "Aún no está desbloqueado";
  if (
    inCar ||
    inBoat ||
    PS.heli ||
    PS.pk ||
    PS.swim ||
    PS.lad ||
    PS.hang ||
    PS.climb ||
    hp <= 0 ||
    curInt
  )
    return "Pídelo estando a pie, al aire libre";
  if (stars > 0) return "Primero despista a la policía";
  if (mis && 3 == mis.ty) return "No disponible durante esta misión";
  const e = player.position;
  let n = null,
    a = 1e9;
  for (const t of ROADP) {
    const o = Math.hypot(t.x - e.x, t.z - e.z);
    o > 4.5 &&
      o < a &&
      !blocked(t.x, t.z) &&
      !cars.some(
        (o) => Math.hypot(o.g.position.x - t.x, o.g.position.z - t.z) < 5,
      ) &&
      ((a = o), (n = t));
  }
  if (!n || a > 45) return "No hay una calle libre cerca";
  for (let t = cars.length - 1; t >= 0; t--) {
    const o = cars[t];
    o.summon && (trash(o.g), o.bm.dispose(), cars.splice(t, 1));
  }
  const s = mkCar(o.col, n.x, n.z, n.h, { ty: o.ty, summon: t });
  return (
    (s.hp = o.hp),
    (s.maxHp = o.hp),
    o.m && (s.m = o.m),
    o.mx && (s.mx = o.mx),
    o.pw && (s.pw = o.pw),
    s.bm.color.setHex(o.col),
    (s.col0 = o.col),
    "fantasma" != t || s.ug || addUnderglow(s),
    dust(n.x, 0, n.z, 14, 4),
    sfx([400, 600, 900]),
    msg(
      (o.moto ? "" : "") +
        (o.n || UNL[t].n) +
        " listo a " +
        Math.round(a) +
        " m",
      2600,
    ),
    ""
  );
}
// ----- historia: seis capítulos que usan los lugares y sistemas de la ciudad -----
function roadNear(x, z, clear) {
  let b = null,
    bd = 1e9;
  for (const q of ROADP) {
    const d = Math.hypot(q.x - x, q.z - z);
    if (
      d < bd &&
      (!clear ||
        MK.concat(SH).every((m) => Math.hypot(m.x - q.x, m.z - q.z) > clear))
    ) {
      bd = d;
      b = q;
    }
  }
  return { x: b.x, z: b.z };
}
const nearestOf = (t, o, e) =>
  t.reduce(
    (t, n) =>
      !t || Math.hypot(n.x - o, n.z - e) < Math.hypot(t.x - o, t.z - e) ? n : t,
    null,
  );
function freeNear(x, z, r0) {
  for (let r = r0 || 0; r < 30; r += 1.5)
    for (let a = 0; a < 12; a++) {
      const px = x + Math.sin(a * 0.5236 + r) * r,
        pz = z + Math.cos(a * 0.5236 + r) * r;
      if (!blocked(px, pz)) return { x: px, z: pz };
    }
  return { x, z };
}
// marcador de la historia (siguiente capítulo)
const STORY = [
    {
      n: "Bienvenida a Neón",
      at: [42, -8],
      brief: "Conoce el barrio: consigue ruedas y visita el taller",
      rw: 300,
      steps() {
        const t = nearestOf(
            SH.filter((t) => "gun" == t.k),
            30,
            10,
          ),
          o = nearestOf(
            WH.filter((t) => "taller" == t.type),
            t.x,
            t.z,
          );
        return [
          {
            k: "veh",
            txt: document.body.classList.contains("tc")
              ? "Súbete a un coche (acércate y toca SUBIR)"
              : "Súbete a un coche (acércate y pulsa F)",
          },
          {
            k: "go",
            x: t.x,
            z: t.z,
            r: 7,
            need: "car",
            txt: "Conduce hasta la armería marcada",
          },
          {
            k: "inside",
            w: o,
            x: o.x,
            z: o.z,
            txt: "Entra al taller marcado (puedes entrar con el coche)",
          },
        ];
      },
    },
    {
      n: "El paquete caliente",
      at: [-18, 18],
      brief: "Recoge un paquete y entrégalo antes de que se enfríe",
      rw: 600,
      unlock: "rayo",
      time: 150,
      steps() {
        const t = roadNear(-90, 45),
          o = roadNear(150, -90);
        return [
          { k: "go", x: t.x, z: t.z, r: 4.5, txt: "Recoge el paquete" },
          {
            k: "go",
            x: o.x,
            z: o.z,
            r: 6.5,
            need: "car",
            wanted: 44,
            txt: "Entrégalo en coche · la policía ya lo sabe",
          },
        ];
      },
    },
    {
      n: "Limpieza en el puerto",
      at: [18, -92],
      brief: "Una banda tomó la zona de almacenes. Saca un arma y apunta",
      rw: 900,
      weapon: 2,
      steps() {
        const t =
            nearestOf(
              WH.filter((t) => "almacen" == t.type && t.z < -40),
              0,
              -120,
            ) || nearestOf(WH, 0, -120),
          o = freeNear(t.x, t.z + 17, 0);
        return [
          {
            k: "go",
            x: o.x,
            z: o.z,
            r: 30,
            txt: "Acércate al almacén tomado por la banda",
          },
          {
            k: "kill",
            x: o.x,
            z: o.z,
            n: 5,
            txt: document.body.classList.contains("tc")
              ? "Desaloja a la banda · toca APUNTAR para no fallar"
              : "Desaloja a la banda · apunta con clic derecho, K o LT",
          },
        ];
      },
    },
    {
      n: "Corrientes",
      at: [PX, PZ0 - 9],
      brief: "Lleva un mensaje por mar desde el Muelle Neón",
      rw: 900,
      ammo: 1,
      steps() {
        const t = [1, 3, 5, 0].map((t) => ({
          k: "go",
          x: BUOYS[t][0],
          z: BUOYS[t][1],
          r: 8,
          need: "boat",
          txt: "Navega hasta el punto marcado",
        }));
        return (
          (t[3].txt = "Regresa al muelle por el mar"),
          [
            {
              k: "boat",
              x: PX,
              z: PZ1,
              txt: "Sube a una lancha o moto de agua del muelle",
            },
          ].concat(t)
        );
      },
    },
    {
      n: "Ojos en el cielo",
      at: [0.8 * HB.x, 0.8 * HB.z],
      brief: "Reconoce la ciudad desde el helicóptero",
      rw: 1200,
      weapon: 3,
      steps: () => [
        {
          k: "heli",
          x: HELI.home.x,
          z: HELI.home.z,
          txt: "Sube al helicóptero de la azotea (escaleras, pads o jetpack)",
        },
        {
          k: "ring",
          x: PX,
          y: 48,
          z: PZ1,
          txt: "Cruza el aro sobre el Muelle Neón",
        },
        {
          k: "ring",
          x: ISL.x,
          y: 34,
          z: ISL.z,
          txt: "Cruza el aro sobre Isla Coco",
        },
        {
          k: "ring",
          x: LAG.x,
          y: 42,
          z: LAG.z,
          txt: "Cruza el aro sobre la Laguna Neón",
        },
        {
          k: "land",
          x: HELI.home.x,
          y: HELI.home.y,
          z: HELI.home.z,
          txt: "Regresa y aterriza en el helipuerto",
        },
      ],
    },
    {
      n: "Noche en la Laguna",
      at: [-150, 138],
      brief: "La banda quiere apagar las luces de la Laguna Neón",
      rw: 2500,
      unlock: "fantasma",
      steps() {
        const t =
          nearestOf(LAG.walk, LAG.x, LAG.z + 40) || freeNear(LAG.x, LAG.z + 40);
        return [
          { k: "go", x: t.x, z: t.z, r: 26, txt: "Llega a la Laguna Neón" },
          {
            k: "kill",
            x: t.x,
            z: t.z,
            n: 7,
            lake: 1,
            txt: "Protege la feria: abate a la banda",
          },
          { k: "lose", heat: 110, txt: "La policía llegó: ¡piérdela!" },
        ];
      },
    },
  ],
  STM = { g: new THREE.Group(), x: 0, z: 0, ch: -1 };
{
  const t = 16732120,
    o = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.3, 6, 24),
      new THREE.MeshBasicMaterial({ color: t }),
    );
  ((o.rotation.x = Math.PI / 2), (o.position.y = 0.45));
  const e = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 14, 16, 1, !0),
    new THREE.MeshBasicMaterial({
      color: t,
      transparent: !0,
      opacity: 0.26,
      depthWrite: !1,
    }),
  );
  e.position.y = 7;
  const n = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.25),
    new THREE.MeshBasicMaterial({ color: 16770140 }),
  );
  ((n.position.y = 5),
    STM.g.add(o, e, n),
    (STM.ring = o),
    (STM.gem = n),
    scene.add(STM.g));
}
function storyMarker() {
  const ch = PROG.story;
  if (STM.ch !== ch) {
    STM.ch = ch;
    if (ch < STORY.length) {
      const a = STORY[ch].at;
      let q = roadNear(a[0], a[1], 11);
      if (Math.hypot(q.x - a[0], q.z - a[1]) > 40) q = freeNear(a[0], a[1]);
      STM.x = q.x;
      STM.z = q.z;
      STM.g.position.set(q.x, spanAt(q.x, q.z) || groundAt(q.x, q.z, 0.35), q.z);
    }
  }
  STM.g.visible = ch < STORY.length && !mis;
  if (STM.g.visible) {
    STM.gem.rotation.y = tm * 2;
    STM.gem.position.y = 5 + Math.sin(tm * 2.5) * 0.4;
    STM.ring.rotation.z = tm * 1.5;
  }
}
const RINGM = new THREE.Mesh(
  new THREE.TorusGeometry(7.5, 0.45, 6, 32),
  new THREE.MeshBasicMaterial({ color: 4587504, fog: !1 }),
);
function startStory() {
  if (mis || hp <= 0) return;
  const t = PROG.story;
  if (t >= STORY.length) return void msg("Ya completaste la historia", 1800);
  const o = STORY[t];
  ((mis = {
    ty: 6,
    ch: t,
    steps: o.steps(),
    i: 0,
    t: o.time || 0,
    timed: !!o.time,
    rw: o.rw,
    foes: null,
    st: -1,
  }),
    note(
      "HISTORIA " + (t + 1) + "/" + STORY.length + " · " + o.n,
      o.brief,
      "#ff4fd8",
    ));
}
function storyFoes(st) {
  const L = [];
  for (let i = 0; i < st.n; i++) {
    let q;
    if (st.lake && LAG.walk.length) {
      const near = LAG.walk.filter(
        (w) => Math.hypot(w.x - st.x, w.z - st.z) < 24,
      );
      q = near.length ? near[rnd(0, near.length)] : st;
    } else {
      const a = (i / st.n) * 6.283;
      q = freeNear(
        st.x + Math.sin(a) * (7 + R() * 6),
        st.z + Math.cos(a) * (7 + R() * 6),
      );
    }
    const e = { g: human(0x9c1bb5, 0x111111), dead: false, t: 0 };
    spawnEnemy(e);
    e.g.position.set(q.x, 0, q.z);
    e.home = { x: q.x, z: q.z };
    e.tx = q.x;
    e.tz = q.z;
    e.tmp = true;
    e.story = true;
    e.hp = 70;
    enemies.push(e);
    L.push(e);
  }
  return L;
}
function dropFoes() {
  if (mis && mis.foes)
    for (const e of mis.foes) {
      const j = enemies.indexOf(e);
      if (j >= 0 && !e.dead) {
        scene.remove(e.g);
        enemies.splice(j, 1);
      }
    }
}
function storyUpdate(t, o) {
  const e = mis.steps[mis.i],
    n = STORY[mis.ch];
  if (
    (mis.st !== mis.i &&
      ((mis.st = mis.i),
      (mis.stT = 0),
      e.wanted && ((heat = Math.max(heat, e.wanted)), crime(0)),
      "lose" == e.k && ((heat = Math.max(heat, e.heat)), crime(0)),
      "kill" == e.k && (mis.foes = storyFoes(e))),
    (mis.stT += t),
    mis.timed && ((mis.t -= t), mis.t <= 0))
  )
    return void endMission(!1);
  let a = !1,
    s = void 0 !== e.x ? { x: e.x, z: e.z } : null,
    r = "";
  const i = s ? Math.hypot(s.x - o.x, s.z - o.z) : 0;
  if ("veh" == e.k) a = !!inCar;
  else if ("go" == e.k) {
    const t = !e.need || ("car" == e.need ? !!inCar : !!inBoat);
    ((a = t && i < e.r && (o.y || 0) < 4),
      t ||
        (r =
          "car" == e.need
            ? " · necesitas un coche"
            : " · necesitas una lancha o moto de agua"));
  } else if ("inside" == e.k) a = curInt === e.w;
  else if ("boat" == e.k) {
    if (((a = !!inBoat), !a)) {
      let t = 1e9;
      for (const o of BOATS)
        if (!o.dead && !o.police) {
          const n = Math.hypot(o.g.position.x - e.x, o.g.position.z - e.z);
          n < t && ((t = n), (s = { x: o.g.position.x, z: o.g.position.z }));
        }
    }
  } else if ("heli" == e.k) a = !!PS.heli;
  else if ("ring" == e.k)
    ((a = !!PS.heli && i < 9 && Math.abs(HELI.y - e.y) < 10),
      (r = PS.heli
        ? " · altura " + Math.round(HELI.y) + "/" + e.y + " m"
        : " · vuelve al helicóptero"));
  else if ("land" == e.k)
    a =
      Math.hypot(HELI.x - e.x, HELI.z - e.z) < 9 &&
      Math.abs(HELI.y - e.y) < 0.6 &&
      Math.abs(HELI.vy) < 1;
  else if ("kill" == e.k) {
    let t = 0,
      n = 1e9;
    s = { x: e.x, z: e.z };
    for (const e of mis.foes) {
      if (e.dead || !enemies.includes(e)) continue;
      t++;
      const a = Math.hypot(e.g.position.x - o.x, e.g.position.z - o.z);
      (a < n && ((n = a), (s = { x: e.g.position.x, z: e.g.position.z })),
        a < 24 && !e.hostile && hp > 0 && provoke(e, o.x, o.z, 10));
    }
    ((r = " · " + (e.n - t) + "/" + e.n), (a = 0 == t));
  } else
    "lose" == e.k &&
      (stars > 0 && (r = " · búsqueda " + stars),
      (a = mis.stT > 1.5 && heat <= 0));
  if (
    ((RINGM.visible = "ring" == e.k),
    RINGM.visible &&
      (RINGM.position.set(e.x, e.y, e.z),
      (RINGM.rotation.y = Math.atan2(o.x - e.x, o.z - e.z)),
      RINGM.scale.setScalar(1 + 0.06 * Math.sin(5 * tm))),
    a)
  )
    return (
      mis.i++,
      sfx([800, 1100]),
      "ring" == e.k && flt("¡Aro!", e.x, e.y, e.z, "#45fff0"),
      mis.i >= mis.steps.length
        ? void endMission(!0)
        : (mis.timed && "go" == e.k && (mis.t += 15), void autoSoon())
    );
  ((mis.wp = s),
    ($("mis").style.display = "block"),
    ($("mis").textContent =
      n.n +
      " (" +
      (mis.i + 1) +
      "/" +
      mis.steps.length +
      ") · " +
      e.txt +
      r +
      (mis.timed ? " · " + Math.ceil(mis.t) + "s" : "")),
    s && "ring" != e.k
      ? ((wpM.visible = !0),
        wpM.position.set(
          s.x,
          "land" == e.k || "heli" == e.k ? HELI.home.y + 8 : 8,
          s.z,
        ))
      : (wpM.visible = !1));
}
function storyReward(t) {
  const o = STORY[t];
  ((PROG.story = Math.max(PROG.story, t + 1)),
    void 0 !== o.weapon &&
      (giveWeapon(o.weapon),
      note(
        "Recompensa",
        WP[o.weapon].n + " añadida a tu inventario",
        "#ff7a1f",
      )),
    o.ammo &&
      (addAmmo(1), note("Recompensa", "Munición para tus armas", "#ff7a1f")),
    o.unlock && unlock(o.unlock),
    PROG.story >= STORY.length &&
      note(
        "HISTORIA COMPLETADA",
        "Eres la leyenda de Ciudad Neón",
        "#ffd33d",
      ));
}
function paintMarkers() {
  for (let i = 0; i < MK.length; i++) {
    const m = MK[i],
      ok = !!PROG.side[i],
      col = ok ? 0x35e07a : 0xffd33d;
    if (m.col !== col) {
      m.col = col;
      m.ring.material.color.setHex(col);
      m.ring.parent.children[1].material.color.setHex(col);
      m.ring.parent.children[1].material.opacity = ok ? 0.16 : 0.3;
    }
  }
}
// estadísticas de la partida
function progTick(dt, rdt) {
  const mode = PS.heli ? "heli" : inBoat ? "boat" : inCar ? "car" : "foot",
    P = pp();
  PROG.stats.play += rdt;
  if (mode == PM.mode && hp > 0 && !PS.pk) {
    const d = Math.hypot(P.x - PM.x, P.z - PM.z);
    if (d < 4) PROG.stats[mode] += d;
  }
  PM.mode = mode;
  PM.x = P.x;
  PM.z = P.z;
  if (!CHEAT.on && money > PM.money) PROG.stats.earned += money - PM.money;
  PM.money = money;
  if (inCar && airT > PROG.stats.air) PROG.stats.air = airT;
  PM.t -= rdt;
  if (PM.t <= 0) {
    PM.t = 1;
    paintMarkers();
    if (!CHEAT.on) checkUnlocks();
  }
  noteUpdate(rdt);
  storyMarker();
  if (!mis || mis.ty != 6) RINGM.visible = false;
}
((RINGM.visible = !1), scene.add(RINGM));
// ----- panel de progreso -----
const fmtT = (t) => {
    const o = Math.floor(t / 60);
    return o < 60 ? o + " min" : Math.floor(o / 60) + " h " + (o % 60) + " min";
  },
  fmtD = (t) => (t < 1e3 ? Math.round(t) + " m" : (t / 1e3).toFixed(1) + " km");
function refreshProg() {
  const t = PROG.stats,
    o = t.shots ? Math.min(100, Math.round((t.hits / t.shots) * 100)) : 0,
    e = (t, o) => "<tr><td>" + t + "</td><td>" + o + "</td></tr>";
  let n =
    "<h4>Historia " +
    Math.min(PROG.story, STORY.length) +
    "/" +
    STORY.length +
    "</h4><ul>" +
    STORY.map(
      (t, o) =>
        '<li class="' +
        (o < PROG.story ? "ok" : o == PROG.story ? "now" : "lk") +
        '">' +
        ICON(o < PROG.story ? "check" : o == PROG.story ? "play" : "lock") +
        (o <= PROG.story ? t.n : "Capítulo " + (o + 1)) +
        (o == PROG.story ? " <em>— marcador rosa en el mapa</em>" : "") +
        "</li>",
    ).join("") +
    "</ul>";
  ((n +=
    "<h4>Actividades</h4><table>" +
    e("Misiones secundarias (◆ en el mapa)", sideCount() + "/" + sideTotal()) +
    e("Lugares descubiertos", placeCount() + "/" + PLACES.length) +
    e("Orbes neón", orbN + "/" + ORBS.length) +
    e("Rampas distintas saltadas", rampCount()) +
    e(
      "Pandilleros abatidos",
      t.kills + (t.kills < 10 ? " / 10" : t.kills < 40 ? " / 40" : ""),
    ) +
    "</table>"),
    (n +=
      "<h4>Desbloqueos</h4><ul>" +
      Object.keys(UNL)
        .map(
          (t) =>
            '<li class="' +
            (PROG.unlock[t] ? "ok" : "lk") +
            '">' +
            ICON(PROG.unlock[t] ? "check" : "lock") +
            UNL[t].n +
            (PROG.unlock[t] ? "" : " <em>— " + UNL[t].how + "</em>") +
            "</li>",
        )
        .join("") +
      "</ul>"),
    (n +=
      "<h4>Estadísticas</h4><table>" +
      e("Tiempo de juego", fmtT(t.play)) +
      e("Dinero ganado", "$" + Math.round(t.earned)) +
      e("Misiones completadas / fallidas", t.ok + " / " + t.fail) +
      e("A pie · coche", fmtD(t.foot) + " · " + fmtD(t.car)) +
      e("Agua · aire", fmtD(t.boat) + " · " + fmtD(t.heli)) +
      e("Disparos · precisión", t.shots + " · " + o + " %") +
      e(
        "Saltos en rampa · vuelo más largo",
        t.jumps + " · " + t.air.toFixed(1) + " s",
      ) +
      "</table>"),
    ($("progb").innerHTML = n));
}
function refreshGarage() {
  const el = $("garow");
  el.innerHTML = "<span>Garaje</span>";
  let n = 0;
  for (const id in VEHU) {
    const V = VEHU[id];
    if (!(V.free || PROG.unlock[id])) continue;
    n++;
    const b = document.createElement("button");
    b.textContent = V.n || UNL[id].n;
    b.addEventListener("click", () => {
      const e = summonVeh(id);
      if (e) $("garnote").textContent = e;
      else closeCfg();
    });
    el.appendChild(b);
  }
  if (!n) {
    const s = document.createElement("em");
    s.textContent =
      "vacío: desbloquea vehículos con la historia y las misiones";
    el.appendChild(s);
  }
}
function showProg(on) {
  $("cfg").classList.toggle("prog", on);
  if (on) {
    refreshProg();
    $("progbox").scrollTop = 0;
  }
}
// recuerda el último punto seguro: en tierra firme, fuera de interiores portátiles y del agua
// ---------- v8: tutorial jugable (opcional: se puede saltar entero o paso a paso, y repetir desde Ajustes) ----------
const TUT = {
    on: !1,
    i: 0,
    t: 0,
    done: 0,
    skips: 0,
    tg: null,
    v: 0,
    n: 0,
    prev: null,
    prevGr: !0,
    mapSeen: !1,
    holos: [],
    cps: [],
    moto: null,
    mk: null,
    helpWas: !1,
    txt: "",
  },
  tutMode = () =>
    PAD.on && PAD.last ? 1 : document.body.classList.contains("tc") ? 2 : 0,
  kb = (t) =>
    t
      .split(" ")
      .map((t) => "<kbd>" + t + "</kbd>")
      .join(" ");
function tutMarker() {
  if (TUT.mk) return TUT.mk;
  const g = new THREE.Group(),
    m = (o) =>
      ns(
        new THREE.MeshBasicMaterial(
          Object.assign(
            {
              color: 0x45fff0,
              fog: false,
              transparent: true,
              depthWrite: false,
            },
            o,
          ),
        ),
      );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.17, 8, 32),
    m({ opacity: 0.95 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.35;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 15, 10, 1, true),
    m({
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  beam.position.y = 7.6;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 1.1, 4),
    m({ opacity: 0.95, color: 0xffd33d }),
  );
  tip.rotation.x = Math.PI;
  tip.position.y = 5;
  g.add(ring, beam, tip);
  g.visible = false;
  scene.add(g);
  return (TUT.mk = g);
}
function tutPoint(x, z) {
  const f = freeNear(x, z, 0);
  TUT.tg = { x: f.x, z: f.z };
}
// despeja el tráfico alrededor de la práctica
function tutClear(x, z, r) {
  for (const o of cars)
    if (
      o.ai &&
      !o.dead &&
      o !== inCar &&
      !o.ev &&
      Math.hypot(o.g.position.x - x, o.g.position.z - z) < r
    )
      placeAI(o);
}
function tutHolos() {
  const P = player.position;
  let a = camA,
    pts = null;
  for (const off of [0, 0.5, -0.5, 1.05, -1.05, 1.6, -1.6, 2.2, -2.2, 3.14]) {
    const b = camA + off,
      fx = Math.sin(b),
      fz = Math.cos(b),
      q = [-3.4, 0, 3.4].map((s, i) => ({
        x: P.x + fx * (12 + (i == 1 ? 2 : 0)) + fz * s,
        z: P.z + fz * (12 + (i == 1 ? 2 : 0)) - fx * s,
        y: P.y + 1.9,
      }));
    if (
      q.every((t) => {
        const dx = t.x - P.x,
          dz = t.z - P.z,
          d = Math.hypot(dx, dz);
        return (
          rayWall(P.x, P.z, dx / d, dz / d, d + 1, P.y + 1.8, t.y) >= d + 0.5 &&
          !overlaps(t.x, t.z, 0.6, P.y) &&
          !cars.some((o) => {
            const u = clamp(
              ((o.g.position.x - P.x) * dx + (o.g.position.z - P.z) * dz) /
                (d * d),
              0,
              1,
            );
            return (
              Math.hypot(
                P.x + dx * u - o.g.position.x,
                P.z + dz * u - o.g.position.z,
              ) < 2.2
            );
          })
        );
      })
    ) {
      a = b;
      pts = q;
      break;
    }
    if (!pts) {
      pts = q;
      a = b;
    }
  }
  for (const t of pts) {
    const g = new THREE.Group(),
      m = (c) =>
        ns(
          new THREE.MeshBasicMaterial({
            color: c,
            fog: false,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
    for (const [r0, r1, c] of [
      [0, 0.24, 0xffd33d],
      [0.4, 0.58, 0x45fff0],
      [0.76, 0.94, 0xff4fd8],
    ])
      g.add(new THREE.Mesh(new THREE.RingGeometry(r0, r1, 22), m(c)));
    g.position.set(t.x, t.y, t.z);
    g.lookAt(P.x, t.y, P.z);
    scene.add(g);
    TUT.holos.push({ g, x: t.x, y: t.y, z: t.z, hit: false, k: 0 });
  }
  camA = face = a;
  player.rotation.y = a;
  dragT = 2.5;
}
// ¿el disparo (de A a B) atravesó un holograma?
function tutShot(ax, ay, az, bx, by, bz) {
  if (!TUT.on || !TUT.holos.length) return;
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az,
    L = dx * dx + dy * dy + dz * dz || 1;
  for (const h of TUT.holos) {
    if (h.hit) continue;
    const t = clamp(
        ((h.x - ax) * dx + (h.y - ay) * dy + (h.z - az) * dz) / L,
        0,
        1,
      ),
      d = Math.hypot(ax + dx * t - h.x, ay + dy * t - h.y, az + dz * t - h.z);
    if (d < 1.15) {
      h.hit = true;
      h.k = 0.35;
      TUT.n++;
      AIM.hitT = 0.13;
      sfx([880, 1320]);
      flt("¡Blanco!", h.x, h.y + 1.4, h.z, "#45fff0");
      return;
    }
  }
}
function tutDropHolos() {
  for (const h of TUT.holos) trash(h.g, true);
  TUT.holos.length = 0;
}
function tutMoto() {
  const m = TUT.moto;
  if (
    m &&
    !m.dead &&
    cars.includes(m) &&
    Math.hypot(
      m.g.position.x - player.position.x,
      m.g.position.z - player.position.z,
    ) < 18
  )
    return m;
  const P = inCar ? inCar.g.position : player.position;
  let spot = null;
  search: for (const r of [5, 6.5, 8, 10, 13])
    for (let i = 0; i < 14; i++) {
      const a = camA + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.45,
        x = P.x + Math.sin(a) * r,
        z = P.z + Math.cos(a) * r;
      if (
        !blocked(x, z, 1.1) &&
        !water(x, z) &&
        isRoad(x, z) &&
        !cars.some(
          (o) => Math.hypot(o.g.position.x - x, o.g.position.z - z) < 3.4,
        )
      ) {
        spot = { x, z };
        break search;
      }
    }
  if (!spot) spot = freeNear(P.x + 4, P.z, 2);
  if (m && cars.includes(m) && m !== inCar) {
    trash(m.g);
    cars.splice(cars.indexOf(m), 1);
  }
  const h = Math.atan2(30 - spot.x, 90 - spot.z),
    q = mkCar(0xff2f92, spot.x, spot.z, h, { ty: "moto" });
  q.parked8 = true;
  dust(spot.x, 0, spot.z, 10, 3);
  return (TUT.moto = q);
}
const TUT_CPS = [
    [30, 90],
    [60, 90],
    [90, 90],
    [90, 48],
  ],
  TSTEPS = [
    {
      n: "Moverte",
      go: () => tutPoint(25.5, 31),
      txt: [
        "Camina hasta el aro de luz con " + kb("W A S D"),
        "Camina hasta el aro de luz con el stick izquierdo",
        "Camina hasta el aro de luz con el joystick",
      ],
      ok: (t) => !inCar && Math.hypot(t.x - TUT.tg.x, t.z - TUT.tg.z) < 2.6,
    },
    {
      n: "La cámara",
      go() {},
      txt: [
        "Sin moverte, mira alrededor: arrastra con el ratón o usa " +
          kb("Q E"),
        "Mira alrededor con el stick derecho",
        "Arrastra el dedo por la pantalla para girar la cámara",
      ],
      ok: () => {
        const t = Math.abs(wrap(camA - (TUT.prev ?? camA)));
        return (
          (TUT.prev = camA),
          Math.hypot(PS.vx, PS.vz) < 2 && t < 0.6 && (TUT.v += t),
          TUT.v > 1.9
        );
      },
      info: () => Math.min(100, Math.round((TUT.v / 1.9) * 100)) + " %",
    },
    {
      n: "Correr",
      go: () => tutPoint(30, 62),
      txt: [
        "Mantén " +
          kb("Shift") +
          " y corre hasta el aro. Correr gasta estamina.",
        "Mantén B (o pulsa el stick izquierdo) y corre hasta el aro",
        "Mantén SPRINT y corre hasta el aro",
      ],
      ok: (t) => (
        PS.spr && Math.hypot(PS.vx, PS.vz) > 7.5 && (TUT.v = 1),
        TUT.v && Math.hypot(t.x - TUT.tg.x, t.z - TUT.tg.z) < 3
      ),
      info: () => (TUT.v ? "" : "¡usa el sprint!"),
    },
    {
      n: "Saltar",
      go() {},
      txt: [
        "Salta 2 veces con " +
          kb("Espacio") +
          ". Si saltas junto a un borde, te cuelgas.",
        "Salta 2 veces con A. Junto a un borde te cuelgas.",
        "Toca SALTO 2 veces. Junto a un borde te cuelgas.",
      ],
      ok: () => (
        TUT.prevGr && !PS.gr && PS.vy > 3 && !inCar && TUT.n++,
        (TUT.prevGr = PS.gr),
        TUT.n >= 2 && PS.gr
      ),
      info: () => Math.min(TUT.n, 2) + "/2",
    },
    {
      n: "Sacar un arma",
      go() {
        OWN[0] = !0;
      },
      txt: [
        "Llevas las manos libres. Saca la pistola con " + kb("1"),
        "Llevas las manos libres. Saca la pistola con LB o RB",
        "Llevas las manos libres. Toca ARMA para sacar la pistola",
      ],
      ok: () => armed(),
    },
    {
      n: "Apuntar y disparar",
      go() {
        ((OWN[0] = !0),
          0 !== cur && setWeapon(0),
          tutClear(player.position.x, player.position.z, 30),
          tutHolos());
      },
      txt: [
        "Mantén " +
          kb("clic derecho") +
          " o " +
          kb("K") +
          " para apuntar. Dispara a los 3 hologramas con " +
          kb("clic") +
          " o " +
          kb("C"),
        "Mantén LT para apuntar y dispara con RT a los 3 hologramas",
        "Toca APUNTAR, arrastra para centrar la mira en cada holograma y toca FUEGO",
      ],
      ok: () => TUT.holos.length && TUT.holos.every((t) => t.hit && t.k <= 0),
      info: () => TUT.n + "/3",
    },
    {
      n: "Guardar el arma",
      go() {
        tutDropHolos();
      },
      txt: [
        "Guarda el arma con " + kb("0"),
        "Guarda el arma con la cruceta ↓",
        "Toca GUARDAR para volver a las manos libres",
      ],
      ok: () => !armed(),
    },
    {
      n: "Tu moto",
      go() {
        (tutDropHolos(), armed() && setWeapon(HANDS), aimClear());
        const t = tutMoto();
        tutClear(t.g.position.x, t.g.position.z, 30);
      },
      txt: [
        "Acércate a la moto marcada y súbete con " + kb("F"),
        "Acércate a la moto marcada y súbete con Y",
        "Acércate a la moto marcada y toca SUBIR",
      ],
      ok: () => !(!inCar || !inCar.moto),
      tick() {
        const t = TUT.moto;
        t && cars.includes(t) && !t.dead
          ? (TUT.tg = { x: t.g.position.x, z: t.g.position.z })
          : tutMoto();
      },
      info: () => (inCar && !inCar.moto ? "eso es un auto: bájate" : ""),
    },
    {
      n: "Conducir",
      go() {
        if (!inCar || !inCar.moto) {
          inCar && exitCar(inCar);
          const t = tutMoto();
          ((t.ai = !1),
            resetPS(0),
            (inCar = t),
            (player.visible = !1),
            (camA = t.h));
        }
        ((TUT.cps = TUT_CPS.slice()),
          (TUT.tg = { x: TUT.cps[0][0], z: TUT.cps[0][1] }));
      },
      txt: [
        "Pasa por los 4 aros. " +
          kb("W") +
          " acelera, " +
          kb("S") +
          " frena, " +
          kb("A D") +
          " gira, " +
          kb("Shift") +
          " nitro. En moto cruzas los paseos por el hueco central.",
        "Pasa por los 4 aros: RT acelera, LT frena, stick gira, X nitro. En moto cruzas los paseos.",
        "Pasa por los 4 aros: joystick arriba acelera, abajo frena y a los lados gira. NITRO acelera de golpe.",
      ],
      ok: (t) => {
        if (!TUT.cps.length) return !0;
        const [o, e] = TUT.cps[0];
        return (
          inCar &&
            inCar.moto &&
            Math.hypot(t.x - o, t.z - e) < 6.5 &&
            (TUT.cps.shift(),
            TUT.n++,
            sfx([700, 1050]),
            TUT.cps.length &&
              (TUT.tg = { x: TUT.cps[0][0], z: TUT.cps[0][1] })),
          !TUT.cps.length
        );
      },
      tick() {
        const [t, o] = TUT.cps[0] || [90, 48];
        ((2 * TUT.t) | 0) != ((2 * (TUT.t - 0.05)) | 0) && tutClear(t, o, 26);
      },
      info: () =>
        TUT.n + "/4" + (inCar && inCar.moto ? "" : " · vuelve a la moto"),
    },
    {
      n: "Bajarte",
      go() {
        TUT.tg = null;
      },
      txt: [
        "Frena con " + kb("S") + " y bájate con " + kb("F"),
        "Frena con LT y bájate con Y",
        "Frena y toca SALIR para bajar",
      ],
      ok: () => !inCar,
    },
    {
      n: "El mapa",
      go() {
        ((TUT.mapSeen = !1), (TUT.tg = null));
      },
      txt: [
        "Abre el mapa con " +
          kb("Tab") +
          ", haz clic en un lugar para marcar un destino y ciérralo. La flecha te guiará.",
        "Abre el mapa con el botón Vista, marca un destino con A y ciérralo con B",
        "Toca MAPA, toca un lugar para marcar un destino y pulsa Cerrar",
      ],
      ok: () => TUT.mapSeen && !mapOpen,
    },
  ];
function tutText() {
  const t = TSTEPS[TUT.i],
    o = tutMode(),
    e = TUT.i + ":" + o;
  TUT.txt !== e &&
    ((TUT.txt = e),
    ($("tutn").textContent =
      "Tutorial · paso " + (TUT.i + 1) + " de " + TSTEPS.length + " · " + t.n),
    ($("tutt").innerHTML = t.txt[o]),
    ($("tutbar").style.width = (TUT.i / TSTEPS.length) * 100 + "%"),
    ($("tutskip").innerHTML =
      "Saltar tutorial" + (0 == o ? " <i>Retroceso</i>" : "")),
    ($("tutnext").innerHTML = "Saltar paso" + (0 == o ? " <i>P</i>" : "")),
    ($("tuthint").textContent =
      1 == o ? "Con mando: Menú → Saltar paso o Saltar tutorial" : ""));
}
function tutEnter(i) {
  TUT.i = i;
  TUT.t = 0;
  TUT.v = 0;
  TUT.n = 0;
  TUT.prev = null;
  TUT.prevGr = PS.gr;
  TUT.done = 0;
  TUT.tg = null;
  TUT.txt = "";
  $("tut").classList.remove("ok");
  TSTEPS[i].go();
  tutText();
}
function tutStart() {
  if (DEATH.on || hp <= 0) return;
  (closeCfg(),
    hideAsk(),
    TUT.on && tutStop(),
    (inCar ||
      inBoat ||
      PS.heli ||
      PS.pk ||
      PS.swim ||
      PS.lad ||
      PS.hang ||
      PS.climb ||
      curInt ||
      stars > 0 ||
      mis ||
      Math.hypot(player.position.x - START.x, player.position.z - START.z) >
        25) &&
      (warpOut(), player.position.set(START.x, 0, START.z)),
    (heat = 0),
    (stars = 0),
    (prevStars = 0),
    (WANT.pend.length = 0),
    evReset(),
    aimClear(),
    setWeapon(HANDS),
    (camA = face = 0),
    (player.rotation.y = 0),
    (CF.pitch = 0),
    (CF.zoom = 1),
    (TUT.helpWas = !hideHelp),
    setHelp(!1),
    (TUT.on = !0),
    (TUT.skips = 0));
  const t = TUT.moto;
  if (t && t !== inCar) {
    const o = cars.indexOf(t);
    (o >= 0 && (trash(t.g), cars.splice(o, 1)), (TUT.moto = null));
  }
  ((SAVE.hold = !0),
    tutClear(30, 40, 45),
    document.body.classList.add("tutor"),
    tutEnter(0),
    sfx([520, 700, 900]));
}
function tutStop() {
  TUT.on = false;
  TUT.tg = null;
  tutDropHolos();
  if (TUT.mk) TUT.mk.visible = false;
  document.body.classList.remove("tutor");
}
function tutSeen() {
  STY.tut = 1;
  saveCfg();
}
function tutSkipAll() {
  TUT.on &&
    (tutStop(),
    tutSeen(),
    (SAVE.hold = !1),
    TUT.helpWas && setHelp(!0),
    msg("Tutorial saltado · puedes repetirlo en Ajustes", 3600));
}
function tutFinish() {
  (tutStop(), tutSeen(), (SAVE.hold = !1));
  const t = !PROG.paid.tut && TUT.skips <= 3;
  (t && ((PROG.paid.tut = 1), (money += 300)),
    banner(
      "¡Tutorial completado!",
      t ? "+$300 para estrenar el Vestidor" : "La ciudad es tuya",
      "#45fff0",
    ),
    sfx([523, 659, 784, 1047]),
    later(2300, () =>
      msg(
        "El marcador rosa inicia la historia · Ajustes → Vestidor para personalizarte",
        5200,
      ),
    ),
    autoSoon());
}
function tutAdvance() {
  if (TUT.i + 1 >= TSTEPS.length) tutFinish();
  else tutEnter(TUT.i + 1);
}
function tutSkipStep() {
  if (!TUT.on) return;
  if (!TUT.done) TUT.skips++;
  if (mapOpen) closeMap();
  tutAdvance();
}
function tutUpdate(t, o, e) {
  if (!TUT.on) return;
  ((heat = 0), (WANT.pend.length = 0), (TUT.t += o));
  const n = TSTEPS[TUT.i];
  tutText();
  for (const t of TUT.holos)
    t.hit
      ? ((t.k = Math.max(0, t.k - o)),
        t.g.scale.setScalar(0.02 + 3.4 * t.k),
        (t.g.rotation.z += 14 * o),
        t.k <= 0 && (t.g.visible = !1))
      : (t.g.position.y = t.y + 0.1 * Math.sin(3 * tm + t.x));
  TUT.done > 0
    ? ((TUT.done -= o), TUT.done <= 0 && ((TUT.done = 0), tutAdvance()))
    : (n.tick && n.tick(),
      TUT.t > 0.35 &&
        hp > 0 &&
        n.ok(e) &&
        ((TUT.done = 0.95),
        (TUT.tg = null),
        $("tut").classList.add("ok"),
        ($("tutt").innerHTML = ICON("check") + " ¡Muy bien!"),
        sfx([660, 990, 1320])));
  const a = tutMarker(),
    s = TUT.tg;
  a.visible = !!s;
  let r = !TUT.done && TUT.on && n.info ? String(n.info()) : "";
  if (s) {
    a.position.set(s.x, 0, s.z);
    const t = Math.hypot(s.x - e.x, s.z - e.z);
    (a.children[0].scale.setScalar(1 + 0.08 * Math.sin(5 * tm)),
      (a.children[2].position.y =
        ("Tu moto" == TSTEPS[TUT.i].n ? 4.2 : 5) + 0.35 * Math.sin(4 * tm)),
      (a.children[2].rotation.y = 2 * tm),
      (a.children[1].visible = t > 4));
    const o = wrap(Math.atan2(s.x - e.x, s.z - e.z) - camA);
    r =
      '<span class="ar" style="transform:rotate(' +
      Math.round(57.2958 * -o) +
      'deg)">' + ICON("up") + "</span> " +
      Math.round(t) +
      " m" +
      (r ? " · " + r : "");
  }
  $("tutx").innerHTML !== r && ($("tutx").innerHTML = r);
}
// pregunta inicial: no bloquea el juego
const askOpen = () => "on" == $("tutask").className;
function askTut() {
  if (!STY.tut && !TUT.on) {
    $("tutask").className = "on";
    document.body.classList.add("asking");
  }
}
function hideAsk() {
  $("tutask").className = "";
  document.body.classList.remove("asking");
}
function tutAnswer(t) {
  !askOpen() ||
    DEATH.on ||
    hp <= 0 ||
    (hideAsk(),
    t
      ? tutStart()
      : (tutSeen(),
        msg("Tutorial saltado · lo tienes en Ajustes cuando quieras", 3400)));
}
for (const [t, o] of [
  ["tutyes", () => tutAnswer(!0)],
  ["tutno", () => tutAnswer(!1)],
  ["tutnext", tutSkipStep],
  ["tutskip", tutSkipAll],
]) {
  const e = $(t);
  (e.addEventListener("pointerdown", (t) => {
    (t.stopPropagation(), (gesture = !0), audio());
  }),
    e.addEventListener("click", (t) => {
      (e.blur(), o());
    }));
}
for (const t of ["cfgtut", "cfgtnext", "cfgtskip"])
  $(t).addEventListener("click", () => {
    "cfgtut" == t
      ? tutStart()
      : (closeCfg(), "cfgtnext" == t ? tutSkipStep() : tutSkipAll());
  });
// ---------- v7: reparto del trabajo de la IA según la distancia ----------
let npcTick = 0;
function npcStep(dt, P, alive) {
  npcTick++;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e) continue;
    const q = e.g.position,
      cx = Math.abs(q.x - cam.position.x),
      cz = Math.abs(q.z - cam.position.z),
      lim = e.beach || e.lake ? 130 : 200;
    e.g.visible = cx < lim && cz < lim;
    const far =
      !e.pol &&
      !e.hostile &&
      !e.dead &&
      !e.ev &&
      !e.story &&
      !(e.kd > 0) &&
      !(e.stm > 0) &&
      !(e.fl > 0) &&
      Math.max(Math.abs(q.x - P.x), Math.abs(q.z - P.z)) > 110 &&
      Math.max(cx, cz) > 110;
    if (far) {
      e.acc = (e.acc || 0) + dt;
      if ((i + npcTick) % 4) continue;
      const d2 = Math.min(0.12, e.acc);
      e.acc = 0;
      enemyAI(e, d2, P, alive);
    } else {
      e.acc = 0;
      enemyAI(e, dt, P, alive);
    }
  }
}
// tiroteo entre bandas (evento): devuelve true mientras tenga un rival en pie
function fightAI(t, o) {
  let e = null,
    n = 40;
  for (const o of t.rivals) {
    if (o.dead || !enemies.includes(o)) continue;
    const a = Math.hypot(
      o.g.position.x - t.g.position.x,
      o.g.position.z - t.g.position.z,
    );
    a < n && ((n = a), (e = o));
  }
  if (!e) return !1;
  const a = t.g,
    s = a.position,
    r = e.g.position,
    i = Math.atan2(r.x - s.x, r.z - s.z);
  let c = 0;
  if (n > 17) (stepTo(t, r.x, r.z, 2.6, o), (c = 2.6));
  else if (
    ((t.strT = (t.strT || 0) - o),
    t.strT <= 0 &&
      ((t.strT = 1 + 2 * Math.random()),
      (t.str = Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : -1)),
    t.str)
  ) {
    const e = i + 1.571 * t.str;
    (stepTo(t, s.x + 3 * Math.sin(e), s.z + 3 * Math.cos(e), 1.3, o),
      (c = 1.3));
  }
  if (
    ((a.rotation.y += wrap(i - a.rotation.y) * Math.min(1, 10 * o)),
    walk(a, 9 * tm, c > 0 ? 0.6 : 0),
    FOES.ready(t),
    (a.userData.aR.rotation.x = -1.5),
    (t.fsh = (void 0 === t.fsh ? 0.6 + Math.random() : t.fsh) - o),
    t.fsh <= 0 && los(s.x, s.z, r.x, r.z, 0))
  ) {
    t.fsh = 1 + 1.4 * Math.random();
    const o = Math.random() < 0.3;
    (tracer(
      s.x,
      s.z,
      o ? r.x : r.x + 5 * R(),
      o ? r.z : r.z + 5 * R(),
      t.rivalCol,
      2.2,
      2.2,
    ),
      sfxFoe(s.x, s.z),
      scare(s.x, s.z, 26, "fight"),
      o && ((e.hp -= 20), e.hp <= 0 && killEnemy(e, !1, "ai")));
  }
  return !0;
}
// ---------- v7: cobertura ----------
let coverB = null,
  coverK = 0,
  coverT = 0;
// obstáculo de al menos media altura entre la protagonista y (sx,sz)
function coverAt(sx, sz) {
  const P = player.position,
    dx = sx - P.x,
    dz = sz - P.z,
    l = Math.hypot(dx, dz) || 1,
    ux = dx / l,
    uz = dz / l;
  for (let t = 0.55; t <= 2.3 && t < l; t += 0.35) {
    const x = P.x + ux * t,
      z = P.z + uz * t;
    for (const b of bxs(x, z))
      if (
        !b.wet &&
        b.h - P.y >= 0.75 &&
        (b.y0 === undefined || b.y0 < P.y + 0.6) &&
        x > b.x0 &&
        x < b.x1 &&
        z > b.z0 &&
        z < b.z1
      )
        return { b, x, z, y: Math.min(b.h - 0.15, P.y + 1.65) };
  }
  return null;
}
// multiplicador de acierto de un disparo enemigo: agachada tras algo casi no entra; asomada para apuntar, la mitad
function coverHit(t, o) {
  if (inCar || inBoat || PS.heli || PS.swim || !PS.gr || PS.spr)
    return { k: 1, b: null };
  const e = coverAt(t, o);
  if (!e) return { k: 1, b: null };
  const n = AIM.on || tm - AIM.fireT < 0.7;
  return { k: n ? 0.5 : 0.08, b: n ? null : e.b, x: e.x, z: e.z, y: e.y };
}
function coverUpdate(t) {
  if (((coverT -= t), coverT <= 0)) {
    ((coverT = 0.15), (coverB = null));
    const t = player.position;
    if (
      !inCar &&
      !inBoat &&
      !PS.heli &&
      !PS.swim &&
      PS.gr &&
      hp > 0 &&
      Math.hypot(PS.vx, PS.vz) < 2.2 &&
      !AIM.on &&
      tm - AIM.fireT > 0.7
    ) {
      let o = null,
        e = 45;
      for (const n of enemies) {
        if (n.dead || n.civ || !(n.pol ? stars >= 2 : n.hostile)) continue;
        const a = Math.hypot(n.g.position.x - t.x, n.g.position.z - t.z);
        a < e && ((e = a), (o = n));
      }
      if (o) {
        const e = coverAt(o.g.position.x, o.g.position.z);
        e && e.b.h - t.y < 2.7 && (coverB = e.b);
      }
    }
  }
  ((coverK = clamp(coverK + (coverB ? 7 * t : 9 * -t), 0, 1)),
    (rig.scale.y = HS * (1 - 0.27 * coverK)));
}
// ---------- v7: objetos interactivos en los interiores ----------
const SPOTS = [];
let arc = null;
const spotMat = new THREE.MeshBasicMaterial({ color: 4587504 }),
  spotRing = new THREE.MeshBasicMaterial({
    color: 4587504,
    transparent: !0,
    opacity: 0.7,
    side: THREE.DoubleSide,
    depthWrite: !1,
  });
function spotMesh(parent, x, y, z) {
  const g = new THREE.Group(),
    gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), spotMat),
    ring = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.95, 18).rotateX(-Math.PI / 2),
      spotRing,
    );
  gem.position.y = 3;
  ring.position.y = 0.13;
  g.add(gem, ring);
  g.position.set(x, y, z);
  parent.add(g);
  return { g, gem };
}
const SPOTN = {
  tienda: "mostrador · comida ($60) o munición ($150)",
  taller: "taller · reparar ($120) o pintar y despistar ($80)",
  arcade: "máquina de reflejos ($20)",
  hotel: "recepción · descansar ($80): vida, hora y guardado",
  almacen: "registrar caja de suministros",
  desk: "revisar el escritorio",
  bar: "pedir bebida energética ($40)",
  sofa: "descansar en el sofá",
};
{
  const t = (t, o) => {
      for (let e = 0; e < 6; e += 0.5)
        for (let n = 0; n < 10; n++) {
          const a = t + Math.sin(0.628 * n) * e,
            s = o + Math.cos(0.628 * n) * e;
          if (!overlaps(a, s, 0.6, 0)) return { x: a, z: s };
        }
      return { x: t, z: o };
    },
    o = {
      tienda: [3.3, 5.7],
      arcade: [-2.4, -3.7],
      taller: [-1, -6.5],
      hotel: [-5, 0.2],
      almacen: [-5.5, -5],
    };
  for (const e of WH) {
    const n = e.doors[0],
      a = e.doors[1],
      s = n.nx || 1,
      r = (a && a.nz) || 1,
      i = o[e.type],
      c = t(e.x + s * i[0], e.z + r * i[1]),
      l = spotMesh(scene, c.x, 0, c.z);
    SPOTS.push({ x: c.x, z: c.z, t: e.type, w: e, id: e.x + "," + e.z, m: l });
  }
  const e = {
    tienda: ["tienda", 4.2, -3.2],
    oficina: ["desk", 0, 0.2],
    club: ["bar", 0, 4.7],
    depa: ["sofa", -2, 3.2],
  };
  for (const t in e) {
    const o = ROOMS[t],
      [n, a, s] = e[t],
      r = spotMesh(o.G, 900 + a - o.G.position.x, 0, o.z + s - o.G.position.z);
    SPOTS.push({ x: o.x + a, z: o.z + s, t: n, room: o, id: "room" + t, m: r });
  }
}
function nearSpot() {
  if (inBoat || PS.heli || hp <= 0) return null;
  const P = pp();
  if ((P.y || 0) > 2.5) return null;
  for (const q of SPOTS) {
    if (q.room ? !PS.pk || PS.pk.R !== q.room : PS.pk || curInt !== q.w)
      continue;
    const car = q.t == "taller";
    if (inCar && !car) continue;
    if (Math.hypot(q.x - P.x, q.z - P.z) < (car && inCar ? 9 : 2.4)) return q;
  }
  return null;
}
const pay = (t) =>
    money < t
      ? (msg("Te faltan $" + (t - money), 1600), !1)
      : ((money -= t), !0),
  ready = (t, o) => {
    const e = CDW[t];
    return void 0 !== e && tm - e < o
      ? (msg("Vuelve en " + Math.ceil(o - (tm - e)) + " s", 1600), !1)
      : ((CDW[t] = tm), !0);
  };
function useSpot() {
  if (arc) return (arcadePress(), !0);
  const t = nearSpot();
  if (!t) return !1;
  const o = pp(),
    e = (t) => {
      (flt(t, o.x, (o.y || 0) + 3.6, o.z, "#7dff8a"), sfxPickup("med"));
    };
  if ("tienda" == t.t) {
    const t = ammoOwned().some(
      (t) => AM[t] !== 1 / 0 && AM[t] < 3 * WP[t].give,
    );
    hp < 90 || stamina < 50
      ? pay(60) &&
        ((hp = Math.min(100, hp + 45)),
        (stamina = 100),
        (tired = !1),
        e("+45 HP · −$60"))
      : t
        ? pay(150) && (addAmmo(0.4), e("+Munición · −$150"))
        : msg("Vas bien de vida y munición", 1700);
  } else if ("taller" == t.t) {
    const t = inCar;
    t
      ? t.hp >= (t.maxHp || 100) && nitro >= 100
        ? msg("Tu vehículo está en perfecto estado", 1700)
        : pay(120) &&
          ((t.hp =
            t.maxHp || ("van" == t.ty ? 140 : "sport" == t.ty ? 80 : 100)),
          t.bm.color.set(t.col0),
          (nitro = 100),
          e("Reparado y con nitro · −$120"))
      : msg("Mete aquí tu vehículo para repararlo", 2200);
  } else if ("arcade" == t.t) pay(20) && arcadeStart(t);
  else if ("hotel" == t.t)
    stars > 0
      ? msg("No con la policía buscándote", 1800)
      : ready("hotel", 45) &&
        (pay(80)
          ? ((hp = 100),
            (stamina = 100),
            (tired = !1),
            nextPhase(),
            fadeFx(),
            e("Descansada · −$80"),
            autoSoon())
          : delete CDW.hotel);
  else if ("almacen" == t.t) {
    if (ready("box" + t.id, 180)) {
      const t = Math.random();
      if (t < 0.4 && ammoOwned().length) (addAmmo(0.3), e("Munición"));
      else if (t < 0.55 && hp < 100)
        ((hp = Math.min(100, hp + 30)), e("Botiquín +30 HP"));
      else {
        const t = 10 * rnd(6, 19);
        ((money += t),
          flt("+$" + t, o.x, (o.y || 0) + 3.6, o.z, "#ffd33d"),
          sfxPickup("cash"));
      }
    }
  } else if ("desk" == t.t) {
    const t = PS.pk.D.B.idx,
      e = pkSeen[t] || (pkSeen[t] = {});
    if (e.desk) msg("Cajones vacíos", 1500);
    else {
      e.desk = !0;
      const n = 40 + 10 * Math.floor(12 * Math.abs(Math.sin(33.7 * t)));
      ((money += n),
        flt("+$" + n, o.x, (o.y || 0) + 3.6, o.z, "#ffd33d"),
        sfxPickup("cash"),
        autoSoon());
    }
  } else
    "bar" == t.t
      ? pay(40) &&
        ((boost = Math.max(boost, 10)),
        (stamina = 100),
        (tired = !1),
        e("Adrenalina 10 s · −$40"))
      : "sofa" == t.t &&
        (hp >= 100
          ? msg("No necesitas descansar", 1500)
          : ready("sofa", 90) &&
            ((hp = Math.min(100, hp + 40)), e("+40 HP")));
  return !0;
}
// minijuego: pulsa G en cuanto aparezca ¡YA!
function arcadeStart(q) {
  arc = { q, t: 0, go: 1.2 + Math.random() * 2.2, res: 0 };
  tone(400, 800, 0.12, "square", 0.04);
}
function arcadeShow(t, c) {
  const el = $("arc");
  el.textContent = t;
  el.className = t ? "on " + (c || "") : "";
}
function arcadePress() {
  if (!arc || arc.res) return;
  if (arc.t < arc.go)
    return (
      (arc.res = 1),
      arcadeShow("¡Muy pronto!", "bad"),
      void sfx([300, 180])
    );
  const t = arc.t - arc.go;
  arc.res = 1;
  const o = t < 0.3 ? 160 : t < 0.5 ? 70 : 0;
  ((money += o),
    arcadeShow(
      ((1e3 * t) | 0) + " ms · " + (o ? "ganas $" + o : "demasiado lento"),
      o ? "go" : "bad",
    ),
    sfx(o ? [600, 900, 1200] : [300, 200]));
}
function arcadeUpdate(t) {
  if (!arc) return;
  arc.t += t;
  const o = pp();
  if (hp <= 0 || Math.hypot(arc.q.x - o.x, arc.q.z - o.z) > 4)
    return ((arc = null), void arcadeShow(""));
  arc.res
    ? arc.t > arc.end + 1.8 && ((arc = null), arcadeShow(""))
    : (arc.t < arc.go
        ? arcadeShow("Espera la señal…")
        : (arc.beep || ((arc.beep = 1), tone(1300, 1300, 0.1, "square", 0.05)),
          arcadeShow("¡YA! Pulsa G", "go"),
          arc.t > arc.go + 1.5 &&
            ((arc.res = 1), arcadeShow("Demasiado lento", "bad"))),
      (arc.end = arc.t));
}
function spotUpdate(dt) {
  for (const q of SPOTS) {
    const on = q.room ? !!(PS.pk && PS.pk.R === q.room) : curInt === q.w;
    q.m.g.visible = on;
    if (on) {
      q.m.gem.rotation.y = tm * 2.4;
      q.m.gem.position.y = 3 + Math.sin(tm * 3) * 0.18;
    }
  }
}
// ---------- v7: eventos dinámicos (de uno en uno, variados y opcionales) ----------
const EVT = { cur: null, t: 45, hist: [], count: 0 },
  EVBM = new THREE.MeshBasicMaterial({ color: 16751135 }),
  EVBB = new THREE.MeshBasicMaterial({
    color: 16751135,
    transparent: !0,
    opacity: 0.2,
    depthWrite: !1,
  });
function evMarker() {
  const g = new THREE.Group(),
    beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 26, 10, 1, true),
      EVBB,
    ),
    bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.5), EVBM),
    dot2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), EVBM);
  beam.position.y = 18;
  bar.position.y = 7.4;
  dot2.position.y = 5.8;
  g.add(beam, bar, dot2);
  scene.add(g);
  return g;
}
// punto de calle a una distancia cómoda: ni encima ni inalcanzable
function evSpot(P, a, b) {
  const L = [];
  for (const q of ROADP) {
    const d = Math.hypot(q.x - P.x, q.z - P.z);
    if (
      d > a &&
      d < b &&
      !blocked(q.x, q.z) &&
      Math.hypot(q.x - STM.x, q.z - STM.z) > 14 &&
      MK.every((m) => Math.hypot(q.x - m.x, q.z - m.z) > 14)
    )
      L.push(q);
  }
  return L.length ? L[rnd(0, L.length)] : null;
}
function evCiv(E, x, z, stay) {
  const e = mkCiv();
  spawnEnemy(e);
  e.g.position.set(x, 0, z);
  e.tmp = true;
  e.ev = E;
  e.stay = stay;
  e.tx = x;
  e.tz = z;
  enemies.push(e);
  E.npcs.push(e);
  return e;
}
function evGang(E, x, z, col) {
  const e = { g: human(col, 0x111111), dead: false, t: 0 };
  spawnEnemy(e);
  e.g.position.set(x, 0, z);
  e.home = { x, z };
  e.tx = x;
  e.tz = z;
  e.tmp = true;
  e.ev = E;
  e.hp = 60;
  enemies.push(e);
  E.npcs.push(e);
  return e;
}
function evCar(E, col, x, z, h, o) {
  const c = mkCar(col, x, z, h, o);
  c.ev = E;
  E.cars.push(c);
  return c;
}
function evMesh(E, m) {
  scene.add(m);
  E.meshes.push(m);
  return m;
}
function lights(E, car) {
  car.lr = box(0.5, 0.25, 0.4, 0xff1111, -0.45, 1.8, 0, car.body);
  car.lb = box(0.5, 0.25, 0.4, 0x1133ff, 0.45, 1.8, 0, car.body);
}
const siren = (t, o, e, n) => {
    t.sir = (t.sir || 0) - t.dt;
    const a = Math.hypot(o - n.x, e - n.z);
    t.sir <= 0 &&
      a < 75 &&
      ((t.sir = 0.55),
      (t.sw = !t.sw),
      tone(
        t.sw ? 760 : 590,
        t.sw ? 760 : 590,
        0.3,
        "square",
        0.016 * (1 - a / 90),
      ));
  },
  EVD = {
    crash: {
      n: "Accidente de tráfico",
      dur: 75,
      start(t, o) {
        const e = evSpot(o, 45, 130);
        if (!e) return !1;
        ((t.x = e.x), (t.z = e.z));
        const n = Math.sin(e.h),
          a = Math.cos(e.h),
          s = evCar(t, 4161488, e.x - 1.7 * n, e.z - 1.7 * a, e.h + 0.55, {
            ty: "sedan",
          }),
          r = evCar(
            t,
            13673023,
            e.x + 1.9 * n + 0.8 * a,
            e.z + 1.9 * a - 0.8 * n,
            e.h - 1.25,
            { ty: Math.random() < 0.5 ? "van" : "taxi" },
          );
        ((s.hp *= 0.45),
          (r.hp *= 0.55),
          s.bm.color.multiplyScalar(0.72),
          r.bm.color.multiplyScalar(0.72),
          (t.smoke = [s, r]));
        const i = (t) => {
            for (let o = 4.2; o < 11; o += 0.8) {
              const s = e.x + a * o * t,
                r = e.z - n * o * t;
              if (!blocked(s, r)) return { x: s, z: r };
            }
            return { x: e.x + 5 * a * t, z: e.z - 5 * n * t };
          },
          c = i(1);
        t.hurt = evCiv(t, c.x, c.z, {
          x: c.x,
          z: c.z,
          fx: e.x,
          fz: e.z,
          lying: !0,
        });
        for (let o = 0; o < 3; o++) {
          const s = i(-1),
            r = s.x + n * (o - 1) * 1.5,
            c = s.z + a * (o - 1) * 1.5;
          blocked(r, c) || evCiv(t, r, c, { x: r, z: c, fx: e.x, fz: e.z });
        }
        return (
          dust(e.x, 0, e.z, 10, 4),
          noise(0.6, 500, 0.12, "lowpass", 0.7),
          scare(e.x, e.z, 9, "crash"),
          "Hay un herido: acércate a pie para auxiliarlo"
        );
      },
      update(t, o) {
        if (((t.sm = (t.sm || 0) - t.dt), t.sm <= 0)) {
          t.sm = 0.16;
          for (const o of t.smoke)
            if (cars.includes(o)) {
              const t = o.g.position;
              puff(
                t.x + 1.6 * Math.sin(o.h) + 0.5 * R(),
                1.4,
                t.z + 1.6 * Math.cos(o.h) + 0.5 * R(),
                0.6 * R(),
                1.6 + Math.random(),
                0.6 * R(),
                0.5,
                "w",
                0.2,
              );
            }
        }
        const e = t.hurt;
        if (e.dead || !enemies.includes(e)) return "fail";
        if (
          e.stay &&
          e.stay.lying &&
          !inCar &&
          !inBoat &&
          Math.hypot(e.g.position.x - o.x, e.g.position.z - o.z) < 2.6
        ) {
          if (
            ((t.help = (t.help || 0) + t.dt),
            (t.tip = "Auxiliando… quédate a su lado"),
            t.help > 1.6)
          )
            return (
              (e.stay = null),
              (e.g.rotation.x = 0),
              (e.g.position.y = 0),
              (e.pause = 2),
              flt("¡Gracias!", e.g.position.x, 3.4, e.g.position.z, "#7dff8a"),
              { rw: 220, t: "Auxiliaste a un herido" }
            );
        } else ((t.help = 0), (t.tip = ""));
      },
    },
    chase: {
      n: "Persecución policial",
      dur: 80,
      start(t, o) {
        const e = laneSpot(55, o, 160);
        if (!e) return !1;
        ((t.x = e.x), (t.z = e.z));
        const n = evCar(t, 14036783, e.x, e.z, e.h, { ty: "sport", ai: !0 });
        ((n.tv = 16),
          (n.evRun = !0),
          (n.hp = 100),
          (n.maxHp = 100),
          startLane(n, e.e, e.dir, e.s + 2));
        const a = e.x - 11 * Math.sin(e.h),
          s = e.z - 11 * Math.cos(e.h),
          r = evCar(t, 15921906, a, s, e.h, { ty: "sedan" });
        return (
          Object.assign(r, VT.cop),
          (r.col0 = 15921906),
          (r.hp = 160),
          lights(t, r),
          (t.run = n),
          (t.cop = r),
          (t.trail = []),
          (r.evDrive = (o, e) => {
            const a = o.g.position,
              s = t.trail;
            for (
              ;
              s.length > 1 && Math.hypot(s[0][0] - a.x, s[0][1] - a.z) < 6.5;
            )
              s.shift();
            const r = s.length ? s[0] : [n.g.position.x, n.g.position.z],
              i = Math.hypot(n.g.position.x - a.x, n.g.position.z - a.z),
              c = wrap(Math.atan2(r[0] - a.x, r[1] - a.z) - o.h);
            if (
              ((o.stk = o.sp < 1.5 && i > 9 ? o.stk + e : 0),
              o.stk > 1.4 && ((o.rev = 0.9), (o.stk = 0)),
              o.rev > 0)
            )
              return (
                (o.rev -= e),
                void drive(o, -1, -clamp(2 * c, -1, 1), !1, e)
              );
            drive(
              o,
              t.stop
                ? o.vf > 1
                  ? -1
                  : 0
                : i < 7
                  ? o.vf > 8
                    ? -0.6
                    : 0
                  : Math.abs(c) > 0.7 && o.vf > 11
                    ? -0.5
                    : o.vf < (i > 35 ? 20 : 16.4)
                      ? 1
                      : 0,
              clamp(2.7 * c, -1, 1),
              !1,
              e,
            );
          }),
          "Detén el coche rojo: embístelo o dispárale"
        );
      },
      update(t, o) {
        const e = t.run,
          n = t.cop,
          a = e.g.position;
        if (
          ((t.x = a.x),
          (t.z = a.z),
          (t.trT = (t.trT || 0) - t.dt),
          t.trT <= 0 &&
            !t.stop &&
            ((t.trT = 0.25),
            t.trail.push([a.x, a.z]),
            t.trail.length > 60 && t.trail.shift()),
          cars.includes(n) && !n.dead)
        ) {
          const e = Math.floor(6 * tm) % 2;
          ((n.lr.visible = !!e),
            (n.lb.visible = !e),
            siren(t, n.g.position.x, n.g.position.z, o));
        }
        if (!cars.includes(e)) return "fail";
        if (!t.stop && (e.dead || e.hp <= 55 || inCar === e)) {
          if (
            ((t.stop = !0),
            (e.ai = !1),
            (e.evRun = !1),
            (t.stopT = 0),
            inCar !== e && !e.dead)
          ) {
            const o = evCiv(
              t,
              a.x + 2.3 * Math.cos(e.h),
              a.z - 2.3 * Math.sin(e.h),
              null,
            );
            ((o.fl = 6),
              (o.fx = Math.cos(e.h)),
              (o.fz = -Math.sin(e.h)),
              (o.ev = t),
              flt("¡Me rindo!", a.x, 3.5, a.z, "#ffb04d"));
          }
          return { rw: 500, t: "Fugitivo detenido", linger: 12 };
        }
        return Math.hypot(a.x - o.x, a.z - o.z) > 260 ? "fail" : void 0;
      },
    },
    gang: {
      n: "Tiroteo entre bandas",
      dur: 80,
      start(t, o) {
        const e = evSpot(o, 50, 130);
        if (!e) return !1;
        ((t.x = e.x), (t.z = e.z));
        const n = Math.sin(e.h),
          a = Math.cos(e.h),
          s = [],
          r = [];
        for (const [o, i, c] of [
          [s, 1, 12986408],
          [r, -1, 2068298],
        ])
          for (let s = 0; s < 3; s++) {
            const r = freeNear(
              e.x + n * i * (7 + 1.6 * s) + a * (s - 1) * 2.4,
              e.z + a * i * (7 + 1.6 * s) - n * (s - 1) * 2.4,
              0,
            );
            o.push(evGang(t, r.x, r.z, c));
          }
        for (const t of s) ((t.rivals = r), (t.rivalCol = 16756813));
        for (const t of r) ((t.rivals = s), (t.rivalCol = 9306010));
        return (
          (t.A = s),
          (t.B = r),
          (t.k0 = PROG.stats.kills),
          scare(e.x, e.z, 30, "fight"),
          "Dos bandas a tiros: intervén o aléjate"
        );
      },
      update(t, o) {
        const e = (t) => t.filter((t) => !t.dead && enemies.includes(t)).length,
          n = e(t.A),
          a = e(t.B),
          s = PROG.stats.kills - t.k0;
        return (
          (t.tip = ""),
          n + a == 0
            ? s > 0
              ? { rw: 400, t: "Zona pacificada" }
              : "done"
            : (0 == n || 0 == a) &&
                0 == s &&
                ((t.over = (t.over || 0) + t.dt), t.over > 12)
              ? "done"
              : void 0
        );
      },
    },
    party: {
      n: "Fiesta callejera",
      dur: 85,
      start(t, o) {
        PARKS.length;
        let e = null;
        const n = ROADP.filter((t) => {
          const e = Math.hypot(t.x - o.x, t.z - o.z);
          return e > 45 && e < 150;
        });
        for (let t = 0; t < 60 && !e && n.length; t++) {
          const t = n[rnd(0, n.length)],
            o = Math.random() < 0.5 ? 1 : -1,
            a = t.x + Math.cos(t.h) * o * 15,
            s = t.z - Math.sin(t.h) * o * 15;
          isRoad(a, s) ||
            water(a, s) ||
            overlaps(a, s, 3.6, 0) ||
            inInt(a, s) ||
            (e = { x: a, z: s });
        }
        if (!e) return !1;
        ((t.x = e.x), (t.z = e.z));
        const a = new THREE.Group();
        box(1.4, 1.9, 1, 1840694, 0, 0.95, 0, a);
        const s = new THREE.Mesh(
            new THREE.CircleGeometry(0.42, 14),
            new THREE.MeshBasicMaterial({ color: 16732120 }),
          ),
          r = new THREE.Mesh(
            new THREE.CircleGeometry(0.24, 12),
            new THREE.MeshBasicMaterial({ color: 4587504 }),
          );
        (s.position.set(0, 0.75, 0.52),
          r.position.set(0, 1.55, 0.52),
          a.add(s, r));
        const i = new THREE.Mesh(
          new THREE.TorusGeometry(4.6, 0.12, 5, 30).rotateX(Math.PI / 2),
          new THREE.MeshBasicMaterial({ color: 16732120 }),
        );
        ((i.position.y = 0.18),
          a.add(i),
          a.position.set(e.x, 0, e.z),
          evMesh(t, a),
          (t.ring = i),
          (t.c1 = s));
        for (let o = 0; o < 8; o++) {
          const n = (o / 8) * 6.283,
            a = e.x + 3.2 * Math.sin(n),
            s = e.z + 3.2 * Math.cos(n);
          blocked(a, s) ||
            evCiv(t, a, s, { x: a, z: s, fx: e.x, fz: e.z, dance: !0 });
        }
        return "Acércate y quédate a bailar";
      },
      update(t, o) {
        const e = Math.hypot(t.x - o.x, t.z - o.z);
        if (((t.bt = (t.bt || 0) - t.dt), t.bt <= 0 && e < 55)) {
          ((t.bt = 0.46), (t.bi = ((t.bi || 0) + 1) % 8));
          const o = 0.07 * (1 - e / 60);
          (tone(t.bi % 2 ? 98 : 65, 40, 0.18, "sine", o),
            t.bi % 2 == 0 &&
              tone(
                [523, 659, 784, 659][t.bi / 2],
                [523, 659, 784, 659][t.bi / 2],
                0.12,
                "square",
                0.25 * o,
              ));
        }
        return (
          t.ring.material.color.setHSL((0.35 * tm) % 1, 1, 0.6),
          t.c1.scale.setScalar(1 + 0.18 * Math.abs(Math.sin(6.8 * tm))),
          t.npcs.some((t) => t.fl > 0 || t.dead)
            ? "fail"
            : ((t.tip = ""),
              e < 5 &&
              !inCar &&
              !inBoat &&
              ((t.joy = (t.joy || 0) + t.dt),
              (t.tip =
                "Disfrutando la fiesta " +
                Math.min(100, ((t.joy / 5) * 100) | 0) +
                " %"),
              t.joy > 5 && !t.paidP)
                ? ((t.paidP = !0),
                  (boost = Math.max(boost, 12)),
                  (hp = Math.min(100, hp + 25)),
                  {
                    rw: 150,
                    t: "¡Te uniste a la fiesta! +25 HP y adrenalina",
                    linger: 25,
                  })
                : void 0)
        );
      },
    },
    lake: {
      n: "Lluvia de estrellas en la Laguna",
      dur: 110,
      start(t, o) {
        if (!LAG.walk.length || Math.hypot(LAG.x - o.x, LAG.z - o.z) > 330)
          return !1;
        ((t.x = LAG.x), (t.z = LAG.z), (t.stars = []));
        const e = LAG.walk.slice().sort(() => Math.random() - 0.5),
          n = [];
        for (const t of e)
          if (
            n.every((o) => Math.hypot(o.x - t.x, o.z - t.z) > 13) &&
            (n.push(t), 8 == n.length)
          )
            break;
        if (n.length < 4) return !1;
        const a = new THREE.MeshBasicMaterial({ color: 16770140 }),
          s = new THREE.OctahedronGeometry(0.7);
        for (const o of n) {
          const e = new THREE.Mesh(s, a),
            n = groundAt(o.x, o.z, 0.35);
          (e.position.set(o.x, n + 1.5, o.z),
            evMesh(t, e),
            t.stars.push({ m: e, x: o.x, z: o.z, y: n, got: !1 }));
        }
        return (
          (t.n = 0),
          "Recoge las " + n.length + " estrellas junto a la Laguna Neón"
        );
      },
      update(t, o) {
        if (
          ((t.fw = (t.fw || 0) - t.dt),
          t.fw <= 0 && Math.hypot(LAG.x - o.x, LAG.z - o.z) < 200)
        ) {
          t.fw = 0.8 + Math.random();
          const o = LAG.x + 44 * R(),
            e = LAG.z + 44 * R(),
            n = 22 + 14 * Math.random(),
            a = ["s", "n", "w"][rnd(0, 3)];
          for (let t = 0; t < 18; t++) {
            const s = (t / 18) * 6.283,
              r = 2.6 * R();
            puff(
              o,
              n,
              e,
              Math.cos(s) * Math.cos(r) * 9,
              9 * Math.sin(r) + 2,
              Math.sin(s) * Math.cos(r) * 9,
              0.5,
              a,
              0.4,
            );
          }
          noise(0.5, 1400, 0.04, "bandpass", 0.8);
        }
        for (const e of t.stars)
          e.got ||
            ((e.m.rotation.y = 3 * tm),
            (e.m.position.y = e.y + 1.5 + 0.3 * Math.sin(3 * tm + e.x)),
            Math.hypot(e.x - o.x, e.z - o.z) < 2.6 &&
              Math.abs((o.y || 0) - e.y) < 3 &&
              ((e.got = !0),
              (e.m.visible = !1),
              t.n++,
              (money += 40),
              flt("+$40", e.x, e.y + 3, e.z, "#ffe45c"),
              tone(700 + 90 * t.n, 1100 + 90 * t.n, 0.12, "square", 0.04)));
        if (
          ((t.tip = ""),
          (t.hud = t.n + "/" + t.stars.length),
          t.n == t.stars.length)
        )
          return { rw: 320, t: "¡Todas las estrellas!" };
      },
    },
    drop: {
      n: "Caída de suministros",
      dur: 90,
      start(t, o) {
        const e = evSpot(o, 70, 170);
        if (!e) return !1;
        ((t.x = e.x), (t.z = e.z));
        const n = new THREE.Group();
        (box(1.5, 1.1, 1.5, 12088367, 0, 0.55, 0, n),
          box(1.56, 0.22, 1.56, 16766287, 0, 0.55, 0, n),
          box(0.26, 1.16, 1.56, 7159582, 0, 0.55, 0, n));
        const a = new THREE.Mesh(
          new THREE.SphereGeometry(2.1, 12, 6, 0, 6.283, 0, 1.25),
          new THREE.MeshBasicMaterial({
            color: 16732120,
            side: THREE.DoubleSide,
          }),
        );
        return (
          (a.position.y = 3.2),
          n.add(a),
          n.position.set(e.x, 30, e.z),
          evMesh(t, n),
          (t.box = n),
          (t.chute = a),
          "Un paracaídas cae sobre la ciudad: recoge la caja"
        );
      },
      update(t, o) {
        const e = t.box;
        return e.position.y > 0
          ? ((e.position.y = Math.max(0, e.position.y - 3.4 * t.dt)),
            (e.rotation.z = 0.09 * Math.sin(2 * tm)),
            (e.rotation.y += 0.5 * t.dt),
            void (
              0 == e.position.y &&
              ((t.chute.visible = !1),
              (e.rotation.z = 0),
              dust(t.x, 0, t.z, 10, 4))
            ))
          : Math.hypot(t.x - o.x, t.z - o.z) < (inCar ? 3.6 : 2.4) &&
              (o.y || 0) < 2
            ? (ammoOwned().length && addAmmo(0.5),
              (hp = Math.min(100, hp + 30)),
              {
                rw: 10 * rnd(20, 41),
                t: "Suministros recogidos: dinero, munición y vida",
              })
            : void 0;
      },
    },
    thief: {
      n: "Robo en plena calle",
      dur: 60,
      start(t, o) {
        const e = evSpot(o, 28, 75);
        if (!e) return !1;
        ((t.x = e.x), (t.z = e.z));
        const n = evCiv(t, e.x, e.z, null);
        return (
          (t.th = n),
          (n.ws = 2),
          box(0.6, 0.7, 0.45, 16765757, 0, 1.7, -0.55, n.g),
          civPt(n),
          flt("¡Al ladrón!", e.x, 4, e.z, "#ff6a6a"),
          "Alcanza al ladrón de la mochila amarilla (sin atropellarlo)"
        );
      },
      update(t, o) {
        const e = t.th;
        if (e.dead || !enemies.includes(e)) return "fail";
        const n = e.g.position,
          a = n.x - o.x,
          s = n.z - o.z,
          r = Math.hypot(a, s) || 1;
        return (
          (t.x = n.x),
          (t.z = n.z),
          (t.rest = (t.rest || 0) - t.dt),
          r < 32 &&
            ((e.cow = 0),
            e.fl > 0 || ((e.fl = 1.2), (e.fx = a / r), (e.fz = s / r)),
            (t.run = (t.run || 0) + t.dt),
            t.run > 3.5 && ((t.run = 0), (t.rest = 1.1)),
            t.rest > 0 && ((e.fl = 0), (e.pause = 0.3))),
          r < (inCar ? 0 : 1.9) && !inBoat && (o.y || 0) < 1.5
            ? ((e.fl = 0),
              (e.pause = 8),
              flt("¡Vale, me rindo!", n.x, 3.5, n.z, "#ffd33d"),
              { rw: 300, t: "Ladrón atrapado", linger: 6 })
            : r > 200
              ? "fail"
              : void 0
        );
      },
    },
  };
function evStart(t) {
  EVT.cur && evEnd(!0);
  const o = EVD[t],
    e = {
      id: t,
      D: o,
      t: o.dur,
      x: 0,
      z: 0,
      cars: [],
      npcs: [],
      meshes: [],
      dt: 0,
      tip: "",
      hud: "",
      done: !1,
      age: 0,
    },
    n = o.start(e, pp());
  if (!n) return (evClean(e, !0), !1);
  ((e.brief = n),
    (e.mk = evMarker()),
    (EVT.cur = e),
    EVT.count++,
    EVT.hist.push(t),
    EVT.hist.length > 3 && EVT.hist.shift());
  const a = pp();
  return (
    evBanner(
      o.n,
      n + " · " + Math.round(Math.hypot(e.x - a.x, e.z - a.z)) + " m",
    ),
    sfx([880, 660, 880]),
    !0
  );
}
let evbT = 0;
function evBanner(t, s) {
  const el = $("evmsg");
  el.innerHTML = "";
  const b = document.createElement("b");
  b.textContent = t;
  const i = document.createElement("small");
  i.textContent = s;
  el.append(b, i);
  el.className = "on";
  evbT = 6;
}
function evClean(E, now) {
  if (E.mk) scene.remove(E.mk);
  for (const m of E.meshes) trash(m);
  for (const c of E.cars) {
    const i = cars.indexOf(c);
    if (i < 0 || c === inCar) {
      c.ev = null;
      c.evDrive = null;
      c.evRun = false;
      continue;
    }
    if (
      now ||
      Math.hypot(c.g.position.x - pp().x, c.g.position.z - pp().z) > 45
    ) {
      trash(c.g);
      c.bm.dispose();
      cars.splice(i, 1);
    } else {
      c.evDrive = null;
      c.evRun = false;
      c.ev = null;
      EVT.junk.push({ c });
    }
  }
  for (const e of E.npcs) {
    if (!enemies.includes(e)) continue;
    e.ev = null;
    e.rivals = null;
    e.stay = null;
    if (e.g.rotation.x && !e.dead) {
      e.g.rotation.x = 0;
      e.g.position.y = 0;
    }
    if (now) {
      scene.remove(e.g);
      enemies.splice(enemies.indexOf(e), 1);
    } else if (!e.dead) EVT.junk.push({ e });
  }
}
// restos de un evento terminado: se retiran cuando la jugadora ya no los tiene cerca
function evJunk(P) {
  for (let i = EVT.junk.length - 1; i >= 0; i--) {
    const j = EVT.junk[i],
      o = j.c || j.e,
      q = o.g.position;
    if (Math.hypot(q.x - P.x, q.z - P.z) < 75 || (j.c && o === inCar)) continue;
    if (j.c) {
      const n = cars.indexOf(o);
      if (n >= 0) {
        trash(o.g);
        o.bm.dispose();
        cars.splice(n, 1);
      }
    } else {
      const n = enemies.indexOf(o);
      if (n >= 0) {
        scene.remove(o.g);
        enemies.splice(n, 1);
      }
    }
    EVT.junk.splice(i, 1);
  }
}
function evEnd(silent) {
  const E = EVT.cur;
  if (!E) return;
  EVT.cur = null;
  EVT.t = 45 + Math.random() * 50;
  evClean(E, false);
  if (!silent) $("evmsg").className = "";
}
function evReset() {
  if (EVT.cur) {
    const E = EVT.cur;
    EVT.cur = null;
    if (E.mk) scene.remove(E.mk);
    for (const m of E.meshes) trash(m);
  }
  EVT.junk.length = 0;
  EVT.hist.length = 0;
  EVT.t = 45;
  evbT = 0;
  $("evmsg").className = "";
  arc = null;
  arcadeShow("");
}
function evPick() {
  const ids = Object.keys(EVD).filter((i) => !EVT.hist.includes(i));
  while (ids.length) {
    const i = ids.splice(rnd(0, ids.length), 1)[0];
    if (evStart(i)) return true;
  }
  return false;
}
function evUpdate(t, o, e) {
  (evbT > 0 && ((evbT -= o), evbT <= 0 && ($("evmsg").className = "")),
    (EVT.jt = (EVT.jt || 0) - t),
    EVT.jt <= 0 && ((EVT.jt = 1), evJunk(e)));
  const n = EVT.cur;
  if (!n) {
    if (
      mis ||
      ACTS.busy() ||
      hp <= 0 ||
      stars >= 2 ||
      PS.pk ||
      PS.heli ||
      CHEAT.noEvents ||
      TUT.on
    )
      return;
    return ((EVT.t -= t), void (EVT.t <= 0 && !evPick() && (EVT.t = 15)));
  }
  if (mis && !n.done) return void evEnd();
  if (
    ((n.dt = t),
    (n.age += t),
    (n.t -= t),
    (n.mk.visible = !n.done && Math.hypot(n.x - e.x, n.z - e.z) > 7),
    n.mk.position.set(n.x, 0, n.z),
    (n.mk.children[1].rotation.y = n.mk.children[2].rotation.y = 2.5 * tm),
    n.done)
  )
    return (
      (n.tip = ""),
      "party" == n.id && n.D.update(n, e),
      void ((n.t <= 0 || Math.hypot(n.x - e.x, n.z - e.z) > 90) && evEnd(!0))
    );
  const a = hp > 0 ? n.D.update(n, e) : "";
  a && "object" == typeof a
    ? ((money += a.rw),
      (PROG.stats.events = (PROG.stats.events || 0) + 1),
      note(a.t, "+$" + a.rw, "#35e07a"),
      flt("+$" + a.rw, e.x, (e.y || 0) + 4, e.z, "#7dff8a"),
      (n.done = !0),
      (n.t = a.linger || 0.5),
      (n.tip = ""),
      autoSoon())
    : ("fail" == a || "done" == a || n.t <= 0) && evEnd();
}
EVT.junk = [];
// ---------- v5: transición de muerte y reinicio limpio de la partida ----------
// foto del estado inicial: con ella se reconstruye cada vida nueva
const DEATH = {
    on: !1,
    t: 0,
    a0: 0,
    d0: 8,
    h0: 4.5,
    vy: 0,
    reset: !1,
    why: "",
  },
  PS0 = Object.assign({}, PS),
  PK0 = PK.map((t) => ({ t: t.t, x: t.x, z: t.z, v: t.v, y: t.y })),
  BOAT0 = BOATS.map((t) => ({
    ty: t.ty,
    x: t.home.x,
    z: t.home.z,
    h: t.home.h,
    o: Object.assign(
      { col: t.col0, ai: t.ai },
      t.route ? { route: t.route, wi: t.wi, tv: t.tv } : {},
    ),
  })),
  START = { x: 30, y: 0, z: 10, face: face, camA: camA };
function startDeath() {
  aimClear();
  const t = pp();
  Object.assign(DEATH, {
    on: !0,
    t: 0,
    reset: !1,
    vy: 0,
    a0: camA,
    d0: clamp(Math.hypot(cam.position.x - t.x, cam.position.z - t.z), 4.5, 16),
    h0: clamp(cam.position.y - (t.y || 0), 2.6, 10),
  });
  for (const t in k) k[t] = !1;
  ((TJ.x = TJ.y = 0),
    (drag = null),
    (btOn = !1),
    (slowT = 0),
    (cbN = cbT = 0),
    hideBanner(),
    clearTimeout(msgT),
    ($("msg").className = ""),
    ($("dinfo").textContent =
      (DEATH.why ? DEATH.why + " · " : "") +
      "$" +
      money +
      " · " +
      orbN +
      " orbes · " +
      kills +
      " abatidos"),
    ($("dskip").textContent = document.body.classList.contains("tc")
      ? "Toca la pantalla para continuar"
      : "Pulsa Espacio para continuar"),
    document.body.classList.add("dead"));
  const o = $("death");
  ((o.className = ""), o.offsetWidth, (o.className = "on"), sfxDeath());
}
function deathSkip() {
  if (DEATH.on && DEATH.t > 1.5 && DEATH.t < 3.1) DEATH.t = 3.1;
}
function deathUpdate(t) {
  if (!DEATH.on) return;
  DEATH.t += t;
  const o = DEATH.t,
    e = $("death");
  if (
    (e.classList.toggle("p1", o > 0.45),
    e.classList.toggle("p2", o > 1.15),
    e.classList.toggle("p3", o > 1.5 && o < 3.1),
    o > 3.1 &&
      !e.classList.contains("p4") &&
      (e.classList.add("p4"), sfxReconnect()),
    !PS.pk && !PS.swim)
  ) {
    const o = player.position,
      e = floorAt(o.x, o.z, o.y) + 0.4;
    o.y > e + 0.05 &&
      ((DEATH.vy -= 22 * t * 0.5),
      (o.y = Math.max(e, o.y + DEATH.vy * t * 0.5)));
  }
  // la partida sigue: el hospital cura, cobra la atención y conserva todo lo demás
  o >= 3.95 &&
    ((DEATH.on = !1),
    HOSPITAL.admit(),
    document.body.classList.remove("dead"),
    (e.className = "out"),
    later(900, () => {
      DEATH.on || (e.className = "");
    }));
}
// cámara cinematográfica: se acerca y orbita alrededor de la protagonista
function deathCam(P) {
  if (!DEATH.on) return;
  const t = DEATH.t,
    u = Math.min(1, t / 2.6),
    e = u * u * (3 - 2 * u),
    a = DEATH.a0 + t * 0.42,
    py = P.y || 0,
    sx = -Math.sin(a),
    sz = -Math.cos(a);
  let d = DEATH.d0 + (5.2 - DEATH.d0) * e;
  const h = DEATH.h0 + (2.6 - DEATH.h0) * e;
  if (!PS.pk)
    d = Math.max(
      1.8,
      Math.min(d, rayWall(P.x, P.z, sx, sz, d, py + 2.2, py + 2.2) - 0.4),
    );
  cam.position.set(P.x + sx * d, py + h, P.z + sz * d);
  cam.lookAt(P.x, py + 0.5, P.z);
  cam.rotateZ(Math.sin(t * 0.9) * 0.09 * e);
  const fv2 = 65 - 17 * e;
  if (Math.abs(cam.fov - fv2) > 0.05) {
    cam.fov = fv2;
    cam.updateProjectionMatrix();
  }
}
// retira un objeto de la escena y libera su geometría (las compartidas se vuelven a subir solas)
function trash(o, mats) {
  scene.remove(o);
  o.traverse((m) => {
    if (m.geometry) m.geometry.dispose();
    if (
      mats &&
      m.material &&
      m.material.isMeshBasicMaterial &&
      m.material !== beamM
    )
      m.material.dispose();
  });
}
function hardReset() {
  if (TUT.on) tutStop();
  hideAsk();
  if (mis) endMission(false);
  leaveRoom();
  evReset();
  coverB = null;
  coverK = 0;
  rig.scale.y = HS;
  NOTEQ.length = 0;
  noteT = 0;
  SAVE.soon = 0;
  SAVE.t = 0;
  SAVE.safe = null;
  PROG = newProg();
  applyChar(PROG.cos.eq);
  COSV++;
  ribClear();
  leaveWard();
  PM.money = 0;
  PM.mode = "";
  STM.ch = -1;
  inCar = null;
  inBoat = null;
  for (const c of cars) {
    trash(c.g);
    c.bm.dispose();
  }
  cars.length = 0;
  for (const q of SINK) {
    trash(q.o.g);
    q.o.bm.dispose();
  }
  SINK.length = 0;
  for (const b of BOATS) {
    trash(b.g);
    b.bm.dispose();
  }
  BOATS.length = 0;
  for (const e of enemies) trash(e.g);
  enemies.length = 0;
  for (const q of PK) trash(q.g, true);
  PK.length = 0;
  // protagonista
  for (const key of Object.keys(PS)) delete PS[key];
  Object.assign(PS, PS0);
  resetPS(0);
  player.position.set(START.x, START.y, START.z);
  player.quaternion.identity();
  player.visible = true;
  face = START.face;
  camA = START.camA;
  camY = 0;
  camDip = 0;
  PS.cc = 1;
  // marcadores de la partida
  hp = 100;
  stamina = 100;
  stDelay = 0;
  tired = false;
  boost = 0;
  nitro = 100;
  money = 0;
  kills = 0;
  heat = 0;
  hcd = 0;
  stars = 0;
  prevStars = 0;
  cur = HANDS;
  cd = 0;
  aimClear();
  PS.kick = 0;
  for (let i = 0; i < WP.length; i++) {
    OWN[i] = OWN0[i];
    AM[i] = i == 0 || i == HANDS ? Infinity : 0;
  }
  gunLook();
  clearRockets();
  cbN = 0;
  cbT = 0;
  btOn = false;
  slowT = 0;
  aimT = 0;
  lastDrift = -9;
  dr = 0;
  dcomb = 0;
  dcT = 0;
  nsT = 0;
  airT = 0;
  copT = 0;
  copT2 = 0;
  rbT = 6;
  pbT = 3;
  footHit = 0;
  dmgT = 0;
  fo = 0;
  shake = 0;
  dragT = 0;
  respT = 0;
  seaDist = 0;
  curInt = null;
  DEATH.why = "";
  for (const key in CDW) delete CDW[key];
  // búsqueda policial
  Object.assign(WANT, {
    seen: false,
    seenT: 99,
    x: 0,
    z: 0,
    grace: 0,
    chk: 0,
    hidden: "",
    pend: [],
    shots: [],
    shotCd: 0,
    quietT: -99,
    cars: [],
    patT: 0,
  });
  for (const q of CONES) {
    q.m.visible = false;
    q.see = false;
  }
  coneT = 0;
  coneN = 0;
  for (const q of WARN) q.visible = false;
  // helicóptero, jetpack, orbes y botín de interiores
  heliPlace();
  jetMesh.visible = false;
  for (const j of JETS) {
    j.got = false;
    j.cd = 0;
    j.g.visible = true;
    j.beam.visible = true;
  }
  for (const o of ORBS) o.got = false;
  orbN = 0;
  pkSeen = {};
  // escombros, derrapes, partículas y estelas
  for (const d of DS) {
    d.ft = d.cd = d.vx = d.vy = d.vz = 0;
    d.m.visible = true;
    d.m.position.set(d.x, d.y0, d.z);
    d.m.rotation.set(0, d.rot, 0);
  }
  for (const q of PT) {
    q.l = 0;
    q.m.visible = false;
  }
  for (const q of WK) {
    q.l = 0;
    q.m.visible = false;
  }
  for (const m of SK) m.visible = false;
  si = 0;
  for (const f of FXP) {
    f.l = 0;
    f.s.visible = f.r.visible = false;
  }
  trailClear();
  for (const el of document.querySelectorAll(".fl")) el.remove();
  hideBanner();
  clearDest();
  chev.count = 0;
  wpM.visible = false;
  $("mis").style.display = "none";
  // la ciudad vuelve a poblarse
  spawnCars();
  for (const q of BOAT0) mkBoat(q.ty, q.x, q.z, q.h, Object.assign({}, q.o));
  spawnPeople();
  for (const q of PK0) mkPk(q.t, q.x, q.z, q.v, 0, q.y);
  for (let i = HDH.length - 1; i >= 0; i--)
    if (!HDH[i].g.parent) HDH.splice(i, 1);
  CF.pitch = 0;
  CF.zoom = 1;
  CF.lift = 0;
  CF.pull = 1;
  for (const r of RP) {
    r.on = false;
    r.k = 0;
    r.m.visible = false;
  }
  cam.fov = 65;
  cam.updateProjectionMatrix();
  applyStyle();
  dayUpdate(0);
}
