/* Ciudad Neón · menú principal (solo interfaz; las reglas viven en state.js y save.js) */
(() => {
  let pending = null; // acción que espera confirmación

  function ask(text, action) {
    pending = action;
    $("mctext").textContent = text;
    $("menu").classList.add("confirm");
  }
  function cancel() {
    pending = null;
    $("menu").classList.remove("confirm");
  }

  function refresh() {
    cancel();
    const slot = newestSlot();
    $("mresume").hidden = !APP.session;
    $("mcontinue").hidden = !slot;
    $("minfo").textContent = slot ? slotInfo(readSlot(slot)) : "";
    $("menu").classList.toggle("loading", !APP.ready);
    $("mnote").textContent = "";
    $("cfgclose").innerHTML = APP.inMenu
      ? "<b>Volver al menú</b>"
      : "<b>Volver al juego</b>";
  }

  function wipe() {
    const w = $("wipe");
    w.className = "";
    void w.offsetWidth;
    w.className = "on";
  }

  function continueGame() {
    const slot = newestSlot();
    if (!slot) return refresh();
    wipe();
    APP.play();
    if (!loadGame(slot)) {
      // save.js ya reinició el mundo: no queda una partida válida en memoria
      APP.session = false;
      APP.toMenu();
      $("mnote").textContent = "No se pudo cargar la partida guardada";
    }
  }

  function startNew() {
    wipe();
    APP.play();
    newGame();
    msg(
      document.body.classList.contains("tc")
        ? "Playa de frente · toca el minimapa para planear tu ruta"
        : "La playa está de frente (norte) · Tab: mapa · O: ajustes",
      5000,
    );
  }

  const click = (id, fn) =>
    $(id).addEventListener("click", () => {
      if (!APP.ready) return;
      gesture = true; // permite iniciar el audio
      HUD.vibrate(10);
      $(id).blur();
      fn();
      if (id === "mno") SOUND.ui("back");
      else if (id !== "cfgmenu") SOUND.ui("ok");
    });

  click("mresume", () => {
    wipe();
    APP.play();
  });
  click("mcontinue", () =>
    APP.session
      ? ask(
          "Cargar el guardado descarta lo que no hayas guardado de la partida actual.",
          continueGame,
        )
      : continueGame(),
  );
  click("mnew", () =>
    APP.session || newestSlot()
      ? ask(
          "Una partida nueva irá reemplazando el autoguardado. El guardado manual se conserva.",
          startNew,
        )
      : startNew(),
  );
  click("mchar", () => {
    openWard();
    if (!WARD.on) return;
    WARD.tab = "ropa"; // desde el menú siempre se empieza por el personaje
    WARD.msg = "";
    wardShow();
    wardUI();
  });
  click("msettings", () => openCfg());
  click("mno", cancel);
  click("myes", () => {
    const action = pending;
    cancel();
    if (action) action();
  });
  click("cfgmenu", () => APP.toMenu());

  addEventListener("keydown", (e) => {
    if (APP.inMenu && !cfgOpen && e.code === "Escape") cancel();
  });

  APP.onChange(refresh);
  APP.refreshMenu = refresh;
})();
