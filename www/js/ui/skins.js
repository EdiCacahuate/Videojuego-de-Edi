/* Ciudad Neón · personajes.
   Todos usan los mismos huesos que la protagonista (brazos y piernas), así caminan, saltan,
   conducen y se sientan igual. Elegir uno oculta las piezas originales y pone las suyas.
   La elección se guarda aparte de la partida ("cn_skin"). Todos son diseños propios. */
const SKINS = (() => {
  const KEY = "cn_skin",
    CLOTH = ["hair", "acc", "top", "skirt", "sleeve", "legs", "boots"];
  const u = player.userData;

  /* ---------- cuerpo común (medidas de la protagonista) ---------- */
  function face(add, o) {
    const { ball, round } = SHAPES;
    for (const s of [-1, 1]) {
      add(ball(0.05, 8), o.eye || 0x161a2c, [s * 0.13, 0.76, 0.285], [0, 0, 0], [0.9, 1.25, 0.5]);
      add(ball(0.016, 6), 0xffffff, [s * 0.145, 0.79, 0.312]);
      add(round(0.14, 0.035, 0.03, 0.012), o.brow || 0x2a1c14, [s * 0.13, 0.87, 0.29], [0, 0, s * -0.08]);
    }
    add(ball(0.04, 8), o.skin, [0, 0.69, 0.3]);
    add(round(0.15, 0.035, 0.02, 0.012), o.mouth || 0xa4565a, [0, 0.6, 0.285]);
  }

  /* torso, cadera, cuello y cabeza */
  function trunk(add, o) {
    const { round, ball, tube } = SHAPES;
    add(round(0.8, 0.9, 0.46, 0.16), o.top, [0, -0.04, 0]);
    add(round(0.78, 0.34, 0.45, 0.12), o.hips, [0, -0.62, 0]);
    add(round(0.82, 0.1, 0.48, 0.04), o.belt || 0x15131f, [0, -0.48, 0]);
    add(tube(0.11, 0.13, 0.2), o.skin, [0, 0.46, 0]);
    add(round(0.58, 0.56, 0.54, 0.2), o.skin, [0, 0.74, 0]);
    for (const s of [-1, 1]) add(ball(0.065, 8), o.skin, [s * 0.3, 0.72, 0]);
    (o.face || face)(add, o);
  }

  function arm(add, o) {
    const { ball, tube, round } = SHAPES;
    add(ball(0.17, 10), o.sleeve, [0, -0.02, 0]);
    add(tube(0.145, 0.125, 0.5), o.sleeve, [0, -0.27, 0]);
    add(tube(0.125, 0.11, 0.42), o.fore || o.sleeve, [0, -0.7, 0]);
    add(ball(0.126, 8), o.fore || o.sleeve, [0, -0.5, 0]);
    add(round(0.27, 0.09, 0.27, 0.04), o.cuff || o.sleeve, [0, -0.86, 0]);
    add(round(0.2, 0.24, 0.19, 0.08), o.hand || o.skin, [0, -1.01, 0]);
  }

  function leg(add, o) {
    const { ball, tube, round } = SHAPES;
    add(tube(0.18, 0.15, 0.56), o.pants, [0, -0.27, 0]);
    add(ball(0.148, 8), o.shin || o.pants, [0, -0.55, 0]);
    add(tube(0.148, 0.115, 0.48), o.shin || o.pants, [0, -0.78, 0]);
    add(round(0.3, 0.2, 0.46, 0.09), o.shoe, [0, -1.045, 0.07]);
    add(round(0.31, 0.07, 0.48, 0.03), o.sole || 0xf2f2f7, [0, -1.12, 0.07]);
  }

  /* ---------- personaje de las referencias de Edi ---------- */
  const HORNS = "cuernitos", // identificador guardado; el nombre visible se cambia abajo
    HORNS_NAME = "Cuernitos",
    HAIR = 0x55403a,
    HAIR_LIGHT = 0x654e46,
    HORN = 0x17101a,
    HOODIE = 0xb9dbf4,
    RIB = 0x93bfe0,
    CHARCOAL = 0x453a40,
    BROWN_SKIN = 0xbd9180;

  /* tramo cilíndrico entre dos puntos (cola y mechones) */
  function segment(add, color, from, to, r0, r1) {
    const a = new THREE.Vector3().fromArray(from),
      b = new THREE.Vector3().fromArray(to),
      dir = b.clone().sub(a),
      len = dir.length(),
      turn = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
      );
    add(SHAPES.tube(r1, r0, +len.toFixed(3), 6), color, a.add(b).multiplyScalar(0.5).toArray(), [turn.x, turn.y, turn.z]);
  }

  /* ojos grandes con destello, pestañas azul marino, sonrisa con colmillo y rubor */
  function hornsFace(add, o) {
    const { round, ball, tube, ring } = SHAPES,
      NAVY = 0x23274a;
    for (const s of [-1, 1]) {
      add(ball(0.078, 12), 0xf3eff2, [s * 0.135, 0.755, 0.262], [0, 0, 0], [1, 1.05, 0.36]);
      add(ball(0.054, 12), 0x2a140f, [s * 0.126, 0.748, 0.284], [0, 0, 0], [1, 1.14, 0.34]);
      add(round(0.026, 0.026, 0.008, 0.002), 0xffffff, [s * 0.126 + 0.014, 0.772, 0.304], [0, 0, Math.PI / 4]);
      add(ball(0.007, 6), 0xffffff, [s * 0.126 - 0.018, 0.735, 0.303]);
      add(round(0.17, 0.034, 0.03, 0.012), NAVY, [s * 0.14, 0.838, 0.284], [0, 0, s * -0.1]);
      add(round(0.08, 0.026, 0.02, 0.01), NAVY, [s * 0.228, 0.852, 0.278], [0, 0, s * 0.75]);
      add(round(0.06, 0.02, 0.02, 0.008), NAVY, [s * 0.222, 0.728, 0.278], [0, 0, s * -0.55]);
      add(round(0.1, 0.022, 0.02, 0.008), 0x2c1d1b, [s * 0.125, 0.922, 0.28], [0, 0, s * -0.16]);
      // rubor en zigzag
      add(round(0.045, 0.016, 0.012, 0.005), 0xe9a2a8, [s * 0.19, 0.662, 0.276], [0, 0, 0.55]);
      add(round(0.045, 0.016, 0.012, 0.005), 0xe9a2a8, [s * 0.222, 0.66, 0.276], [0, 0, -0.55]);
    }
    add(round(0.035, 0.014, 0.02, 0.006), 0x9c7062, [0, 0.668, 0.28]);
    add(ring(0.078, 0.011, Math.PI * 0.56), 0x3c1c2a, [0, 0.665, 0.283], [0, 0, -Math.PI * 0.78]);
    add(tube(0.02, 0.001, 0.055, 4), 0xffffff, [0.056, 0.582, 0.285]);
  }

  const horns = {
    id: HORNS,
    n: HORNS_NAME,
    d: "Sudadera celeste, overol y cola con punta",
    dot: "#cdeaff",
    look: {
      skin: BROWN_SKIN, top: HOODIE, sleeve: HOODIE, cuff: RIB, hips: CHARCOAL, belt: CHARCOAL,
      pants: CHARCOAL, shoe: 0x4b4a4f, sole: 0xe6dfe3, hand: BROWN_SKIN, face: hornsFace,
    },
    extra(add, limb) {
      const { round, ball, dome, tube, ring } = SHAPES;
      // pelo largo ondulado con raya en medio
      add(dome(0.355, 0.5), HAIR, [0, 0.9, -0.035], [-0.22, 0, 0], [1.07, 0.9, 1.04]);
      for (const s of [-1, 1]) {
        add(ball(0.17, 10), HAIR_LIGHT, [s * 0.185, 0.985, 0.2], [0, 0, s * -0.55], [1.15, 0.52, 0.55]);
        add(ball(0.2, 10), HAIR, [s * 0.32, 0.74, -0.1], [0, 0, 0], [0.62, 1.55, 1]);
        add(ball(0.2, 10), HAIR, [s * 0.36, 0.32, -0.23], [0, 0, 0], [0.85, 1.4, 0.85]);
        add(ball(0.18, 10), HAIR, [s * 0.34, -0.04, -0.26], [0, 0, 0], [0.9, 1.1, 0.8]);
        // dos mechones largos al frente
        segment(add, HAIR_LIGHT, [s * 0.27, 0.98, 0.23], [s * 0.325, 0.56, 0.25], 0.062, 0.055);
        segment(add, HAIR_LIGHT, [s * 0.325, 0.56, 0.25], [s * 0.24, 0.17, 0.29], 0.055, 0.006);
        // puntas levantadas
        segment(add, HAIR, [s * 0.34, 0.9, -0.12], [s * 0.52, 1.06, -0.12], 0.075, 0.004);
        segment(add, HAIR, [s * 0.4, 0.52, -0.16], [s * 0.6, 0.62, -0.16], 0.07, 0.004);
        segment(add, HAIR, [s * 0.46, 0.14, -0.24], [s * 0.66, 0.24, -0.24], 0.08, 0.004);
        segment(add, HAIR, [s * 0.38, -0.14, -0.26], [s * 0.54, -0.1, -0.26], 0.07, 0.004);
        // cuernos curvos
        segment(add, HORN, [s * 0.15, 1.1, 0.09], [s * 0.225, 1.27, 0.09], 0.085, 0.056);
        segment(add, HORN, [s * 0.225, 1.27, 0.09], [s * 0.175, 1.44, 0.07], 0.056, 0.003);
      }
      // melena de la espalda: mechones que ondulan y terminan en punta
      add(ball(0.33, 12), HAIR, [0, 0.72, -0.22], [0, 0, 0], [1.08, 1.05, 0.62]);
      for (const [i, x] of [-0.27, -0.09, 0.09, 0.27].entries()) {
        const w = i % 2 ? 0.06 : -0.06,
          end = i === 1 || i === 2 ? -0.42 : -0.28,
          tone = i % 2 ? HAIR_LIGHT : HAIR,
          lock = [[x * 0.8, 0.74, -0.27], [x + w, 0.43, -0.32], [x * 1.15 - w, 0.12, -0.33], [x * 1.1 + w * 0.5, -0.12, -0.32], [x * 1.2 + w * 1.6, end, -0.3]];
        const thick = [0.12, 0.125, 0.11, 0.08, 0.004];
        for (let j = 1; j < lock.length; j++) {
          segment(add, tone, lock[j - 1], lock[j], thick[j - 1], thick[j]);
          if (j < lock.length - 1) add(ball(0.115 - j * 0.012, 8), tone, lock[j]);
        }
      }
      // capucha, escote en V y cordones
      add(ring(0.25, 0.085), HOODIE, [0, 0.42, -0.02], [1.78, 0, 0]);
      add(ball(0.25, 10), HOODIE, [0, 0.22, -0.2], [0, 0, 0], [1.15, 0.85, 0.7]);
      add(round(0.16, 0.16, 0.02, 0.004), BROWN_SKIN, [0, 0.372, 0.226], [0, 0, Math.PI / 4]);
      add(round(0.84, 0.3, 0.5, 0.14), HOODIE, [0, -0.1, 0]); // sudadera holgada
      for (const s of [-1, 1]) {
        add(tube(0.017, 0.017, 0.46, 6), RIB, [s * 0.165, 0.1, 0.272]);
        add(round(0.046, 0.09, 0.045, 0.015), 0xd8efff, [s * 0.165, -0.16, 0.274]);
      }
      // parche de píxeles sobre el pecho
      const PATCH = 0xb5736a,
        PIXEL = 0xf2eaea;
      add(round(0.175, 0.084, 0.02, 0.002), PATCH, [-0.022, 0.09, 0.258]);
      add(round(0.096, 0.094, 0.02, 0.002), PATCH, [0.03, 0.17, 0.258]);
      for (const [x, y] of [[-0.058, 0.162], [0.092, 0.074], [0.028, 0.02]])
        add(round(0.058, 0.058, 0.026, 0.002), PIXEL, [x, y, 0.26]);
      // peto del overol con un solo tirante (sobre su hombro izquierdo) y hebilla blanca
      add(round(0.66, 0.36, 0.06, 0.025), CHARCOAL, [0, -0.34, 0.255]);
      add(round(0.26, 0.15, 0.02, 0.008), 0x3a3036, [0, -0.36, 0.292]);
      add(round(0.11, 0.62, 0.04, 0.012), CHARCOAL, [0.26, 0.13, 0.262]);
      add(round(0.11, 0.05, 0.52, 0.012), CHARCOAL, [0.26, 0.43, 0]);
      add(round(0.11, 0.9, 0.04, 0.012), CHARCOAL, [0.26, -0.02, -0.255]);
      add(round(0.14, 0.1, 0.03, 0.01), 0xeee8ea, [0.26, -0.16, 0.29]);
      // mangas amplias con puño acanalado en zigzag
      for (const side of limb.arms) {
        side(tube(0.15, 0.185, 0.36), HOODIE, [0, -0.62, 0]);
        side(round(0.29, 0.13, 0.29, 0.05), RIB, [0, -0.84, 0]);
        for (let i = -2; i <= 2; i++) side(round(0.035, 0.035, 0.012, 0.002), 0xd8efff, [i * 0.052, -0.84 + (i % 2 ? 0.022 : -0.022), 0.146], [0, 0, Math.PI / 4]);
      }
    },
    /* cola fina con punta de flecha: va aparte para que pueda balancearse */
    tail(add) {
      const path = [[0, 0, 0], [0.1, -0.2, -0.24], [0.3, -0.27, -0.4], [0.52, -0.2, -0.42], [0.66, -0.01, -0.4], [0.68, 0.2, -0.38]];
      for (let i = 1; i < path.length; i++) segment(add, HORN, path[i - 1], path[i], 0.034, 0.03);
      add(SHAPES.tube(0.002, 0.11, 0.2, 4), HORN, [0.685, 0.28, -0.378], [0, 0, 0], [1, 1, 0.34]);
    },
  };

  /* ---------- personajes ---------- */
  const LIST = [
    { id: "orig", n: "Original", d: "La protagonista de siempre; su ropa se personaliza aquí abajo", dot: "#2fe6d6" },
    {
      id: "ajolote",
      n: "Ajolote",
      d: "Disfraz de la mascota de la ciudad",
      dot: "#ff9ec4",
      look: { skin: 0xf1c7a5, top: 0xff8fbb, sleeve: 0xff8fbb, cuff: 0xff5f9e, hips: 0xff8fbb, pants: 0xff8fbb, shoe: 0xff5f9e, sole: 0xffd1e2, hand: 0xff8fbb },
      extra(add) {
        const { round, ball, dome, tube } = SHAPES;
        add(dome(0.45, 0.6), 0xff8fbb, [0, 0.82, -0.05], [-0.35, 0, 0], [1.1, 1, 1]);
        for (const s of [-1, 1]) {
          add(ball(0.075, 8), 0x23182c, [s * 0.2, 1.19, 0.16]);
          for (let i = 0; i < 3; i++) {
            const a = s * (0.7 + i * 0.45);
            add(tube(0.03, 0.065, 0.34), 0xff3f86, [s * (0.5 + (i === 1 ? 0.08 : 0)), 1.14 - i * 0.2, -0.05], [0, 0, -a]);
          }
        }
        add(ball(0.24, 10), 0xffd1e2, [0, -0.14, 0.14], [0, 0, 0], [1.1, 1.4, 0.55]);
        add(tube(0.03, 0.2, 0.9), 0xff8fbb, [0, -0.78, -0.55], [2.2, 0, 0]);
      },
    },
    {
      id: "chispa",
      n: "Chispa",
      d: "Androide de reparto",
      dot: "#c9d4e8",
      look: { skin: 0xc9d4e8, top: 0xe9eef7, sleeve: 0x7a86a3, fore: 0xe9eef7, cuff: 0x23c9ff, hips: 0x3b4460, pants: 0x7a86a3, shin: 0xe9eef7, shoe: 0x3b4460, sole: 0x23c9ff, hand: 0x3b4460, eye: 0x0c1020, brow: 0xc9d4e8, mouth: 0x3b4460 },
      extra(add) {
        const { round, ball, tube } = SHAPES;
        add(round(0.62, 0.2, 0.58, 0.09), 0x7a86a3, [0, 0.98, 0]);
        add(tube(0.02, 0.02, 0.26), 0x3b4460, [0, 1.18, 0]);
        for (const s of [-1, 1]) add(tube(0.13, 0.13, 0.1), 0x3b4460, [s * 0.34, 0.74, 0], [0, 0, Math.PI / 2]);
        add(round(0.5, 0.4, 0.05, 0.03), 0x3b4460, [0, 0.02, 0.23]);
        add(round(0.5, 0.6, 0.2, 0.08), 0x7a86a3, [0, 0.02, -0.3]);
      },
      glow(add) {
        const { round, ball } = SHAPES;
        add(round(0.5, 0.16, 0.04, 0.02), 0x23c9ff, [0, 0.76, 0.3]);
        add(ball(0.09, 10), 0x45fff0, [0, 0.05, 0.27], [0, 0, 0], [1, 1, 0.4]);
        add(ball(0.055, 8), 0xff4fd8, [0, 1.33, 0]);
      },
    },
    horns,
  ];

  /* ---------- montaje ---------- */
  const originals = []; // grupos con las piezas de la protagonista
  let worn = [], // mallas del personaje puesto
    tail = null, // cola que se balancea, si el personaje tiene
    current = "orig",
    ready = false;

  function stash() {
    const keep = new Set([gun]);
    for (const key in EXTRAS.meshes) for (const m of EXTRAS.meshes[key]) keep.add(m);
    for (const holder of [rig, u.aL, u.aR, u.lL, u.lR, u.tL, u.tR, u.tL2, u.tR2]) {
      if (!holder) continue;
      const mine = holder.children.filter((c) => c.isMesh && !keep.has(c));
      if (!mine.length) continue;
      const group = new THREE.Group();
      group.name = "ropa-original";
      for (const m of mine) group.add(m);
      holder.add(group);
      originals.push(group);
    }
    ready = true;
  }

  const collector = () => {
    const parts = [];
    return { parts, add: (g, c, p, r, s) => parts.push([g, c, p, r, s]) };
  };

  function build(skin) {
    const zones = () => ({ body: collector(), aL: collector(), aR: collector(), lL: collector(), lR: collector() }),
      solid = zones(),
      light = zones(),
      limbs = (z) => ({ arms: [z.aL.add, z.aR.add], legs: [z.lL.add, z.lR.add] });
    trunk(solid.body.add, skin.look);
    for (const side of limbs(solid).arms) arm(side, skin.look);
    for (const side of limbs(solid).legs) leg(side, skin.look);
    if (skin.extra) skin.extra(solid.body.add, limbs(solid));
    if (skin.glow) skin.glow(light.body.add, limbs(light));
    const out = [];
    for (const [zonesOf, shine] of [
      [solid, false],
      [light, true],
    ])
      for (const name in zonesOf) {
        if (!zonesOf[name].parts.length) continue;
        const m = SHAPES.mesh(zonesOf[name].parts, shine),
          holder = name === "body" ? rig : u[name];
        m.castShadow = !shine;
        m.name = "skin";
        m.userData.custom = true; // un modelo de Blender no debe ocultarlo
        holder.add(m);
        out.push(m);
      }
    if (skin.tail) {
      const parts = collector();
      skin.tail(parts.add);
      tail = SHAPES.mesh(parts.parts, false);
      tail.name = "skin";
      tail.userData.custom = true;
      tail.position.set(0, -0.58, -0.22);
      rig.add(tail);
      out.push(tail);
    }
    return out;
  }

  function refreshCopies() {
    // las copias (en la moto o en el vestidor) se rehacen con el aspecto nuevo
    for (const c of cars)
      if (c.pr) {
        c.body.remove(c.pr);
        c.pr = null;
      }
  }

  function use(id, silent) {
    const skin = LIST.find((s) => s.id === id) || LIST[0];
    if (!ready) stash();
    for (const m of worn) {
      m.parent && m.parent.remove(m);
      m.geometry.dispose();
    }
    worn = [];
    tail = null;
    const own = skin.id === "orig";
    for (const g of originals) g.visible = own;
    // un modelo de Blender en la ranura "jugador" sustituye solo a la protagonista
    if (ASSETS.has("jugador")) ASSETS.get("jugador").scene.visible = own;
    if (!own) worn = build(skin);
    current = skin.id;
    refreshCopies();
    if (!silent)
      try {
        localStorage.setItem(KEY, current);
      } catch (e) {}
    return current;
  }

  function saved() {
    try {
      return localStorage.getItem(KEY) || "orig";
    } catch (e) {
      return "orig";
    }
  }

  /* ---------- fila de personajes en el vestidor ---------- */
  function row() {
    const box = document.createElement("div");
    box.id = "wchar";
    for (const s of LIST) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "who" + (s.id === current ? " eq" : "");
      b.dataset.skin = s.id;
      b.innerHTML = '<i style="background:' + s.dot + '"></i><span></span>';
      b.lastChild.textContent = s.n;
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", () => {
        sfxUI();
        use(s.id);
        WARD.try = null;
        WARD.msg = s.n + " · " + s.d;
        wardShow();
        wardUI();
      });
      box.appendChild(b);
    }
    return box;
  }

  const baseUI = wardUI;
  wardUI = function () {
    baseUI.apply(this, arguments);
    if (WARD.tab !== "ropa") return;
    const slots = $("wslots");
    if (current !== "orig") {
      // la ropa de colores es de la protagonista: con otro personaje solo quedan los accesorios
      for (const line of [...slots.children]) {
        const first = line.querySelector("button[data-k]");
        if (first && CLOTH.includes(first.dataset.k.split(":")[0])) line.remove();
      }
      const skin = LIST.find((s) => s.id === current);
      if (!WARD.try) $("wbuy").textContent = skin.n + " · " + skin.d;
    }
    slots.insertBefore(row(), slots.firstChild);
  };

  /* la copia del vestidor hereda las capas del original: si el nivel de detalle lo había
     apagado por estar lejos de la cámara (pasa al entrar desde el menú), salía invisible */
  const baseShow = wardShow;
  wardShow = function () {
    baseShow.apply(this, arguments);
    if (WARD.tab === "ropa" && WARD.obj)
      WARD.obj.traverse((o) => {
        if (o.isMesh && !o.userData.replaced) o.layers.enable(0);
      });
  };

  const baseBuild = CITY.build;
  CITY.build = function () {
    const out = baseBuild.apply(this, arguments);
    use(saved(), true);
    return out;
  };

  // la cola se mece sola; más rápido al caminar
  const baseUpdate = update;
  update = function () {
    baseUpdate.apply(this, arguments);
    if (!tail) return;
    const moving = PS.mv && !inCar;
    tail.rotation.y = Math.sin(tm * (moving ? 7 : 2.2)) * (moving ? 0.28 : 0.16);
    tail.rotation.x = Math.sin(tm * 1.7) * 0.07 + (PS.gr || inCar ? 0 : 0.35);
  };

  return {
    LIST,
    use,
    get current() {
      return current;
    },
    get meshes() {
      return worn;
    },
  };
})();
