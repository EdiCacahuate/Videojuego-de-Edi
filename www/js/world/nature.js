/* Ciudad Neón · vegetación y semáforos.
   Sustituye los árboles de una sola esfera y los cubos de semáforo del núcleo por modelos
   propios dibujados por instancias. Las reglas (lightOf) y las colisiones no cambian,
   salvo los troncos de los árboles de acera, que son nuevos. */
const NATURE = (() => {
  // antes de boot.js: no alterar la semilla del mundo
  const seeded = Math.random;
  Math.random = RAND0;

  let seed = 20261;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const info = { park: 0, street: 0, bushes: 0, flowers: 0, signals: 0 };

  /* ---------- geometría fusionada con color por vértice ---------- */
  const tint = new THREE.Color(),
    dummy = new THREE.Object3D();
  function merge(parts) {
    const p = [],
      n = [],
      c = [];
    for (const [geo, hex, at, size, rot] of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      dummy.position.set(...at);
      dummy.scale.set(...(size || [1, 1, 1]));
      dummy.rotation.set(...(rot || [0, 0, 0]));
      dummy.updateMatrix();
      g.applyMatrix4(dummy.matrix);
      g.computeVertexNormals(); // caras planas: estilo de la ciudad
      tint.setHex(hex);
      p.push(...g.attributes.position.array);
      n.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) c.push(tint.r, tint.g, tint.b);
      g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    out.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    return out;
  }
  const leaf = new THREE.IcosahedronGeometry(1, 0),
    cube = new THREE.BoxGeometry(1, 1, 1),
    trunk = new THREE.CylinderGeometry(0.17, 0.3, 1, 6),
    twig = new THREE.CylinderGeometry(0.07, 0.12, 1, 5),
    cone = new THREE.ConeGeometry(1, 1, 7);
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });

  const WOOD = 0x5a3a2a;
  const crown = (colors, blobs) => blobs.map(([x, y, z, r], i) => [leaf, colors[i % colors.length], [x, y, z], [r, r * 0.82, r], [i, i * 2.3, i * 0.7]]);
  const branches = [
    [trunk, WOOD, [0, 1.3, 0], [1, 2.6, 1]],
    [twig, WOOD, [0.38, 2.5, 0], [1, 1.3, 1], [0, 0, -0.7]],
    [twig, WOOD, [-0.34, 2.65, 0.1], [1, 1.2, 1], [0, 0, 0.75]],
    [twig, WOOD, [0, 2.7, -0.35], [1, 1.1, 1], [-0.7, 0, 0]],
  ];
  const SPECIES = {
    fresno: merge([
      ...branches,
      ...crown([0x2f9a52, 0x3cb862, 0x23804a], [[0, 3.9, 0, 1.45], [1.05, 3.25, 0.15, 0.95], [-0.95, 3.4, 0.3, 1.0], [0.1, 3.35, -1.0, 0.9], [-0.15, 4.65, 0.2, 0.85], [0.2, 3.2, 0.95, 0.8]]),
    ]),
    jacaranda: merge([
      ...branches,
      ...crown([0x9b6bd8, 0xb78af0, 0x7a4fb8], [[0, 3.75, 0, 1.3], [1.2, 3.45, 0, 0.95], [-1.15, 3.6, 0.2, 0.95], [0, 3.55, -1.05, 0.85], [0.35, 4.45, 0.35, 0.8], [-0.1, 3.4, 1.1, 0.75]]),
    ]),
    cipres: merge([
      [trunk, WOOD, [0, 0.6, 0], [0.8, 1.2, 0.8]],
      [cone, 0x1f6e4a, [0, 2.2, 0], [1.05, 2.4, 1.05]],
      [cone, 0x27835a, [0, 3.3, 0], [0.85, 2.1, 0.85], [0, 0.5, 0]],
      [cone, 0x2f966a, [0, 4.3, 0], [0.62, 1.8, 0.62], [0, 1, 0]],
    ]),
  };
  const BUSH = merge(crown([0x2b8f55, 0x35a864, 0x1f7448], [[0, 0.34, 0, 0.55], [0.48, 0.24, 0.12, 0.38], [-0.42, 0.26, -0.1, 0.42], [0.05, 0.22, 0.42, 0.32]]));
  const FLOWERS = (() => {
    const parts = [];
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = 0.12 + (i % 4) * 0.14,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        h = 0.2 + (i % 3) * 0.08;
      parts.push([cube, 0x2f8f5a, [x, h / 2, z], [0.03, h, 0.03]]);
      parts.push([cube, [0xff3fae, 0xffc23d, 0xf4f2ff, 0xff7a4d][i % 4], [x, h + 0.04, z], [0.11, 0.08, 0.11], [0, a, 0]]);
    }
    for (let i = 0; i < 7; i++)
      parts.push([cone, 0x3aa862, [Math.cos(i * 1.7) * 0.5, 0.11, Math.sin(i * 1.7) * 0.5], [0.07, 0.22, 0.07]]);
    return merge(parts);
  })();

  /* instancias agrupadas por zonas para que las zonas fuera de cámara no se dibujen */
  function plant(geometry, list, look) {
    const groups = new Map();
    for (const it of list) {
      const key = Math.floor((it.x + 360) / 180) + "," + Math.floor((it.z + 360) / 180);
      (groups.get(key) || groups.set(key, []).get(key)).push(it);
    }
    const made = [];
    for (const [key, items] of groups) {
      const [i, k] = key.split(",").map(Number),
        g = geometry.clone();
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(180 * i - 270, 5, 180 * k - 270), 135);
      const mesh = new THREE.InstancedMesh(g, look || material, items.length);
      items.forEach((it, n) => {
        dummy.position.set(it.x, 0, it.z);
        dummy.rotation.set(0, it.turn, 0);
        dummy.scale.setScalar(it.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(n, dummy.matrix);
      });
      scene.add(mesh);
      made.push(mesh);
    }
    return made;
  }
  const at = (x, z, s) => ({ x, z, s: s || 0.85 + rand() * 0.35, turn: rand() * 6.28 });

  /* árboles por especie, recordados para poder cambiarlos por un modelo de Blender
     (ranuras arbol_fresno, arbol_jacaranda, arbol_cipres) */
  const trees = { fresno: [], jacaranda: [], cipres: [] };
  function planted(name, list) {
    trees[name].push({ list, meshes: plant(SPECIES[name], list) });
  }
  function useModels() {
    for (const [name, groups] of Object.entries(trees)) {
      const slot = "arbol_" + name;
      if (!ASSETS.has(slot)) continue;
      for (const group of groups) {
        for (const mesh of group.meshes) scene.remove(mesh);
        group.meshes = ASSETS.parts(slot).flatMap((part) => plant(part.geometry, group.list, part.material));
      }
    }
  }

  const small = []; // matas y flores: se apagan en el perfil económico

  /* ---------- árboles de los parques ---------- */
  const parkTrees = [];
  {
    const old = scene.children.filter((o) => o.isMesh && o.geometry === SG && o.material === TM);
    for (const ball of old) {
      const { x, z } = ball.position;
      parkTrees.push([x, z]);
      scene.remove(ball);
      const stem = scene.children.find(
        (o) => o.isMesh && o.position.y === 1.25 && o.position.x === x && o.position.z === z,
      );
      if (stem) scene.remove(stem);
    }
    // más árboles en la orilla de cada parque, lejos de los retos
    for (const [px, pz] of PARKS) {
      for (let i = 0, made = 0; i < 90 && made < 9; i++) {
        const x = px + (rand() - 0.5) * 40,
          z = pz + (rand() - 0.5) * 40;
        if (Math.max(Math.abs(x - px), Math.abs(z - pz)) < 15) continue;
        if (water(x, z) || beachZone(x, z) || [[0, 0], [2, 2], [-2, 2], [2, -2], [-2, -2]].some(([a, b]) => isRoad(x + a, z + b))) continue;
        if (boxes.some((b) => x + 2 > b.x0 && x - 2 < b.x1 && z + 2 > b.z0 && z - 2 < b.z1)) continue;
        if (parkTrees.some(([a, b]) => Math.hypot(a - x, b - z) < 6)) continue;
        if (typeof ACTS !== "undefined" && ACTS.LIST.some((a) => Math.hypot(a.at[0] - x, a.at[1] - z) < 9)) continue;
        parkTrees.push([x, z]);
        made++;
      }
    }
    const sorted = { fresno: [], jacaranda: [], cipres: [] };
    for (const [x, z] of parkTrees) {
      const r = rand();
      sorted[r < 0.55 ? "fresno" : r < 0.8 ? "jacaranda" : "cipres"].push(at(x, z));
    }
    for (const name of Object.keys(sorted)) planted(name, sorted[name]);
    info.park = parkTrees.length;
    info.parkList = parkTrees;
  }

  /* ---------- arbustos y flores en los parques (sin colisión: se atraviesan) ---------- */
  {
    const bushes = [],
      flowers = [];
    const free = (x, z, pad) =>
      !water(x, z) &&
      !isRoad(x, z) &&
      !beachZone(x, z) &&
      ![[pad, pad], [-pad, pad], [pad, -pad], [-pad, -pad]].some(([a, b]) => isRoad(x + a, z + b)) &&
      !boxes.some((b) => x + pad > b.x0 && x - pad < b.x1 && z + pad > b.z0 && z - pad < b.z1);
    for (const [px, pz] of PARKS) {
      for (let i = 0; i < 70; i++) {
        const x = px + (rand() - 0.5) * 42,
          z = pz + (rand() - 0.5) * 42;
        if (!free(x, z, 1)) continue;
        // los arbustos van pegados a la orilla del parque; las flores, por dentro
        const edge = Math.max(Math.abs(x - px), Math.abs(z - pz)) > 16;
        (edge ? bushes : flowers).push(at(x, z, 0.8 + rand() * 0.5));
      }
      for (const [x, z] of parkTrees)
        if (Math.abs(x - px) < 22 && Math.abs(z - pz) < 22 && rand() < 0.6) flowers.push(at(x + (rand() - 0.5) * 2, z + (rand() - 0.5) * 2, 0.9));
    }
    small.push(...plant(BUSH, bushes), ...plant(FLOWERS, flowers));
    info.bushes = bushes.length;
    info.flowers = flowers.length;
  }

  /* ---------- árboles de acera (después del mobiliario, para no encimarse) ---------- */
  function street() {
    const row = [],
      pits = [];
    const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const near = (list, x, z, d, gx, gz) => list.some((o) => Math.hypot((gx ? gx(o) : o.x) - x, (gz ? gz(o) : o.z) - z) < d);
    for (let i = -4; i <= 4; i++)
      for (let k = -4; k <= 4; k++) {
        const zone = zoneOf(i, k);
        if (zone === "ind") continue;
        for (const [nx, nz] of SIDES)
          for (const t of [-13, 0, 13]) {
            if (rand() > (zone === "sub" ? 0.75 : 0.4)) continue;
            const along = t + (rand() - 0.5) * 4,
              x = 60 * i + nx * 20.4 + (nz ? along : 0), // la ruta peatonal va a 21.7: hay que dejarla libre
              z = 60 * k + nz * 20.4 + (nx ? along : 0);
            if (Math.abs(x) > 262 || Math.abs(z) > 262 || water(x, z) || isRoad(x, z) || beachZone(x, z)) continue;
            // solo en la orilla de una calle de verdad y dejando paso a los dos lados
            if (![4, 6, 8].some((d) => isRoad(x + nx * d, z + nz * d))) continue;
            if (isRoad(x + nx * 1.2, z + nz * 1.2)) continue;
            if (boxes.some((b) => x + 1.5 > b.x0 && x - 1.5 < b.x1 && z + 1.5 > b.z0 && z - 1.5 < b.z1)) continue;
            if (near(DOORS, x, z, 5, (o) => o.wx, (o) => o.wz) || near(LAD, x, z, 5, (o) => o.wx, (o) => o.wz)) continue;
            if (near(PK, x, z, 4) || near(ORBS, x, z, 4) || near(MK, x, z, 7) || near(SH, x, z, 7)) continue;
            if (near(cars, x, z, 4.5, (c) => c.g.position.x, (c) => c.g.position.z) || Math.hypot(x - START.x, z - START.z) < 12) continue;
            if (typeof ACTS !== "undefined" && near(ACTS.LIST, x, z, 12, (a) => a.at[0], (a) => a.at[1])) continue;
            if (near(row, x, z, 8)) continue;
            row.push(at(x, z, 0.78 + rand() * 0.2));
            pits.push([x, z]);
          }
      }
    const kinds = [[], [], []];
    row.forEach((tree) => {
      // misma especie por calle: se ve plantado a propósito
      kinds[Math.abs(Math.round(tree.x / 60) * 2 + Math.round(tree.z / 60)) % 3].push(tree);
    });
    ["fresno", "jacaranda", "cipres"].forEach((name, i) => planted(name, kinds[i]));
    const pit = merge([
      [cube, 0x3d3860, [0, 0.07, 0], [1.1, 0.14, 1.1]],
      [cube, 0x2a1c16, [0, 0.15, 0], [0.84, 0.03, 0.84]],
    ]);
    plant(pit, pits.map(([x, z]) => ({ x, z, s: 1, turn: 0 })));
    for (const [x, z] of pits) addBox(x - 0.28, x + 0.28, z - 0.28, z + 0.28, 2.2).nograb = true;
    info.street = row.length;
    info.trees = row;
  }
  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    street();
    useModels();
  };

  /* ---------- semáforos ---------- */
  const lenses = {};
  {
    const old = scene.children.filter((o) => o.isMesh && o.geometry === lgm);
    const housing = merge([
      [cube, 0x1b1930, [0, 6.35, 0], [0.62, 1.6, 0.62]],
      [cube, 0x4a4668, [0, 7.2, 0], [0.74, 0.1, 0.74]],
      [cube, 0x4a4668, [0, 5.52, 0], [0.3, 0.14, 0.3]],
    ]);
    plant(housing, old.map((o) => ({ x: o.position.x, z: o.position.z, s: 1, turn: 0 })));
    const COLORS = [0x22ff9a, 0xffc23d, 0xff3355]; // siga, preventiva, alto: mismo orden que lightOf
    for (const axis of ["z", "x"]) {
      const mine = old.filter((o) => o.material === (axis === "z" ? lzM : lxM));
      lenses[axis] = COLORS.map((hex, state) => {
        const disc = new THREE.CircleGeometry(0.19, 10),
          // dos caras, una hacia cada sentido de la calle
          faces = [0, Math.PI].map((turn) => {
            const g = disc.clone().translate(0, 0, 0.32).rotateY(turn + (axis === "x" ? Math.PI / 2 : 0));
            return g.toNonIndexed();
          }),
          g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(faces.flatMap((f) => [...f.attributes.position.array]), 3));
        const m = new THREE.MeshBasicMaterial({ color: hex });
        m.userData.on = new THREE.Color(hex);
        m.userData.off = new THREE.Color(hex).multiplyScalar(0.14);
        const mesh = new THREE.InstancedMesh(g, m, mine.length);
        mine.forEach((o, n) => {
          dummy.position.set(o.position.x, 6.35 + (state === 2 ? 0.48 : state === 1 ? 0 : -0.48), o.position.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          mesh.setMatrixAt(n, dummy.matrix);
        });
        mesh.frustumCulled = false;
        scene.add(mesh);
        return m;
      });
    }
    for (const o of old) scene.remove(o);
    info.signals = old.length;
  }

  function tick() {
    for (const mesh of small) mesh.visible = QUALITY.cfg.detail;
    for (const axis of ["z", "x"]) {
      const state = lightOf(axis);
      lenses[axis].forEach((m, i) => m.color.copy(i === state ? m.userData.on : m.userData.off));
    }
  }
  const baseDraw = renderFrame;
  renderFrame = function () {
    tick();
    baseDraw();
  };

  Math.random = seeded;
  return { info, street, tick, lenses };
})();
