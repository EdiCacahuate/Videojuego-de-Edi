/* Ciudad Neón · núcleo: mundo, simulación, render, audio, HUD.
   Código recuperado de la versión minificada (nombres locales cortos).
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
const renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !1 });
renderer.setPixelRatio(1);
const scene = new THREE.Scene();
((scene.background = new THREE.Color(10465480)),
  (scene.fog = new THREE.Fog(10465480, 120, 880)));
const cam = new THREE.PerspectiveCamera(65, 1, 0.5, 1e3);
let RH = 240;
function resize() {
  const t = c.clientWidth / c.clientHeight;
  (renderer.setSize(Math.round(RH * t), RH, !1),
    (cam.aspect = t),
    cam.updateProjectionMatrix());
}
(addEventListener("resize", () => {
  if ("function" == typeof renderHeight)
    try {
      RH = renderHeight();
    } catch (t) {}
  resize();
}),
  resize());
const hemi = new THREE.HemisphereLight(16777215, 5596757, 0.85);
scene.add(hemi);
const STY = {
  cur: "ps2",
  q: matchMedia("(pointer:coarse)").matches ? 0 : 1,
  wx: "auto",
  mu: 1,
  au: 1,
};
try {
  const t = JSON.parse(localStorage.getItem("cn4") || "null");
  if (t) {
    (["ps1", "clean", "ps2"].includes(t.cur) && (STY.cur = t.cur),
      [0, 1, 2].includes(t.q) && (STY.q = t.q),
      ["auto", "clear", "rain", "storm"].includes(t.wx) && (STY.wx = t.wx),
      0 === t.mu && (STY.mu = 0),
      0 === t.au && (STY.au = 0),
      1 === t.tut && (STY.tut = 1));
    for (const o of ["sens", "asens", "vol"])
      "number" == typeof t[o] && t[o] >= 0.2 && t[o] <= 2 && (STY[o] = t[o]);
  }
} catch (t) {}
const HDH = [],
  BLDL = [];
let HDON = !1;
const NB = [],
  GLOW = [];
function glow(t, o, e) {
  const n = new THREE.MeshBasicMaterial(Object.assign({ color: t }, e || {}));
  return (GLOW.push({ m: n, d: new THREE.Color(t), n: new THREE.Color(o) }), n);
}
const sun = new THREE.DirectionalLight(16773328, 0.7);
(sun.position.set(60, 100, 40), scene.add(sun));
const fillL = new THREE.DirectionalLight(10467583, 0);
(fillL.position.set(-70, 35, -60), scene.add(fillL));
const M = {},
  mat = (t) => M[t] || (M[t] = new THREE.MeshLambertMaterial({ color: t }));
function box(t, o, e, n, a, s, r, i) {
  const c = new THREE.Mesh(new THREE.BoxGeometry(t, o, e), mat(n));
  return (c.position.set(a, s, r), (i || scene).add(c), c);
}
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
const E = 360,
  BR = [-210, -90, 30, 90, 210, -250, 270],
  CS = 1.25,
  NC = 576,
  TN = 1152,
  riverZ = (t) => 6 * Math.sin(t / 30) - 30,
  WY = -1.4,
  ns = (t) => ((t.defines = { NOSNAP: "" }), t);
function inland(t, o) {
  const e = Math.atan2(o, t);
  return (
    Math.hypot(t / 300, o / 260) <
    1 +
      0.08 * Math.sin(3 * e + 1) +
      0.06 * Math.sin(5 * e + 2) +
      0.04 * Math.sin(2 * e)
  );
}
function bridge(t, o) {
  for (const e of BR)
    if (Math.abs(t - e) < 8 && Math.abs(o + 30) < 19) return !0;
  return !1;
}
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
function water(t, o) {
  if (t > 600) return !1;
  const e = Math.floor((t + E) / CS),
    n = Math.floor((o + E) / CS);
  return e < 0 || n < 0 || e >= NC || n >= NC || 1 === WG[n * NC + e];
}
function waterWV(t, o) {
  if (t > 600) return !1;
  const e = Math.floor((t + E) / CS),
    n = Math.floor((o + E) / CS);
  return e < 0 || n < 0 || e >= NC || n >= NC || 1 === WV[n * NC + e];
}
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
function slopeAt(t, o) {
  const e = (t + E) / CS,
    n = (o + E) / CS,
    a = Math.floor(e),
    s = Math.floor(n);
  if (a < 0 || s < 0 || a >= NC || s >= NC || !WV[s * NC + a]) return null;
  const r = SLC[577 * s + a],
    i = SLC[577 * s + a + 1],
    c = SLC[577 * (s + 1) + a],
    l = SLC[577 * (s + 1) + a + 1];
  if (r != r || i != i || c != c || l != l) return null;
  const f = e - a,
    p = n - s;
  return (r + (i - r) * f) * (1 - p) + (c + (l - c) * f) * p;
}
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
function offshore(t, o) {
  const e = Math.max(0, Math.min(575, Math.floor((t + E) / CS))),
    n = Math.max(0, Math.min(575, Math.floor((o + E) / CS)));
  return (
    DL[n * NC + e] * CS +
    Math.hypot(Math.max(0, Math.abs(t) - E), Math.max(0, Math.abs(o) - E))
  );
}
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
function ringDist(t, o) {
  const e = t + 360,
    n = o + 360;
  if (e < 0 || n < 0 || e >= 720 || n >= 720) return 40;
  const a = 0 | e,
    s = 0 | n,
    r = e - a,
    i = n - s,
    c = 721 * s + a;
  return (
    (RF[c] * (1 - r) + RF[c + 1] * r) * (1 - i) +
    (RF[c + 721] * (1 - r) + RF[c + 721 + 1] * r) * i
  );
}
const inRing = (t, o) => {
  const e = Math.round(t + 360),
    n = Math.round(o + 360);
  return e >= 0 && n >= 0 && e < 721 && n < 721 && 1 === RIN[721 * n + e];
};
function rbAt(t, o, e = 0) {
  for (const n of RBS)
    if (Math.abs(t - n.x) < 13 + e && Math.hypot(t - n.x, o - n.z) < 13 + e)
      return n;
  return null;
}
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
function roadRaw(t, o) {
  if (zoneN(t, o) || zoneE(t, o) || inProm(t, o)) return !1;
  if (ringDist(t, o) < 8) return !0;
  const e = rbAt(t, o);
  if (e) return Math.hypot(t - e.x, o - e.z) > 4.6;
  if (!inRing(t, o)) return !1;
  for (const e of RL)
    if (
      (Math.abs(t - e) < 8 && !deadGap(e, o)) ||
      (-30 != e && Math.abs(o - e) < 8)
    )
      return !0;
  return !1;
}
function isRoad(t, o) {
  return roadRaw(t, o) && !water(t, o);
}
function onHighway(t, o, e, n, a = 0) {
  const s = e / 2,
    r = n / 2;
  for (let i = 0; i <= 4; i++)
    for (let c = 0; c <= 4; c++)
      if (ringDist(t - s + (e * i) / 4, o - r + (n * c) / 4) < 8 + a) return !0;
  for (const e of RBS) {
    const n = e.x - Math.max(t - s, Math.min(e.x, t + s)),
      i = e.z - Math.max(o - r, Math.min(e.z, o + r));
    if (n * n + i * i < (13 + a) ** 2) return !0;
  }
  return !1;
}
const NODES = [],
  EDGES = [],
  mkNode = (t, o, e) => {
    const n = { x: t, z: o, type: e, out: [], light: !1 };
    return (NODES.push(n), n);
  };
function mkEdge(t, o, e, n) {
  if (t === o) return;
  const a = [0];
  for (let t = 1; t < e.length; t++)
    a.push(a[t - 1] + Math.hypot(e[t][0] - e[t - 1][0], e[t][1] - e[t - 1][1]));
  if (a[a.length - 1] < 2) return;
  const s = { a: t, b: o, pts: e, s: a, len: a[a.length - 1], ring: !!n };
  return (
    EDGES.push(s),
    t.out.push({ e: s, dir: 1 }),
    o.out.push({ e: s, dir: -1 }),
    s
  );
}
function ptOn(t, o, e) {
  let n = 1;
  for (; n < t.length - 1 && o[n] < e;) n++;
  const a = t[n - 1],
    s = t[n],
    r = o[n] - o[n - 1] || 1,
    i = Math.max(0, Math.min(1, (e - o[n - 1]) / r));
  return {
    x: a[0] + (s[0] - a[0]) * i,
    z: a[1] + (s[1] - a[1]) * i,
    tx: (s[0] - a[0]) / r,
    tz: (s[1] - a[1]) / r,
  };
}
const edgeAt = (t, o) => ptOn(t.pts, t.s, o),
  ringPt = (t) =>
    ptOn(
      RING.p.concat([RING.p[0]]),
      RING.s,
      ((t % RING.len) + RING.len) % RING.len,
    );
function ringS(t, o) {
  let e = 1e9,
    n = 0;
  for (let a = 0; a < RING.p.length; a++) {
    const [s, r] = RING.p[a],
      [i, c] = RING.p[(a + 1) % RING.p.length],
      l = i - s,
      f = c - r,
      p = l * l + f * f || 1,
      h = Math.max(0, Math.min(1, ((t - s) * l + (o - r) * f) / p)),
      d = Math.hypot(t - s - l * h, o - r - f * h);
    d < e && ((e = d), (n = RING.s[a] + h * Math.sqrt(p)));
  }
  return { s: n, d: e };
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
function mkTx(t) {
  const o = document.createElement("canvas");
  ((o.width = o.height = 32), t(o.getContext("2d")));
  const e = new THREE.CanvasTexture(o);
  return (
    (e.magFilter = e.minFilter = THREE.NearestFilter),
    (e.generateMipmaps = !1),
    (e.wrapS = e.wrapT = THREE.RepeatWrapping),
    e
  );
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
function litTx(t, o, e, n, a) {
  return mkTx((s) => {
    ((s.fillStyle = "#000"), s.fillRect(0, 0, 32, 32));
    for (const r of t)
      Math.random() < a &&
        ((s.fillStyle = n[Math.floor(Math.random() * n.length)]),
        s.fillRect(r[0], r[1], o, e));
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
  box(16, 0.4, 40, 5592413, t, -0.15, -30);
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
  (e.position.set(t, 0.06, -30), scene.add(e));
  for (const o of [-5, 5])
    for (const e of [-44, -16]) box(1.4, 2.6, 1.4, 8224134, t + o, -1.35, e);
  for (const o of [-8.25, 8.25])
    (box(0.5, 1.2, 38, 10395294, t + o, 0.6, -30),
      boxes.push({
        x0: t + o - 0.25,
        x1: t + o + 0.25,
        z0: -49,
        z1: -11,
        h: 1.2,
      }));
}
const lzM = new THREE.MeshBasicMaterial({ color: 2284885 }),
  lxM = new THREE.MeshBasicMaterial({ color: 16720418 }),
  LC = [2284885, 16761856, 16720418],
  lgm = new THREE.BoxGeometry(1.2, 1.2, 1.2);
function lightOf(t) {
  const o = tm % 16;
  return "z" == t
    ? o < 6.5
      ? 0
      : o < 8
        ? 1
        : 2
    : o < 8
      ? 2
      : o < 14.5
        ? 0
        : 1;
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
const RESV = [];
function addWall(t, o, e, n, a, s, r, i, c) {
  const l = box(e - o, r - s, a - n, i, (o + e) / 2, (s + r) / 2, (n + a) / 2);
  if (
    (t.walls.push({ m: l, x0: o, x1: e, z0: n, z1: a, y0: s, y1: r, k: 1 }), c)
  ) {
    const t = { x0: o, x1: e, z0: n, z1: a, h: r, nograb: !0 };
    boxes.push(t);
  }
  return l;
}
function addDoor(t, o, e, n, a) {
  const s = t.x + o * t.hw + (e ? n : 0),
    r = t.z + e * t.hw + (o ? n : 0);
  t.doors.push({
    x: s,
    z: r,
    nx: o,
    nz: e,
    w: a,
    ix: s - 2.6 * o,
    iz: r - 2.6 * e,
    ox: s + 2.6 * o,
    oz: r + 2.6 * e,
  });
  const i = a / 2 + 0.4;
  RESV.push(
    o
      ? {
          x0: Math.min(s, s + 4.5 * o),
          x1: Math.max(s, s + 4.5 * o),
          z0: r - i,
          z1: r + i,
        }
      : {
          x0: s - i,
          x1: s + i,
          z0: Math.min(r, r + 4.5 * e),
          z1: Math.max(r, r + 4.5 * e),
        },
  );
}
function newInt(t, o, e, n, a) {
  const s = {
    x: t,
    z: o,
    hw: 9.5,
    H: a,
    type: e,
    name: n,
    walls: [],
    roof: [],
    doors: [],
  };
  return (WH.push(s), s);
}
function mkWH(t, o, e) {
  const n = e < 0 ? -1 : 1,
    a = 9.5,
    s = newInt(t, o, "almacen", "Almacén", 7),
    r = (t, o, e, n) => addWall(s, t, o, e, n, 0, 7, 9268835, !0);
  (r(t - a, t + a, o - a, o - a + 1), r(t - a, t + a, o + a - 1, o + a));
  const i = n < 0 ? t - a : t + a - 1,
    c = n < 0 ? t + a - 1 : t - a;
  (r(c, c + 1, o - a, o + a),
    r(i, i + 1, o - a, o - 2.5),
    r(i, i + 1, o + 2.5, o + a),
    addWall(s, i, i + 1, o - 2.5, o + 2.5, 4.6, 7, 7162945, !1),
    addDoor(s, n, 0, 0, 5),
    box(18, 0.1, 18, 6710886, t, 0.05, o),
    box(0.3, 0.02, 5, 16765757, i + 0.5, 0.1, o));
  const l = box(19.4, 0.6, 19.4, 7162945, t, 7.3, o);
  s.roof.push(l);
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
function floorTx(t) {
  const o = mkTx((o) => {
    const e = {
      tienda: ["#9c998c", "#858274"],
      arcade: ["#241a3e", "#332255"],
      taller: ["#6f7276", "#66696d"],
      hotel: ["#a3957a", "#8a7c63"],
    }[t];
    if (
      ((o.fillStyle = e[0]),
      o.fillRect(0, 0, 32, 32),
      (o.fillStyle = e[1]),
      o.fillRect(0, 0, 16, 16),
      o.fillRect(16, 16, 16, 16),
      "arcade" == t &&
        ((o.fillStyle = "#45fff0"),
        o.fillRect(0, 0, 32, 1),
        (o.fillStyle = "#ff4fd8"),
        o.fillRect(0, 0, 1, 32)),
      "taller" == t)
    ) {
      o.fillStyle = "#54565a";
      for (let t = 0; t < 20; t++)
        o.fillRect((13 * t) % 31, (7 * t) % 31, 2, 1);
    }
    "hotel" == t && ((o.fillStyle = "#a8946a"), o.fillRect(15, 15, 2, 2));
  });
  return (o.repeat.set(5, 5), o);
}
function mkInterior(t, o, e, n, a) {
  const s = ITY[a],
    r = e < 0 ? -1 : 1,
    i = n < 0 ? -1 : 1,
    c = 9.5,
    l = s.H,
    f = newInt(t, o, a, s.name, l),
    p = (o) => t + r * o,
    h = (t) => o + i * t,
    d = (t, o, e, n, a, s, r, i) =>
      addWall(
        f,
        Math.min(p(t), p(o)),
        Math.max(p(t), p(o)),
        Math.min(h(e), h(n)),
        Math.max(h(e), h(n)),
        a,
        s,
        r,
        a < 1 && !1 !== i,
      ),
    u = "taller" == a ? 9.4 : 4.8,
    m = -3.2;
  (d(8.7, c, -c, -u / 2, 0, l, s.wall),
    d(8.7, c, u / 2, c, 0, l, s.wall),
    d(8.7, c, -u / 2, u / 2, 4.2, l, s.trim),
    d(-c, -5.5, 8.7, c, 0, l, s.wall),
    d(m + 2.3, 8.7, 8.7, c, 0, l, s.wall),
    d(-5.5, m + 2.3, 8.7, c, 4.2, l, s.trim),
    d(-c, -8.7, -c, 8.7, 0, l, s.wall),
    d(-8.7, 8.7, -c, -8.7, 0, l, s.wall),
    addDoor(f, r, 0, 0, u),
    addDoor(f, 0, i, r * m, 4.6));
  const x = glow(12578815, 10483455);
  for (const t of [-u / 2 - 0.12, u / 2 + 0.12])
    sbox(0.18, 4.2, 0.18, x, p(9.54), 2.1, h(t));
  sbox(0.18, 0.18, u + 0.4, x, p(9.54), 4.22, h(0));
  for (const t of [-5.62, m + 2.3 + 0.12])
    sbox(0.18, 4.2, 0.18, x, p(t), 2.1, h(9.54));
  (sbox(5, 0.18, 0.18, x, p(m), 4.22, h(9.54)),
    sbox(1.8, 0.05, u - 0.6, SM0(3817290), p(10.4), 0.07, h(0)),
    sbox(4.6 - 0.6, 0.05, 1.8, SM0(3817290), p(m), 0.07, h(10.4)));
  const M = new THREE.Mesh(
    new THREE.PlaneGeometry(18.9, 18.9).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({
      map: floorTx(a),
      emissive: 1710618,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  );
  (M.position.set(t, 0.05, o), scene.add(M));
  const y = new THREE.MeshBasicMaterial({
    color:
      "arcade" == a
        ? 4587504
        : "taller" == a
          ? 16773296
          : "hotel" == a
            ? 16767392
            : 15925247,
  });
  (sbox(0.14, 0.14, 12, y, p(-8.6), 3.5, h(-1)),
    sbox(12, 0.14, 0.14, y, p(-1), 3.5, h(-8.6)));
  const g = new THREE.Mesh(sgG, mkSign(s.sign[0], s.sign[1]));
  (g.position.set(p(9.7), Math.min(l - 0.75, 4.95), h(0)),
    (window.NEONI || (window.NEONI = [])).push([
      g.position.x + 1.4 * Math.sign(p(9.7) - p(0)),
      g.position.z,
      s.sign[1],
    ]),
    (g.rotation.y = (r * Math.PI) / 2),
    g.scale.set(0.9, 0.8, 1),
    scene.add(g));
  const b = box(19.4, 0.5, 19.4, s.trim, t, l + 0.25, o);
  (f.roof.push(b),
    f.roof.push(
      box(5, 0.9, 4, 7304573, p(-3), l + 0.9, h(-2)),
      box(2.2, 0.6, 2.2, 10133672, p(4), l + 0.75, h(3)),
    ));
  const T = (t, o, e, n, a, s, r) => {
      const i = p(t),
        c = h(o);
      (sbox(e, a, n, SM0(s), i, a / 2, c),
        void 0 !== r && sbox(e + 0.06, 0.12, n + 0.06, SM0(r), i, a + 0.02, c));
      const l = {
        x0: i - e / 2,
        x1: i + e / 2,
        z0: c - n / 2,
        z1: c + n / 2,
        h: a,
        nograb: a < 2.2,
      };
      boxes.push(l);
    },
    S = (t, o, e, n) => {
      for (let a = 0; a < 2 * e; a++)
        sbox(
          0.34,
          0.34,
          0.9,
          SM0(
            [16734810, 16765757, 4573439, 8257418, 16748504][
              (3 * a + (0 | t) + 9) % 5
            ],
          ),
          p(t - e / 2 + 0.25 + 0.5 * a),
          n + 0.2,
          h(o),
        );
    },
    z = (t, o, e, n) =>
      INTLOOT.push({ x: p(t), z: h(o), y: 0, t: e, v: n || 0 });
  if ("tienda" == a) {
    for (const [t, o, e] of [
      [-2, -5, 6],
      [-2, -1.9, 6],
      [2, 3.4, 3],
    ])
      (T(t, o, e, 0.8, 1.35, 13225688, 3046747), S(t, o, e, 1.38));
    (T(5, 5.7, 1.1, 3.4, 1.3, 9263659, 16119285),
      T(-7.9, -4.5, 0.9, 4.6, 2.9, 12577023, 16777215),
      T(-7.9, 3.5, 0.9, 3.4, 2.9, 16738922, 16777215),
      z(6.8, 5.7, "cash", 10 * rnd(9, 20)),
      z(-6.4, -6.8, "med"),
      z(-2, -3.5, "cash", 10 * rnd(4, 10)),
      z(6.5, -6.8, "ammo"));
  } else if ("arcade" == a) {
    for (const [t, o] of [
      [-5.5, -5.2],
      [-2.4, -5.2],
      [0.7, -5.2],
      [3.8, -5.2],
      [-5.5, -1.6],
    ])
      (T(t, o, 1.3, 1.2, 2.5, 1840694, 16732120),
        sbox(1, 0.7, 0.08, glow(2795680, 6750192), p(t), 1.75, h(o + 0.65)),
        sbox(
          1.1,
          0.22,
          0.12,
          glow(11553430, 16743136),
          p(t),
          2.32,
          h(o + 0.66),
        ));
    (T(4.6, 3.1, 6.6, 0.5, 3, 5390458, 4587504),
      T(-7.8, 1.6, 1, 5, 1.35, 8006236, 16765757),
      T(2.5, 0, 1.6, 1.6, 0.9, 3127466, 16777215),
      z(6.8, 6.2, "chest", 10 * rnd(20, 36)),
      z(6.8, -6.8, "adr"),
      z(-6.4, 5.6, "cash", 10 * rnd(6, 14)),
      z(0.5, -3.2, "cash", 10 * rnd(4, 9)));
  } else if ("taller" == a) {
    for (const t of [-3.5, 3.5]) T(-2.6, t, 0.5, 0.5, 3.2, 16757504);
    T(-1, -7.9, 8, 1, 1.3, 5923952, 13840175);
    for (let t = 0; t < 5; t++)
      sbox(
        0.8,
        1,
        0.12,
        SM0([13840175, 1668818, 16498733][t % 3]),
        p(1.7 * t - 4),
        2.6,
        h(-8.62),
      );
    for (const [t, o] of [
      [6.4, 6.6],
      [-7.2, 2.2],
    ]) {
      for (let e = 0; e < 3; e++)
        sgeo(
          new THREE.CylinderGeometry(0.75, 0.75, 0.4, 10),
          SM0(1513244),
          p(t),
          0.2 + 0.42 * e,
          h(o),
        );
      boxes.push({
        x0: p(t) - 0.75,
        x1: p(t) + 0.75,
        z0: h(o) - 0.75,
        z1: h(o) + 0.75,
        h: 1.26,
        nograb: !0,
      });
    }
    (sbox(7, 0.04, 0.3, SM0(16765757), p(2), 0.1, h(-3.9)),
      sbox(7, 0.04, 0.3, SM0(16765757), p(2), 0.1, h(3.9)),
      INTCARS.push({
        x: p(-3.2),
        z: h(0),
        h: r > 0 ? Math.PI / 2 : -Math.PI / 2,
      }),
      z(-7.2, -6, "fix"),
      z(6.6, -6.8, "ammo"),
      z(-7.2, 5.8, "cash", 10 * rnd(8, 18)));
  } else {
    for (const t of [-2.8, 3.2])
      for (const o of [-3, 3.4])
        d(t - 0.55, t + 0.55, o - 0.55, o + 0.55, 0, l, s.trim);
    (T(-6.4, 0.2, 1.1, 4.6, 1.45, 7031339, 15786688),
      d(-8.7, 2.4, -6.1, -5.6, 0, 3, 12036492),
      T(5.6, 6.6, 3.6, 1.2, 0.9, 8010570, 12081774),
      T(0.2, 6.9, 3, 1, 0.9, 8010570, 12081774));
    for (const [t, o] of [
      [7.4, -4],
      [7.4, 3.6],
      [-7.6, -3.8],
    ])
      (T(t, o, 0.8, 0.8, 0.8, 9067066),
        sgeo(
          new THREE.SphereGeometry(0.7, 6, 5),
          SM0(3054154),
          p(t),
          1.35,
          h(o),
        ));
    (sbox(11, 0.03, 2.6, SM0(9054778), p(2.8), 0.09, h(0)),
      z(-6.6, -7.4, "chest", 10 * rnd(22, 40)),
      z(-7.7, 2, "cash", 10 * rnd(8, 16)),
      z(6.8, -7.4, "med"),
      z(0, 0, "cash", 10 * rnd(3, 8)));
  }
  return f;
}
const SM0 = (t) => mat(t),
  inInt = (t, o, e = 0) => {
    for (const n of WH)
      if (Math.abs(t - n.x) < n.hw - e && Math.abs(o - n.z) < n.hw - e)
        return n;
    return null;
  },
  NG = 29,
  NGH = 14;
function navGrid(t) {
  if (t.grid) return t.grid;
  const o = (t.grid = new Uint8Array(841));
  for (let e = 0; e < 29; e++)
    for (let n = 0; n < 29; n++) {
      const a = t.x + n - 14,
        s = t.z + e - 14;
      o[29 * e + n] = water(a, s) || overlaps(a, s, 0.58, 0) ? 1 : 0;
    }
  return o;
}
const NQ = new Int16Array(841),
  NP = new Int16Array(841);
function navStep(t, o, e, n) {
  const a = navGrid(t),
    s = (o, e) =>
      29 * clamp(Math.round(e - t.z) + 14, 0, 28) +
      clamp(Math.round(o - t.x) + 14, 0, 28),
    r = (t) => {
      if (!a[t]) return t;
      for (let o = 1; o < 4; o++)
        for (let e = -o; e <= o; e++)
          for (let n = -o; n <= o; n++) {
            const o = (t % 29) + n,
              s = ((t / 29) | 0) + e;
            if (o >= 0 && s >= 0 && o < 29 && s < 29 && !a[29 * s + o])
              return 29 * s + o;
          }
      return t;
    },
    i = r(s(o.x, o.z)),
    c = r(s(e, n));
  if (i === c) return null;
  NP.fill(-1);
  let l = 0,
    f = 0;
  for (NQ[f++] = c, NP[c] = c; l < f;) {
    const t = NQ[l++];
    if (t === i) break;
    const o = t % 29,
      e = (t / 29) | 0;
    for (const [n, s] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const r = o + n,
        i = e + s;
      if (r < 0 || i < 0 || r >= 29 || i >= 29) continue;
      const c = 29 * i + r;
      NP[c] >= 0 ||
        a[c] ||
        (n && s && (a[29 * e + r] || a[29 * i + o])) ||
        ((NP[c] = t), (NQ[f++] = c));
    }
  }
  if (NP[i] < 0) return null;
  let p = NP[i];
  for (let e = 0; e < 2 && p !== c; e++) {
    const e = NP[p],
      n = t.x + (e % 29) - 14,
      a = t.z + ((e / 29) | 0) - 14;
    let s = !0;
    for (let t = 0.2; t <= 1; t += 0.2)
      if (overlaps(o.x + (n - o.x) * t, o.z + (a - o.z) * t, 0.56, 0)) {
        s = !1;
        break;
      }
    if (!s) break;
    p = e;
  }
  return { x: t.x + (p % 29) - 14, z: t.z + ((p / 29) | 0) - 14 };
}
function doorRoute(t, o, e) {
  const n = inInt(t.x, t.z, -4),
    a = inInt(o, e, 0.3);
  if (!n && !a) return null;
  const s = n || a,
    r = () => {
      let n = null,
        a = 1e9;
      for (const r of s.doors) {
        const s =
          Math.hypot(r.x - t.x, r.z - t.z) + Math.hypot(r.x - o, r.z - e);
        s < a && ((a = s), (n = r));
      }
      return n;
    };
  if (!n) {
    const t = r();
    return { x: t.ox, z: t.oz, grid: !1 };
  }
  if (a !== n) {
    if (!inInt(t.x, t.z, 0.3) && !inInt(o, e, -4) && !inInt(t.x, t.z, -0.9))
      return null;
    if (Math.abs(o - s.x) > 14 || Math.abs(e - s.z) > 14) {
      const t = r();
      ((o = t.ox + 1.5 * t.nx), (e = t.oz + 1.5 * t.nz));
    }
  }
  const i = navStep(s, t, o, e);
  return i ? { x: i.x, z: i.z, grid: !0 } : null;
}
let curInt = null;
function segRect(t, o, e, n, a, s, r, i) {
  let c = 0,
    l = 1;
  const f = e - t,
    p = n - o;
  for (const [e, n] of [
    [-f, t - a],
    [f, s - t],
    [-p, o - r],
    [p, i - o],
  ])
    if (Math.abs(e) < 1e-9) {
      if (n < 0) return !1;
    } else {
      const t = n / e;
      if (e < 0) {
        if (t > l) return !1;
        t > c && (c = t);
      } else {
        if (t < c) return !1;
        t < l && (l = t);
      }
    }
  return !0;
}
function cutaway(t, o) {
  for (const e of WH) {
    const n = e === curInt;
    if (!n && !e.cut) continue;
    for (const t of e.roof) t.visible = !n;
    let a = !1;
    for (const s of e.walls) {
      let e = !1;
      if (n) {
        const o = t.x - cam.position.x,
          n = t.z - cam.position.z,
          a = Math.hypot(o, n) || 1,
          r = (-n / a) * 1.5,
          i = (o / a) * 1.5;
        for (const c of [0, 1, -1])
          if (
            segRect(
              cam.position.x + r * c,
              cam.position.z + i * c,
              t.x + r * c * 0.6 - (o / a) * 0.4,
              t.z + i * c * 0.6 - (n / a) * 0.4,
              s.x0 - 0.15,
              s.x1 + 0.15,
              s.z0 - 0.15,
              s.z1 + 0.15,
            )
          ) {
            e = !0;
            break;
          }
      }
      const r = e ? (s.y0 > 1 ? 0 : 0.2) : 1;
      ((s.k += (r - s.k) * Math.min(1, 14 * o)),
        Math.abs(s.k - r) < 0.01 && (s.k = r),
        s.k < 1 && (a = !0));
      const i = (s.y1 - s.y0) * Math.max(0.001, s.k);
      ((s.m.scale.y = Math.max(0.001, s.k)),
        (s.m.position.y = s.y0 + i / 2),
        (s.m.visible = s.k > 0.02));
    }
    e.cut = n || a;
  }
}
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
function mkSign(t, o) {
  const e = t + o;
  if (!SIGNC[e]) {
    const n = document.createElement("canvas");
    ((n.width = 64), (n.height = 16));
    const a = n.getContext("2d");
    ((a.fillStyle = "#160c26"),
      a.fillRect(0, 0, 64, 16),
      (a.strokeStyle = o),
      a.strokeRect(0.5, 0.5, 63, 15),
      (a.fillStyle = o),
      (a.font = 'bold 10px "Courier New",monospace'),
      (a.textAlign = "center"),
      (a.textBaseline = "middle"),
      a.fillText(t, 32, 9, 60));
    const s = new THREE.CanvasTexture(n);
    ((s.magFilter = s.minFilter = THREE.NearestFilter),
      (s.generateMipmaps = !1),
      (SIGNC[e] = glow(9079434, 16777215, { map: s })));
  }
  return SIGNC[e];
}
const NEONP = [];
function neonSign(t, o, e, n, a) {
  const s = a < 0 ? -1 : 1,
    r = rnd(0, SIGNS.length),
    i = new THREE.Mesh(sgG, SIGNS[r]);
  (NEONP.push([
    t + s * (e / 2 + 1.6),
    o,
    ["#ff4fd8", "#45fff0", "#ffd33d", "#9f8cff", "#7dff8a", "#ff6a4a"][r],
  ]),
    i.position.set(t + s * (e / 2 + 0.2), Math.min(4.2, n - 1.1), o),
    (i.rotation.y = (s * Math.PI) / 2),
    scene.add(i));
}
const RIM = [
    glow(7173256, 4587504),
    glow(7628922, 16732120),
    glow(8025439, 16765757),
  ],
  BATCH = new Map();
function sgeo(t, o, e, n, a) {
  let s = BATCH.get(o);
  s || BATCH.set(o, (s = { p: [], n: [] }));
  const r = t.index ? t.toNonIndexed() : t;
  (r.translate(e, n, a),
    s.p.push(...r.attributes.position.array),
    s.n.push(...r.attributes.normal.array),
    r.dispose());
}
function sbox(t, o, e, n, a, s, r) {
  sgeo(new THREE.BoxGeometry(t, o, e), n, a, s, r);
}
function flushBatch() {
  for (const [t, o] of BATCH) {
    const e = new THREE.BufferGeometry();
    (e.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3)),
      e.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3)));
    const n = new THREE.Mesh(e, t);
    ((n.matrixAutoUpdate = !1), scene.add(n));
  }
  BATCH.clear();
}
function band(t, o, e, n, a, s) {
  sbox(e + 0.12, 0.16, n + 0.12, s, t, a, o);
}
const pal = [
    14730144, 13220006, 14074819, 11913648, 14735272, 13609342, 14262432,
  ],
  CC = [13840175, 1668818, 16361509, 3046706, 7162945, 9315498];
function bld(t, o, e, n, a, s, r) {
  const i = TXS[s].clone();
  ((i.needsUpdate = !0), i.repeat.set(e / 4, n / 4));
  const c = new THREE.Mesh(
    new THREE.BoxGeometry(e, n, e),
    new THREE.MeshLambertMaterial({
      color: a,
      map: i,
      emissive: 16777215,
      emissiveMap: EMS[s][rnd(0, 3)],
      emissiveIntensity: 0,
    }),
  );
  return (
    NB.push(c.material),
    c.position.set(t, (r || 0) + n / 2, o),
    c.updateMatrix(),
    (c.matrixAutoUpdate = !1),
    scene.add(c),
    void 0 === r &&
      boxes.push({
        x0: t - e / 2,
        x1: t + e / 2,
        z0: o - e / 2,
        z1: o + e / 2,
        h: n,
      }),
    BLDL.push({
      m: c,
      x: t,
      z: o,
      w: e,
      h: n,
      tex: s,
      col: a,
      ground: void 0 === r,
      vi: Math.max(0, EMS[s].indexOf(c.material.emissiveMap)),
    }),
    c
  );
}
function yard(t, o) {
  for (let e = 0; e < 4; e++)
    for (let n = 0; n < 2; n++) {
      const a = t - 6 + 4 * e,
        s = o - 4.5 + 9 * n,
        r = rnd(1, 4);
      (box(2.6, 2.6 * r, 6, CC[rnd(0, 6)], a, 1.3 * r, s),
        boxes.push({
          x0: a - 1.3,
          x1: a + 1.3,
          z0: s - 3,
          z1: s + 3,
          h: 2.6 * r,
        }),
        r > 1 && YT.push({ x: a, z: s, y: 2.6 * r }));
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
const BG = new Map(),
  BC = 24;
let bgOn = !1;
const NONE = [];
function buildBG() {
  BG.clear();
  for (const t of boxes)
    for (
      let o = Math.floor((t.x0 - 3) / 24);
      o <= Math.floor((t.x1 + 3) / 24);
      o++
    )
      for (
        let e = Math.floor((t.z0 - 3) / 24);
        e <= Math.floor((t.z1 + 3) / 24);
        e++
      ) {
        const n = 1e3 * o + e;
        let a = BG.get(n);
        (a || BG.set(n, (a = [])), a.push(t));
      }
  bgOn = !0;
}
const bxs = (t, o) =>
  bgOn ? BG.get(1e3 * Math.floor(t / 24) + Math.floor(o / 24)) || NONE : boxes;
function pushN(t, o, e = 0, n = !1) {
  let a = 0,
    s = 0;
  const r = n ? 440 : 356;
  for (const r of bxs(t.x, t.z)) {
    if (
      r.h <= e + 0.35 ||
      (n && !r.wet) ||
      (void 0 !== r.y0 && e + 3.2 <= r.y0)
    )
      continue;
    const i = clamp(t.x, r.x0, r.x1),
      c = clamp(t.z, r.z0, r.z1),
      l = t.x - i,
      f = t.z - c,
      p = l * l + f * f;
    if (p < o * o)
      if (p > 1e-6) {
        const e = Math.sqrt(p);
        ((t.x = i + (l / e) * o),
          (t.z = c + (f / e) * o),
          (a += l / e),
          (s += f / e));
      } else if (void 0 === r.y0 || e > r.h - 1) {
        const e = t.x - r.x0,
          n = r.x1 - t.x,
          i = t.z - r.z0,
          c = r.z1 - t.z,
          l = Math.min(e, n, i, c);
        l === e
          ? ((t.x = r.x0 - o), (a -= 1))
          : l === n
            ? ((t.x = r.x1 + o), (a += 1))
            : l === i
              ? ((t.z = r.z0 - o), (s -= 1))
              : ((t.z = r.z1 + o), (s += 1));
      }
  }
  t.x < 600 &&
    (t.x > r && ((t.x = r), (a -= 1)),
    t.x < -r && ((t.x = -r), (a += 1)),
    t.z > r && ((t.z = r), (s -= 1)),
    t.z < -r && ((t.z = -r), (s += 1)));
  const i = Math.hypot(a, s);
  return i > 0 ? { x: a / i, z: s / i } : null;
}
buildBG();
const pushOut = (t, o, e) => !!pushN(t, o, e),
  overlaps = (t, o, e, n) =>
    (t < 600 && (Math.abs(t) > 356 || Math.abs(o) > 356)) ||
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
function floorAt(t, o, e) {
  const n = groundAt(t, o, e);
  if (n > 0 || !water(t, o)) return n;
  const a = slopeAt(t, o);
  return null !== a && a > -0.95 ? a : WY;
}
function groundAt(t, o, e) {
  let n = 0;
  for (const a of bxs(t, o))
    if (a.h > n && a.h <= e + 0.35) {
      const e = t - clamp(t, a.x0, a.x1),
        s = o - clamp(o, a.z0, a.z1);
      e * e + s * s < 0.2 && (n = a.h);
    }
  return n;
}
function rayWall(t, o, e, n, a, s = 2.2, r = s) {
  for (let i = 1; i < a; i += 1) {
    const c = t + e * i,
      l = o + n * i,
      f = s + ((r - s) * i) / a;
    for (const t of bxs(c, l))
      if (
        t.h > f &&
        (void 0 === t.y0 || f > t.y0) &&
        c > t.x0 &&
        c < t.x1 &&
        l > t.z0 &&
        l < t.z1
      )
        return i;
  }
  return a;
}
function blocked(t, o) {
  if (Math.abs(t) > 356 || Math.abs(o) > 356 || water(t, o)) return !0;
  for (const e of bxs(t, o))
    if (
      e.h > 0.35 &&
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
  const t = ROADP[rnd(0, ROADP.length)];
  return { x: t.x, z: t.z, h: t.h };
}
function addBox(t, o, e, n, a) {
  const s = { x0: t, x1: o, z0: e, z1: n, h: a };
  if ((boxes.push(s), bgOn))
    for (let a = Math.floor((t - 3) / 24); a <= Math.floor((o + 3) / 24); a++)
      for (
        let t = Math.floor((e - 3) / 24);
        t <= Math.floor((n + 3) / 24);
        t++
      ) {
        const o = 1e3 * a + t;
        let e = BG.get(o);
        (e || BG.set(o, (e = [])), e.push(s));
      }
  return s;
}
const TRIM = [
    glow(15251502, 16770906),
    glow(3127466, 4587504),
    glow(14246559, 16732120),
  ],
  LOOT = [];
function freeArea(t, o, e, n, a) {
  const s = t - e / 2 - a,
    r = t + e / 2 + a,
    i = o - n / 2 - a,
    c = o + n / 2 + a;
  if (onHighway(t, o, e + 2 * a, n + 2 * a, 0.4)) return !1;
  for (const e of [s, t, r])
    for (const t of [i, o, c]) if (water(e, t)) return !1;
  return (
    boxes.every((t) => r <= t.x0 || s >= t.x1 || c <= t.z0 || i >= t.z1) &&
    RESV.every((t) => r <= t.x0 || s >= t.x1 || c <= t.z0 || i >= t.z1)
  );
}
function plat(t, o, e, n, a, s, r) {
  return (
    sbox(e, a, n, mat(s), t, a / 2, o),
    band(t, o, e, n, a - 0.13, TRIM[r || 0]),
    addBox(t - e / 2, t + e / 2, o - n / 2, o + n / 2, a)
  );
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
      addBox(t + o - 0.7, t + o + 0.7, e - 0.7, e + 0.7, -0.05).wet = !0;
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
function sandOK(t, o, e, n, a) {
  return (
    beachZone(t, o) &&
    KEEP.every(
      (a) => Math.hypot(t - a[0], o - a[1]) > a[2] + Math.max(e, n) / 2,
    ) &&
    !(Math.abs(t - PX) < 5 + e / 2 && o > PZ0 - 3) &&
    freeArea(t, o, e, n, a)
  );
}
const SM = (t) => mat(t);
function palm(t, o) {
  if (!sandOK(t, o, 0.7, 0.7, 1)) return;
  const e = 6.28 * Math.random(),
    n = 0.5 + Math.random();
  let a = t,
    s = o;
  for (let r = 0; r < 5; r++) {
    const i = r / 4;
    ((a = t + Math.cos(e) * n * i * i),
      (s = o + Math.sin(e) * n * i * i),
      sbox(
        0.6 - 0.06 * r,
        1.45,
        0.6 - 0.06 * r,
        SM(r % 2 ? 9069108 : 8017200),
        a,
        0.7 + 1.34 * r,
        s,
      ));
  }
  for (let t = 0; t < 7; t++) {
    const o = new THREE.BoxGeometry(3.3, 0.14, 0.85);
    (o.translate(1.6, 0, 0),
      o.rotateZ(t % 2 ? -0.42 : -0.2),
      o.rotateY((t / 7) * 6.283),
      sgeo(o, SM(t % 2 ? 2923074 : 4045655), a, 6.85, s));
  }
  for (let t = 0; t < 3; t++)
    sbox(
      0.36,
      0.36,
      0.36,
      SM(7031330),
      a + 0.35 * Math.cos(2.1 * t),
      6.5,
      s + 0.35 * Math.sin(2.1 * t),
    );
  addBox(t - 0.35, t + 0.35, o - 0.35, o + 0.35, 6).nograb = !0;
}
function umbrella(t, o, e) {
  sandOK(t, o, 1, 1, 0.3) &&
    (sbox(0.16, 2.9, 0.16, SM(15658734), t, 1.45, o),
    sgeo(new THREE.ConeGeometry(2.1, 0.85, 8), SM(e), t, 3.05, o),
    sbox(0.3, 0.3, 0.3, SM(16777215), t, 3.55, o));
}
function lounger(t, o, e) {
  if (!sandOK(t, o, 1.1, 2.4, 0.2)) return;
  (sbox(1.1, 0.22, 2.4, SM(e), t, 0.42, o),
    sbox(1.14, 0.28, 0.2, SM(16119285), t, 0.16, o - 0.9),
    sbox(1.14, 0.28, 0.2, SM(16119285), t, 0.16, o + 0.9));
  const n = new THREE.BoxGeometry(1.1, 0.18, 0.95);
  (n.rotateX(0.65),
    sgeo(n, SM(e), t, 0.78, o - 1.15),
    addBox(t - 0.55, t + 0.55, o - 1.2, o + 1.2, 0.55));
}
const STRAW = SM(14264668);
function hut(t, o, e, n) {
  const a = n || 0,
    s = 3.2;
  sbox(5, s, 4, SM(e), t, a + 1.6, o);
  for (const e of [-1.7, 0, 1.7])
    sbox(0.35, s - 0.3, 4.06, SM(16774102), t + e, a + 1.6 - 0.1, o);
  (sbox(1.2, 2, 0.12, SM(4861725), t, a + 1, o - 2.05),
    band(t, o, 5.35, 4.35, a + s - 0.14, STRAW),
    addBox(t - 2.5, t + 2.5, o - 2, o + 2, a + s),
    LOOT.push({ x: t, z: o, y: a + s, t: "chest", v: 10 * rnd(18, 32) }));
}
function beachHut(t, o, e) {
  sandOK(t + 1.2, o, 7.6, 4, 0.4) &&
    (hut(t, o, e), plat(t + 3.8, o, 1.8, 1.8, 1.6, 12159566, 0));
}
function tower(t, o) {
  if (sandOK(t + 1.3, o, 5.6, 3, 0.3)) {
    for (const e of [-1.2, 1.2])
      for (const n of [-1.2, 1.2])
        sbox(0.3, 2.95, 0.3, SM(15921906), t + e, 1.47, o + n);
    (sbox(3, 0.35, 3, SM(15022389), t, 3.02, o),
      band(t, o, 3, 3, 3.06, TRIM[0]),
      sbox(0.14, 2.4, 0.14, SM(15658734), t - 1.35, 4.4, o - 1.35),
      sbox(1.1, 0.65, 0.08, SM(16726832), t - 0.8, 5.25, o - 1.35),
      addBox(t - 1.5, t + 1.5, o - 1.5, o + 1.5, 3.2),
      plat(t + 2.9, o, 1.8, 1.8, 1.6, 14729850, 1),
      LOOT.push({ x: t, z: o, y: 3.2, t: "chest", v: 260 }));
  }
}
function surfboard(t, o, e) {
  if (!sandOK(t, o, 0.8, 0.8, 0.2)) return;
  const n = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 8);
  (n.rotateX(Math.PI / 2),
    n.scale(1, 3, 1),
    n.rotateZ(0.3 * R()),
    sgeo(n, SM(e), t, 1.15, o),
    sbox(0.1, 2.3, 0.16, SM(16777215), t, 1.15, o));
}
const FLAME = glow(9062938, 16756789);
function torch(t, o) {
  sandOK(t, o, 0.4, 0.4, 0.3) &&
    (sbox(0.18, 2, 0.18, SM(7031339), t, 1, o),
    sbox(0.34, 0.4, 0.34, FLAME, t, 2.2, o));
}
const UC = [16732013, 16765757, 3590616, 16732120, 8119147, 16748288];
for (let t = -140; t <= 106; t += 10)
  Math.abs(t - PX) > 8 && tryPlat(t, 225.7, 6.4, 0.6, 1.05, 14998731, 1, 0.15);
for (let t = -6; t <= 142; t += 10)
  tryPlat(285.8, t, 0.6, 6.4, 1.05, 14998731, 2, 0.15);
for (let t = -125; t <= 100; t += 25)
  Math.abs(t - PX) > 8 &&
    freeArea(t, 222.3, 3, 0.9, 0.3) &&
    (sbox(3, 0.2, 0.9, SM(9263659), t, 0.5, 222.3),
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
const LAMPG = glow(10133672, 16770720);
function deck(t, o, e, n) {
  for (let a = e, s = 0; a < n - 0.01; a += 1.5, s++) {
    const e = Math.min(1.5, n - a);
    sbox(
      o - t,
      0.35,
      e,
      SM(s % 2 ? 10121800 : 8872252),
      (t + o) / 2,
      0.125,
      a + e / 2,
    );
  }
  for (let a = e + 1; a < n; a += 6)
    for (const e of [t + 0.5, o - 0.5])
      waterWV(e, a) && sbox(0.6, 2.7, 0.6, SM(6111792), e, -1.3, a);
  addBox(t, o, e, n, 0.3).wet = !0;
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
        l = addBox(o - 2.5, o + 2.5, i - 2.5, i + 2.5, 1.7);
      ((l.wet = !0), (l.nograb = !0), (l.rock = !0));
      for (let t = 0; t < 2; t++)
        s.push([
          o + 2.6 * R_(),
          i + 2.6 * R_(),
          1.5 + 1.7 * Math.random(),
          WY + 0.7 * Math.random() + (t ? -0.2 : 0.5),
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
const SPIN8 = [];
function sign8(t, o, e, n, a, s) {
  const r = new THREE.Group();
  (r.position.set(o, e, n), (r.rotation.y = a), r.scale.set(s, s, 1));
  const i = t.clone();
  return (
    t.position.set(0, 0, 0.04),
    i.position.set(0, 0, -0.04),
    (i.rotation.y = Math.PI),
    r.add(t, i),
    scene.add(r),
    r
  );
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
function lakeUpdate(t) {
  const o = LAG,
    e = Math.hypot(o.x - cam.position.x, o.z - cam.position.z) < 290;
  ((o.G.visible = e), (o.lant.visible = e));
  for (const t of o.jets) t.visible = e;
  if (e) {
    o.wheel.rotation.z += 0.16 * t;
    for (const t of o.cabs) t.rotation.z = -o.wheel.rotation.z;
    (o.jets.forEach((t, o) =>
      t.scale.set(1, 1.5 + 0.9 * Math.sin(3.1 * tm + 1.05 * o), 1),
    ),
      o.lpos.forEach((t, e) => {
        (lagO.position.set(
          t.x + 0.8 * Math.sin(0.3 * tm + t.p),
          0.12 * Math.sin(1.8 * tm + t.p) - 0.95,
          t.z + 0.8 * Math.cos(0.27 * tm + t.p),
        ),
          (lagO.rotation.y = tm + t.p),
          lagO.updateMatrix(),
          o.lant.setMatrixAt(e, lagO.matrix));
      }),
      (o.lant.instanceMatrix.needsUpdate = !0));
  }
}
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
        ? "☀ Amanece: día"
        : todTo < 0.55
          ? "🌇 Atardecer"
          : todTo < 0.9
            ? "🌙 Noche"
            : "🌅 Madrugada",
      1200,
    ));
}
function dayUpdate(t) {
  if (null !== todTo) {
    const o = 0.14 * t;
    (todTo - tod + 1) % 1 <= o
      ? ((tod = todTo), (todTo = null))
      : (tod = (tod + o) % 1);
  } else tod = (tod + t / 320) % 1;
  let o = 0;
  for (; o < KF.length - 2 && tod >= KF[o + 1][0];) o++;
  const e = KF[o],
    n = KF[o + 1],
    a = (tod - e[0]) / (n[0] - e[0]),
    s = (t) => e[t] + (n[t] - e[t]) * a,
    r = (t, o) => o.setHex(e[t]).lerp(CB.setHex(n[t]), a);
  (r(1, scene.background),
    scene.fog.color.copy(scene.background),
    (scene.fog.near = s(2) * FK[0]),
    (scene.fog.far = s(3) * FK[1]),
    r(4, hemi.color),
    r(5, hemi.groundColor),
    (hemi.intensity = s(6)),
    r(7, sun.color),
    (sun.intensity = s(8)),
    (night = s(9)),
    sun.position.set(60, s(10), 40),
    (hemi.intensity *= FK[2]),
    (sun.intensity *= FK[3]),
    (fillL.intensity = FK[4] * (1 - 0.45 * night)));
  for (const t of NB) t.emissiveIntensity = 0.9 * night;
  for (const t of GLOW) t.m.color.copy(t.d).lerp(t.n, night);
  (seaM.material.color.copy(WHITE).lerp(SEAN, night),
    foamM.material.color.copy(seaM.material.color),
    (poolM.opacity = 0.5 * night),
    (lampPools.visible = night > 0.05),
    (starM.opacity = 1.4 * Math.max(0, night - 0.35)),
    (beamM.opacity = 0.42 * night),
    mat(16777164).emissive.setHex(16777164).multiplyScalar(night),
    mat(16720418)
      .emissive.setHex(16720418)
      .multiplyScalar(0.8 * night),
    (pLight.intensity = 0.85 * night));
  for (const t of cars) t.beam.visible = night > 0.15 && !t.dead;
  for (const t of BOATS) t.beam.visible = night > 0.15 && !t.dead;
  lhM.opacity = 0.17 * night;
  for (let t = 0; t < BEAMS.length; t++)
    ((BEAMS[t].visible = night > 0.05),
      (BEAMS[t].rotation.y = 0.7 * tm + 1.9 * t));
  (wkM.color.copy(WHITE).lerp(SEAN, 0.7 * night),
    "function" == typeof skyApply && ATMOS && skyApply());
}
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
function wake(t, o, e, n, a, s, r) {
  const i = WK[(wki = (wki + 1) % WK.length)];
  (i.m.position.set(
    t,
    (wki % 7) * 0.004 -
      1.27 +
      ("function" == typeof waveH && seaAmp > 0.075 ? waveH(t, o, tm) : 0),
    o,
  ),
    (i.m.rotation.y = e),
    (i.l = i.ml = s),
    (i.w = n),
    (i.d = a),
    (i.gr = r || 1),
    (i.m.visible = !0));
}
function wakeUpdate(t) {
  for (const o of WK) {
    if (o.l <= 0) continue;
    if (((o.l -= t), o.l <= 0)) {
      o.m.visible = !1;
      continue;
    }
    const e = 1 - o.l / o.ml,
      n = e < 0.7 ? 1 : (1 - e) / 0.3;
    o.m.scale.set(o.w * (1 + e * o.gr) * n, 1, o.d * n);
  }
}
function spray(t, o, e, n, a) {
  for (let s = 0; s < e; s++) {
    const e = 6.283 * Math.random(),
      s = Math.random() * n;
    puff(
      t + 0.4 * Math.cos(e),
      -1.15,
      o + 0.4 * Math.sin(e),
      Math.cos(e) * s,
      1.5 + Math.random() * a,
      Math.sin(e) * s,
      0.35 + 0.35 * Math.random(),
      "a",
      0.5 + 0.7 * Math.random(),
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
function puff(t, o, e, n, a, s, r, i, c) {
  const l = PT[(pi = (pi + 1) % PT.length)];
  ((l.m.material = pm[i]),
    l.m.position.set(t, o, e),
    (l.vx = n),
    (l.vy = a),
    (l.vz = s),
    (l.l = l.ml = r),
    (l.g = "s" == i || "n" == i || "w" == i ? 0 : "a" == i ? -15 : -12),
    (l.sc = c || 1),
    (l.k = i),
    (l.m.visible = !0));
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
function skid(t, o, e) {
  const n = SK[(si = (si + 1) % SK.length)];
  (n.position.set(t, 0.1, o), (n.rotation.y = e), (n.visible = !0));
}
function sparks(t, o, e) {
  for (let n = 0; n < e; n++)
    puff(t, 1, o, 9 * R(), 4 * Math.random(), 9 * R(), 0.5, "f", 1);
}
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
  (tone(233, 228, 0.45, "square", 0.035), tone(294, 288, 0.45, "square", 0.03));
}
function audio() {
  if (!gesture) return null;
  try {
    if (!ac) {
      ((ac = new (window.AudioContext || window.webkitAudioContext)()),
        (AG = ac.createGain()),
        (AG.gain.value = muted ? 0 : STY.vol || 1));
      {
        const t = ac.createDynamicsCompressor();
        ((t.threshold.value = -14),
          (t.knee.value = 18),
          (t.ratio.value = 5),
          (t.attack.value = 0.004),
          (t.release.value = 0.2),
          AG.connect(t),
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
      "running" == ac.state ? ac : null
    );
  } catch (t) {
    return null;
  }
}
function tone(t, o, e, n, a, s) {
  if (!audio()) return;
  const r = ac.createOscillator(),
    i = ac.createGain(),
    c = ac.currentTime;
  ((r.type = n || "square"),
    r.frequency.setValueAtTime(t, c),
    r.frequency.exponentialRampToValueAtTime(Math.max(20, o), c + e),
    i.gain.setValueAtTime(a || 0.05, c),
    i.gain.exponentialRampToValueAtTime(0.001, c + e),
    r.connect(i),
    i.connect(panOut(s)),
    r.start(c),
    r.stop(c + e));
}
function panOut(t) {
  if (!t || !ac.createStereoPanner) return AG;
  const o = ac.createStereoPanner();
  return ((o.pan.value = t), o.connect(AG), o);
}
function noise(t, o, e, n, a, s, r) {
  if (!audio()) return;
  const i = ac.createBufferSource(),
    c = ac.createBiquadFilter(),
    l = ac.createGain(),
    f = ac.currentTime;
  ((i.buffer = NZ),
    (i.playbackRate.value = pv(0.09)),
    (c.type = n || "lowpass"),
    (c.frequency.value = o),
    s &&
      (c.frequency.setValueAtTime(o, f),
      c.frequency.exponentialRampToValueAtTime(s, f + t)),
    (c.Q.value = a || 1),
    l.gain.setValueAtTime(Math.max(0.002, e), f),
    l.gain.exponentialRampToValueAtTime(0.001, f + t),
    i.connect(c),
    c.connect(l),
    l.connect(panOut(r)),
    i.start(f, 0.4 * Math.random(), t + 0.02));
}
function snd(t, o, e, n) {
  tone(t * pv(0.08), 40, o, e, n);
}
const later = (t, o) => setTimeout(o, t);
function sfxJump(t) {
  const o = pv(0.07);
  (tone(210 * o, (t ? 660 : 500) * o, 0.14, "square", 0.04),
    noise(0.2, (t ? 1700 : 1100) * pv(0.18), 0.06, "bandpass", 0.8));
}
function sfxLand(t) {
  (tone(150, 42, 0.15, "sine", Math.min(0.24, 0.04 + 0.009 * t)),
    noise(0.13, 520, Math.min(0.2, 0.02 + 0.008 * t), "lowpass"));
}
function sfxSplash(t) {
  if (t > 0.35) {
    const o = pp();
    fxAdd(o.x, WY, o.z, 14677759, 2.5 + 3 * t, 0.8, !1, 2);
  }
  (noise(0.38, 1300, 0.05 + 0.15 * t, "lowpass"),
    noise(0.5, 3400, 0.02 + 0.05 * t, "highpass"),
    tone(240, 70, 0.16, "sine", 0.03 + 0.07 * t));
}
function sfxStroke(t) {
  noise(
    0.2,
    (t ? 1e3 : 720) + 200 * Math.random(),
    t ? 0.085 : 0.05,
    "bandpass",
    0.9,
  );
}
function sfxPant() {
  (noise(0.22, 900, 0.08, "bandpass", 1.4),
    later(300, () => noise(0.26, 750, 0.07, "bandpass", 1.4)));
}
function sfxReload() {
  (noise(0.035, 2600, 0.11, "highpass"),
    later(130, () => noise(0.06, 1500, 0.13, "bandpass", 2)));
}
function sfxCasing(t) {
  (later(t ? 430 : 230, () => {
    (tone(3300, 2500, 0.05, "triangle", 0.022),
      later(90, () => tone(2700, 2200, 0.04, "triangle", 0.012)));
  }),
    t && later(300, sfxReload));
}
function audioUpdate() {
  if (!ac || "running" != ac.state) return;
  const t = ac.currentTime,
    o = inCar,
    e =
      o &&
      hp > 0 &&
      o.y < 0.1 &&
      o.sp > 7 &&
      (o.slip > 2.6 || (k.Space && o.sp > 10));
  (skG.gain.setTargetAtTime(
    e ? Math.min(0.13, 0.035 + 0.007 * o.slip) : 0,
    t,
    0.05,
  ),
    e &&
      skF.frequency.setTargetAtTime(
        900 + 24 * o.sp + 170 * Math.sin(34 * tm),
        t,
        0.03,
      ));
  let n = 1e9;
  if (stars > 0 && hp > 0) {
    const t = pp();
    for (const o of cars)
      o.cop &&
        !o.dead &&
        o !== inCar &&
        (n = Math.min(
          n,
          Math.hypot(o.g.position.x - t.x, o.g.position.z - t.z),
        ));
    for (const o of BOATS)
      o.police &&
        !o.dead &&
        (n = Math.min(
          n,
          Math.hypot(o.g.position.x - t.x, o.g.position.z - t.z),
        ));
  }
  (siG.gain.setTargetAtTime(
    n < 170 ? 0.004 + 0.022 * (1 - n / 170) : 0,
    t,
    0.25,
  ),
    siL.frequency.setTargetAtTime(stars >= 3 ? 2.6 : 0.75, t, 0.2));
  const a = (o, e, n) => {
    const a = e ? e.sp : 0;
    (o.g.gain.setTargetAtTime(n, t, 0.12),
      e &&
        (o.o.frequency.setTargetAtTime(
          ("moto" == e.ty ? 78 : 48) + a * ("moto" == e.ty ? 5 : 3.2),
          t,
          0.08,
        ),
        o.f.frequency.setTargetAtTime(300 + 26 * a, t, 0.1)));
  };
  a(
    moA,
    inBoat,
    inBoat && hp > 0 ? 0.022 + Math.min(0.04, 0.0016 * inBoat.sp) : 0,
  );
  let s = null,
    r = 55;
  const i = pp();
  for (const t of BOATS)
    if (t !== inBoat && !t.dead && t.sp > 2) {
      const o = Math.hypot(t.g.position.x - i.x, t.g.position.z - i.z);
      o < r && ((r = o), (s = t));
    }
  (a(moB, s, s ? 0.034 * (1 - r / 55) : 0),
    (tm - wvN > 0.4 || tm < wvN) &&
      ((wvN = tm), (wvK = PS.swim || inBoat ? 1 : waterNear(i) ? 0.6 : 0)),
    wvG.gain.setTargetAtTime(
      wvK * (0.018 + 0.016 * Math.max(0, Math.sin(0.9 * tm))),
      t,
      0.4,
    ),
    engineAudio(t));
}
const pv = (t) => 1 + (2 * Math.random() - 1) * t;
let ENG = null,
  HEA = null,
  JTA = null,
  MG = null,
  musT = 0;
const MUS = { step: 0, next: 0, i: 0, bpm: 92 };
function noiseLoop() {
  const t = ac.createBufferSource();
  return ((t.buffer = NZ), (t.loop = !0), t.start(0, 0.8 * Math.random()), t);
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
  ((MG = t(0.9, AG)),
    (MUS.next = 0),
    musT || (musT = setInterval(audioTick, 40)));
}
const CHORDS = [
    { r: 45, t: [0, 3, 7] },
    { r: 41, t: [0, 4, 7] },
    { r: 48, t: [0, 4, 7] },
    { r: 43, t: [0, 4, 7] },
  ],
  mhz = (t) => 440 * Math.pow(2, (t - 69) / 12);
function mv(t, o, e, n, a, s, r, i) {
  const c = ac.createOscillator(),
    l = ac.createGain();
  ((c.type = t),
    c.frequency.setValueAtTime(o, e),
    i && c.frequency.exponentialRampToValueAtTime(i, e + n),
    l.gain.setValueAtTime(1e-4, e),
    l.gain.linearRampToValueAtTime(a, e + (s || 0.008)),
    l.gain.exponentialRampToValueAtTime(4e-4, e + n));
  let f = c;
  if (r) {
    const t = ac.createBiquadFilter();
    ((t.type = "lowpass"), (t.frequency.value = r), c.connect(t), (f = t));
  }
  (f.connect(l), l.connect(MG), c.start(e), c.stop(e + n + 0.02));
}
function mn(t, o, e, n, a) {
  const s = ac.createBufferSource(),
    r = ac.createBiquadFilter(),
    i = ac.createGain();
  ((s.buffer = NZ),
    (r.type = n),
    (r.frequency.value = a),
    (r.Q.value = 0.9),
    i.gain.setValueAtTime(e, t),
    i.gain.exponentialRampToValueAtTime(4e-4, t + o),
    s.connect(r),
    r.connect(i),
    i.connect(MG),
    s.start(t, 0.6 * Math.random(), o + 0.02));
}
function musStep(t, o, e) {
  const n = t % 16,
    a = Math.floor(t / 16),
    s = CHORDS[a % 4],
    r = 60 / MUS.bpm / 4,
    i = e > 0.3;
  if (0 == n)
    for (const t of s.t)
      for (const e of [-0.07, 0.07])
        mv(
          "sawtooth",
          mhz(s.r + 12 + t + e),
          o,
          16.5 * r,
          0.0065,
          r * (i ? 1 : 4),
          i ? 1250 : 760,
        );
  if (i) {
    if (
      (n % 4 == 0 && mv("sine", 135, o, 0.16, 0.12 * e + 0.03, 0.002, 0, 42),
      (4 != n && 12 != n) ||
        (mn(o, 0.14, 0.05, "bandpass", 1900),
        mv("triangle", 190, o, 0.09, 0.028, 0.002, 0, 120)),
      mn(o, 0.035, n % 4 == 2 ? 0.022 : 0.009, "highpass", 7200),
      n % 2 == 0 &&
        mv(
          "sawtooth",
          mhz(s.r - 12 + (n % 4 == 2 ? 12 : 0)),
          o,
          1.7 * r,
          0.048,
          0.006,
          520 + 380 * e,
        ),
      e > 0.5)
    ) {
      const t = [0, s.t[1], 7, 12, s.t[1] + 12, 19, 12, 7];
      mv("square", mhz(s.r + 24 + t[n % 8]), o, 0.9 * r, 0.011, 0.004, 2400);
    }
    a % 4 == 3 &&
      n >= 12 &&
      mn(o, 0.08, 0.03 + 0.008 * (n - 12), "bandpass", 900 + 250 * (n - 12));
  } else if (
    ((0 != n && 10 != n) || mv("sine", 110, o, 0.2, 0.055, 0.003, 0, 40),
    8 == n && mn(o, 0.1, 0.016, "bandpass", 2100),
    n % 4 == 2 && mn(o, 0.03, 0.007, "highpass", 7600),
    (0 != n && 6 != n && 8 != n && 14 != n) ||
      mv(
        "sawtooth",
        mhz(s.r - 12 + (14 == n ? 12 : 0)),
        o,
        r * (0 == n ? 5 : 2),
        0.034,
        0.012,
        360,
      ),
    3 == n || 11 == n || (14 == n && a % 2))
  ) {
    const t = s.t[(3 * a + n) % 3];
    mv(
      "triangle",
      mhz(s.r + 24 + t + (11 == n && a % 4 > 1 ? 12 : 0)),
      o,
      5 * r,
      0.016,
      0.02,
    );
  }
}
function audioTick() {
  if (!ac || "running" != ac.state) return;
  const t = ac.currentTime;
  if (mapOpen)
    for (const o of [ENG.g, HEA.g, HEA.wg, JTA.g, moA.g, moB.g, skG, siG])
      o.gain.setTargetAtTime(0, t, 0.08);
  const o = DEATH.on,
    e = !o && stars > 0 && hp > 0 ? Math.min(1, 0.45 + 0.14 * stars) : 0;
  if (
    ((MUS.i += (e - MUS.i) * (e > MUS.i ? 0.09 : 0.025)),
    MUS.i < 0.01 && (MUS.i = 0),
    (MUS.bpm = 92 + 28 * Math.min(1, 1.6 * MUS.i)),
    MG.gain.setTargetAtTime(
      STY.mu && !o ? (mapOpen ? 0.45 : 0.9) : 0,
      t,
      o ? 0.25 : 0.4,
    ),
    STY.mu && !o)
  )
    for (MUS.next < t - 0.1 && (MUS.next = t + 0.06); MUS.next < t + 0.2;)
      (musStep(MUS.step, MUS.next, MUS.i),
        (MUS.next += 60 / MUS.bpm / 4),
        MUS.step++);
  else MUS.next = 0;
}
function setMusic(t, o) {
  ((STY.mu = t ? 1 : 0),
    saveCfg(),
    o || msg(t ? "🎵 Música activada" : "🎵 Música apagada", 1e3),
    refreshCfg());
}
function engineAudio(t) {
  if (!ENG) return;
  const o = inCar,
    e = !(!(o && hp > 0) || o.dead);
  (e &&
    !ENG.on &&
    (noise(0.22, 240, 0.09, "lowpass", 1, 620),
    tone(48, 96, 0.32, "sawtooth", 0.045),
    (ENG.rpm = 0.06),
    (ENG.n = 0)),
    (ENG.on = e));
  let n = 0;
  if (e) {
    const e = gearOf(o.vf),
      a = axis()[0];
    let s = e.rpm;
    (0 === e.n && "N" === e.g && a && (s = 0.3),
      o.y > 0.35 && a > 0 && (s = Math.min(1, s + 0.3)),
      e.n !== ENG.n &&
        (e.n > ENG.n && ENG.n > 0
          ? ((ENG.dip = tm), noise(0.07, 520 * pv(0.2), 0.05, "bandpass", 2.5))
          : e.n < ENG.n &&
            e.n > 0 &&
            tone(90 * pv(0.1), 150, 0.09, "sawtooth", 0.02),
        (ENG.n = e.n)),
      (ENG.rpm += (s - ENG.rpm) * (s < ENG.rpm ? 0.3 : 0.16)));
    const r =
        "moto" == o.ty
          ? 1.75
          : "sport" == o.ty
            ? 1.22
            : "van" == o.ty
              ? 0.74
              : 1,
      i = (36 + 104 * ENG.rpm + 4.5 * e.n) * r,
      c = tm - ENG.dip < 0.13;
    (ENG.o1.frequency.setTargetAtTime(i, t, 0.025),
      ENG.o2.frequency.setTargetAtTime(0.5 * i, t, 0.025),
      ENG.o3.frequency.setTargetAtTime(1.505 * i, t, 0.025),
      ENG.lf.frequency.setTargetAtTime(0.5 * i, t, 0.03),
      ENG.f.frequency.setTargetAtTime(
        240 + 1300 * ENG.rpm + (a > 0 ? 420 : 0) + (o.nit ? 1100 : 0),
        t,
        0.05,
      ),
      (n =
        (0.016 + 0.018 * ENG.rpm + (a > 0 ? 0.012 : 0) + (o.nit ? 0.008 : 0)) *
        (c ? 0.35 : 1)));
  }
  ENG.g.gain.setTargetAtTime(n, t, n ? 0.04 : 0.12);
  const a = HELI,
    s = pp(),
    r = Math.hypot(a.x - s.x, a.z - s.z),
    i =
      a.rpm > 0.02 && !PS.pk && hp > 0
        ? a.rpm * (PS.heli ? 1 : 0.7 * Math.max(0, 1 - r / 90))
        : 0;
  (HEA.g.gain.setTargetAtTime(0.13 * i, t, 0.1),
    HEA.wg.gain.setTargetAtTime(0.006 * i, t, 0.15),
    HEA.lf.frequency.setTargetAtTime(
      3 + 8.5 * a.rpm + 0.12 * Math.max(0, a.vy),
      t,
      0.1,
    ),
    HEA.lp.frequency.setTargetAtTime(
      260 + 240 * a.rpm + 5 * Math.abs(a.vf),
      t,
      0.1,
    ),
    HEA.w.frequency.setTargetAtTime(220 + 430 * a.rpm + 7 * a.vy, t, 0.2),
    HEA.o.frequency.setTargetAtTime(40 + 20 * a.rpm, t, 0.2));
  const c = PS.jet && hp > 0,
    l = c && PS.jetOn,
    f = c && PS.glide,
    p = l && PS.fuel < 20 && Math.sin(47 * tm) + Math.sin(31 * tm) > 0.7;
  (JTA.g.gain.setTargetAtTime(
    l ? (p ? 0.018 : 0.11) : f ? 0.028 : 0,
    t,
    p ? 0.015 : 0.06,
  ),
    JTA.bp.frequency.setTargetAtTime(
      (l ? 760 + 4 * PS.fuel + 28 * Math.max(0, PS.vy) : 1700) * pv(0.04),
      t,
      0.05,
    ));
}
let stepN = 0;
function sfxStep(t) {
  stepN++;
  const o = 1 & stepN ? 1 : 0.82,
    e = player.position,
    n = (t ? 0.12 : 0.07) * pv(0.2);
  e.y > 2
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
function sfxShot(t) {
  return 3 == t
    ? (noise(0.06, 2600 * pv(0.2), 0.1, "highpass"),
      noise(0.1, 820 * pv(0.2), 0.13, "bandpass", 1, 420),
      void tone(180 * pv(0.12), 55, 0.08, "sawtooth", 0.055))
    : 4 == t
      ? (noise(0.1, 3200, 0.17, "bandpass", 0.7, 700),
        noise(0.55, 520 * pv(0.15), 0.15, "lowpass", 1, 90),
        tone(130 * pv(0.06), 28, 0.45, "sawtooth", 0.11),
        void later(260, () => noise(0.4, 900, 0.045, "bandpass", 1.4)))
      : 5 == t
        ? (noise(0.5, 900 * pv(0.2), 0.15, "lowpass", 1, 2600),
          void tone(90, 300, 0.35, "sawtooth", 0.08))
        : void (2 == t
            ? (noise(0.32, 820 * pv(0.18), 0.24, "lowpass", 1, 180),
              noise(0.08, 2900 * pv(0.2), 0.14, "bandpass", 0.8),
              tone(112 * pv(0.09), 32, 0.28, "sawtooth", 0.1),
              later(130, () => noise(0.3, 430 * pv(0.2), 0.045, "lowpass")))
            : 1 == t
              ? (noise(0.045, 3300 * pv(0.24), 0.085, "highpass"),
                noise(0.075, 1150 * pv(0.24), 0.11, "bandpass", 1.2, 600),
                tone(245 * pv(0.16), 70, 0.055, "sawtooth", 0.042))
              : (noise(0.075, 2500 * pv(0.2), 0.13, "bandpass", 0.7, 900),
                noise(0.15, 720 * pv(0.18), 0.11, "lowpass", 1, 220),
                tone(195 * pv(0.12), 52, 0.11, "square", 0.048),
                later(95, () =>
                  noise(0.16, 1e3 * pv(0.2), 0.018, "bandpass", 1.5),
                )));
}
function sfxFoe(t, o) {
  const e = t - cam.position.x,
    n = o - cam.position.z,
    a = Math.hypot(e, n),
    s = 1 / (1 + a / 20),
    r =
      a > 1
        ? 0.8 * clamp(-(e * Math.cos(camA) - n * Math.sin(camA)) / a, -1, 1)
        : 0;
  (noise(
    0.11,
    (500 + 3200 * s) * pv(0.2),
    0.16 * s + 0.015,
    "lowpass",
    0.9,
    260,
    r,
  ),
    tone(205 * pv(0.14), 55, 0.1, "square", 0.05 * s + 0.006, r));
}
function sfxHit() {
  (noise(0.1, 520 * pv(0.28), 0.17, "lowpass", 1, 150),
    tone(155 * pv(0.18), 48, 0.12, "triangle", 0.11));
}
function sfxImpact(t) {
  "car" == t
    ? (tone(1500 * pv(0.3), 520, 0.05, "square", 0.018),
      noise(0.05, 2600 * pv(0.3), 0.05, "bandpass", 5))
    : noise(0.07, 380 * pv(0.3), 0.11, "bandpass", 1.3, 180);
}
let crashT = -9;
function sfxCrash(t) {
  if (tm - crashT < 0.09 && tm >= crashT) return;
  crashT = tm;
  const o = Math.min(1, t / 30);
  (noise(0.2 + 0.15 * o, 300 * pv(0.3), 0.08 + 0.14 * o, "lowpass", 1, 90),
    noise(0.1, 1700 * pv(0.4), 0.035 + 0.07 * o, "bandpass", 4),
    tone((55 + 2.5 * t) * pv(0.2), 34, 0.2, "sawtooth", 0.05 + 0.06 * o));
}
const arp = (t, o, e, n, a) =>
  t.forEach((t, s) => later(s * o, () => tone(t, 1.006 * t, e, n, a)));
function sfxPickup(t) {
  if ("cash" == t)
    (tone(988, 992, 0.07, "square", 0.045),
      later(65, () => tone(1319, 1325, 0.16, "square", 0.045)));
  else if ("med" == t) arp([523, 659, 784, 1047], 55, 0.28, "sine", 0.07);
  else if ("adr" == t)
    (tone(280, 1500, 0.34, "sawtooth", 0.04),
      later(200, () => arp([880, 1175, 1568], 55, 0.13, "square", 0.035)));
  else if ("chest" == t)
    (noise(0.12, 500, 0.1, "lowpass"),
      arp([587, 740, 880, 1175, 1480, 1760], 62, 0.2, "triangle", 0.065),
      later(380, () => noise(0.45, 7e3, 0.04, "highpass")));
  else if ("ammo" == t)
    (sfxReload(), later(170, () => arp([700, 1050], 70, 0.07, "square", 0.04)));
  else {
    for (let t = 0; t < 3; t++)
      later(75 * t, () => noise(0.04, 1800 + 500 * t, 0.09, "bandpass", 6));
    later(240, () => tone(660, 990, 0.18, "triangle", 0.06));
  }
}
function sfxUI() {
  tone(740 * pv(0.02), 980, 0.045, "square", 0.022);
}
function sfxDeath() {
  (tone(420, 34, 1.7, "sawtooth", 0.1),
    tone(300, 28, 2.1, "square", 0.05),
    noise(1.5, 2600, 0.12, "lowpass", 1, 90));
  for (const t of [420, 640, 700, 1150, 1700, 1760])
    later(t, () =>
      tone(180 + 1900 * Math.random(), 90, 0.035, "square", 0.035),
    );
}
function sfxReconnect() {
  (arp([392, 523, 659, 784, 1047], 80, 0.16, "triangle", 0.055),
    noise(0.5, 900, 0.05, "bandpass", 1.2, 3800));
}
function sfx(t) {
  t.forEach((t, o) => later(90 * o, () => tone(t, 40, 0.12, "square", 0.05)));
}
document.addEventListener("visibilitychange", () => {
  ac && (document.hidden || APP.inMenu ? ac.suspend() : ac.resume()); /* [APP] */
});
let msgT = 0;
function msg(t, o) {
  const e = $("msg");
  ((e.textContent = t),
    (e.style.opacity = 1),
    clearTimeout(msgT),
    (msgT = setTimeout(() => (e.style.opacity = 0), o || 2e3)));
}
const fv = new THREE.Vector3();
function flt(t, o, e, n, a) {
  if ((fv.set(o, e, n).project(cam), fv.z > 1)) return;
  {
    const t = document.getElementsByClassName("fl");
    t.length > 13 && t[0].remove();
  }
  const s = document.createElement("div");
  ((s.className = "fl"),
    (s.textContent = t),
    (s.style.color = a || "#fff"),
    (s.style.left = (0.5 * fv.x + 0.5) * innerWidth + "px"),
    (s.style.top = (0.5 * -fv.y + 0.5) * innerHeight + "px"),
    document.body.appendChild(s),
    setTimeout(() => s.remove(), 1e3));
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
function tracer(t, o, e, n, a, s = 2.2, r = 2.2) {
  const i = TRC[(trcI = (trcI + 1) % TRC.length)],
    c = i.l.geometry.attributes.position;
  (c.setXYZ(0, t, s, o),
    c.setXYZ(1, e, r, n),
    (c.needsUpdate = !0),
    i.l.material.color.setHex(a || 16769162),
    (i.l.visible = !0),
    (i.t = 0.07));
}
function tracerUpdate(t) {
  for (const o of TRC) o.t > 0 && ((o.t -= t), o.t <= 0 && (o.l.visible = !1));
}
function crime(t) {
  ((heat = Math.min(200, heat + t)), (WANT.grace = 6));
  const o = pp();
  ((WANT.x = o.x), (WANT.z = o.z), (WANT.seenT = 0));
}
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
function forCops(t) {
  for (const o of enemies)
    o.pol &&
      !o.dead &&
      t(o, o.g.position.x, o.g.position.z, o.g.rotation.y, "foot");
  for (const o of cars)
    o.cop &&
      !o.dead &&
      o !== inCar &&
      t(o, o.g.position.x, o.g.position.z, o.h, "car");
  for (const o of BOATS)
    o.police && !o.dead && t(o, o.g.position.x, o.g.position.z, o.h, "boat");
}
function los(t, o, e, n, a) {
  const s = e - t,
    r = n - o,
    i = Math.hypot(s, r);
  return (
    i < 1.5 || rayWall(t, o, s / i, r / i, i, 2.2, (a || 0) + 2.2) >= i - 0.8
  );
}
function witnessCop(t, o, e) {
  let n = !1;
  return (
    forCops((a, s, r) => {
      if (n) return;
      const i = Math.hypot(s - t, r - o);
      ((e && i < 40) || (i < 60 && los(s, r, t, o, 0))) && (n = !0);
    }),
    n
  );
}
function applyCrime(t, o, e) {
  const n = CRIME[t];
  ((heat = Math.min(200, heat + n.h)),
    (WANT.grace = 3.5),
    (WANT.seenT = Math.min(WANT.seenT, 1.5)));
  const a = pp();
  ((WANT.x = a.x),
    (WANT.z = a.z),
    flt("🚨 " + n.t, o, 4.4, e, "#ff6a6a"),
    tone(880, 440, 0.22, "square", 0.035));
}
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
      flt("📱 ¡Testigo!", a.g.position.x, 3.8, a.g.position.z, "#ffd33d"),
      sfx([900, 700, 900]))
    : tm - WANT.quietT > 8 &&
      ((WANT.quietT = tm), flt("🤫 Sin testigos", o, 3.8, e, "#9ff6ff"));
}
function shotFired(t, o) {
  const e = WANT.shots;
  for (e.push(tm); e.length && tm - e[0] > 4.5;) e.shift();
  ((e.length >= 4 && tm - e[0] >= 0.9) || e.length >= 10) &&
    tm > WANT.shotCd &&
    ((WANT.shotCd = tm + 4.5), report("shots", t, o));
}
function reportCop(t, o, e) {
  tm - (void 0 === t.repT ? -9 : t.repT) > 3.5 &&
    ((t.repT = tm), report("copattack", o, e));
}
const playerDid = (t) => !!t && void 0 !== t.byP && tm - t.byP < 5;
function inAlley(t) {
  if (inCar || inBoat || PS.swim || (t.y || 0) > 1.5 || isRoad(t.x, t.z))
    return !1;
  const o = (o) =>
    rayWall(t.x, t.z, Math.sin(o), Math.cos(o), 9, 2.6, 2.6) < 8.5;
  return (o(0) && o(3.14159)) || (o(1.5708) && o(-1.5708));
}
function searchPt() {
  const t = 9 + Math.min(48, 3.5 * WANT.seenT),
    o = [];
  for (const e of ROADP)
    Math.abs(e.x - WANT.x) < t && Math.abs(e.z - WANT.z) < t && o.push(e);
  const e = o.length ? o[rnd(0, o.length)] : null;
  return e ? { x: e.x, z: e.z } : { x: WANT.x + R() * t, z: WANT.z + R() * t };
}
let sirenT = 0;
function sirenYield(t) {
  if (((sirenT -= t), !(sirenT > 0))) {
    sirenT = 0.35;
    for (const t of cars) {
      if (t.dead || !(t.evDrive || t.evRun || (t.cop && stars > 0)) || t.sp < 7)
        continue;
      const o = t.g.position,
        e = Math.sin(t.h),
        n = Math.cos(t.h);
      for (const t of enemies) {
        if (!t.civ || t.dead || t.kd > 0 || t.fl > 1) continue;
        const a = t.g.position.x - o.x,
          s = t.g.position.z - o.z,
          r = a * e + s * n;
        if (r < 0 || r > 14) continue;
        const i = a * n - s * e;
        if (Math.abs(i) > 4.5) continue;
        const c = i >= 0 ? 1 : -1;
        ((t.fl = 1.3), (t.fx = n * c), (t.fz = -e * c));
      }
    }
  }
}
function wantUpdate(t, o, e) {
  for (let o = WANT.pend.length - 1; o >= 0; o--) {
    const n = WANT.pend[o];
    ((n.t -= t),
      n.w.dead || n.w.kd > 0
        ? WANT.pend.splice(o, 1)
        : n.t <= 0 && (WANT.pend.splice(o, 1), e && applyCrime(n.k, n.x, n.z)));
  }
  if (((WANT.chk -= t), WANT.chk <= 0)) {
    WANT.chk = 0.12;
    let t = !1;
    const n = o.y || 0,
      a = pocketOn();
    (forCops((s, r, i, c, l) => {
      let f = !1;
      if (e && stars > 0 && !a) {
        const [t, e] = VIS[l],
          a = o.x - r,
          s = o.z - i,
          p = Math.hypot(a, s);
        p < (n > 20 ? 70 : t) &&
          (p < 6.5 || n > 20 || Math.abs(wrap(Math.atan2(a, s) - c)) < e) &&
          (f = los(r, i, o.x, o.z, n));
      }
      ((s.sees = f), f && (t = !0));
    }),
      (WANT.seen = t),
      (WANT.hidden =
        a || curInt ? "interior" : stars > 0 && inAlley(o) ? "callejón" : ""));
  }
  (WANT.seen
    ? ((WANT.seenT = 0), (WANT.x = o.x), (WANT.z = o.z))
    : (WANT.seenT += t),
    (WANT.grace -= t),
    (!mis || 3 != mis.ty) &&
      !WANT.seen &&
      WANT.seenT > 3 &&
      WANT.grace <= 0 &&
      (heat = Math.max(
        0,
        heat - ("interior" == WANT.hidden ? 14 : WANT.hidden ? 10 : 5) * t,
      )));
}
function pocketOn() {
  return !!PS.pk;
}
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
function coneUpdate(t, o) {
  if (((coneT -= t), coneT > 0)) return;
  ((coneT = 0.09), (coneN = 0));
  const e = [];
  (stars > 0 &&
    hp > 0 &&
    !pocketOn() &&
    forCops((t, n, a, s, r) => {
      const i = Math.hypot(n - o.x, a - o.z);
      i < 120 && e.push({ c: t, x: n, z: a, h: s, ty: r, d: i });
    }),
    e.sort((t, o) => t.d - o.d));
  for (let t = 0; t < CONES.length; t++) {
    const o = CONES[t],
      n = e[t];
    if (!n) {
      o.m.visible = !1;
      continue;
    }
    coneN++;
    const [a, s] = VIS[n.ty],
      r = o.m.geometry.attributes.position.array,
      i = "boat" == n.ty ? -1.15 : groundAt(n.x, n.z, 0.35) + 0.2;
    ((r[0] = n.x),
      (r[1] = i),
      (r[2] = n.z),
      (o.pts.length = 0),
      o.pts.push([n.x, n.z]));
    for (let t = 0; t <= 14; t++) {
      const e = n.h - s + (2 * s * t) / 14,
        c = Math.sin(e),
        l = Math.cos(e),
        f = rayWall(n.x, n.z, c, l, a, 2.2, 2.2),
        p = n.x + c * f,
        h = n.z + l * f;
      ((r[3 * (t + 1)] = p),
        (r[3 * (t + 1) + 1] = i),
        (r[3 * (t + 1) + 2] = h),
        o.pts.push([p, h]));
    }
    ((o.m.geometry.attributes.position.needsUpdate = !0),
      (o.see = !!n.c.sees),
      o.m.material.color.setHex(o.see ? 16722474 : 16765757),
      (o.m.material.opacity = o.see ? 0.2 : 0.13),
      (o.m.visible = !0));
  }
}
function drawConesMini() {
  for (let t = 0; t < coneN; t++) {
    const o = CONES[t];
    ((mc.fillStyle = o.see ? "rgba(255,60,50,.34)" : "rgba(255,211,61,.26)"),
      mc.beginPath(),
      o.pts.forEach(([t, o], e) => {
        const n = (E + MM - t - mx0) * K,
          a = (E + MM - o - my0) * K;
        e ? mc.lineTo(n, a) : mc.moveTo(n, a);
      }),
      mc.closePath(),
      mc.fill());
  }
}
const NR = 0.56,
  NHASH = new Map();
function stumble(t, o, e, n) {
  if (t.dead || t.kd > 0 || t.stm > 0 || tm < (t.stmCd || 0)) return !1;
  ((t.stm = 0.62), (t.stmCd = tm + 1.5));
  const a = Math.min(7, 2 + 0.45 * n);
  ((t.svx = o * a), (t.svz = e * a));
  const s = Math.sin(t.g.rotation.y) * o + Math.cos(t.g.rotation.y) * e;
  return (
    (t.sdir = s >= 0 ? 1 : -1),
    Math.hypot(
      t.g.position.x - cam.position.x,
      t.g.position.z - cam.position.z,
    ) < 40 && noise(0.07, 420 + 180 * Math.random(), 0.09, "lowpass"),
    !0
  );
}
function stumbleStep(t, o) {
  const e = t.g,
    n = e.position;
  t.stm -= o;
  const a = 1 - Math.max(0, t.stm) / 0.62,
    s = Math.max(0, 1 - 1.2 * a),
    r = Math.sin(Math.min(1, a) * Math.PI);
  ((n.x += t.svx * s * o),
    (n.z += t.svz * s * o),
    pushOut(n, NR),
    (e.rotation.x = 0.48 * t.sdir * r),
    (e.rotation.z = 0.2 * Math.sin(14 * a) * (1 - a)));
  const i = e.userData;
  ((i.aL.rotation.x = -2.4 * r),
    (i.aL.rotation.z = -0.9 * r),
    (i.aR.rotation.x = -1.4 - 0.9 * r),
    (i.lL.rotation.x = 0.7 * Math.sin(11 * a) * (1 - a)),
    (i.lR.rotation.x = -i.lL.rotation.x),
    t.stm <= 0 &&
      ((t.stm = 0), (e.rotation.x = e.rotation.z = 0), (i.aL.rotation.z = 0)));
}
function npcCollide(t, o, e) {
  const n = [];
  NHASH.clear();
  for (const o of enemies) {
    const e = o.g.position;
    if (o.dead || o.kd > 0) {
      o.px = void 0;
      continue;
    }
    if (void 0 === o.px) o.vx = o.vz = 0;
    else {
      let n = (e.x - o.px) / Math.max(t, 0.001),
        a = (e.z - o.pz) / Math.max(t, 0.001);
      (Math.abs(n) + Math.abs(a) > 30 && (n = a = 0), (o.vx = n), (o.vz = a));
    }
    const a = 4096 * Math.floor(e.x / 2) + Math.floor(e.z / 2);
    let s = NHASH.get(a);
    (s || NHASH.set(a, (s = [])), s.push(n.length), n.push(o));
  }
  const a = new Set();
  for (let t = 0; t < 2; t++)
    for (let o = 0; o < n.length; o++) {
      const e = n[o],
        s = e.g.position,
        r = Math.floor(s.x / 2),
        i = Math.floor(s.z / 2);
      for (let c = r - 1; c <= r + 1; c++)
        for (let r = i - 1; r <= i + 1; r++) {
          const i = NHASH.get(4096 * c + r);
          if (i)
            for (const r of i) {
              if (r <= o) continue;
              const i = n[r],
                c = i.g.position;
              let l = c.x - s.x,
                f = c.z - s.z,
                p = Math.hypot(l, f);
              if (p >= 1.12) continue;
              p < 0.001 &&
                ((l = Math.cos(2.4 * o)), (f = Math.sin(2.4 * o)), (p = 1));
              const h = l / p,
                d = f / p,
                u = 0.5 * (1.12 - Math.min(p, 1.12));
              if (
                ((s.x -= h * u),
                (s.z -= d * u),
                (c.x += h * u),
                (c.z += d * u),
                a.add(e),
                a.add(i),
                !t)
              ) {
                const t = (e.vx - i.vx) * h + (e.vz - i.vz) * d;
                t > 3.2
                  ? Math.hypot(e.vx, e.vz) > Math.hypot(i.vx, i.vz)
                    ? stumble(i, h, d, t)
                    : stumble(e, -h, -d, t)
                  : t > 0.4 && (e.side *= -1);
              }
            }
        }
    }
  if (e && !inCar && !inBoat && !PS.climb && !PS.hang && !PS.swim) {
    const t = player.position,
      o = NR + 0.6;
    let e = !1;
    for (const s of n) {
      const n = s.g.position;
      if (Math.abs(n.y - t.y) > 2.4) continue;
      let r = n.x - t.x,
        i = n.z - t.z,
        c = Math.hypot(r, i);
      if (c >= o) continue;
      c < 0.001 && ((r = Math.sin(face)), (i = Math.cos(face)), (c = 1));
      const l = r / c,
        f = i / c,
        p = o - Math.min(c, o);
      ((n.x += l * p * 0.72),
        (n.z += f * p * 0.72),
        (t.x -= l * p * 0.28),
        (t.z -= f * p * 0.28),
        a.add(s),
        (e = !0));
      const h = (PS.vx - (s.vx || 0)) * l + (PS.vz - (s.vz || 0)) * f;
      h > 5.2
        ? stumble(s, l, f, h) &&
          ((PS.vx *= 0.72),
          (PS.vz *= 0.72),
          s.civ &&
            Math.random() < 0.4 &&
            flt(
              ["¡Oye!", "¡Cuidado!", "¡Eh!"][rnd(0, 3)],
              n.x,
              3.5,
              n.z,
              "#ffffff",
            ))
        : h > 0 && ((PS.vx -= l * h * 0.25), (PS.vz -= f * h * 0.25));
    }
    e && pushN(t, 0.6, t.y);
  }
  for (const t of cars) {
    const o = t.g.position;
    if (t.y > 1.2) continue;
    const e = Math.sin(t.h),
      s = Math.cos(t.h),
      r = Math.floor(o.x / 2),
      i = Math.floor(o.z / 2);
    for (let c = r - 2; c <= r + 2; c++)
      for (let r = i - 2; r <= i + 2; r++) {
        const i = NHASH.get(4096 * c + r);
        if (i)
          for (const r of i) {
            const i = n[r],
              c = i.g.position;
            if (!(c.y > 2))
              for (const n of [-1.2, 1.2]) {
                const r = o.x + e * n,
                  l = o.z + s * n,
                  f = c.x - r,
                  p = c.z - l,
                  h = Math.hypot(f, p),
                  d = 1.74;
                if (h >= d || h < 0.001) continue;
                const u = f / h,
                  m = p / h;
                ((c.x += u * (d - h)), (c.z += m * (d - h)), a.add(i));
                const x = t.vx * u + t.vz * m;
                x > 2 && stumble(i, u, m, 1.6 * x);
              }
          }
      }
  }
  for (const t of a) pushOut(t.g.position, NR);
  for (const t of n) ((t.px = t.g.position.x), (t.pz = t.g.position.z));
}
const RGEO = {};
function roundGeo(t, o, e) {
  const n = t + "," + o + "," + e;
  if (RGEO[n]) return RGEO[n];
  const a = 0.38 * Math.min(t, o, e),
    s = new THREE.BoxGeometry(t, o, e, 3, 3, 3),
    r = s.attributes.position,
    i = s.attributes.normal,
    c = t / 2 - a,
    l = o / 2 - a,
    f = e / 2 - a,
    p = new THREE.Vector3(),
    h = new THREE.Vector3(),
    d = (t, o, e) => {
      const n = Math.round(3 * (t / o + 0.5));
      return 0 === n ? -o / 2 : 3 === n ? o / 2 : 1 === n ? -e : e;
    };
  for (let n = 0; n < r.count; n++)
    (p.set(d(r.getX(n), t, c), d(r.getY(n), o, l), d(r.getZ(n), e, f)),
      h.set(clamp(p.x, -c, c), clamp(p.y, -l, l), clamp(p.z, -f, f)),
      p.sub(h).normalize(),
      i.setXYZ(n, p.x, p.y, p.z),
      r.setXYZ(n, h.x + p.x * a, h.y + p.y * a, h.z + p.z * a));
  return (RGEO[n] = s);
}
function hdApply(t) {
  if (HDON && STY.q > 0) {
    if (!t.hi) {
      const o = t.lo.parameters;
      t.hi = roundGeo(o.width, o.height, o.depth);
    }
    t.m.geometry = t.hi;
  } else t.m.geometry = t.lo;
}
function hdHuman(t) {
  if (HDH.length > 1200)
    for (let t = HDH.length - 1; t >= 0; t--)
      HDH[t].g.parent || HDH.splice(t, 1);
  t.traverse((o) => {
    if (o.isMesh && "BoxGeometry" == o.geometry.type) {
      const e = o.geometry.parameters;
      if (Math.min(e.width, e.height, e.depth) >= 0.12) {
        const e = { m: o, lo: o.geometry, g: t };
        (HDH.push(e), HDON && hdApply(e));
      }
    }
  });
}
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
    box(0.12, 0.15, 0.5, 1118481, 0, -0.9, 0.25, s),
    (e.userData = { aL: a, aR: s, lL: r, lR: i }),
    e.scale.setScalar(HS),
    hdHuman(e),
    scene.add(e),
    e
  );
}
function walk(t, o, e) {
  const n = t.userData;
  if (
    ((n.lL.rotation.x = Math.sin(o) * e),
    (n.lR.rotation.x = -Math.sin(o) * e),
    (n.aL.rotation.x = -Math.sin(o) * e),
    n.tL)
  ) {
    const t = 0.1 + 0.55 * e,
      a = 0.14 * Math.sin(0.9 * o + 1) * (e + 0.25);
    ((n.tL.rotation.x = t + a),
      (n.tR.rotation.x = t - a),
      (n.tL.rotation.z = 0.12 + 0.5 * a),
      (n.tR.rotation.z = -0.12 - 0.5 * a),
      (n.tL2.rotation.x = 0.7 * t + 0.22 * Math.sin(0.9 * o) * e),
      (n.tR2.rotation.x = 0.7 * t - 0.22 * Math.sin(0.9 * o) * e));
  }
}
function heroine() {
  const t = new THREE.Group(),
    o = 3139286,
    e = 2078891;
  (box(0.8, 0.95, 0.42, 14343650, 0, 1.93, 0, t),
    box(0.5, 0.1, 0.46, 16777215, 0, 2.43, 0, t),
    box(0.14, 0.6, 0.05, o, 0, 2, 0.23, t),
    box(0.18, 0.13, 0.07, e, 0, 2.33, 0.23, t),
    box(0.84, 0.14, 0.46, 10133675, 0, 1.5, 0, t),
    box(1.02, 0.42, 0.62, 1381659, 0, 1.32, 0, t),
    box(1.04, 0.07, 0.64, o, 0, 1.12, 0, t),
    box(0.55, 0.55, 0.55, 16176051, 0, 2.72, 0, t),
    box(0.64, 0.26, 0.62, o, 0, 3, -0.02, t),
    box(0.64, 0.5, 0.16, o, 0, 2.78, -0.3, t),
    box(0.58, 0.14, 0.1, o, 0, 2.88, 0.3, t),
    box(0.08, 0.11, 0.02, 1127236, -0.14, 2.72, 0.28, t),
    box(0.08, 0.11, 0.02, 1127236, 0.14, 2.72, 0.28, t));
  const n = (o, e, n, a) => {
      const s = new THREE.Group();
      return (
        s.position.set(o, e, 0),
        box(0.28, a, 0.28, n, 0, -a / 2, 0, s),
        t.add(s),
        s
      );
    },
    a = (t) => {
      const e = n(t, 1.15, 1315866, 1.15);
      return (
        box(0.32, 0.5, 0.38, 723728, 0, -0.9, 0.03, e),
        box(0.3, 0.06, 0.3, o, 0, -0.2, 0, e),
        e
      );
    },
    s = (t) => {
      const e = n(t, 2.35, 2764088, 0.95);
      return (box(0.3, 0.08, 0.3, o, 0, -0.55, 0, e), e);
    },
    r = a(-0.2),
    i = a(0.2),
    c = s(-0.55),
    l = s(0.55);
  ((l.rotation.x = -1.4), box(0.12, 0.15, 0.5, 1118481, 0, -0.9, 0.25, l));
  const f = (n) => {
      const a = new THREE.Group();
      (a.position.set(n, 2.95, -0.12),
        t.add(a),
        box(0.24, 0.14, 0.24, 16777215, 0, -0.02, 0, a),
        box(0.2, 0.7, 0.2, o, 0, -0.4, 0, a));
      const s = new THREE.Group();
      return (
        s.position.set(0, -0.74, 0),
        a.add(s),
        box(0.18, 0.75, 0.18, e, 0, -0.4, 0, s),
        [a, s]
      );
    },
    [p, h] = f(-0.42),
    [d, u] = f(0.42);
  return (
    (t.userData = { aL: c, aR: l, lL: r, lR: i, tL: p, tR: d, tL2: h, tR2: u }),
    hdHuman(t),
    scene.add(t),
    t
  );
}
const player = heroine();
(player.position.set(30, 0, 10), (player.rotation.order = "YXZ"));
const rig = new THREE.Group();
((rig.position.y = 2 * HS), rig.scale.setScalar(HS));
for (const t of player.children.slice()) ((t.position.y -= 2), rig.add(t));
player.add(rig);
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
function addUnderglow(t) {
  const o = ugN++ % 3,
    e = new THREE.Group(),
    n = new THREE.Mesh(ugG, UGM[o]);
  ((n.position.y = 0.12), (n.renderOrder = 1), e.add(n));
  for (const t of [-1.05, 1.05]) {
    const n = new THREE.Mesh(stripG, UGS[o]);
    (n.position.set(t, 0.46, 0), e.add(n));
  }
  (t.g.add(e), (t.ug = e));
}
const VT = {
    sedan: { mx: 24, pw: 6, brk: 28, ag: 1.03, roll: 1.8, air: 0.0048 },
    taxi: { mx: 23.2, pw: 5.7, brk: 27, ag: 1, roll: 1.8, air: 0.0048 },
    van: { mx: 19.6, pw: 3.9, brk: 21, ag: 0.83, roll: 1.35, air: 0.0046 },
    sport: { mx: 29.5, pw: 7.9, brk: 35, ag: 1.14, roll: 1.9, air: 0.0037 },
    cop: { mx: 25.8, pw: 7.6, brk: 31, ag: 1.06, roll: 1.8, air: 0.0048 },
    moto: { mx: 28, pw: 9.6, brk: 30, ag: 1.38, roll: 1.7, air: 0.0044 },
  },
  MOTO_NEON = [2221823, 16725448, 9305914, 16765757];
function buildMoto(t, o) {
  const e = 1381916,
    n = 9080732,
    a = (e, n, a, s, r, i, c) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(e, n, a), o);
      return (l.position.set(s, r, i), c && (l.rotation.x = c), t.add(l), l);
    };
  for (const [o, e] of [
    [1.02, 0.48],
    [-0.96, 0.5],
  ]) {
    const a = new THREE.Mesh(
      new THREE.CylinderGeometry(e, e, 0.26, 12),
      mat(1052692),
    );
    ((a.rotation.z = Math.PI / 2), a.position.set(0, e, o), t.add(a));
    const s = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52 * e, 0.52 * e, 0.29, 10),
      mat(n),
    );
    ((s.rotation.z = Math.PI / 2), s.position.set(0, e, o), t.add(s));
  }
  (a(0.46, 0.34, 0.82, 0, 1, 0.18),
    a(0.4, 0.24, 0.72, 0, 1.02, -0.82, 0.16),
    a(0.5, 0.46, 0.34, 0, 1.17, 0.76, 0.22),
    a(0.16, 0.1, 0.62, 0, 0.98, 1.02),
    box(0.34, 0.14, 0.86, e, 0, 0.99, -0.46, t),
    box(0.46, 0.42, 0.84, e, 0, 0.64, 0, t),
    box(0.5, 0.14, 0.6, n, 0, 0.5, 0.02, t),
    box(0.15, 0.15, 1.3, n, 0.3, 0.52, -0.74, t),
    box(0.19, 0.19, 0.34, 4474446, 0.3, 0.54, -1.36, t));
  for (const o of [-0.17, 0.17])
    ((box(0.09, 0.92, 0.09, n, o, 0.86, 0.92, t).rotation.x = -0.3),
      box(0.09, 0.1, 0.9, e, o, 0.56, -0.55, t));
  box(0.98, 0.08, 0.08, e, 0, 1.42, 0.58, t);
  for (const o of [-0.46, 0.46])
    box(0.16, 0.12, 0.12, 3356740, o, 1.42, 0.58, t);
  ((box(0.34, 0.24, 0.04, 10474751, 0, 1.5, 0.86, t).rotation.x = -0.5),
    box(0.26, 0.18, 0.07, 16777164, 0, 1.2, 0.95, t),
    box(0.24, 0.1, 0.05, 16720418, 0, 1.07, -1.19, t));
}
function motoNeon(t, o) {
  if (!t.mn) {
    t.mn = new THREE.MeshBasicMaterial({ color: o });
    for (const o of [-0.245, 0.245]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 1.25), t.mn);
      (e.position.set(o, 0.84, 0.05), t.body.add(e));
    }
  }
  t.mn.color.setHex(o);
}
function mkRider(t) {
  const o = new THREE.Group();
  o.position.set(0, 1.1, -0.38);
  const e = 2303535;
  box(0.42, 0.24, 0.36, e, 0, 0, 0, o);
  const n = new THREE.Group();
  ((n.rotation.x = 0.42),
    o.add(n),
    box(0.56, 0.66, 0.32, t, 0, 0.42, 0, n),
    box(0.32, 0.3, 0.32, 15843965, 0, 0.92, 0.02, n),
    box(0.42, 0.28, 0.42, 1381659, 0, 1.06, 0, n),
    box(0.34, 0.1, 0.04, 4587504, 0, 0.96, 0.2, n));
  for (const o of [-0.37, 0.37]) {
    const e = new THREE.Group();
    (e.position.set(o, 0.68, 0),
      (e.rotation.x = -1.42),
      n.add(e),
      box(0.17, 0.74, 0.17, t, 0, -0.34, 0, e));
  }
  for (const t of [-0.31, 0.31]) {
    const n = new THREE.Group();
    (n.position.set(t, 0, 0),
      (n.rotation.x = -1.12),
      o.add(n),
      box(0.2, 0.76, 0.2, e, 0, -0.36, 0, n),
      box(0.22, 0.18, 0.34, 723728, 0, -0.74, 0.08, n));
  }
  return o;
}
function mkHeroRider() {
  const t = player.userData,
    o = new THREE.Group();
  (o.position.set(0, 1.13, -0.4), (o.rotation.x = 0.4));
  const e = rig.clone(!0);
  (e.position.set(0, 0.5848, 0),
    e.rotation.set(0, 0, 0),
    e.scale.setScalar(HS),
    (e.visible = !0));
  const n = (t) => e.children[rig.children.indexOf(t)];
  for (const [o, e] of [
    [t.lL, -1],
    [t.lR, 1],
  ]) {
    const t = n(o);
    t && ((t.position.x = 0.42 * e), t.rotation.set(-1.52, 0, 0.05 * e));
  }
  for (const o of [t.aL, t.aR]) {
    const t = n(o);
    t && t.rotation.set(-1.42, 0, 0);
  }
  {
    const o = n(t.aR),
      e = t.aR.children.indexOf(gun);
    o && e >= 0 && (o.children[e].visible = !1);
  }
  for (const o of [t.tL, t.tR]) {
    const e = n(o);
    e && e.rotation.set(0.9, 0, o === t.tL ? 0.2 : -0.2);
  }
  return (o.add(e), o);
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
          ? clamp(-a * o.sp * 0.026, -0.55, 0.55)
          : 0;
    if (
      ((o.lean = (o.lean || 0) + (s - (o.lean || 0)) * Math.min(1, 7 * t)),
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
          msg("💥 ¡Saliste volando de la moto!", 1600));
      }
    }
  }
}
function mkCar(t, o, e, n, a) {
  const s = new THREE.Group(),
    r = new THREE.Group(),
    i = new THREE.MeshLambertMaterial({ color: t });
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
function mkTraffic(t) {
  const o = laneSpot(25, { x: 30, z: 10 });
  if (!o) return null;
  const e = mkCar(
    carCols[rnd(0, 12)],
    o.x,
    o.z,
    o.h,
    Object.assign({ ai: !0, tv: 9.5 + 4 * Math.random(), ty: pickTy() }, t),
  );
  return (
    (e.vx = Math.sin(o.h) * e.tv),
    (e.vz = Math.cos(o.h) * e.tv),
    startLane(e, o.e, o.dir, o.s + 2),
    e
  );
}
function mkPatrol() {
  return mkTraffic({ cop: !0, patrol: !0, ty: "sedan", tv: 11 });
}
function spawnCars() {
  for (let t = 0; t < 36; t++) mkTraffic();
  for (let t = 0; t < 4; t++) mkPatrol();
  for (let t = 0; t < 12; t++) {
    const t = roadPt(),
      o = t.x + 5 * Math.cos(t.h),
      e = t.z - 5 * Math.sin(t.h);
    Math.hypot(o - 30, e - 10) > 25 &&
      isRoad(o, e) &&
      !blocked(o, e) &&
      mkCar(carCols[rnd(0, 12)], o, e, t.h, { ty: pickTy() });
  }
  mkCar(16728193, 30, 24, 0, { ty: "sport" });
  for (const [t, o, e, n] of [
    [36.2, 17, 0, 16723858],
    [161, 114.5, Math.PI / 2, 4587504],
    [199, 126, -Math.PI / 2, 16765757],
    [-33.4, 104, 0, 10447871],
    [104, 26.5, Math.PI / 2, 8257418],
  ])
    mkCar(n, t, o, e, { ty: "moto" }).parked8 = !0;
  for (const t of INTCARS)
    mkCar(carCols[rnd(0, 12)], t.x, t.z, t.h, { ty: "sport", garage: !0 });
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
    flt("💥", t, 3.5, o, "#ffb04d"));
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
  scare(t, o, 40);
}
spawnCars();
const stuntSafe = (t) => t.stunt || t.safe > 0;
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
    const o = Math.round(Math.abs(t.spin) / 6.2832),
      e = Math.abs(wrap(t.spin));
    if (o >= 1 && e < 0.7) {
      const t = o + 1,
        e = 150 * o * t;
      ((money += e),
        (nitro = Math.min(100, nitro + 25 * o)),
        combo("Giro aéreo ×" + t, 45 * o),
        banner(
          "🌀 Giro " + 360 * o + "° ×" + t,
          "+$" + e + " · nitro +" + 25 * o,
          "#ffd33d",
        ),
        sfx([500, 700, 900, 1200, 1500]));
    } else
      Math.abs(t.spin) > 1.1 &&
        msg(
          e < 0.7
            ? "Giro incompleto"
            : "Aterrizaje torcido · sin multiplicador",
          1500,
        );
  }
  ((t.spun = !1), (t.spinV = 0), (t.spin = wrap(t.spin || 0)));
}
function carDmg(t, o) {
  if (!(t.dead || (CHEAT.on && t === inCar)) && ((t.hp -= o), t.hp <= 0)) {
    if ((t.ug && (t.ug.visible = !1), t.cop)) {
      const o = (t.swat ? 250 : 120) * Math.max(1, stars);
      ((money += o),
        playerDid(t) && reportCop(t, t.g.position.x, t.g.position.z),
        flt(
          "Policía neutralizado +$" + o,
          t.g.position.x,
          3,
          t.g.position.z,
          "#7dff8a",
        ));
    }
    ((t.dead = !0),
      (t.ai = !1),
      t.bm.color.set(1842204),
      boom(t.g.position.x, t.g.position.z, t),
      t === inCar && (hurt(20), toggleCar(!0)));
  }
}
function crash(t, o, e, n) {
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
function drive(t, o, e, n, a, s) {
  const r = Math.sin(t.h),
    i = Math.cos(t.h),
    c = t.g.position;
  let l = t.vx * r + t.vz * i,
    f = -t.vx * i + t.vz * r;
  const p = t.dead ? 0 : o,
    h = Math.abs(f),
    d = t === inCar;
  t.slip = h;
  const u = t.nit ? t.mx + 7.5 : t.mx,
    m = !!p && ((p > 0 && l < -1) || (p < 0 && l > 1));
  if (((t.brkK = m ? Math.min(1, (t.brkK || 0) + a * (d ? 5 : 12)) : 0), m))
    l -=
      Math.sign(l) *
      Math.min(Math.abs(l), t.brk * (0.45 + 0.55 * t.brkK) * Math.abs(p) * a);
  else if (p > 0)
    if (l > u) l -= (l - u) * Math.min(1, 1.1 * a);
    else {
      const o = clamp(l / u, 0, 1),
        e = t.nit ? 1.6 * t.pw + 2.5 : t.pw;
      l = Math.min(
        u,
        l +
          e *
            (0.86 + 0.14 * clamp(l / 8, 0, 1)) *
            (1 - 0.82 * Math.pow(o, 2.2)) *
            p *
            a,
      );
    }
  else
    p < 0
      ? (l = Math.max(Math.min(l, -9), l + 8 * p * a))
      : (l -=
          Math.sign(l) *
          Math.min(
            Math.abs(l),
            (s || t.dead ? 14 : t.roll + t.air * l * l) * a,
          ));
  if (
    (n && (l -= Math.sign(l) * Math.min(Math.abs(l), 14 * a)),
    (l = clamp(l, -12, 60)),
    d)
  ) {
    const o = t.stw || 0,
      n = Math.abs(e) > Math.abs(o) && e * o >= 0 ? 5 : 13;
    ((t.stw = o + clamp(e - o, -n * a, n * a)), (e = t.stw));
  }
  t.hsT =
    p > 0 && Math.abs(e) > 0.92 && l > 0.8 * t.mx && "van" != t.ty
      ? (t.hsT || 0) + a
      : 0;
  const x = n ? 1 : t.hsT > 0.55 ? 4.6 : 8;
  ((t.grip +=
    (x - t.grip) * Math.min(1, a * (x < t.grip ? (n ? 14 : 5) : 2.2))),
    (f *= Math.exp(-t.grip * a)),
    (t.vx = r * l - i * f),
    (t.vz = i * l + r * f));
  const M = d
    ? t.ag *
      (n ? 1 : 1 / (1 + 0.032 * Math.max(0, Math.abs(l) - 13))) *
      (!n && Math.abs(l) < 13 ? 1.06 : 1)
    : 1;
  ((t.h += e * a * (n ? 2.5 : 1.9) * M * clamp(l / 7, -1, 1)),
    (t.vf = l),
    (c.x += t.vx * a),
    (c.z += t.vz * a),
    t.spin &&
      t.y <= 0 &&
      !t.stunt &&
      ((t.spin *= Math.exp(-14 * a)), Math.abs(t.spin) < 0.02 && (t.spin = 0)),
    (t.g.rotation.y = t.h + (t.spin || 0)),
    (t.y > 0 || t.vy > 0) &&
      ((t.vy -= 26 * a),
      (t.y += t.vy * a),
      t.y <= 0 &&
        ((t.y = 0),
        t.stunt
          ? stuntLand(t, -t.vy)
          : t.vy < -5 && (crash(t, -t.vy, c.x, c.z), sparks(c.x, c.z, 8)),
        (t.vy = 0))),
    (c.y = t.y),
    t.safe > 0 && (t.safe -= a));
  {
    const o = t.y > 0.12 ? clamp(0.022 * -t.vy, -0.24, 0.3) : 0;
    t.g.rotation.x +=
      (o - t.g.rotation.x) * Math.min(1, (t.y > 0.12 ? 5 : 16) * a);
  }
  if (
    ((t.sp = Math.hypot(t.vx, t.vz)),
    (t.sk -= a),
    t.sp > 5 && (h > 3 || (n && t.sp > 8)) && t.sk <= 0)
  ) {
    t.sk = 0.035;
    const o = -i,
      e = r,
      n = c.x - 1.4 * r,
      a = c.z - 1.4 * i,
      s = Math.atan2(t.vx, t.vz);
    (skid(n + 0.85 * o, a + 0.85 * e, s),
      skid(n - 0.85 * o, a - 0.85 * e, s),
      puff(n, 0.4, a, R(), 1 + Math.random(), R(), 0.9, "s", 1.6));
  }
  (t.hp < 40 &&
    Math.random() < 8 * a &&
    puff(c.x + 1.6 * r, 1.3, c.z + 1.6 * i, 0, 2, 0, 0.8, "s", 1.2),
    (t.body.position.x = R() * t.sh * 0.15),
    (t.body.rotation.z = R() * t.sh * 0.1),
    (t.sh = Math.max(0, t.sh - 5 * a)));
}
function carWorld(t) {
  const o = t.g.position,
    e = Math.sin(t.h),
    n = Math.cos(t.h),
    a = t.moto ? 0.78 : 1.3,
    s = t.moto ? 0.55 : 1.15;
  if (!t.moto && t.y < 1)
    for (const a of PROM) {
      const s = (a.v ? o.x : o.z) - a.r;
      if (Math.abs(s) > 10) continue;
      const r = a.v ? o.z : o.x,
        i = 2.1 * Math.abs(a.v ? n : e) + 1.05 * Math.abs(a.v ? e : n);
      for (const [e, n] of [
        [a.a + 1.4, -1],
        [a.b - 1.4, 1],
      ]) {
        const s = (r - e) * n;
        if (s < i && s > -2.2) {
          const s = e + n * i,
            r = a.v ? "z" : "x",
            c = a.v ? "vz" : "vx",
            l = t[c] * n;
          ((o[r] = s),
            l < 0 &&
              ((t[c] -= 1.3 * l * n),
              -l > 5 &&
                (crash(t, -l, o.x, o.z),
                !(-l > 10) ||
                  stuntSafe(t) ||
                  (t.cop && t !== inCar) ||
                  carDmg(t, 3 * (-l - 10)))));
        }
      }
    }
  for (const r of [-a, a]) {
    const a = { x: o.x + e * r, z: o.z + n * r },
      i = a.x,
      c = a.z,
      l = pushN(a, s, t.y);
    if (l) {
      ((o.x += a.x - i), (o.z += a.z - c));
      const e = t.vx * l.x + t.vz * l.z;
      e < 0 &&
        ((t.vx -= 1.4 * e * l.x),
        (t.vz -= 1.4 * e * l.z),
        -e > 5 &&
          (crash(t, -e, a.x, a.z),
          !(-e > 10) ||
            stuntSafe(t) ||
            (t.cop && t !== inCar) ||
            carDmg(t, 3 * (-e - 10))));
    }
  }
}
function carCar() {
  for (let t = 0; t < cars.length; t++)
    for (let o = t + 1; o < cars.length; o++) {
      const e = cars[t],
        n = cars[o],
        a = e.g.position,
        s = n.g.position,
        r = s.x - a.x,
        i = s.z - a.z;
      if (Math.abs(r) > 3 || Math.abs(i) > 3) continue;
      const c = Math.hypot(r, i),
        l = (e.moto ? 0.75 : 1.4) + (n.moto ? 0.75 : 1.4);
      if (c >= l || c < 0.01) continue;
      const f = r / c,
        p = i / c,
        h = l - c,
        d = e.m + n.m;
      ((a.x -= (f * h * n.m) / d),
        (a.z -= (p * h * n.m) / d),
        (s.x += (f * h * e.m) / d),
        (s.z += (p * h * e.m) / d));
      const u = (e.vx - n.vx) * f + (e.vz - n.vz) * p;
      if (
        (u > 4 && (e === inCar || n === inCar) && ((e.byP = tm), (n.byP = tm)),
        u > 0)
      ) {
        const t = (1.4 * u) / (1 / e.m + 1 / n.m);
        if (
          ((e.vx -= (t / e.m) * f),
          (e.vz -= (t / e.m) * p),
          (n.vx += (t / n.m) * f),
          (n.vz += (t / n.m) * p),
          u > 5)
        ) {
          const t = (a.x + s.x) / 2,
            o = (a.z + s.z) / 2;
          if ((crash(e, u, t, o), crash(n, u, t, o), u > 8)) {
            const t = e !== inCar && n !== inCar;
            (stuntSafe(e) || (t && e.cop) || carDmg(e, 2.5 * (u - 8) * n.m),
              stuntSafe(n) || (t && n.cop) || carDmg(n, 2.5 * (u - 8) * e.m));
          }
          if (
            (e.ai && (e.pan = 3),
            n.ai && (n.pan = 3),
            e === inCar || n === inCar)
          ) {
            const t = e === inCar ? n : e;
            t.cop &&
              !t.dead &&
              u > 14 &&
              reportCop(t, t.g.position.x, t.g.position.z);
          }
        }
      }
    }
}
const VC = new THREE.MeshLambertMaterial({ vertexColors: !0 });
function bake(t, o, e) {
  const n = [],
    a = [],
    s = [],
    r = t.children.filter(
      (t) => t.isMesh && !(o && o.includes(t)) && (!e || t.material === e),
    );
  if (r.length < 2) return;
  for (const o of r) {
    o.updateMatrix();
    const e = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    e.applyMatrix4(o.matrix);
    const r = e.attributes.position.array,
      i = o.material.color;
    (n.push(...r), a.push(...e.attributes.normal.array));
    for (let t = 0; t < r.length / 3; t++) s.push(i.r, i.g, i.b);
    (e.dispose(), t.remove(o));
  }
  const i = new THREE.BufferGeometry();
  (i.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)),
    i.setAttribute("normal", new THREE.Float32BufferAttribute(a, 3)),
    e || i.setAttribute("color", new THREE.Float32BufferAttribute(s, 3)),
    t.add(new THREE.Mesh(i, e || VC)));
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
function bowGeo(t, o, e) {
  const n = new THREE.CylinderGeometry(0.001, 0.7071 * t, e, 4);
  return (
    n.rotateY(Math.PI / 4),
    n.rotateX(Math.PI / 2),
    n.scale(1, o / t, 1),
    n
  );
}
function mkBoat(t, o, e, n, a) {
  const s = BT[t],
    r = (a && a.col) || carCols[rnd(0, 12)],
    i = new THREE.Group(),
    c = new THREE.Group(),
    l = new THREE.MeshLambertMaterial({ color: r });
  i.add(c);
  const f = (t, o, e, n, a) => {
    const s = new THREE.Mesh(t, o);
    return (s.position.set(e, n, a), c.add(s), s);
  };
  "lancha" == t
    ? (f(new THREE.BoxGeometry(2.3, 0.6, 3.6), l, 0, 0.2, 0),
      f(bowGeo(2.3, 0.6, 1.8), l, 0, 0.2, 2.7),
      box(2.36, 0.14, 3.5, 16119285, 0, 0.36, 0, c),
      box(1.8, 0.1, 2.7, 9268835, 0, 0.52, -0.3, c),
      box(1.8, 0.46, 0.12, 10474751, 0, 0.76, 0.9, c),
      box(1.5, 0.3, 0.5, 3357252, 0, 0.7, -1.35, c),
      box(0.5, 0.62, 0.4, 2237740, 0, 0.35, -1.95, c))
    : (f(new THREE.BoxGeometry(0.95, 0.45, 1.9), l, 0, 0.17, -0.05),
      f(bowGeo(0.95, 0.45, 0.9), l, 0, 0.17, 1.35),
      box(1.12, 0.16, 1.8, 16119285, 0, 0.02, -0.1, c),
      box(0.5, 0.28, 1.15, 1381659, 0, 0.51, -0.4, c),
      box(0.34, 0.5, 0.34, 3357252, 0, 0.6, 0.42, c),
      box(0.92, 0.1, 0.1, 1118481, 0, 0.88, 0.34, c));
  const p = new THREE.Group();
  c.add(p);
  const h = !(!a || !a.police);
  {
    const o = "lancha" == t ? 0.55 : 0.62,
      e = "lancha" == t ? -0.25 : -0.35,
      n = h ? 1713022 : carCols[rnd(0, 12)];
    (box(0.62, 0.62, 0.36, n, 0, o + 0.34, e, p),
      box(0.38, 0.36, 0.38, 15843965, 0, o + 0.84, e + 0.05, p),
      box(0.42, 0.14, 0.42, h ? 856880 : 2236962, 0, o + 1.05, e + 0.05, p));
    for (const t of [-0.4, 0.4])
      box(0.14, 0.14, 0.66, n, t, o + 0.42, e + 0.34, p);
    box(0.52, 0.2, 0.62, 2503224, 0, o + 0.08, e + 0.2, p);
  }
  const d = Object.assign(
    {
      g: i,
      body: c,
      bm: l,
      rider: p,
      ty: t,
      T: s,
      h: n,
      vx: 0,
      vz: 0,
      vf: 0,
      sp: 0,
      hp: s.hp,
      col0: r,
      ai: !1,
      police: h,
      dead: !1,
      route: null,
      wi: 0,
      stk: 0,
      rev: 0,
      nst: 0,
      sink: 0,
      resp: 0,
      home: { x: o, z: e, h: n },
      hornCd: 0,
      nmCd: 0,
      arm: 0,
      hitCd: 0,
      wkT: 0,
      sht: 2,
      wr: !1,
      out: 0,
      tg: null,
      tgT: 0,
    },
    a,
  );
  if (h) {
    (l.color.set(15921906),
      (d.col0 = 15921906),
      (d.hp = 120),
      box(2.38, 0.16, 2.2, 1127423, 0, 0.19, 0.2, c),
      box(1.5, 0.08, 0.1, 2236962, 0, 1.62, -0.9, c));
    for (const t of [-0.7, 0.7])
      box(0.08, 1.1, 0.08, 2236962, t, 1.05, -0.9, c);
    ((d.lr = box(0.46, 0.24, 0.36, 16716049, -0.4, 1.76, -0.9, c)),
      (d.lb = box(0.46, 0.24, 0.36, 1127423, 0.4, 1.76, -0.9, c)));
  }
  return (
    bake(c, null, l),
    bake(c, [d.lr, d.lb, ...c.children.filter((t) => t.material === l)]),
    bake(p),
    (p.visible = d.ai || h),
    (d.beam = new THREE.Mesh(beamG, beamM)),
    d.beam.position.set(0, 0.3, s.bow + 6.4),
    (d.beam.visible = night > 0.15),
    i.add(d.beam),
    i.position.set(o, WY + 0.12, e),
    (i.rotation.y = n),
    scene.add(i),
    BOATS.push(d),
    d
  );
}
function boatPt(t, o) {
  if (Math.abs(t) > 440 || Math.abs(o) > 440 || !waterWV(t, o)) return !1;
  const e = slopeAt(t, o);
  if (null !== e && e > -0.9) return !1;
  for (const e of bxs(t, o))
    if (
      e.wet &&
      t > e.x0 - 0.15 &&
      t < e.x1 + 0.15 &&
      o > e.z0 - 0.15 &&
      o < e.z1 + 0.15
    )
      return !1;
  return !0;
}
function boatFree(t, o, e, n) {
  const a = t.T,
    s = Math.sin(n),
    r = Math.cos(n),
    i = r,
    c = -s;
  for (const [t, n] of [
    [0, 0],
    [a.bow, 0],
    [0.55 * a.bow, 0.65 * a.w],
    [0.55 * a.bow, 0.65 * -a.w],
    [-a.stern, a.w],
    [-a.stern, -a.w],
    [0, a.w],
    [0, -a.w],
    [-a.stern, 0],
  ])
    if (!boatPt(o + s * t + i * n, e + r * t + c * n)) return !1;
  return !0;
}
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
          ? "🤸 En el aire: joystick = giros y mortales · SPRINT = superman"
          : "🤸 En el aire: A/D = 360 · W/S = mortal · Shift = superman. Suelta antes de caer",
        2600,
      )),
    !0
  );
}
function trickUpdate(t, o) {
  const e = t.tr;
  e.t += o;
  let [n, a] = axis();
  hp <= 0 && (n = a = 0);
  const s = Math.abs(n) > 0.5 ? Math.sign(n) : 0,
    r = Math.abs(a) > 0.5 ? Math.sign(a) : 0,
    i = !(!k.ShiftLeft && !k.ShiftRight);
  (s !== e.lf && (e.lf = 0), r !== e.lr && (e.lr = 0), i || (e.ls = !1));
  const c = (t, n, a) => {
    if (n) return ((e.did = !0), t + n * a * o);
    const s = wrap(t),
      r = t - s;
    return Math.abs(s) < 0.02
      ? r
      : t +
          (Math.abs(t) > 3.45576 && Math.sign(s) !== Math.sign(t)
            ? Math.sign(t)
            : -Math.sign(s)) *
            Math.min(Math.abs(s), 6.5 * o);
  };
  ((e.spin = c(e.spin, r && !e.lr ? -r : 0, 8.6)),
    (e.flip = c(e.flip, s && !e.lf ? s : 0, 8.2)));
  const l = i && !e.ls;
  (l && ((e.did = !0), (e.supT += o)),
    (e.sup += ((l ? 1 : 0) - e.sup) * Math.min(1, 9 * o)));
}
function trickName(t, o) {
  return (t > 2 ? "Triple " : t > 1 ? "Doble " : "") + o;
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
      void (inBoat === t && msg("💦 ¡Aterrizaje chueco!", 1100))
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
      msg("🤸 " + o + " Aterrizaje limpio", 1300),
      (t.tricks = (t.tricks || 0) + 1));
  } else
    o.t > 0.95 &&
      (comboCd("¡Gran vuelo!", 15, 6), (nitro = Math.min(100, nitro + 8)));
}
function driveBoat(t, o, e, n, a, s) {
  const r = t.g.position,
    i = t.T;
  let c = Math.sin(t.h),
    l = Math.cos(t.h),
    f = t.vx * c + t.vz * l,
    p = -t.vx * l + t.vz * c;
  t.air && ((o = 0), (e = 0), (n = !1), (a = !1));
  const h = (a ? 1.34 * i.max : i.max) * Math.max(1, t.pw || 1);
  if (o > 0)
    if (f > h) f -= (f - h) * Math.min(1, 0.9 * s);
    else {
      const e = clamp(f / h, 0, 1);
      f = Math.min(
        h,
        f +
          o *
            i.acc *
            (a ? 1.5 : 1) *
            (t.pw || 1) *
            (0.75 + 0.25 * clamp(f / 6, 0, 1)) *
            (1 - 0.8 * Math.pow(e, 2.2)) *
            s,
      );
    }
  else
    o < 0
      ? (f += o * (f > 1 ? 17 : 6) * s)
      : t.air
        ? (f *= Math.exp(-0.1 * s))
        : ((f *= Math.exp(-0.3 * s)),
          (f -= Math.sign(f) * Math.min(Math.abs(f), 1.1 * s)));
  (n && (f -= Math.sign(f) * Math.min(Math.abs(f), 15 * s)),
    (f = clamp(f, -8, 42)),
    (p *= Math.exp((t.air ? -0.6 : -2.4) * s)));
  const d = clamp(Math.abs(f) / 6, o || n ? 0.38 : 0, 1) * (f < -0.5 ? -1 : 1),
    u =
      t.h +
      e * s * i.turn * d * (n ? 1.4 : 1 / (1 + 0.022 * Math.max(0, f - 14)));
  (!e || (!boatFree(t, r.x, r.z, u) && boatFree(t, r.x, r.z, t.h)) || (t.h = u),
    (c = Math.sin(t.h)),
    (l = Math.cos(t.h)),
    (t.vx = c * f - l * p),
    (t.vz = l * f + c * p));
  const m = boatFree(t, r.x, r.z, t.h),
    x = Math.max(1, Math.ceil((Math.hypot(t.vx, t.vz) * s) / 0.4));
  let M = 0;
  for (let o = 0; o < x; o++) {
    const o = (t.vx * s) / x,
      e = (t.vz * s) / x;
    (o &&
      (!m || boatFree(t, r.x + o, r.z, t.h)
        ? (m || waterWV(r.x + o, r.z)) && (r.x += o)
        : ((M = Math.max(M, Math.abs(t.vx))), (t.vx *= -0.28))),
      e &&
        (!m || boatFree(t, r.x, r.z + e, t.h)
          ? (m || waterWV(r.x, r.z + e)) && (r.z += e)
          : ((M = Math.max(M, Math.abs(t.vz))), (t.vz *= -0.28))));
  }
  if (!boatFree(t, r.x, r.z, t.h)) {
    let t = 0,
      o = 0;
    for (let e = 0; e < 8; e++) {
      const n = Math.sin(0.785 * e),
        a = Math.cos(0.785 * e);
      boatPt(r.x + 3.2 * n, r.z + 3.2 * a) && ((t += n), (o += a));
    }
    const e = Math.hypot(t, o);
    if (e > 0.1) {
      const n = r.x + (t / e) * 3 * s,
        a = r.z + (o / e) * 3 * s;
      waterWV(n, a) && ((r.x = n), (r.z = a));
    }
  }
  (M > 7 &&
    (sfxSplash(0.4),
    spray(r.x + c * i.bow, r.z + l * i.bow, 10, 4, 4),
    t === inBoat &&
      ((shake = Math.max(shake, M / 18)),
      M > 12 &&
        (boatDmg(t, 1.6 * (M - 12)),
        M > 17 && hp > 0 && hurt(1.2 * (M - 17))))),
    (t.sp = Math.hypot(t.vx, t.vz)),
    (t.vf = f));
  let y =
      -Math.min(0.13, 0.0052 * Math.max(0, f)) +
      0.014 * Math.sin(2.1 * tm + r.z),
    g = 0,
    b = -e * Math.min(0.16, 0.008 * t.sp) + 0.02 * Math.sin(1.7 * tm + r.x);
  if (t.air) {
    (trickUpdate(t, s), (t.avy -= 19 * s), (t.ay += t.avy * s));
    const o = t.tr;
    ((y = o.flip + clamp(0.025 * -t.avy, -0.22, 0.22) + 0.28 * o.sup),
      (g = o.spin),
      (b = o.sup * Math.sin(3 * o.t) * 0.12),
      t.ay <= 0 && t.avy < 0 && (landBoat(t), (y = 0.18), (g = 0)));
  } else
    t.wob > 0 &&
      ((t.wob -= s), (b += 0.3 * Math.sin(26 * t.wob) * Math.max(0, t.wob)));
  if (
    ((t.g.rotation.y = t.h),
    (r.y =
      WY +
      0.12 +
      waveH(r.x, r.z, tm) +
      Math.min(0.14, 0.006 * t.sp) +
      (t.ay || 0) +
      rampRide(t, s) +
      Math.sin(Math.min(6.28, Math.abs(y)) / 2) * (t.air ? 0.35 : 0)),
    t.body.rotation.set(y, g, b, "YXZ"),
    t.air &&
      t.sp > 3 &&
      Math.random() < 14 * s &&
      t.ay < 1 &&
      spray(r.x - Math.sin(t.h), r.z - Math.cos(t.h), 1, 1, 2),
    (t.wkT -= s),
    !t.air &&
      t.sp > 3 &&
      t.wkT <= 0 &&
      Math.hypot(r.x - cam.position.x, r.z - cam.position.z) < 170)
  ) {
    t.wkT = 0.08;
    const o = r.x - c * (i.stern + 0.5),
      e = r.z - l * (i.stern + 0.5);
    if (
      (wake(o, e, t.h, 1.4 * i.w, 1.3 + 0.07 * t.sp, 0.75 + 0.02 * t.sp, 2.4),
      t.sp > 11)
    ) {
      spray(o, e, 2, 2.5, 2.5);
      const t = r.x + c * i.bow * 0.5,
        n = r.z + l * i.bow * 0.5;
      (spray(t + l * i.w, n - c * i.w, 1, 2, 2),
        spray(t - l * i.w, n + c * i.w, 1, 2, 2));
    }
  }
  !t.dead &&
    t.hp < 0.4 * i.hp &&
    Math.random() < 7 * s &&
    puff(r.x - 1.4 * c, r.y + 1, r.z - 1.4 * l, 0, 2, 0, 0.8, "s", 1.2);
}
function boatDmg(t, o) {
  if (t.dead || (CHEAT.on && t === inBoat)) return;
  if (((t.hp -= o), t.hp > 0)) return;
  ((t.hp = 0),
    (t.dead = !0),
    (t.air = !1),
    (t.ay = 0),
    (t.tr = null),
    (t.wasPol = t.police || !!t.police0),
    t.route && (t.parkR = t.route),
    (t.sink = 3),
    (t.rider.visible = !1),
    (t.beam.visible = !1),
    t.lr && (t.lr.visible = t.lb.visible = !1),
    t.bm.color.set(1842204));
  const e = t.g.position;
  if (
    (t === inBoat &&
      ((inBoat = null),
      (player.visible = !0),
      resetPS(0),
      player.position.set(e.x, WY, e.z),
      startSwim(10),
      msg("¡La lancha se hunde! Nada a la orilla", 2400),
      hurt(18)),
    t.police)
  ) {
    const o = 200 * Math.max(1, stars);
    ((money += o),
      playerDid(t) && reportCop(t, e.x, e.z),
      flt("Lancha policial hundida +$" + o, e.x, 3, e.z, "#7dff8a"));
  }
  (boom(e.x, e.z, t), spray(e.x, e.z, 26, 7, 7), sfxSplash(1));
}
function boardBoat(t, o) {
  const e = t.g.position;
  (t.police && report("copcar", e.x, e.z),
    (t.ai || t.police) &&
      (msg(
        t.police ? "¡Robaste una lancha policial!" : "¡Embarcación robada!",
        1600,
      ),
      spray(e.x + 2.4 * Math.cos(t.h), e.z - 2.4 * Math.sin(t.h), 14, 3, 4),
      sfxSplash(0.6),
      flt(
        t.police
          ? "¡Agente al agua!"
          : ["¡Eh, mi lancha!", "¡Socorro!", "¡Pirata!"][rnd(0, 3)],
        e.x + 2.4 * Math.cos(t.h),
        1.5,
        e.z - 2.4 * Math.sin(t.h),
        "#ffb04d",
      )),
    t.police && (t.police0 = !0),
    t.route && (t.parkR = t.route),
    (t.ai = !1),
    (t.police = !1),
    (t.route = null),
    (t.rider.visible = !1),
    t.lr && (t.lr.visible = t.lb.visible = !1),
    resetPS(0),
    (inBoat = t),
    (btOn = !1),
    (camA = t.h),
    (t.air = !1),
    (t.ay = 0),
    (t.tr = null),
    (t.hop = !1),
    tone(160, 420, 0.18, "square", 0.04),
    o && comboCd("¡Abordaje aéreo!", 40, 6),
    seatPlayer(t));
}
const _sv = new THREE.Vector3(),
  _sq = new THREE.Quaternion(),
  _sq2 = new THREE.Quaternion(),
  _se = new THREE.Euler();
function seatPlayer(t) {
  t.g.position;
  const o = "moto" == t.ty,
    e = player.userData,
    n = (Math.sin(t.h), Math.cos(t.h), o ? -0.45 : -0.3);
  ((player.visible = !0),
    (t.body.rotation.order = "YXZ"),
    t.g.updateWorldMatrix(!1, !1),
    t.body.updateWorldMatrix(!1, !1));
  const a = t.tr ? t.tr.sup : 0;
  if (
    (_sv
      .set(0, (o ? -0.36 : -0.5) + 1.15 * a, n - 0.9 * a)
      .applyMatrix4(t.body.matrixWorld),
    player.position.copy(_sv),
    _sq.setFromRotationMatrix(t.body.matrixWorld),
    _se.set((o ? 0.12 : 0) + 1 * a, 0, 0),
    player.quaternion.copy(_sq).multiply(_sq2.setFromEuler(_se)),
    player.scale.set(1, 1, 1),
    (face = t.h),
    (e.lL.rotation.x = e.lR.rotation.x = -1.42),
    e.aL.rotation.set(-1.2, 0, 0),
    e.aR.rotation.set(-1.2, 0, 0),
    (gun.visible = !1),
    a > 0.05
      ? ((e.lL.rotation.x = 1.9 * a - 1.42),
        (e.lR.rotation.x = 1.7 * a - 1.42),
        e.aL.rotation.set(-1.2 - 1.2 * a, 0, 0),
        e.aR.rotation.set(-1.2 - 1.2 * a, 0, 0))
      : t.air && (e.lL.rotation.x = e.lR.rotation.x = -1.05),
    e.tL)
  ) {
    const o = 0.3 + Math.min(1, t.sp / 22);
    ((e.tL.rotation.x = e.tR.rotation.x = o),
      (e.tL2.rotation.x = e.tR2.rotation.x =
        0.4 * o + 0.12 * Math.sin(11 * tm)));
  }
}
function exitBoat() {
  if (inBoat.air) return void msg("¡Espera a tocar el agua!", 700);
  const t = inBoat,
    o = t.g.position;
  ((inBoat = null), player.quaternion.identity(), resetPS(0));
  const e = climbTarget(o.x, o.z, t.h + Math.PI / 2, 5.6);
  if (e) return (player.position.set(o.x, o.y + 0.5, o.z), void startClimb(e));
  const n = Math.cos(t.h),
    a = -Math.sin(t.h),
    s = t.T.w + 1;
  let r = o.x,
    i = o.z;
  for (const [e, c, l] of [
    [n, a, s],
    [-n, -a, s],
    [-Math.sin(t.h), -Math.cos(t.h), t.T.stern + 1.2],
    [Math.sin(t.h), Math.cos(t.h), t.T.bow + 1],
  ]) {
    const t = o.x + e * l,
      n = o.z + c * l;
    if (waterWV(t, n) && !overlaps(t, n, 0.65, WY)) {
      ((r = t), (i = n));
      break;
    }
  }
  (player.position.set(r, WY, i), (face = t.h), (PS.jumped = !1), startSwim(6));
  const c = slopeAt(r, i);
  null !== c && c > -0.8 && standUp(c);
}
const KICK = [],
  SWELL = [];
function rampRide(t, o) {
  const e = t.g.position;
  let n = 0;
  if (!t.air)
    for (const o of KICK) {
      const a = e.x - o.x,
        s = e.z - o.z,
        r = a * Math.sin(o.h) + s * Math.cos(o.h),
        i = a * Math.cos(o.h) - s * Math.sin(o.h);
      if (
        Math.abs(i) < 2.5 &&
        r > -2.8 &&
        r < 3 &&
        Math.abs(wrap(t.h - o.h)) < 0.75
      ) {
        n = 1.65 * clamp((r + 2.8) / 4.6, 0, 1);
        break;
      }
    }
  return (
    (t.lift = n > (t.lift || 0) ? n : Math.max(n, (t.lift || 0) - 5 * o)),
    t.lift
  );
}
function kickCheck(t) {
  const o = t.g.position,
    e = t.vf;
  if (!(e < 9.5 || tm < (t.airCd || 0))) {
    for (const n of KICK) {
      const a = o.x - n.x,
        s = o.z - n.z,
        r = a * Math.sin(n.h) + s * Math.cos(n.h),
        i = a * Math.cos(n.h) - s * Math.sin(n.h);
      if (
        Math.abs(i) < 2.5 &&
        r > 0.7 &&
        r < 3.4 &&
        Math.abs(wrap(t.h - n.h)) < 0.75
      ) {
        const a = t.lift || 0;
        return void (
          launchBoat(t, 7.9 + 0.215 * e, "rampa") &&
          (rampDone("k" + KICK.indexOf(n)),
          (t.ay = Math.max(t.ay, a)),
          (t.lift = 0),
          flt("¡Rampa!", o.x, 2, o.z, "#45fff0"))
        );
      }
    }
    for (const n of SWELL) {
      if (n.k < 0.6) continue;
      const a = o.z - n.z,
        s = o.x - n.x;
      if (
        Math.abs(s) < 0.46 * n.len &&
        Math.abs(a) < 1.5 &&
        Math.abs(Math.cos(t.h)) > 0.45
      )
        return void (
          launchBoat(t, (6 + 0.23 * e) * n.k, "ola") &&
          flt("¡Ola grande!", o.x, 2, o.z, "#9ff6ff")
        );
    }
    if (e > 13)
      for (const n of BOATS) {
        if (n === t || n.dead || n.sp < 7) continue;
        const a = n.g.position.x - o.x,
          s = n.g.position.z - o.z;
        if (Math.abs(a) > 16 || Math.abs(s) > 16) continue;
        const r = Math.sin(n.h),
          i = Math.cos(n.h),
          c = a * r + s * i,
          l = a * i - s * r;
        if (
          c > 3.5 &&
          c < 13 &&
          Math.abs(l) > 0.6 &&
          Math.abs(l) < 2.6 + 0.12 * c &&
          Math.abs(Math.sin(t.h - n.h)) > 0.4
        )
          return void (
            launchBoat(t, 5.1 + 0.17 * e, "estela") &&
            flt("¡Salto de estela!", o.x, 2, o.z, "#9ff6ff")
          );
      }
  }
}
function wedgeGeo(t, o, e) {
  const n = t / 2,
    a = e / 2,
    s = [
      [-n, 0, -a],
      [n, 0, -a],
      [n, 0, a],
      [-n, 0, a],
      [-n, o, a],
      [n, o, a],
    ],
    r = [
      [0, 5, 1],
      [0, 4, 5],
      [3, 2, 5],
      [3, 5, 4],
      [0, 3, 4],
      [1, 5, 2],
      [0, 1, 2],
      [0, 2, 3],
    ],
    i = [];
  for (const t of r) for (const o of t) i.push(...s[o]);
  const c = new THREE.BufferGeometry();
  return (
    c.setAttribute("position", new THREE.Float32BufferAttribute(i, 3)),
    c.computeVertexNormals(),
    c
  );
}
const KY = -1.04;
function mkKicker(t, o, e) {
  const n = new THREE.Group(),
    a = Math.atan2(1.55, 4.6),
    s = new THREE.Mesh(
      wedgeGeo(4.4, 1.55, 4.6),
      new THREE.MeshLambertMaterial({
        color: 16742943,
        side: THREE.DoubleSide,
      }),
    );
  ((s.position.y = -0.12), n.add(s));
  for (const t of [-1.3, 0.1, 1.5])
    box(
      4.42,
      0.05,
      0.45,
      16777215,
      0,
      (1.55 * (t + 2.3)) / 4.6 - 0.1 + 0.04,
      t,
      n,
    ).rotation.x = -a;
  for (const t of [-2.45, 2.45])
    (box(0.5, 0.5, 5, 3490127, t, -0.02, 0, n),
      box(0.1, 1.7, 0.1, 15658734, t, 1, -2.2, n),
      box(0.55, 0.36, 0.06, 4587504, t + (t > 0 ? -0.3 : 0.3), 1.65, -2.2, n));
  for (const t of [-2.45, 2.45])
    (box(0.85, 0.34, 5.4, 2239029, t, -0.24, 0, n),
      box(0.87, 0.07, 5.42, 4587504, t, -0.12, 0, n));
  (bake(n, [s]),
    n.position.set(t, KY, o),
    (n.rotation.y = e),
    scene.add(n),
    KICK.push({ x: t, z: o, h: e, g: n }));
}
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
const swellM = ns(
  new THREE.MeshLambertMaterial({ vertexColors: !0, side: THREE.DoubleSide }),
);
function swellGeo(t) {
  const o = [],
    e = [],
    n = [],
    a = new THREE.Color(3112132),
    s = new THREE.Color(15661823),
    r = new THREE.Color(5684440);
  for (let n = 0; n <= 14; n++) {
    const i = (n / 14) * 2 - 1,
      c = Math.max(0, 1 - i * i * i * i);
    for (let l = 0; l <= 8; l++) {
      const f = (l / 8) * 2 - 1,
        p =
          1.25 *
          c *
          Math.pow(Math.cos((f * Math.PI) / 2), 2) *
          (f < 0 ? 1 : 0.92);
      o.push((i * t) / 2, p - 0.04, 2.5 * f + (f < 0 ? -0.25 * p : 0));
      const h = 3 == l || (4 == l && n % 3 == 0) ? s : 2 == l || 4 == l ? r : a;
      e.push(h.r, h.g, h.b);
    }
  }
  for (let t = 0; t < 14; t++)
    for (let o = 0; o < 8; o++) {
      const e = 9 * t + o,
        a = e + 8 + 1;
      n.push(e, e + 1, a, a, e + 1, a + 1);
    }
  const i = new THREE.BufferGeometry();
  return (
    i.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)),
    i.setAttribute("color", new THREE.Float32BufferAttribute(e, 3)),
    i.setIndex(n),
    i.computeVertexNormals(),
    i
  );
}
function swellUpdate(t) {
  for (const t of KICK) t.g.position.y = KY + 0.6 * waveH(t.x, t.z, tm);
  for (const o of SWELL) {
    o.ph = (o.ph + t * (0.062 + 0.04 * seaAmp)) % 1;
    const e = northEdge(o.x) + 74,
      n = northEdge(o.x) + 22;
    ((o.z = e + (n - e) * o.ph),
      (o.k =
        Math.max(0, Math.min(1, Math.min(o.ph / 0.14, (1 - o.ph) / 0.2))) *
        (0.9 + 1.4 * seaAmp)),
      o.m.position.set(o.x, WY, o.z),
      (o.m.scale.y = Math.max(0.001, o.k)),
      (o.m.visible =
        o.k > 0.03 &&
        Math.hypot(o.x - cam.position.x, o.z - cam.position.z) < 260),
      o.m.visible &&
        o.k > 0.5 &&
        Math.random() < 9 * t &&
        spray(o.x + R() * o.len * 0.8, o.z - 0.8, 2, 1.5, 1.6));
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
function steerTo(t, o, e) {
  return wrap(Math.atan2(o - t.g.position.x, e - t.g.position.z) - t.h);
}
function aiBoat(t, o, e) {
  const n = t.g.position,
    a = t.route[t.wi];
  Math.hypot(a[0] - n.x, a[1] - n.z) < 8 &&
    ((t.wi = (t.wi + 1) % t.route.length), (t.nst = 0));
  let s = steerTo(t, a[0], a[1]),
    r = t.tv;
  const i = Math.sin(t.h),
    c = Math.cos(t.h);
  t.hornCd -= o;
  for (const o of BOATS) {
    if (o === t || o.dead) continue;
    const e = o.g.position.x - n.x,
      a = o.g.position.z - n.z,
      l = e * i + a * c,
      f = e * c - a * i;
    l > 0 &&
      l < 13 &&
      Math.abs(f) < 3.6 &&
      ((s += f > 0 ? -0.8 : 0.8), (r = Math.min(r, l < 7 ? 3 : 8)));
  }
  if (PS.swim && hp > 0) {
    const o = e.x - n.x,
      a = e.z - n.z,
      l = o * i + a * c,
      f = o * c - a * i;
    l > 0 &&
      l < 22 &&
      Math.abs(f) < 4 &&
      (t.hornCd <= 0 && ((t.hornCd = 5), sfxHorn()),
      (r = Math.min(r, 9)),
      (s += f > 0 ? -0.25 : 0.25));
  }
  if (t.rev > 0)
    return (
      (t.rev -= o),
      void driveBoat(t, -1, -clamp(2 * s, -1, 1), !1, !1, o)
    );
  if (
    (Math.abs(s) > 1.2 && (r = Math.min(r, 6)),
    driveBoat(t, t.vf < r ? 1 : 0, clamp(2.2 * s, -1, 1), t.vf > r + 3, !1, o),
    (t.stk = t.sp < 1.6 ? t.stk + o : 0),
    t.stk > 2 && ((t.stk = 0), (t.rev = 1.1), t.nst++, t.nst >= 3))
  ) {
    t.nst = 0;
    const o = Math.hypot(n.x - e.x, n.z - e.z) > 90,
      a = t.route[t.wi];
    if (o) {
      ((n.x = a[0]), (n.z = a[1]));
      const o = t.route[(t.wi + 1) % t.route.length];
      ((t.h = Math.atan2(o[0] - a[0], o[1] - a[1])),
        (t.vx = t.vz = 0),
        (t.rev = 0));
    }
    t.wi = (t.wi + 1) % t.route.length;
  }
}
function copBoat(t, o, e) {
  const n = t.g.position,
    a = Math.floor(6 * tm) % 2;
  if (((t.lr.visible = !!a), (t.lb.visible = !a), 0 == stars))
    return void driveBoat(t, 0.3, 0, !1, !1, o);
  if (
    ((t.tgT -= o),
    (t.tgT <= 0 || !t.tg) &&
      ((t.tgT = 0.7), (t.tg = { x: e.x, z: e.z }), !waterWV(e.x, e.z)))
  ) {
    let o = 1e9;
    for (let a = 6; a <= 42; a += 4)
      for (let s = 0; s < 16; s++) {
        const r = e.x + Math.sin(0.3927 * s) * a,
          i = e.z + Math.cos(0.3927 * s) * a;
        if (boatPt(r, i)) {
          const e = a + 0.15 * Math.hypot(r - n.x, i - n.z);
          e < o && ((o = e), (t.tg = { x: r, z: i }));
        }
      }
  }
  const s = Math.hypot(t.tg.x - n.x, t.tg.z - n.z),
    r = Math.hypot(e.x - n.x, e.z - n.z) || 1;
  let i = steerTo(t, t.tg.x, t.tg.z);
  const c = t.h + i;
  if (s > 8)
    for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
      const e = c + o,
        a = Math.sin(e),
        s = Math.cos(e);
      if (
        boatPt(n.x + 6 * a, n.z + 6 * s) &&
        boatPt(n.x + 11 * a, n.z + 11 * s)
      ) {
        i = wrap(e - t.h);
        break;
      }
    }
  if (t.rev > 0)
    ((t.rev -= o), driveBoat(t, -1, -clamp(2 * i, -1, 1), !1, !1, o));
  else {
    const e = s < 9 ? (PS.swim ? 3 : 5) : s < 22 ? 11 : 14 + 2 * stars;
    ((t.pw = 0.9 + 0.07 * stars),
      driveBoat(
        t,
        t.vf < e && s > 5 ? 1 : 0,
        clamp(2.4 * i, -1, 1),
        t.vf > e + 4 || s < 5,
        !1,
        o,
      ));
  }
  if (
    ((t.stk = t.sp < 1.5 && s > 14 ? t.stk + o : 0),
    t.stk > 1.4 && ((t.stk = 0), (t.rev = 1)),
    (t.sht -= o),
    t.sht < 0.5)
  )
    if (
      r < 36 &&
      hp > 0 &&
      rayWall(
        n.x,
        n.z,
        (e.x - n.x) / r,
        (e.z - n.z) / r,
        r,
        0.9,
        (e.y || 0) + 2,
      ) >=
        r - 0.5
    )
      if (t.sht > 0)
        (warn(n.x, 2.4, n.z),
          t.wr || ((t.wr = !0), tone(1500, 1500, 0.05, "square", 0.014)));
      else {
        ((t.wr = !1), (t.sht = [0, 3, 2.8, 2, 1.6, 1.3][stars]));
        const o = evade([0, 0.05, 0.1, 0.22, 0.3, 0.4][stars]),
          a = o ? 1.5 : 7;
        (tracer(
          n.x,
          n.z,
          e.x + R() * a,
          e.z + R() * a,
          16738922,
          0.9,
          (e.y || 0) + (PS.swim ? 1.6 : 2),
        ),
          sfxFoe(n.x, n.z),
          o && (hurt(3 + stars, n.x, n.z), inBoat && boatDmg(inBoat, 3)));
      }
    else ((t.sht = 0.5), (t.wr = !1));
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
        msg("🚤 ¡Lancha policial a la vista!", 1800),
        !0
      );
  }
  return !1;
}
function waterNear(t) {
  if (PS.swim || inBoat) return !0;
  for (const o of [9, 18, 28])
    for (let e = 0; e < 8; e++)
      if (water(t.x + Math.sin(0.785 * e) * o, t.z + Math.cos(0.785 * e) * o))
        return !0;
  return !1;
}
function boatsUpdate(t, o, e, n) {
  for (let a = BOATS.length - 1; a >= 0; a--) {
    const s = BOATS[a],
      r = s.g.position;
    if (s.dead)
      if (s.sink > 0)
        ((s.sink -= t),
          (r.y -= 0.8 * t),
          (s.body.rotation.x -= 0.35 * t),
          Math.random() < 10 * t &&
            spray(r.x + 2 * R(), r.z + 2 * R(), 2, 1, 2),
          s.sink <= 0 && ((s.g.visible = !1), (s.resp = s.route ? 25 : 40)));
      else {
        if (((s.resp -= t), s.wasPol)) {
          (scene.remove(s.g), BOATS.splice(a, 1));
          continue;
        }
        s.resp <= 0 &&
          Math.hypot(s.home.x - e.x, s.home.z - e.z) > 60 &&
          (r.set(s.home.x, WY + 0.12, s.home.z),
          (s.h = s.home.h),
          (s.g.rotation.y = s.h),
          s.body.rotation.set(0, 0, 0),
          (s.vx = s.vz = s.sp = 0),
          (s.hp = s.T.hp),
          (s.dead = !1),
          s.bm.color.setHex(s.col0),
          (s.g.visible = !0),
          s.parkR && ((s.route = s.parkR), (s.ai = !0), (s.wi = 0)),
          (s.rider.visible = s.ai));
      }
    else {
      if (s === inBoat) {
        const [o, e] = axis(),
          a = n && (k.ShiftLeft || k.ShiftRight) && nitro > 0 && o > 0;
        (a
          ? ((nitro = Math.max(0, nitro - 30 * t)),
            (nsT -= t),
            nsT <= 0 &&
              ((nsT = 0.12),
              snd(150 + 50 * Math.random(), 0.1, "sawtooth", 0.035)))
          : (nitro = Math.min(100, nitro + (PROG.unlock.nitro ? 9.6 : 6) * t)),
          s.hop &&
            ((s.hop = !1),
            n &&
              !s.air &&
              s.vf > 9 &&
              tm > (s.hopCd || 0) &&
              launchBoat(s, a ? 8.9 : 7.8, "salto") &&
              (s.hopCd = tm + 1.5)),
          driveBoat(
            s,
            n ? o : 0,
            n ? -e : 0,
            n && k.Space && s.vf <= 9 && !(tm < (s.hopCd || 0)),
            a,
            t,
          ),
          inBoat === s &&
            (s.air || kickCheck(s),
            seatPlayer(s),
            dragT <= 0 &&
              s.sp > 2 &&
              s.vf > 0 &&
              (camA += wrap(s.h - camA) * Math.min(1, 2 * t))));
      } else
        s.police
          ? copBoat(s, t, e)
          : s.ai && s.route
            ? aiBoat(s, t, e)
            : (s.sp > 0.15 ||
                Math.hypot(r.x - cam.position.x, r.z - cam.position.z) < 150) &&
              driveBoat(s, 0, 0, s.sp < 3, !1, t);
      if (
        ((s.g.visible =
          Math.hypot(r.x - cam.position.x, r.z - cam.position.z) < 230),
        (s.nmCd -= o),
        (s.hitCd -= o),
        PS.swim && n && hp > 0 && !inBoat)
      ) {
        const t = player.position,
          e = Math.sin(s.h),
          n = Math.cos(s.h),
          a = t.x - r.x,
          i = t.z - r.z,
          c = clamp(a * e + i * n, 0.4 - s.T.stern, s.T.bow - 0.9),
          l = a - e * c,
          f = i - n * c,
          p = Math.hypot(l, f) || 0.01,
          h = s.T.w + 0.65,
          d = s.vx * a + s.vz * i;
        if (
          (s.sp > 7 &&
            s.nmCd <= 0 &&
            p >= h + 0.2 &&
            p < h + 2.6 &&
            d > 0 &&
            Math.hypot(a, i) < 7 &&
            (s.arm = 0.9),
          s.arm > 0 &&
            ((s.arm -= o),
            p < h
              ? (s.arm = 0)
              : d <= 0 &&
                ((s.arm = 0),
                (s.nmCd = 6),
                (stamina = Math.min(100, stamina + 10)),
                comboCd("¡Esquive acuático!", 20, 4))),
          p < h)
        ) {
          s.sp > 5 &&
            s.hitCd <= 0 &&
            ((s.hitCd = 1.2),
            spray(t.x, t.z, 14, 4, 5),
            sfxSplash(0.7),
            hurt(Math.round(0.9 * s.sp), r.x, r.z),
            (PS.vx += (l / p) * 7),
            (PS.vz += (f / p) * 7));
          const o = t.x + (l / p) * (h - p),
            e = t.z + (f / p) * (h - p);
          waterWV(o, e) && !overlaps(o, e, 0.55, WY)
            ? ((t.x = o), (t.z = e))
            : s !== inBoat && ((s.vx *= 0.5), (s.vz *= 0.5));
        }
      }
      if (s.police)
        if (0 == stars) {
          if (((s.out += t), s.out > 6)) {
            (scene.remove(s.g), BOATS.splice(a, 1));
            continue;
          }
        } else
          ((s.out = 0),
            Math.hypot(r.x - e.x, r.z - e.z) > 260 &&
              (scene.remove(s.g), BOATS.splice(a, 1)));
    }
  }
  for (let t = 0; t < BOATS.length; t++)
    for (let o = t + 1; o < BOATS.length; o++) {
      const e = BOATS[t],
        n = BOATS[o];
      if (e.dead || n.dead) continue;
      const a = e.g.position,
        s = n.g.position,
        r = s.x - a.x,
        i = s.z - a.z,
        c = e.T.r + n.T.r;
      if (Math.abs(r) > c || Math.abs(i) > c) continue;
      const l = Math.hypot(r, i);
      if (l >= c || l < 0.01) continue;
      if ((e.ay || 0) > 1.3 || (n.ay || 0) > 1.3) continue;
      const f = r / l,
        p = i / l,
        h = (c - l) / 2;
      (boatFree(e, a.x - f * h, a.z - p * h, e.h) &&
        ((a.x -= f * h), (a.z -= p * h)),
        boatFree(n, s.x + f * h, s.z + p * h, n.h) &&
          ((s.x += f * h), (s.z += p * h)));
      const d = (e.vx - n.vx) * f + (e.vz - n.vz) * p;
      if (d > 0) {
        const t = 0.7 * d;
        ((e.vx -= t * f),
          (e.vz -= t * p),
          (n.vx += t * f),
          (n.vz += t * p),
          d > 8 &&
            (sfxSplash(0.6),
            sparks((a.x + s.x) / 2, (a.z + s.z) / 2, 6),
            boatDmg(e, 2 * (d - 8)),
            boatDmg(n, 2 * (d - 8)),
            (e !== inBoat && n !== inBoat) ||
              (shake = Math.max(shake, d / 18))));
      }
    }
  if (((pbT -= t), stars >= 3 && n && pbT <= 0)) {
    let t = 0;
    for (const o of BOATS) o.police && !o.dead && t++;
    ((pbT = 1.5),
      t < Math.min(3, stars - 2) &&
        waterNear(e) &&
        (pbT = spawnCopBoat(e) ? 5 : 1.5));
  }
}
function lanePt(t, o, e) {
  const n = edgeAt(t, o > 0 ? e : t.len - e),
    a = n.tx * o,
    s = n.tz * o;
  return { x: n.x - 3.5 * s, z: n.z + 3.5 * a, tx: a, tz: s };
}
function trimOf(t, o) {
  return Math.min(
    "rb" == t.type ? 15.5 : "ring" == t.type ? 12 : 9.5,
    0.46 * o.len,
  );
}
function endNd(t) {
  return t.dir > 0 ? t.e.b : t.e.a;
}
function bez(t, o, e, n) {
  const a = Math.hypot(e.x - o.x, e.z - o.z),
    s = 0.4 * a,
    r = o.x + o.tx * s,
    i = o.z + o.tz * s,
    c = e.x - e.tx * s,
    l = e.z - e.tz * s,
    f = Math.max(2, Math.ceil(a / 2.4));
  for (let a = 1; a <= f; a++) {
    const s = a / f,
      p = 1 - s;
    t.way.push({
      x:
        p * p * p * o.x +
        3 * p * p * s * r +
        3 * p * s * s * c +
        s * s * s * e.x,
      z:
        p * p * p * o.z +
        3 * p * p * s * i +
        3 * p * s * s * l +
        s * s * s * e.z,
      v: n,
      b: null,
    });
  }
}
function laneSeg(t, o) {
  const e = t.lane,
    n = e.e,
    a = endNd(e),
    s = trimOf(a, n),
    r = n.len - s;
  for (let s = o; s < r - 0.5; s += 3) {
    const o = lanePt(n, e.dir, s),
      i = lanePt(n, e.dir, r);
    t.way.push({
      x: o.x,
      z: o.z,
      v: t.tv,
      b: a,
      ax: Math.abs(i.tx) > Math.abs(i.tz) ? "x" : "z",
    });
  }
  const i = lanePt(n, e.dir, r);
  t.way.push({
    x: i.x,
    z: i.z,
    v: t.tv,
    b: a,
    ax: Math.abs(i.tx) > Math.abs(i.tz) ? "x" : "z",
  });
  let c = null;
  if ("rb" != a.type) {
    const t = [];
    let o = 0;
    for (const e of a.out) {
      if (e.e === n) continue;
      const a = lanePt(
          e.e,
          e.dir,
          Math.min(trimOf(e.dir > 0 ? e.e.a : e.e.b, e.e), 0.46 * e.e.len),
        ),
        s = a.tx * i.tx + a.tz * i.tz;
      if (s < -0.5) continue;
      const r = s > 0.8 ? 2.6 : 1;
      (t.push({ e: e.e, dir: e.dir, w: r, dt2: s }), (o += r));
    }
    if (t.length) {
      let e = Math.random() * o;
      for (const o of t)
        if (((e -= o.w), e <= 0)) {
          c = o;
          break;
        }
      c = c || t[0];
    }
  }
  c || (c = { e: n, dir: -e.dir, dt2: -1 });
  const l = trimOf(c.dir > 0 ? c.e.a : c.e.b, c.e),
    f = lanePt(c.e, c.dir, l);
  if ("rb" == a.type) {
    const o = Math.atan2(-i.tz, -i.tx),
      e = o - 0.85,
      n = o + 0.85 - 6.28318,
      s = (t) => ({
        x: a.x + 8.8 * Math.cos(t),
        z: a.z + 8.8 * Math.sin(t),
        tx: Math.sin(t),
        tz: -Math.cos(t),
      });
    bez(t, i, s(e), 9.5);
    for (let o = e - 0.27; o > n + 0.12; o -= 0.27) {
      const e = s(o);
      t.way.push({ x: e.x, z: e.z, v: 9.5, b: null, rb: a });
    }
    const r = s(n);
    (t.way.push({ x: r.x, z: r.z, v: 9.5, b: null }), bez(t, r, f, 10));
  } else bez(t, i, f, c.dt2 > 0.85 ? t.tv : c.dt2 > 0.45 ? 11 : 8.5);
  ((t.lane = { e: c.e, dir: c.dir }), (t.next = l));
}
function startLane(t, o, e, n) {
  ((t.way = []),
    (t.lane = { e: o, dir: e }),
    laneSeg(t, n),
    (t.lostT = 0),
    (t.stk = 0),
    (t.still = 0),
    (t.rev = 0));
}
function relane(t) {
  const o = t.g.position;
  let e = null,
    n = 1e9;
  for (const t of ROADP) {
    const a = (t.x - o.x) ** 2 + (t.z - o.z) ** 2;
    a < n && ((n = a), (e = t));
  }
  const a = edgeAt(e.e, e.d),
    s = Math.sin(t.h) * a.tx + Math.cos(t.h) * a.tz >= 0 ? 1 : -1;
  startLane(t, e.e, s, Math.min(e.e.len, (s > 0 ? e.d : e.e.len - e.d) + 4));
}
function laneSpot(t, o, e) {
  const n =
    e && o
      ? ROADP.filter((n) => {
          const a = Math.hypot(n.x - o.x, n.z - o.z);
          return a >= t - 6 && a <= e + 6;
        })
      : ROADP;
  if (!n.length) return null;
  for (let a = 0; a < 40; a++) {
    const a = n[rnd(0, n.length)],
      s = Math.random() < 0.5 ? 1 : -1,
      r = s > 0 ? a.d : a.e.len - a.d,
      i = lanePt(a.e, s, r);
    if (
      (!o ||
        !(
          Math.hypot(i.x - o.x, i.z - o.z) < t ||
          (e && Math.hypot(i.x - o.x, i.z - o.z) > e)
        )) &&
      isRoad(i.x, i.z) &&
      !cars.some(
        (t) =>
          Math.abs(t.g.position.x - i.x) < 7 &&
          Math.abs(t.g.position.z - i.z) < 7,
      )
    )
      return {
        e: a.e,
        dir: s,
        s: r,
        x: i.x,
        z: i.z,
        h: Math.atan2(i.tx, i.tz),
      };
  }
  return null;
}
function placeAI(t) {
  const o = laneSpot(70, pp()) || laneSpot(0, null);
  o &&
    (t.g.position.set(o.x, 0, o.z),
    (t.h = o.h),
    (t.g.rotation.y = o.h),
    (t.vx = t.vz = t.vy = 0),
    (t.y = 0),
    (t.sand = 0),
    startLane(t, o.e, o.dir, o.s + 2));
}
function aiCar(t, o) {
  const e = t.g.position;
  ((t.pan -= o), (t.way && t.way.length) || relane(t));
  const n = Math.sin(t.h),
    a = Math.cos(t.h),
    s = 3 + 0.3 * Math.max(0, t.vf);
  for (let o = 0; o < 40; o++) {
    for (; t.way.length < 14;) laneSeg(t, t.next);
    const o = t.way[0],
      r = o.x - e.x,
      i = o.z - e.z,
      c = Math.hypot(r, i);
    if (!(c < s || (r * n + i * a < 0 && c < 9))) break;
    t.way.shift();
  }
  for (; t.way.length < 14;) laneSeg(t, t.next);
  const r = t.way[0];
  if (Math.hypot(r.x - e.x, r.z - e.z) > 19) {
    if (((t.lostT += o), t.lostT > 0.6)) return void relane(t);
  } else t.lostT = 0;
  const i = Math.atan2(r.x - e.x, r.z - e.z),
    c = wrap(i - t.h);
  let l = t.tv;
  for (let o = 0; o < 7 && o < t.way.length; o++)
    l = Math.min(l, t.way[o].v + 1.1 * o);
  let f = !1;
  const p = (o) => {
    const s = o.x - e.x,
      r = o.z - e.z,
      i = s * n + r * a;
    return (
      i > 0 &&
      i < 4.5 + 0.55 * Math.max(0, t.vf) &&
      Math.abs(-s * a + r * n) < 2.5
    );
  };
  for (const o of cars)
    if (o !== t && p(o.g.position)) {
      f = !0;
      break;
    }
  if (
    (!f &&
      !inCar &&
      !inBoat &&
      hp > 0 &&
      player.position.y > -0.5 &&
      player.position.y < 1.8 &&
      p(player.position) &&
      (f = !0),
    !f)
  )
    for (const t of enemies)
      if (!t.dead && p(t.g.position)) {
        f = !0;
        break;
      }
  if (!f && t.pan <= 0 && r.b && r.b.light) {
    const o = Math.hypot(r.b.x - e.x, r.b.z - e.z),
      s = lightOf(r.ax);
    (r.b.x - e.x) * n + (r.b.z - e.z) * a > 0 &&
      o > 9.3 &&
      o < 9.3 + (t.vf * t.vf) / 90 + 1.6 &&
      (2 == s || (1 == s && o > 13)) &&
      (f = !0);
  }
  if (
    (f && t.sp < 0.7
      ? ((t.stk += o), t.stk > 7 && ((t.pan = 1.3), (t.stk = 0)))
      : (t.stk = 0),
    !f && t.sp < 1
      ? ((t.still += o), t.still > 2.5 && ((t.rev = 1.1), (t.still = 0)))
      : (t.still = 0),
    t.rev > 0)
  )
    return ((t.rev -= o), void drive(t, -1, -clamp(2 * c, -1, 1), !1, o));
  Math.abs(c) > 1.1 && (l = Math.min(l, 7));
  const h = t.pan > 0 ? Math.min(18, l + 4) : l;
  drive(
    t,
    f && t.pan <= 0
      ? t.vf > 0.5
        ? -1
        : 0
      : t.vf < h
        ? 1
        : t.vf > h + 2.5
          ? -0.45
          : 0,
    clamp(2.7 * c, -1, 1),
    !1,
    o,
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
function copCar(t, o, e) {
  const n = t.g.position,
    a = Math.floor(6 * tm) % 2;
  if (((t.lr.visible = !!a), (t.lb.visible = !a), (t.way = null), t.hold > 0))
    return ((t.hold -= o), void drive(t, 0, 0, !0, o, !0));
  if (t.blk) return void drive(t, 0, 0, !1, o, !0);
  const s = t.sees || WANT.seenT < 1.4;
  let r = e.x,
    i = e.z;
  s ||
    ((t.srchT = (t.srchT || 0) - o),
    (!t.srch ||
      t.srchT <= 0 ||
      Math.hypot(t.srch.x - n.x, t.srch.z - n.z) < 9) &&
      ((t.srch = searchPt()), (t.srchT = 7)),
    (r = t.srch.x),
    (i = t.srch.z));
  const c = Math.hypot(r - n.x, i - n.z) || 1;
  if (s && stars >= 3 && c > 22) {
    const o = -(i - n.z) / c,
      e = (r - n.x) / c;
    ((r += o * t.off * 14 + 0.6 * (inCar ? inCar.vx : 0)),
      (i += e * t.off * 14 + 0.6 * (inCar ? inCar.vz : 0)));
  }
  if (((t.rtT = (t.rtT || 0) - o), c > 18)) {
    if (t.rtT <= 0 && tm !== pathTm) {
      ((t.rtT = 1.1 + 0.5 * Math.random()), (pathTm = tm));
      const o =
        rayWall(n.x, n.z, (r - n.x) / c, (i - n.z) / c, c, 1.2, 1.2) >= c - 2 &&
        c < 45 &&
        !waterLine(n.x, n.z, r, i)
          ? null
          : findPath("car", n.x, n.z, r, i);
      t.rt = o && o.pts.length > 2 ? o.pts.slice(1) : null;
    }
  } else t.rt = null;
  let l = !1;
  if (t.rt) {
    for (
      ;
      t.rt.length > 1 &&
      Math.hypot(t.rt[0][0] - n.x, t.rt[0][1] - n.z) <
        7 + 0.32 * Math.max(0, t.vf);
    )
      t.rt.shift();
    ((r = t.rt[0][0]), (i = t.rt[0][1]));
  }
  const f = wrap(Math.atan2(r - n.x, i - n.z) - t.h);
  ((l = (Math.abs(f) > 0.85 && t.vf > 14) || (Math.abs(f) > 0.4 && t.vf > 21)),
    (t.stk = t.sp < 2 ? t.stk + o : 0),
    t.stk > 1.2 && ((t.rev = 1), (t.stk = 0)));
  const p =
    t.vf > 4 &&
    water(
      n.x + Math.sin(t.h) * (5 + 0.45 * t.vf),
      n.z + Math.cos(t.h) * (5 + 0.45 * t.vf),
    );
  if (
    (t.rev > 0
      ? ((t.rev -= o), drive(t, -1, -clamp(2 * f, -1, 1), !1, o))
      : p
        ? drive(t, -1, clamp(2.5 * f, -1, 1), !0, o)
        : drive(
            t,
            l
              ? -0.7
              : s
                ? c > 9
                  ? 1 == stars
                    ? 0.75
                    : 1
                  : stars >= 3
                    ? 1
                    : c < 5
                      ? -0.3
                      : 0.3
                : t.vf < 11
                  ? 0.7
                  : t.vf > 13.5
                    ? -0.4
                    : 0,
            clamp(2.5 * f, -1, 1),
            c < 25 && Math.abs(f) > 1.2,
            o,
          ),
    (t.sht -= o),
    t.sht < 0.45)
  )
    if (
      t.sees &&
      stars >= 2 &&
      c < 35 &&
      hp > 0 &&
      rayWall(
        n.x,
        n.z,
        (e.x - n.x) / c,
        (e.z - n.z) / c,
        c,
        2.2,
        (e.y || 0) + 2.2,
      ) >=
        c - 0.5
    )
      if (t.sht > 0)
        (warn(n.x, 3.5, n.z),
          t.wr || ((t.wr = !0), tone(1500, 1500, 0.05, "square", 0.014)));
      else {
        ((t.wr = !1), (t.sht = [0, 2.6, 2, 1.4, 1.1, 0.9][stars]));
        const o = evade(
            [0, 0.05, 0.12, 0.24, 0.32, 0.42][stars] * coverHit(n.x, n.z).k,
          ),
          a = o ? (stars < 2 ? 8 : 2) : 7;
        (tracer(
          n.x,
          n.z,
          e.x + R() * a,
          e.z + R() * a,
          16738922,
          2.2,
          (e.y || 0) + 2.2,
        ),
          sfxFoe(n.x, n.z),
          o && hurt(5 + stars, n.x, n.z));
      }
    else ((t.sht = 0.45), (t.wr = !1));
}
function spawnCop() {
  let t,
    o = 0,
    e = 0;
  do {
    ((t = roadPt()), o++, (e = Math.hypot(t.x - pp().x, t.z - pp().z)));
  } while ((e < 70 || e > 170) && o < 80);
  const n = mkCar(15921906, t.x, t.z, 0, { cop: !0 });
  stars >= 4 && Math.random() < 0.5
    ? ((n.swat = !0),
      (n.hp = 220),
      (n.m = 1.8),
      (n.mx = 33),
      (n.pw = 9.5),
      (n.brk = 30),
      n.bm.color.set(1842210))
    : ((n.mx = 27.5 + 1.5 * stars), (n.pw = 7.4 + 0.65 * stars));
}
function spawnFoot() {
  const t = {
    g: human(stars >= 4 ? 1120295 : 1713022, 856880),
    pol: !0,
    dead: !1,
    t: 0,
  };
  (spawnEnemy(t),
    (t.st = WANT.seen ? "attack" : "alert"),
    (t.hp = stars >= 4 ? 110 : 70),
    (t.pref = 9 + 7 * Math.random()),
    (t.lx = WANT.x),
    (t.lz = WANT.z),
    (t.lost = 0),
    enemies.push(t));
}
function dismount(t) {
  ((t.dm = (t.dm || 0) + 1), (t.dmT = 7), (t.hold = 1.6));
  const o = stars >= 3 ? 2 : 1;
  for (let e = 0; e < o; e++) {
    const o = {
      g: human(stars >= 4 ? 1120295 : 1713022, 856880),
      pol: !0,
      dead: !1,
      t: 0,
    };
    spawnEnemy(o);
    const n = e ? -1 : 1,
      a = Math.cos(t.h) * n,
      s = -Math.sin(t.h) * n,
      r = t.g.position;
    (o.g.position.set(r.x + 2.2 * a, 0, r.z + 2.2 * s),
      pushOut(o.g.position, 0.6),
      (o.st = "attack"),
      (o.hp = stars >= 4 ? 110 : 70),
      (o.pref = 8 + 8 * Math.random()),
      (o.lx = pp().x),
      (o.lz = pp().z),
      (o.lost = 0),
      (o.flank = n),
      enemies.push(o));
  }
  (snd(300, 0.08, "square", 0.04),
    flt("¡Alto! ¡Policía!", t.g.position.x, 3.5, t.g.position.z, "#6ec1ff"));
}
function roadblock(t) {
  for (let t = cars.length - 1; t >= 0; t--)
    cars[t].blk &&
      cars[t] !== inCar &&
      (scene.remove(cars[t].g), cars.splice(t, 1));
  const o = inCar ? inCar.vx : 0,
    e = inCar ? inCar.vz : 0,
    n = Math.hypot(o, e) || 1;
  let a = clamp(t.x + (o / n) * 75, -250, 250),
    s = clamp(t.z + (e / n) * 75, -250, 250),
    r = null,
    i = 1e9;
  for (const o of ROADP) {
    const e = Math.hypot(o.x - a, o.z - s);
    e < i && Math.hypot(o.x - t.x, o.z - t.z) > 40 && ((i = e), (r = o));
  }
  if (r && !(i > 45)) {
    for (const t of [-3.5, 3.5])
      mkCar(
        15921906,
        r.x + Math.cos(r.h) * t,
        r.z - Math.sin(r.h) * t,
        r.h + Math.PI / 2,
        { cop: !0, blk: !0 },
      ).hp = 140;
    msg("¡Bloqueo policial adelante!", 1500);
  }
}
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
  for (let t = 0; t < 40; t++) {
    let t, o;
    if (Math.random() < 0.5) {
      const e = roadPt();
      ((t = e.x + 10 * R()), (o = e.z + 10 * R()));
    } else ((t = 60 * rnd(-4, 5) + 2 * R()), (o = 60 * rnd(-4, 5) + 38 * R()));
    if (!blocked(t, o)) return { x: t, z: o };
  }
  const t = roadPt();
  return { x: t.x, z: t.z };
}
function mkPk(t, o, e, n, a, s = 0) {
  const r = new THREE.Group(),
    i = new THREE.Group();
  if ((r.add(i), "med" == t))
    (box(0.9, 0.9, 0.9, 16777215, 0, 0, 0, i),
      box(1, 0.25, 1, 15022389, 0, 0, 0, i),
      box(0.25, 1, 1, 15022389, 0, 0, 0, i));
  else if ("cash" == t)
    (box(1, 0.15, 0.55, 3046706, 0, 0, 0, i),
      box(0.3, 0.17, 0.3, 16766287, 0, 0, 0, i));
  else if ("chest" == t)
    (box(1.1, 0.62, 0.78, 9263659, 0, 0, 0, i),
      box(1.14, 0.2, 0.82, 12155194, 0, 0.34, 0, i),
      box(0.16, 0.86, 0.84, 16766287, -0.34, 0.08, 0, i),
      box(0.16, 0.86, 0.84, 16766287, 0.34, 0.08, 0, i),
      box(0.22, 0.24, 0.9, 16774048, 0, 0.12, 0, i),
      bake(i));
  else if ("ammo" == t)
    (box(0.9, 0.5, 0.6, 16748288, 0, 0, 0, i),
      box(0.2, 0.52, 0.62, 3355443, 0, 0, 0, i));
  else if ("wpn" == t) {
    const t = GUNSTY[n],
      o = 0.5 * t[2] * 2.1;
    (box(0.3 * t[0], 0.34 * t[1], o, t[3], 0, 0, 0, i),
      box(0.22, 0.55, 0.26, 1381659, 0, -0.34, 0.22 * -o, i),
      box(0.34 * t[0], 0.08, 0.7 * o, 16742943, 0, 0.2 * t[1], 0, i));
    const e = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.08, 5, 24),
      new THREE.MeshBasicMaterial({ color: 16765757 }),
    );
    ((e.rotation.x = Math.PI / 2), (e.position.y = -0.75), r.add(e));
  } else if ("adr" == t) {
    (box(0.55, 1.05, 0.55, 16727536, 0, 0, 0, i),
      box(0.6, 0.22, 0.6, 16777215, 0, 0.08, 0, i),
      box(0.4, 0.14, 0.4, 13225688, 0, 0.6, 0, i));
    const t = new THREE.Mesh(
      new THREE.OctahedronGeometry(1),
      new THREE.MeshBasicMaterial({ color: 4587504, wireframe: !0 }),
    );
    i.add(t);
  } else
    (box(0.9, 0.9, 0.9, 2001151, 0, 0, 0, i),
      box(0.5, 0.5, 0.95, 16777215, 0, 0, 0, i));
  const c = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 6, 8),
    new THREE.MeshBasicMaterial({
      color: beac[t],
      transparent: !0,
      opacity: 0.22,
      depthWrite: !1,
    }),
  );
  ((c.position.y = 2),
    r.add(c),
    r.position.set(o, s + 1.2, e),
    scene.add(r),
    PK.push({
      t: t,
      g: r,
      it: i,
      x: o,
      y: s,
      z: e,
      v: n || 0,
      cd: 0,
      life: a || 0,
    }));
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
function smash(t) {
  const o = t.g.position;
  if (!(t.sp < 4))
    for (const e of DS)
      if (
        !(
          e.cd > 0 ||
          e.ft > 0 ||
          Math.abs(e.x - o.x) > 3.6 ||
          Math.abs(e.z - o.z) > 3.6
        ) &&
        Math.hypot(e.x - o.x, e.z - o.z) < e.r + 1.3
      ) {
        ((e.ft = 1.2),
          (e.vx = 1.1 * t.vx + 3 * R()),
          (e.vy = 6 + 4 * Math.random()),
          (e.vz = 1.1 * t.vz + 3 * R()),
          (t.vx *= 0.95),
          (t.vz *= 0.95),
          sparks(e.x, e.z, 5));
        for (let t = 0; t < 5; t++)
          puff(
            e.x,
            1,
            e.z,
            8 * R(),
            2 + 4 * Math.random(),
            8 * R(),
            0.8,
            "d",
            1,
          );
        if ((snd(150, 0.1, "sawtooth", 0.06), t === inCar)) {
          ((dcT = 3), dcomb++);
          const t = 10 * dcomb;
          ((money += t),
            flt(
              "+$" + t + (dcomb > 1 ? " x" + dcomb : ""),
              e.x,
              3,
              e.z,
              "#ffd33d",
            ),
            (nitro = Math.min(100, nitro + 6)));
        }
      }
}
function dsUpdate(t) {
  for (const o of DS)
    o.ft > 0
      ? ((o.ft -= t),
        (o.vy -= 22 * t),
        (o.m.position.x += o.vx * t),
        (o.m.position.y += o.vy * t),
        (o.m.position.z += o.vz * t),
        (o.m.rotation.x += 6 * t),
        (o.m.rotation.z += 4 * t),
        (o.ft <= 0 || o.m.position.y < 0) &&
          ((o.ft = 0), (o.m.visible = !1), (o.cd = 40)))
      : o.cd > 0
        ? ((o.cd -= t),
          o.cd <= 0 &&
            ((o.m.visible = !0),
            o.m.position.set(o.x, o.y0, o.z),
            o.m.rotation.set(0, o.rot, 0)))
        : (o.m.visible =
            Math.abs(o.x - cam.position.x) < 240 &&
            Math.abs(o.z - cam.position.z) < 240);
  for (const o of MK) o.ring.rotation.z += 2 * t;
  for (const o of SH) o.ring.rotation.z -= 2 * t;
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
const shopCost = (t) =>
  "gun" == t.k && PROG.unlock.armero ? Math.round(0.5 * t.c) : t.c;
function shop(t) {
  const o = shopCost(t);
  if (money < o) msg("Te faltan $" + (o - money), 1500);
  else if ("gun" == t.k) {
    if (!ammoOwned().length)
      return void msg(
        "Aún no tienes armas que usen munición: recoge una primero",
        2300,
      );
    ((money -= o),
      addAmmo(0.5),
      sfxReload(),
      sfx([500, 700]),
      msg("Munición comprada", 1500));
  } else {
    if (!inCar) return void msg("Entra con un coche", 1500);
    ((money -= o),
      (inCar.hp = inCar.maxHp || 100),
      inCar.bm.color.setHex(Math.floor(16777215 * Math.random())),
      (inCar.col0 = inCar.bm.color.getHex()),
      (heat = 0),
      (WANT.pend.length = 0),
      sfx([400, 600, 900]),
      msg("¡Coche repintado! Búsqueda eliminada", 2200));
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
function startMission(t, o) {
  if (mis || hp <= 0) return;
  const e = (t) => {
    const o = pp();
    let e = 0,
      n = { x: o.x, z: o.z };
    for (const o of t) ((e += Math.hypot(o.x - n.x, o.z - n.z)), (n = o));
    return e;
  };
  if (0 == t) {
    if (!inCar) return void msg("Necesitas un coche para la contrarreloj", 2e3);
    ((mis = { ty: 0, pts: [rp(), rp(), rp(), rp(), rp()], i: 0, rw: 500 }),
      (mis.t = Math.round(Math.max(60, 18 + e(mis.pts) / 15.5))));
  } else if (1 == t)
    ((mis = { ty: 1, pts: [rp(), rp()], i: 0, rw: 450 }),
      (mis.t = Math.round(Math.max(80, 30 + e(mis.pts) / 14))));
  else if (2 == t) mis = { ty: 2, t: 100, k0: kills, n: 4, rw: 400 };
  else if (3 == t)
    ((mis = { ty: 3, t: 45, rw: 600 }), (heat = Math.max(heat, 125)), crime(0));
  else if (4 == t) {
    ((mis = { ty: 4, t: 70, i: 0, rw: 600, boat: !!inBoat, meshes: [] }),
      (mis.pts = BUOYS.map(([t, o]) => ({ x: t, z: o }))));
    for (const t of mis.pts) mis.meshes.push(mkBuoy(t.x, t.z));
  } else {
    const t = (o && o.x > 200 ? CH_E : CH_N)
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);
    mis = { ty: 5, t: 80, i: 0, rw: 550, pts: [], meshes: [] };
    for (const [o, e] of t) {
      const [t, n] = sandSpot(o, e);
      (mis.pts.push({ x: t, z: n, got: !1 }), mis.meshes.push(mkChest(t, n)));
    }
  }
  ((mis.ty = t),
    (mis.id = o ? MK.indexOf(o) : -1),
    sfx([523, 659, 784]),
    msg(
      4 == t
        ? "Regata: pasa las 7 boyas nadando o en lancha (¡a nado paga más!)"
        : 5 == t
          ? "Encuentra los 5 cofres antes de que suba la marea"
          : "Misión: " + MT[t],
      t >= 4 ? 3200 : 2e3,
    ));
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
function sandSpot(t, o) {
  const e = (t, o) =>
    beachZone(t, o) &&
    !blocked(t, o) &&
    !blocked(t + 1.2, o) &&
    !blocked(t - 1.2, o) &&
    !blocked(t, o + 1.2) &&
    !blocked(t, o - 1.2);
  for (let n = 0; n < 22; n += 1)
    for (let a = 0; a < 12; a++) {
      const s = t + Math.sin(0.5236 * a) * n,
        r = o + Math.cos(0.5236 * a) * n;
      if (e(s, r)) return [s, r];
    }
  return [10, 234];
}
function mkBuoy(t, o) {
  const e = new THREE.Group(),
    n = new THREE.Mesh(new THREE.SphereGeometry(0.95, 7, 5), mat(16734774));
  return (
    (n.position.y = 0.3),
    e.add(n),
    box(1.4, 0.28, 1.4, 16777215, 0, 0.42, 0, e),
    box(0.14, 2.4, 0.14, 15658734, 0, 2, 0, e),
    box(1.1, 0.7, 0.08, 3535103, 0.56, 2.9, 0, e),
    e.position.set(t, WY, o),
    scene.add(e),
    e
  );
}
function mkChest(t, o) {
  const e = new THREE.Group(),
    n = new THREE.Group();
  (e.add(n),
    box(1.1, 0.62, 0.78, 7159582, 0, 0, 0, n),
    box(1.14, 0.2, 0.82, 16766287, 0, 0.34, 0, n),
    box(0.18, 0.86, 0.84, 16769154, -0.34, 0.08, 0, n),
    box(0.18, 0.86, 0.84, 16769154, 0.34, 0.08, 0, n));
  const a = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 9, 8, 1, !0),
    new THREE.MeshBasicMaterial({
      color: 4587504,
      transparent: !0,
      opacity: 0.28,
      depthWrite: !1,
    }),
  );
  return (
    (a.position.y = 3.6),
    e.add(a),
    (e.userData.it = n),
    e.position.set(t, groundAt(t, o, 0.35) + 0.9, o),
    scene.add(e),
    e
  );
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
        "✔ MISIÓN COMPLETADA",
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
          ? "Misión fallida · vuelve al marcador ★ para reintentar"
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
        MT[mis.ty] + " · " + n + " · ⏱ " + Math.ceil(mis.t) + "s"),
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
        flt("⚡ ¡Adrenalina!", n.x, n.y + 3, n.z, "#ff8cf5"));
    else if ("chest" == n.t)
      ((money += n.v),
        flt("🧰 Cofre +$" + n.v, n.x, n.y + 2.8, n.z, "#ffc04d"),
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
function sandPt() {
  for (let t = 0; t < 40; t++) {
    const t = Math.random() < 0.65,
      o = t ? 232 * Math.random() - 132 : 292 + 30 * Math.random(),
      e = t ? 229 + 30 * Math.random() : 130 * Math.random();
    if (
      beachZone(o, e) &&
      !blocked(o, e) &&
      !blocked(o + 1.5, e) &&
      !blocked(o - 1.5, e)
    )
      return { x: o, z: e };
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
  const t = {
    g: human(cc[rnd(0, 6)], [3622735, 6111287, 1793568][rnd(0, 3)]),
    dead: !1,
    t: 0,
    civ: !0,
    fl: 0,
    fx: 0,
    fz: 0,
  };
  return (
    (t.g.userData.aR.rotation.x = 0),
    (t.g.userData.aR.children[1].visible = !1),
    t
  );
}
function spawnPeople() {
  for (let t = 0; t < 24; t++) {
    const t = { g: human(12986408, 1118481), dead: !1, t: 0 };
    (spawnEnemy(t), enemies.push(t));
  }
  for (let t = 0; t < 36; t++) {
    const t = mkCiv();
    (spawnEnemy(t), civPt(t), enemies.push(t));
  }
  for (let t = 0; t < 16; t++) {
    const o = {
      g: human(
        t % 3 ? 15843965 : cc[rnd(0, 6)],
        [16732013, 2001125, 16765757, 2533018][t % 4],
      ),
      dead: !1,
      t: 0,
      civ: !0,
      beach: !0,
      fl: 0,
      fx: 0,
      fz: 0,
    };
    ((o.g.userData.aR.rotation.x = 0),
      (o.g.userData.aR.children[1].visible = !1),
      spawnEnemy(o),
      civPt(o),
      enemies.push(o));
  }
  for (let t = 0; t < 12; t++) {
    const t = mkCiv();
    ((t.lake = !0), spawnEnemy(t), enemies.push(t));
  }
}
function ejectDriver(t) {
  const o = t.cop,
    e = o ? { g: human(1713022, 856880), pol: !0, dead: !1, t: 0 } : mkCiv();
  spawnEnemy(e);
  const n = Math.cos(t.h),
    a = -Math.sin(t.h),
    s = t.g.position;
  (e.g.position.set(s.x + 1.9 * n, 0, s.z + 1.9 * a),
    pushOut(e.g.position, 0.6),
    (e.kd = 1.4),
    (e.kvx = 5 * n + 0.25 * t.vx),
    (e.kvz = 5 * a + 0.25 * t.vz),
    (e.tmp = !0),
    (e.g.rotation.y = Math.atan2(-n, -a)),
    o &&
      ((e.st = "attack"),
      (e.hp = 70),
      (e.pref = 9 + 7 * Math.random()),
      (e.lx = s.x),
      (e.lz = s.z),
      (e.lost = 0)),
    enemies.push(e),
    flt(
      o
        ? "¡Agente a tierra!"
        : ["¡Eh, mi coche!", "¡Socorro!", "¡Ladrona!"][rnd(0, 3)],
      s.x,
      3.5,
      s.z,
      "#ffb04d",
    ));
}
function stepTo(t, o, e, n, a) {
  n *= 0.84;
  const s = t.g.position,
    r = doorRoute(s, o, e);
  (r && ((o = r.x), (e = r.z)),
    (t.skT = (t.skT || 0) + a),
    t.skT > 1 &&
      ((t.skT = 0),
      t.skP &&
        Math.hypot(s.x - t.skP[0], s.z - t.skP[1]) < 0.25 * n &&
        (t.side *= -1),
      (t.skP = [s.x, s.z])));
  const i = Math.atan2(o - s.x, e - s.z);
  let c = i;
  if (r && r.grid)
    return (
      (s.x += Math.sin(c) * n * a),
      (s.z += Math.cos(c) * n * a),
      pushOut(s, 0.56),
      c
    );
  for (const o of [0, 0.7, -0.7, 1.4, -1.4]) {
    const e = i + o * t.side,
      n = r ? 1.25 : 2.2;
    if (!blocked(s.x + Math.sin(e) * n, s.z + Math.cos(e) * n)) {
      c = e;
      break;
    }
  }
  return (
    (s.x += Math.sin(c) * n * a),
    (s.z += Math.cos(c) * n * a),
    pushOut(s, 0.6),
    c
  );
}
function coverPt(t, o) {
  let e = null,
    n = 1e9;
  const a = t.g.position,
    s = (t) => {
      for (const o of t) {
        if (o.h < 2.4 || o.y0 > 2.5 || o.x1 - o.x0 > 40 || o.z1 - o.z0 > 40)
          continue;
        const t = Math.hypot((o.x0 + o.x1) / 2 - a.x, (o.z0 + o.z1) / 2 - a.z);
        t < n && ((n = t), (e = o));
      }
    };
  for (let t = -1; t <= 1; t++)
    for (let o = -1; o <= 1; o++) s(bxs(a.x + 18 * t, a.z + 18 * o));
  if ((e || s(boxes), !e)) return ((t.tx = a.x), void (t.tz = a.z));
  const r = (e.x0 + e.x1) / 2,
    i = (e.z0 + e.z1) / 2,
    c = r - o.x,
    l = i - o.z,
    f = Math.hypot(c, l) || 1,
    p = Math.min(12.5, Math.max(e.x1 - e.x0, e.z1 - e.z0) / 2 + 3);
  ((t.tx = r + (c / f) * p), (t.tz = i + (l / f) * p));
}
function homePt(t) {
  for (let o = 0; o < 14; o++) {
    const o = roadPt();
    if (Math.hypot(o.x - t.home.x, o.z - t.home.z) < 45) return o;
  }
  return roadPt();
}
function provoke(t, o, e, n) {
  const a = (t) => {
    t.dead ||
      t.civ ||
      t.pol ||
      t.hostile ||
      ((t.hostile = !0),
      "patrol" == t.st &&
        ((t.st = "alert"), (t.react = 0.3 + 0.5 * Math.random())),
      (t.lx = o),
      (t.lz = e),
      (t.idle = 0));
  };
  t && a(t);
  const s = t ? t.g.position.x : o,
    r = t ? t.g.position.z : e;
  for (const t of enemies)
    !t.civ &&
      !t.pol &&
      !t.dead &&
      Math.hypot(t.g.position.x - s, t.g.position.z - r) < n &&
      a(t);
}
function scare(t, o, e) {
  for (const n of enemies)
    if (n.civ && !n.dead && (!n.stay || !n.stay.lying)) {
      const a = n.g.position.x - t,
        s = n.g.position.z - o,
        r = Math.hypot(a, s);
      if (r < e) {
        (n.fl > 0 ||
          n.cow > 0 ||
          n.kd > 0 ||
          !(r < 9) ||
          !(r > 2.5) ||
          !(Math.random() < 0.35) ||
          (inCar && r < 14) ||
          (n.cow = 1 + 1.6 * Math.random()),
          (n.fl = 3.5 + 1.5 * Math.random()));
        const t = Math.atan2(a, s) + 0.7 * (Math.random() - 0.5);
        ((n.fx = Math.sin(t)), (n.fz = Math.cos(t)));
      }
    }
}
function walkScore(t, o, e, n) {
  const a = Math.ceil(Math.hypot(e - t, n - o) / 1.6);
  let s = 0;
  for (let r = 1; r <= a; r++) {
    const i = t + ((e - t) * r) / a,
      c = o + ((n - o) * r) / a;
    if (blocked(i, c)) return -1;
    isRoad(i, c) && s++;
  }
  return s / a;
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
    let p = 60 * t + (f < 2 ? (f ? 23 : -23) : 40 * R()),
      h = 60 * l + (f < 2 ? 40 * R() : 2 == f ? 23 : -23);
    Math.random() < 0.65 &&
      (f < 2
        ? (h = clamp(o.z + 50 * R(), 60 * l - 23, 60 * l + 23))
        : (p = clamp(o.x + 50 * R(), 60 * t - 23, 60 * t + 23)));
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
function civAI(t, o) {
  const e = t.g,
    n = e.position,
    a = e.userData;
  if (
    ((t.fl -= o),
    void 0 === t.ws &&
      ((t.ws = 1.15 + 0.75 * Math.random()),
      (t.pause = 0),
      (t.wary = 0),
      (t.cow = 0)),
    t.cow > 0)
  )
    return (
      (t.cow -= o),
      (e.rotation.x = 0.32),
      (a.aL.rotation.x = a.aR.rotation.x = -2.7),
      (a.lL.rotation.x = 0.5),
      (a.lR.rotation.x = -0.2),
      (t.fl = Math.max(t.fl, 2.5)),
      void (
        t.cow <= 0 &&
        ((e.rotation.x = 0), (a.aL.rotation.x = a.aR.rotation.x = 0))
      )
    );
  let s, r;
  if (t.fl > 0) {
    if (
      ((t.wary = 7),
      (t.pause = 0),
      (s = stepTo(t, n.x + 6 * t.fx, n.z + 6 * t.fz, 6.5, o)),
      (r = 6.5),
      (t.stT = (t.stT || 0) + o),
      t.stT > 0.8)
    ) {
      if (t.stP && Math.hypot(n.x - t.stP[0], n.z - t.stP[1]) < 1.3) {
        const o = Math.random() < 0.5 ? 1 : -1,
          e = t.fx;
        ((t.fx = -t.fz * o), (t.fz = e * o));
      }
      ((t.stT = 0), (t.stP = [n.x, n.z]));
    }
  } else {
    if (t.stay) return void civStay(t, o);
    if (t.pause > 0)
      return (
        (t.pause -= o),
        walk(e, 0, 0),
        (e.rotation.y += Math.sin(0.9 * tm + 9 * t.ws) * o * 0.8),
        void (t.pause <= 0 && civPt(t))
      );
    if (((t.wary -= o), Math.hypot(t.tx - n.x, t.tz - n.z) < 2.2)) {
      if (t.wary <= 0 && !t.lake && Math.random() < 0.28)
        return void (t.pause = 1.5 + 4 * Math.random());
      civPt(t);
    }
    ((r = t.wary > 0 ? 2.7 : t.ws),
      (s = stepTo(t, t.tx, t.tz, r, o)),
      (t.stT = (t.stT || 0) + o),
      t.stT > 1.6 &&
        (t.stP &&
          Math.hypot(n.x - t.stP[0], n.z - t.stP[1]) < 0.45 * r &&
          civPt(t),
        (t.stT = 0),
        (t.stP = [n.x, n.z])));
  }
  ((e.rotation.y +=
    wrap(s - e.rotation.y) * Math.min(1, (r > 3 ? 10 : 5.5) * o)),
    walk(e, tm * (r > 3 ? 14 : 3.6 + 2.8 * r), r > 3 ? 1 : 0.32 + 0.15 * r));
}
function civStay(t, o) {
  const e = t.g,
    n = e.position,
    a = t.stay,
    s = e.userData;
  if (a.lying)
    return ((e.rotation.x = -1.45), (n.y = 0.42), void walk(e, 0, 0));
  if (Math.hypot(a.x - n.x, a.z - n.z) > 1) {
    const n = stepTo(t, a.x, a.z, 2.2, o);
    return (
      (e.rotation.y += wrap(n - e.rotation.y) * Math.min(1, 8 * o)),
      void walk(e, 9 * tm, 0.6)
    );
  }
  const r = Math.atan2(a.fx - n.x, a.fz - n.z);
  ((e.rotation.y +=
    wrap(
      r + (a.dance ? 1.1 * Math.sin(2.4 * tm + 7 * t.ws) : 0) - e.rotation.y,
    ) * Math.min(1, 6 * o)),
    a.dance
      ? ((n.y = 0.22 * Math.abs(Math.sin(5.2 * tm + 5 * t.ws))),
        walk(e, 9 * tm + t.ws, 0.55),
        (s.aL.rotation.x = 0.7 * Math.sin(5.2 * tm + t.ws) - 2.2),
        (s.aR.rotation.x = -2.2 - 0.7 * Math.sin(5.2 * tm + t.ws)))
      : (walk(e, 0, 0),
        (s.aL.rotation.x = Math.sin(3 * tm + 8 * t.ws) > 0.7 ? -1.5 : 0)));
}
function killEnemy(t, o, e) {
  if (t.dead) return;
  ((t.dead = !0),
    (t.stm = 0),
    (t.g.rotation.z = 0),
    (t.t = t.civ ? 8 : 10),
    (t.g.rotation.x = -Math.PI / 2),
    (t.g.position.y = 0.4));
  const n = t.g.position.x,
    a = t.g.position.z;
  if (t.civ)
    return (
      e || report(o ? "runover" : "assault", n, a),
      scare(n, a, 30),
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
  const a = t.g,
    s = a.position,
    r = e.x - s.x,
    i = e.z - s.z,
    c = Math.hypot(r, i) || 1,
    l = Math.atan2(r, i),
    f = night > 0.5 ? 42 : 50,
    p =
      !t.pol &&
      "patrol" == t.st &&
      c > 14 &&
      Math.abs(wrap(l - a.rotation.y)) > 1.75,
    h =
      n &&
      c < f &&
      !p &&
      (t.pol
        ? stars > 0 &&
          !pocketOn() &&
          (t.sees ||
            ("attack" == t.st &&
              t.lost < 1.5 &&
              c < 40 &&
              Math.abs(wrap(l - a.rotation.y)) < 1.7 &&
              los(s.x, s.z, e.x, e.z, e.y || 0)))
        : t.hostile &&
          rayWall(s.x, s.z, r / c, i / c, c, 1.85, (e.y || 0) + 1.85) >=
            c - 0.5),
    d =
      n &&
      !inCar &&
      !inBoat &&
      c < 35 &&
      Math.abs(wrap(Math.atan2(-r, -i) - face)) < 0.3;
  let u = a.rotation.y,
    m = 0;
  if (
    ((t.cvt -= o),
    h
      ? ((t.lx = e.x),
        (t.lz = e.z),
        (t.lost = 0),
        "patrol" == t.st &&
          ((t.st = "alert"), (t.react = 0.7 + 0.5 * Math.random())))
      : (t.lost += o),
    "patrol" == t.st)
  )
    if (t.idle > 0) t.idle -= o;
    else if (Math.hypot(t.tx - s.x, t.tz - s.z) < 3) {
      const o = t.pol && stars > 0;
      t.idle = o ? 0.6 + Math.random() : 3 + 6 * Math.random();
      const e = o ? searchPt() : homePt(t);
      ((t.tx = e.x), (t.tz = e.z));
    } else {
      const e = t.pol && stars > 0 ? 3 : 1.5;
      ((u = stepTo(t, t.tx, t.tz, e, o)), (m = e));
    }
  else if ("alert" == t.st)
    h && t.react > 0
      ? ((t.react -= o),
        (u = l),
        t.react <= 0 && ((t.st = "attack"), (t.aim = 0)))
      : h
        ? (t.st = "attack")
        : Math.hypot(t.lx - s.x, t.lz - s.z) > 3
          ? ((u = stepTo(t, t.lx, t.lz, 3.4, o)), (m = 3.4), (t.al = 0))
          : ((t.al += o), t.al > 4 && ((t.st = "patrol"), (t.al = 0)));
  else if ("attack" == t.st)
    if (((u = l), t.lost > 3)) t.st = "alert";
    else if (((d && t.cvt <= 0) || c < 7 || t.hp < 25) && t.cvt <= 0)
      ((t.st = "cover"), (t.cv = 3 + 2 * Math.random()), coverPt(t, e));
    else {
      const a = -i / c,
        l = r / c;
      let f, p, d;
      if (
        (c > t.pref + 4
          ? ((f = e.x + a * t.flank * (c > 20 ? 9 : 0)),
            (p = e.z + l * t.flank * (c > 20 ? 9 : 0)),
            (d = 3.6))
          : c < t.pref - 5
            ? ((f = s.x - (r / c) * 5), (p = s.z - (i / c) * 5), (d = 2.6))
            : ((f = s.x + a * t.flank * 4),
              (p = s.z + l * t.flank * 4),
              (d = 1.5)),
        stepTo(t, f, p, d, o),
        (m = d),
        Math.random() < 0.3 * o && (t.flank *= -1),
        (t.aim = Math.min(1, t.aim + 0.3 * o)),
        (t.shoot -= o),
        h
          ? n &&
            t.shoot > 0 &&
            t.shoot < 0.45 &&
            (warn(s.x, 4, s.z),
            t.wr || ((t.wr = !0), tone(1500, 1500, 0.05, "square", 0.014)))
          : ((t.shoot = Math.max(t.shoot, 0.45)), (t.wr = !1)),
        t.pol &&
          stars < 2 &&
          ((t.shoot = Math.max(t.shoot, 0.8)),
          h &&
            c < 22 &&
            n &&
            tm - (void 0 === CDW.alto ? -99 : CDW.alto) > 6 &&
            ((CDW.alto = tm),
            flt("¡Alto, policía!", s.x, 3.6, s.z, "#8fb8ff"))),
        h && t.shoot <= 0 && n)
      ) {
        ((t.wr = !1), (t.shoot = 0.9 + 0.8 * Math.random()));
        const o = coverHit(s.x, s.z),
          n = evade(
            ((t.pol
              ? [0, 0.05, 0.15, 0.28, 0.38, 0.48][stars] || 0.1
              : 0.12 + 0.5 * t.aim) -
              (inCar && inCar.sp > 15 ? 0.15 : 0)) *
              o.k,
          );
        if (o.b && !n) {
          const t = o;
          (tracer(s.x, s.z, t.x, t.z, 16738922, 1.76, t.y),
            sparks(t.x, t.y, t.z, 3));
        } else
          tracer(
            s.x,
            s.z,
            n ? e.x : e.x + 6 * R(),
            n ? e.z : e.z + 6 * R(),
            16738922,
            1.76,
            (e.y || 0) + 1.76,
          );
        (sfxFoe(s.x, s.z),
          n &&
            (hurt(7, s.x, s.z),
            inCar ? carDmg(inCar, 2) : inBoat && boatDmg(inBoat, 2)));
      }
    }
  else
    "cover" == t.st &&
      ((t.cv -= o),
      Math.hypot(t.tx - s.x, t.tz - s.z) > 2
        ? ((u = stepTo(t, t.tx, t.tz, 4, o)), (m = 4))
        : ((m = 0), (u = l)),
      t.cv <= 0 && ((t.st = "attack"), (t.cvt = 6), (t.aim *= 0.5)));
  ((a.rotation.y += wrap(u - a.rotation.y) * Math.min(1, 10 * o)),
    walk(a, 10 * tm, m > 0 ? 0.7 : 0),
    "patrol" == t.st &&
      t.idle > 0 &&
      (a.userData.aL.rotation.x = 0.6 * Math.sin(4 * tm + t.home.x)));
}
function useSt(t) {
  if (
    !(boost > 0 || t <= 0) &&
    ((stamina = Math.max(0, stamina - t)),
    (stDelay = Math.max(stDelay, 0.75)),
    stamina <= 0 && !tired)
  ) {
    ((tired = !0), (stDelay = 1.2));
    const t = pp();
    (flt("¡Fatiga!", t.x, (t.y || 0) + 3.6, t.z, "#ff9a3d"),
      sfxPant(),
      PS.swim && msg("¡Cansada! Nada despacio o flota para recuperarte", 2600));
  }
}
function stUpdate(t, o) {
  ((PS.dg -= o),
    (aimT -= o),
    boost > 0 && ((boost -= t), (stamina = 100), (tired = !1)),
    (stDelay -= t));
  const e =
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
  (stDelay <= 0 && (stamina = Math.min(100, stamina + e * t)),
    tired && stamina >= 25 && (tired = !1),
    cbT > 0 && ((cbT -= o), cbT <= 0 && (cbN = 0)));
}
spawnPeople();
const CDW = {};
function comboCd(t, o, e) {
  return !(
    tm - (void 0 === CDW[t] ? -999 : CDW[t]) < e ||
    ((CDW[t] = tm), combo(t, o), 0)
  );
}
function combo(t, o) {
  (cbN++, (cbT = 4.5));
  const e = Math.min(cbN, 8),
    n = o * e,
    a = pp();
  ((money += n),
    banner(
      t,
      "+$" + n + (e > 1 ? "  ·  COMBO x" + e : ""),
      e >= 6 ? "#ffd33d" : e >= 3 ? "#45fff0" : "#ff4fd8",
    ),
    flt(
      t + " +$" + n + (e > 1 ? " x" + e : ""),
      a.x + 2 * R(),
      (a.y || 0) + 3.8 + Math.random(),
      a.z,
      "#ff8cf5",
    ),
    tone(450 + 90 * e, 900 + 130 * e, 0.11, "square", 0.035));
}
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
function warn(t, o, e) {
  const n = WARN[wn];
  n &&
    (wn++,
    (n.visible = !0),
    n.position.set(t, o, e),
    (n.rotation.y = 9 * tm),
    n.scale.setScalar(1 + 0.3 * Math.sin(28 * tm)));
}
function evade(t) {
  if (inCar || inBoat || hp <= 0)
    return Math.random() < t * (inBoat && inBoat.sp > 14 ? 0.6 : 1);
  const o = !PS.gr && !PS.swim && !PS.climb,
    e = PS.spr && Math.hypot(PS.vx, PS.vz) > (PS.swim ? 7 : 9);
  if (o && PS.jumped && tm - PS.jt < 0.38)
    return (
      PS.dg <= 0 &&
        ((PS.dg = 1.4),
        (slowT = 0.6),
        (stamina = Math.min(100, stamina + 10)),
        combo("¡Esquive perfecto!", 30),
        noise(0.35, 700, 0.08, "bandpass", 2)),
      !1
    );
  const n = Math.random();
  if (n >= t) return !1;
  if ((o && n >= 0.45 * t) || (e && n >= 0.65 * t)) {
    if (PS.dg <= 0) {
      ((PS.dg = 1), (money += 5));
      const t = player.position;
      (flt("¡Bala esquivada! +$5", t.x, t.y + 3.6, t.z, "#9ff6ff"),
        tone(1800, 700, 0.08, "sine", 0.04));
    }
    return !1;
  }
  return !0;
}
function axis() {
  let t = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0),
    o = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
  return (
    !t && !o && Math.hypot(TJ.x, TJ.y) > 0.22 && ((t = -TJ.y), (o = TJ.x)),
    t || o || !PAD.on ? [t, o] : padAxis()
  );
}
function unswim() {
  ((rig.rotation.x = 0), (rig.position.y = 2 * HS));
  const t = player.userData;
  (t.aL.rotation.set(0, 0, 0),
    t.aR.rotation.set(-1.4, 0, 0),
    (t.lL.rotation.x = t.lR.rotation.x = 0),
    (gun.visible = !0));
}
function resetPS(t) {
  ((PS.vx = PS.vz = PS.vy = PS.coy = PS.buf = PS.sq = PS.off = 0),
    (PS.gr = !0),
    (PS.long = PS.spr = PS.jumped = PS.mv = PS.swim = !1),
    (PS.vault = PS.climb = PS.hang = PS.lad = PS.pad = null),
    (PS.jetOn = PS.glide = !1),
    (gun.visible = !0),
    unswim(),
    (btOn = !1),
    (camY = t || 0),
    (player.rotation.x = player.rotation.z = 0),
    player.scale.set(1, 1, 1));
  const o = player.userData;
  (o.aL.rotation.set(0, 0, 0), (o.lL.rotation.x = o.lR.rotation.x = 0));
}
function dust(t, o, e, n, a) {
  for (let s = 0; s < n; s++) {
    const r = (s / n) * 6.283 + Math.random();
    puff(
      t + 0.4 * Math.cos(r),
      o + 0.2,
      e + 0.4 * Math.sin(r),
      Math.cos(r) * a,
      0.4 + Math.random(),
      Math.sin(r) * a,
      0.35 + 0.25 * Math.random(),
      "w",
      1.5,
    );
  }
}
function jump() {
  const t = player.position,
    o = Math.hypot(PS.vx, PS.vz),
    e = PS.spr && o > 7.4;
  if (((PS.vy = (e ? 12.8 : 12) * (boost > 0 ? 1.07 : 1)), e)) {
    const e = (boost > 0 ? 18 : 16.5) / o;
    ((PS.vx *= e),
      (PS.vz *= e),
      flt("Salto largo", t.x, t.y + 3.4, t.z, "#c6ff3d"));
  }
  (useSt(e ? 20 : 12),
    (PS.gr = !1),
    (PS.coy = PS.buf = 0),
    (PS.jt = tm),
    (PS.long = e),
    (PS.jumped = !0),
    (PS.hitJ = !1),
    (PS.vault = null),
    sfxJump(e),
    dust(t.x, t.y, t.z, 5, 2.5));
}
const HAND = 2.85 * 0.8;
function ledgeFind(t, o, e) {
  for (const n of bxs(t.x + 0.7 * o, t.z + 0.7 * e)) {
    if (n.nograb || n.wet) continue;
    const a = n.h - t.y,
      s = n.x1 - n.x0,
      r = n.z1 - n.z0;
    if (a <= 0.36 || a > 3.15 || s < 0.55 || r < 0.55) continue;
    const i = t.x - clamp(t.x, n.x0, n.x1),
      c = t.z - clamp(t.z, n.z0, n.z1),
      l = Math.hypot(i, c);
    if (l > 1 || l < 0.01) continue;
    let f = 0,
      p = 0;
    if (
      (Math.abs(i) > Math.abs(c) ? (f = Math.sign(i)) : (p = Math.sign(c)),
      -(o * f + e * p) < 0.55)
    )
      continue;
    const h = Math.min(0.45, s / 2),
      d = Math.min(0.45, r / 2),
      u = f ? (f > 0 ? n.x1 : n.x0) : clamp(t.x, n.x0 + h, n.x1 - h),
      m = p ? (p > 0 ? n.z1 : n.z0) : clamp(t.z, n.z0 + d, n.z1 - d),
      x = u + 0.62 * f,
      M = m + 0.62 * p,
      y = Math.min(0.75, (f ? s : r) / 2),
      g = u - f * y,
      b = m - p * y,
      T = floorAt(x, M, t.y);
    if (n.h - T < 2.2) continue;
    const S = Math.max(n.h - HAND, T);
    if (!overlaps(x, M, 0.55, Math.max(S, 0)) && !overlaps(g, b, 0.45, n.h))
      return { top: n.h, x: x, z: M, y: S, ix: g, iz: b, nx: f, nz: p };
  }
  return null;
}
function ledgeWater(t, o, e) {
  if (t.y > -0.32 || t.y < -1.38 || !waterWV(t.x, t.z)) return null;
  let n = 0,
    a = 0;
  Math.abs(o) > Math.abs(e) ? (n = -Math.sign(o)) : (a = -Math.sign(e));
  const s = -n,
    r = -a;
  for (let o = 0.3; o <= 1.25; o += 0.1) {
    const e = t.x + s * o,
      i = t.z + r * o,
      c = groundAt(e, i, 0.75),
      l = deckAt(e + 0.3 * s, i + 0.3 * r) > 0.05;
    if (c > 0.05 || l || !waterWV(e, i)) {
      let o = 0,
        c = 0,
        l = 0,
        f = !1;
      for (const t of [0.7, 1, 1.3]) {
        ((o = e + s * t), (c = i + r * t));
        const n = deckAt(o, c);
        if (n > 0.05 && !overlaps(o, c, 0.5, n)) {
          ((l = n), (f = !0));
          break;
        }
        if (solidLand(o, c) && !overlaps(o, c, 0.55, 0)) {
          ((l = groundAt(o, c, 0.35)), (f = !0));
          break;
        }
      }
      if (!f || l - t.y <= 0.35 || l > 0.75) return null;
      const p = e - 0.55 * s,
        h = i - 0.55 * r;
      return overlaps(p, h, 0.45, Math.max(0, l - 0.3))
        ? null
        : {
            top: l,
            x: p,
            z: h,
            y: l - HAND + 0.25,
            ix: o,
            iz: c,
            nx: n,
            nz: a,
            water: !0,
          };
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
          ? "✊ Colgada · SALTO o adelante: trepar · atrás: soltar"
          : "✊ Colgada · Espacio o W: trepar · S: soltarte",
        2400,
      )));
}
function dropHang(t) {
  const o = PS.hang;
  ((PS.hang = null),
    (PS.gr = !1),
    (PS.vy = -1),
    (PS.vx = 2.4 * o.nx),
    (PS.vz = 2.4 * o.nz),
    (PS.regrab = tm + 0.8),
    (PS.jumped = !1));
  const e = player.userData;
  (e.aL.rotation.set(0, 0, 0),
    e.aR.rotation.set(-1.4, 0, 0),
    t && (msg("¡Resbalaste!", 800), noise(0.1, 500, 0.08, "bandpass", 1)));
}
function hangUpdate(t, o) {
  const e = PS.hang,
    n = player.position,
    [a, s] = axis(),
    r = player.userData;
  e.t += t;
  const i = Math.min(1, e.t / 0.1),
    c = Math.sin(5.5 * e.t) * Math.max(0, 1 - 0.8 * e.t);
  (n.set(
    e.fx + (e.x - e.fx) * i,
    e.fy + (e.y - e.fy) * i - 0.07 * Math.max(0, c),
    e.fz + (e.z - e.fz) * i,
  ),
    (player.rotation.y = face),
    (player.rotation.x = 0),
    player.scale.set(1, 1, 1));
  const l = e.grip < 1.2 ? 0.05 * Math.sin(40 * tm) : 0;
  (r.aL.rotation.set(-2.95 + l, 0, 0.06),
    r.aR.rotation.set(-2.95 - l, 0, -0.06),
    (r.lL.rotation.x = 0.35 * c - 0.15),
    (r.lR.rotation.x = 0.2 - 0.3 * c),
    (gun.visible = !1),
    r.tL &&
      ((r.tL.rotation.x = r.tR.rotation.x = 0.12 + 0.2 * c),
      (r.tL2.rotation.x = r.tR2.rotation.x = 0.08)),
    useSt(8 * t),
    (e.grip -= t * (tired ? 2.6 : 1)));
  let f = Math.sin(camA) * a - Math.cos(camA) * s,
    p = Math.cos(camA) * a + Math.sin(camA) * s;
  const h = Math.hypot(f, p) || 1,
    d = (f * -e.nx + p * -e.nz) / h,
    u = (a || s) && d > 0.45,
    m = (a || s) && d < -0.6;
  u ? (e.hold += t) : ((e.rel = !0), (e.hold = 0));
  const x = PS.buf > 0;
  if (((PS.buf -= o), e.t > 0.22 && (x || (u && (e.rel || e.hold > 0.6))))) {
    if (((PS.buf = 0), !tired && stamina >= 10))
      return (useSt(12), void startMantle());
    e.warned || ((e.warned = !0), msg("Sin fuerzas para trepar", 900));
  }
  m && e.t > 0.25
    ? dropHang(!1)
    : (e.grip <= 0 || (tired && e.t > 0.9)) && dropHang(!0);
}
function startMantle() {
  const t = PS.hang,
    o = player.position;
  ((PS.hang = null),
    (PS.climb = {
      t: 0,
      d: 0.52,
      mantle: !0,
      x0: o.x,
      y0: o.y,
      z0: o.z,
      x1: t.ix,
      y1: t.top,
      z1: t.iz,
    }),
    (gun.visible = !1),
    sfxJump(!1),
    t.water && (spray(o.x, o.z, 12, 3, 4), sfxSplash(0.4)));
}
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
          ? "🏊 Nadando"
          : "🏊 Nadando · Shift: rápido · Espacio: subir a tierra",
        2200,
      )));
}
function standUp(t) {
  const o = player.position;
  ((PS.swim = !1),
    (PS.gr = !0),
    (o.y = t),
    (PS.vy = 0),
    (PS.landT = tm),
    unswim());
}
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
function climbTarget(t, o, e, n) {
  for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.2, -2.2, 3.14]) {
    const s = e + a,
      r = Math.sin(s),
      i = Math.cos(s);
    for (let e = 0.9; e <= n; e += 0.3) {
      const n = t + r * e,
        a = o + i * e;
      if (
        bxs(n, a).some(
          (t) =>
            t.h > 0.75 &&
            !(t.y0 > 2) &&
            n > t.x0 &&
            n < t.x1 &&
            a > t.z0 &&
            a < t.z1,
        )
      )
        break;
      if (groundAt(n, a, 0.75) > 0.05)
        for (const t of [0.9, 0.6, 0.35]) {
          const o = n + r * t,
            e = a + i * t,
            s = deckAt(o, e);
          if (s > 0.05 && !overlaps(o, e, 0.55, s)) return { x: o, z: e, y: s };
        }
      else if (!waterWV(n, a))
        for (const t of [1.3, 0.9, 0.6]) {
          const o = n + r * t,
            e = a + i * t;
          if (
            solidLand(o, e) &&
            solidLand(o + 0.6 * r, e + 0.6 * i) &&
            !overlaps(o, e, 0.6, 0)
          )
            return { x: o, z: e, y: groundAt(o, e, 0.35) };
        }
    }
  }
  for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5]) {
    const s = e + a,
      r = Math.sin(s),
      i = Math.cos(s);
    for (let e = 0.7; e <= n; e += 0.3) {
      const n = t + r * e,
        a = o + i * e,
        s = bxs(n, a).find(
          (t) => t.par && n > t.x0 && n < t.x1 && a > t.z0 && a < t.z1,
        );
      if (!s) continue;
      const c = n + 0.35 * r,
        l = a + 0.35 * i;
      if (!overlaps(c, l, 0.5, s.h)) return { x: c, z: l, y: s.h };
      break;
    }
  }
  return null;
}
function startClimb(t) {
  const o = player.position;
  ((PS.climb = {
    t: 0,
    d: 0.5,
    x0: o.x,
    y0: o.y,
    z0: o.z,
    x1: t.x,
    y1: t.y,
    z1: t.z,
  }),
    (PS.swim = !1),
    (PS.gr = !1),
    (PS.buf = PS.vx = PS.vz = PS.vy = 0),
    (btOn = !1),
    (face = Math.atan2(t.x - o.x, t.z - o.z)),
    spray(o.x, o.z, 12, 3, 4),
    wake(o.x, o.z, face, 1.4, 1.4, 0.7, 2),
    sfxSplash(0.5),
    sfxJump(!1),
    unswim());
}
function climbUpdate(t) {
  const o = player.position,
    e = PS.climb;
  e.t += t;
  const n = Math.min(1, e.t / e.d);
  if (e.mantle) {
    const t = player.userData,
      a = Math.min(1, n / 0.62),
      s = clamp((n - 0.45) / 0.55, 0, 1),
      r = a * a * (3 - 2 * a),
      i = s * s * (3 - 2 * s);
    return (
      o.set(
        e.x0 + (e.x1 - e.x0) * i,
        e.y0 + (e.y1 + 0.08 - e.y0) * r - 0.08 * i,
        e.z0 + (e.z1 - e.z0) * i,
      ),
      (player.rotation.y = face),
      (player.rotation.x = 0.45 * Math.sin(n * Math.PI)),
      t.aL.rotation.set(2.9 * r - 2.95, 0, 0.06),
      t.aR.rotation.set(2.4 * r - 2.95, 0, -0.06),
      (t.lL.rotation.x = -1.35 * Math.sin(n * Math.PI)),
      (t.lR.rotation.x = 0.35 * Math.sin(n * Math.PI)),
      void (
        n >= 1 &&
        ((PS.climb = null),
        o.set(e.x1, e.y1, e.z1),
        (PS.gr = !0),
        (PS.landT = tm),
        (PS.vx = PS.vz = 0),
        (player.rotation.x = 0),
        unswim(),
        dust(o.x, o.y, o.z, 5, 2),
        sfxLand(7),
        comboCd("¡Agarre y arriba!", 15, 5))
      )
    );
  }
  ((o.x = e.x0 + (e.x1 - e.x0) * n),
    (o.z = e.z0 + (e.z1 - e.z0) * n),
    (o.y = e.y0 + (e.y1 - e.y0) * n + 1.6 * Math.sin(Math.PI * n)));
  const a = player.userData;
  ((a.aL.rotation.x = 2.4 * n - 2.9),
    (a.lL.rotation.x = -1.1 * (1 - n)),
    (a.lR.rotation.x = 0.5 * (1 - n)),
    (player.rotation.y = face),
    (player.rotation.x = 0.35 * (1 - n)),
    n >= 1 &&
      ((PS.climb = null),
      (o.y = e.y1),
      (PS.gr = !0),
      (PS.landT = tm),
      (PS.vx = PS.vz = 0),
      (player.rotation.x = 0),
      unswim(),
      dust(o.x, o.y, o.z, 5, 2),
      sfxLand(8),
      comboCd("¡Salto a la orilla!", 15, 8)));
}
function swimJump() {
  const t = player.position,
    [o, e] = axis(),
    n =
      Math.hypot(o, e) > 0.2
        ? Math.atan2(
            Math.sin(camA) * o - Math.cos(camA) * e,
            Math.cos(camA) * o + Math.sin(camA) * e,
          )
        : face,
    a = climbTarget(t.x, t.z, n, 3.5);
  if (a) return (useSt(8), void startClimb(a));
  tm - (PS.hopT || -9) < 0.7 ||
    (tired || stamina < 8
      ? msg("Sin fuerzas para impulsarte", 900)
      : ((PS.hopT = tm),
        useSt(8),
        (PS.vx += 5 * Math.sin(n)),
        (PS.vz += 5 * Math.cos(n)),
        spray(t.x, t.z, 10, 2.5, 5),
        wake(t.x, t.z, n, 1.3, 1.3, 0.8, 2),
        sfxSplash(0.35)));
}
function swimUpdate(t, o) {
  const e = player.position,
    [n, a] = axis();
  let s = Math.sin(camA) * n - Math.cos(camA) * a,
    r = Math.cos(camA) * n + Math.sin(camA) * a;
  const i = Math.hypot(s, r);
  (i > 0 && ((s /= i), (r /= i)),
    (PS.spr =
      !(!k.ShiftLeft && !k.ShiftRight) &&
      i > 0 &&
      !tired &&
      (stamina > 0 || boost > 0)));
  let c = tired ? 2.6 : PS.spr ? 9 : 4.8;
  boost > 0 && (c *= 1.22);
  const l = Math.min(1, (i > 0 ? 5 : 2.4) * t);
  if (
    ((PS.vx += ((i > 0 ? s * c : 0) - PS.vx) * l),
    (PS.vz += ((i > 0 ? r * c : 0) - PS.vz) * l),
    PS.spr && useSt(14 * t),
    (PS.buf -= o),
    PS.buf > 0 && ((PS.buf = 0), swimJump(), PS.climb))
  )
    return;
  const f = Math.hypot(PS.vx, PS.vz);
  PS.mv = f > 1;
  const p = offshore(e.x, e.z);
  seaDist = p;
  let h = 0,
    d = 0;
  if (p > 46) {
    let t = offshore(e.x + 4, e.z) - offshore(e.x - 4, e.z),
      o = offshore(e.x, e.z + 4) - offshore(e.x, e.z - 4);
    const n = Math.hypot(t, o) || 1,
      a = Math.min(12, 0.25 * (p - 46));
    ((h = (-t / n) * a), (d = (-o / n) * a));
  }
  if (p > 52) {
    if (((PS.off += o), PS.off >= 1 && ((PS.off = 0), hurt(6), hp <= 0)))
      return;
  } else PS.off = 0;
  const u = PS.vx + h,
    m = PS.vz + d,
    x = Math.max(1, Math.ceil((Math.hypot(u, m) * t) / 0.25));
  for (let o = 0; o < x; o++) {
    const o = (u * t) / x,
      n = (m * t) / x;
    (o &&
      (waterWV(e.x + o + 0.45 * Math.sign(o), e.z) ? (e.x += o) : (PS.vx = 0)),
      n &&
        (waterWV(e.x, e.z + n + 0.45 * Math.sign(n))
          ? (e.z += n)
          : (PS.vz = 0)));
    const a = pushN(e, 0.6, WY, !0);
    if (a) {
      const t = PS.vx * a.x + PS.vz * a.z;
      t < 0 && ((PS.vx -= t * a.x), (PS.vz -= t * a.z));
    }
  }
  e.y = WY;
  const M = slopeAt(e.x, e.z);
  if (null !== M && M > -0.8)
    return (standUp(M), void spray(e.x, e.z, 5, 2, 2));
  animSwim(i, s, r, t, f);
}
function animSwim(t, o, e, n, a) {
  const s = player.position,
    r = player.userData,
    i = Math.min(1, 9 * n),
    c = a > 1.2,
    l = aimT > 0,
    f = PS.spr;
  (t > 0 &&
    (face += wrap(Math.atan2(o, e) - face) * Math.min(1, (l ? 2.5 : 7) * n)),
    (player.rotation.y = face),
    (player.rotation.x *= 1 - i),
    player.scale.set(1, 1, 1));
  const p = l ? 0.12 : c ? (f ? 1.35 : 1.2) : 0.18,
    h = (l ? 0.1 : c ? 0.19 : 0.05) + 0.07 * Math.sin(tm * (c ? 7 : 3));
  ((rig.rotation.x += (p - rig.rotation.x) * i),
    (rig.position.y += (h - rig.position.y) * i));
  const d = PS.ph;
  PS.ph += n * (c ? (f ? 9.5 : 5.6) : 3.2);
  const u = PS.ph;
  if (
    (c && !l
      ? (r.aL.rotation.set(-u % 6.283, 0, -0.15),
        r.aR.rotation.set(-(u + 3.1416) % 6.283, 0, 0.15),
        (r.lL.rotation.x = 0.42 * Math.sin(2.6 * u)),
        (r.lR.rotation.x = -r.lL.rotation.x))
      : (r.aL.rotation.set(
          0.4 * Math.sin(u) - 0.35,
          0,
          0.25 * Math.cos(u) - 1.15,
        ),
        l ||
          r.aR.rotation.set(
            -0.35 - 0.4 * Math.sin(u),
            0,
            1.15 - 0.25 * Math.cos(u),
          ),
        (r.lL.rotation.x = 0.35 * Math.sin(1.5 * u)),
        (r.lR.rotation.x = -r.lL.rotation.x)),
    l && r.aR.rotation.set(-1.5, 0, 0),
    (gun.visible = l),
    r.tL &&
      ((r.tL.rotation.x = r.tR.rotation.x = 0.3 + 0.12 * Math.sin(u)),
      (r.tL2.rotation.x = r.tR2.rotation.x = 0.2 + 0.15 * Math.sin(u + 1))),
    c)
  ) {
    if (Math.floor(d / Math.PI) !== Math.floor(u / Math.PI)) {
      const t = Math.floor(u / Math.PI) % 2 ? 1 : -1,
        o = Math.sin(face),
        e = Math.cos(face);
      (sfxStroke(f),
        spray(
          s.x + 1.1 * o - 0.55 * e * t,
          s.z + 1.1 * e + 0.55 * o * t,
          f ? 6 : 3,
          f ? 2.5 : 1.4,
          f ? 3 : 1.8,
        ));
    }
    ((PS.wkT = (PS.wkT || 0) - n),
      PS.wkT <= 0 &&
        ((PS.wkT = f ? 0.09 : 0.16),
        wake(
          s.x - 1.2 * Math.sin(face),
          s.z - 1.2 * Math.cos(face),
          face,
          0.8,
          0.9,
          f ? 1.2 : 0.9,
          f ? 2.6 : 1.8,
        ),
        f &&
          spray(
            s.x - 1.5 * Math.sin(face),
            s.z - 1.5 * Math.cos(face),
            2,
            1,
            2,
          )));
  } else
    ((PS.wkT = (PS.wkT || 0) - n),
      PS.wkT <= 0 &&
        ((PS.wkT = 0.8), wake(s.x, s.z, face, 1.1, 1.1, 1.1, 1.4)));
}
function land(t) {
  const o = player.position;
  if (((btOn = !1), (PS.pad = null), o.y <= -1.39)) return void startSwim(t);
  ((PS.gr = !0),
    (PS.landT = tm),
    t > 4 &&
      (dust(o.x, o.y, o.z, Math.min(16, (0.6 * t) | 0), 3.5),
      sfxLand(t),
      (PS.sq = Math.min(1, t / 18)),
      (camDip = Math.min(0.9, 0.034 * t))),
    t > 25 && (hurt(Math.round(3 * (t - 25))), msg("¡Caída fuerte!", 900)));
  const e = PS.vault;
  (e &&
    hp > 0 &&
    o.y < 0.1 &&
    (Math.abs(o.x - clamp(o.x, e.x0, e.x1)) > 0.45 ||
      Math.abs(o.z - clamp(o.z, e.z0, e.z1)) > 0.45) &&
    ((e.vt = tm + 25), combo("Salto limpio", 10)),
    (PS.vault = null),
    (PS.long = PS.jumped = !1));
}
function playerCars(t, o) {
  const e = player.position;
  for (const n of cars) {
    n.nmCd -= o;
    const a = e.x - n.g.position.x,
      s = e.z - n.g.position.z;
    if (Math.abs(a) > 5 || Math.abs(s) > 5) {
      n.arm = 0;
      continue;
    }
    if (n.moto) {
      const t = Math.hypot(a, s);
      t < 1.15 &&
        t > 0.01 &&
        e.y < n.g.position.y + 1.5 &&
        e.y > n.g.position.y - 2 &&
        (n.sp > 6 &&
          footHit <= 0 &&
          ((footHit = 0.8), hurt(0.8 * n.sp, n.g.position.x, n.g.position.z)),
        (e.x = n.g.position.x + (a / t) * 1.15),
        (e.z = n.g.position.z + (s / t) * 1.15),
        pushOut(e, 0.6, e.y));
      continue;
    }
    const r = Math.hypot(a, s),
      i = n.g.position.y + 1.65,
      c = n.vx * a + n.vz * s,
      l = e.y < i - 0.1 && e.y > n.g.position.y - 2.8;
    (!n.dead &&
      n.sp > 9 &&
      n.nmCd <= 0 &&
      r >= 2.4 &&
      r < 4.2 &&
      c > 0 &&
      (PS.spr || !PS.gr) &&
      (n.arm = 0.9),
      n.arm > 0 &&
        ((n.arm -= o),
        r < 2.4 && l
          ? (n.arm = 0)
          : c <= 0 &&
            r >= 2.4 &&
            ((n.arm = 0),
            (n.nmCd = 5),
            (stamina = Math.min(100, stamina + 10)),
            combo("¡Esquive!", 20))),
      r < 2.4 &&
        !PS.gr &&
        e.y >= i - 0.1 &&
        n.sp > 5 &&
        n.nmCd <= 0 &&
        !n.dead &&
        ((n.nmCd = 5), combo("¡Sobre el capó!", 25)),
      r < 2.2 && !PS.gr && PS.vy < 0 && t >= i - 0.1 && e.y < i
        ? ((e.y = i),
          (PS.vy = 8.5),
          (n.sh = Math.max(n.sh, 1.2)),
          noise(0.1, 300, 0.14))
        : r < 2.4 &&
          r > 0.01 &&
          l &&
          (n.sp > 6 &&
            footHit <= 0 &&
            ((footHit = 0.8), hurt(1.2 * n.sp, n.g.position.x, n.g.position.z)),
          (e.x = n.g.position.x + (a / r) * 2.4),
          (e.z = n.g.position.z + (s / r) * 2.4),
          pushOut(e, 0.6, e.y)));
  }
}
function footUpdate(t, o) {
  if (PS.lad) return void ladUpdate(t, o);
  if (PS.climb) return void climbUpdate(t);
  if (PS.hang) return void hangUpdate(t, o);
  if (PS.swim) return void swimUpdate(t, o);
  const e = player.position,
    [n, a] = axis(),
    s = e.y < -0.2;
  let r = Math.sin(camA) * n - Math.cos(camA) * a,
    i = Math.cos(camA) * n + Math.sin(camA) * a;
  const c = Math.hypot(r, i);
  (c > 0 && ((r /= c), (i /= c)),
    (PS.spr =
      !(!k.ShiftLeft && !k.ShiftRight) &&
      c > 0 &&
      !tired &&
      (stamina > 0 || boost > 0)),
    AIM.on && (PS.spr = !1));
  let l = tired ? 3.5 : PS.spr ? 10.6 : 5.4;
  if (
    (boost > 0 && (l *= 1.22),
    s && PS.gr && (l *= 0.7),
    AIM.on && (l = Math.min(l, 3.9)),
    PS.gr)
  ) {
    const o = Math.min(1, (c > 0 ? 13 : 17) * t);
    ((PS.vx += ((c > 0 ? r * l : 0) - PS.vx) * o),
      (PS.vz += ((c > 0 ? i * l : 0) - PS.vz) * o));
  } else if (c > 0) {
    const o = Math.max(Math.hypot(PS.vx, PS.vz), 4.6),
      e = Math.min(1, 2.3 * t);
    ((PS.vx += (r * o - PS.vx) * e), (PS.vz += (i * o - PS.vz) * e));
  }
  let f = Math.hypot(PS.vx, PS.vz);
  if (
    ((PS.mv = f > 1),
    PS.spr && PS.gr && f > 6.1 && useSt(17 * t),
    (PS.coy = PS.gr ? 0.13 : PS.coy - t),
    (PS.buf -= o),
    PS.buf > 0 && (PS.gr || PS.coy > 0) && !tired && jump(),
    PS.pad)
  ) {
    const o = PS.pad;
    if (((o.t += t), e.y < o.ty + 0.15 && PS.vy > 0)) PS.vx = PS.vz = 0;
    else if (o.t < o.T - 0.05) {
      const t = Math.max(0.14, o.T - o.t);
      ((PS.vx = clamp((o.tx - e.x) / t, -32, 32)),
        (PS.vz = clamp((o.tz - e.z) / t, -32, 32)));
    } else {
      const o = Math.exp(-5 * t);
      ((PS.vx *= o), (PS.vz *= o));
    }
    (o.t > o.T + 1.4 || (PS.gr && o.t > 0.2)) && (PS.pad = null);
  }
  jetPre(t, c, r, i);
  const p = e.y,
    h = Math.max(1, Math.ceil((Math.hypot(PS.vx, PS.vz) * t) / 0.25));
  for (let o = 0; o < h; o++) {
    const o = e.x,
      n = e.z;
    ((e.x += (PS.vx * t) / h),
      (e.z += (PS.vz * t) / h),
      e.y < -0.36 &&
        !water(e.x, e.z) &&
        groundAt(e.x, e.z, 0) - e.y > 0.35 + 0.1 &&
        ((e.x = o), (e.z = n), (PS.vx *= 0.3), (PS.vz *= 0.3)));
    const a = pushN(e, 0.6, e.y);
    if (a) {
      const t = PS.vx * a.x + PS.vz * a.z;
      t < 0 && ((PS.vx -= t * a.x), (PS.vz -= t * a.z));
    }
  }
  if (
    (PS.gr || ((PS.vy -= 28 * t), jetPost(), (e.y += PS.vy * t)),
    !PS.gr && e.y > p)
  )
    for (const t of bxs(e.x, e.z)) {
      if (
        void 0 === t.y0 ||
        t.y0 <= 2.5 ||
        e.x <= t.x0 ||
        e.x >= t.x1 ||
        e.z <= t.z0 ||
        e.z >= t.z1
      )
        continue;
      const o = t.y0 - 1.2;
      p <= o && e.y > o && ((e.y = o), (PS.vy = Math.min(0, PS.vy)));
    }
  const d = floorAt(e.x, e.z, Math.max(e.y, p));
  if (PS.gr && d <= -1.39 && e.y < -0.4) startSwim(0);
  else {
    if (
      (PS.gr &&
        (d < e.y - 0.35 - 0.01 ? ((PS.gr = !1), (PS.vy = 0)) : (e.y = d)),
      !PS.gr && PS.vy < 0)
    )
      for (const t of BOATS) {
        if (t.dead) continue;
        const o = t.g.position,
          n = o.y + 0.7;
        if (
          p >= n - 0.05 &&
          e.y < n &&
          Math.hypot(e.x - o.x, e.z - o.z) < t.T.w + 1
        )
          return void boardBoat(t, !0);
      }
    if (
      !PS.gr &&
      !PS.pad &&
      !PS.jetOn &&
      PS.vy < 1.2 &&
      e.y > d + 0.02 &&
      !tired &&
      stamina > 4 &&
      tm > (PS.regrab || 0)
    ) {
      const t = c > 0 ? r : Math.sin(face),
        o = c > 0 ? i : Math.cos(face),
        n = ledgeFind(e, t, o) || (PS.vy < 0 ? ledgeWater(e, t, o) : null);
      if (n && (c > 0 || f > 2)) return void startHang(n);
    }
    if (!PS.gr && PS.vy <= 0 && e.y <= d) {
      const t = -PS.vy;
      if (((e.y = d), (PS.vy = 0), land(t), hp <= 0)) return;
    }
    if (!PS.gr && PS.jumped)
      for (const t of bxs(e.x, e.z))
        t.h > 0.5 &&
          t.h <= 1.9 &&
          e.y > t.h &&
          e.x > t.x0 &&
          e.x < t.x1 &&
          e.z > t.z0 &&
          e.z < t.z1 &&
          !(t.vt > tm) &&
          (PS.vault = t);
    (e.y > -0.5 && (playerCars(p, o), hp <= 0)) ||
      (PS.gr &&
        e.y < -0.15 &&
        f > 2 &&
        ((PS.wkT = (PS.wkT || 0) - t),
        PS.wkT <= 0 &&
          ((PS.wkT = 0.14),
          spray(e.x, e.z, 3, 1.8, 2),
          e.y < -0.5 && wake(e.x, e.z, face, 1, 1, 0.7, 1.6))),
      animFoot(c, r, i, t));
  }
}
function animFoot(t, o, e, n) {
  const a = player.userData,
    s = Math.hypot(PS.vx, PS.vz),
    r = Math.min(1, 14 * n);
  if (PS.gr)
    if (((a.aL.rotation.z *= 1 - r), s > 0.6)) {
      const t = PS.ph,
        a = s > 8.5;
      ((PS.ph += s * n * (a ? 1.22 : 1.6)),
        walk(player, PS.ph, a ? 1.05 : 0.62),
        Math.floor(t / Math.PI) !== Math.floor(PS.ph / Math.PI) &&
          (sfxStep(a),
          (a || tired) &&
            puff(
              player.position.x - 0.5 * o,
              player.position.y + 0.2,
              player.position.z - 0.5 * e,
              -o,
              0.8,
              -e,
              0.35,
              "w",
              1.2,
            )));
    } else walk(player, 2.2 * tm, 0);
  else {
    const t = (t, o, e) =>
        (t.rotation[e || "x"] += (o - t.rotation[e || "x"]) * r),
      o = PS.long,
      e = clamp(-PS.vy / 14, 0, 1);
    if (
      (t(a.lL, o ? -1.2 : 0.6 * e - 1.05),
      t(a.lR, o ? 0.8 : 0.45 * e - 0.25),
      t(a.aL, o ? -2.7 : 0.7 * e - 2.3),
      t(a.aL, o ? -0.2 : -0.55, "z"),
      (a.aR.rotation.x = -1.4),
      a.tL)
    ) {
      const o = clamp(0.55 - 0.075 * PS.vy, -0.2, 1.7);
      (t(a.tL, o),
        t(a.tR, o),
        t(a.tL2, 0.55 * o),
        t(a.tR2, 0.55 * o),
        t(a.tL, 0.3, "z"),
        t(a.tR, -0.3, "z"));
    }
  }
  ((PS.kick = Math.max(0, (PS.kick || 0) - 2.6 * n)),
    WP[cur].melee
      ? ((PS.punch = Math.max(0, (PS.punch || 0) - n)),
        (a.aR.rotation.x =
          PS.punch > 0
            ? -1.75 * Math.sin(Math.PI * Math.min(1, 1 - PS.punch / 0.26))
            : -a.aL.rotation.x),
        (a.aR.rotation.z = -1 * a.aL.rotation.z))
      : ((a.aR.rotation.z = 0),
        AIM.on
          ? (a.aR.rotation.x = -1.57 - clamp(AIM.p, -0.8, 1) - 0.7 * PS.kick)
          : aimT > 0
            ? (a.aR.rotation.x = -1.55 - PS.kick)
            : (a.aR.rotation.x +=
                (-0.5 - a.aR.rotation.x) * Math.min(1, 10 * n))),
    AIM.on
      ? (face += wrap(camA + AIM.ry - face) * Math.min(1, 22 * n))
      : t > 0 &&
        (face +=
          wrap(Math.atan2(o, e) - face) *
          Math.min(1, (aimT > 0 ? 2.5 : 13) * n)),
    (player.rotation.y = face));
  const i = AIM.on ? 0 : PS.gr ? (s > 10 ? 0.17 : 0) : PS.long ? 0.4 : 0.06;
  ((player.rotation.x += (i - player.rotation.x) * Math.min(1, 10 * n)),
    (PS.sq = Math.max(0, PS.sq - 5 * n)),
    player.scale.set(1 + 0.12 * PS.sq, 1 - 0.2 * PS.sq, 1 + 0.12 * PS.sq));
}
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
function facePt(t, o, e, n) {
  return {
    x: t.x + o[0] * (t.hw + n) - o[1] * e,
    z: t.z + o[1] * (t.hw + n) + o[0] * e,
  };
}
function openAt(t, o) {
  return (
    Math.abs(t) < 350 &&
    Math.abs(o) < 350 &&
    !water(t, o) &&
    !overlaps(t, o, 0.55, 0)
  );
}
function roofSpot(t, o, e) {
  for (const [n, a] of [
    [1.6, 0],
    [2.6, 0],
    [1.6, 1.5],
    [1.6, -1.5],
    [3.4, 0],
    [2.6, 3],
    [2.6, -3],
    [1, 0],
  ]) {
    const s = facePt(t, o, clamp(e + a, 0.8 - t.hw, t.hw - 0.8), -n);
    if (
      !overlaps(s.x, s.z, 0.6, t.top) &&
      groundAt(s.x, s.z, t.top) >= t.top - 0.1
    )
      return s;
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
function chunkInst(t, o, e, n, a) {
  const s = new Map();
  for (const t of e) {
    const o =
      Math.floor((t.x + 360) / 180) + "," + Math.floor((t.z + 360) / 180);
    let e = s.get(o);
    (e || s.set(o, (e = [])), e.push(t));
  }
  const r = new THREE.Object3D(),
    i = new THREE.Color();
  for (const [e, c] of s) {
    const [s, l] = e.split(",").map(Number),
      f = t.clone();
    f.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(180 * s - 270, 50, 180 * l - 270),
      170,
    );
    const p = new THREE.InstancedMesh(f, o, c.length);
    ((p.frustumCulled = !0),
      c.forEach((t, o) => {
        (r.position.set(0, 0, 0),
          r.rotation.set(0, 0, 0),
          r.scale.set(1, 1, 1),
          n(r, t),
          r.updateMatrix(),
          p.setMatrixAt(o, r.matrix),
          a && (i.set(a(t)), p.setColorAt(o, i)));
      }),
      scene.add(p));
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
function mkPad(t, o, e, n, a, s, r) {
  sbox(2.3, 0.16, 2.3, mat(1709106), t, o + 0.08, e);
  for (const n of [-1.12, 1.12])
    (sbox(2.34, 0.1, 0.12, PADM, t, o + 0.2, e + n),
      sbox(0.12, 0.1, 2.1, PADM, t + n, o + 0.2, e));
  const i = new THREE.Group();
  for (let t = 0; t < 2; t++) {
    const o = new THREE.Mesh(padChevG, PADM2);
    ((o.position.z = 0.75 * t - 0.2), i.add(o));
  }
  (i.position.set(t, o + 0.24, e),
    (i.rotation.y = Math.atan2(n - t, s - e) + Math.PI),
    scene.add(i),
    PADS.push({ x: t, y: o, z: e, tx: n, ty: a, tz: s, g: i, kind: r }));
}
function padArcClear(t, o, e, n, a, s) {
  const r = Math.max(o, a) + 3.5;
  if (rectBusy(t - 0.6, t + 0.6, e - 0.6, e + 0.6, o + 0.5, r + 3)) return !1;
  const i = Math.hypot(n - t, s - e);
  for (let o = 0.8; o < i - 0.5; o += 1) {
    const c = t + ((n - t) * o) / i,
      l = e + ((s - e) * o) / i;
    if (
      bxs(c, l).some(
        (t) =>
          t.h > a + 0.2 &&
          (void 0 === t.y0 || t.y0 < r + 3) &&
          c > t.x0 - 0.6 &&
          c < t.x1 + 0.6 &&
          l > t.z0 - 0.6 &&
          l < t.z1 + 0.6,
      )
    )
      return !1;
  }
  return !0;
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
function padLaunch(t) {
  const o = player.position,
    e = Math.max(t.y, t.ty) + 3.5,
    n = Math.sqrt(56 * (e - o.y)),
    a = n / 28 + Math.sqrt((e - t.ty) / 14);
  ((PS.pad = { tx: t.tx, ty: t.ty, tz: t.tz, t: 0, T: a, pd: t }),
    (PS.vy = n),
    (PS.vx = PS.vz = 0),
    (PS.gr = !1),
    (PS.coy = PS.buf = 0),
    (PS.jumped = PS.long = !1),
    (PS.vault = null),
    (PS.hitJ = !1),
    (PS.padCd = tm + 0.7),
    (face = Math.atan2(t.tx - o.x, t.tz - o.z)),
    tone(180, 980, 0.32, "square", 0.06),
    noise(0.28, 1800, 0.09, "bandpass", 0.7),
    dust(o.x, o.y + 0.2, o.z, 10, 4),
    fxAdd(o.x, o.y + 0.3, o.z, 4587504, 3.5, 0.45, !1, 2),
    comboCd("¡Jump pad!", 15, 3));
}
flushBatch();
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
          ? "🪜 Joystick: subir/bajar · SALTO: soltarse"
          : "🪜 W/S: subir y bajar · Shift: rápido · Espacio: soltarse",
        2400,
      )));
}
function ladOff(t) {
  const o = PS.lad;
  if (!o) return;
  const e = o.L;
  ((PS.lad = null),
    (PS.ladCd = tm + 0.6),
    (gun.visible = !0),
    unswim(),
    (PS.gr = !1),
    (PS.vy = t ? 7 : 0),
    (PS.vx = e.n[0] * (t ? 6 : 1.5)),
    (PS.vz = e.n[1] * (t ? 6 : 1.5)),
    t && ((face = Math.atan2(e.n[0], e.n[1])), sfxJump(!1), (PS.jumped = !0)));
}
function ladUpdate(t, o) {
  const e = PS.lad,
    n = e.L,
    a = player.position,
    [s] = axis(),
    r = player.userData,
    i = !((!k.ShiftLeft && !k.ShiftRight) || tired);
  if (((PS.buf -= o), PS.buf > 0 && tm > e.cd))
    return ((PS.buf = 0), void ladOff(!0));
  const c = s * (i ? 12 : 7.5);
  i && s && useSt(7 * t);
  const l = e.y;
  ((e.y += c * t),
    Math.floor(l / 0.9) !== Math.floor(e.y / 0.9) &&
      noise(0.035, 1300 + 500 * Math.random(), 0.045, "bandpass", 3));
  const f = floorAt(n.x, n.z, 0.35);
  if (e.y >= n.top - 0.35 && s > 0.2)
    return (
      (PS.lad = null),
      (PS.ladCd = tm + 0.6),
      (PS.climb = {
        t: 0,
        d: 0.45,
        mantle: !0,
        x0: n.x,
        y0: n.top - 1.4,
        z0: n.z,
        x1: n.ix,
        y1: n.top,
        z1: n.iz,
      }),
      void (face = Math.atan2(-n.n[0], -n.n[1]))
    );
  if (((e.y = Math.min(e.y, n.top - 0.35)), e.y <= f + 0.02 && s < -0.2))
    return (
      (PS.lad = null),
      (PS.ladCd = tm + 0.6),
      a.set(n.x, f, n.z),
      (PS.gr = !0),
      (gun.visible = !0),
      void unswim()
    );
  ((e.y = Math.max(e.y, f)),
    a.set(n.x, e.y, n.z),
    (PS.vx = PS.vz = PS.vy = 0),
    (PS.gr = !1));
  const p = Math.sin(3.1 * e.y);
  (r.aL.rotation.set(0.55 * p - 2.5, 0, 0.1),
    r.aR.rotation.set(-2.5 - 0.55 * p, 0, -0.1),
    (r.lL.rotation.x = -0.55 - 0.55 * p),
    (r.lR.rotation.x = 0.55 * p - 0.55),
    (gun.visible = !1),
    (player.rotation.y = face),
    (player.rotation.x = 0),
    player.scale.set(1, 1, 1),
    r.tL &&
      ((r.tL.rotation.x = r.tR.rotation.x = 0.1),
      (r.tL2.rotation.x = r.tR2.rotation.x = 0.06)));
}
function clearT(t, o, e, n, a, s) {
  const r = Math.hypot(n - t, a - o, s - e),
    i = Math.ceil(r / 0.45);
  for (let r = 1; r <= i; r++) {
    const c = r / i,
      l = t + (n - t) * c,
      f = o + (a - o) * c,
      p = e + (s - e) * c;
    for (const t of bxs(l, p))
      if (
        f < t.h + 0.1 &&
        (void 0 === t.y0 || f > t.y0) &&
        l > t.x0 - 0.25 &&
        l < t.x1 + 0.25 &&
        p > t.z0 - 0.25 &&
        p < t.z1 + 0.25
      )
        return (r - 1) / i;
  }
  return 1;
}
function camClip(t) {
  const o = (t.y || 0) + 2.4,
    e = clearT(t.x, o, t.z, cam.position.x, cam.position.y, cam.position.z);
  if (
    ((PS.cc = Math.min(e, (void 0 === PS.cc ? 1 : PS.cc) + 0.06)),
    PS.cc < 0.999)
  ) {
    const e = Math.max(PS.cc, 0.16);
    (cam.position.set(
      t.x + (cam.position.x - t.x) * e,
      o + (cam.position.y - o) * e + 5.2 * (1 - e),
      t.z + (cam.position.z - t.z) * e,
    ),
      cam.lookAt(t.x, (t.y || 0) + 1.8, t.z));
  }
}
const PKX = 900,
  ROOMS = {},
  PKW = 10,
  PKD = 8,
  eMat = (t) =>
    new THREE.MeshLambertMaterial({
      color: t,
      emissive: new THREE.Color(t).multiplyScalar(0.42),
    });
function mkRoom(t, o) {
  const e = 70 * o,
    n = new THREE.Group(),
    a = {
      x: 900,
      z: e,
      G: n,
      anim: [],
      walls: [],
      trims: [],
      spots: [],
      people: [],
    };
  (scene.add(n), (n.visible = !1));
  const s = {
      oficina: [12174548, 4587504, 4870758],
      tienda: [15327952, 8257418, 7828074],
      club: [2759242, 16732120, 1511467],
      depa: [14268826, 16765757, 6965816],
    }[t],
    r = (t, o, a, s, r, i) => {
      const c = new THREE.Mesh(t, o);
      return (
        c.position.set(900 + a, s, e + r),
        i && (c.rotation.y = i),
        n.add(c),
        c
      );
    },
    i = (t, o, e, n, a, s, i, c) =>
      r(new THREE.BoxGeometry(t, o, e), c || eMat(n), a, s, i),
    c = (t, o, n, a, s, r, c) => {
      i(t, o, n, a, s, (c || 0) + o / 2, r);
      const l = addBox(
        900 + s - t / 2,
        900 + s + t / 2,
        e + r - n / 2,
        e + r + n / 2,
        o,
      );
      return ((l.nograb = !0), l);
    },
    l = (t) => ns(new THREE.MeshBasicMaterial({ color: t }));
  r(
    new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2),
    l(394253),
    0,
    -0.03,
    0,
  );
  const f = ns(new THREE.MeshBasicMaterial({ color: s[2] }));
  r(new THREE.PlaneGeometry(20, 16).rotateX(-Math.PI / 2), f, 0, 0.02, 0);
  for (let t = -7.5; t < 10; t += 2.5)
    r(
      new THREE.PlaneGeometry(0.05, 16).rotateX(-Math.PI / 2),
      l(new THREE.Color(s[2]).multiplyScalar(1.45)),
      t,
      0.035,
      0,
    );
  const p = ns(new THREE.MeshBasicMaterial({ color: s[0] })),
    h = ns(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(s[0]).multiplyScalar(0.82),
      }),
    ),
    d = l(s[1]);
  ((a.walls = [p, h]), (a.trim = d), (a.base = s[0]));
  for (const [t, o, e, n, a] of [
    [20, 0, 8, Math.PI, p],
    [20, 0, -8, 0, p],
    [16, 10, 0, -Math.PI / 2, h],
    [16, -10, 0, Math.PI / 2, h],
  ]) {
    r(new THREE.PlaneGeometry(t, 6), a, o, 3, e, n);
    for (const a of [0.25, 5.5])
      r(new THREE.PlaneGeometry(t, 0.16), d, o, a, e, n).translateZ(0.04);
  }
  for (const [t, o, n, a] of [
    [-12, -10, -10, 10],
    [10, 12, -10, 10],
    [-10, 10, 8, 10],
    [-10, 10, -10, -8],
  ])
    addBox(900 + t, 900 + o, e + n, e + a, 14).nograb = !0;
  a.exits = [];
  for (const [t, o, n, s] of [
    [-10, "#45fff0", "SALIR", "out"],
    [10, "#ffd33d", "AZOTEA ▲", "roof"],
  ]) {
    const c = Math.sign(t),
      f = parseInt(o.slice(1), 16);
    r(
      new THREE.PlaneGeometry(2.6, 3.4),
      l(854048),
      t - 0.03 * c,
      1.7,
      1.5,
      (-c * Math.PI) / 2,
    );
    for (const o of [-1.38, 1.38])
      i(0.14, 3.6, 0.14, 0, t - 0.1 * c, 1.8, 1.5 + o, l(f));
    (i(0.14, 0.14, 2.9, 0, t - 0.1 * c, 3.6, 1.5, l(f)),
      r(
        sgG,
        mkSign(n, o),
        t - 0.12 * c,
        4.4,
        1.5,
        (-c * Math.PI) / 2,
      ).scale.set(0.55, 0.7, 1));
    const p = r(
      new THREE.RingGeometry(0.8, 1.05, 20).rotateX(-Math.PI / 2),
      l(f),
      t - 1.2 * c,
      0.07,
      1.5,
    );
    (a.anim.push((t) => p.scale.setScalar(1 + 0.08 * Math.sin(5 * t))),
      a.exits.push({ x: 900 + t - 1.2 * c, z: e + 1.5, act: s }));
  }
  const u = (t, o, s, r, i, c) => {
      const l = human(r, i);
      (scene.remove(l),
        n.add(l),
        l.position.set(900 + t, 0, e + o),
        (l.rotation.y = s),
        a.people.push({ h: l, dance: c, ph: 6 * Math.random() }));
    },
    m = (t, o, e, n, a, s, r) => i(t, o, e, 0, a, s, r, l(n));
  if ("tienda" == t) {
    for (const t of [-5, 0, 5]) {
      c(3.2, 1.5, 1, 13225688, t, 3.6);
      for (let o = 0; o < 6; o++)
        i(
          0.4,
          0.45,
          0.7,
          [16734810, 16765757, 4573439, 8257418, 16748504][(o + t + 10) % 5],
          t - 1.25 + 0.5 * o,
          1.72,
          3.6,
        );
    }
    (c(5, 1.25, 1.1, 9263659, 4.2, -4.6),
      i(5.1, 0.12, 1.2, 16119285, 4.2, 1.3, -4.6),
      u(4.2, -5.9, 0, 3046747, 1846050));
    for (let t = 0; t < 5; t++)
      m(
        2.6,
        3,
        0.12,
        [9428223, 16751258, 12582864][t % 3],
        3 * t - 6,
        1.8,
        7.9,
      );
    a.spots = [
      [-7.5, 6],
      [7.5, 5.8],
      [0, 1.4],
      [-6, -5.5],
      [7.5, -1.5],
    ];
  } else if ("oficina" == t) {
    for (const t of [-5, 0, 5])
      for (const o of [-3.8, 4])
        (c(2.6, 1.15, 1.3, 8088149, t, o),
          m(
            1.2,
            0.7,
            0.08,
            [4587504, 8257418, 10456319][((t + o + 20) | 0) % 3],
            t,
            1.65,
            o + 0.2,
          ),
          i(0.9, 1.1, 0.9, 2830658, t, 0.55, o + 1.35 * Math.sign(-o)));
    for (let t = -3; t <= 3; t++) {
      m(2.3, 3.2, 0.06, 2375802, 2.7 * t, 3, 7.93);
      for (let o = 0; o < 9; o++)
        m(
          0.2,
          0.2,
          0.05,
          [16771496, 10483455][o % 2],
          2.7 * t - 0.8 + (o % 3) * 0.8,
          2 + 0.8 * ((o / 3) | 0),
          7.88,
        );
    }
    for (const t of [-8.8, 8.8])
      (c(0.9, 0.9, 0.9, 9067066, t, -6.6),
        i(1.1, 1.3, 1.1, 3054154, t, 1.5, -6.6));
    (u(-5, 5.4, 3.14, 3622735, 2503224),
      (a.spots = [
        [-2.5, 0],
        [2.5, 6.2],
        [8.2, 5.8],
        [-8.2, 5.8],
        [2.5, -6],
      ]));
  } else if ("club" == t) {
    const t = [16732120, 4587504, 16765757, 10456319].map(l);
    for (let o = 0; o < 6; o++)
      for (let e = 0; e < 4; e++)
        r(
          new THREE.PlaneGeometry(1.55, 1.55).rotateX(-Math.PI / 2),
          t[(o + 3 * e) % 4],
          1.62 * o - 4,
          0.05,
          1.62 * e - 1.8,
        );
    const o = [16732120, 4587504, 16765757, 10456319],
      e = new THREE.Color();
    (a.anim.push((n) => {
      const a = Math.floor(2.4 * n);
      t.forEach((t, n) => {
        t.color
          .copy(e.set(o[(n + a) % 4]))
          .multiplyScalar((n + a) & 1 ? 0.95 : 0.45);
      });
    }),
      c(5.4, 1.3, 1.2, 5382250, 0, 6.2),
      m(5.5, 0.12, 1.25, 4587504, 0, 1.34, 6.2),
      u(0, 7.2, 3.14, 1118481, 2236962));
    for (const t of [-2.1, 2.1]) c(0.9, 2.2, 0.9, 1511467, t, 6.9);
    c(1.2, 1.3, 6, 3807826, -6.8, -3.4);
    for (let t = 0; t < 7; t++)
      m(0.25, 0.55, 0.25, o[t % 4], -8.9, 2.2, 0.85 * t - 6);
    for (const [t, o, e] of [
      [-2.8, -0.2, 16732120],
      [1.2, 0.8, 4587504],
      [3.4, -1.2, 16765757],
      [-0.4, 2.6, 8257418],
    ])
      u(t, o, 6 * Math.random(), e, 1839152, !0);
    const n = [-5, 0, 5].map((t, e) =>
      r(new THREE.TorusGeometry(1.2, 0.07, 6, 24), l(o[e]), t, 4.6, 7.7),
    );
    (a.anim.push((t) =>
      n.forEach((o, e) => {
        o.scale.setScalar(1 + 0.16 * Math.sin(7 * t + 2 * e));
      }),
    ),
      (a.spots = [
        [-8, 5.5],
        [7.5, 5.5],
        [7.5, -5.5],
        [-4.6, -6],
        [0, 0],
      ]));
  } else {
    (c(4.6, 1, 1.5, 9058906, -2, 4.6),
      i(4.6, 1.1, 0.35, 12081774, -2, 1.4, 5.4),
      m(4.2, 2.2, 0.1, 1732490, -2, 2.6, 7.9),
      c(2.2, 0.6, 1.2, 5913128, -2, 1.9),
      r(
        new THREE.PlaneGeometry(7, 4.4).rotateX(-Math.PI / 2),
        l(8006214),
        -2,
        0.05,
        2.4,
      ),
      c(3.4, 0.9, 5, 3428474, 7.6, -4.2),
      i(3, 0.35, 1.2, 15921126, 7.6, 1.05, -5.9),
      c(6, 1.25, 1, 11576460, -6.4, -5.9),
      i(1.6, 2.6, 0.9, 14278376, -8.8, 1.3, -3.8));
    for (const t of [8.8, -8.8])
      (c(0.9, 0.8, 0.9, 9067066, t, 6.4),
        i(1.1, 1.2, 1.1, 3054154, t, 1.35, 6.4));
    (m(0.2, 2.6, 0.2, 16767392, 3.2, 1.3, 6.6),
      (a.spots = [
        [3.5, 2],
        [-6.5, 0],
        [2, -5.5],
        [7.5, 3.8],
        [-6, 5.8],
      ]));
  }
  return a;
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
function fadeFx() {
  const t = $("fade");
  ((t.style.transition = "none"),
    (t.style.opacity = 1),
    t.offsetWidth,
    (t.style.transition = "opacity .5s"),
    (t.style.opacity = 0));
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
    zoneToast("🚪 " + r + (stars > 0 ? " · a cubierto" : "")));
}
function leaveRoom() {
  const t = PS.pk;
  if (t) {
    for (const o of t.items) {
      const t = PK.indexOf(o.q);
      t >= 0 ? (scene.remove(o.q.g), PK.splice(t, 1)) : (pkSeen[o.i][o.n] = !0);
    }
    ((t.R.G.visible = !1), (PS.pk = null));
  }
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
        void msg("🛗 Azotea · " + Math.round(n.top) + " m", 1500)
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
function roomUpdate(t) {
  const o = PS.pk;
  if (!o) return;
  const e = o.R,
    n = player.position;
  for (const t of e.anim) t(tm);
  for (const o of e.people)
    o.dance
      ? ((o.h.position.y = 0.18 * Math.abs(Math.sin(5 * tm + o.ph))),
        (o.h.rotation.y += 1.1 * t * Math.sin(tm + o.ph)),
        walk(o.h, 7 * tm + o.ph, 0.5))
      : walk(o.h, 1.6 * tm + o.ph, 0.04);
  let a = null;
  for (const t of e.exits) Math.hypot(n.x - t.x, n.z - t.z) < 1.15 && (a = t);
  a ? o.arm && pocketExit(a.act) : (o.arm = !0);
}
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
function beacon(t, o, e, n, a) {
  const s = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.9, a, 10, 1, !0),
    ns(
      new THREE.MeshBasicMaterial({
        color: n,
        transparent: !0,
        opacity: 0.2,
        depthWrite: !1,
        side: THREE.DoubleSide,
        fog: !1,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  return (s.position.set(t, o + a / 2, e), scene.add(s), s);
}
function heliPlace() {
  const t = HELI,
    o = t.home;
  ((t.x = o.x),
    (t.y = o.y),
    (t.z = o.z),
    (t.h = o.h),
    (t.vx = t.vy = t.vz = t.vf = t.rpm = 0),
    t.g.position.set(t.x, t.y, t.z),
    t.g.rotation.set(0, t.h, 0));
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
        ? "🚁 SALTO: ascender · SPRINT: descender · joystick: volar y girar"
        : "🚁 Espacio: ascender · Shift: descender · W/S: avanzar · A/D: girar · F: bajar",
      4200,
    ));
}
function heliGround(t, o, e) {
  let n = 0,
    a = !1;
  for (const [s, r] of [
    [0, 0],
    [1.7, 0],
    [-1.7, 0],
    [0, 1.7],
    [0, -1.7],
  ]) {
    const i = groundAt(t + s, o + r, e + 0.45);
    (i > n && (n = i), !s && !r && i < 0.05 && water(t, o) && (a = !0));
  }
  return a && n < 0.05 ? { y: WY + 1.6, wet: !0 } : { y: n, wet: !1 };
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
      msg("🚀 ¡Salto con jetpack! Mantén Espacio", 1700),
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
function heliUpdate(t, o) {
  const e = HELI;
  let [n, a] = axis();
  hp <= 0 && (n = a = 0);
  const s = hp > 0 && !!k.Space,
    r = !!(k.ShiftLeft || k.ShiftRight || k.ControlLeft || k.ControlRight);
  ((PS.buf = 0), (e.rpm = Math.min(1, e.rpm + 0.75 * t)));
  const i = e.rpm > 0.62,
    c = heliGround(e.x, e.z, e.y),
    l = e.y <= c.y + 0.06;
  e.vy += ((i ? (s ? 10.5 : r ? -9.5 : 0) : 0) - e.vy) * Math.min(1, 2.6 * t);
  const f = !l || e.vy > 0.5;
  if (
    ((e.yw = (e.yw || 0) + ((f ? a : 0) - (e.yw || 0)) * Math.min(1, 6 * t)), f)
  ) {
    e.h -= 1.45 * e.yw * t;
    const o = n > 0 ? 19 : n < 0 ? -9 : 0;
    e.vf += (o - e.vf) * Math.min(1, (n ? 0.7 : 0.95) * t);
  } else e.vf *= Math.exp(-6 * t);
  const p = Math.min(1, 2.6 * t);
  ((e.vx += (Math.sin(e.h) * e.vf - e.vx) * p),
    (e.vz += (Math.cos(e.h) * e.vf - e.vz) * p));
  const h = Math.max(1, Math.ceil((Math.hypot(e.vx, e.vz) * t) / 0.6));
  for (let o = 0; o < h; o++) {
    const o = { x: e.x + (e.vx * t) / h, z: e.z + (e.vz * t) / h },
      n = pushN(o, 2.5, e.y);
    if (((e.x = o.x), (e.z = o.z), n)) {
      const t = e.vx * n.x + e.vz * n.z;
      t < 0 &&
        ((e.vx -= 1.3 * t * n.x),
        (e.vz -= 1.3 * t * n.z),
        (e.vf *= 0.55),
        t < -7 &&
          ((shake = Math.max(shake, 0.5)),
          sparks(e.x - 2.4 * n.x, e.z - 2.4 * n.z, 6),
          snd(90, 0.2, "sawtooth", 0.1)));
    }
  }
  e.y += e.vy * t;
  const d = heliGround(e.x, e.z, Math.max(e.y, c.y)).y;
  (e.y < d &&
    ((e.y = Math.min(d, e.y + 14 * t + Math.max(0, -e.vy * t))),
    e.vy < 0 &&
      (e.vy < -7 && (sfxLand(14), (shake = 0.35), dust(e.x, d, e.z, 14, 5)),
      (e.vy = 0))),
    e.y > 165 && ((e.y = 165), (e.vy = Math.min(0, e.vy))),
    c.wet &&
      e.y - c.y < 4 &&
      Math.random() < 20 * t &&
      spray(e.x + 7 * R(), e.z + 7 * R(), 2, 3, 2),
    (e.g.rotation.x +=
      ((f ? (e.vf / 22) * 0.2 + 0.05 * n : 0) - e.g.rotation.x) *
      Math.min(1, 5 * t)),
    (e.g.rotation.z +=
      ((f ? a * (0.09 + (Math.abs(e.vf) / 22) * 0.17) : 0) - e.g.rotation.z) *
      Math.min(1, 5 * t)),
    player.position.set(e.x, e.y, e.z),
    (face = e.h),
    (player.visible = !1),
    (PS.gr = !1),
    dragT <= 0 && (camA += wrap(e.h - camA) * Math.min(1, 2.6 * t)));
}
function heliAnim(t) {
  const o = HELI;
  if (!PS.heli) {
    o.rpm > 0 && (o.rpm = Math.max(0, o.rpm - 0.35 * t));
    const e = heliGround(o.x, o.z, o.y);
    (o.y > e.y + 0.05
      ? ((o.vy = Math.max(-7, o.vy - 9 * t)),
        (o.y = Math.max(e.y, o.y + o.vy * t)),
        (o.rpm = Math.max(o.rpm, 0.6)))
      : (o.vy = 0),
      (o.vx *= 0.9),
      (o.vz *= 0.9),
      (o.vf = 0),
      (o.g.rotation.x *= 0.9),
      (o.g.rotation.z *= 0.9));
    const n = player.position,
      a = n.x - o.x,
      s = n.z - o.z,
      r = Math.hypot(a, s);
    !(r < 2.1 && r > 0.01 && n.y < o.y + 2.2 && n.y > o.y - 2) ||
      inCar ||
      inBoat ||
      PS.pk ||
      PS.lad ||
      PS.climb ||
      ((n.x = o.x + (a / r) * 2.1), (n.z = o.z + (s / r) * 2.1));
  }
  (o.g.position.set(o.x, o.y, o.z),
    (o.g.rotation.y = o.h),
    (o.ang += t * o.rpm * 34),
    (o.rot.rotation.y = o.ang),
    (o.tail.rotation.x = 1.4 * o.ang),
    (o.disc.material.opacity = 0.16 * o.rpm),
    (o.bl.visible = Math.floor(2.5 * tm) % 2 == 0),
    (o.beam.visible =
      !PS.heli && Math.hypot(o.x - o.home.x, o.z - o.home.z) < 8),
    (o.g.visible =
      Math.hypot(o.x - cam.position.x, o.z - cam.position.z) < 320));
}
const jetMesh = new THREE.Group(),
  jetFl = [];
function jetModel(t, o) {
  (box(0.34, 1.05, 0.34, 14212584, -0.24, 0, 0, t),
    box(0.34, 1.05, 0.34, 14212584, 0.24, 0, 0, t),
    box(0.5, 0.55, 0.18, 16742938, 0, 0.1, 0.12, t));
  for (const e of [-0.24, 0.24]) {
    (box(0.38, 0.14, 0.38, 4587504, e, 0.38, 0, t),
      box(0.24, 0.18, 0.24, 3158090, e, -0.6, 0, t));
    const n = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 1, 7).rotateX(Math.PI).translate(0, -0.5, 0),
      ns(
        new THREE.MeshBasicMaterial({
          color: 7336959,
          transparent: !0,
          opacity: 0.85,
          depthWrite: !1,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    (n.position.set(e, -0.68, 0), (n.visible = !1), t.add(n), o && o.push(n));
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
    flt("🚀 ¡JETPACK!", t.x, t.y + 4, t.z, "#ff9a3d"),
    msg(
      document.body.classList.contains("tc")
        ? "🚀 Jetpack: salta y mantén SALTO para volar · SPRINT en el aire: planear"
        : "🚀 Jetpack: salta y mantén Espacio para volar · Shift en el aire: planear · el combustible se recarga",
      4800,
    ));
}
function jetPre(t, o, e, n) {
  if (((PS.jetOn = !1), (PS.glide = !1), !PS.jet)) return;
  if (PS.gr)
    return (
      (PS.jetHold = 0),
      (PS.fuel = Math.min(100, PS.fuel + 26 * t)),
      void (
        k.Space &&
        tired &&
        PS.buf > 0 &&
        ((PS.vy = 7), (PS.gr = !1), (PS.buf = 0))
      )
    );
  PS.jetHold = k.Space ? (PS.jetHold || 0) + t : 0;
  const a = !(!k.ShiftLeft && !k.ShiftRight);
  if (
    (k.Space && PS.jetHold > 0.15 && PS.fuel > 0
      ? ((PS.jetOn = !0),
        (PS.pad = null),
        (PS.vy = Math.min(10, PS.vy + 58 * t)),
        player.position.y > 150 && (PS.vy = Math.min(PS.vy, 28 * t)),
        (PS.fuel = Math.max(0, PS.fuel - 19 * t)),
        (PS.coy = 0),
        (PS.jumped = !1),
        (PS.long = !1))
      : ((PS.fuel = Math.min(100, PS.fuel + (a ? 7 : 11) * t)),
        a && PS.vy < -2.5 && ((PS.glide = !0), (PS.pad = null))),
    PS.jetOn || PS.glide)
  ) {
    const s = o > 0 ? e : PS.glide ? Math.sin(face) : 0,
      r = o > 0 ? n : PS.glide ? Math.cos(face) : 0,
      i = PS.glide ? 15 : a ? 18 : 12,
      c = Math.min(1, 2.8 * t);
    ((PS.vx += (s * i - PS.vx) * c), (PS.vz += (r * i - PS.vz) * c));
  }
}
function jetPost() {
  PS.glide && PS.vy < -3.4 && (PS.vy = -3.4);
}
function jetAnim(t) {
  for (const o of JETS)
    (o.got &&
      !PS.jet &&
      ((o.cd -= t),
      o.cd <= 0 && ((o.got = !1), (o.g.visible = !0), (o.beam.visible = !0))),
      o.got ||
        ((o.g.rotation.y += 2 * t),
        (o.g.position.y = o.y + 1.6 + 0.2 * Math.sin(3 * tm)),
        !PS.pk &&
          !inCar &&
          !PS.heli &&
          hp > 0 &&
          Math.hypot(player.position.x - o.x, player.position.z - o.z) < 2.2 &&
          Math.abs(player.position.y - o.y) < 2.6 &&
          jetEquip(o)));
  jetMesh.visible = !!PS.jet;
  const o = !(!PS.jet || !PS.jetOn);
  for (const t of jetFl)
    ((t.visible = o || !(!PS.jet || !PS.glide)),
      t.scale.set(1, (o ? 1 : 0.35) * (0.8 + 0.5 * Math.random()), 1));
  if (o) {
    const o = player.position;
    Math.random() < 34 * t &&
      puff(
        o.x - 0.7 * Math.sin(face) + 0.4 * R(),
        o.y + 1.3,
        o.z - 0.7 * Math.cos(face) + 0.4 * R(),
        R(),
        -5,
        R(),
        0.35,
        "n",
        1.2,
      );
  }
}
const ORBS = [];
let orbN = 0;
function addOrb(t, o, e, n) {
  return (
    !ORBS.some((n) => Math.hypot(n.x - t, n.y - o, n.z - e) < 5) &&
    (ORBS.push({ x: t, y: o, z: e, kind: n, got: !1 }), !0)
  );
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
  const t = pp(),
    o = (t.y || 0) + 1.5,
    e = PS.heli ? 4.4 : inCar ? 3.4 : 2.3;
  for (let n = 0; n < ORBS.length; n++) {
    const a = ORBS[n];
    let s = 0;
    if (!a.got) {
      const r = a.y + 0.22 * Math.sin(2.6 * tm + n);
      ((s = 1),
        hp > 0 &&
          !PS.pk &&
          Math.abs(t.x - a.x) < e &&
          Math.abs(t.z - a.z) < e &&
          Math.hypot(t.x - a.x, o - r, t.z - a.z) < e &&
          (takeOrb(a), (s = 0)),
        orbO.position.set(a.x, r, a.z),
        orbO.rotation.set(0, 2.2 * tm + n, 0));
    }
    (orbO.scale.setScalar(s),
      orbO.updateMatrix(),
      orbM.setMatrixAt(n, orbO.matrix),
      s && orbO.scale.setScalar(1 + 0.18 * Math.sin(6 * tm + n)),
      orbO.updateMatrix(),
      orbH.setMatrixAt(n, orbO.matrix));
  }
  orbM.instanceMatrix.needsUpdate = orbH.instanceMatrix.needsUpdate = !0;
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
    banner("◈ Orbe " + orbN + "/" + ORBS.length, "+$" + o, "#45fff0"),
    orbN == ORBS.length
      ? ((money += 5e3), msg("🏆 ¡TODOS LOS ORBES NEÓN! +$5000", 3600))
      : orbN % 10 == 0 &&
        ((money += 500), msg("◈ " + orbN + " orbes · bono +$500", 2200)));
}
function sfxOrb(t) {
  const o = 620 * Math.pow(2, (t % 8) / 12);
  [1, 1.26, 1.5, 2].forEach((t, e) =>
    later(55 * e, () => tone(o * t, o * t * 1.01, 0.13, "triangle", 0.06)),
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
function vertUpdate(t) {
  for (const o of SPIN8) o.rotation.y += 0.55 * t;
  (vertTriggers(t),
    roomUpdate(t),
    heliAnim(t),
    jetAnim(t),
    orbUpdate(),
    (PADM2.opacity = 0.35 + 0.4 * Math.abs(Math.sin(4.5 * tm))));
  for (const t of PADS) {
    const o =
      Math.abs(t.x - cam.position.x) < 120 &&
      Math.abs(t.z - cam.position.z) < 120;
    ((t.g.visible = o),
      o &&
        (t.g.position.y =
          t.y + 0.24 + 0.18 * Math.abs(Math.sin(4 * tm + t.x))));
  }
}
function drawVertMini(t) {
  const o = (t, o, e, n) => {
    const a = (E + MM - t - mx0) * K,
      s = (E + MM - o - my0) * K;
    a < -4 ||
      s < -4 ||
      a > 164 ||
      s > 164 ||
      ((mc.fillStyle = e),
      mc.beginPath(),
      mc.moveTo(a, s - n),
      mc.lineTo(a + n, s),
      mc.lineTo(a, s + n),
      mc.lineTo(a - n, s),
      mc.closePath(),
      mc.fill());
  };
  for (const e of ORBS)
    !e.got &&
      Math.abs(e.x - t.x) < 75 &&
      Math.abs(e.z - t.z) < 75 &&
      o(e.x, e.z, "#45fff0", 3);
  for (const e of PADS)
    "street" == e.kind &&
      Math.abs(e.x - t.x) < 75 &&
      Math.abs(e.z - t.z) < 75 &&
      o(e.x, e.z, "#ff4fd8", 2.6);
  PS.heli || o(HELI.x, HELI.z, "#ff4fd8", 6);
  for (const t of JETS) t.got || o(t.x, t.z, "#ff9a3d", 5.5);
}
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
  for (const t of BR) {
    const o = Math.abs(Math.round(t / 60)) % 2;
    for (const e of [-1, 1]) {
      const n = t + 8.25 * e;
      (sbox(0.2, 0.12, 38, NEDGE[o], n, 1.27, -30),
        sbox(0.08, 0.1, 38, NEDGE[1 - o], n + 0.28 * e, 0.34, -30));
      for (const t of [-48.6, -11.4])
        (sbox(0.5, 5.2, 0.5, mat(3817301), n, 2.6, t),
          sbox(0.18, 5.2, 0.18, NEDGE[1 - o], n + 0.32 * e, 2.6, t),
          sbox(0.62, 0.4, 0.62, NEDGE[o], n, 5.35, t));
    }
  }
  flushBatch();
}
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
function trailSeg(t, o, e, n, a, s, r) {
  const i = TRL[(tri_ = (tri_ + 1) % 420)];
  ((i.x = t),
    (i.z = o),
    (i.h = e),
    (i.w = n),
    (i.d = a),
    (i.l = i.ml = s),
    i.c.setHex(r),
    (i.y = -1.2 + (seaAmp > 0.075 ? waveH(t, o, tm) : 0) + (tri_ % 5) * 0.003));
}
const TRCOL = [2287871, 16728016, 9071615, 16765757];
function trailUpdate(t) {
  if (((trT -= t), trT <= 0)) {
    trT = 0.04;
    for (let t = 0; t < BOATS.length; t++) {
      const o = BOATS[t];
      if (o.dead || o.air || o.sp < 4.5) continue;
      const e = o.g.position;
      if (
        Math.abs(e.x - cam.position.x) > 150 ||
        Math.abs(e.z - cam.position.z) > 150
      )
        continue;
      const n = Math.sin(o.h),
        a = Math.cos(o.h),
        s = "moto" == o.ty ? 1.7 : 3.1,
        r = Math.min(4.6, 0.14 * o.sp + 0.9),
        i = o.police
          ? t % 2
            ? 3894271
            : 16726832
          : o === inBoat
            ? "moto" == o.ty
              ? TRCOL[1]
              : TRCOL[0]
            : TRCOL[t % 3];
      for (const t of [-1, 1]) {
        const c = t * (0.62 * o.T.w);
        trailSeg(
          e.x - n * s + a * c,
          e.z - a * s - n * c,
          o.h + 0.07 * t,
          0.5,
          r,
          o === inBoat ? 1.5 : 1,
          i,
        );
      }
    }
    if (PS.swim && PS.mv && !inCar && !inBoat) {
      const t = player.position;
      trailSeg(
        t.x - 1.2 * Math.sin(face),
        t.z - 1.2 * Math.cos(face),
        face,
        0.5,
        0.9,
        0.9,
        TRCOL[0],
      );
    }
  }
  const o = 0.55 + 0.45 * night;
  for (let e = 0; e < 420; e++) {
    const n = TRL[e];
    if (n.l <= -1) continue;
    if (((n.l -= t), n.l <= 0)) {
      (trO.scale.setScalar(0),
        trO.updateMatrix(),
        trail.setMatrixAt(e, trO.matrix),
        (n.l = -2));
      continue;
    }
    const a = n.l / n.ml;
    (trO.position.set(n.x, n.y, n.z),
      trO.rotation.set(0, n.h, 0),
      trO.scale.set(n.w * (1 + 1.7 * (1 - a)), 1, n.d),
      trO.updateMatrix(),
      trail.setMatrixAt(e, trO.matrix),
      trail.setColorAt(e, trC.copy(n.c).multiplyScalar(a * a * o)));
  }
  ((trail.instanceMatrix.needsUpdate = !0),
    trail.instanceColor && (trail.instanceColor.needsUpdate = !0));
}
function trailClear() {
  for (const t of TRL) t.l > 0 && (t.l = 0.001);
}
function neonUpdate(t) {
  ((HOLO.u.uTime.value = tm % 1e3), (HOLO.u.uNight.value = night));
  for (let t = 0; t < 3; t++) UGM[t].opacity = 0.5 + 0.45 * night;
  trailUpdate(t);
}
const HUDC = {};
function setTxt(t, o) {
  HUDC[t] !== o && ((HUDC[t] = o), ($(t).textContent = o));
}
const GEARS = [0, 5.7, 10.7, 15.6, 20.5, 26, 60];
function gearOf(t) {
  if (t < -0.6) return { g: "R", n: 0, rpm: clamp(-t / 12, 0, 1) };
  if (t < 0.6) return { g: "N", n: 0, rpm: 0.06 };
  let o = 1;
  for (; o < 6 && t >= GEARS[o];) o++;
  const e = GEARS[o - 1],
    n = GEARS[o];
  return {
    g: String(o),
    n: o,
    rpm: clamp(0.28 + (0.72 * (t - e)) / (n - e), 0, 1),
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
      ((o.textContent = t < stars ? "★" : "☆"),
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
function banner(t, o, e) {
  const n = $("banner");
  (($("bant").textContent = t),
    ($("bans").textContent = o || ""),
    n.style.setProperty("--bc", e || "#ff4fd8"),
    n.classList.remove("on"),
    n.offsetWidth,
    n.classList.add("on"),
    clearTimeout(banT),
    (banT = setTimeout(() => n.classList.remove("on"), 1500)));
}
function hideBanner() {
  (clearTimeout(banT), $("banner").classList.remove("on"));
}
const CF = { pitch: 0, zoom: 1, lift: 0, pull: 1 },
  SENS = [0.4, 0.6, 0.8, 1, 1.25, 1.5, 1.8],
  VOLS = [0.25, 0.5, 0.75, 1],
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
  ((AIM.p = 0),
    (CF.pitch = 0),
    (CF.zoom = 1),
    (CF.lift = 0),
    (dragT = 0),
    (camA = inCar ? inCar.h : inBoat ? inBoat.h : PS.heli ? HELI.h : face));
}
function camKeys(t, o) {
  hp <= 0 ||
    (k.KeyQ && camLook(2.2 * o, 0),
    k.KeyE && camLook(2.2 * -o, 0),
    k.KeyR && camLook(0, 1.3 * o),
    k.KeyX && camLook(0, 1.3 * -o),
    drag && drag.m && (dragT = Math.max(dragT, 1.2)));
}
function camSight(t, o, e, n, a, s) {
  const r = Math.hypot(n - t, a - o, s - e),
    i = Math.ceil(r / 0.5);
  for (let r = 1; r <= i; r++) {
    const c = r / i,
      l = t + (n - t) * c,
      f = o + (a - o) * c,
      p = e + (s - e) * c;
    for (const t of bxs(l, p))
      if (
        t.h >= 2.3 &&
        f < t.h + 0.1 &&
        (void 0 === t.y0 || f > t.y0) &&
        l > t.x0 - 0.2 &&
        l < t.x1 + 0.2 &&
        p > t.z0 - 0.2 &&
        p < t.z1 + 0.2 &&
        (t.x1 - t.x0 > 2.2 || t.z1 - t.z0 > 2.2)
      )
        return (r - 1) / i;
  }
  return 1;
}
function freeCam(t, o, e, n, a, s, r) {
  const i = e - n,
    c = Math.atan2(i, o),
    l = Math.hypot(o, i),
    f = -Math.sin(camA),
    p = -Math.cos(camA);
  let h = clamp(c + CF.pitch, -0.14, 1.36);
  s && (h = Math.max(h, c - 0.12));
  const d = l * (s ? clamp(CF.zoom, 0.8, 1.25) : CF.zoom),
    u = (t.y || 0) + 1.9,
    m = (o) => {
      const e = Math.cos(o) * d;
      return camSight(
        t.x,
        u,
        t.z,
        t.x + f * e,
        n + Math.sin(o) * d,
        t.z + p * e,
      );
    },
    x = !s && a < 0.5,
    M = !!(inCar || inBoat || PS.heli);
  let y = 0,
    g = 1;
  if (x && ((g = m(h)), g < 0.97)) {
    let t = g;
    for (const o of [0.2, 0.4, 0.62]) {
      if (h + o > 1.36) break;
      const e = m(h + o);
      if ((e > t + 0.05 && ((t = e), (y = o)), e >= 0.97)) break;
    }
  }
  CF.lift += (y - CF.lift) * Math.min(1, (y > CF.lift ? 6 : 2.2) * r);
  const b = Math.min(1.36, h + CF.lift);
  let T = 1;
  if (x) {
    const t = m(b);
    t < 0.999 && (T = Math.max(Math.min(1, (M ? 5 : 2.6) / d), t - 0.02));
  }
  CF.pull += (T - CF.pull) * Math.min(1, (T < CF.pull ? 13 : 3.2) * r);
  const S = d * CF.pull,
    z = Math.cos(b) * S,
    E = t.x + f * z,
    v = t.z + p * z;
  let w = n + Math.sin(b) * S + 2.6 * (1 - CF.pull),
    P = n + Math.max(0, 0.14 - b) * d * 1.5;
  (!s && a < 0.5 && (w = Math.max(w, (water(E, v) ? WY : 0) + 0.7)),
    cam.position.set(
      E + R() * shake,
      w + (-0.62 - w) * a + R() * shake,
      v + R() * shake,
    ),
    cam.lookAt(t.x, P + (-0.85 - P) * a, t.z));
}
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
  const t = GUNSTY[cur];
  t
    ? ((gun.material = mat(t[3])),
      gun.scale.set(t[0], t[1], t[2]),
      (gun.rotation.x = Math.PI / 2),
      gun.position.set(0, -0.98 - 0.12 * t[2], 0.1))
    : (gun.material = NOGUN);
}
gunLook();
const ammoOwned = () => [1, 2, 3, 4, 5].filter((t) => OWN[t]);
function addAmmo(t) {
  for (const o of ammoOwned())
    AM[o] !== 1 / 0 &&
      (AM[o] = Math.min(3 * WP[o].give, AM[o] + Math.ceil(WP[o].give * t)));
}
function giveWeapon(t) {
  const o = !OWN[t];
  if (
    ((OWN[t] = !0),
    AM[t] !== 1 / 0 &&
      (AM[t] = Math.min(Math.max(3 * WP[t].give, AM[t]), AM[t] + WP[t].give)),
    o)
  ) {
    const o = cur != HANDS;
    (o && setWeapon(t),
      banner(
        WP[t].ic + " " + WP[t].n,
        o
          ? "Nueva arma equipada · 0 para guardarla"
          : "Nueva arma en tu inventario · tecla " + WKEY(t) + " para sacarla",
        "#ff7a1f",
      ),
      sfx([440, 660, 990, 1320]));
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
          (scare(t.x, t.z, 14),
          tm - (void 0 === o.repT ? -99 : o.repT) > 6 &&
            ((o.repT = tm), report("assault", n.x, n.z)))));
}
const ROCKETS = [],
  rkG = new THREE.CylinderGeometry(0.16, 0.22, 0.95, 7).rotateX(Math.PI / 2),
  rkM = new THREE.MeshBasicMaterial({ color: 16769162 });
function fireRocket(t) {
  const o = player.position,
    e = o.y + 1.76;
  aimT = 0.5;
  let n = null,
    a = 0.4,
    s = 0,
    r = e,
    i = 0;
  if (AIM.on) {
    const o = muzzleCheck(aimRay(0, t.rng)),
      e = muzzlePos(camA + AIM.ry, AIM.p + AIM.rp);
    let n = o.x - e.x,
      a = o.y - e.y,
      s = o.z - e.z;
    const r = Math.hypot(n, a, s) || 1;
    return (
      (n /= r),
      (a /= r),
      (s /= r),
      (face = camA + AIM.ry),
      (player.rotation.y = face),
      (AIM.last = [o]),
      void rocketSpawn(t, e.x, e.y, e.z, 48 * n, 48 * a, 48 * s)
    );
  }
  for (const e of enemies
    .filter((t) => !t.dead && !t.civ)
    .concat(cars.filter((t) => !t.dead && t !== inCar))) {
    const s = e.g.position,
      r = s.x - o.x,
      i = s.z - o.z,
      c = Math.hypot(r, i),
      l = Math.abs(wrap(Math.atan2(r, i) - face));
    l < a && c < t.rng && c > 4 && ((a = l), (n = e));
  }
  n &&
    ((s = n.g.position.x),
    (i = n.g.position.z),
    (r = n.g.position.y + 1.2),
    (face = Math.atan2(s - o.x, i - o.z)),
    (player.rotation.y = face));
  const c = Math.sin(face),
    l = Math.cos(face),
    f = n ? Math.hypot(s - o.x, i - o.z) : 1;
  rocketSpawn(
    t,
    o.x + 1.2 * c,
    e,
    o.z + 1.2 * l,
    48 * c,
    n ? ((r - e) / f) * 48 : 0,
    48 * l,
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
    shotFired(i.x, i.z),
    provoke(null, i.x, i.z, 22),
    scare(i.x, i.z, 45),
    sfxShot(5));
}
function rocketHit(t) {
  for (const o of bxs(t.x, t.z))
    if (
      t.y < o.h &&
      (void 0 === o.y0 || t.y > o.y0) &&
      t.x > o.x0 &&
      t.x < o.x1 &&
      t.z > o.z0 &&
      t.z < o.z1
    )
      return {};
  if (t.y < (water(t.x, t.z) ? WY : 0)) return {};
  for (const o of enemies)
    if (
      !o.dead &&
      Math.hypot(o.g.position.x - t.x, o.g.position.z - t.z) < 1.5 &&
      Math.abs(o.g.position.y + 1.1 - t.y) < 1.6
    )
      return { e: o };
  for (const o of cars)
    if (
      !o.dead &&
      o !== inCar &&
      Math.hypot(o.g.position.x - t.x, o.g.position.z - t.z) < 2.4 &&
      Math.abs(o.g.position.y + 1.1 - t.y) < 2
    )
      return { c: o };
  for (const o of BOATS)
    if (
      !o.dead &&
      Math.hypot(o.g.position.x - t.x, o.g.position.z - t.z) < o.T.w + 1.2 &&
      Math.abs(o.g.position.y + 1 - t.y) < 2.4
    )
      return { q: o };
  return null;
}
function rocketUpdate(t) {
  for (let o = ROCKETS.length - 1; o >= 0; o--) {
    const e = ROCKETS[o];
    let n = null;
    const a = Math.max(1, Math.ceil((48 * t) / 0.5));
    for (let o = 0; o < a && !n; o++)
      ((e.x += (e.vx * t) / a),
        (e.y += (e.vy * t) / a),
        (e.z += (e.vz * t) / a),
        (e.l += (48 * t) / a),
        (n = rocketHit(e)),
        !n && e.l > e.rng && (n = {}));
    if (
      (e.m.position.set(e.x, e.y, e.z),
      Math.random() < 50 * t &&
        puff(e.x, e.y, e.z, R(), R() + 0.5, R(), 0.5, "s", 1.1),
      n)
    ) {
      (scene.remove(e.m), ROCKETS.splice(o, 1));
      const t = { byP: tm };
      if (n.c) {
        const t = n.c;
        ((t.byP = tm), t.cop && reportCop(t, e.x, e.z), carDmg(t, 140));
      }
      if (n.q) {
        const t = n.q;
        ((t.byP = tm), t.police && reportCop(t, e.x, e.z), boatDmg(t, 140));
      }
      boom(e.x, e.z, t);
    }
  }
}
function clearRockets() {
  for (const t of ROCKETS) scene.remove(t.m);
  ROCKETS.length = 0;
}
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
    PS.pk ||
    PS.hang ||
    PS.climb
  );
}
function aimSet(t) {
  t !== AIM.on &&
    ((AIM.on = t),
    t
      ? ((AIM.p = clamp(0.7 * -CF.pitch, -0.4, 0.45)),
        (AIM.rp = AIM.ry = 0),
        (AIM.bloom = 0),
        drag && (drag.shot = !0))
      : ((camA += AIM.ry),
        (CF.pitch = clamp(0.45 * -AIM.p, -0.45, 0.7)),
        (AIM.rp = AIM.ry = 0),
        (dragT = Math.max(dragT, 1.6)),
        document.pointerLockElement !== c ||
          2 & AIM.mb ||
          document.exitPointerLock()));
}
function aimClear() {
  ((AIM.mb = 0),
    (AIM.tch = !1),
    aimSet(!1),
    (AIM.k = 0),
    AIM.hid &&
      ((AIM.hid = !1), inCar || inBoat || PS.heli || (player.visible = !0)),
    document.pointerLockElement === c && document.exitPointerLock(),
    crossUpdate());
}
function aimUpdate(t) {
  const o = aimHeld(),
    e = aimAllowed();
  (o && e && !armed()
    ? AIM.warned ||
      ((AIM.warned = !0),
      msg(
        "✋ Manos vacías: saca un arma para apuntar (" +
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
function solidAt(t, o, e) {
  for (const n of bxs(t, e))
    if (
      o < n.h &&
      (void 0 === n.y0 || o > n.y0) &&
      t > n.x0 &&
      t < n.x1 &&
      e > n.z0 &&
      e < n.z1
    )
      return !0;
  return !1;
}
function freeLen(t, o, e, n, a, s, r) {
  for (let i = 0.15; i <= r + 0.2; i += 0.15)
    if (solidAt(t + n * i, o + a * i, e + s * i))
      return Math.max(0, Math.min(r, i - 0.35));
  return r;
}
function rayStatic(t, o, e, n) {
  const a = (e) => {
    const n = t.x + o.x * e,
      a = t.y + o.y * e,
      s = t.z + o.z * e;
    return a < WY || (a < -0.02 && !water(n, s)) || solidAt(n, a, s);
  };
  for (let t = e; t < n; t += 0.3)
    if (a(t)) {
      let o = Math.max(e, t - 0.3),
        n = t;
      for (let t = 0; t < 4; t++) {
        const t = (o + n) / 2;
        a(t) ? (n = t) : (o = t);
      }
      return n;
    }
  return n;
}
function rayCyl(t, o, e, n, a, s, r) {
  const i = t.x - e,
    c = t.z - n,
    l = o.x * o.x + o.z * o.z;
  if (l < 1e-6) return -1;
  const f = i * o.x + c * o.z,
    p = f * f - l * (i * i + c * c - a * a);
  if (p < 0) return -1;
  const h = Math.sqrt(p);
  let d = (-f - h) / l,
    u = (-f + h) / l;
  if (Math.abs(o.y) > 1e-6) {
    let e = (s - t.y) / o.y,
      n = (r - t.y) / o.y;
    if (e > n) {
      const t = e;
      ((e = n), (n = t));
    }
    ((d = Math.max(d, e)), (u = Math.min(u, n)));
  } else if (t.y < s || t.y > r) return -1;
  return u < d || u < 0 ? -1 : Math.max(0, d);
}
function rayBox(t, o, e, n, a, s, r, i, c) {
  const l = Math.cos(a),
    f = Math.sin(a),
    p = t.x - e,
    h = t.z - n;
  let d = 0,
    u = 1e9;
  for (const [e, n, a, m] of [
    [p * l - h * f, o.x * l - o.z * f, -s, s],
    [t.y, o.y, r, i],
    [p * f + h * l, o.x * f + o.z * l, -c, c],
  ]) {
    if (Math.abs(n) < 1e-7) {
      if (e < a || e > m) return -1;
      continue;
    }
    let t = (a - e) / n,
      o = (m - e) / n;
    if (t > o) {
      const e = t;
      ((t = o), (o = e));
    }
    if ((t > d && (d = t), o < u && (u = o), d > u)) return -1;
  }
  return d;
}
function rayActors(t, o, e, n) {
  const a = { t: n, hit: null, kind: "" },
    s = (t, o, n) => {
      t >= e && t < a.t && ((a.t = t), (a.hit = o), (a.kind = n));
    },
    r = (o) => Math.abs(o.x - t.x) > n + 4 || Math.abs(o.z - t.z) > n + 4;
  for (const e of enemies) {
    if (e.dead || r(e.g.position)) continue;
    const n = e.g.position;
    s(rayCyl(t, o, n.x, n.z, 0.6, n.y, n.y + 2.2), e, "e");
  }
  for (const e of cars) {
    if (e === inCar || r(e.g.position)) continue;
    const n = e.g.position;
    s(
      rayBox(
        t,
        o,
        n.x,
        n.z,
        e.h + (e.spin || 0),
        e.moto ? 0.5 : 1.15,
        e.y + 0.15,
        e.y + ("van" == e.ty ? 2.55 : e.moto ? 2.3 : 1.85),
        e.moto ? 1.4 : 2.2,
      ),
      e,
      "c",
    );
  }
  for (const e of BOATS) {
    if (e.dead || e === inBoat || r(e.g.position)) continue;
    const n = e.g.position;
    s(rayCyl(t, o, n.x, n.z, e.T.w + 0.45, n.y - 0.15, n.y + 1.9), e, "b");
  }
  return a;
}
const _cd = new THREE.Vector3(),
  _cr = new THREE.Vector3(),
  _cu = new THREE.Vector3();
function aimRay(t, o) {
  const e = cam.position.clone();
  cam.getWorldDirection(_cd);
  const n = _cd.clone();
  if (t > 0) {
    (_cr.crossVectors(n, cam.up).normalize(), _cu.crossVectors(_cr, n));
    const o = Math.sqrt(Math.random()) * t * 0.5,
      e = 6.2832 * Math.random();
    n.addScaledVector(_cr, Math.cos(e) * o)
      .addScaledVector(_cu, Math.sin(e) * o)
      .normalize();
  }
  const a = player.position,
    s = Math.max(
      0.2,
      (a.x - e.x) * n.x + (a.y + 1.6 - e.y) * n.y + (a.z - e.z) * n.z + 0.25,
    ),
    r = rayActors(e, n, s, s + o),
    i = rayStatic(e, n, s, r.t),
    c = Math.min(i, r.t),
    l = i < r.t - 0.001;
  return {
    o: e,
    d: n,
    t: c,
    x: e.x + n.x * c,
    y: e.y + n.y * c,
    z: e.z + n.z * c,
    hit: l ? null : r.hit,
    kind: l ? "" : r.kind,
  };
}
function muzzleCheck(t) {
  const o = player.position,
    e = o.x,
    n = o.y + (PS.swim ? 1.55 : 1.72),
    a = o.z,
    s = t.x - e,
    r = t.y - n,
    i = t.z - a,
    c = Math.hypot(s, r, i) || 1,
    l = { x: s / c, y: r / c, z: i / c },
    f = rayStatic({ x: e, y: n, z: a }, l, 0.3, Math.max(0.3, c - 0.45));
  return (
    f < c - 0.5 &&
      ((t.x = e + l.x * f),
      (t.y = n + l.y * f),
      (t.z = a + l.z * f),
      (t.hit = null),
      (t.kind = ""),
      (t.blocked = !0)),
    t
  );
}
function muzzlePos(t, o) {
  const e = player.position,
    n = Math.sin(t),
    a = Math.cos(t),
    s = Math.cos(o),
    r = {
      x: e.x + 0.98 * n * s + 0.38 * a,
      y: e.y + (PS.swim ? 1.5 : 1.62) + 0.98 * Math.sin(o),
      z: e.z + 0.98 * a * s - 0.38 * n,
    };
  return (solidAt(r.x, r.y, r.z) && ((r.x = e.x), (r.z = e.z)), r);
}
function aimSpreadNow(t) {
  const o = Math.hypot(PS.vx, PS.vz) > 1.2,
    e = !PS.gr && !PS.swim;
  return (
    t.aspr +
    AIM.bloom * (t.pel > 1 ? 0.35 : t.scope ? 0.15 : 1) +
    (o ? 0.4 * t.aspr + (t.scope, 0.012) : 0) +
    (e ? 0.5 * t.spr + 0.02 : 0) +
    (PS.swim ? 0.25 * t.spr : 0)
  );
}
const falloff = (t, o) =>
  t.fall
    ? 1 - clamp((o - t.fall[0]) / (t.rng - t.fall[0]), 0, 1) * (1 - t.fall[1])
    : 1;
function recoil(t) {
  const o = WP.indexOf(t);
  ((AIM.bloom = Math.min(t.pel > 1 ? 0.07 : 0.075, AIM.bloom + t.blm)),
    (AIM.fireT = 0.09),
    (PS.kick = Math.min(0.55, (PS.kick || 0) + 4.2 * t.kick)),
    AIM.on &&
      ((AIM.rp += t.kick * (0.85 + 0.3 * Math.random())),
      (AIM.ry += R() * t.kick * 0.6)),
    (shake = Math.max(shake, [0.07, 0.045, 0.28, 0.08, 0.3, 0.34][o] || 0.05)));
}
function applyHit(t, o, e, n, a) {
  const s = t.hit,
    r = t.x,
    i = t.z;
  if (s)
    if (
      (sparks(r, i, 2),
      a && sfxImpact("e" == t.kind ? "body" : "car"),
      (AIM.hitT = 0.13),
      AIM.scored || ((AIM.scored = !0), PROG.stats.hits++),
      "b" == t.kind)
    ) {
      const t = s.dead;
      s.byP = tm;
      const n = s.police;
      (boatDmg(s, 0.6 * o),
        n && reportCop(s, r, i),
        !t &&
          s.dead &&
          ((AIM.killT = 0.25),
          s.wasPol ||
            ((money += 60),
            flt("¡Embarcación destruida! +$60", r, 3, i, "#ffd33d"),
            e && comboCd("Demolición aérea", 30, 4))));
    } else if ("c" == t.kind) {
      const t = s.dead;
      ((s.byP = tm),
        s.cop && !t && reportCop(s, r, i),
        carDmg(s, 0.6 * o),
        (s.pan = 4),
        !t &&
          s.dead &&
          ((AIM.killT = 0.25),
          s.cop ||
            ((money += 60),
            flt(
              "¡Coche destruido! +$60",
              s.g.position.x,
              4,
              s.g.position.z,
              "#ffd33d",
            ),
            e && combo("Demolición aérea", 30))));
    } else {
      if (s.dead) return;
      s.hp -= o * (e ? 1.25 : 1);
      const t = !s.civ;
      if (
        (t && !s.pol && provoke(s, n.x, n.z, 24),
        e && t && !PS.hitJ && ((PS.hitJ = !0), combo("Tiro aéreo", 15)),
        s.hp <= 0 && !s.dead)
      )
        ((AIM.killT = 0.25),
          killEnemy(s, !1),
          t &&
            (e
              ? combo("¡Abatido en el aire!", 40)
              : tm - PS.landT < 1.2 && combo("Aterrizaje letal", 25)));
      else if (!s.dead && o > 9) {
        const t = s.g.position,
          o = Math.hypot(t.x - n.x, t.z - n.z) || 1;
        tm > (s.flinch || 0) &&
          ((s.flinch = tm + 0.5),
          stumble(s, (t.x - n.x) / o, (t.z - n.z) / o, 2.2));
      }
    }
  else if (a && void 0 !== t.t)
    for (let o = 0; o < 3; o++)
      puff(
        r,
        t.y,
        i,
        3 * R(),
        2.5 * Math.random(),
        3 * R(),
        0.35,
        t.y < WY + 0.1 ? "w" : "s",
        0.55,
      );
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
    shotFired(a.x, a.z),
    provoke(null, a.x, a.z, 22),
    scare(a.x, a.z, 45),
    sfxShot(cur));
}
function fireAimed(t) {
  const o = player.position,
    e = !PS.gr && !PS.swim;
  ((aimT = 0.3), (face = camA + AIM.ry), (player.rotation.y = face));
  const n = aimSpreadNow(t),
    a = clamp(AIM.p + AIM.rp, -0.8, 1),
    s = muzzlePos(face, a);
  AIM.last = [];
  for (let a = 0; a < t.pel; a++) {
    const r = muzzleCheck(aimRay(n, t.rng));
    (e &&
      0 == a &&
      "e" == r.kind &&
      !r.hit.civ &&
      !btOn &&
      !tired &&
      stamina > 8 &&
      ((btOn = !0), tone(520, 110, 0.35, "sine", 0.1)),
      applyHit(
        r,
        t.dmg * falloff(t, Math.hypot(r.x - o.x, r.z - o.z)),
        e,
        o,
        a < 3,
      ),
      AIM.last.push(r),
      tracer(s.x, s.z, r.x, r.z, 16769162, s.y, r.y),
      tutShot(s.x, s.y, s.z, r.x, r.y, r.z));
  }
  (shotExtras(t, s, Math.sin(face), Math.cos(face)), recoil(t));
}
const _ac = new THREE.Vector3(),
  _ap = new THREE.Vector3(),
  _aq = new THREE.Quaternion();
function aimCam(t) {
  if (AIM.k <= 0)
    return void (
      AIM.hid &&
      ((AIM.hid = !1), inCar || inBoat || PS.heli || (player.visible = !0))
    );
  const o = !!WP[cur].scope,
    e = player.position,
    n = camA + AIM.ry,
    a = clamp(AIM.p + AIM.rp, -0.8, 1),
    s = Math.cos(a),
    r = Math.sin(n) * s,
    i = Math.sin(a),
    c = Math.cos(n) * s,
    l = -Math.cos(n),
    f = Math.sin(n),
    p = e.y + (PS.swim ? 1.8 : 1.98),
    h = o ? 0 : freeLen(e.x, p, e.z, -l, 0, -f, 0.92),
    d = e.x - l * h,
    u = e.z - f * h,
    m = p + (o ? 0 : 0.34),
    x = o ? 0 : freeLen(d, m, u, -r, -i, -c, 3.8),
    M = d - r * x,
    y = u - c * x;
  (_ac.set(M, Math.max(m - i * x, (water(M, y) ? WY : 0) + 0.35), y),
    _ap.copy(cam.position),
    _aq.copy(cam.quaternion),
    cam.position.copy(_ac),
    cam.lookAt(_ac.x + r, _ac.y + i, _ac.z + c),
    cam.position.lerpVectors(_ap, _ac, AIM.k),
    _aq.slerp(cam.quaternion, AIM.k),
    cam.quaternion.copy(_aq),
    shake > 0 &&
      ((cam.position.x += R() * shake * 0.12),
      (cam.position.y += R() * shake * 0.12)),
    AIM.on && AIM.k > 0.6 && (o || x < 1.1)
      ? ((player.visible = !1), (AIM.hid = !0))
      : AIM.hid &&
        ((AIM.hid = !1), inCar || inBoat || PS.heli || (player.visible = !0)),
    cam.updateMatrixWorld());
}
function crossUpdate() {
  const t = $("xh"),
    o = AIM.on && AIM.k > 0.55 && hp > 0,
    e = WP[cur];
  if (!o)
    return (
      "" !== AIM.cls &&
        ((AIM.cls = ""),
        (t.className = ""),
        document.body.classList.remove("aiming")),
      void (AIM.hot = "")
    );
  if (--AIM.hotT <= 0) {
    AIM.hotT = 4;
    const t = aimRay(0, e.rng);
    AIM.hot = "e" == t.kind ? (t.hit.civ ? "civ" : "foe") : t.kind ? "obj" : "";
  }
  const n =
    "on" +
    (e.scope ? " scope" : "") +
    (WP[cur].rocket ? " rk" : "") +
    (AIM.fireT > 0 ? " fire" : "") +
    ("foe" == AIM.hot ? " hot" : "civ" == AIM.hot ? " civ" : "") +
    (AIM.hitT > 0 ? " hit" : "") +
    (AIM.killT > 0 ? " kill" : "");
  AIM.cls !== n &&
    ((AIM.cls = n), (t.className = n), document.body.classList.add("aiming"));
  const a = innerHeight / 2 / Math.tan((cam.fov * Math.PI) / 360),
    s = Math.round(
      clamp(0.5 * aimSpreadNow(e) * a + 3 + AIM.bloom * a * 0.35, 4, 90),
    );
  AIM.gap !== s && ((AIM.gap = s), t.style.setProperty("--g", s + "px"));
}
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
function padDZ(t, o, e = 0.18) {
  const n = Math.hypot(t, o);
  if (n < e) return [0, 0];
  const a = Math.min(1, (n - e) / (1 - e)) / n;
  return [t * a, o * a];
}
const padTrig = (t) => (t < 0.08 ? 0 : Math.min(1, (t - 0.08) / 0.9));
function padAxis() {
  const t = inCar || (inBoat && !inBoat.air),
    o = Math.sign(PAD.mx) * Math.pow(Math.abs(PAD.mx), 1.25);
  if (t) {
    const t = PAD.rt - PAD.lt;
    return [Math.abs(t) < 0.04 ? 0 : t, o];
  }
  let e = -PAD.my;
  return (PS.heli && PAD.rt > e && (e = PAD.rt), [e, PAD.mx]);
}
function padHold(t, o) {
  o
    ? (PAD.held.add(t), (k[t] = !0))
    : PAD.held.has(t) && (PAD.held.delete(t), (k[t] = !1));
}
function padUnhold() {
  for (const t of [...PAD.held]) padHold(t, !1);
}
function padRelease() {
  (padUnhold(), (PAD.mx = PAD.my = PAD.rx = PAD.ry = PAD.lt = PAD.rt = 0));
}
function padUse() {
  (PAD.last || (PAD.last = !0), document.body.classList.add("pad"));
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
      msg("🎮 Mando desconectado · sigue con teclado o táctil", 2600))
    );
  PAD.on ||
    ((PAD.on = !0),
    (PAD.prev = []),
    msg("🎮 Mando conectado · botón Menú: ajustes y controles", 3200));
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
        (PAD.rx || PAD.ry) && camLook(2.9 * -PAD.rx * t, 1.7 * PAD.ry * t),
        !n ||
          !a[7] ||
          AIM.on ||
          PAD.mx ||
          PAD.my ||
          PS.pk ||
          ((face = camA), (player.rotation.y = face)),
        s(0) && queueJump(),
        s(3) && toggleCar(),
        s(2) && n && tryMission(),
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
function padMap(t, o, e) {
  (PAD.mx || PAD.my) &&
    ((BM.x -= (760 * PAD.mx * bdpr * o) / BM.s),
    (BM.z -= (760 * PAD.my * bdpr * o) / BM.s),
    bmClamp(),
    drawBigMap());
  const n = PAD.rt - PAD.lt - PAD.ry;
  if (
    (Math.abs(n) > 0.05 && bmZoom(Math.exp(1.6 * n * o)),
    e(0) && bmTap(bmc.width / 2, bmc.height / 2),
    e(2) && (clearDest(), drawBigMap(), bmInfo()),
    e(3))
  ) {
    const t = pp();
    ((BM.x = t.x), (BM.z = t.z), drawBigMap());
  }
  (e(1) || e(8) || e(9)) && closeMap();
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
  PAD.focus && (PAD.focus.classList.remove("gpf"), (PAD.focus = null));
}
function padMenu(t, o, e) {
  const n = padItems();
  if (!n.length) return;
  n.includes(PAD.focus) || (padClearFocus(), (PAD.focus = n[0]));
  const a = (e[15] || PAD.mx > 0.6 ? 1 : 0) - (e[14] || PAD.mx < -0.6 ? 1 : 0),
    s = (e[13] || PAD.my > 0.6 ? 1 : 0) - (e[12] || PAD.my < -0.6 ? 1 : 0);
  if (((PAD.rep -= t), a || s)) {
    if (PAD.rep <= 0) {
      PAD.rep = 0.22;
      let t = PAD.focus;
      if (a) t = n[(n.indexOf(PAD.focus) + a + n.length) % n.length];
      else {
        const o = PAD.focus.getBoundingClientRect(),
          e = o.left + o.width / 2;
        let a = 1e9;
        for (const r of n) {
          const n = r.getBoundingClientRect(),
            i = (n.top - o.top) * s;
          if (i < 8) continue;
          const c = 10 * i + Math.abs(n.left + n.width / 2 - e);
          c < a && ((a = c), (t = r));
        }
      }
      (PAD.focus.classList.remove("gpf"),
        (PAD.focus = t),
        t.scrollIntoView && t.scrollIntoView({ block: "nearest" }));
    }
  } else PAD.rep = 0;
  (PAD.focus.classList.add("gpf"),
    o(0)
      ? "code" == PAD.focus.id
        ? PAD.focus.focus()
        : PAD.focus.click()
      : (o(1) || o(9)) &&
        (padClearFocus(),
        WARD.on && o(1) ? (leaveWard(), refreshCfg()) : closeCfg()));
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
        ? "✖ Código incorrecto"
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
      "🥜 ¡CACAHUATE!",
      "Todas las armas · invencible · sin límites",
      "#ffd33d",
    ),
    later(1800, () => {
      CHEAT.on &&
        msg(
          "🥜 TRUCOS ACTIVADOS · en Ajustes tienes herramientas de prueba",
          3600,
        );
    }),
    later(120, () => sfx([523, 659, 784, 1047, 1319])));
}
function cheatTick() {
  if (CHEAT.on && !(hp <= 0)) {
    ((hp = 100),
      (stamina = 100),
      (tired = !1),
      (nitro = 100),
      (PS.fuel = 100),
      (money = Math.max(money, 999999)));
    for (let t = 0; t < WP.length; t++) ((OWN[t] = !0), (AM[t] = 1 / 0));
    (inCar && !inCar.dead && (inCar.hp = 100),
      inBoat && !inBoat.dead && (inBoat.hp = inBoat.T.hp));
  }
}
function cheatOff() {
  if (CHEAT.on) {
    ((CHEAT.on = !1), document.body.classList.remove("cheat"));
    for (let t = 1; t <= 5; t++) AM[t] = WP[t].give;
    msg("Trucos apagados · conservas las armas y el dinero", 2600);
  }
}
function warpOut() {
  (mis && endMission(!1),
    leaveRoom(),
    PS.heli && ((PS.heli = !1), heliPlace()),
    (inCar = null),
    (inBoat = null),
    (player.visible = !0),
    player.quaternion.identity(),
    resetPS(0),
    (CF.pitch = 0),
    (CF.zoom = 1),
    (CF.lift = 0),
    (CF.pull = 1),
    (PS.cc = 1));
}
function testTool(t) {
  if (!(hp <= 0))
    if ("wanted" == t)
      ((heat = 0),
        (stars = 0),
        (prevStars = 0),
        (WANT.pend.length = 0),
        msg("★ Búsqueda eliminada", 1400));
    else if ("off" == t) cheatOff();
    else if ("die" == t) (cheatOff(), hurt(999));
    else if ("lake" == t)
      (warpOut(),
        player.position.set(LAG.x + 49, 0, LAG.z + 4),
        pushOut(player.position, 0.6, 0),
        (face = camA = -1.75),
        (player.rotation.y = face),
        msg("🎡 Laguna Neón: el lanzacohetes está en la isla", 3e3));
    else if ("ramp" == t) {
      warpOut();
      const t = RP[0],
        o = mkCar(16728193, t.x, t.z - 42, 0, { ty: "sport" });
      ((inCar = o),
        (player.visible = !1),
        player.position.copy(o.g.position),
        (camA = 0),
        msg("🏁 Acelera de frente: la rampa se despliega sola", 3200));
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
        msg("🌊 Acelera hacia la rampa naranja", 3e3));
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
              "🔒 " + WP[o].n + (t ? " · está en: " + t.place : "");
          }
          refreshInv();
        }));
    }
  for (const o of t.querySelectorAll("button")) {
    const t = +o.dataset.wp;
    ((o.textContent =
      (OWN[t] ? WP[t].ic + " " : "🔒 ") +
      WKEY(t) +
      " " +
      WP[t].n +
      (OWN[t] && t != HANDS
        ? " (" + (AM[t] === 1 / 0 ? "∞" : AM[t]) + ")"
        : "")),
      (o.className = t == cur ? "sel" : OWN[t] ? "" : "lk"));
  }
}
const WP = [
  {
    n: "Pistola",
    ic: "🔫",
    dmg: 30,
    cd: 0.35,
    pel: 1,
    spr: 0.03,
    rng: 60,
    give: 0,
  },
  {
    n: "Subfusil",
    ic: "🔫",
    dmg: 12,
    cd: 0.09,
    pel: 1,
    spr: 0.09,
    rng: 55,
    give: 120,
  },
  {
    n: "Escopeta",
    ic: "💥",
    dmg: 14,
    cd: 0.8,
    pel: 6,
    spr: 0.28,
    rng: 32,
    give: 24,
  },
  {
    n: "Rifle de asalto",
    ic: "🎖",
    dmg: 22,
    cd: 0.13,
    pel: 1,
    spr: 0.04,
    rng: 75,
    give: 150,
  },
  {
    n: "Francotirador",
    ic: "🎯",
    dmg: 130,
    cd: 1.25,
    pel: 1,
    spr: 0.004,
    rng: 150,
    give: 15,
  },
  {
    n: "Lanzacohetes",
    ic: "🚀",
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
    ic: "✋",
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
const HANDS = 6,
  WORDER = [6, 0, 1, 2, 3, 4, 5],
  WKEY = (t) => (t == HANDS ? "0" : String(t + 1)),
  k = {};
let drag = null;
function setWeapon(t) {
  return OWN[t]
    ? (cur !== t &&
        ((cur = t), (cd = Math.max(cd, 0.18)), sfxReload(), gunLook()),
      !0)
    : (msg(
        "🔒 Aún no tienes " + WP[t].n + " · búscala en el mapa (rombo naranja)",
        2e3,
      ),
      !1);
}
function cycleWeapon(t) {
  let o = WORDER.indexOf(cur);
  for (let e = 0; e < WORDER.length; e++)
    if (((o = (o + t + WORDER.length) % WORDER.length), OWN[WORDER[o]]))
      return void setWeapon(WORDER[o]);
}
function queueJump() {
  !inCar && !inBoat && hp > 0
    ? (PS.buf = 0.16)
    : inBoat && hp > 0 && (inBoat.hop = !0);
}
function toggleMute() {
  ((muted = !muted),
    AG && (AG.gain.value = muted ? 0 : STY.vol || 1),
    msg(muted ? "🔇 Sonido apagado" : "🔊 Sonido activado", 900));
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
            : "KeyV" != t.code || t.repeat
              ? "KeyB" != t.code || t.repeat
                ? "KeyT" != t.code || t.repeat || nextWeather()
                : nextQuality()
              : nextStyle())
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
          "KeyV" != t.code || t.repeat || nextStyle(),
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
        "touch" == t.pointerType && document.body.classList.add("tc"),
        DEATH.on && (t.stopPropagation(), t.preventDefault(), deathSkip()));
    },
    !0,
  ),
  window.matchMedia &&
    matchMedia("(pointer:coarse)").matches &&
    document.body.classList.add("tc"),
  c.addEventListener("contextmenu", (t) => t.preventDefault()));
let pin = null;
const pinD = () => Math.hypot(pin.x - drag.x, pin.y - drag.y);
function capPtr(t) {
  if (!document.pointerLockElement)
    try {
      c.setPointerCapture(t);
    } catch (t) {}
}
function mouseButtons(t) {
  if ("mouse" != t.pointerType) return;
  const o = AIM.mb;
  if (((AIM.mb = t.buttons), 2 & AIM.mb && !(2 & o))) {
    if ((aimUpdate(0), AIM.on && c.requestPointerLock))
      try {
        const t = c.requestPointerLock();
        t && t.catch && t.catch(() => {});
      } catch (t) {}
  } else
    !(2 & AIM.mb) &&
      2 & o &&
      (aimUpdate(0),
      document.pointerLockElement === c && document.exitPointerLock());
  1 & AIM.mb && !(1 & o) && AIM.on && (drag && (drag.shot = !0), fire());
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
          (0 !== drag.btn || drag.m || drag.shot || fire(),
          (drag = null),
          (pin = null)));
  }),
  c.addEventListener("pointercancel", (t) => {
    ((AIM.mb = 0),
      pin && t.pointerId === pin.id
        ? (pin = null)
        : drag && t.pointerId === drag.id && ((drag = null), (pin = null)));
  }));
function freeSpot(t, o, e, n) {
  if (e < 0.1 && water(t, o) && groundAt(t, o, 0.35) < 0.05) {
    const e = slopeAt(t, o);
    if (null === e || e < -0.6) return !1;
  }
  if (overlaps(t, o, 0.65, e)) return !1;
  for (const e of cars)
    if (
      e !== n &&
      Math.hypot(e.g.position.x - t, e.g.position.z - o) < (e.moto ? 1.5 : 2.5)
    )
      return !1;
  return !0;
}
function exitCar(t) {
  const o = t.g.position,
    e = t.y > 0.3 ? t.y : 0,
    n = Math.cos(t.h),
    a = Math.sin(t.h);
  let s = null;
  const r = [
    [-n, a],
    [n, -a],
    [-a, -n],
    [a, n],
  ];
  t: for (const n of [3, 3.8, 5, 6.5])
    for (const [a, i] of r) {
      const r = o.x + a * n,
        c = o.z + i * n;
      if (!freeSpot(r, c, e, t)) continue;
      let l = !0;
      for (let t = 1; t < n; t += 0.5) {
        const n = o.x + a * t,
          s = o.z + i * t;
        if (
          bxs(n, s).some(
            (t) =>
              t.h > e + 1.7 &&
              !(t.y0 > e + 2.2) &&
              n > t.x0 &&
              n < t.x1 &&
              s > t.z0 &&
              s < t.z1,
          )
        ) {
          l = !1;
          break;
        }
      }
      if (l) {
        s = { x: r, z: c };
        break t;
      }
    }
  if (!s) {
    let e = 1e9;
    for (const n of ROADP) {
      const a = Math.hypot(n.x - o.x, n.z - o.z);
      a > 2.6 && a < e && freeSpot(n.x, n.z, 0, t) && ((e = a), (s = n));
    }
    s || (s = roadPt());
  }
  (resetPS(e),
    player.position.set(s.x, e > 0 ? e : floorAt(s.x, s.z, 0.35), s.z),
    e > 0 && (PS.gr = !1),
    (player.visible = !0),
    (t.nit = !1),
    (inCar = null));
}
function nearBoat(t) {
  let o = null,
    e = 1e9;
  for (const n of BOATS) {
    if (n.dead) continue;
    const a = n.g.position,
      s = t.y - a.y;
    if (s < -1.6 || s > 3) continue;
    const r = Math.hypot(a.x - t.x, a.z - t.z) - n.T.w;
    r < (PS.swim ? 3.6 : 4.6) && r < e && ((e = r), (o = n));
  }
  return o;
}
function toggleCar(t) {
  if (hp <= 0 && !t) return;
  if (PS.heli) return void exitHeli();
  if (inCar) return void exitCar(inCar);
  if (inBoat) return void exitBoat();
  if (PS.lad) return void ladOff(!1);
  if (PS.pk) {
    let t = null,
      o = 3.4;
    for (const e of PS.pk.R.exits) {
      const n = Math.hypot(player.position.x - e.x, player.position.z - e.z);
      n < o && ((o = n), (t = e));
    }
    return void (t
      ? pocketExit(t.act)
      : msg("Acércate a SALIR o al ascensor", 1200));
  }
  if (PS.climb || PS.hang) return;
  if (heliNear()) return void boardHeli();
  if (!PS.swim) {
    const t = ladTop(player.position);
    if (t && PS.gr) return void ladOn(t, t.top - 0.7);
  }
  const o = nearBoat(player.position);
  let e = 1e9;
  if (!PS.swim)
    for (const t of cars)
      !t.dead &&
        Math.abs(t.g.position.y - player.position.y) <= 2.2 &&
        (e = Math.min(
          e,
          Math.hypot(
            t.g.position.x - player.position.x,
            t.g.position.z - player.position.z,
          ),
        ));
  {
    const t = !PS.swim && nearDoor(2.3);
    if (t && e > 3.8) return void enterPocket(t);
  }
  if (
    o &&
    (e > 6.5 ||
      Math.hypot(
        o.g.position.x - player.position.x,
        o.g.position.z - player.position.z,
      ) < e)
  )
    return void boardBoat(o, !1);
  if (PS.swim) return;
  let n = null,
    a = 6.5;
  for (const t of cars) {
    if (t.dead || Math.abs(t.g.position.y - player.position.y) > 2.2) continue;
    const o = Math.hypot(
      t.g.position.x - player.position.x,
      t.g.position.z - player.position.z,
    );
    o < a && ((a = o), (n = t));
  }
  if (n) {
    const t = n.cop;
    ((n.ai || n.cop) &&
      (msg(n.cop ? "¡Robaste un coche patrulla!" : "¡Coche robado!", 1500),
      ejectDriver(n)),
      t && ((n.patrol = !1), report("copcar", n.g.position.x, n.g.position.z)),
      (n.ai = !1),
      (n.cop = !1),
      (n.blk = !1),
      (n.hold = 0),
      (n.pan = 0),
      n.lr && ((n.lr.visible = !1), (n.lb.visible = !1)),
      resetPS(0),
      (inCar = n),
      (player.visible = !1),
      (camA = n.h));
  }
}
function fire() {
  if (
    hp <= 0 ||
    inCar ||
    inBoat ||
    PS.heli ||
    PS.lad ||
    PS.pk ||
    cd > 0 ||
    PS.hang ||
    (PS.climb && PS.climb.mantle)
  )
    return;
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
function hurt(t, o, e) {
  if (!(hp <= 0 || CHEAT.on || TUT.on)) {
    if (
      ((hp = Math.max(0, hp - t)),
      (fo = 0.7),
      sfxHit(),
      (cbN = 0),
      (cbT = 0),
      void 0 !== o)
    ) {
      const t = pp(),
        n = o - t.x,
        a = e - t.z,
        s = Math.sin(camA),
        r = Math.cos(camA);
      ((dmgA = Math.atan2(n * -r + a * s, n * s + a * r)), (dmgT = 1.2));
    }
    if (hp <= 0) {
      (mis && endMission(!1),
        inCar &&
          (player.position.copy(inCar.g.position),
          (player.visible = !0),
          (inCar = null)),
        inBoat &&
          (player.position.copy(inBoat.g.position),
          (player.position.y = WY),
          (PS.swim = !0),
          (inBoat = null)));
      const t =
          PS.swim ||
          (player.position.y < -0.5 &&
            waterWV(player.position.x, player.position.z)),
        o = t
          ? WY
          : floorAt(player.position.x, player.position.z, player.position.y);
      (t && seaDist > 46 && (DEATH.why = "La corriente te arrastró"),
        resetPS(o),
        (boost = 0),
        pushN(player.position, 0.6, o, t),
        (player.rotation.x = -Math.PI / 2),
        (player.position.y = o + (t ? 0.22 : 0.4)));
    }
  }
}
const MR = 110,
  MM = 120,
  OW = 720 + 2 * MM,
  K = 160 / 220,
  mc = $("mc").getContext("2d"),
  off = document.createElement("canvas");
((off.width = off.height = OW), (mc.imageSmoothingEnabled = !1));
let mx0 = 0,
  my0 = 0;
const oc = off.getContext("2d");
((oc.imageSmoothingEnabled = !1),
  (oc.fillStyle = "#2a66aa"),
  oc.fillRect(0, 0, OW, OW),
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
function dot(t, o, e, n, a) {
  let s = (E + MM - t - mx0) * K,
    r = (E + MM - o - my0) * K;
  if (a) ((s = clamp(s, 4, 156)), (r = clamp(r, 4, 156)));
  else if (s < 0 || r < 0 || s > 160 || r > 160) return;
  ((mc.fillStyle = e), mc.fillRect(s - n / 2, r - n / 2, n, n));
}
const SINK = [];
function sinkCar(t) {
  const o = t.g.position;
  ((inCar = null), (player.visible = !0), resetPS(0));
  const e = Math.cos(t.h),
    n = -Math.sin(t.h);
  let a = o.x,
    s = o.z;
  for (const t of [2.4, -2.4, 0]) {
    const r = o.x + e * t,
      i = o.z + n * t;
    if (waterWV(r, i) && !overlaps(r, i, 0.65, WY)) {
      ((a = r), (s = i));
      break;
    }
  }
  (player.position.set(a, WY, s),
    (face = t.h),
    startSwim(10),
    waterWV(a, s) || standUp(0));
  const r = cars.indexOf(t);
  (r >= 0 && cars.splice(r, 1),
    (t.nit = !1),
    (t.beam.visible = !1),
    SINK.push({ o: t, t: 0 }),
    spray(o.x, o.z, 30, 6, 7),
    (airT = 0),
    (dr = 0),
    mkTraffic(),
    msg("¡El coche se hunde! Nada a la orilla", 2600));
}
function sinkUpdate(t) {
  for (let o = SINK.length - 1; o >= 0; o--) {
    const e = SINK[o],
      n = e.o.g;
    ((e.t += t),
      (n.position.y -= (0.35 + 0.55 * e.t) * t),
      (n.rotation.x += 0.28 * t),
      (n.position.x += e.o.vx * t * 0.25),
      (n.position.z += e.o.vz * t * 0.25),
      (e.o.vx *= 1 - 2 * t),
      (e.o.vz *= 1 - 2 * t),
      Math.random() < 14 * t &&
        spray(n.position.x + 2 * R(), n.position.z + 3 * R(), 2, 1, 2),
      e.t > 2.8 && (scene.remove(n), SINK.splice(o, 1)));
  }
}
function zoneName(t, o) {
  if (Math.hypot(t - ISL.x, o - ISL.z) < ISL.r + 3) return "🌴 Isla Coco";
  if (t > PX - 12 && t < PX + 12 && o > PZ0 && o < PZ1 + 11)
    return "⚓ Muelle Neón";
  if (zoneN(t, o)) return "🏖 Playa Neón";
  if (zoneE(t, o)) return "🌅 Playa del Sol";
  if (nearLag(t, o, 68)) return "🎡 Laguna Neón";
  {
    const e = inProm(t, o, 1);
    if (e) return e.n;
  }
  if (inStunt(t, o)) return STUNT.n;
  if (waterWV(t, o))
    return Math.abs(o - riverZ(t)) < 14 ? "🌊 Río" : "🌊 Bahía";
  if (rbAt(t, o)) return "🔄 Glorieta de retorno";
  if (ringDist(t, o) < 8) return "🛣 Autopista Costera";
  if (!inRing(t, o)) return "🌊 Malecón";
  const e = Math.round(t / 60),
    n = Math.round(o / 60);
  return Math.abs(e) > 4 || Math.abs(n) > 4
    ? "🌿 Afueras"
    : {
        park: "🌳 Parque",
        fin: "🏙 Centro Financiero",
        port: "🏗 Puerto Industrial",
        sub: "🏡 Suburbios",
        res: "🏘 Barrio Residencial",
      }[zoneOf(e, n)];
}
let zoneT = 0,
  zoneCur = "",
  zoneHide = 0,
  zoneCand = "",
  zoneN2 = 0;
function zoneToast(t) {
  const o = $("zone");
  ((o.textContent = t), (o.style.opacity = 1), (zoneHide = 2.6));
}
function zoneUpdate(t, o) {
  if (
    (zoneHide > 0 &&
      ((zoneHide -= o), zoneHide <= 0 && ($("zone").style.opacity = 0)),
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
const NAV = { dest: null, path: null, t: 0, key: "", tx: 0, tz: 0 },
  RC = 4,
  RN = 178,
  RGR = {};
function routeGrid(t) {
  if (RGR[t]) return RGR[t];
  const o = new Float32Array(RN * RN),
    e = (t, o) =>
      boatPt(t, o) &&
      boatPt(t + 2, o) &&
      boatPt(t - 2, o) &&
      boatPt(t, o + 2) &&
      boatPt(t, o - 2);
  for (let n = 0; n < RN; n++)
    for (let a = 0; a < RN; a++) {
      const s = 4 * (a + 0.5) - 356,
        r = 4 * (n + 0.5) - 356;
      let i = 0;
      if ("boat" == t) i = e(s, r) ? 1 : 0;
      else if ("car" == t)
        water(s, r) ||
          overlaps(s, r, 1.5, 0) ||
          inProm(s, r, 1) ||
          (i = isRoad(s, r)
            ? RL.some(
                (t) => Math.abs(s - t) < 6 || (-30 != t && Math.abs(r - t) < 6),
              )
              ? 1
              : 1.5
            : 4.5);
      else {
        const t = groundAt(s, r, 0.35) > 0.05;
        overlaps(s, r, 0.75, 1.9) ||
          (i = water(s, r) && !t ? 6 : isRoad(s, r) ? 1.05 : 1.2);
      }
      o[n * RN + a] = i;
    }
  if ("boat" != t) {
    const e = new Uint8Array(RN * RN),
      n = "car" == t ? 1.5 : 0.75;
    for (let t = 0; t < RN; t++)
      for (let a = 0; a < RN; a++)
        o[t * RN + a] &&
          ED.forEach(([s, r], i) => {
            const c = a + s,
              l = t + r;
            c < 0 ||
              l < 0 ||
              c >= RN ||
              l >= RN ||
              !o[l * RN + c] ||
              segClear(
                4 * (a + 0.5) - 356,
                4 * (t + 0.5) - 356,
                4 * (c + 0.5) - 356,
                4 * (l + 0.5) - 356,
                n,
                0.9,
              ) ||
              (e[t * RN + a] |= 1 << i);
          });
    o.edges = e;
  }
  return (RGR[t] = o);
}
const ED = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1],
];
function segClear(t, o, e, n, a, s) {
  const r = Math.ceil(Math.hypot(e - t, n - o) / s);
  for (let s = 1; s < r; s++)
    if (overlaps(t + ((e - t) * s) / r, o + ((n - o) * s) / r, a, 1.9))
      return !1;
  return !0;
}
function edgeOpen(t, o, e, n, a) {
  const s = t.edges;
  if (!s) return !0;
  (a < 0 || (!a && n < 0)) && ((o += n), (e += a), (n = -n), (a = -a));
  const r = 0 === a ? 0 : 0 === n ? 1 : n > 0 ? 2 : 3;
  return !(s[e * RN + o] & (1 << r));
}
const rCell = (t, o) =>
    clamp(Math.floor((o + 356) / 4), 0, RN - 1) * RN +
    clamp(Math.floor((t + 356) / 4), 0, RN - 1),
  rPos = (t) => [4 * ((t % RN) + 0.5) - 356, 4 * (0.5 + ((t / RN) | 0)) - 356];
function rNear(t, o) {
  if (t[o]) return o;
  const e = o % RN,
    n = (o / RN) | 0;
  for (let o = 1; o < 24; o++) {
    let a = -1,
      s = 1e9;
    for (let r = n - o; r <= n + o; r++)
      for (let i = e - o; i <= e + o; i++) {
        if (i < 0 || r < 0 || i >= RN || r >= RN || !t[r * RN + i]) continue;
        const o = (i - e) ** 2 + (r - n) ** 2;
        o < s && ((s = o), (a = r * RN + i));
      }
    if (a >= 0) return a;
  }
  return -1;
}
const AG2 = new Float32Array(RN * RN),
  APR = new Int32Array(RN * RN),
  ACL = new Uint8Array(RN * RN);
function findPath(t, o, e, n, a) {
  const s = routeGrid(t),
    r = rNear(s, rCell(o, e)),
    i = rNear(s, rCell(n, a));
  if (r < 0 || i < 0) return null;
  (AG2.fill(1e12), ACL.fill(0));
  const c = [],
    l = [],
    f = (t, o) => {
      let e = c.length;
      for (c.push(t), l.push(o); e > 0;) {
        const t = (e - 1) >> 1;
        if (l[t] <= o) break;
        ((c[e] = c[t]), (l[e] = l[t]), (e = t));
      }
      ((c[e] = t), (l[e] = o));
    },
    p = () => {
      const t = c[0],
        o = c.pop(),
        e = l.pop(),
        n = c.length;
      if (n) {
        let t = 0;
        for (;;) {
          let o = 2 * t + 1;
          if (o >= n) break;
          if ((o + 1 < n && l[o + 1] < l[o] && o++, l[o] >= e)) break;
          ((c[t] = c[o]), (l[t] = l[o]), (t = o));
        }
        ((c[t] = o), (l[t] = e));
      }
      return t;
    },
    h = i % RN,
    d = (i / RN) | 0,
    u = (t) => {
      const o = Math.abs((t % RN) - h),
        e = Math.abs(((t / RN) | 0) - d);
      return Math.max(o, e) + 0.414 * Math.min(o, e);
    };
  ((AG2[r] = 0), (APR[r] = r), f(r, u(r)));
  let m = !1,
    x = r,
    M = u(r);
  for (; c.length;) {
    const t = p();
    if (ACL[t]) continue;
    if (((ACL[t] = 1), t === i)) {
      m = !0;
      break;
    }
    const o = u(t);
    o < M && ((M = o), (x = t));
    const e = t % RN,
      n = (t / RN) | 0;
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (!a && !o) continue;
        const r = e + a,
          i = n + o;
        if (r < 0 || i < 0 || r >= RN || i >= RN) continue;
        const c = i * RN + r;
        if (
          !s[c] ||
          ACL[c] ||
          (a && o && (!s[n * RN + r] || !s[i * RN + e])) ||
          !edgeOpen(s, e, n, a, o)
        )
          continue;
        const l = AG2[t] + ((a && o ? 1.414 : 1) * (s[c] + s[t])) / 2;
        l < AG2[c] && ((AG2[c] = l), (APR[c] = t), f(c, l + u(c)));
      }
  }
  let y = m ? i : x;
  const g = [y];
  for (; y !== r;) ((y = APR[y]), g.push(y));
  g.reverse();
  const b = [[o, e]];
  let T = 0;
  const S = (o, e) => {
    const [n, a] = rPos(g[o]),
      [r, i] = rPos(g[e]),
      c = Math.max(s[g[o]], s[g[e]]) + 0.01,
      l = Math.ceil(Math.hypot(r - n, i - a) / 1.5);
    for (let t = 1; t < l; t++) {
      const o = s[rCell(n + ((r - n) * t) / l, a + ((i - a) * t) / l)];
      if (!o || o > c) return !1;
    }
    return "boat" == t || segClear(n, a, r, i, "car" == t ? 1.5 : 0.7, 0.7);
  };
  for (; T < g.length - 1;) {
    let t = T + 1;
    for (; t + 1 < g.length && t - T < 30 && S(T, t + 1);) t++;
    (b.push(rPos(g[t])), (T = t));
  }
  return (m && b.push([n, a]), { pts: b, full: m });
}
const travelMode = () => (inCar ? "car" : inBoat ? "boat" : "foot");
function navTarget() {
  return NAV.dest
    ? { x: NAV.dest.x, z: NAV.dest.z, label: NAV.dest.label, user: !0 }
    : mis && mis.wp
      ? { x: mis.wp.x, z: mis.wp.z, label: "Objetivo", user: !1 }
      : null;
}
function setDest(t, o, e) {
  ((NAV.dest = {
    x: clamp(t, -356, 356),
    z: clamp(o, -356, 356),
    label: e || "Punto marcado",
  }),
    (NAV.path = null),
    (NAV.t = 0));
}
function clearDest() {
  ((NAV.dest = null), (NAV.path = null), (NAV.t = 0));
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
function computeRoute(t, o) {
  let e = travelMode();
  const n = "foot" == e ? roomAt(t.x, t.z) : null,
    a = "boat" != e ? roomAt(o.x, o.z) : null;
  if (n && n === a)
    return (
      (NAV.path = [
        [t.x, t.z],
        [o.x, o.z],
      ]),
      (NAV.key = e),
      (NAV.tx = o.x),
      void (NAV.tz = o.z)
    );
  const s = n ? bestDoor(n, t, o) : null,
    r = a ? bestDoor(a, t, o) : null;
  let i = findPath(
    e,
    s ? s.ox : t.x,
    s ? s.oz : t.z,
    r ? r.ox : o.x,
    r ? r.oz : o.z,
  );
  if (
    (i && s && i.pts.splice(0, 1, [t.x, t.z], [s.ix, s.iz], [s.ox, s.oz]),
    i && r && "foot" == e && i.pts.push([r.ix, r.iz], [o.x, o.z]),
    "boat" == e && i)
  ) {
    const t = i.pts[i.pts.length - 1];
    if (!i.full || Math.hypot(t[0] - o.x, t[1] - o.z) > 6) {
      const e = findPath("foot", t[0], t[1], o.x, o.z);
      e && (i = { pts: i.pts.concat(e.pts.slice(1)), full: e.full });
    }
  }
  if ("car" == e && i) {
    const t = i.pts[i.pts.length - 1];
    if (Math.hypot(t[0] - o.x, t[1] - o.z) > 5) {
      const e = findPath("foot", t[0], t[1], o.x, o.z);
      e && (i = { pts: i.pts.concat(e.pts.slice(1)), full: e.full });
    }
  }
  ((NAV.path = i ? i.pts : null),
    (NAV.key = e),
    (NAV.tx = o.x),
    (NAV.tz = o.z));
}
function pathDist(t) {
  const o = NAV.path;
  if (!o || o.length < 2) return { d: 1e9, i: 0, u: 0 };
  let e = { d: 1e9, i: 0, u: 0 };
  for (let n = 0; n < o.length - 1; n++) {
    const [a, s] = o[n],
      [r, i] = o[n + 1],
      c = r - a,
      l = i - s,
      f = c * c + l * l || 1,
      p = clamp(((t.x - a) * c + (t.z - s) * l) / f, 0, 1),
      h = Math.hypot(t.x - a - c * p, t.z - s - l * p);
    h < e.d && (e = { d: h, i: n, u: p });
  }
  return e;
}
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
    return ((chev.count = 0), (n.className = "hud"), void (NAV.path = null));
  const a = Math.hypot(e.x - o.x, e.z - o.z);
  if (e.user && a < (inCar ? 7 : inBoat ? 9 : 4) && hp > 0)
    return (
      clearDest(),
      msg("📍 ¡Llegaste a tu destino!", 1700),
      sfx([700, 950]),
      (chev.count = 0),
      void (n.className = "hud")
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
    (n.className = "hud on"));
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
  const t = NAV.path;
  if (t && t.length > 1) {
    const o = navTarget();
    ((mc.strokeStyle = o && o.user ? "#ff4fd8" : "#35f0ff"),
      (mc.lineWidth = 2.5),
      mc.beginPath(),
      t.forEach(([t, o], e) => {
        const n = (E + MM - t - mx0) * K,
          a = (E + MM - o - my0) * K;
        e ? mc.lineTo(n, a) : mc.moveTo(n, a);
      }),
      mc.stroke());
  }
  NAV.dest && dot(NAV.dest.x, NAV.dest.z, "#ff4fd8", 7, !0);
}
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
  BPX = 2.4;
function bigBase() {
  const t = (2 * BR2 * BPX) | 0,
    o = document.createElement("canvas");
  o.width = o.height = t;
  const e = o.getContext("2d");
  ((e.fillStyle = "#1f5f9c"),
    e.fillRect(0, 0, t, t),
    (e.imageSmoothingEnabled = !1));
  const n = (t) => (BR2 - t) * BPX,
    a = (t, o, a, s, r) => {
      ((e.fillStyle = r), e.fillRect(n(a), n(s), (a - t) * BPX, (s - o) * BPX));
    };
  (e.save(),
    e.translate(n(-E), n(-E)),
    e.scale(-1, -1),
    e.drawImage(tcv, 0, 0, 720 * BPX, 720 * BPX),
    e.restore());
  for (let t = 0; t < NC; t++)
    for (let o = 0; o < NC; o++) {
      const e = SLC[577 * t + o];
      WV[t * NC + o] &&
        e == e &&
        e > -1.5 &&
        a(
          o * CS - E,
          t * CS - E,
          o * CS - E + CS + 0.2,
          t * CS - E + CS + 0.2,
          "#55bcd2",
        );
    }
  for (const t of BR)
    (a(t - 8, -49, t + 8, -11, "#4a4b56"),
      a(t - 0.3, -49, t + 0.3, -11, "#e8c63c"),
      a(t - 8.5, -49, t - 7.8, -11, "#d9d5cb"),
      a(t + 7.8, -49, t + 8.5, -11, "#d9d5cb"));
  ((e.lineJoin = "round"), (e.lineCap = "butt"));
  for (const t of EDGES)
    for (const o of [-7.2, 7.2]) {
      const a = t.a.out.length >= 3 ? 9 : 0,
        s = t.len - (t.b.out.length >= 3 ? 9 : 0);
      if (!(s - a < 2)) {
        ((e.strokeStyle = t.ring ? "#ffb347" : "#9d9a95"),
          (e.lineWidth = (t.ring ? 1.5 : 1.2) * BPX),
          e.beginPath());
        for (let r = a; ; r += 3) {
          const i = Math.min(r, s),
            c = edgeAt(t, i),
            l = n(c.x - c.tz * o),
            f = n(c.z + c.tx * o);
          if ((r === a ? e.moveTo(l, f) : e.lineTo(l, f), i >= s)) break;
        }
        e.stroke();
      }
    }
  for (const t of RBS)
    ((e.strokeStyle = "#9d9a95"),
      (e.lineWidth = 1.2 * BPX),
      e.beginPath(),
      e.arc(n(t.x), n(t.z), 12.3 * BPX, 0, 6.2832),
      e.stroke(),
      (e.fillStyle = "#4f9a52"),
      e.beginPath(),
      e.arc(n(t.x), n(t.z), 4.6 * BPX, 0, 6.2832),
      e.fill());
  for (const t of boxes) {
    if (t.h <= 0 || t.y0 > 2.5 || (t.wet && t.h < 0) || t.isle) continue;
    const o = t.x1 - t.x0,
      e = t.z1 - t.z0;
    (o < 0.55 && e < 0.55) ||
      (t.rock || t.par
        ? a(t.x0, t.z0, t.x1, t.z1, t.rock ? "#6f6a62" : "#cfc9bd")
        : t.wet
          ? a(t.x0, t.z0, t.x1, t.z1, "#a97c4e")
          : t.h >= 4 && o >= 6
            ? (a(t.x0 - 0.5, t.z0 - 0.5, t.x1 + 0.5, t.z1 + 0.5, "#262a38"),
              a(
                t.x0 + 0.6,
                t.z0 + 0.6,
                t.x1 - 0.6,
                t.z1 - 0.6,
                t.h > 30 ? "#8fa6c4" : t.h > 9 ? "#a9a4b8" : "#c4b3a0",
              ))
            : a(t.x0, t.z0, t.x1, t.z1, t.h < 2 ? "#e6c56a" : "#9a7650"));
  }
  for (const t of WH) {
    (a(t.x - 9.5, t.z - 9.5, t.x + 9.5, t.z + 9.5, "#f4f1e6"),
      a(
        t.x - 8.4,
        t.z - 8.4,
        t.x + 8.4,
        t.z + 8.4,
        "arcade" == t.type
          ? "#7a4a9e"
          : "taller" == t.type
            ? "#8a8f96"
            : "hotel" == t.type
              ? "#b39a74"
              : "tienda" == t.type
                ? "#6fae8a"
                : "#a47864",
      ));
    for (const o of t.doors)
      a(
        o.x - (o.nx ? 1.2 : o.w / 2),
        o.z - (o.nz ? 1.2 : o.w / 2),
        o.x + (o.nx ? 1.2 : o.w / 2),
        o.z + (o.nz ? 1.2 : o.w / 2),
        "#35f0ff",
      );
  }
  return o;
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
        n: "Misión: " + MT[e.ty] + (PROG.side[o] ? " ✔ completada" : ""),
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
        n: "⚠ Evento: " + EVT.cur.D.n,
        pri: 3.5,
      }),
    BM.f.mis &&
      !mis &&
      PROG.story < STORY.length &&
      t.push({
        x: STM.x,
        z: STM.z,
        k: "story",
        n: "★ Historia " + (PROG.story + 1) + ": " + STORY[PROG.story].n,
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
    t.drawImage(BM.base, bsx(BR2), bsy(BR2), 2 * BR2 * n, 2 * BR2 * n));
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
        const t = /✔/.test(c.n);
        (f(l, u, 10 * a * r, t ? "#35e07a" : MCOL.mis),
          s(t ? "✔" : "★", l, u + 0.5 * a, 11 * r, "#3a2800"));
      } else if ("wpn" == c.k)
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
          "🚩 Destino: " +
            e.label +
            " · " +
            Math.round(Math.hypot(e.x - o.x, e.z - o.z)) +
            " m en línea recta",
        )
      : mis && s("◎ Misión activa: " + MT[mis.ty]),
    s(
      a
        ? "Toca para marcar destino · arrastra y pellizca"
        : "Clic: marcar destino · arrastra: mover · rueda: zoom · Supr: quitar · Tab: cerrar",
    ));
}
function bmPick(t, o) {
  let e = null,
    n = 17 * bdpr;
  for (const a of BM.pois || []) {
    const s = Math.hypot(bsx(a.x) - t, bsy(a.z) - o) - 2 * a.pri * bdpr;
    s < n && ((n = s), (e = a));
  }
  return e;
}
function bmTap(t, o) {
  if (
    NAV.dest &&
    Math.hypot(bsx(NAV.dest.x) - t, bsy(NAV.dest.z) - o) < 15 * bdpr
  )
    (clearDest(), tone(500, 300, 0.08, "square", 0.03));
  else {
    const e = bmPick(t, o);
    if (e) {
      const t = e.go;
      setDest(
        t ? t.ox : e.x,
        t ? t.oz : e.z,
        e.n.replace(/ \(\$\d+\)| \$\d+/, ""),
      );
    } else setDest(bwx(t), bwz(o));
    const n = navTarget();
    ((NAV.t = 1), computeRoute(pp(), n));
  }
  (bmInfo(), drawBigMap());
}
function bmClamp() {
  const t = Math.min(bmc.width, bmc.height) / 760;
  ((BM.s = clamp(BM.s, t, 9 * bdpr)),
    (BM.x = clamp(BM.x, -360, 360)),
    (BM.z = clamp(BM.z, -360, 360)));
}
function bmZoom(t, o, e) {
  void 0 === o && ((o = bmc.width / 2), (e = bmc.height / 2));
  const n = bwx(o),
    a = bwz(e);
  ((BM.s *= t),
    bmClamp(),
    (BM.x = n + (o - bmc.width / 2) / BM.s),
    (BM.z = a + (e - bmc.height / 2) / BM.s),
    bmClamp(),
    drawBigMap());
}
function bmResize() {
  ((bdpr = Math.min(2, window.devicePixelRatio || 1)),
    (bmc.width = Math.round(innerWidth * bdpr)),
    (bmc.height = Math.round(innerHeight * bdpr)));
}
function openMap() {
  if ((aimClear(), mapOpen)) return;
  ((mapOpen = !0), (TUT.mapSeen = !0));
  for (const t in k) k[t] = !1;
  ((TJ.x = TJ.y = 0),
    (drag = null),
    (PS.buf = 0),
    inBoat && (inBoat.hop = !1),
    ($("bigmap").className = "on"),
    document.body.classList.add("mapon"),
    bmResize());
  const t = pp();
  ((BM.x = t.x),
    (BM.z = t.z),
    (BM.s = Math.max(Math.min(bmc.width, bmc.height) / 360, 1.4 * bdpr)),
    (BM.hover = null),
    BM.ptr.clear(),
    bmClamp());
  const o = navTarget();
  (o && (computeRoute(t, o), (NAV.t = 1)),
    ac && "running" == ac.state && ac.suspend(),
    drawBigMap(),
    bmInfo());
}
function closeMap() {
  mapOpen &&
    ((mapOpen = !1),
    ($("bigmap").className = ""),
    document.body.classList.remove("mapon"),
    ac && !document.hidden && ac.resume(),
    (NAV.t = 0),
    (last = performance.now()));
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
      } else if ("all" == o) ((BM.x = 0), (BM.z = 0), (BM.s = 0), bmClamp());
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
const SNAMES = {
    ps1: "PS1 clásico",
    clean: "PS1 limpio",
    ps2: "PS2 / Dreamcast",
  },
  QNAMES = ["Baja", "Media", "Alta"];
function hdCanvas(t) {
  const o = document.createElement("canvas");
  ((o.width = o.height = 128), t(o.getContext("2d")));
  const e = new THREE.CanvasTexture(o);
  return ((e.wrapS = e.wrapT = THREE.RepeatWrapping), e);
}
let HDT = null;
function mkHD() {
  const t = (() => {
      let t = 7;
      return () => (t = (16807 * t) % 2147483647) / 2147483647;
    })(),
    o = (o, e, n) => {
      for (let a = 0; a < e; a++)
        ((o.fillStyle =
          t() < 0.5 ? "rgba(0,0,0," + n + ")" : "rgba(255,255,255," + n + ")"),
          o.fillRect((128 * t()) | 0, (128 * t()) | 0, 2, 2));
    },
    e = (t, o, e, n, a) => {
      const s = t.createLinearGradient(0, o, 0, e);
      return (s.addColorStop(0, n), s.addColorStop(1, a), s);
    },
    n = (t, o, n, a, s, r) => {
      ((t.fillStyle = "#6b6f7a"),
        t.fillRect(o - 3, n - 3, a + 6, s + 6),
        (t.fillStyle = e(t, n, n + s, "#4d6f9c", "#1b2540")),
        t.fillRect(o, n, a, s),
        (t.fillStyle = "rgba(205,232,255,.28)"),
        t.beginPath(),
        t.moveTo(o, n + 0.62 * s),
        t.lineTo(o + 0.62 * a, n),
        t.lineTo(o + 0.9 * a, n),
        t.lineTo(o, n + 0.92 * s),
        t.fill(),
        r && ((t.fillStyle = "#8a8f9a"), t.fillRect(o + a / 2 - 1, n, 2, s)),
        (t.fillStyle = "#fff"),
        t.fillRect(o - 5, n + s + 3, a + 10, 3),
        (t.fillStyle = "rgba(0,0,0,.28)"),
        t.fillRect(o - 5, n + s + 6, a + 10, 4));
    },
    a = [
      [20, 18],
      [76, 18],
      [20, 82],
      [76, 82],
    ],
    s = [];
  for (let t = 0; t < 4; t++)
    for (let o = 0; o < 4; o++) s.push([32 * o + 3, 32 * t + 4]);
  const r = {
      win: (t) => {
        ((t.fillStyle = "#f4f1ea"),
          t.fillRect(0, 0, 128, 128),
          o(t, 500, 0.035),
          (t.fillStyle = "rgba(0,0,0,.14)"),
          t.fillRect(0, 60, 128, 3),
          t.fillRect(0, 124, 128, 4),
          (t.fillStyle = "rgba(255,255,255,.7)"),
          t.fillRect(0, 63, 128, 2));
        for (const [o, e] of a) n(t, o, e, 32, 30, !0);
      },
      glass: (o) => {
        ((o.fillStyle = "#d4ecfa"), o.fillRect(0, 0, 128, 128));
        for (let n = 0; n < 4; n++) {
          ((o.fillStyle = e(o, 32 * n + 4, 32 * n + 30, "#8cc4e6", "#35709f")),
            o.fillRect(0, 32 * n + 4, 128, 26));
          for (let e = 0; e < 4; e++)
            ((o.fillStyle =
              "rgba(255,255,255," + (0.03 + 0.12 * t()).toFixed(2) + ")"),
              o.fillRect(32 * e + 2, 32 * n + 4, 29, 26));
          ((o.fillStyle = "rgba(20,40,70,.35)"),
            o.fillRect(0, 32 * n + 30, 128, 2));
        }
        o.fillStyle = "#eef8ff";
        for (let t = 0; t < 128; t += 32) o.fillRect(t, 0, 3, 128);
      },
      brick: (e) => {
        ((e.fillStyle = "#b98d74"), e.fillRect(0, 0, 128, 128));
        for (let o = 0; o < 16; o++)
          for (let n = -1; n < 8; n++) {
            const a = 26 * t() - 13;
            ((e.fillStyle =
              "rgb(" +
              ((212 + a) | 0) +
              "," +
              ((154 + 0.8 * a) | 0) +
              "," +
              ((122 + 0.7 * a) | 0) +
              ")"),
              e.fillRect(16 * n + (o % 2) * 8 + 1, 8 * o + 1, 14, 6));
          }
        o(e, 260, 0.05);
        for (const [t, o] of [
          [28, 38],
          [80, 38],
        ])
          ((e.fillStyle = "#e6d8c6"),
            e.fillRect(t - 5, o - 9, 38, 6),
            n(e, t, o, 28, 42, !0),
            (e.fillStyle = "#8a8f9a"),
            e.fillRect(t, o + 19, 28, 2));
      },
      ind: (o) => {
        ((o.fillStyle = "#d6d8da"), o.fillRect(0, 0, 128, 128));
        for (let t = 0; t < 128; t += 16) {
          const e = o.createLinearGradient(t, 0, t + 16, 0);
          (e.addColorStop(0, "#eceeef"),
            e.addColorStop(0.45, "#c3c7cb"),
            e.addColorStop(0.55, "#9a9fa6"),
            e.addColorStop(1, "#d2d5d8"),
            (o.fillStyle = e),
            o.fillRect(t, 0, 16, 128));
        }
        for (let n = 0; n < 9; n++) {
          const n = (124 * t()) | 0,
            a = (60 * t()) | 0;
          ((o.fillStyle = e(
            o,
            a,
            a + 55,
            "rgba(150,84,40,.3)",
            "rgba(150,84,40,0)",
          )),
            o.fillRect(n, a, 3, 55));
        }
        ((o.fillStyle = "#6d737b"),
          o.fillRect(0, 62, 128, 3),
          o.fillRect(0, 118, 128, 10));
        for (const t of [10, 76]) n(o, t, 30, 42, 13, !0);
      },
    },
    i = {
      win: [a, 32, 30, ["#ffd36a", "#fff1b0", "#7fdcff"], 0.55],
      glass: [s, 27, 24, ["#4fd8ff", "#bfeaff", "#ffe38a", "#a070ff"], 0.34],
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
  for (const o in r) {
    const [n, a, s, c, l] = i[o];
    HDT[o] = {
      map: hdCanvas(r[o]),
      em: [0, 1, 2].map(() =>
        hdCanvas((o) => {
          ((o.fillStyle = "#000"), o.fillRect(0, 0, 128, 128));
          for (const [r, i] of n)
            if (t() < l) {
              const n = c[(t() * c.length) | 0];
              ((o.fillStyle = e(o, i, i + s, n, n)),
                o.fillRect(r, i, a, s),
                (o.fillStyle = "rgba(0,0,0,.35)"),
                o.fillRect(r + a / 2 - 1, i, 2, s),
                t() < 0.4 && o.fillRect(r, i, a, 0.4 * s));
            }
        }),
      ),
    };
  }
}
function facades(t) {
  t && !HDT && mkHD();
  for (const o of BLDL) {
    const e = o.m.material;
    if (
      (o.lo || (o.lo = { map: e.map, em: e.emissiveMap, geo: o.m.geometry }), t)
    ) {
      if (!o.hiG) {
        const t = o.lo.geo.clone(),
          e = t.attributes.uv;
        for (let t = 0; t < e.count; t++)
          e.setXY(t, (e.getX(t) * o.w) / 4, (e.getY(t) * o.h) / 4);
        o.hiG = t;
      }
      ((o.m.geometry = o.hiG),
        (e.map = HDT[o.tex].map),
        (e.emissiveMap = HDT[o.tex].em[o.vi]));
    } else
      ((o.m.geometry = o.lo.geo),
        (e.map = o.lo.map),
        (e.emissiveMap = o.lo.em));
  }
}
let DETG = null;
function mkDetail() {
  DETG = new THREE.Group();
  const t = new Map(),
    o = new THREE.Color(),
    e = (e, n, a, s, r) => {
      const i = Math.floor((a + E) / 130) + "," + Math.floor((r + E) / 130);
      let c = t.get(i);
      c || t.set(i, (c = { p: [], n: [], c: [] }));
      const l = e.index ? e.toNonIndexed() : e;
      l.translate(a, s, r);
      const f = l.attributes.position.array,
        p = l.attributes.normal.array;
      o.set(n);
      for (let t = 0; t < f.length; t += 3)
        (c.p.push(f[t], f[t + 1], f[t + 2]),
          c.n.push(p[t], p[t + 1], p[t + 2]),
          c.c.push(o.r, o.g, o.b));
      l.dispose();
    },
    n = (t, o, n, a, s, r, i) => e(new THREE.BoxGeometry(t, o, n), a, s, r, i),
    a = [14173006, 3120783, 15047215, 5596872, 12603296];
  for (const t of BLDL) {
    if (!t.ground) continue;
    const { x: o, z: s, w: r, h: i, tex: c } = t,
      l = r / 2,
      f = new THREE.Color(t.col),
      p = f.clone().lerp(new THREE.Color(4869722), 0.72),
      h = f.clone().lerp(new THREE.Color(16777215), "glass" == c ? 0.25 : 0.42),
      d = f.clone().multiplyScalar(0.38),
      u = new THREE.PlaneGeometry(r - 0.1, r - 0.1).rotateX(-Math.PI / 2);
    e(u, p, o, i + 0.03, s);
    for (const t of [-1, 1])
      (n(r + 0.34, 0.3, 0.34, h, o, i + 0.09, s + t * l),
        n(0.34, 0.3, r - 0.34, h, o + t * l, i + 0.09, s),
        n(r + 0.12, 0.62, 0.14, d, o, 0.31, s + t * (l + 0.02)),
        n(0.14, 0.62, r - 0.16, d, o + t * (l + 0.02), 0.31, s));
    if ("glass" == c)
      for (const t of [-1, 1])
        for (const e of [-1, 1])
          n(0.55, i, 0.55, h, o + t * l, i / 2, s + e * l);
    if (i >= 5 && "ind" != c) {
      const e = Math.abs(Math.round(7 * o + 13 * s));
      for (let c = 0; c < 4; c++) {
        if (t.skipF && t.skipF.includes(c)) continue;
        if (i > 14 && c % 2 != e % 2) continue;
        if (i <= 14 && c !== e % 4) continue;
        const f = c < 2,
          p = c % 2 ? -1 : 1,
          d = 0.72 * r,
          u = (t, e, n) =>
            f ? [o + t, n, s + p * (l + e)] : [o + p * (l + e), n, s + t],
          m = (t, o, e) => (f ? [t, o, e] : [e, o, t]);
        n(...m(d, 1.75, 0.07), 2504783, ...u(0, 0.05, 1.5));
        for (let t = -d / 2; t <= d / 2 + 0.01; t += d / 4)
          n(...m(0.11, 1.85, 0.1), h, ...u(t, 0.07, 1.5));
        (n(...m(1.15, 2.15, 0.1), 3812392, ...u(0, 0.08, 1.08)),
          n(...m(d + 0.5, 0.16, 0.62), a[(e + c) % 5], ...u(0, 0.34, 2.72)));
        for (let t = -d / 2; t < d / 2; t += 1.3)
          n(...m(0.65, 0.2, 0.05), 15921126, ...u(t + 0.32, 0.65, 2.66));
      }
    }
    if (i > 14 && !t.clear) {
      const t = Math.abs(Math.round(3 * o + s)) % 5;
      for (let e = 0; e < 2 + (t % 3); e++) {
        const a = o + ((((37 * e + 11 * t) % 10) - 4.5) * r) / 14,
          c = s + ((((53 * e + 7 * t) % 10) - 4.5) * r) / 14;
        (n(1.8, 0.9, 1.4, 11120052, a, i + 0.5, c),
          n(1.4, 0.08, 1, 4277582, a, i + 0.99, c));
      }
      if (t < 2) {
        const t = new THREE.CylinderGeometry(1.3, 1.3, 2.2, 10);
        e(t, 9136718, o + 0.24 * r, i + 2.2, s - 0.22 * r);
        for (const t of [-0.8, 0.8])
          n(
            0.18,
            1.2,
            0.18,
            3817290,
            o + 0.24 * r + t,
            i + 0.6,
            s - 0.22 * r + t,
          );
      }
      n(3, 1.7, 2.4, d, o - 0.2 * r, i + 0.86, s + 0.2 * r);
    }
  }
  const s = new THREE.MeshLambertMaterial({ vertexColors: !0 });
  for (const o of t.values()) {
    const t = new THREE.BufferGeometry();
    (t.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3)),
      t.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3)),
      t.setAttribute("color", new THREE.Float32BufferAttribute(o.c, 3)),
      t.computeBoundingSphere());
    const e = new THREE.Mesh(t, s);
    ((e.matrixAutoUpdate = !1), DETG.add(e));
  }
  scene.add(DETG);
}
let AOM = null;
function mkAO() {
  const t = document.createElement("canvas");
  ((t.width = 4), (t.height = 32));
  const o = t.getContext("2d"),
    e = o.createLinearGradient(0, 0, 0, 32);
  (e.addColorStop(0, "rgba(8,8,20,0)"),
    e.addColorStop(0.55, "rgba(8,8,20,.16)"),
    e.addColorStop(1, "rgba(8,8,20,.5)"),
    (o.fillStyle = e),
    o.fillRect(0, 0, 4, 32));
  const n = [],
    a = [],
    s = [];
  let r = 0;
  const i = 1.7,
    c = (t, o, e) => {
      const c = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      for (let l = 0; l < 4; l++) {
        const [f, p] = c[l],
          [h, d] = c[(l + 1) % 4];
        (n.push(
          t + f * e,
          0.055,
          o + p * e,
          t + h * e,
          0.055,
          o + d * e,
          t + h * (e + i),
          0.055,
          o + d * (e + i),
          t + f * (e + i),
          0.055,
          o + p * (e + i),
        ),
          a.push(0, 0, 1, 0, 1, 1, 0, 1),
          s.push(r, r + 1, r + 2, r, r + 2, r + 3),
          (r += 4));
      }
    };
  for (const t of BLDL) t.ground && c(t.x, t.z, t.w / 2);
  for (const t of WH) c(t.x, t.z, t.hw);
  const l = new THREE.BufferGeometry();
  (l.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)),
    l.setAttribute("uv", new THREE.Float32BufferAttribute(a, 2)),
    l.setIndex(s));
  const f = new THREE.CanvasTexture(t);
  ((AOM = new THREE.Mesh(
    l,
    ns(
      new THREE.MeshBasicMaterial({
        map: f,
        transparent: !0,
        depthWrite: !1,
        side: THREE.DoubleSide,
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  )),
    (AOM.renderOrder = -1),
    scene.add(AOM));
}
const CARHD = {};
function profGeo(t, o, e) {
  const n = new THREE.Shape();
  (t.forEach(([t, o], e) => (e ? n.lineTo(t, o) : n.moveTo(t, o))),
    n.closePath());
  const a = new THREE.ExtrudeGeometry(n, {
    depth: o - 2 * e,
    bevelEnabled: !0,
    bevelThickness: e,
    bevelSize: 0.8 * e,
    bevelSegments: 2,
    steps: 1,
  });
  return (
    a.rotateY(-Math.PI / 2),
    a.translate((o - 2 * e) / 2, 0, 0),
    a.computeVertexNormals(),
    a
  );
}
function mergeCol(t) {
  const o = [],
    e = [],
    n = [],
    a = new THREE.Color();
  for (const [s, r] of t) {
    const t = s.index ? s.toNonIndexed() : s,
      i = t.attributes.position.array,
      c = t.attributes.normal.array;
    a.set(r);
    for (let t = 0; t < i.length; t += 3)
      (o.push(i[t], i[t + 1], i[t + 2]),
        e.push(c[t], c[t + 1], c[t + 2]),
        n.push(a.r, a.g, a.b));
  }
  const s = new THREE.BufferGeometry();
  return (
    s.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)),
    s.setAttribute("normal", new THREE.Float32BufferAttribute(e, 3)),
    s.setAttribute("color", new THREE.Float32BufferAttribute(n, 3)),
    s
  );
}
const trimM = new THREE.MeshLambertMaterial({ vertexColors: !0 }),
  glassM = new THREE.MeshPhongMaterial({
    color: 2901862,
    specular: 10474751,
    shininess: 60,
    emissive: 661030,
  });
function paintGeo(t) {
  const o = [],
    e = [];
  for (const n of t) {
    const t = n.index ? n.toNonIndexed() : n;
    (o.push(...t.attributes.position.array),
      e.push(...t.attributes.normal.array));
  }
  const n = new THREE.BufferGeometry();
  return (
    n.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)),
    n.setAttribute("normal", new THREE.Float32BufferAttribute(e, 3)),
    n
  );
}
function carGeos(t) {
  const o = "taxi" == t ? "sedan" : t;
  if (CARHD[o]) return CARHD[o];
  const e = (t, o, e, n, a, s) => {
    const r = new THREE.BoxGeometry(t, o, e);
    return (r.translate(n, a, s), r);
  };
  let n,
    a,
    s,
    r,
    i = 2.04,
    c = [];
  if ("van" == o) {
    ((n = [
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
    ]),
      (a = profGeo(
        [
          [1.2, 2],
          [1.55, 1.98],
          [2.2, 1.18],
          [1.2, 1.18],
        ],
        2.12,
        0.05,
      )),
      (s = 2.42),
      (r = -2.4),
      (i = 2.18));
    for (const t of [-1, 1])
      c.push(
        [e(0.05, 0.55, 1, 1.1 * t, 1.65, 0.45), 2241614],
        [e(0.05, 0.08, 3.3, 1.11 * t, 1.18, -0.55), 2764086],
      );
  } else
    "sport" == o
      ? ((n = [
          profGeo(
            [
              [-2.14, 0.42],
              [-2.16, 0.95],
              [-1.5, 1.03],
              [-0.1, 0.93],
              [1, 0.9],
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
        ]),
        (a = profGeo(
          [
            [-1.25, 0.96],
            [-0.68, 1.42],
            [0.22, 1.42],
            [1.04, 0.9],
          ],
          1.7,
          0.07,
        )),
        (s = 2.3),
        (r = -2.28),
        c.push(
          [e(1.9, 0.09, 0.42, 0, 1.28, -2), 1447967],
          [e(0.1, 0.28, 0.2, -0.75, 1.12, -1.98), 1447967],
          [e(0.1, 0.28, 0.2, 0.75, 1.12, -1.98), 1447967],
          [e(0.5, 0.07, 0.6, 0, 0.99, 1.2), 1447967],
        ))
      : ((n = [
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
              [-1, 1.66],
              [-0.9, 1.76],
              [0.28, 1.76],
              [0.46, 1.66],
            ],
            1.6,
            0.05,
          ),
          e(0.1, 0.62, 0.12, 0.83, 1.38, -0.3),
          e(0.1, 0.62, 0.12, -0.83, 1.38, -0.3),
        ]),
        (a = profGeo(
          [
            [-1.52, 1.1],
            [-0.98, 1.7],
            [0.42, 1.7],
            [1.15, 1.08],
          ],
          1.74,
          0.07,
        )),
        (s = 2.27),
        (r = -2.25));
  for (const t of [-1, 1]) {
    c.push(
      [e(0.24, 0.17, 0.16, t * (i / 2 + 0.1), 1.2, 0.95), 1447967],
      [e(0.06, 0.28, 4, t * (i / 2), 0.46, 0), 2303534],
    );
    for (const o of [-1.3, 1.3])
      c.push([e(0.08, 0.14, 1.12, t * (i / 2 + 0.01), 0.9, o), 2303534]);
  }
  c.push(
    [e(0.98 * i, 0.24, 0.24, 0, 0.5, s - 0.17), 2830137],
    [e(0.98 * i, 0.24, 0.24, 0, 0.5, r + 0.17), 2830137],
    [e(0.82, 0.2, 0.07, 0, 0.76, s - 0.08), 1053208],
    [e(0.82, 0.04, 0.08, 0, 0.76, s - 0.07), 11186880],
    [e(0.55, 0.2, 0.05, 0, 0.72, r + 0.06), 15921906],
  );
  const l = [];
  for (const t of [-1, 1])
    for (const o of [-1.3, 1.3]) {
      const n = new THREE.CylinderGeometry(0.43, 0.43, 0.34, 14);
      (n.rotateZ(Math.PI / 2), n.translate(t, 0.43, o));
      const a = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10);
      (a.rotateZ(Math.PI / 2),
        a.translate(t, 0.43, o),
        l.push(
          [n, 1316122],
          [a, 13225688],
          [e(0.39, 0.1, 0.34, t, 0.43, o), 9278368],
        ));
    }
  return (CARHD[o] = {
    paint: paintGeo(n),
    glass: a,
    trim: mergeCol(c),
    wheels: mergeCol(l),
    front: s,
    rear: r,
  });
}
function carStyle(t) {
  if (t.moto) return;
  const o = HDON && STY.q > 0;
  if (o && !t.hd) {
    const o = carGeos(t.ty),
      e = (t, o, e) => {
        const n = new THREE.Mesh(t, o);
        return (e.add(n), n);
      },
      n = t.body.children.filter(
        (t) =>
          t.isMesh &&
          t.geometry.parameters &&
          0.4 === t.geometry.parameters.width &&
          0.2 === t.geometry.parameters.height,
      ),
      a = t.g.children.filter(
        (t) => t.isMesh && "CylinderGeometry" == t.geometry.type,
      );
    t.hd = {
      mesh: [
        e(o.paint, t.bm, t.body),
        e(o.glass, glassM, t.body),
        e(o.trim, trimM, t.body),
        e(o.wheels, trimM, t.g),
      ],
      lo: [t.body.children[0], t.body.children[1], ...a],
      lights: n.map((t) => ({ m: t, z: t.position.z, y: t.position.y })),
      G: o,
    };
  }
  if (t.hd) {
    for (const e of t.hd.mesh) e.visible = o;
    for (const e of t.hd.lo) e.visible = !o;
    for (const e of t.hd.lights)
      ((e.m.position.z = o
        ? e.z > 0
          ? t.hd.G.front - 0.07
          : t.hd.G.rear + 0.07
        : e.z),
        (e.m.position.y = o && "sport" == t.ty ? 0.74 : e.y));
    if (t.lr) {
      const e = o
        ? "van" == t.ty
          ? 2.34
          : "sport" == t.ty
            ? 1.63
            : 1.93
        : 1.8;
      t.lr.position.y = t.lb.position.y = e;
    }
  }
}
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
    s = 0 == STY.q ? 45 : 80,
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
const TEXSEEN = new Map();
function texFilters() {
  const t = STY.cur,
    o = Math.min(
      renderer.capabilities.getMaxAnisotropy(),
      "ps2" == t ? (2 == STY.q ? 8 : 1 == STY.q ? 4 : 2) : 4,
    ),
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
const FOGK = {
  ps1: [1, 1, 1, 1, 0],
  clean: [0.72, 0.9, 0.84, 0.94, 0.09],
  ps2: [0.55, 0.82, 0.74, 0.94, 0.18],
};
function renderHeight() {
  const t = STY.q,
    o = STY.cur;
  if ("ps1" == o) return 240;
  const e = "clean" == o ? [300, 360, 432][t] : [360, 540, 720][t];
  return Math.min(
    e,
    Math.max(240, Math.round(c.clientHeight * (window.devicePixelRatio || 1))),
  );
}
function applyStyle() {
  const t = STY.cur,
    o = STY.q;
  ((HDON = "ps2" == t),
    (FK = FOGK[t]),
    SNAP.value.set(
      "ps1" == t ? 320 : "clean" == t ? 640 : 0,
      "ps1" == t ? 240 : "clean" == t ? 480 : 0,
    ),
    document.body.classList.remove(
      "s-ps1",
      "s-clean",
      "s-ps2",
      "q0",
      "q1",
      "q2",
    ),
    document.body.classList.add("s-" + t, "q" + o),
    facades("ps2" == t),
    (RH = renderHeight()),
    "ps1" != t && o > 0 && (DETG || mkDetail()),
    DETG && (DETG.visible = "ps2" == t && o > 0),
    "ps1" == t || AOM || mkAO(),
    AOM && (AOM.visible = "ps1" != t));
  for (const t of HDH) hdApply(t);
  for (const t of HDX) t.visible = HDON;
  for (const t of cars) carStyle(t);
  ((GU.uDet.value = "ps2" == t ? 1 : "clean" == t ? 0.45 : 0),
    (shadow.material.map = "ps1" == t ? null : softTx),
    (shadow.material.opacity = "ps1" == t ? 0.38 : 0.75),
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
        wx: STY.wx,
        mu: STY.mu,
        au: STY.au,
        tut: STY.tut || 0,
        sens: STY.sens || 1,
        asens: STY.asens || 1,
        vol: STY.vol || 1,
      }),
    );
  } catch (t) {}
}
function setStyle(t, o) {
  ((STY.cur = t),
    applyStyle(),
    saveCfg(),
    o || msg("🎨 Estilo: " + SNAMES[t], 1300));
}
function setQuality(t, o) {
  ((STY.q = t),
    applyStyle(),
    saveCfg(),
    o || msg("⚙ Calidad: " + QNAMES[t], 1300));
}
const nextStyle = () => {
    const t = ["ps1", "clean", "ps2"];
    setStyle(t[(t.indexOf(STY.cur) + 1) % 3]);
  },
  nextQuality = () => setQuality((STY.q + 1) % 3);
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
          ? "⛈ "
          : "rain" == t
            ? "🌧 "
            : "clear" == t
              ? "☀ "
              : "🌦 ") +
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
                ? "⛈ Se acerca una tormenta"
                : "🌧 Empieza a llover",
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
let rainG = null,
  rainF = null;
function rainAudio() {
  if (ac && "running" == ac.state) {
    if (!rainG) {
      const t = ac.createBufferSource();
      ((t.buffer = NZ),
        (t.loop = !0),
        (rainF = ac.createBiquadFilter()),
        (rainF.type = "bandpass"),
        (rainF.frequency.value = 2600),
        (rainF.Q.value = 0.45),
        (rainG = ac.createGain()),
        (rainG.gain.value = 0),
        t.connect(rainF),
        rainF.connect(rainG),
        rainG.connect(AG),
        t.start());
    }
    (rainG.gain.setTargetAtTime(
      WX.k * (curInt ? 0.022 : 0.065),
      ac.currentTime,
      0.5,
    ),
      rainF.frequency.setTargetAtTime(
        curInt ? 700 : 2600,
        ac.currentTime,
        0.4,
      ));
  }
}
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
  const t = WX.k,
    o = WX.s,
    e = clamp(1 - Math.abs(night - 0.4) / 0.4, 0, 1),
    n = 1 - 0.62 * night;
  (_t1.copy(SKC.gray).lerp(SKC.storm, o).multiplyScalar(n),
    scene.background.lerp(_t1, 0.75 * t),
    scene.fog.color.copy(scene.background),
    (scene.fog.near *= 1 - 0.38 * t),
    (scene.fog.far *= 1 - 0.3 * t),
    (sun.intensity *= 1 - 0.55 * t),
    (hemi.intensity *= 1 - 0.14 * t - 0.06 * o),
    (fillL.intensity *= 1 - 0.4 * t),
    _t2.setHex(1777984));
  const a = seaM.material.color;
  if ((a.lerp(_t2, 0.35 * t), foamM.material.color.copy(a), WX.flash > 0)) {
    const t = WX.flash * WX.flash;
    ((hemi.intensity += 0.55 * t),
      scene.background.lerp(SKC.white, 0.32 * t),
      scene.fog.color.copy(scene.background));
  }
  (SU.uHor.value.copy(scene.fog.color),
    SU.uTop.value
      .copy(SKC.dayTop)
      .lerp(SKC.duskTop, e)
      .lerp(SKC.nightTop, clamp((night - 0.4) / 0.6, 0, 1))
      .lerp(_t1, 0.8 * t),
    WX.flash > 0 && SU.uTop.value.lerp(SKC.white, 0.25 * WX.flash * WX.flash),
    SU.uCloudC.value
      .copy(SKC.white)
      .lerp(SKC.duskC, 0.75 * e)
      .lerp(SKC.nightC, clamp((night - 0.4) / 0.6, 0, 1))
      .lerp(_t1, 0.7 * t));
  const s = night > 0.75;
  (s
    ? (SU.uSun.value.set(-0.46, 0.27, 0.85), SU.uSunC.value.copy(SKC.moon))
    : (SU.uSun.value.set(
        0.46,
        0.3 - 0.4 * clamp(night / 0.75, 0, 1) * 0.62,
        0.84,
      ),
      SU.uSunC.value.copy(SKC.sunD).lerp(SKC.sunS, clamp(2.4 * night, 0, 1))),
    (SU.uSunK.value = (1 - 0.92 * t) * (s ? 0.75 : 1)),
    (SU.uNight.value = night),
    (SU.uCov.value = 0.42 + 0.33 * t + 0.2 * o),
    GU.uSky.value.copy(SU.uHor.value).lerp(SU.uTop.value, 0.35),
    (GU.uNight.value = night),
    (GU.uWet.value = WX.wet));
}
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
  if (((rflM.opacity = 0.82 * t), (rfl.visible = t > 0.03), !rfl.visible))
    return void (rfl.count = 0);
  let o = 0;
  const e = cam.position.x,
    n = cam.position.z,
    a = 0 == STY.q ? 50 : 90;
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
function oceanGeo(t) {
  if (OGEO[t]) return OGEO[t];
  const o = new THREE.PlaneGeometry(2, 2, t, t).rotateX(-Math.PI / 2),
    e = o.attributes.position,
    n = (t) =>
      Math.sign(t) * (130 * Math.abs(t) + 1870 * Math.pow(Math.abs(t), 4));
  for (let t = 0; t < e.count; t++)
    (e.setX(t, n(e.getX(t))), e.setZ(t, n(e.getZ(t))));
  return (OGEO[t] = o);
}
const ocean = new THREE.Mesh(oceanGeo(100), oceanM);
((ocean.position.y = WY),
  (ocean.frustumCulled = !1),
  (ocean.visible = !1),
  scene.add(ocean));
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
function fxAdd(t, o, e, n, a, s, r, i) {
  if (!ATMOS || "ps1" == STY.cur) return;
  const c = FXP[(fxi = (fxi + 1) % FXP.length)];
  ((c.l = c.ml = s),
    (c.size = a),
    (c.s.visible = !!r),
    (c.r.visible = !!i),
    c.s.material.color.set(n),
    c.r.material.color.set(2 === i ? 15399167 : n),
    c.s.position.set(t, o + 1.2, e),
    c.r.position.set(t, o + 0.2, e));
}
function fxUpdate(t) {
  for (const o of FXP) {
    if (o.l <= 0) continue;
    if (((o.l -= t), o.l <= 0)) {
      o.s.visible = o.r.visible = !1;
      continue;
    }
    const e = 1 - o.l / o.ml,
      n = 1 - e;
    (o.s.scale.setScalar(o.size * (0.5 + 1.1 * e)),
      (o.s.material.opacity = n * n),
      o.r.scale.setScalar(o.size * (0.12 + 0.75 * Math.sqrt(e))),
      (o.r.material.opacity = 0.6 * n));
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
        2 * Math.round([420, 900, 1600][STY.q] * clamp(WX.k, 0.15, 1)),
      )),
    "ps1" != STY.cur && starM.opacity > 0 && (starM.opacity *= 1 - WX.k),
    "ps1" == STY.cur && (starM.opacity = Math.min(starM.opacity, 1 - WX.k)),
    reflUpdate(),
    fxUpdate(t),
    rainAudio());
}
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
  for (const t of ["rt", "b1", "b2"])
    POST[t] && (POST[t].dispose(), (POST[t] = null));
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
      2 == STY.q &&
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
    n && (POST.rt.samples = 4),
    (POST.ms = n ? 4 : 0),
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
function pass(t, o) {
  ((pQuad.material = t),
    renderer.setRenderTarget(o),
    renderer.render(pScene, pCam));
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
  for (let e = 0; e < (2 == STY.q ? 2 : 1); e++)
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
    (e.sat.value = "ps2" == STY.cur ? 1.13 : 1.17),
    (e.con.value = "ps2" == STY.cur ? 1.05 : 1.07),
    (e.vig.value = 0.3),
    pass(mComp, null));
}
function styleExtras() {
  const t = "ps1" != STY.cur;
  ((sky.visible = t),
    (ocean.visible = t),
    (seaM.visible = foamM.visible = !t),
    t && (ocean.geometry = oceanGeo([70, 100, 140][STY.q])),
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
    (POST.on = t && STY.q > 0),
    document.body.classList.toggle("post", POST.on),
    POST.on || postFree());
}
let cfgOpen = !1,
  helpAuto = !0,
  tipLast = "",
  tipAge = 0;
function setHelp(t) {
  ((hideHelp = !t),
    (helpAuto = !1),
    ($("keys").style.display = t ? "" : "none"),
    ($("hchip").style.display = t ? "none" : "block"));
}
function openCfg() {
  if ((aimClear(), !(cfgOpen || mapOpen || DEATH.on))) {
    ((cfgOpen = !0), ($("savenote").textContent = ""));
    for (const t in k) k[t] = !1;
    ((TJ.x = TJ.y = 0),
      (drag = null),
      (PS.buf = 0),
      inBoat && (inBoat.hop = !1),
      ($("cfg").className = "on"),
      refreshCfg(),
      ac && "running" == ac.state && ac.suspend());
  }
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
    o.st
      ? (t.className = o.st == STY.cur ? "sel" : "")
      : void 0 !== o.q
        ? (t.className = +o.q === STY.q ? "sel" : "")
        : o.wx && (t.className = o.wx == STY.wx ? "sel" : "");
  }
  (($("cfgmus").textContent = "Música: " + (STY.mu ? "Sí" : "No")),
    ($("cfgtnext").style.display = $("cfgtskip").style.display =
      TUT.on ? "" : "none"),
    ($("cfgsens").textContent =
      "Giro de cámara: " + Math.round(100 * (STY.sens || 1)) + " %"),
    ($("cfgasens").textContent =
      "Mira: " + Math.round(100 * (STY.asens || 1)) + " %"),
    ($("cfgvol").textContent =
      "Volumen: " + Math.round(100 * (STY.vol || 1)) + " %"),
    ($("cfgtut").textContent = TUT.on ? "↺ Reiniciar" : "🎓 Jugar el tutorial"),
    refreshInv(),
    refreshGarage(),
    refreshSave(),
    ($("savenote").dataset.k = ""),
    ($("cfgabort").style.display = mis ? "" : "none"),
    ($("padinfo").textContent =
      (PAD.on
        ? "🎮 Mando conectado. "
        : "🎮 Mando: conéctalo y pulsa un botón. ") +
      "Stick izq. mover · stick der. cámara (R3 centra) · A saltar/freno · B sprint · X acción (en coche: nitro) · Y subir/bajar · RT disparar/acelerar · LT apuntar/frenar · LB/RB arma · cruceta ↑ misión, ↓ manos · Vista mapa · Menú ajustes"),
    ($("cfgnote").textContent =
      ("ps1" == STY.cur
        ? "PS1 clásico: 240p, vértices temblorosos y scanlines. "
        : "clean" == STY.cur
          ? "PS1 limpio: más resolución, menos ruido a lo lejos y temblor suave. "
          : "PS2 / Dreamcast: modelos y fachadas con más detalle, sin temblor ni scanlines. ") +
      (0 == STY.q
        ? "Calidad baja: ideal para celulares."
        : 1 == STY.q
          ? "Calidad media: equilibrada."
          : "Calidad alta: más resolución y efectos; pide un equipo potente.")));
}
for (const t of document.querySelectorAll("#cfg button"))
  t.addEventListener("click", () => {
    const o = t.dataset;
    (o.st
      ? setStyle(o.st, !0)
      : void 0 !== o.q
        ? setQuality(+o.q, !0)
        : o.wx
          ? setWeather(o.wx, !0)
          : "time" == o.c
            ? ((tod = null === todTo ? tod : todTo),
              (tod =
                [0.47, 0.62, 0.93, 0.05].find((t) => t > tod + 0.005) ?? 0.05),
              (todTo = null),
              dayUpdate(0))
            : "music" == o.c
              ? (sfxUI(), setMusic(!STY.mu, !0))
              : "mute" == o.c
                ? (toggleMute(), ac && "running" == ac.state && ac.suspend())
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
        r = e && (k.ShiftLeft || k.ShiftRight) && nitro > 0 && n > 0;
      if (((o.nit = r), r)) {
        nitro = Math.max(0, nitro - 32 * t);
        const e = Math.sin(o.h),
          n = Math.cos(o.h);
        (puff(
          o.g.position.x - 2.3 * e + 0.5 * R(),
          0.7,
          o.g.position.z - 2.3 * n + 0.5 * R(),
          6 * -e,
          R(),
          6 * -n,
          0.35,
          "n",
          1.4,
        ),
          (nsT -= t),
          nsT <= 0 &&
            ((nsT = 0.12),
            snd(180 + 60 * Math.random(), 0.1, "sawtooth", 0.04)));
      } else nitro = Math.min(100, nitro + (PROG.unlock.nitro ? 9.6 : 6) * t);
      const i = o.stunt && o.y > 0.35;
      if (
        (i &&
          e &&
          ((o.spinV =
            (o.spinV || 0) +
            (10.5 * -a - (o.spinV || 0)) * Math.min(1, 10 * t)),
          (o.spin = (o.spin || 0) + o.spinV * t),
          a && (o.spun = !0)),
        drive(o, e ? n : 0, e && !i ? s : 0, e && k.Space && !i, t),
        o.slip > 3 && o.sp > 8 && o.y < 0.1)
      )
        dr += t;
      else {
        if (dr > 1) {
          const t = Math.floor(25 * dr);
          ((money += t),
            (nitro = Math.min(100, nitro + 10 * dr)),
            flt("Derrape +$" + t, o.g.position.x, 3, o.g.position.z, "#ffd33d"),
            sfx([600, 800, 1e3]));
        }
        dr = 0;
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
        const e = 20 + (0 | t.sp);
        ((money += e),
          flt("¡Salto! +$" + e, o.x, 4, o.z, "#ffd33d"),
          sfx([400, 700, 1e3]),
          tm - lastDrift < 2.5 &&
            ((t.vy += 2), (lastDrift = -9), combo("¡Derrape + Rampa!", 50)));
      }
  }
  if (inCar) {
    const o = inCar;
    if (o.y > 0.3) airT += t;
    else {
      if (airT > 0.7) {
        const t = Math.floor(80 * airT);
        ((money += t),
          (nitro = Math.min(100, nitro + 15 * airT)),
          flt(
            "¡Acrobacia! " + airT.toFixed(1) + "s +$" + t,
            o.g.position.x,
            4,
            o.g.position.z,
            "#ffd33d",
          ),
          sfx([500, 800, 1100, 1400]),
          cbN > 0 && combo("Aterrizaje acrobático", 20));
      }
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
    discover("int:" + s.type, "🏠 " + s.name);
    const t = tm - (CDW["int" + s.x + s.z] || -99) > 20;
    ((CDW["int" + s.x + s.z] = tm),
      t && zoneToast("🏠 " + s.name + (stars > 0 ? " · a cubierto" : "")));
  }
  if (
    (inCar && inCar.sp > 16 && scare(n.x, n.z, 12),
    npcStep(t, n, e),
    sirenYield(t),
    npcCollide(t, n, e),
    wantUpdate(t, n, e),
    stars > 0 && (PS.swim || inBoat) && (PS.escT = tm),
    (stars = Math.min(5, Math.ceil(heat / 40))),
    stars > prevStars && msg("★ Nivel de búsqueda " + stars, 1800),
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
        ? 0.5 * inCar.g.position.y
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
    ($("fatiga").className = tired ? "lb on" : "lb"),
    ($("stt").textContent =
      boost > 0
        ? "· ⚡ ADRENALINA " + Math.ceil(boost) + "s"
        : tired
          ? "· FATIGA"
          : ""),
    ($("cmb").style.display = cbN > 0 ? "block" : "none"),
    cbN > 0 &&
      (($("cmbt").textContent = "COMBO x" + Math.min(cbN, 8)),
      ($("cmbbar").style.width = Math.max(0, (cbT / 4.5) * 100) + "%")));
  {
    const t = PS.jet && !inCar && !inBoat && !PS.heli;
    (($("nitw").className =
      (inCar || inBoat || t ? "on" : "") + (t ? " jet" : "")),
      ($("nitl").textContent = t ? "JETPACK" : "NITRO"),
      (PS.fuelHud = t));
  }
  (helpAuto &&
    tm > 16 &&
    ((hideHelp = !0),
    (helpAuto = !1),
    ($("keys").style.display = "none"),
    ($("hchip").style.display = "block")),
    ($("tod").textContent =
      ("storm" == WX.cur ? "⛈ " : "rain" == WX.cur ? "🌧 " : "") +
      (tod < 0.42
        ? "☀ Día"
        : tod < 0.54
          ? "🌇 Atardecer"
          : tod < 0.89
            ? "🌙 Noche"
            : "🌅 Amanecer") +
      " · ◈ " +
      orbN +
      "/" +
      ORBS.length),
    ($("nit").style.width = (PS.fuelHud ? PS.fuel : nitro) + "%"),
    hudUpdate(),
    ($("sea").style.display = e && PS.swim && seaDist > 40 ? "block" : "none"),
    PS.swim && seaDist > 52
      ? ($("sea").textContent =
          "⚠ ¡MAR ADENTRO! La corriente te hace daño: regresa")
      : ($("sea").textContent = "⚠ ¡Corriente fuerte! Regresa a la orilla"),
    ($("wp").textContent = PS.heli
      ? "🚁 Helicóptero"
      : PS.pk
        ? "🚪 " + PS.pk.name
        : inBoat
          ? "moto" == inBoat.ty
            ? "🛥 Moto de agua"
            : "🚤 Lancha"
          : inCar
            ? inCar.moto
              ? "🏍 En moto"
              : "🚗 Al volante"
            : (PS.swim
                ? document.body.classList.contains("tc")
                  ? "🏊 "
                  : "🏊 Nadando · "
                : "") +
              WP[cur].ic +
              " " +
              WP[cur].n +
              " (" +
              WKEY(cur) +
              ")" +
              (cur == HANDS
                ? ""
                : " · " + (AM[cur] === 1 / 0 ? "∞" : AM[cur])) +
              (AIM.on ? " · ◎ APUNTANDO" : "")),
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
        (T = "📍 Pulsa G: misión «" + MT[t.ty] + "»");
  if (
    (!mis &&
      PROG.story < STORY.length &&
      Math.hypot(STM.x - n.x, STM.z - n.z) < 5 &&
      (T = "📍 Pulsa G: ★ HISTORIA «" + STORY[PROG.story].n + "»"),
    (n.y || 0) > -0.7)
  )
    for (const t of SH)
      Math.hypot(t.x - n.x, t.z - n.z) < 5 &&
        (T = "🛒 Pulsa G: " + t.n + " ($" + shopCost(t) + ")");
  const S = nearSpot();
  S && (T = "👉 Pulsa G: " + SPOTN[S.t]);
  const z = document.body.classList.contains("tc");
  let v = "";
  PS.heli
    ? (v =
        "🚁 Espacio: subir · Shift: bajar · W/S: avanzar · A/D: girar · F: bajar")
    : PS.lad
      ? (v = "🪜 W/S: trepar · Shift: rápido · Espacio: soltarse")
      : PS.pk
        ? (v = "🚪 Camina a SALIR o al ascensor de la AZOTEA")
        : inCar
          ? inCar.stunt &&
            inCar.y > 0.35 &&
            (v = "🌀 A/D: gira en el aire y aterriza alineado")
          : inBoat ||
            PS.swim ||
            !e ||
            (heliNear()
              ? (v = "👉 Pulsa F para pilotar el helicóptero")
              : PS.gr && ladTop(player.position)
                ? (v = "👉 Pulsa F para bajar por la escalera")
                : nearDoor(2.3) &&
                  (v = "👉 Pulsa F o empuja la puerta para entrar"));
  let w =
    T ||
    (EVT.cur && EVT.cur.tip) ||
    v ||
    (inCar
      ? inCar.moto
        ? "🏍 Espacio: derrape · Shift: nitro · F: bajar · pasa entre bolardos"
        : "Espacio: derrape · Shift: nitro · F: bajar"
      : inBoat
        ? "Shift: turbo · Espacio: saltar (rápido) o frenar · F: bajar · en el aire: A/D, W/S y Shift = trucos"
        : g
          ? "👉 Pulsa F para subir a la " +
            ("moto" == g.ty ? "moto de agua" : "lancha") +
            (PS.swim && PS.canOut ? " · Espacio: subir a tierra" : "")
          : PS.swim
            ? PS.canOut
              ? "⬆ Espacio: subir a tierra"
              : "🏊 Shift: nado rápido · Espacio: impulso · puedes disparar"
            : b
              ? "👉 Pulsa F para subir al coche"
              : "");
  (z &&
    (w = w
      .replace("Pulsa F", "Toca SUBIR")
      .replace("Pulsa G", "Toca MISIÓN")
      .replace(
        "Espacio: derrape · Shift: nitro · F: bajar",
        "SALTO: derrape · SPRINT: nitro · SUBIR: bajar",
      )
      .replace(
        "Shift: turbo · Espacio: saltar (rápido) o frenar · F: bajar · en el aire: A/D, W/S y Shift = trucos",
        "SPRINT: turbo · SALTO: saltar o frenar · en el aire: joystick = trucos",
      )
      .replace("Shift: bajar", "SPRINT: bajar")
      .replace("W/S: avanzar · A/D: girar", "joystick: volar")
      .replace("A/D: gira", "joystick: gira")
      .replace("W/S: trepar", "Joystick: trepar")
      .replace("F: bajar", "SUBIR: bajar")
      .replace("Shift:", "SPRINT:")
      .replace(/Espacio/g, "SALTO")),
    PAD.on && PAD.last && (w = padTip(w)),
    w !== tipLast ? ((tipLast = w), (tipAge = 0)) : (tipAge += o),
    w && !T && !/^(👉|⬆)/.test(w) && tipAge > 7 && (w = ""),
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
const RAMP_LOCK = 9.5;
function rampUpdate(t) {
  const o = hp > 0 ? inCar : null;
  for (const e of RP)
    if (e.fix)
      ((e.on = !0),
        (e.k = 1),
        (e.yaw = e.fyaw),
        (e.m.visible = !0),
        e.m.rotation.set(-0.22, e.yaw, 0),
        (e.m.position.y = 0.6));
    else {
      if (o) {
        const t = o.g.position,
          n = Math.hypot(t.x - e.x, t.z - e.z);
        if (n > 150) e.on = !1;
        else {
          const t = Math.hypot(o.vx, o.vz) > 3,
            a = t ? o.vx : Math.sin(o.h),
            s = t ? o.vz : Math.cos(o.h),
            r = Math.hypot(a, s) || 1,
            i = e.axX && (!e.axZ || Math.abs(a) > Math.abs(s)),
            c = (i ? a : s) / r;
          if (Math.abs(c) > 0.45 && n > RAMP_LOCK) {
            const t = i
              ? c > 0
                ? Math.PI / 2
                : -Math.PI / 2
              : c > 0
                ? 0
                : Math.PI;
            (e.on && e.yaw === t) || ((e.yaw = t), (e.k = 0), (e.on = !0));
          }
        }
      } else e.on = !1;
      ((e.k = clamp(e.k + (e.on ? 3.2 * t : 6 * -t), 0, 1)),
        (e.m.visible = e.k > 0.02),
        e.m.visible &&
          (e.m.rotation.set(-0.22 * e.k, e.yaw, 0),
          (e.m.position.y = 0.92 * e.k - 0.32)));
    }
}
function rampHit(t, o) {
  if (!t.on || t.k < 0.9) return !1;
  const e = o.g.position,
    n = Math.sin(t.yaw),
    a = Math.cos(t.yaw),
    s = (e.x - t.x) * n + (e.z - t.z) * a,
    r = (e.x - t.x) * a - (e.z - t.z) * n;
  return Math.abs(r) < 3.6 && Math.abs(s) < 6 && o.vx * n + o.vz * a > 7;
}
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
function applyChar(t) {
  for (const o of ["hair", "acc", "top", "skirt", "sleeve", "legs", "boots"])
    SLOTM[o].color.setHex(cosItem(o, t[o])[2]);
  for (const t of ["hair", "acc"])
    SLOTM[t + "2"].color.copy(SLOTM[t].color).multiplyScalar(0.76);
}
let COSV = 1;
function vehCos(t, o) {
  if (!t || t.dead) return;
  const e = cosItem("paint", o.paint),
    n = cosItem("neon", o.neon);
  null === e[2]
    ? void 0 !== t.base8 &&
      ((t.col0 = t.base8), t.bm.color.setHex(t.base8), delete t.base8)
    : t.cop ||
      (void 0 === t.base8 && (t.base8 = t.col0),
      (t.col0 = e[2]),
      t.bm.color.setHex(e[2]));
  const a = null !== n[2];
  if (
    (a &&
      !t.ug &&
      (addUnderglow(t),
      (t.ugAdded = !0),
      t.moto && t.ug.scale.set(0.4, 1, 0.52)),
    t.ug)
  ) {
    if ((t.ug0 || (t.ug0 = t.ug.children.map((t) => t.material)), a)) {
      if (
        (t.ugM || (t.ugM = [t.ug0[0].clone(), t.ug0[1].clone()]),
        t.ug.children.forEach((o, e) => (o.material = t.ugM[e ? 1 : 0])),
        "arco" !== n[2])
      )
        for (const o of t.ugM) o.color.setHex(n[2]);
    } else t.ug.children.forEach((o, e) => (o.material = t.ug0[e]));
    t.ug.visible = "off" !== n[0] && !("orig" === n[0] && t.ugAdded);
  }
  t.moto &&
    t.mn &&
    (void 0 === t.mn0 && (t.mn0 = t.mn.color.getHex()),
    t.mn.color.setHex(a && "arco" !== n[2] ? n[2] : t.mn0),
    (t.mn.visible = "off" !== n[0]));
}
const RB = new THREE.Color(),
  rainbow = (t) =>
    RB.setHSL((performance.now() / 2600 + (t || 0)) % 1, 1, 0.58),
  RIBN = 30;
function mkRibbon(t) {
  const o = new THREE.BufferGeometry(),
    e = new Float32Array(6 * RIBN),
    n = new Float32Array(6 * RIBN),
    a = [];
  for (let t = 0; t < RIBN - 1; t++) {
    const o = 2 * t;
    a.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  }
  (o.setAttribute("position", new THREE.BufferAttribute(e, 3)),
    o.setAttribute("color", new THREE.BufferAttribute(n, 3)),
    o.setIndex(a));
  const s = new THREE.Mesh(
    o,
    ns(
      new THREE.MeshBasicMaterial({
        vertexColors: !0,
        transparent: !0,
        blending: THREE.AdditiveBlending,
        depthWrite: !1,
        side: THREE.DoubleSide,
        fog: !1,
      }),
    ),
  );
  return (
    (s.frustumCulled = !1),
    (s.visible = !1),
    t.add(s),
    { m: s, pts: [] }
  );
}
function ribbonDraw(t, o) {
  const e = t.pts;
  if (((t.m.visible = e.length > 1), e.length < 2)) return;
  const n = t.m.geometry.attributes.position.array,
    a = t.m.geometry.attributes.color.array,
    s = new THREE.Color();
  for (let t = 0; t < RIBN; t++) {
    const r = e[Math.min(t, e.length - 1)],
      i = Math.max(0, 1 - r.age / 0.5) * (t < e.length ? 1 : 0),
      c = 0.07 + 0.2 * i;
    (n.set(
      [
        r.x - r.lx * c,
        r.y,
        r.z - r.lz * c,
        r.x + r.lx * c,
        r.y + 0.16 * i,
        r.z + r.lz * c,
      ],
      6 * t,
    ),
      "arco" === o
        ? s.copy(rainbow(0.028 * t))
        : "fuego" === o
          ? s.setHSL(0.13 * i, 1, 0.55)
          : s.setHex(o),
      s.multiplyScalar(i),
      a.set([s.r, s.g, s.b, s.r, s.g, s.b], 6 * t));
  }
  ((t.m.geometry.attributes.position.needsUpdate = !0),
    (t.m.geometry.attributes.color.needsUpdate = !0));
}
const TRAIL = [mkRibbon(scene), mkRibbon(scene)];
let ribT = 0;
function ribClear() {
  for (const t of TRAIL) ((t.pts.length = 0), (t.m.visible = !1));
}
function cosUpdate(t) {
  const o = inCar,
    e = PROG.cos.eq;
  if (
    (o && o.cosV !== COSV && (vehCos(o, e), (o.cosV = COSV)),
    o && "arco" === e.neon)
  ) {
    const t = rainbow();
    if (o.ugM) for (const e of o.ugM) e.color.copy(t);
    o.mn && o.mn.color.copy(t);
  }
  const n = cosItem("trail", e.trail)[2];
  ribT -= t;
  const a = null !== n && o && !o.dead && o.sp > 8;
  for (let e = 0; e < 2; e++) {
    const s = TRAIL[e];
    for (const o of s.pts) o.age += t;
    for (; s.pts.length && s.pts[s.pts.length - 1].age > 0.5;) s.pts.pop();
    if (a && (0 === e || !o.moto)) {
      const t = Math.sin(o.h),
        n = Math.cos(o.h),
        a = o.moto ? 0 : e ? 0.82 : -0.82,
        r = o.moto ? 1.3 : 2.2,
        i = o.g.position,
        c = {
          x: i.x - t * r + n * a,
          y: i.y + (o.moto ? 0.92 : 0.7),
          z: i.z - n * r - t * a,
          lx: n,
          lz: -t,
          age: 0,
        };
      (s.pts.length &&
        Math.hypot(s.pts[0].x - c.x, s.pts[0].z - c.z) > 7 &&
        (s.pts.length = 0),
        ribT <= 0 || s.pts.length < 2
          ? (s.pts.unshift(c), s.pts.length > RIBN && s.pts.pop())
          : Object.assign(s.pts[0], c));
    }
    ribbonDraw(s, null === n ? 0 : n);
  }
  ribT <= 0 && (ribT = 0.018);
}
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
  const t = (WARD.scene = new THREE.Scene());
  ((t.background = new THREE.Color(1773878)),
    t.add(new THREE.HemisphereLight(15265535, 4865123, 0.92)));
  const o = new THREE.DirectionalLight(16773597, 0.6);
  (o.position.set(3, 6, 4), t.add(o));
  const e = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.9, 0.2, 32),
    new THREE.MeshLambertMaterial({ color: 2827088 }),
  );
  ((e.position.y = -0.11), t.add(e));
  for (const [o, e] of [
    [3.62, 4587504],
    [2.6, 16732120],
  ]) {
    const n = new THREE.Mesh(
      new THREE.TorusGeometry(o, 0.04, 6, 48),
      ns(new THREE.MeshBasicMaterial({ color: e })),
    );
    ((n.rotation.x = Math.PI / 2), (n.position.y = 0.02), t.add(n));
  }
  ((WARD.cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100)),
    (WARD.rib = [mkRibbon(t), mkRibbon(t)]));
}
const wardEq = () => {
  const t = Object.assign({}, PROG.cos.eq);
  return (WARD.try && (t[WARD.try[0]] = WARD.try[1]), t);
};
function wardCar(t) {
  if (WARD.car[t]) return WARD.car[t];
  const o = mkCar("moto" == t ? 16723858 : 2345471, 0, 0, 0, { ty: t });
  return (
    cars.splice(cars.indexOf(o), 1),
    scene.remove(o.g),
    (o.beam.visible = !1),
    "moto" == t && o.mn.color.setHex((o.mn0 = 2221823)),
    (WARD.car[t] = o)
  );
}
function wardShow() {
  WARD.scene || wardBuild();
  const t = wardEq();
  if (
    (applyChar(t), WARD.obj && WARD.scene.remove(WARD.obj), "ropa" == WARD.tab)
  ) {
    const t = rig.clone(!0);
    (t.position.set(0, 2 * HS, 0),
      t.rotation.set(0, 0, 0),
      t.scale.setScalar(HS),
      (t.visible = !0));
    const o = (o) => t.children[rig.children.indexOf(o)],
      e = player.userData;
    for (const t of [e.aL, e.aR, e.lL, e.lR]) {
      const e = o(t);
      e && e.rotation.set(0, 0, 0);
    }
    {
      const t = o(e.aL),
        n = o(e.aR);
      if ((t && (t.rotation.z = -0.12), n)) {
        n.rotation.z = 0.12;
        const t = e.aR.children.indexOf(gun);
        t >= 0 && (n.children[t].visible = !1);
      }
    }
    WARD.obj = t;
  } else {
    const o = wardCar(WARD.veh);
    (vehCos(o, t), (WARD.obj = o.g));
  }
  WARD.scene.add(WARD.obj);
}
function wardFrame(t) {
  const o = WARD,
    e = "veh" == o.tab,
    n = wardEq();
  o.drag || (o.yaw += 0.45 * t);
  const a = innerWidth,
    s = innerHeight,
    r = a < 1.05 * s,
    i = o.cam;
  i.aspect = a / s;
  const c = (e ? ("moto" == o.veh ? 7.2 : 11) : 6.2) * (r ? 1.25 : 1),
    l = e ? 0.8 : 1.2;
  (i.position.set(
    Math.sin(o.yaw) * c,
    l + (e ? 2.3 : 0.8),
    Math.cos(o.yaw) * c,
  ),
    i.lookAt(0, l, 0),
    i.setViewOffset(a, s, r ? 0 : 0.2 * a, r ? 0.23 * s : 0, a, s),
    i.updateProjectionMatrix());
  const f = e ? cosItem("trail", n.trail)[2] : null,
    p = "moto" == o.veh;
  for (let t = 0; t < 2; t++) {
    const e = o.rib[t];
    if (((e.pts.length = 0), null !== f && (0 === t || !p)))
      for (let o = 0; o < RIBN; o++) {
        const n = p ? 0 : t ? 0.82 : -0.82;
        e.pts.push({
          x: n + (0.06 * Math.sin(0.35 * o + performance.now() / 260) * o) / 8,
          y: p ? 0.92 : 0.7,
          z: -(p ? 1.3 : 2.2) - 0.12 * o,
          lx: 1,
          lz: 0,
          age: (o / RIBN) * 0.5,
        });
      }
    ribbonDraw(e, null === f ? 0 : f);
  }
  if (e && "arco" === n.neon) {
    const t = o.car[o.veh],
      e = rainbow();
    if (t.ugM) for (const o of t.ugM) o.color.copy(e);
    t.mn && t.mn.color.copy(e);
  }
  (renderer.setRenderTarget(null), renderer.render(o.scene, i));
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
        (null === t[2] ? ("off" == t[0] || "no" == t[0] ? "✕" : "★") : "") +
        "</i><small>" +
        (s ? "✔" : a ? "" : "$" + t[3]) +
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
          ? "🛒 Comprar y usar · $" + n[3]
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
        (WARD.msg = "✔ Puesto: " + COS[t].n + " · " + o[1]),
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
    (WARD.msg = "🛍 Comprado: " + COS[t].n + " · " + e[1]),
    sfx([600, 900, 1200]),
    autoSoon(),
    wardShow(),
    wardRefocus(t + ":" + o));
}
function wardRefocus(t) {
  if ((wardUI(), PAD.focus)) {
    const o = document.querySelector('#wslots button[data-k="' + t + '"]');
    (padClearFocus(), o && ((PAD.focus = o), o.classList.add("gpf")));
  }
}
function openWard() {
  (cfgOpen || openCfg(),
    cfgOpen &&
      ((WARD.on = !0),
      (WARD.try = null),
      (WARD.msg = ""),
      inCar
        ? ((WARD.tab = "veh"), (WARD.veh = inCar.moto ? "moto" : "auto"))
        : (WARD.tab = "ropa"),
      $("cfg").classList.add("ward"),
      document.body.classList.add("warding"),
      padClearFocus(),
      wardShow(),
      wardUI(),
      ac && "running" != ac.state && ac.resume()));
}
function leaveWard() {
  WARD.on &&
    ((WARD.on = !1),
    (WARD.try = null),
    (WARD.drag = null),
    $("cfg").classList.remove("ward"),
    document.body.classList.remove("warding"),
    applyChar(PROG.cos.eq),
    inCar && (inCar.cosV = 0),
    padClearFocus());
}
function loadCos(t, o) {
  const e = newCos();
  if (t && "object" == typeof t) {
    for (const o in t.own && "object" == typeof t.own ? t.own : {}) {
      const [t, n] = o.split(":");
      Object.prototype.hasOwnProperty.call(COS, t) &&
        COS[t].it.some((t) => t[0] === n) &&
        (e.own[o] = 1);
    }
    for (const o in COS) {
      const n = t.eq && t.eq[o],
        a = COS[o].it.find((t) => t[0] === n);
      a &&
        (!a[3] || e.own[o + ":" + n] || (a[4] && PROG.unlock[a[4]])) &&
        (e.eq[o] = n);
    }
  } else
    ("rosa" !== o && "oro" !== o) ||
      !PROG.unlock[o] ||
      (e.eq.hair = e.eq.acc = o);
  return e;
}
const newProg = () => ({
  story: 0,
  side: {},
  places: {},
  ramps: {},
  orbs: [],
  unlock: {},
  cos: newCos(),
  paid: {},
  stats: newStats(),
});
let PROG = newProg();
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
      n: "🏍 Moto Centella",
    },
  },
  sideTotal = () => MK.length,
  sideCount = () => Object.keys(PROG.side).length,
  placeCount = () => Object.keys(PROG.places).length,
  rampCount = () => Object.keys(PROG.ramps).length,
  NOTEQ = [];
let noteT = 0;
function note(t, o, e, n) {
  NOTEQ.length < 8 && NOTEQ.push([t, o, e, n]);
}
function noteUpdate(t) {
  if (((noteT -= t), noteT <= 0 && NOTEQ.length && !DEATH.on)) {
    const [t, o, e, n] = NOTEQ.shift();
    (banner(t, o, e), 0 !== n && sfx([660, 880, 1180]), (noteT = 1.75));
  }
}
function unlock(t) {
  if (PROG.unlock[t]) return !1;
  PROG.unlock[t] = 1;
  const o = UNL[t];
  return (
    note(
      "🔓 " + o.n,
      "veh" == o.k
        ? "Pídelo en ⚙ Ajustes → Garaje"
        : "look" == o.k
          ? "Gratis en ⚙ Ajustes → Vestidor"
          : "Mejora activada",
      "#ffd33d",
    ),
    autoSoon(),
    !0
  );
}
function payOnce(t, o, e, n) {
  PROG.paid[t] ||
    ((PROG.paid[t] = 1), (money += o), note(e, n + " · +$" + o, "#ffd33d"));
}
function checkUnlocks() {
  (sideCount() >= 4 && unlock("furgon"),
    placeCount() >= 10 && unlock("rosa"),
    orbN >= 30 && unlock("oro"),
    rampCount() >= 6 && unlock("nitro"),
    PROG.stats.kills >= 20 && unlock("armero"),
    PROG.stats.kills >= 10 &&
      payOnce("k10", 500, "⚔ Actividad de combate", "10 pandilleros abatidos"),
    PROG.stats.kills >= 40 &&
      payOnce("k40", 2e3, "⚔ Actividad de combate", "40 pandilleros abatidos"),
    placeCount() >= PLACES.length &&
      payOnce(
        "expl",
        2500,
        "🧭 Explorador total",
        "Descubriste toda la ciudad",
      ),
    RP.length &&
      Object.keys(PROG.ramps).filter((t) => "r" == t[0]).length >= RP.length &&
      payOnce("ramps", 1500, "🌀 Saltador total", "Todas las rampas de calle"),
    sideCount() >= sideTotal() &&
      payOnce(
        "sides",
        3e3,
        "🏆 Ciudad dominada",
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
        "📍 Lugar descubierto",
        o + " · +$120 · " + placeCount() + "/" + PLACES.length,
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
        "🌀 Rampa nueva",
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
function summonVeh(t) {
  const o = VEHU[t];
  if (!o || (!o.free && !PROG.unlock[t])) return "🔒 Aún no está desbloqueado";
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
      (o.moto ? "" : "🚗 ") +
        (o.n || UNL[t].n) +
        " listo a " +
        Math.round(a) +
        " m",
      2600,
    ),
    ""
  );
}
function roadNear(t, o, e) {
  let n = null,
    a = 1e9;
  for (const s of ROADP) {
    const r = Math.hypot(s.x - t, s.z - o);
    r < a &&
      (!e ||
        MK.concat(SH).every((t) => Math.hypot(t.x - s.x, t.z - s.z) > e)) &&
      ((a = r), (n = s));
  }
  return { x: n.x, z: n.z };
}
const nearestOf = (t, o, e) =>
  t.reduce(
    (t, n) =>
      !t || Math.hypot(n.x - o, n.z - e) < Math.hypot(t.x - o, t.z - e) ? n : t,
    null,
  );
function freeNear(t, o, e) {
  for (let n = e || 0; n < 30; n += 1.5)
    for (let e = 0; e < 12; e++) {
      const a = t + Math.sin(0.5236 * e + n) * n,
        s = o + Math.cos(0.5236 * e + n) * n;
      if (!blocked(a, s)) return { x: a, z: s };
    }
  return { x: t, z: o };
}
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
          { k: "veh", txt: "Súbete a un coche (acércate y pulsa F)" },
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
            txt: "Desaloja a la banda · apunta con clic derecho, K o LT",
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
  const t = PROG.story;
  if (STM.ch !== t && ((STM.ch = t), t < STORY.length)) {
    const o = STORY[t].at;
    let e = roadNear(o[0], o[1], 11);
    (Math.hypot(e.x - o[0], e.z - o[1]) > 40 && (e = freeNear(o[0], o[1])),
      (STM.x = e.x),
      (STM.z = e.z),
      STM.g.position.set(e.x, groundAt(e.x, e.z, 0.35), e.z));
  }
  ((STM.g.visible = t < STORY.length && !mis),
    STM.g.visible &&
      ((STM.gem.rotation.y = 2 * tm),
      (STM.gem.position.y = 5 + 0.4 * Math.sin(2.5 * tm)),
      (STM.ring.rotation.z = 1.5 * tm)));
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
      "★ HISTORIA " + (t + 1) + "/" + STORY.length + " · " + o.n,
      o.brief,
      "#ff4fd8",
    ));
}
function storyFoes(t) {
  const o = [];
  for (let e = 0; e < t.n; e++) {
    let n;
    if (t.lake && LAG.walk.length) {
      const o = LAG.walk.filter((o) => Math.hypot(o.x - t.x, o.z - t.z) < 24);
      n = o.length ? o[rnd(0, o.length)] : t;
    } else {
      const o = (e / t.n) * 6.283;
      n = freeNear(
        t.x + Math.sin(o) * (7 + 6 * R()),
        t.z + Math.cos(o) * (7 + 6 * R()),
      );
    }
    const a = { g: human(10230709, 1118481), dead: !1, t: 0 };
    (spawnEnemy(a),
      a.g.position.set(n.x, 0, n.z),
      (a.home = { x: n.x, z: n.z }),
      (a.tx = n.x),
      (a.tz = n.z),
      (a.tmp = !0),
      (a.story = !0),
      (a.hp = 70),
      enemies.push(a),
      o.push(a));
  }
  return o;
}
function dropFoes() {
  if (mis && mis.foes)
    for (const t of mis.foes) {
      const o = enemies.indexOf(t);
      o >= 0 && !t.dead && (scene.remove(t.g), enemies.splice(o, 1));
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
      (stars > 0 && (r = " · " + "★".repeat(stars)),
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
      "★ " +
      n.n +
      " (" +
      (mis.i + 1) +
      "/" +
      mis.steps.length +
      ") · " +
      e.txt +
      r +
      (mis.timed ? " · ⏱ " + Math.ceil(mis.t) + "s" : "")),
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
        "🎁 Recompensa",
        WP[o.weapon].n + " añadida a tu inventario",
        "#ff7a1f",
      )),
    o.ammo &&
      (addAmmo(1), note("🎁 Recompensa", "Munición para tus armas", "#ff7a1f")),
    o.unlock && unlock(o.unlock),
    PROG.story >= STORY.length &&
      note(
        "👑 HISTORIA COMPLETADA",
        "Eres la leyenda de Ciudad Neón",
        "#ffd33d",
      ));
}
function paintMarkers() {
  for (let t = 0; t < MK.length; t++) {
    const o = MK[t],
      e = !!PROG.side[t],
      n = e ? 3530874 : 16765757;
    o.col !== n &&
      ((o.col = n),
      o.ring.material.color.setHex(n),
      o.ring.parent.children[1].material.color.setHex(n),
      (o.ring.parent.children[1].material.opacity = e ? 0.16 : 0.3));
  }
}
function progTick(t, o) {
  const e = PS.heli ? "heli" : inBoat ? "boat" : inCar ? "car" : "foot",
    n = pp();
  if (((PROG.stats.play += o), e == PM.mode && hp > 0 && !PS.pk)) {
    const t = Math.hypot(n.x - PM.x, n.z - PM.z);
    t < 4 && (PROG.stats[e] += t);
  }
  ((PM.mode = e),
    (PM.x = n.x),
    (PM.z = n.z),
    !CHEAT.on && money > PM.money && (PROG.stats.earned += money - PM.money),
    (PM.money = money),
    inCar && airT > PROG.stats.air && (PROG.stats.air = airT),
    (PM.t -= o),
    PM.t <= 0 && ((PM.t = 1), paintMarkers(), CHEAT.on || checkUnlocks()),
    noteUpdate(o),
    storyMarker(),
    (mis && 6 == mis.ty) || (RINGM.visible = !1));
}
((RINGM.visible = !1), scene.add(RINGM));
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
    "<h4>★ Historia " +
    Math.min(PROG.story, STORY.length) +
    "/" +
    STORY.length +
    "</h4><ul>" +
    STORY.map(
      (t, o) =>
        '<li class="' +
        (o < PROG.story ? "ok" : o == PROG.story ? "now" : "lk") +
        '">' +
        (o < PROG.story ? "✔ " : o == PROG.story ? "▶ " : "🔒 ") +
        (o <= PROG.story ? t.n : "Capítulo " + (o + 1)) +
        (o == PROG.story ? " <em>— marcador ★ rosa en el mapa</em>" : "") +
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
            (PROG.unlock[t] ? "✔ " : "🔒 ") +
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
  const t = $("garow");
  t.innerHTML = "<span>Garaje</span>";
  let o = 0;
  for (const e in VEHU) {
    const n = VEHU[e];
    if (!n.free && !PROG.unlock[e]) continue;
    o++;
    const a = document.createElement("button");
    ((a.textContent = n.n || UNL[e].n),
      a.addEventListener("click", () => {
        const t = summonVeh(e);
        t ? ($("garnote").textContent = t) : closeCfg();
      }),
      t.appendChild(a));
  }
  if (!o) {
    const o = document.createElement("em");
    ((o.textContent =
      "vacío: desbloquea vehículos con la historia y las misiones"),
      t.appendChild(o));
  }
}
function showProg(t) {
  ($("cfg").classList.toggle("prog", t),
    t && (refreshProg(), ($("progbox").scrollTop = 0)));
}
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
  const t = new THREE.Group(),
    o = (t) =>
      ns(
        new THREE.MeshBasicMaterial(
          Object.assign(
            { color: 4587504, fog: !1, transparent: !0, depthWrite: !1 },
            t,
          ),
        ),
      ),
    e = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.17, 8, 32),
      o({ opacity: 0.95 }),
    );
  ((e.rotation.x = Math.PI / 2), (e.position.y = 0.35));
  const n = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 15, 10, 1, !0),
    o({
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  n.position.y = 7.6;
  const a = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 1.1, 4),
    o({ opacity: 0.95, color: 16765757 }),
  );
  return (
    (a.rotation.x = Math.PI),
    (a.position.y = 5),
    t.add(e, n, a),
    (t.visible = !1),
    scene.add(t),
    (TUT.mk = t)
  );
}
function tutPoint(t, o) {
  const e = freeNear(t, o, 0);
  TUT.tg = { x: e.x, z: e.z };
}
function tutClear(t, o, e) {
  for (const n of cars)
    n.ai &&
      !n.dead &&
      n !== inCar &&
      !n.ev &&
      Math.hypot(n.g.position.x - t, n.g.position.z - o) < e &&
      placeAI(n);
}
function tutHolos() {
  const t = player.position;
  let o = camA,
    e = null;
  for (const n of [0, 0.5, -0.5, 1.05, -1.05, 1.6, -1.6, 2.2, -2.2, 3.14]) {
    const a = camA + n,
      s = Math.sin(a),
      r = Math.cos(a),
      i = [-3.4, 0, 3.4].map((o, e) => ({
        x: t.x + s * (12 + (1 == e ? 2 : 0)) + r * o,
        z: t.z + r * (12 + (1 == e ? 2 : 0)) - s * o,
        y: t.y + 1.9,
      }));
    if (
      i.every((o) => {
        const e = o.x - t.x,
          n = o.z - t.z,
          a = Math.hypot(e, n);
        return (
          rayWall(t.x, t.z, e / a, n / a, a + 1, t.y + 1.8, o.y) >= a + 0.5 &&
          !overlaps(o.x, o.z, 0.6, t.y) &&
          !cars.some((o) => {
            const s = clamp(
              ((o.g.position.x - t.x) * e + (o.g.position.z - t.z) * n) /
                (a * a),
              0,
              1,
            );
            return (
              Math.hypot(
                t.x + e * s - o.g.position.x,
                t.z + n * s - o.g.position.z,
              ) < 2.2
            );
          })
        );
      })
    ) {
      ((o = a), (e = i));
      break;
    }
    e || ((e = i), (o = a));
  }
  for (const o of e) {
    const e = new THREE.Group(),
      n = (t) =>
        ns(
          new THREE.MeshBasicMaterial({
            color: t,
            fog: !1,
            transparent: !0,
            opacity: 0.9,
            side: THREE.DoubleSide,
            depthWrite: !1,
          }),
        );
    for (const [t, o, a] of [
      [0, 0.24, 16765757],
      [0.4, 0.58, 4587504],
      [0.76, 0.94, 16732120],
    ])
      e.add(new THREE.Mesh(new THREE.RingGeometry(t, o, 22), n(a)));
    (e.position.set(o.x, o.y, o.z),
      e.lookAt(t.x, o.y, t.z),
      scene.add(e),
      TUT.holos.push({ g: e, x: o.x, y: o.y, z: o.z, hit: !1, k: 0 }));
  }
  ((camA = face = o), (player.rotation.y = o), (dragT = 2.5));
}
function tutShot(t, o, e, n, a, s) {
  if (!TUT.on || !TUT.holos.length) return;
  const r = n - t,
    i = a - o,
    c = s - e,
    l = r * r + i * i + c * c || 1;
  for (const n of TUT.holos) {
    if (n.hit) continue;
    const a = clamp(((n.x - t) * r + (n.y - o) * i + (n.z - e) * c) / l, 0, 1);
    if (Math.hypot(t + r * a - n.x, o + i * a - n.y, e + c * a - n.z) < 1.15)
      return (
        (n.hit = !0),
        (n.k = 0.35),
        TUT.n++,
        (AIM.hitT = 0.13),
        sfx([880, 1320]),
        void flt("¡Blanco!", n.x, n.y + 1.4, n.z, "#45fff0")
      );
  }
}
function tutDropHolos() {
  for (const t of TUT.holos) trash(t.g, !0);
  TUT.holos.length = 0;
}
function tutMoto() {
  const t = TUT.moto;
  if (
    t &&
    !t.dead &&
    cars.includes(t) &&
    Math.hypot(
      t.g.position.x - player.position.x,
      t.g.position.z - player.position.z,
    ) < 18
  )
    return t;
  const o = inCar ? inCar.g.position : player.position;
  let e = null;
  t: for (const t of [5, 6.5, 8, 10, 13])
    for (let n = 0; n < 14; n++) {
      const a = camA + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.45,
        s = o.x + Math.sin(a) * t,
        r = o.z + Math.cos(a) * t;
      if (
        !blocked(s, r, 1.1) &&
        !water(s, r) &&
        isRoad(s, r) &&
        !cars.some(
          (t) => Math.hypot(t.g.position.x - s, t.g.position.z - r) < 3.4,
        )
      ) {
        e = { x: s, z: r };
        break t;
      }
    }
  (e || (e = freeNear(o.x + 4, o.z, 2)),
    t &&
      cars.includes(t) &&
      t !== inCar &&
      (trash(t.g), cars.splice(cars.indexOf(t), 1)));
  const n = Math.atan2(30 - e.x, 90 - e.z),
    a = mkCar(16723858, e.x, e.z, n, { ty: "moto" });
  return ((a.parked8 = !0), dust(e.x, 0, e.z, 10, 3), (TUT.moto = a));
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
        "Quédate quieta y mira alrededor: arrastra con el ratón o usa " +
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
        "Toca ◎ APUNTAR, arrastra para centrar la mira en cada holograma y toca FUEGO",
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
        "Toca ARMA hasta volver a «Manos libres»",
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
        "Pasa por los 4 aros: joystick arriba acelera, abajo frena y a los lados gira. SPRINT es el nitro.",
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
        "Frena y toca SUBIR para bajar",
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
      "🎓 Paso " + (TUT.i + 1) + " de " + TSTEPS.length + " · " + t.n),
    ($("tutt").innerHTML = t.txt[o]),
    ($("tutbar").style.width = (TUT.i / TSTEPS.length) * 100 + "%"),
    ($("tutskip").innerHTML =
      "⏭ Saltar tutorial" + (0 == o ? " <i>Retroceso</i>" : "")),
    ($("tutnext").innerHTML = "⏩ Saltar paso" + (0 == o ? " <i>P</i>" : "")),
    ($("tuthint").textContent =
      1 == o ? "Con mando: Menú → Saltar paso o Saltar tutorial" : ""));
}
function tutEnter(t) {
  ((TUT.i = t),
    (TUT.t = 0),
    (TUT.v = 0),
    (TUT.n = 0),
    (TUT.prev = null),
    (TUT.prevGr = PS.gr),
    (TUT.done = 0),
    (TUT.tg = null),
    (TUT.txt = ""),
    $("tut").classList.remove("ok"),
    TSTEPS[t].go(),
    tutText());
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
  ((TUT.on = !1),
    (TUT.tg = null),
    tutDropHolos(),
    TUT.mk && (TUT.mk.visible = !1),
    document.body.classList.remove("tutor"));
}
function tutSeen() {
  ((STY.tut = 1), saveCfg());
}
function tutSkipAll() {
  TUT.on &&
    (tutStop(),
    tutSeen(),
    (SAVE.hold = !1),
    TUT.helpWas && setHelp(!0),
    msg("⏭ Tutorial saltado · puedes repetirlo en ⚙ Ajustes", 3600));
}
function tutFinish() {
  (tutStop(), tutSeen(), (SAVE.hold = !1));
  const t = !PROG.paid.tut && TUT.skips <= 3;
  (t && ((PROG.paid.tut = 1), (money += 300)),
    banner(
      "🎓 ¡Tutorial completado!",
      t ? "+$300 para estrenar el Vestidor" : "La ciudad es tuya",
      "#45fff0",
    ),
    sfx([523, 659, 784, 1047]),
    later(2300, () =>
      msg(
        "★ El marcador rosa inicia la historia · ⚙ Ajustes → Vestidor para personalizarte",
        5200,
      ),
    ),
    autoSoon());
}
function tutAdvance() {
  TUT.i + 1 >= TSTEPS.length ? tutFinish() : tutEnter(TUT.i + 1);
}
function tutSkipStep() {
  TUT.on && (TUT.done || TUT.skips++, mapOpen && closeMap(), tutAdvance());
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
        ($("tutt").innerHTML = "✔ ¡Muy bien!"),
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
      'deg)">⬆</span> ' +
      Math.round(t) +
      " m" +
      (r ? " · " + r : "");
  }
  $("tutx").innerHTML !== r && ($("tutx").innerHTML = r);
}
const askOpen = () => "on" == $("tutask").className;
function askTut() {
  STY.tut ||
    TUT.on ||
    (($("tutask").className = "on"), document.body.classList.add("asking"));
}
function hideAsk() {
  (($("tutask").className = ""), document.body.classList.remove("asking"));
}
function tutAnswer(t) {
  !askOpen() ||
    DEATH.on ||
    hp <= 0 ||
    (hideAsk(),
    t
      ? tutStart()
      : (tutSeen(),
        msg("Tutorial saltado · lo tienes en ⚙ Ajustes cuando quieras", 3400)));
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
for (const [t, o, e] of [
  ["cfgsens", "sens", SENS],
  ["cfgasens", "asens", SENS],
  ["cfgvol", "vol", VOLS],
])
  $(t).addEventListener("click", () => {
    const t = e.indexOf(STY[o] || 1);
    ((STY[o] = e[(t + 1) % e.length]),
      AG && (AG.gain.value = muted ? 0 : STY.vol || 1),
      saveCfg(),
      refreshCfg(),
      sfxUI());
  });
for (const t of ["cfgtut", "cfgtnext", "cfgtskip"])
  $(t).addEventListener("click", () => {
    "cfgtut" == t
      ? tutStart()
      : (closeCfg(), "cfgtnext" == t ? tutSkipStep() : tutSkipAll());
  });
let npcTick = 0;
function npcStep(t, o, e) {
  npcTick++;
  for (let n = enemies.length - 1; n >= 0; n--) {
    const a = enemies[n];
    if (!a) continue;
    const s = a.g.position,
      r = Math.abs(s.x - cam.position.x),
      i = Math.abs(s.z - cam.position.z),
      c = a.beach || a.lake ? 130 : 200;
    if (
      ((a.g.visible = r < c && i < c),
      !(
        a.pol ||
        a.hostile ||
        a.dead ||
        a.ev ||
        a.story ||
        a.kd > 0 ||
        a.stm > 0 ||
        a.fl > 0
      ) &&
        Math.max(Math.abs(s.x - o.x), Math.abs(s.z - o.z)) > 110 &&
        Math.max(r, i) > 110)
    ) {
      if (((a.acc = (a.acc || 0) + t), (n + npcTick) % 4)) continue;
      const s = Math.min(0.12, a.acc);
      ((a.acc = 0), enemyAI(a, s, o, e));
    } else ((a.acc = 0), enemyAI(a, t, o, e));
  }
}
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
      scare(s.x, s.z, 26),
      o && ((e.hp -= 20), e.hp <= 0 && killEnemy(e, !1, "ai")));
  }
  return !0;
}
let coverB = null,
  coverK = 0,
  coverT = 0;
function coverAt(t, o) {
  const e = player.position,
    n = t - e.x,
    a = o - e.z,
    s = Math.hypot(n, a) || 1,
    r = n / s,
    i = a / s;
  for (let t = 0.55; t <= 2.3 && t < s; t += 0.35) {
    const o = e.x + r * t,
      n = e.z + i * t;
    for (const t of bxs(o, n))
      if (
        !t.wet &&
        t.h - e.y >= 0.75 &&
        (void 0 === t.y0 || t.y0 < e.y + 0.6) &&
        o > t.x0 &&
        o < t.x1 &&
        n > t.z0 &&
        n < t.z1
      )
        return { b: t, x: o, z: n, y: Math.min(t.h - 0.15, e.y + 1.65) };
  }
  return null;
}
function coverHit(t, o) {
  if (inCar || inBoat || PS.heli || PS.swim || PS.pk || !PS.gr || PS.spr)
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
      !PS.pk &&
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
function spotMesh(t, o, e, n) {
  const a = new THREE.Group(),
    s = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), spotMat),
    r = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.95, 18).rotateX(-Math.PI / 2),
      spotRing,
    );
  return (
    (s.position.y = 3),
    (r.position.y = 0.13),
    a.add(s, r),
    a.position.set(o, e, n),
    t.add(a),
    { g: a, gem: s }
  );
}
const SPOTN = {
  tienda: "mostrador · comida ($60) o munición ($150)",
  taller: "banco de trabajo · reparar vehículo y nitro ($120)",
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
  const t = pp();
  if ((t.y || 0) > 2.5) return null;
  for (const o of SPOTS) {
    if (o.room ? !PS.pk || PS.pk.R !== o.room : PS.pk || curInt !== o.w)
      continue;
    const e = "taller" == o.t;
    if (
      (!inCar || e) &&
      Math.hypot(o.x - t.x, o.z - t.z) < (e && inCar ? 9 : 2.4)
    )
      return o;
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
          e("🔧 Reparado y con nitro · −$120"))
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
            e("🛏 Descansada · −$80"),
            autoSoon())
          : delete CDW.hotel);
  else if ("almacen" == t.t) {
    if (ready("box" + t.id, 180)) {
      const t = Math.random();
      if (t < 0.4 && ammoOwned().length) (addAmmo(0.3), e("📦 Munición"));
      else if (t < 0.55 && hp < 100)
        ((hp = Math.min(100, hp + 30)), e("📦 Botiquín +30 HP"));
      else {
        const t = 10 * rnd(6, 19);
        ((money += t),
          flt("📦 +$" + t, o.x, (o.y || 0) + 3.6, o.z, "#ffd33d"),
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
        flt("🗄 +$" + n, o.x, (o.y || 0) + 3.6, o.z, "#ffd33d"),
        sfxPickup("cash"),
        autoSoon());
    }
  } else
    "bar" == t.t
      ? pay(40) &&
        ((boost = Math.max(boost, 10)),
        (stamina = 100),
        (tired = !1),
        e("🥤 Adrenalina 10 s · −$40"))
      : "sofa" == t.t &&
        (hp >= 100
          ? msg("No necesitas descansar", 1500)
          : ready("sofa", 90) &&
            ((hp = Math.min(100, hp + 40)), e("🛋 +40 HP")));
  return !0;
}
function arcadeStart(t) {
  ((arc = { q: t, t: 0, go: 1.2 + 2.2 * Math.random(), res: 0 }),
    tone(400, 800, 0.12, "square", 0.04));
}
function arcadeShow(t, o) {
  const e = $("arc");
  ((e.textContent = t), (e.className = t ? "on " + (o || "") : ""));
}
function arcadePress() {
  if (!arc || arc.res) return;
  if (arc.t < arc.go)
    return (
      (arc.res = 1),
      arcadeShow("✖ ¡Muy pronto!", "bad"),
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
            ((arc.res = 1), arcadeShow("✖ Demasiado lento", "bad"))),
      (arc.end = arc.t));
}
function spotUpdate(t) {
  for (const t of SPOTS) {
    const o = t.room ? !(!PS.pk || PS.pk.R !== t.room) : curInt === t.w;
    ((t.m.g.visible = o),
      o &&
        ((t.m.gem.rotation.y = 2.4 * tm),
        (t.m.gem.position.y = 3 + 0.18 * Math.sin(3 * tm))));
  }
}
const EVT = { cur: null, t: 45, hist: [], count: 0 },
  EVBM = new THREE.MeshBasicMaterial({ color: 16751135 }),
  EVBB = new THREE.MeshBasicMaterial({
    color: 16751135,
    transparent: !0,
    opacity: 0.2,
    depthWrite: !1,
  });
function evMarker() {
  const t = new THREE.Group(),
    o = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 26, 10, 1, !0),
      EVBB,
    ),
    e = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.5), EVBM),
    n = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), EVBM);
  return (
    (o.position.y = 18),
    (e.position.y = 7.4),
    (n.position.y = 5.8),
    t.add(o, e, n),
    scene.add(t),
    t
  );
}
function evSpot(t, o, e) {
  const n = [];
  for (const a of ROADP) {
    const s = Math.hypot(a.x - t.x, a.z - t.z);
    s > o &&
      s < e &&
      !blocked(a.x, a.z) &&
      Math.hypot(a.x - STM.x, a.z - STM.z) > 14 &&
      MK.every((t) => Math.hypot(a.x - t.x, a.z - t.z) > 14) &&
      n.push(a);
  }
  return n.length ? n[rnd(0, n.length)] : null;
}
function evCiv(t, o, e, n) {
  const a = mkCiv();
  return (
    spawnEnemy(a),
    a.g.position.set(o, 0, e),
    (a.tmp = !0),
    (a.ev = t),
    (a.stay = n),
    (a.tx = o),
    (a.tz = e),
    enemies.push(a),
    t.npcs.push(a),
    a
  );
}
function evGang(t, o, e, n) {
  const a = { g: human(n, 1118481), dead: !1, t: 0 };
  return (
    spawnEnemy(a),
    a.g.position.set(o, 0, e),
    (a.home = { x: o, z: e }),
    (a.tx = o),
    (a.tz = e),
    (a.tmp = !0),
    (a.ev = t),
    (a.hp = 60),
    enemies.push(a),
    t.npcs.push(a),
    a
  );
}
function evCar(t, o, e, n, a, s) {
  const r = mkCar(o, e, n, a, s);
  return ((r.ev = t), t.cars.push(r), r);
}
function evMesh(t, o) {
  return (scene.add(o), t.meshes.push(o), o);
}
function lights(t, o) {
  ((o.lr = box(0.5, 0.25, 0.4, 16716049, -0.45, 1.8, 0, o.body)),
    (o.lb = box(0.5, 0.25, 0.4, 1127423, 0.45, 1.8, 0, o.body)));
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
          scare(e.x, e.z, 9),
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
            (t.tip = "🩹 Auxiliando… quédate a su lado"),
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
          scare(e.x, e.z, 30),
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
                "🎶 Disfrutando la fiesta " +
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
              flt("★ +$40", e.x, e.y + 3, e.z, "#ffe45c"),
              tone(700 + 90 * t.n, 1100 + 90 * t.n, 0.12, "square", 0.04)));
        if (
          ((t.tip = ""),
          (t.hud = "★ " + t.n + "/" + t.stars.length),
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
      "⚠ " + o.n,
      n + " · " + Math.round(Math.hypot(e.x - a.x, e.z - a.z)) + " m",
    ),
    sfx([880, 660, 880]),
    !0
  );
}
let evbT = 0;
function evBanner(t, o) {
  const e = $("evmsg");
  e.innerHTML = "";
  const n = document.createElement("b");
  n.textContent = t;
  const a = document.createElement("small");
  ((a.textContent = o), e.append(n, a), (e.className = "on"), (evbT = 6));
}
function evClean(t, o) {
  t.mk && scene.remove(t.mk);
  for (const o of t.meshes) trash(o);
  for (const e of t.cars) {
    const t = cars.indexOf(e);
    t < 0 || e === inCar
      ? ((e.ev = null), (e.evDrive = null), (e.evRun = !1))
      : o || Math.hypot(e.g.position.x - pp().x, e.g.position.z - pp().z) > 45
        ? (trash(e.g), e.bm.dispose(), cars.splice(t, 1))
        : ((e.evDrive = null),
          (e.evRun = !1),
          (e.ev = null),
          EVT.junk.push({ c: e }));
  }
  for (const e of t.npcs)
    enemies.includes(e) &&
      ((e.ev = null),
      (e.rivals = null),
      (e.stay = null),
      e.g.rotation.x && !e.dead && ((e.g.rotation.x = 0), (e.g.position.y = 0)),
      o
        ? (scene.remove(e.g), enemies.splice(enemies.indexOf(e), 1))
        : e.dead || EVT.junk.push({ e: e }));
}
function evJunk(t) {
  for (let o = EVT.junk.length - 1; o >= 0; o--) {
    const e = EVT.junk[o],
      n = e.c || e.e,
      a = n.g.position;
    if (!(Math.hypot(a.x - t.x, a.z - t.z) < 75 || (e.c && n === inCar))) {
      if (e.c) {
        const t = cars.indexOf(n);
        t >= 0 && (trash(n.g), n.bm.dispose(), cars.splice(t, 1));
      } else {
        const t = enemies.indexOf(n);
        t >= 0 && (scene.remove(n.g), enemies.splice(t, 1));
      }
      EVT.junk.splice(o, 1);
    }
  }
}
function evEnd(t) {
  const o = EVT.cur;
  o &&
    ((EVT.cur = null),
    (EVT.t = 45 + 50 * Math.random()),
    evClean(o, !1),
    t || ($("evmsg").className = ""));
}
function evReset() {
  if (EVT.cur) {
    const t = EVT.cur;
    ((EVT.cur = null), t.mk && scene.remove(t.mk));
    for (const o of t.meshes) trash(o);
  }
  ((EVT.junk.length = 0),
    (EVT.hist.length = 0),
    (EVT.t = 45),
    (evbT = 0),
    ($("evmsg").className = ""),
    (arc = null),
    arcadeShow(""));
}
function evPick() {
  const t = Object.keys(EVD).filter((t) => !EVT.hist.includes(t));
  for (; t.length;) if (evStart(t.splice(rnd(0, t.length), 1)[0])) return !0;
  return !1;
}
function evUpdate(t, o, e) {
  (evbT > 0 && ((evbT -= o), evbT <= 0 && ($("evmsg").className = "")),
    (EVT.jt = (EVT.jt || 0) - t),
    EVT.jt <= 0 && ((EVT.jt = 1), evJunk(e)));
  const n = EVT.cur;
  if (!n) {
    if (
      mis ||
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
      note("✔ " + a.t, "+$" + a.rw, "#35e07a"),
      flt("+$" + a.rw, e.x, (e.y || 0) + 4, e.z, "#7dff8a"),
      (n.done = !0),
      (n.t = a.linger || 0.5),
      (n.tip = ""),
      autoSoon())
    : ("fail" == a || "done" == a || n.t <= 0) && evEnd();
}
EVT.junk = [];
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
    ($("msg").style.opacity = 0),
    ($("dinfo").textContent =
      (DEATH.why ? DEATH.why + " · " : "") +
      "$" +
      money +
      " · ◈ " +
      orbN +
      " orbes · " +
      kills +
      " abatidos"),
    ($("dskip").textContent = document.body.classList.contains("tc")
      ? "Toca la pantalla para reconectar"
      : "Pulsa Espacio para reconectar"),
    document.body.classList.add("dead"));
  const o = $("death");
  ((o.className = ""), o.offsetWidth, (o.className = "on"), sfxDeath());
}
function deathSkip() {
  DEATH.on && DEATH.t > 1.5 && DEATH.t < 3.1 && (DEATH.t = 3.1);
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
  o >= 3.95 &&
    (hardReset(),
    (DEATH.on = !1),
    document.body.classList.remove("dead"),
    (e.className = "out"),
    later(900, () => {
      DEATH.on || (e.className = "");
    }),
    (SAVE.cheated = !1),
    /* [APP] */
    (APP.session = !1),
    APP.toMenu());
}
function deathCam(t) {
  if (!DEATH.on) return;
  const o = DEATH.t,
    e = Math.min(1, o / 2.6),
    n = e * e * (3 - 2 * e),
    a = DEATH.a0 + 0.42 * o,
    s = t.y || 0,
    r = -Math.sin(a),
    i = -Math.cos(a);
  let c = DEATH.d0 + (5.2 - DEATH.d0) * n;
  const l = DEATH.h0 + (2.6 - DEATH.h0) * n;
  (PS.pk ||
    (c = Math.max(
      1.8,
      Math.min(c, rayWall(t.x, t.z, r, i, c, s + 2.2, s + 2.2) - 0.4),
    )),
    cam.position.set(t.x + r * c, s + l, t.z + i * c),
    cam.lookAt(t.x, s + 0.5, t.z),
    cam.rotateZ(0.09 * Math.sin(0.9 * o) * n));
  const f = 65 - 17 * n;
  Math.abs(cam.fov - f) > 0.05 && ((cam.fov = f), cam.updateProjectionMatrix());
}
function trash(t, o) {
  (scene.remove(t),
    t.traverse((t) => {
      (t.geometry && t.geometry.dispose(),
        o &&
          t.material &&
          t.material.isMeshBasicMaterial &&
          t.material !== beamM &&
          t.material.dispose());
    }));
}
function hardReset() {
  (TUT.on && tutStop(),
    hideAsk(),
    mis && endMission(!1),
    leaveRoom(),
    evReset(),
    (coverB = null),
    (coverK = 0),
    (rig.scale.y = HS),
    (NOTEQ.length = 0),
    (noteT = 0),
    (SAVE.soon = 0),
    (SAVE.t = 0),
    (SAVE.safe = null),
    (PROG = newProg()),
    applyChar(PROG.cos.eq),
    COSV++,
    ribClear(),
    leaveWard(),
    (PM.money = 0),
    (PM.mode = ""),
    (STM.ch = -1),
    (inCar = null),
    (inBoat = null));
  for (const t of cars) (trash(t.g), t.bm.dispose());
  cars.length = 0;
  for (const t of SINK) (trash(t.o.g), t.o.bm.dispose());
  SINK.length = 0;
  for (const t of BOATS) (trash(t.g), t.bm.dispose());
  BOATS.length = 0;
  for (const t of enemies) trash(t.g);
  enemies.length = 0;
  for (const t of PK) trash(t.g, !0);
  PK.length = 0;
  for (const t of Object.keys(PS)) delete PS[t];
  (Object.assign(PS, PS0),
    resetPS(0),
    player.position.set(START.x, START.y, START.z),
    player.quaternion.identity(),
    (player.visible = !0),
    (face = START.face),
    (camA = START.camA),
    (camY = 0),
    (camDip = 0),
    (PS.cc = 1),
    (hp = 100),
    (stamina = 100),
    (stDelay = 0),
    (tired = !1),
    (boost = 0),
    (nitro = 100),
    (money = 0),
    (kills = 0),
    (heat = 0),
    (hcd = 0),
    (stars = 0),
    (prevStars = 0),
    (cur = HANDS),
    (cd = 0),
    aimClear(),
    (PS.kick = 0));
  for (let t = 0; t < WP.length; t++)
    ((OWN[t] = OWN0[t]), (AM[t] = 0 == t || t == HANDS ? 1 / 0 : 0));
  (gunLook(),
    clearRockets(),
    (cbN = 0),
    (cbT = 0),
    (btOn = !1),
    (slowT = 0),
    (aimT = 0),
    (lastDrift = -9),
    (dr = 0),
    (dcomb = 0),
    (dcT = 0),
    (nsT = 0),
    (airT = 0),
    (copT = 0),
    (copT2 = 0),
    (rbT = 6),
    (pbT = 3),
    (footHit = 0),
    (dmgT = 0),
    (fo = 0),
    (shake = 0),
    (dragT = 0),
    (respT = 0),
    (seaDist = 0),
    (curInt = null),
    (DEATH.why = ""));
  for (const t in CDW) delete CDW[t];
  Object.assign(WANT, {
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
  });
  for (const t of CONES) ((t.m.visible = !1), (t.see = !1));
  ((coneT = 0), (coneN = 0));
  for (const t of WARN) t.visible = !1;
  (heliPlace(), (jetMesh.visible = !1));
  for (const t of JETS)
    ((t.got = !1), (t.cd = 0), (t.g.visible = !0), (t.beam.visible = !0));
  for (const t of ORBS) t.got = !1;
  ((orbN = 0), (pkSeen = {}));
  for (const t of DS)
    ((t.ft = t.cd = t.vx = t.vy = t.vz = 0),
      (t.m.visible = !0),
      t.m.position.set(t.x, t.y0, t.z),
      t.m.rotation.set(0, t.rot, 0));
  for (const t of PT) ((t.l = 0), (t.m.visible = !1));
  for (const t of WK) ((t.l = 0), (t.m.visible = !1));
  for (const t of SK) t.visible = !1;
  si = 0;
  for (const t of FXP) ((t.l = 0), (t.s.visible = t.r.visible = !1));
  trailClear();
  for (const t of document.querySelectorAll(".fl")) t.remove();
  (hideBanner(),
    clearDest(),
    (chev.count = 0),
    (wpM.visible = !1),
    ($("mis").style.display = "none"),
    spawnCars());
  for (const t of BOAT0) mkBoat(t.ty, t.x, t.z, t.h, Object.assign({}, t.o));
  spawnPeople();
  for (const t of PK0) mkPk(t.t, t.x, t.z, t.v, 0, t.y);
  for (let t = HDH.length - 1; t >= 0; t--) HDH[t].g.parent || HDH.splice(t, 1);
  ((CF.pitch = 0), (CF.zoom = 1), (CF.lift = 0), (CF.pull = 1));
  for (const t of RP) ((t.on = !1), (t.k = 0), (t.m.visible = !1));
  ((cam.fov = 65), cam.updateProjectionMatrix(), applyStyle(), dayUpdate(0));
}
