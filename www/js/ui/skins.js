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
    face(add, o);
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

  /* ---------- personajes ---------- */
  const LIST = [
    { id: "orig", n: "Original", d: "La protagonista de siempre; su ropa se personaliza aquí abajo", dot: "#2fe6d6" },
    {
      id: "dex",
      n: "Dex",
      d: "Mensajero en bicicleta",
      dot: "#ff8a2b",
      look: { skin: 0xc68863, top: 0xff8a2b, sleeve: 0xff8a2b, cuff: 0x1b2340, hips: 0x2c4a7c, pants: 0x2c4a7c, shoe: 0xe8e6f2, sole: 0xff4f3a, hand: 0x1b2340 },
      extra(add) {
        const { round, dome } = SHAPES;
        add(dome(0.34, 0.5), 0x1b2340, [0, 0.9, -0.01], [0, 0, 0], [1, 0.85, 1.02]);
        add(round(0.4, 0.06, 0.3, 0.03), 0xff8a2b, [0, 0.93, 0.38], [0.12, 0, 0]);
        add(round(0.58, 0.26, 0.1, 0.05), 0x2a1c14, [0, 0.72, -0.27]);
        add(round(0.12, 0.9, 0.04, 0.02), 0x1b2340, [0, -0.02, 0.25], [0, 0, 0.7]);
        add(round(0.46, 0.4, 0.22, 0.08), 0x1b2340, [-0.34, -0.55, -0.26]);
        add(round(0.05, 0.9, 0.02, 0.01), 0xf2f2f7, [0.16, -0.04, 0.245]);
      },
    },
    {
      id: "mara",
      n: "Mara",
      d: "Patinadora de las colinas",
      dot: "#a46bff",
      look: { skin: 0xf1c7a5, top: 0x8a4fe0, sleeve: 0x8a4fe0, cuff: 0xff4fd8, hips: 0x23262f, pants: 0x23262f, shin: 0xf1c7a5, shoe: 0xff4fd8, hand: 0xf1c7a5 },
      extra(add, limb) {
        const { round, ball, dome, tube, ring } = SHAPES;
        add(dome(0.35, 0.52), 0xff4fd8, [0, 0.89, -0.02], [-0.1, 0, 0]);
        add(ball(0.11, 8), 0xffffff, [0, 1.25, -0.04]);
        add(round(0.62, 0.5, 0.18, 0.08), 0x6b3f2a, [0, 0.58, -0.25]);
        for (const s of [-1, 1]) add(round(0.13, 0.42, 0.2, 0.06), 0x6b3f2a, [s * 0.31, 0.57, -0.06]);
        add(ring(0.3, 0.09), 0x6d38bd, [0, 0.42, -0.06], [1.75, 0, 0]);
        add(round(0.46, 0.26, 0.06, 0.03), 0x6d38bd, [0, -0.24, 0.24]);
        for (const s of [-1, 1]) add(tube(0.015, 0.015, 0.34), 0xffffff, [s * 0.09, 0.2, 0.25]);
        for (const side of limb.legs) side(round(0.33, 0.2, 0.34, 0.07), 0x23262f, [0, -0.56, 0.02]);
      },
    },
    {
      id: "tito",
      n: "Tito",
      d: "Taxista veterano",
      dot: "#ffd33d",
      look: { skin: 0xe0a97e, top: 0xffc928, sleeve: 0xffc928, fore: 0xe0a97e, cuff: 0xffc928, hips: 0x3a3f52, pants: 0x3a3f52, shoe: 0x4a2a1c, sole: 0x1c120c, brow: 0x4a4a55 },
      extra(add) {
        const { round, ball, dome } = SHAPES;
        add(dome(0.37, 0.42), 0x23262f, [0, 0.94, 0], [0, 0, 0], [1, 0.8, 1.05]);
        add(round(0.46, 0.05, 0.22, 0.02), 0x23262f, [0, 1.0, 0.36]);
        add(round(0.28, 0.07, 0.06, 0.03), 0x5a4a40, [0, 0.645, 0.3]);
        for (const s of [-1, 1]) add(round(0.1, 0.28, 0.14, 0.05), 0x8d8d99, [s * 0.29, 0.72, -0.1]);
        for (let i = 0; i < 8; i++) add(round(0.1, 0.1, 0.02, 0.005), i % 2 ? 0x15131f : 0xf2f2f7, [-0.35 + i * 0.1, -0.16, 0.237]);
        add(round(0.2, 0.34, 0.04, 0.02), 0xf2f2f7, [0, 0.24, 0.23]);
        add(ball(0.03, 6), 0x23262f, [0, 0.12, 0.26]);
      },
    },
    {
      id: "vega",
      n: "Vega",
      d: "Corredora nocturna con luces",
      dot: "#45fff0",
      look: { skin: 0x9c6644, top: 0x171a2c, sleeve: 0x171a2c, hips: 0x11131f, pants: 0x11131f, shoe: 0x171a2c, sole: 0x45fff0, hand: 0x11131f, brow: 0x120c0a },
      extra(add) {
        const { round, ball } = SHAPES;
        add(round(0.64, 0.24, 0.6, 0.11), 0x120c1c, [0, 1.0, -0.03]);
        add(round(0.62, 0.4, 0.16, 0.07), 0x120c1c, [0, 0.8, -0.27]);
        add(ball(0.2, 10), 0x120c1c, [0, 1.12, -0.28], [0, 0, 0], [1, 1.2, 1]);
      },
      glow(add, limb) {
        const { round, ring } = SHAPES;
        add(round(0.6, 0.12, 0.05, 0.03), 0x45fff0, [0, 0.77, 0.3]);
        add(ring(0.22, 0.022, Math.PI), 0xff4fd8, [0, 0.24, 0.236], [0, 0, Math.PI]);
        add(round(0.04, 0.6, 0.02, 0.01), 0x45fff0, [0, -0.14, 0.237]);
        for (const side of limb.arms) side(round(0.03, 0.8, 0.03, 0.01), 0xff4fd8, [0.13, -0.42, 0]);
        for (const side of limb.legs) side(round(0.03, 0.9, 0.03, 0.01), 0x45fff0, [0.15, -0.55, 0]);
      },
    },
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
  ];

  /* ---------- montaje ---------- */
  const originals = []; // grupos con las piezas de la protagonista
  let worn = [], // mallas del personaje puesto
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
