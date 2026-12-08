/* Ciudad Neón · arranque (se carga al final) */
ATMOS = true;
applyStyle();
Math.random = RAND0; // el mundo ya se generó con semilla fija
applyChar(PROG.cos.eq);
setHelp(false); // la lista de teclas se abre con H
APP.toMenu();
requestAnimationFrame(loop);
window.CN_BOOTED = true;
requestAnimationFrame(() => $("boot").remove());

/* modelos y vestido de la ciudad: el menú se ve mientras tanto */
ASSETS.start()
  .then(() => (document.fonts ? document.fonts.load("900 40px Orbitron").catch(() => {}) : null))
  .then(() => CITY.build())
  .then(() => ENTITIES.init())
  .catch((e) => console.error("[arranque]", e))
  .finally(() => {
    APP.ready = true;
    APP.refreshMenu();
    MENU_SCENE.enter();
  });
