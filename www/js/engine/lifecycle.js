/* Ciudad Neón · ciclo de vida en el teléfono.
   - Botón "atrás" de Android: cierra lo que esté encima, luego va al menú y al final minimiza.
   - Salir de la app (llamada, otra app, pantalla apagada): guarda, suelta controles y deja pausa.
   - Si el sistema quita el contexto gráfico, se espera a que vuelva sin perder la partida.
   - Un error en un cuadro no congela el juego; si se repite, se ofrece reiniciar.
   - Registro local de errores (localStorage "cn_log") para el informe técnico. Nada se envía. */
const LIFE = (() => {
  const LOG = "cn_log",
    app = (PLATFORM.native && window.Capacitor.Plugins && window.Capacitor.Plugins.App) || null;
  let lost = false,
    lostTimer = 0,
    burst = 0,
    burstAt = 0,
    gap = 0, // ms entre cuadros dibujados jugando (promedio reciente)
    drawnAt = 0,
    frame = 0;

  /* ---------- registro ---------- */
  const readLog = () => {
    try {
      const list = JSON.parse(localStorage.getItem(LOG) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  };
  function log(what) {
    const text = String((what && (what.stack || what.message)) || what).slice(0, 300),
      list = readLog(),
      last = list[list.length - 1];
    if (last && last.e === text) last.n++;
    else list.push({ t: Date.now(), e: text, n: 1 });
    try {
      localStorage.setItem(LOG, JSON.stringify(list.slice(-8)));
    } catch (e) {}
  }
  addEventListener("error", (e) => log(e.error || e.message));
  addEventListener("unhandledrejection", (e) => log(e.reason));

  /* ---------- aviso del sistema ---------- */
  let held = false; // pusimos SAVE.hold nosotros
  function show(title, text, go, restart) {
    $("syst").textContent = title;
    $("sysp").textContent = text;
    $("sysgo").hidden = !go;
    $("sysre").hidden = !restart;
    $("sys").hidden = false;
  }
  function hide() {
    $("sys").hidden = true;
    if (held) SAVE.hold = held = false;
  }
  $("sysgo").addEventListener("click", () => {
    burst = 0;
    hide();
    last = performance.now();
  });
  $("sysre").addEventListener("click", () => location.reload());

  /* ---------- el bucle no se detiene por un error ---------- */
  const baseLoop = loop;
  loop = function (t) {
    if (lost || !$("sys").hidden) return void requestAnimationFrame(loop);
    try {
      baseLoop(t);
      if (renderer.info.render.frame !== frame) {
        frame = renderer.info.render.frame;
        const dt = t - drawnAt;
        drawnAt = t;
        if (APP.state === "playing" && dt > 0 && dt < 500) gap = gap ? gap * 0.97 + dt * 0.03 : dt;
      }
    } catch (err) {
      log(err);
      console.error("[bucle]", err);
      if (t - burstAt > 4000) {
        burstAt = t;
        burst = 0;
      }
      if (++burst >= 30) {
        // el estado puede estar mal: no se autoguarda encima de la partida buena
        if (!SAVE.hold) SAVE.hold = held = true;
        APP.releaseInputs();
        show(
          "Algo falló",
          "Tu último guardado está a salvo. Reinicia para continuar desde ahí.",
          true,
          true,
        );
      }
      last = t;
      requestAnimationFrame(loop);
    }
  };

  /* ---------- contexto gráfico ---------- */
  c.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); // sin esto el sistema no lo devuelve
    lost = true;
    log("contexto gráfico perdido");
    if (APP.session) autoSave();
    APP.releaseInputs();
    show("Recuperando los gráficos", "Un momento…", false, false);
    lostTimer = setTimeout(
      () => show("No volvieron los gráficos", "Tu partida se guardó. Reinicia el juego.", false, true),
      8000,
    );
  });
  c.addEventListener("webglcontextrestored", () => {
    clearTimeout(lostTimer);
    lost = false;
    hide();
    last = performance.now();
    if (APP.inMenu) MENU_SCENE.enter();
    else if (APP.state === "playing") openCfg(); // vuelve en pausa
  });

  /* ---------- salir y volver ---------- */
  function leave() {
    if (!APP.ready) return;
    if (APP.session) autoSave();
    APP.releaseInputs();
    if (PLATFORM.mobile && APP.session && APP.state === "playing") openCfg();
  }
  function comeBack() {
    last = performance.now();
    MIXER.sync();
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? leave() : comeBack()));

  /* ---------- botón atrás ---------- */
  function back() {
    if (!APP.ready || DEATH.on || !$("sys").hidden) return "nada";
    if (EDITOR.isOpen) return (EDITOR.close(), "editor");
    if (cfgOpen) {
      // desde el menú principal el vestidor se abre directo: atrás lo cierra del todo
      if (WARD.on) return APP.inMenu ? (closeCfg(), "vestidor") : (leaveWard(), refreshCfg(), "vestidor");
      if ($("cfg").classList.contains("prog")) return (showProg(false), "progreso");
      return (closeCfg(), "ajustes");
    }
    if (mapOpen) return (closeMap(), "mapa");
    if (APP.inMenu) {
      if (!$("menu").classList.contains("confirm")) return "salir";
      $("mno").click();
      return "confirmacion";
    }
    return APP.toMenu() ? "menu" : "nada";
  }
  if (app) {
    app.addListener("backButton", () => {
      if (back() === "salir") app.minimizeApp(); // no cierra: al volver sigue donde estaba
    });
    app.addListener("pause", leave);
    app.addListener("resume", comeBack);
  }

  /* las zonas seguras llegan desde Android después de pintar: se recoloca el HUD */
  let insets = "";
  new MutationObserver(() => {
    const now = ["top", "right", "bottom", "left"]
      .map((side) => document.documentElement.style.getPropertyValue("--safe-area-inset-" + side))
      .join();
    if (now === insets) return;
    insets = now;
    dispatchEvent(new Event("resize"));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });

  /* ---------- informe técnico ---------- */
  async function report() {
    let version = "navegador";
    try {
      if (app) {
        const info = await app.getInfo();
        version = info.version + " (" + info.build + ")";
      }
    } catch (e) {}
    const mem = renderer.info.memory;
    return [
      "Ciudad Neón " + version,
      navigator.userAgent,
      "Pantalla " + innerWidth + "x" + innerHeight + " @" + devicePixelRatio,
      "Calidad " + (STY.pro || "auto") + " · límite " + QUALITY.fps + " FPS · jugando " + (gap ? Math.round(1000 / gap) + " FPS" : "sin datos"),
      "Geometrías " + mem.geometries + " · texturas " + mem.textures,
      "Errores: " + (readLog().map((x) => x.n + "× " + x.e).join(" | ") || "ninguno"),
    ].join("\n");
  }
  $("cfgdiag").addEventListener("click", async () => {
    const text = await report();
    try {
      await navigator.clipboard.writeText(text);
      $("diagnote").textContent = "Informe copiado: pégalo en un mensaje.";
    } catch (e) {
      $("diagnote").textContent = text;
    }
  });

  return { back, leave, report, log: readLog, get lost() { return lost; } };
})();
