/* Ciudad Neón · puentes elevados.
   El tablero sube de 0 a 2,4 m con rampas suaves; por debajo pasan lanchas y nadadores.
   La altura transitable la da SPANS/spanAt (core.js), así que sirve igual a personaje,
   coches y helicóptero. Los colisionadores siguen la misma curva que la geometría visible. */
const RELIEF = (() => {
  const H = 2.4, // altura del tablero sobre la calle
    FLAT = 10, // medio tramo horizontal sobre el canal
    RAMP = 22, // largo de cada rampa
    HW = 7.4, // medio ancho
    THICK = 0.4,
    CLEAR = 2.25, // desde esta altura cabe una lancha debajo
    STEPZ = 2;
  const info = { bridges: [], walls: 0, fills: 0, piers: 0, lifted: 0, moved: 0, cleared: 0 };

  /* rampa recta (~12 %) con pie y cresta cortos: a fondo, la cresta lanza el coche */
  const ROUND = 0.1,
    GRADE = 1 / (1 - ROUND);
  const profile = (zc) => (z) => {
    const u = clamp((FLAT + RAMP - Math.abs(z - zc)) / RAMP, 0, 1);
    if (u < ROUND) return (H * GRADE * u * u) / (2 * ROUND);
    if (u > 1 - ROUND) return H * (1 - (GRADE * (1 - u) * (1 - u)) / (2 * ROUND));
    return H * GRADE * (u - ROUND / 2);
  };

  /* ---------- geometría: una malla por material (también la usa world/lagoon.js) ---------- */
  function maker() {
    const bags = {};
    const bag = (k) => bags[k] || (bags[k] = { p: [], uv: [] });
    function quad(k, a, b, c, d, uv) {
      const t = bag(k),
        v = [a, b, c, a, c, d],
        u = uv ? [uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]] : null;
      v.forEach((q, i) => {
        t.p.push(q[0], q[1], q[2]);
        t.uv.push(u ? u[i][0] : 0, u ? u[i][1] : 0);
      });
    }
    function block(k, w, h, d, x, y, z, turn) {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(),
        t = bag(k);
      if (turn) g.rotateY(turn);
      g.translate(x, y, z);
      t.p.push(...g.attributes.position.array);
      t.uv.push(...g.attributes.uv.array);
      g.dispose();
    }
    function flush(mats, name) {
      for (const [k, t] of Object.entries(bags)) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(t.p, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(t.uv, 2));
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, mats[k]);
        m.matrixAutoUpdate = false;
        m.name = name + "-" + k;
        scene.add(m);
      }
    }
    return { quad, block, flush };
  }
  const { quad, block, flush } = maker();
  /* franja que sigue la curva del tablero: sección rectangular entre x0..x1 y h+lo..h+hi */
  function ribbon(k, x0, x1, lo, hi, h, za, zb) {
    const a = h(za),
      b = h(zb);
    quad(k, [x0, a + hi, za], [x1, a + hi, za], [x1, b + hi, zb], [x0, b + hi, zb]);
    quad(k, [x0, a + lo, za], [x0, a + hi, za], [x0, b + hi, zb], [x0, b + lo, zb]);
    quad(k, [x1, a + lo, za], [x1, b + lo, zb], [x1, b + hi, zb], [x1, a + hi, za]);
    quad(k, [x0, a + lo, za], [x0, b + lo, zb], [x1, b + lo, zb], [x1, a + lo, za]);
  }

  function solid(x0, x1, z0, z1, top, extra) {
    const b = addBox(x0, x1, z0, z1, top);
    b.nograb = true;
    b.thin = true; // detiene cuerpos sin alterar las rutas de los peatones de la acera
    return Object.assign(b, extra);
  }

  function bridgeAt(x, neon) {
    const zc = riverZ(x),
      h = profile(zc),
      z0 = zc - FLAT - RAMP,
      z1 = zc + FLAT + RAMP;
    SPANS.push({ x0: x - HW, x1: x + HW, z0, z1, h });
    info.bridges.push({ x, zc, z0, z1 });
    const n = Math.round((z1 - z0) / STEPZ),
      pink = neon ? "pink" : "cyan",
      cyan = neon ? "cyan" : "pink";

    for (let i = 0; i < n; i++) {
      const za = z0 + ((z1 - z0) * i) / n,
        zb = z0 + ((z1 - z0) * (i + 1)) / n,
        a = h(za),
        b = h(zb),
        lo = Math.min(a, b),
        hi = Math.max(a, b),
        zm = (za + zb) / 2,
        wet = waterWV(x, zm) || waterWV(x - 6, zm) || waterWV(x + 6, zm);

      // calzada y canto del tablero
      quad("road", [x - HW, a + 0.03, za], [x + HW, a + 0.03, za], [x + HW, b + 0.03, zb], [x - HW, b + 0.03, zb], [
        [0, za / 10], [1, za / 10], [1, zb / 10], [0, zb / 10],
      ]);
      quad("stone", [x - HW, a - THICK, za], [x + HW, a - THICK, za], [x + HW, b - THICK, zb], [x - HW, b - THICK, zb]);
      for (const s of [-1, 1]) {
        const e = x + s * HW;
        quad("stone", [e, a - THICK, za], [e, a + 0.03, za], [e, b + 0.03, zb], [e, b - THICK, zb]);
        // franja de neón en el canto, visible desde el agua
        ribbon(cyan, e - 0.03 + s * 0.05, e + 0.03 + s * 0.05, -0.24, -0.16, h, za, zb);
        // estribo macizo bajo las rampas
        if (lo < CLEAR && hi > THICK + 0.05) {
          const base = wet ? -2.6 : -0.05;
          quad("stone", [e, base, za], [e, Math.max(base, a - THICK), za], [e, Math.max(base, b - THICK), zb], [e, base, zb]);
        }
        // pretil y pasamanos
        if (hi >= 0.45) {
          const r = x + s * (HW - 0.2);
          ribbon("stone", r - 0.15, r + 0.15, 0, 0.42, h, za, zb);
          ribbon(pink, r - 0.07, r + 0.07, 0.92, 1.04, h, za, zb);
          block("stone", 0.14, 0.55, 0.14, r, a + 0.67, za);
        }
      }
      // colisión del barandal: bajo el canal queda abierto por debajo
      if (hi >= 0.45)
        for (const s of [-1, 1]) {
          const r = x + s * (HW - 0.1);
          const wall = solid(r - 0.2, r + 0.2, za, zb, hi + 1.05);
          if (lo >= CLEAR) wall.y0 = lo - THICK - 0.05;
          info.walls++;
        }
      // donde no hay altura suficiente, el estribo cierra el paso a lanchas y nadadores
      if (lo < CLEAR && wet && lo > 0.4) {
        solid(x - HW + 0.3, x + HW - 0.3, za, zb, lo - 0.6, { wet: true });
        info.fills++;
      }
    }

    // frentes de los estribos hacia el canal
    for (const s of [-1, 1]) {
      const z = zc + s * (FLAT + RAMP * 0.14),
        top = h(z) - THICK;
      quad("stone", [x - HW, -2.6, z], [x - HW, top, z], [x + HW, top, z], [x + HW, -2.6, z]);
    }
    // pilas y vigas, a los lados del canal
    for (const s of [-1, 1]) {
      const z = zc + s * 11;
      block("stone", HW * 2 - 1, 0.35, 0.9, x, H - THICK - 0.17, z);
      for (const dx of [-5, 5]) {
        block("pier", 1.1, H - THICK + 3, 1.1, x + dx, (H - THICK - 3) / 2, z);
        block(cyan, 1.16, 0.1, 1.16, x + dx, WY + 0.55, z);
        solid(x + dx - 0.6, x + dx + 0.6, z - 0.6, z + 0.6, H - 0.6, { wet: true });
        info.piers++;
      }
    }
    // faroles de neón en los extremos del tramo horizontal, por fuera del barandal
    for (const s of [-1, 1])
      for (const dz of [-FLAT, FLAT]) {
        const px = x + s * (HW + 0.2),
          z = zc + dz;
        block("pier", 0.34, 4.6, 0.34, px, H + 1.9, z);
        block(cyan, 0.14, 4.4, 0.14, px + s * 0.2, H + 1.9, z);
        block(pink, 0.46, 0.34, 0.46, px, H + 4.35, z);
      }
  }

  function meshes() {
    const road = TXS.deck.clone();
    road.needsUpdate = true;
    road.wrapS = road.wrapT = THREE.RepeatWrapping;
    road.repeat.set(1, 1);
    const side = THREE.DoubleSide;
    const mats = {
      road: new THREE.MeshLambertMaterial({ map: road, side }),
      stone: new THREE.MeshLambertMaterial({ color: 0x7d808c, side }),
      pier: new THREE.MeshLambertMaterial({ color: 0x4a4d58, side }),
      pink: new THREE.MeshBasicMaterial({ color: 0xc4357f, side }),
      cyan: new THREE.MeshBasicMaterial({ color: 0x2aa9b8, side }),
    };
    flush(mats, "puente");
  }

  /* lo que quedaba a ras de calle donde ahora sube el puente */
  function raiseItems() {
    for (const list of [PK, ORBS, VINYLS.items, LOOT])
      for (const o of list) {
        const s = spanAt(o.x, o.z),
          y = o.y || 0;
        if (s < 0.05 || y >= s - 0.1 || y < -0.5) continue;
        o.y = s + y;
        const g = o.g || o.it;
        if (g) g.position.y += s;
        info.lifted++;
      }
  }
  /* las rampas de calle que caían sobre una subida se pasan a la manzana siguiente */
  function moveRamps() {
    for (const r of RP) {
      const near = info.bridges.find((b) => Math.abs(r.x - b.x) < 9 && r.z > b.z0 - 9 && r.z < b.z1 + 9);
      if (!near || r.fix) continue;
      const z = r.z < near.zc ? -120 : 60;
      if (!isRoad(r.x, z) || RP.some((q) => q !== r && Math.hypot(q.x - r.x, q.z - z) < 20)) continue;
      r.z = z;
      r.m.position.z = z;
      r.axX = isRoad(r.x + 11, z) && isRoad(r.x - 11, z);
      r.axZ = isRoad(r.x, z + 11) && isRoad(r.x, z - 11);
      info.moved++;
    }
  }

  /* estructuras derribables que quedaban metidas en una rampa: se retiran del mapa */
  function clearProps() {
    for (const d of DS)
      if (onRamp(d.x, d.z)) {
        d.x = d.z = 5000;
        d.m.position.set(5000, -60, 5000);
        d.m.visible = false;
        info.cleared++;
      }
  }

  function build() {
    for (const m of OLDSPAN) scene.remove(m);
    for (const b of boxes)
      if (b.oldSpan) {
        b.h = -99;
        b.wet = false;
        b.thin = true;
      }
    for (const x of BR) bridgeAt(x, Math.abs(Math.round(x / 60)) % 2);
    meshes();
    raiseItems();
    moveRamps();
    clearProps();
  }

  /* quien camina sobre el puente sin física propia de altura (enemigos, partidas guardadas) */
  function carry() {
    for (const e of enemies) {
      const p = e.g.position,
        s = e.dead ? 0 : spanAt(p.x, p.z, p.y);
      if (s > 0 && (e.onSpan || (p.y < s && p.y > -0.5))) {
        p.y = s;
        e.onSpan = true;
      } else if (e.onSpan && !e.dead) {
        p.y = 0;
        e.onSpan = false;
      }
    }
    if (!inCar && !inBoat && !PS.heli && !PS.swim && hp > 0) {
      const p = player.position,
        s = spanAt(p.x, p.z, p.y);
      if (s > 0 && p.y < s - 0.36 && p.y > -0.4) p.y = s;
    }
  }

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    build();
  };
  const baseUpdate = update;
  update = function () {
    baseUpdate.apply(this, arguments);
    if (SPANS.length) carry();
  };
  const baseReset = hardReset;
  hardReset = function () {
    baseReset.apply(this, arguments);
    if (SPANS.length) raiseItems();
  };

  return { info, H, HW, maker, solid, raise: raiseItems };
})();
