/* Ciudad Neón · la bahía y Las Colinas: la zona nueva, inspirada en San Francisco.
   Al otro lado de la bahía (x negativa) hay una ciudad de cuestas largas con cruces planos,
   unida a la ciudad central por dos puentes, con un muelle y un islote.
   Aquí viven las reglas: altura del terreno, tierra y agua, calles, tránsito y peatones.
   Lo que se ve lo construye world/bay_city.js con estas mismas funciones.
   Las alturas se calculan al cargar; no crea nada de THREE en ese momento. */
const BAY = (() => {
  /* ---------- cuadrícula ---------- */
  const CELL = 60,
    FLAT = 8, // medio tramo plano de cada cruce
    RAMP = CELL - FLAT * 2,
    STEPMAX = 11, // desnivel máximo entre cruces vecinos (25 %)
    XL = Array.from({ length: 10 }, (_, i) => -660 - i * CELL), // calles a lo largo de z
    ZL = Array.from({ length: 12 }, (_, j) => -330 + j * CELL), // calles a lo largo de x
    NI = XL.length,
    NJ = ZL.length,
    ROAD = 7,
    WALK = 9.5;
  const LAND = { x0: -1238, x1: -624, z0: -383, z1: 383, r: 36 };
  const ISLE = { x: -450, z: 232, r: 34 };
  const PIER = { x0: -626, x1: -556, z0: 150, z1: 182 };
  const PEAKS = [
    { name: "mirador", x: -840, z: 210, h: 28, r: 165 },
    { name: "gemelos", x: -1080, z: -150, h: 42, r: 215 },
    { name: "serpiente", x: -960, z: 90, h: 33, r: 185 },
    { name: "sur", x: -840, z: -210, h: 20, r: 140 },
    { name: "norte", x: -1100, z: 220, h: 22, r: 140 },
  ];
  /* puentes: arrancan en la autopista de la ciudad y aterrizan en una calle de Las Colinas */
  const BRIDGES = [
    { id: "escarlata", n: "Puente Escarlata", z: 30, head: -257, up: -345, down: -548, foot: -634, h: 13, hw: 8 },
    { id: "bahia", n: "Puente de la Bahía", z: -90, head: -258, up: -308, down: -582, foot: -634, h: 6, hw: 7.6 },
  ];
  /* la zona llana junto a los puentes: allí van los edificios altos */
  const downtown = (i, j) => i <= 1 && j >= 3 && j <= 7;

  /* ---------- alturas en los cruces ---------- */
  const NH = XL.map((x, i) =>
    ZL.map((z, j) => {
      if (i === 0 || i === NI - 1 || j === 0 || j === NJ - 1) return 0;
      if (i <= 2 && j >= 3 && j <= 8) return 0;
      let h = 0;
      for (const p of PEAKS) {
        const d = Math.hypot(x - p.x, z - p.z);
        if (d < p.r) h = Math.max(h, p.h * (0.5 + 0.5 * Math.cos((Math.PI * d) / p.r)));
      }
      return Math.round(h);
    }),
  );
  // ninguna cuesta pasa del máximo
  for (let again = true; again; ) {
    again = false;
    for (let i = 0; i < NI; i++)
      for (let j = 0; j < NJ; j++)
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const q = NH[i + a] && NH[i + a][j + b];
          if (q !== undefined && NH[i][j] > q + STEPMAX) ((NH[i][j] = q + STEPMAX), (again = true));
        }
  }

  const ramp = (u) => (u <= FLAT ? 0 : u >= CELL - FLAT ? 1 : (u - FLAT) / RAMP);
  /* altura del terreno: lineal entre cruces y plana en cada cruce (de ahí los saltos en la cresta) */
  function H(x, z) {
    const u = XL[0] - x,
      v = z - ZL[0];
    if (u < -FLAT || v < -FLAT || u > (NI - 1) * CELL + FLAT || v > (NJ - 1) * CELL + FLAT) return 0;
    const i = Math.max(0, Math.min(NI - 2, Math.floor(u / CELL))),
      j = Math.max(0, Math.min(NJ - 2, Math.floor(v / CELL))),
      a = ramp(u - i * CELL),
      b = ramp(v - j * CELL),
      lo = NH[i][j] + (NH[i + 1][j] - NH[i][j]) * a,
      hi = NH[i][j + 1] + (NH[i + 1][j + 1] - NH[i][j + 1]) * a;
    return lo + (hi - lo) * b;
  }

  /* ---------- tierra, agua y puentes ---------- */
  function inRect(x, z) {
    if (x < LAND.x0 || x > LAND.x1 || z < LAND.z0 || z > LAND.z1) return false;
    const dx = Math.max(LAND.x0 + LAND.r - x, x - (LAND.x1 - LAND.r), 0),
      dz = Math.max(LAND.z0 + LAND.r - z, z - (LAND.z1 - LAND.r), 0);
    return dx * dx + dz * dz <= LAND.r * LAND.r;
  }
  const onPier = (x, z) => x >= PIER.x0 && x <= PIER.x1 && z >= PIER.z0 && z <= PIER.z1;
  const onIsle = (x, z) => (x - ISLE.x) ** 2 + (z - ISLE.z) ** 2 < ISLE.r * ISLE.r;
  const land = (x, z) => inRect(x, z) || onPier(x, z) || onIsle(x, z);
  const bridgeAt = (x, z, pad = 0) => BRIDGES.find((b) => x < b.head && x > b.foot && Math.abs(z - b.z) < b.hw + pad);

  /* perfil de un puente: rampa, tablero plano y rampa */
  const ROUND = 0.12,
    GRADE = 1 / (1 - ROUND);
  const ease = (u) => {
    u = Math.max(0, Math.min(1, u));
    if (u < ROUND) return (GRADE * u * u) / (2 * ROUND);
    if (u > 1 - ROUND) return 1 - (GRADE * (1 - u) * (1 - u)) / (2 * ROUND);
    return GRADE * (u - ROUND / 2);
  };
  const deckH = (b, x) =>
    x >= b.head || x <= b.foot
      ? 0
      : b.h * (x > b.up ? ease((b.head - x) / (b.head - b.up)) : x < b.down ? ease((x - b.foot) / (b.down - b.foot)) : 1);

  for (const b of BRIDGES)
    SPANS.push({ x0: b.foot, x1: b.head, z0: b.z - b.hw, z1: b.z + b.hw, h: (z, x) => deckH(b, x) });
  SPANS.push({ x0: XL[NI - 1] - FLAT, x1: XL[0] + FLAT, z0: ZL[0] - FLAT, z1: ZL[NJ - 1] + FLAT, h: (z, x) => H(x, z) });

  const FAR = -361; // más allá termina la máscara de agua de la ciudad central
  const baseWater = water;
  water = function (x, z) {
    if (x > -250) return baseWater(x, z);
    if (bridgeAt(x, z)) return false;
    return x < FAR ? !land(x, z) : baseWater(x, z);
  };
  const baseWV = waterWV;
  waterWV = function (x, z) {
    return x < FAR ? !land(x, z) : baseWV(x, z);
  };

  /* distancia a un refugio: costa, islote, muelle o el propio puente */
  const baseOffshore = offshore;
  offshore = function (x, z) {
    let d = baseOffshore(x, z);
    if (x > -270) return d;
    d = Math.min(
      d,
      Math.hypot(Math.max(0, x - LAND.x1, LAND.x0 - x), Math.max(0, Math.abs(z) - LAND.z1)),
      Math.max(0, Math.hypot(x - ISLE.x, z - ISLE.z) - ISLE.r),
    );
    for (const b of BRIDGES)
      if (x < b.head && x > b.foot) d = Math.min(d, Math.max(0, Math.abs(z - b.z) - b.hw));
    return d;
  };

  /* ---------- calles ---------- */
  const X1 = XL[0],
    X0 = XL[NI - 1],
    Z0 = ZL[0],
    Z1 = ZL[NJ - 1];
  const lineGap = (v, first, count) => {
    const k = Math.max(0, Math.min(count - 1, Math.round((v - first) / CELL)));
    return Math.abs(v - (first + k * CELL));
  };
  const gapX = (x) => lineGap(-x, -X1, NI),
    gapZ = (z) => lineGap(z, Z0, NJ);
  const street = (x, z) =>
    (gapX(x) < ROAD && z > Z0 - ROAD && z < Z1 + ROAD) || (gapZ(z) < ROAD && x > X0 - ROAD && x < X1 + ROAD);

  const baseRoad = roadRaw;
  roadRaw = function (x, z) {
    if (x > -250) return baseRoad(x, z);
    for (const b of BRIDGES) if (x < b.head && x > b.foot && Math.abs(z - b.z) < ROAD) return true;
    if (x < LAND.x1) return street(x, z) || (x > BRIDGES[0].foot - 30 && BRIDGES.some((b) => Math.abs(z - b.z) < ROAD));
    return x < FAR ? false : baseRoad(x, z);
  };

  /* la cuesta en zigzag: la calle con más desnivel junto al cerro de la serpiente */
  const SNAKE = (() => {
    let best = null,
      score = -1e9;
    for (let i = 2; i < NI - 2; i++)
      for (let j = 2; j < NJ - 2; j++) {
        const d = Math.abs(NH[i + 1][j] - NH[i][j]),
          q = d * 20 - Math.hypot(XL[i] - 30 + 960, ZL[j] - 90) / 10;
        if (q > score) ((score = q), (best = { i, j, drop: d }));
      }
    return { ...best, x0: XL[best.i + 1], x1: XL[best.i], z: ZL[best.j] };
  })();

  /* ---------- red para el tránsito ---------- */
  const info = { nodes: 0, edges: 0, road: 0, moved: 0, walkers: 0, launches: 0, parked: 0 };
  function network() {
    const nodes = XL.map((x) =>
        ZL.map((z) => {
          const n = mkNode(x, z, "x");
          n.light = false;
          return n;
        }),
      ),
      fresh = [];
    const link = (a, b, pts) => {
      const e = mkEdge(a, b, pts || [[a.x, a.z], [b.x, b.z]], false);
      if (e) fresh.push(e);
    };
    for (let i = 0; i < NI; i++)
      for (let j = 0; j < NJ; j++) {
        if (j + 1 < NJ) link(nodes[i][j], nodes[i][j + 1]);
        // el tránsito no baja por la cuesta en zigzag
        if (i + 1 < NI && !(i === SNAKE.i && j === SNAKE.j)) link(nodes[i][j], nodes[i + 1][j]);
      }
    for (const b of BRIDGES) {
      let from = null,
        best = 1e9;
      for (const n of NODES) {
        const d = Math.hypot(n.x + 250, n.z - b.z);
        if (d < best && n.x > -300) ((best = d), (from = n));
      }
      const to = nodes[0][ZL.indexOf(b.z)];
      link(from, to, [[from.x, from.z], [b.head, b.z], [b.foot, b.z], [to.x, to.z]]);
    }
    for (const e of fresh)
      for (let d = Math.min(7, e.len / 2); d <= e.len - Math.min(7, e.len / 2) + 0.01; d += 6) {
        const q = edgeAt(e, d);
        if (isRoad(q.x, q.z)) ROADP.push({ x: q.x, z: q.z, h: Math.atan2(q.tx, q.tz), e, d });
      }
    info.nodes = NI * NJ;
    info.edges = fresh.length;
    info.road = fresh.reduce((s, e) => s + e.len, 0);
  }

  /* el mapa es grande: el tránsito que quedó muy lejos reaparece alrededor de quien juega */
  function recycleCars(P) {
    let moved = 0;
    for (const c of cars) {
      if (moved >= 3) break;
      if (!c.ai || c.dead || c === inCar || c.evDrive || c.evRun || c.ev || (c.cop && stars > 0)) continue;
      const p = c.g.position;
      if (Math.hypot(p.x - P.x, p.z - P.z) < 300) continue;
      const q = laneSpot(120, P, 280);
      if (!q) break;
      const y = spanAt(q.x, q.z);
      p.set(q.x, y, q.z);
      c.h = q.h;
      c.g.rotation.y = q.h;
      c.vx = Math.sin(q.h) * (c.tv || 9);
      c.vz = Math.cos(q.h) * (c.tv || 9);
      c.vy = c.gv = 0;
      c.y = c.gy = y;
      c.up = false;
      startLane(c, q.e, q.dir, q.s + 2);
      moved++;
      info.moved++;
    }
  }

  /* ---------- peatones ---------- */
  const inHills = (x) => x < FAR;
  /* un punto de banqueta cerca de (x, z) */
  function walkSpot(x, z, reach) {
    for (let t = 0; t < 12; t++) {
      const along = Math.random() < 0.5,
        side = (Math.random() < 0.5 ? -1 : 1) * (ROAD + 1.2),
        i = Math.max(0, Math.min(NI - 1, Math.round((X1 - x) / CELL) + ((Math.random() * 3) | 0) - 1)),
        j = Math.max(0, Math.min(NJ - 1, Math.round((z - Z0) / CELL) + ((Math.random() * 3) | 0) - 1)),
        off = (Math.random() - 0.5) * reach,
        px = along ? Math.max(X0, Math.min(X1, x + off)) : XL[i] + side,
        pz = along ? ZL[j] + side : Math.max(Z0, Math.min(Z1, z + off));
      if (!blocked(px, pz)) return { x: px, z: pz };
    }
    return null;
  }
  const baseCivPt = civPt;
  civPt = function (e) {
    const p = e.g.position;
    if (!inHills(p.x) || e.beach || e.lake) return baseCivPt(e);
    // seguir por la misma banqueta
    const onX = Math.abs(gapZ(p.z) - (ROAD + 1.2)) < Math.abs(gapX(p.x) - (ROAD + 1.2)),
      step = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 18);
    const tx = onX ? Math.max(X0 - 8, Math.min(X1 + 8, p.x + step)) : p.x,
      tz = onX ? p.z : Math.max(Z0 - 8, Math.min(Z1 + 8, p.z + step));
    if (!blocked(tx, tz)) ((e.tx = tx), (e.tz = tz));
    else {
      const q = walkSpot(p.x, p.z, 40);
      if (q) ((e.tx = q.x), (e.tz = q.z));
    }
  };

  function recyclePeople(P) {
    const here = inHills(P.x);
    let moved = 0;
    for (const e of enemies) {
      if (moved >= 3) break;
      if (!e.civ || e.beach || e.lake || e.tmp || e.dead || e.hostile) continue;
      const p = e.g.position;
      if (Math.hypot(p.x - P.x, p.z - P.z) < 150) continue;
      if (!here && !inHills(p.x)) continue;
      let q = null;
      for (let t = 0; t < 10 && !q; t++) {
        const s = here ? walkSpot(P.x + (Math.random() - 0.5) * 220, P.z + (Math.random() - 0.5) * 220, 50) : roadPt();
        if (s && (here || s.x > -300) && Math.hypot(s.x - P.x, s.z - P.z) > 45) q = s;
      }
      if (!q) continue;
      if (typeof PEOPLE !== "undefined") PEOPLE.reset(e);
      p.set(q.x, spanAt(q.x, q.z), q.z);
      e.home = { x: q.x, z: q.z };
      e.tx = q.x;
      e.tz = q.z;
      civPt(e);
      moved++;
      info.walkers++;
    }
  }

  /* el núcleo mueve a las personas a ras de calle: en las cuestas se les sube al terreno */
  function ground() {
    for (const e of enemies) {
      const p = e.g.position;
      if (!inHills(p.x) || p.x > 600 || e.fall !== undefined) continue;
      p.y = spanAt(p.x, p.z, p.y + 2);
    }
  }

  let beat = 0;
  const baseUpdate = update;
  update = function (dt) {
    const out = baseUpdate.apply(this, arguments);
    ground();
    beat -= dt;
    if (beat <= 0) {
      beat = 0.7;
      const P = pp();
      if (P.x < 600) {
        recycleCars(P);
        recyclePeople(P);
      }
    }
    return out;
  };

  /* ---------- conducir en las cuestas ---------- */
  const baseDrive = drive;
  drive = function (c) {
    const wasUp = c.up;
    baseDrive.apply(this, arguments);
    const p = c.g.position;
    if (p.x > X1 + FLAT || p.x < LAND.x0) return;
    const dt = arguments[4],
      mine = c === inCar;
    if (!wasUp && c.up) {
      // la cresta solo lanza al vehículo de quien juega y si va rápido
      if (!mine || Math.hypot(c.vx, c.vz) < 15) {
        c.up = false;
        c.vy = 0;
        c.y = p.y = c.gy;
      } else {
        c.stunt = true; // aterriza sin daño, como en las rampas
        c.spin = c.spinV = 0;
        c.spun = false;
        info.launches++;
      }
    }
    if (!mine || carH(c) > 0.2) return;
    // la pendiente empuja cuesta abajo y frena cuesta arriba
    const fx = Math.sin(c.h),
      fz = Math.cos(c.h),
      slope = (H(p.x + fx * 1.5, p.z + fz * 1.5) - H(p.x - fx * 1.5, p.z - fz * 1.5)) / 3;
    if (!slope || (!arguments[1] && Math.hypot(c.vx, c.vz) < 2.5)) return;
    const push = -Math.max(-0.4, Math.min(0.4, slope)) * 11 * dt;
    c.vx += fx * push;
    c.vz += fz * push;
  };

  /* la cámara no se mete bajo la cuesta que queda detrás */
  const baseCam = freeCam;
  freeCam = function (P) {
    baseCam.apply(this, arguments);
    const q = cam.position;
    if (q.x > X1 + FLAT || q.x < X0 - FLAT) return;
    const floor = H(q.x, q.z) + 1.1;
    if (q.y < floor) {
      q.y = floor;
      cam.lookAt(P.x, (P.y || 0) + 1.4, P.z);
    }
  };

  /* ---------- nombres de los lugares ---------- */
  const PLACE = {
    escarlata: "🌉 Puente Escarlata",
    bahia: "🌁 Puente de la Bahía",
    centro: "🏙 Distrito del Puente",
    mirador: "⛰ Cerro del Mirador",
    gemelos: "📡 Los Gemelos",
    serpiente: "🐍 Cuesta Serpiente",
    pintado: "🎨 Barrio Pintado",
    muelle: "🎣 Muelle del Pescador",
    isle: "🪨 El Peñón",
    colinas: "🌁 Las Colinas",
  };
  const baseZone = zoneName;
  zoneName = function (x, z) {
    if (x > -262) return baseZone(x, z);
    const b = bridgeAt(x, z);
    if (b) return PLACE[b.id];
    if (onPier(x, z)) return PLACE.muelle;
    if (onIsle(x, z)) return PLACE.isle;
    if (x > LAND.x1) return x > FAR && !waterWV(x, z) ? baseZone(x, z) : "🌊 La Bahía";
    if (Math.abs(z - SNAKE.z) < 12 && x > SNAKE.x0 - 6 && x < SNAKE.x1 + 6) return PLACE.serpiente;
    for (const p of PEAKS.slice(0, 2)) if (Math.hypot(x - p.x, z - p.z) < 75) return PLACE[p.name];
    const i = Math.floor((X1 - x) / CELL),
      j = Math.floor((z - Z0) / CELL);
    if (downtown(i, j)) return PLACE.centro;
    if (j >= 7 && i <= 4) return PLACE.pintado;
    return PLACE.colinas;
  };
  for (const n of Object.values(PLACE)) if (n !== PLACE.colinas) PLACES.push(n);
  PLACES.push(PLACE.colinas);

  MAPB.x0 = LAND.x0 - 8;

  return {
    info, H, land, water: (x, z) => !land(x, z), deckH, bridgeAt, onPier, onIsle, walkSpot, network, downtown,
    XL, ZL, NH, CELL, FLAT, ROAD, WALK, LAND, ISLE, PIER, PEAKS, BRIDGES, SNAKE, PLACE,
  };
})();
