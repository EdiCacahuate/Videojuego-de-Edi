/* Ciudad Neón · personajes y armas en la mano.
   El juego sigue creando y animando sus personajes con human(): grupo con los huesos
   aL, aR, lL, lR. Aquí solo se cambia lo que se ve: cada hueso lleva una sola malla con
   colores por vértice (pelo, cara, ropa, manos, zapatos) y las piernas ganan rodilla.
   Ranuras para Blender: npc_civil, npc_policia, npc_enemigo (ver MODELOS.md). */
const FIGURES = (() => {
  // se carga antes de boot.js: no se debe alterar la semilla con la que se generó el mundo
  const seeded = Math.random;
  Math.random = RAND0;

  let seed = 31337;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (list) => list[(rand() * list.length) | 0];

  const SKIN = [0xf1c7a5, 0xe0a97e, 0xc68863, 0x9c6644, 0x6e4630];
  const HAIR = [0x17121c, 0x3b2418, 0x7a4a26, 0xc79245, 0x8d8d99, 0x6b3f8f, 0x1f6d7a];
  const SHOES = [0x15131f, 0x2c2748, 0xe8e6f2, 0x5a2b2b];

  const material = new THREE.MeshLambertMaterial({ vertexColors: true });

  /* ---------- piezas ---------- */
  const base = {
    box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
    ball: new THREE.SphereGeometry(1, 8, 6).toNonIndexed(), // cabeza
    joint: new THREE.SphereGeometry(1, 6, 4).toNonIndexed(), // hombros, manos, rodillas
    dome: new THREE.SphereGeometry(1, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.55).toNonIndexed(),
  };
  const tubes = {};
  /* tubo con radios de arriba y abajo distintos, alto 1 */
  const tube = (top, bottom, sides = 7) =>
    tubes[top + "," + bottom + "," + sides] ||
    (tubes[top + "," + bottom + "," + sides] = new THREE.CylinderGeometry(top, bottom, 1, sides).toNonIndexed());

  const mtx = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    euler = new THREE.Euler(),
    pos = new THREE.Vector3(),
    scl = new THREE.Vector3(),
    tint = new THREE.Color();

  /* lista de piezas [geometría, color, posición, escala, giro] -> una sola geometría */
  function merge(list) {
    const p = [],
      n = [],
      c = [];
    for (const [geo, hex, at, size, rot] of list) {
      const g = geo.clone();
      euler.set(...(rot || [0, 0, 0]));
      mtx.compose(pos.set(...at), quat.setFromEuler(euler), scl.set(...size));
      g.applyMatrix4(mtx);
      tint.setHex(hex);
      const P = g.attributes.position.array,
        N = g.attributes.normal.array;
      for (let i = 0; i < P.length; i += 3) {
        p.push(P[i], P[i + 1], P[i + 2]);
        const len = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
        n.push(N[i] / len, N[i + 1] / len, N[i + 2] / len);
        c.push(tint.r, tint.g, tint.b);
      }
      g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    out.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    out.computeBoundingSphere();
    return out;
  }

  const cache = new Map();
  const cached = (key, make) => cache.get(key) || (cache.set(key, merge(make())), cache.get(key));

  const shade = (hex, k) => tint.setHex(hex).multiplyScalar(k).getHex();

  /* ---------- cuerpo ---------- */
  function torso(L) {
    const { shirt, pants, skin, hair, style, role, build } = L,
      B = base.box,
      list = [
        [tube(0.4, 0.31), shirt, [0, 2.04, 0], [build, 0.74, 0.56 * build]],
        [base.dome, shirt, [0, 2.39, 0], [0.42 * build, 0.12, 0.23 * build]],
        [tube(0.31, 0.33), pants, [0, 1.53, 0], [build, 0.3, 0.62 * build]],
        [tube(0.33, 0.33), shade(pants, 0.55), [0, 1.68, 0], [build, 0.07, 0.62 * build]],
        [tube(0.11, 0.12, 7), skin, [0, 2.48, 0], [1, 0.14, 1]],
        // cabeza y cara
        [base.ball, skin, [0, 2.74, 0], [0.25, 0.27, 0.25]],
        [B, 0xffffff, [-0.095, 2.76, 0.232], [0.085, 0.06, 0.03]],
        [B, 0xffffff, [0.095, 2.76, 0.232], [0.085, 0.06, 0.03]],
        [B, 0x1b1530, [-0.095, 2.755, 0.249], [0.04, 0.055, 0.01]],
        [B, 0x1b1530, [0.095, 2.755, 0.249], [0.04, 0.055, 0.01]],
        [B, shade(hair, 0.8), [-0.095, 2.825, 0.236], [0.11, 0.024, 0.02]],
        [B, shade(hair, 0.8), [0.095, 2.825, 0.236], [0.11, 0.024, 0.02]],
        [B, shade(skin, 0.9), [0, 2.69, 0.25], [0.05, 0.09, 0.05]],
        [B, shade(skin, 0.62), [0, 2.605, 0.232], [0.1, 0.022, 0.02]],
      ];
    const cap = (hex, y = 2.8) => list.push([base.dome, hex, [0, y, -0.015], [0.285, 0.25, 0.285], [-0.18, 0, 0]]);

    if (role === "policia") {
      cap(hair);
      list.push(
        [tube(0.25, 0.28, 10), shirt, [0, 2.98, 0], [1, 0.13, 1]],
        [tube(0.29, 0.29, 10), 0x0b0e1c, [0, 2.93, 0], [1, 0.05, 1]],
        [B, 0x0b0e1c, [0, 2.92, 0.28], [0.34, 0.035, 0.18]],
        [B, 0xffc23d, [0, 2.99, 0.255], [0.09, 0.08, 0.04]],
        // chaleco, placa, radio y cinturón de servicio
        [tube(0.41, 0.33), 0x10142a, [0, 2.03, 0], [build * 1.03, 0.6, 0.62 * build]],
        [B, 0xffc23d, [-0.17, 2.22, 0.235 * build], [0.1, 0.12, 0.03]],
        [B, 0x2ee6ff, [0, 2.02, 0.232 * build], [0.5 * build, 0.05, 0.03]],
        [B, 0x05060d, [0.25, 2.24, 0.2 * build], [0.1, 0.18, 0.08]],
        [B, 0x05060d, [-0.28 * build, 1.62, 0.1], [0.12, 0.16, 0.14]],
        [B, 0x05060d, [0.28 * build, 1.62, 0.1], [0.12, 0.16, 0.14]],
      );
    } else if (role === "enemigo") {
      // capucha, antifaz y hombreras: se reconocen de lejos
      list.push(
        [base.dome, shade(shirt, 0.55), [0, 2.77, -0.03], [0.31, 0.3, 0.31], [-0.3, 0, 0]],
        [B, shade(shirt, 0.55), [0, 2.62, -0.2], [0.48, 0.36, 0.14]],
        [B, 0x0b0a12, [0, 2.63, 0.2], [0.34, 0.16, 0.12]],
        [B, 0xff2a3d, [-0.095, 2.755, 0.255], [0.045, 0.04, 0.01]],
        [B, 0xff2a3d, [0.095, 2.755, 0.255], [0.045, 0.04, 0.01]],
        [B, 0x15131f, [-0.44 * build, 2.36, 0], [0.22, 0.1, 0.36]],
        [B, 0x15131f, [0.44 * build, 2.36, 0], [0.22, 0.1, 0.36]],
        [B, 0x15131f, [0, 2.06, 0.205 * build], [0.07, 0.75, 0.04], [0, 0, 0.7]],
        [B, 0xffc23d, [0, 1.68, 0.21 * build], [0.14, 0.1, 0.03]],
      );
    } else {
      // peinados
      if (style === 0) cap(hair);
      else if (style === 1) {
        cap(hair);
        list.push([B, hair, [0, 2.58, -0.18], [0.46, 0.52, 0.14]], [B, hair, [-0.23, 2.66, -0.02], [0.07, 0.34, 0.26]], [B, hair, [0.23, 2.66, -0.02], [0.07, 0.34, 0.26]]);
      } else if (style === 2) {
        cap(hair);
        list.push([base.ball, hair, [0, 3.04, -0.1], [0.13, 0.13, 0.13]]);
      } else if (style === 3) {
        const hat = L.hat;
        cap(hat, 2.83);
        list.push([B, hat, [0, 2.9, 0.28], [0.34, 0.035, 0.22]], [B, hair, [0, 2.7, -0.2], [0.44, 0.2, 0.1]]);
      } else if (style === 4) {
        cap(shade(hair, 0.7));
        for (let i = 0; i < 5; i++)
          list.push([tube(0, 0.07, 5), hair, [0, 3.06 - Math.abs(i - 2) * 0.025, 0.16 - i * 0.08], [1, 0.2, 1], [-0.15 * (i - 1), 0, 0]]);
      } else if (style === 5) {
        for (const [x, y, z, r] of [[0, 2.98, -0.02, 0.2], [-0.17, 2.9, 0, 0.14], [0.17, 2.9, 0, 0.14], [0, 2.88, -0.17, 0.17], [0, 2.99, 0.12, 0.12]])
          list.push([base.joint, hair, [x, y, z], [r, r, r]]);
      }
      // ropa
      if (L.outfit === "chamarra")
        list.push(
          [B, shade(shirt, 0.45), [0, 2.04, 0.21 * build], [0.11, 0.72, 0.05]],
          [B, L.hat, [-0.12, 2.36, 0.19 * build], [0.13, 0.07, 0.07], [0, 0, 0.5]],
          [B, L.hat, [0.12, 2.36, 0.19 * build], [0.13, 0.07, 0.07], [0, 0, -0.5]],
        );
      else if (L.outfit === "franjas")
        for (const y of [1.9, 2.12]) list.push([tube(0.36, 0.34), L.hat, [0, y, 0], [build * 1.035, 0.08, 0.6 * build]]);
      else if (L.outfit === "falda") list.push([tube(0.33, 0.46, 10), shade(shirt, 0.72), [0, 1.4, 0], [build, 0.48, 0.7 * build]]);
      else list.push([B, L.hat, [0, 2.14, 0.215 * build], [0.2, 0.2, 0.03], [0, 0, 0.785]]);
    }
    return list;
  }

  function arm(L, bent) {
    const { shirt, skin, build, sleeves } = L,
      fore = sleeves ? shade(shirt, 0.9) : skin;
    const list = [
      [base.joint, shirt, [0, -0.04, 0], [0.145 * build, 0.14, 0.145 * build]],
      [tube(0.125, 0.105), shirt, [0, -0.27, 0], [build, 0.46, build]],
      [tube(0.102, 0.08), fore, [0, -0.69, bent ? 0.02 : 0], [build, 0.4, build], [bent ? -0.06 : 0, 0, 0]],
      [base.joint, skin, [0, -0.95, bent ? 0.04 : 0], [0.095, 0.115, 0.085]],
    ];
    if (L.role === "policia") list.push([tube(0.11, 0.11), 0xffc23d, [0, -0.18, 0], [build * 1.1, 0.05, build * 1.1]]);
    if (L.role === "enemigo") list.push([tube(0.1, 0.095), 0x15131f, [0, -0.78, 0], [build * 1.12, 0.2, build * 1.12]]);
    return list;
  }

  const thigh = (L) => [
    [tube(0.165, 0.125), L.pants, [0, -0.35, 0], [L.build, 0.72, L.build]],
  ];
  function shin(L) {
    const low = L.outfit === "falda" ? L.skin : L.pants;
    return [
      [base.joint, low, [0, 0, 0], [0.125, 0.12, 0.125]],
      [tube(0.122, 0.095), low, [0, -0.3, 0], [L.build, 0.6, L.build]],
      [base.box, L.shoe, [0, -0.6, 0.065], [0.23, 0.14, 0.4]],
      [base.box, 0xf4f2ff, [0, -0.682, 0.065], [0.245, 0.035, 0.42]],
    ];
  }

  /* ---------- vestir un personaje ---------- */
  const list = new Set();

  function hide(mesh) {
    mesh.userData.replaced = true; // el LOD no vuelve a encenderlo
    mesh.layers.disable(0);
  }

  /* pocas apariencias por combinación de ropa: la variedad sale de mezclarlas y así
     las geometrías se comparten entre personajes (menos memoria) */
  const looks = new Map();
  const VARIANTS = 5;
  function lookFor(g) {
    const u = g.userData,
      shirt = g.children[0].material.color.getHex(),
      pants = u.lL.children[0].material.color.getHex();
    const police = pants === 0x0d1330;
    const foe = pants === 0x111111 && (shirt === 0x9c1bb5 || shirt === 0xc62828 || shirt === 0x9c1b35);
    const role = police ? "policia" : foe ? "enemigo" : "civil";
    const id = shirt + "," + pants + "," + ((rand() * VARIANTS) | 0);
    if (looks.has(id)) return looks.get(id);
    const outfit = role === "civil" ? pick(["chamarra", "franjas", "falda", "playera", "chamarra", "playera"]) : "";
    const made = {
      id,
      role,
      shirt,
      pants,
      outfit,
      skin: pick(SKIN),
      hair: pick(HAIR),
      shoe: role === "civil" ? pick(SHOES) : 0x15131f,
      hat: pick([0xff3fae, 0x2ee6ff, 0xffc23d, 0xf4f2ff, 0x4dffa6]),
      style: outfit === "falda" ? pick([1, 1, 2, 5]) : (rand() * 7) | 0,
      build: role === "civil" ? pick([0.92, 1, 1, 1.08]) : 1.06,
      sleeves: role !== "civil" || outfit === "chamarra",
    };
    looks.set(id, made);
    return made;
  }

  /* cada pieza solo se distingue por lo que de verdad la cambia */
  const keys = (L) => ({
    torso: "torso," + L.id,
    arm: [L.role, L.shirt, L.skin, L.build, L.sleeves].join(),
    thigh: [L.pants, L.build].join(),
    shin: [L.outfit === "falda" ? L.skin : L.pants, L.shoe, L.build].join(),
  });

  function mesh(parent, key, make) {
    const m = new THREE.Mesh(cached(key, make), material);
    m.userData.figure = true;
    parent.add(m);
    return m;
  }

  function dress(g) {
    if (g.userData.figure || !g.userData.aL || g.userData.tL) return g;
    const u = g.userData,
      L = lookFor(g),
      key = keys(L);
    // se esconden las cajas originales; se conservan para no mover sus índices (arma = aR.children[1])
    for (const o of g.children) if (o.isMesh) hide(o);
    for (const bone of [u.aL, u.aR, u.lL, u.lR]) hide(bone.children[0]);

    mesh(g, key.torso, () => torso(L));
    mesh(u.aL, "armL," + key.arm, () => arm(L, true));
    mesh(u.aR, "armR," + key.arm, () => arm(L, false));
    for (const [leg, knee] of [[u.lL, "kL"], [u.lR, "kR"]]) {
      mesh(leg, "thigh," + key.thigh, () => thigh(L));
      const bone = new THREE.Group();
      bone.position.y = -0.7;
      leg.add(bone);
      mesh(bone, "shin," + key.shin, () => shin(L));
      u[knee] = bone;
    }
    // el arma de los personajes apunta a lo largo del brazo
    const held = u.aR.children[1];
    if (held && held.isMesh) {
      const gun = weaponMesh(L.role === "policia" ? 0 : 1);
      gun.position.set(0, -0.98, 0.05).sub(held.position); // posición relativa a la caja original
      gun.rotation.x = Math.PI / 2;
      held.add(gun);
      hide(held);
    }
    u.figure = L.role;
    list.add(g);
    return g;
  }

  /* ---------- rodillas y modelos de Blender ---------- */
  function knees(g) {
    const u = g.userData,
      l = u.lL.rotation.x,
      r = u.lR.rotation.x,
      seated = l < -1 && r < -1,
      bend = (h) => (seated ? -h : Math.min(1.35, h > 0 ? h * 1.15 : -h * 0.22));
    u.kL.rotation.x = bend(l);
    u.kR.rotation.x = bend(r);
  }

  const SLOT = { civil: "npc_civil", policia: "npc_policia", enemigo: "npc_enemigo" };
  function useModel(g) {
    const slot = SLOT[g.userData.figure];
    if (g.userData.model !== undefined || !ASSETS.has(slot)) return;
    const data = ASSETS.get(slot);
    g.traverse((o) => o.isMesh && hide(o));
    const model = THREE.SkeletonUtils.clone(data.scene);
    model.scale.multiplyScalar(1 / g.scale.x); // el modelo viene en metros
    model.traverse((o) => (o.userData.noLod = true));
    g.add(model);
    const mixer = new THREE.AnimationMixer(model),
      actions = {};
    for (const [name, aliases] of Object.entries({ idle: ["idle", "quieto"], walk: ["walk", "caminar"], run: ["run", "correr"] })) {
      const clip = data.clips.find((c) => aliases.includes(c.name.toLowerCase()));
      if (clip) actions[name] = mixer.clipAction(clip);
    }
    g.userData.model = { mixer, actions, current: null, x: g.position.x, z: g.position.z, speed: 0 };
  }

  function animateModel(g, dt) {
    const s = g.userData.model,
      d = Math.hypot(g.position.x - s.x, g.position.z - s.z);
    s.x = g.position.x;
    s.z = g.position.z;
    s.speed += (Math.min(12, d / dt) - s.speed) * 0.2;
    const want = s.speed > 3.4 ? "run" : s.speed > 0.3 ? "walk" : "idle",
      action = s.actions[want] || s.actions.walk || s.actions.idle;
    if (action && action !== s.current) {
      if (s.current) s.current.fadeOut(0.18);
      action.reset().fadeIn(0.18).play();
      s.current = action;
    }
    if (!APP.inMenu && !cfgOpen && !mapOpen) s.mixer.update(dt);
  }

  let before = 0;
  function tick(now) {
    const dt = Math.min(0.1, (now - before) / 1000) || 0.016;
    before = now;
    for (const g of list) {
      if (!g.parent) {
        list.delete(g);
        continue;
      }
      if (!g.visible) continue;
      useModel(g);
      if (g.userData.model) animateModel(g, dt);
      else knees(g);
    }
  }

  /* ---------- armas ---------- */
  const DARK = 0x171522,
    STEEL = 0x7d7a96,
    GRIP = 0x3a2a24;
  /* en coordenadas de la mano: cañón hacia +Z, mira hacia +Y */
  const WEAPONS = [
    // pistola
    (B) => [
      [B, DARK, [0, 0.03, 0.1], [0.11, 0.13, 0.42]],
      [B, GRIP, [0, -0.11, -0.04], [0.1, 0.2, 0.12], [0.22, 0, 0]],
      [B, STEEL, [0, 0.11, 0.1], [0.09, 0.035, 0.36]],
      [B, 0x2ee6ff, [0, 0.03, 0.315], [0.06, 0.06, 0.02]],
    ],
    // subfusil
    (B) => [
      [B, 0x2a3552, [0, 0.02, 0.14], [0.13, 0.16, 0.56]],
      [tube(0.04, 0.04), DARK, [0, 0.04, 0.5], [1, 0.2, 1], [Math.PI / 2, 0, 0]],
      [B, GRIP, [0, -0.13, -0.05], [0.1, 0.2, 0.12], [0.2, 0, 0]],
      [B, DARK, [0, -0.2, 0.2], [0.09, 0.34, 0.11], [-0.12, 0, 0]],
      [B, STEEL, [0, 0.13, 0.12], [0.05, 0.05, 0.3]],
      [B, 0x2ee6ff, [0.07, 0.02, 0.14], [0.012, 0.04, 0.36]],
    ],
    // escopeta
    (B) => [
      [B, DARK, [0, 0.02, 0.1], [0.13, 0.16, 0.4]],
      [tube(0.05, 0.05), STEEL, [0, 0.05, 0.62], [1, 0.7, 1], [Math.PI / 2, 0, 0]],
      [tube(0.045, 0.045), DARK, [0, -0.04, 0.55], [1, 0.56, 1], [Math.PI / 2, 0, 0]],
      [B, 0x6a4226, [0, -0.04, 0.56], [0.13, 0.11, 0.22]],
      [B, 0x6a4226, [0, -0.04, -0.2], [0.11, 0.17, 0.34], [-0.22, 0, 0]],
      [B, GRIP, [0, -0.13, -0.02], [0.09, 0.16, 0.1], [0.25, 0, 0]],
    ],
    // rifle
    (B) => [
      [B, 0x2f5a58, [0, 0.02, 0.16], [0.13, 0.17, 0.6]],
      [tube(0.038, 0.038), DARK, [0, 0.04, 0.68], [1, 0.46, 1], [Math.PI / 2, 0, 0]],
      [B, DARK, [0, 0.04, 0.9], [0.09, 0.09, 0.09]],
      [B, 0x2f5a58, [0, -0.01, -0.28], [0.1, 0.16, 0.3]],
      [B, GRIP, [0, -0.14, -0.06], [0.1, 0.19, 0.11], [0.25, 0, 0]],
      [B, DARK, [0, -0.19, 0.2], [0.09, 0.28, 0.14], [-0.3, 0, 0]],
      [B, DARK, [0, 0.14, 0.14], [0.07, 0.07, 0.26]],
      [B, 0x4dffa6, [0, 0.14, 0.275], [0.045, 0.045, 0.01]],
    ],
    // francotirador
    (B) => [
      [B, 0x4a3a6a, [0, 0.0, 0.14], [0.12, 0.14, 0.62]],
      [tube(0.034, 0.034), STEEL, [0, 0.02, 0.86], [1, 0.84, 1], [Math.PI / 2, 0, 0]],
      [B, DARK, [0, 0.02, 1.3], [0.08, 0.08, 0.12]],
      [B, 0x4a3a6a, [0, -0.05, -0.34], [0.1, 0.2, 0.38]],
      [B, GRIP, [0, -0.13, -0.05], [0.09, 0.18, 0.1], [0.25, 0, 0]],
      [tube(0.062, 0.062), DARK, [0, 0.16, 0.12], [1, 0.42, 1], [Math.PI / 2, 0, 0]],
      [B, 0xff3fae, [0, 0.16, 0.335], [0.07, 0.07, 0.012]],
      [B, DARK, [0, 0.09, 0.12], [0.03, 0.07, 0.08]],
    ],
    // lanzacohetes
    (B) => [
      [tube(0.15, 0.15, 10), 0x59664a, [0, 0.12, 0.1], [1, 1.05, 1], [Math.PI / 2, 0, 0]],
      [tube(0.18, 0.15, 10), DARK, [0, 0.12, 0.65], [1, 0.1, 1], [Math.PI / 2, 0, 0]],
      [tube(0.15, 0.19, 10), DARK, [0, 0.12, -0.46], [1, 0.12, 1], [Math.PI / 2, 0, 0]],
      [tube(0, 0.11, 10), 0xff5a2a, [0, 0.12, 0.76], [1, 0.16, 1], [Math.PI / 2, 0, 0]],
      [B, GRIP, [0, -0.1, -0.02], [0.09, 0.2, 0.11], [0.2, 0, 0]],
      [B, GRIP, [0, -0.08, 0.3], [0.08, 0.16, 0.09]],
      [B, 0xffc23d, [0, 0.28, 0.2], [0.05, 0.06, 0.16]],
    ],
  ];
  const weaponGeo = (i) => cached("arma," + i, () => WEAPONS[i](base.box));
  const weaponMesh = (i) => new THREE.Mesh(weaponGeo(i), material);

  /* arma de la protagonista: un modelo por tipo, hijo de la caja que el juego ya muestra/oculta */
  const held = weaponMesh(0);
  held.userData.noLod = true;
  gun.add(held);
  hide(gun);
  const baseLook = gunLook;
  gunLook = function () {
    baseLook();
    const style = GUNSTY[cur];
    held.visible = !!style;
    if (!style) return;
    held.geometry = weaponGeo(cur);
    held.scale.set(1 / style[0], 1 / style[1], 1 / style[2]); // anula el estirado de la caja
    held.position.set(0, 0, -0.04 / style[2]);
  };
  gunLook();

  /* personajes ya creados y todos los que se creen después */
  for (const entry of HDH) if (entry.g !== player) dress(entry.g);
  const baseHuman = human;
  human = function (shirt, pants) {
    return dress(baseHuman(shirt, pants));
  };
  const baseDraw = renderFrame;
  renderFrame = function () {
    tick(performance.now());
    baseDraw();
  };

  Math.random = seeded;
  return {
    dress,
    tick,
    list,
    weaponGeo,
    material,
    get geometries() {
      return cache.size;
    },
  };
})();
