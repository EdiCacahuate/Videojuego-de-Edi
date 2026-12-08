/* Ciudad Neón · estados de la aplicación.
   Único dueño de la pregunta "¿en qué pantalla estamos?".
   Estados: "menu" | "playing" | "map" | "settings" | "dead".
   map, settings y dead los sigue manejando core.js; aquí solo se leen. */
const APP = {
  inMenu: false, // el menú principal está en pantalla
  session: false, // hay una partida en curso en memoria
  _subs: [],
  _cam: null,
  _drawn: 0,

  get state() {
    if (cfgOpen) return "settings";
    if (this.inMenu) return "menu";
    if (mapOpen) return "map";
    return DEATH.on ? "dead" : "playing";
  },

  onChange(fn) {
    this._subs.push(fn);
  },
  _emit() {
    document.body.classList.toggle("in-menu", this.inMenu);
    for (const fn of this._subs) fn(this);
  },

  /* Suelta teclas, joystick, arrastre y mando para que nada quede "pegado". */
  releaseInputs() {
    for (const key in k) k[key] = false;
    TJ.x = TJ.y = 0;
    drag = null;
    pin = null;
    PS.buf = 0;
    if (inBoat) inBoat.hop = false;
    aimClear();
    padRelease();
  },

  /* Pasa al menú principal. La partida en memoria se conserva (Reanudar). */
  toMenu() {
    if (this.inMenu || DEATH.on || hp <= 0) return false;
    if (this.session) autoSave(); // respeta el ajuste de autoguardado, el tutorial y los trucos
    closeCfg();
    closeMap();
    this.releaseInputs();
    this._cam = this.session
      ? { p: cam.position.clone(), q: cam.quaternion.clone() }
      : null;
    this.inMenu = true;
    this._drawn = 0;
    if (ac && ac.state === "running") ac.suspend();
    this._emit();
    return true;
  },

  /* Entra (o vuelve) al juego. */
  play() {
    if (this._cam) {
      cam.position.copy(this._cam.p);
      cam.quaternion.copy(this._cam.q);
      this._cam = null;
    }
    this.inMenu = false;
    this.session = true;
    this.releaseInputs();
    last = performance.now();
    if (ac && !document.hidden) ac.resume();
    this._emit();
  },

  /* Fondo del menú: la ciudad quieta con un giro lento, ~20 fps. */
  menuFrame(now) {
    if (now - this._drawn < 50) return;
    this._drawn = now;
    const a = now * 0.00004;
    cam.position.set(START.x + 34 * Math.sin(a), 16, START.z + 34 * Math.cos(a));
    cam.lookAt(START.x, 5, START.z);
    renderFrame();
  },
};
