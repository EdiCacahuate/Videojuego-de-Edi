/* Ciudad Neón · disposición de los controles táctiles.
   Cada control se describe por el lado ("l"/"r"), la distancia de su centro a ese borde (x),
   la distancia al borde inferior (y) y su diámetro (s), en px de una pantalla de 360 de alto.
   Se guarda aparte de las partidas, en localStorage "cn_controls". */
/* nombre de zona o etiqueta sin pictogramas al principio (los nombres guardados no cambian) */
const plain = (t) => String(t).replace(/^[^\p{L}\p{N}¿¡«]+/u, "");
const LAYOUT = (() => {
  const KEY = "cn_controls";
  const GROUPS = { foot: "A pie", armed: "Con arma", ride: "Vehículo" };
  const NAMES = {
    joy: "Joystick",
    bfire: "Disparar",
    taim: "Apuntar",
    bjump: "Saltar",
    bsprint: "Correr",
    bcar: "Interactuar",
    bmission: "Misión / tienda",
    bweapon: "Cambiar arma",
    bholster: "Guardar arma",
    breload: "Recargar",
    bwheel: "Caballito (moto)",
  };
  const p = (side, x, y, s) => ({ side, x, y, s });
  const JOY = p("l", 80, 80, 116);
  const CLASSIC = {
    foot: {
      joy: JOY,
      bjump: p("r", 48, 50, 68),
      bsprint: p("r", 44, 134, 54),
      bcar: p("r", 130, 46, 56),
      bweapon: p("r", 122, 122, 46),
      bmission: p("r", 46, 206, 48),
    },
    armed: {
      joy: JOY,
      bfire: p("r", 48, 50, 72),
      bjump: p("r", 132, 40, 56),
      taim: p("r", 46, 136, 56),
      bsprint: p("r", 122, 108, 48),
      bweapon: p("r", 196, 36, 46),
      bholster: p("r", 192, 92, 46),
      breload: p("r", 188, 148, 46),
      bcar: p("r", 112, 176, 46),
      bmission: p("r", 44, 212, 44),
    },
    ride: {
      joy: JOY,
      bsprint: p("r", 48, 50, 72),
      bjump: p("r", 136, 42, 62),
      bwheel: p("r", 180, 108, 56),
      bcar: p("r", 46, 140, 50),
      bmission: p("r", 120, 124, 46),
    },
  };
  /* compacto: lo mismo, más junto y más pequeño */
  const COMPACT = {};
  for (const [group, items] of Object.entries(CLASSIC)) {
    COMPACT[group] = {};
    for (const [id, c] of Object.entries(items))
      COMPACT[group][id] = p(c.side, Math.round(c.x * 0.84), Math.round(c.y * 0.84), Math.round(c.s * (id === "joy" ? 0.86 : 0.84)));
  }
  const PRESETS = { clasico: CLASSIC, compacto: COMPACT };
  const DEFAULTS = { profile: "clasico", base: "clasico", lefty: false, opacity: 0.92, labels: true, tapFire: false, custom: {} };

  const num = (v, d, a, b) => (typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
  function sanitize(raw) {
    const out = JSON.parse(JSON.stringify(DEFAULTS));
    if (!raw || typeof raw !== "object") return out;
    if (["clasico", "compacto", "personalizado"].includes(raw.profile)) out.profile = raw.profile;
    if (PRESETS[raw.base]) out.base = raw.base;
    out.lefty = !!raw.lefty;
    out.labels = raw.labels !== false;
    out.tapFire = !!raw.tapFire;
    out.opacity = num(raw.opacity, out.opacity, 0.25, 1);
    for (const group of Object.keys(GROUPS))
      for (const [id, c] of Object.entries((raw.custom || {})[group] || {})) {
        const d = CLASSIC[group][id];
        if (!d || !c) continue;
        (out.custom[group] = out.custom[group] || {})[id] = {
          side: c.side === "l" ? "l" : "r",
          x: num(c.x, d.x, 0, 2000),
          y: num(c.y, d.y, 0, 2000),
          s: num(c.s, d.s, 34, 170),
          o: num(c.o, 1, 0.15, 1),
          hide: !!c.hide,
        };
      }
    return out;
  }

  let state;
  try {
    state = sanitize(JSON.parse(localStorage.getItem(KEY)));
  } catch (e) {
    state = sanitize(null);
  }
  const listeners = [];

  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;padding:var(--safe-area-inset-top,env(safe-area-inset-top,0px)) var(--safe-area-inset-right,env(safe-area-inset-right,0px)) var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)) var(--safe-area-inset-left,env(safe-area-inset-left,0px))";
  document.body.appendChild(probe);
  function screen() {
    const s = getComputedStyle(probe),
      w = innerWidth,
      h = innerHeight;
    return {
      w,
      h,
      l: parseFloat(s.paddingLeft) || 0,
      r: parseFloat(s.paddingRight) || 0,
      b: parseFloat(s.paddingBottom) || 0,
      k: Math.min(1.25, Math.max(0.8, w > h ? h / 370 : w / 400)),
    };
  }

  /* definición de un control en el perfil activo, o null si ese grupo no lo usa */
  function get(group, id) {
    const preset = PRESETS[state.profile === "personalizado" ? state.base : state.profile][group][id];
    if (!preset) return null;
    const own = state.profile === "personalizado" && state.custom[group] && state.custom[group][id];
    const c = Object.assign({ o: 1, hide: false }, own || preset);
    if (state.lefty) c.side = c.side === "l" ? "r" : "l";
    return c;
  }

  /* rectángulo en pantalla de una definición */
  function rect(c) {
    const sc = screen(),
      size = c.s * sc.k;
    let cx = c.side === "r" ? sc.w - sc.r - c.x * sc.k : sc.l + c.x * sc.k,
      cy = sc.h - sc.b - c.y * sc.k;
    cx = Math.min(sc.w - sc.r - size / 2 - 2, Math.max(sc.l + size / 2 + 2, cx));
    cy = Math.min(sc.h - sc.b - size / 2 - 2, Math.max(size / 2 + 2, cy));
    return { left: cx - size / 2, top: cy - size / 2, size };
  }

  function place(el, c) {
    const r = rect(c);
    el.style.left = r.left.toFixed(1) + "px";
    el.style.top = r.top.toFixed(1) + "px";
    el.style.width = el.style.height = r.size.toFixed(1) + "px";
    el.style.opacity = (c.o * state.opacity).toFixed(2);
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
    for (const fn of listeners) fn();
  }

  return {
    GROUPS,
    NAMES,
    get state() {
      return state;
    },
    ids: (group) => Object.keys(CLASSIC[group]),
    get,
    rect,
    place,
    screen,
    onChange: (fn) => listeners.push(fn),
    set(patch) {
      Object.assign(state, patch);
      save();
    },
    setProfile(name) {
      if (name !== "personalizado") state.base = name;
      state.profile = name;
      save();
    },
    /* cambiar un control crea (o actualiza) el perfil Personalizado */
    edit(group, id, patch) {
      const current = get(group, id);
      if (state.lefty) current.side = current.side === "l" ? "r" : "l"; // se guarda sin espejo
      if (state.profile !== "personalizado") {
        state.base = state.profile;
        state.profile = "personalizado";
      }
      if (patch.side && state.lefty) patch.side = patch.side === "l" ? "r" : "l";
      (state.custom[group] = state.custom[group] || {})[id] = Object.assign(current, patch);
      save();
    },
    reset() {
      state = sanitize({ tapFire: state.tapFire });
      save();
    },
  };
})();
