/* Ciudad Neón · perfiles de calidad.
   Único sitio donde se decide cuánto cuesta cada cuadro. El núcleo pregunta aquí
   (QUALITY.cfg) la resolución, distancia, sombras, efectos, etc.
   Se carga antes que core.js: no puede usar nada del juego al cargarse. */
const QUALITY = (() => {
  const KEYS = ["eco", "bal", "high", "max"];
  const PROFILES = {
    eco: {
      name: "Económico", q: 0, height: 360, minScale: 0.72, fps: 30,
      fog: 0.7, lod: 0.0095, post: false, blur: 0, msaa: 0, aniso: 2, ground: 0,
      detail: false, pools: false, blobs: 35, rain: 420, refl: 0, ocean: 70, shadow: 0,
    },
    bal: {
      name: "Equilibrado", q: 1, height: 540, minScale: 0.62, fps: 60,
      fog: 0.9, lod: 0.0058, post: true, blur: 1, msaa: 0, aniso: 4, ground: 0.7,
      detail: true, pools: true, blobs: 55, rain: 900, refl: 60, ocean: 100, shadow: 0,
    },
    high: {
      name: "Alto", q: 2, height: 720, minScale: 0.68, fps: 60,
      fog: 1, lod: 0.0038, post: true, blur: 2, msaa: 4, aniso: 8, ground: 1,
      detail: true, pools: true, blobs: 80, rain: 1300, refl: 90, ocean: 130, shadow: 1024,
    },
    max: {
      name: "Máximo", q: 2, height: 1080, minScale: 0.66, fps: 60,
      fog: 1.15, lod: 0.0025, post: true, blur: 3, msaa: 4, aniso: 16, ground: 1,
      detail: true, pools: true, blobs: 115, rain: 1600, refl: 140, ocean: 170, shadow: 2048,
    },
  };

  let detected = null, // perfil que corresponde a este equipo
    auto = null, // perfil que usa el modo automático en este momento
    changedAt = -1e9,
    battery = null;

  /* Estimación inicial; el modo automático la corrige midiendo cuadros reales. */
  function detect(gl, webgl2) {
    let gpu = "";
    try {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    } catch (e) {}
    const memory = navigator.deviceMemory || 4,
      cores = navigator.hardwareConcurrency || 4,
      touch = matchMedia("(pointer:coarse)").matches;
    const software = /swiftshader|llvmpipe|software/i.test(gpu),
      weak = /Mali-(4|T[0-9]|G3\d|G5[12])|Adreno \(TM\) [345]\d\d|Adreno \(TM\) 6[01]\d|PowerVR/i.test(gpu),
      strong = /Adreno \(TM\) (7[3-9]\d|8\d\d)|Mali-G(7[1-9]|[67]\d\d)|Immortalis|Xclipse|Apple|GeForce|Radeon RX|NVIDIA/i.test(gpu);
    let key = "bal";
    if (software || !webgl2 || memory <= 2 || (touch && (weak || cores <= 4))) key = "eco";
    else if (strong && memory >= 6) key = "high";
    // el máximo nunca se elige solo en un teléfono: calienta y gasta batería
    if (key === "high" && !touch && memory >= 8 && cores >= 8) key = "max";
    return key;
  }

  function watchBattery() {
    if (!navigator.getBattery) return;
    navigator.getBattery().then((b) => (battery = b)).catch(() => {});
  }
  watchBattery();

  const api = {
    KEYS,
    PROFILES,
    /* lo que eligió el jugador: "auto" o un perfil */
    get choice() {
      return STY.pro || "auto";
    },
    get key() {
      return api.choice === "auto" ? auto || "bal" : api.choice;
    },
    get cfg() {
      return PROFILES[api.key];
    },
    get detected() {
      return detected;
    },
    get lowBattery() {
      return !!battery && !battery.charging && battery.level <= 0.2;
    },
    /* límite de cuadros: 0 = según perfil */
    get fps() {
      if (STY.fps === 30 || STY.fps === 60) return STY.fps;
      if (api.choice === "auto" && api.lowBattery) return 30;
      return api.cfg.fps;
    },
    init(renderer) {
      if (detected) return;
      detected = detect(renderer.getContext(), renderer.capabilities.isWebGL2);
      auto = detected;
    },
    /* El modo automático baja si no se sostiene la fluidez (también cuando el equipo
       se calienta y reduce velocidad) y solo vuelve a subir hasta lo detectado. */
    adapt(step, now) {
      if (api.choice !== "auto" || now - changedAt < 45000) return false;
      const at = KEYS.indexOf(api.key),
        to = Math.max(0, Math.min(KEYS.indexOf(detected), at + step));
      if (to === at) return false;
      auto = KEYS[to];
      changedAt = now;
      return true;
    },
    describe() {
      const c = api.cfg;
      const parts = [
        "hasta " + c.height + "p",
        c.fps === api.fps ? api.fps + " FPS" : "límite " + api.fps + " FPS",
        c.shadow ? "sombras reales" : "sombras simples",
        c.post ? "brillos de neón" : "sin posproceso",
        c.fog >= 1 ? "vista larga" : c.fog >= 0.9 ? "vista media" : "vista corta",
      ];
      return (api.choice === "auto" ? "Automático: usando " + c.name : c.name) + " · " + parts.join(" · ") + ".";
    },
  };
  return api;
})();
