/* Ciudad Neón · interiores: reglas de cada lugar, zonas de combate, objetos que se usan
   y decoración. Hay dos clases de interior: los locales abiertos (curInt) y las salas
   a las que se entra por una puerta (PS.pk).

   Regla de armas: solo se bloquean donde hay un motivo visible (seguridad del local),
   y siempre se avisa. En todo lo demás el combate funciona igual que en la calle. */
const PLACE = (() => {
  const RULES = {
    "pk:tienda": { safe: true, why: "Arco de seguridad: las armas quedan bloqueadas" },
    "pk:club": { safe: true, why: "Control en la puerta: aquí no entran armas" },
    "pk:depa": { neighbors: true, why: "Vivienda: los vecinos denuncian los disparos" },
    "pk:oficina": { neighbors: true, why: "Oficinas: la alarma denuncia los disparos" },
    tienda: { safe: true, open: true, why: "Cámaras y arco de seguridad" },
    hotel: { safe: true, open: true, why: "Recepción vigilada: zona de descanso" },
    arcade: { why: "Local abierto: cuidado con los testigos" },
    taller: { why: "Taller abierto: combate permitido" },
    almacen: { combat: true, why: "Almacén abandonado: territorio de bandas" },
  };

  function key() {
    if (PS.pk) return "pk:" + DTHEME[PS.pk.D.th];
    return curInt ? curInt.type : null;
  }

  function rule() {
    const k = key();
    if (!k) return null;
    const base = RULES[k];
    if (!base) return null;
    // una banda ocupando el lugar, o una misión dentro, mandan sobre la regla normal
    if (INTERIORS.occupied()) return { combat: true, why: "Intrusos en el lugar: despéjalo o sal" };
    if (curInt && mis && mis.foes && mis.foes.some((t) => !t.dead && inInt(t.g.position.x, t.g.position.z) === curInt))
      return { combat: true, why: "Zona de misión" };
    // un local abierto no puede proteger a alguien a quien busca la policía
    if (base.safe && base.open && stars > 0) return { combat: true, why: "La policía te busca: el local ya no te protege" };
    return base;
  }

  return {
    RULES,
    key,
    rule,
    safe: () => {
      const r = rule();
      return !!(r && r.safe);
    },
    why: () => {
      const r = rule();
      return r ? r.why : "";
    },
    deny() {
      if (tm - (CDW.safe || -9) > 1.6) {
        CDW.safe = tm;
        msg("Zona segura · " + this.why(), 1900);
      }
    },
  };
})();

const INTERIORS = (() => {
  let intruders = null, // { list, idx }
    shots = 0,
    stowed = null,
    sig = "",
    acc = 0,
    clockT = 0,
    dance = 0;
  const guards = new Map(); // almacén -> lista
  const rest = new Map(); // almacén -> momento en que vuelve la banda
  const hash = (n, m) => Math.floor(1e4 * Math.abs(Math.sin(57.3 * n + 11.9))) % m;
  const alive = (list) => list.filter((t) => !t.dead && enemies.includes(t));
  const stale = (list) => list.some((t) => !t.dead && !enemies.includes(t));

  function mkFoe(x, z, spots, turf, look) {
    const t = { g: human(10230709, 1118481), dead: false, t: 0 };
    spawnEnemy(t);
    t.g.position.set(x, 0, z);
    t.home = { x, z };
    t.tx = x;
    t.tz = z;
    t.tmp = true;
    t.spots = spots;
    t.turf = turf;
    FOES.init(t);
    t.role = "guard";
    t.st = "guard";
    t.idle = 4 + 3 * Math.random();
    t.g.rotation.y = Math.atan2(look.x - x, look.z - z) + R() * 0.7;
    enemies.push(t);
    return t;
  }

  function remove(list) {
    for (const t of list) {
      const i = enemies.indexOf(t);
      if (i >= 0) {
        scene.remove(t.g);
        enemies.splice(i, 1);
      }
    }
  }

  /* --- salas con puerta --- */
  function enter(pk) {
    shots = 0;
    const theme = DTHEME[pk.D.th],
      idx = pk.D.B.idx,
      memory = pkSeen[idx] || (pkSeen[idx] = {});
    // algunas oficinas y viviendas están tomadas: siempre las mismas en cada partida
    if ((theme !== "oficina" && theme !== "depa") || hash(idx, 10) >= 3 || memory.clear || mis || TUT.on) return;
    const room = pk.R,
      door = { x: room.x, z: room.z - 4.8 },
      spots = room.spots.map((s) => ({ x: room.x + s[0], z: room.z + s[1] })),
      far = spots.filter((s) => Math.hypot(s.x - door.x, s.z - door.z) > 6),
      count = 2 + (hash(idx + 7, 10) < 3 ? 1 : 0),
      turf = { x: room.x, z: room.z, r: 11 };
    const list = [];
    for (let i = 0; i < Math.min(count, far.length); i++) list.push(mkFoe(far[i].x, far[i].z, spots, turf, door));
    intruders = { list, idx };
  }

  function leave(pk) {
    const had = !!intruders;
    if (intruders) remove(intruders.list);
    intruders = null;
    for (const p of pk.R.people) p.h.scale.setScalar(HS);
    const rule = PLACE.RULES["pk:" + DTHEME[pk.D.th]];
    if (shots && !had && rule && rule.neighbors && hp > 0 && !DEATH.on && APP.session) {
      heat = Math.max(heat, 40);
      WANT.x = pk.D.x;
      WANT.z = pk.D.z;
      WANT.grace = 4;
      WANT.seenT = 0;
      banner("Un vecino llamó a la policía", "Oyó los disparos", "#ff7d8f");
    }
    shots = 0;
  }

  /* --- almacenes tomados --- */
  function warehouses(p) {
    for (const w of WH) {
      if (w.type !== "almacen") continue;
      const d = Math.hypot(w.x - p.x, w.z - p.z);
      let list = guards.get(w);
      if (list && stale(list)) {
        guards.delete(w);
        list = null;
      }
      if (!list) {
        if (d < 60 && d > 16 && !mis && !TUT.on && tm >= (rest.get(w) || 0) && !PS.pk) {
          const spots = [
            { x: w.x - 3, z: w.z + 2 },
            { x: w.x + 2, z: w.z - 2 },
            { x: w.x + 3, z: w.z + 3 },
          ];
          const turf = { x: w.x, z: w.z, r: 9 };
          guards.set(
            w,
            spots.map((s) => mkFoe(s.x, s.z, spots, turf, { x: w.x + R() * 18, z: w.z + R() * 18 })),
          );
        }
        continue;
      }
      if (list.every((t) => t.dead)) {
        guards.delete(w);
        rest.set(w, tm + 600);
        money += 400;
        addAmmo(0.4);
        banner("Almacén recuperado", "+$400 y munición", "#7dff8a");
        sfx([600, 800, 1000, 1300]);
        autoSoon();
      } else if (d > 120) {
        remove(list);
        guards.delete(w);
      }
    }
  }

  /* --- aviso permanente de la regla del lugar --- */
  function apply() {
    const key = PLACE.key(),
      r = PLACE.rule(),
      next = key + "|" + (r ? (r.safe ? "s" : r.combat ? "c" : "n") : "");
    if (next === sig) return;
    const sameSpot = sig.split("|")[0] === String(key);
    sig = next;
    const badge = $("place");
    badge.hidden = !(r && (r.safe || r.combat));
    if (r && (r.safe || r.combat)) {
      badge.className = r.safe ? "safe" : "combat";
      ICON.set(badge.firstElementChild, r.safe ? "lock" : "warn");
      badge.lastElementChild.textContent = r.safe ? "Zona segura" : "Zona de combate";
    }
    if (r && r.safe) {
      if (cur !== HANDS) {
        stowed = cur;
        aimClear();
        setWeapon(HANDS);
      }
    } else if (stowed !== null) {
      // al salir se recupera el arma que llevabas
      if (cur === HANDS && OWN[stowed] && hp > 0) setWeapon(stowed);
      stowed = null;
    }
    if (r && (!sameSpot || r.safe || r.combat))
      msg((r.safe ? "Zona segura · " : r.combat ? "Zona de combate · " : "") + r.why, 2600);
  }

  function tick(dt) {
    clockT += dt;
    if (dance > 0) dance -= dt;
    if ((acc += dt) < 0.15) return;
    acc = 0;
    if (!APP.session || hp <= 0) return;
    if (intruders) {
      if (stale(intruders.list)) intruders = null;
      else if (intruders.list.every((t) => t.dead)) {
        (pkSeen[intruders.idx] || (pkSeen[intruders.idx] = {})).clear = true;
        intruders = null;
        money += 260;
        banner("Lugar despejado", "+$260", "#7dff8a");
        sfx([600, 900, 1200]);
      }
    }
    warehouses(pp());
    apply();
  }

  /* poses que el núcleo no conoce; se aplican justo antes de dibujar */
  function pose() {
    if (dance > 0 && !inCar && !PS.swim) {
      const u = player.userData,
        k = Math.sin(9 * clockT);
      u.aL.rotation.x = -2.4 + 0.6 * k;
      u.aR.rotation.x = -2.4 - 0.6 * k;
      player.rotation.y += 0.06;
    }
    // la gente de la sala se agacha cuando hay tiros
    if (PS.pk && (shots || intruders)) for (const p of PS.pk.R.people) p.h.scale.y = HS * 0.6;
  }

  /* ---------- objetos interactivos ---------- */
  const buildingMemory = () => {
    const i = PS.pk.D.B.idx;
    return pkSeen[i] || (pkSeen[i] = {});
  };
  const good = (text) => {
    const p = pp();
    flt(text, p.x, (p.y || 0) + 3.6, p.z, "#7dff8a");
    sfxPickup("med");
  };
  const NEWS = [
    () => "Noticias: hay " + ORBS.filter((o) => !o.got).length + " orbes brillando por la ciudad",
    () => "Noticias: las bandas siguen en los almacenes abandonados",
    () => "Noticias: el taller pinta coches y despista a la policía",
    () => "Noticias: en las azoteas aparecen cofres",
  ];
  let news = 0;

  const USE = {
    nevera() {
      const m = buildingMemory();
      if (m.food) return msg("La nevera está vacía", 1500);
      m.food = true;
      hp = Math.min(100, hp + 30);
      stamina = 100;
      tired = false;
      good("Sobras de pizza +30 HP");
    },
    armario: () => openWard(),
    tele() {
      msg(NEWS[news++ % NEWS.length](), 3200);
      sfx([500, 700]);
    },
    cafe() {
      if (!ready("cafe" + PS.pk.D.B.idx, 60)) return;
      stamina = 100;
      tired = false;
      boost = Math.max(boost, 6);
      good("Café: energía 6 s");
    },
    terminal() {
      const from = PS.pk.D;
      let best = null,
        d = 1e9;
      for (const o of ORBS) {
        const n = Math.hypot(o.x - from.x, o.z - from.z);
        if (!o.got && n < d) {
          d = n;
          best = o;
        }
      }
      if (!best) return msg("Sin señales: ya tienes todos los orbes", 2000);
      setDest(best.x, best.z, "Orbe detectado");
      msg("Mapa actualizado: orbe marcado a " + Math.round(d) + " m", 2400);
      sfx([700, 900, 1100]);
    },
    dj() {
      msg("El DJ pone: " + MUSIC.dj(), 2200);
    },
    pista() {
      dance = 4;
      sfx([440, 550, 660, 880]);
      const m = buildingMemory();
      if (m.dance) return msg("¡A bailar!", 1500);
      m.dance = true;
      money += 40;
      stamina = 100;
      good("El público te aplaude +$40");
    },
    estante() {
      const m = buildingMemory();
      if (m.shelf) return msg("Nada más de interés", 1500);
      m.shelf = true;
      if (ammoOwned().length && hash(PS.pk.D.B.idx, 2)) {
        addAmmo(0.2);
        good("Munición olvidada");
      } else {
        money += 50;
        good("Billete entre las cajas +$50");
      }
    },
  };

  const LABELS = {
    nevera: "abrir la nevera",
    armario: "abrir el armario (ropa)",
    tele: "ver las noticias",
    cafe: "tomar un café",
    terminal: "rastrear señales en la terminal",
    pista: "bailar en la pista",
    dj: "pedirle otra canción al DJ",
    estante: "revisar el estante",
  };

  /* taller: repara lo dañado; si no hay nada que reparar, pinta y despista */
  function workshop() {
    const car = inCar;
    if (!car) return false;
    const max = car.maxHp || (car.ty === "van" ? 140 : car.ty === "sport" ? 80 : 100);
    if (car.hp < max || nitro < 100) return false;
    if (!pay(80)) return true;
    let color;
    do color = carCols[rnd(0, carCols.length)];
    while (carCols.length > 1 && color === car.col0);
    car.col0 = color;
    car.bm.color.set(color);
    if (stars > 0) {
      heat = stars <= 2 ? 0 : Math.max(0, heat - 60);
      good(stars <= 2 ? "Pintura nueva: la policía te perdió" : "Pintura nueva: menos búsqueda");
    } else good("Pintura nueva · −$80");
    return true;
  }

  /* ---------- decoración ---------- */
  function glowTexture(color) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"),
      g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  const lightMaterial = (color, opacity) =>
    new THREE.MeshBasicMaterial({
      map: glowTexture(color),
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
  const flat = (color) => new THREE.MeshBasicMaterial({ color });
  const lamb = (color, glow) =>
    new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(glow || 0.42) });

  function decorate() {
    const LIGHT = { oficina: "#9fd8ff", tienda: "#e8fff0", club: "#ff6ad5", depa: "#ffd9a0" };
    for (const theme in ROOMS) {
      const room = ROOMS[theme],
        group = room.G;
      const add = (geo, mat, x, y, z, ry) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(room.x + x, y, room.z + z);
        if (ry) m.rotation.y = ry;
        group.add(m);
        return m;
      };
      const box3 = (w, h, d, mat, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
      const solid = (w, h, d, color, x, z) => {
        box3(w, h, d, lamb(color), x, h / 2, z);
        addBox(room.x + x - w / 2, room.x + x + w / 2, room.z + z - d / 2, room.z + z + d / 2, h).nograb = true;
      };
      // charcos de luz y plafones propios de cada sala
      const pool = lightMaterial(LIGHT[theme], theme === "club" ? 0.2 : 0.26),
        panel = flat(new THREE.Color(LIGHT[theme]));
      const disc = new THREE.PlaneGeometry(7, 7).rotateX(-Math.PI / 2);
      for (const [x, z] of [
        [-5, -3],
        [5, -3],
        [-5, 4],
        [5, 4],
      ]) {
        add(disc, pool, x, 0.09, z);
        box3(2.2, 0.08, 0.5, panel, x, 5.75, z);
      }
      // cuadros en las paredes laterales
      const art = [0x45fff0, 0xff4fd8, 0xffd33d, 0x7dff8a];
      [-5.5, -2.6, 5.4].forEach((z, i) => {
        for (const side of [-1, 1]) {
          box3(0.08, 1.2, 1.6, flat(0x14122a), side * 9.93, 3.1, z);
          box3(0.09, 0.9, 1.3, flat(art[(i + (side > 0 ? 2 : 0)) % 4]), side * 9.9, 3.1, z);
          box3(0.1, 0.35, 0.6, flat(0x14122a), side * 9.87, 3.0, z + (i - 1) * 0.2);
        }
      });
      if (theme === "depa") {
        solid(2.2, 3, 0.8, 7031339, 4.6, 7.4);
        box3(0.06, 2.7, 0.05, flat(0x2a1d12), 4.6, 1.5, 6.99);
      }
      if (theme === "oficina") {
        solid(1, 1.5, 0.8, 2830658, -9.3, -3);
        box3(0.1, 0.35, 0.5, flat(0xff8a3d), -8.78, 1.25, -3);
        solid(1.8, 1.4, 0.6, 3622735, 2.5, -7.4);
        box3(1.4, 0.8, 0.06, flat(0x45fff0), 2.5, 1.95, -7.2);
      }
    }
    // luz cálida sobre el suelo de los locales abiertos: una sola malla para todos
    const open = WH,
      disc = new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2),
      pools = new THREE.InstancedMesh(disc, lightMaterial("#ffe6c0", 0.17), open.length * 2),
      m = new THREE.Matrix4();
    let i = 0;
    for (const w of open)
      for (const [dx, dz] of [
        [-3.5, -3.5],
        [3.5, 3.5],
      ])
        pools.setMatrixAt(i++, m.makeTranslation(w.x + dx, 0.12, w.z + dz));
    pools.frustumCulled = false;
    scene.add(pools);
  }

  /* --- puntos de interacción nuevos --- */
  function addSpots() {
    const ROOM_SPOTS = {
      depa: [
        ["nevera", -8, -2.6],
        ["armario", 4.6, 5.8],
        ["tele", -6.4, 6],
      ],
      oficina: [
        ["cafe", -7.8, -3],
        ["terminal", 2.5, -6],
      ],
      club: [
        ["pista", 0, -0.3],
        ["dj", 3.7, 5.3],
      ],
      tienda: [["estante", -5, 1.9]],
    };
    for (const theme in ROOM_SPOTS) {
      const room = ROOMS[theme];
      for (const [type, x, z] of ROOM_SPOTS[theme]) {
        const mesh = spotMesh(room.G, room.x + x, 0, room.z + z);
        SPOTS.push({ x: room.x + x, z: room.z + z, t: type, room, id: theme + type, m: mesh });
      }
    }
    Object.assign(SPOTN, LABELS);
  }

  function init() {
    decorate();
    addSpots();

    const baseEnter = enterPocket;
    enterPocket = function (door) {
      const was = PS.pk;
      baseEnter(door);
      if (!was && PS.pk) {
        enter(PS.pk);
        apply();
      }
    };
    const baseLeave = leaveRoom;
    leaveRoom = function () {
      const pk = PS.pk;
      baseLeave();
      if (pk) leave(pk);
    };
    const baseUse = useSpot;
    useSpot = function () {
      if (arc) return baseUse();
      const spot = nearSpot();
      if (!spot) return false;
      if (USE[spot.t]) {
        USE[spot.t](spot);
        return true;
      }
      if (spot.t === "taller" && workshop()) return true;
      return baseUse();
    };
    const baseReset = hardReset;
    hardReset = function () {
      guards.clear();
      rest.clear();
      intruders = null;
      stowed = null;
      sig = "";
      shots = dance = 0;
      $("place").hidden = true;
      AMMO.reset();
      return baseReset.apply(this, arguments);
    };
    const baseRender = renderFrame;
    renderFrame = function () {
      AMMO.unpose();
      AMMO.pose();
      pose();
      return baseRender.apply(this, arguments);
    };
  }

  return {
    init,
    tick,
    occupied: () => !!intruders && !!PS.pk,
    shot() {
      if (PS.pk) shots++;
    },
    get intruders() {
      return intruders ? alive(intruders.list) : [];
    },
    guards,
  };
})();
INTERIORS.init();
