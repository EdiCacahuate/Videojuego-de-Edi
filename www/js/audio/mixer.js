/* Ciudad Neón · mezclador.
   Árbol: efectos (AG, el nodo que ya usaba todo el juego) + música → general → compresor.
   También decide cuándo debe sonar el audio (pausa, mapa, ajustes, app minimizada). */
const MIXER = (() => {
  let master = null,
    music = null;
  const curve = (v) => v * v; // el oído percibe el volumen de forma no lineal

  function apply() {
    if (!master) return;
    const now = ac.currentTime;
    muted = !!STY.mute;
    master.gain.setTargetAtTime(muted ? 0 : curve(STY.vol), now, 0.02);
    AG.gain.setTargetAtTime(curve(STY.vs), now, 0.02);
    music.gain.setTargetAtTime(curve(STY.vm) * 1.55, now, 0.02);
  }

  /* en la pestaña Sonido se oye todo para poder ajustar */
  const preview = () => cfgOpen && !!document.querySelector('#cfg [data-page="sonido"]:not([hidden])');
  const shouldRun = () =>
    !document.hidden && (preview() || (!APP.inMenu && !mapOpen && (!cfgOpen || WARD.on)));

  function sync() {
    if (!ac) return;
    if (shouldRun()) {
      if (ac.state !== "running") ac.resume().catch(() => {});
    } else if (ac.state === "running") ac.suspend().catch(() => {});
  }

  /* un sonido de interfaz despierta el audio en pausa: se vuelve a dormir al terminar */
  let timer = 0;
  function settle() {
    if (timer || shouldRun()) return;
    timer = setTimeout(() => {
      timer = 0;
      sync();
    }, 600);
  }

  document.addEventListener("visibilitychange", sync);
  addEventListener("pagehide", () => ac && ac.suspend().catch(() => {}));
  // tras una llamada u otra interrupción, Android puede dejar el audio detenido: el primer toque lo recupera
  addEventListener("pointerdown", () => ac && ac.state !== "running" && shouldRun() && sync(), true);

  return {
    build(output) {
      master = ac.createGain();
      music = ac.createGain();
      AG.connect(master);
      music.connect(master);
      master.connect(output);
      master.gain.value = STY.mute ? 0 : curve(STY.vol);
      AG.gain.value = curve(STY.vs);
      music.gain.value = curve(STY.vm) * 1.55;
    },
    apply,
    sync,
    settle,
    shouldRun,
    get music() {
      return music;
    },
    get master() {
      return master;
    },
    set(key, value) {
      STY[key] = Math.max(0, Math.min(1, value));
      if (key === "vol" && value > 0) STY.mute = 0;
      apply();
      saveCfg();
    },
    toggle() {
      STY.mute = STY.mute ? 0 : 1;
      muted = !!STY.mute;
      apply();
      saveCfg();
      return !STY.mute;
    },
  };
})();
