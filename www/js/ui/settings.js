/* Ciudad Neón · pestañas de Ajustes y controles que no vive en el núcleo
   (sensibilidad con barra, disparar tocando). Reutiliza STY.sens/asens y saveCfg(). */
const SETTINGS = (() => {
  const tabs = [...document.querySelectorAll("#cfg [data-tab]")];

  function show(name) {
    for (const b of tabs) b.classList.toggle("sel", b.dataset.tab === name);
    for (const s of document.querySelectorAll("#cfg [data-page]")) s.hidden = s.dataset.page !== name;
    document.querySelector("#cfg .cbody").scrollTop = 0;
    if (name === "sonido") {
      gesture = true;
      audio();
    }
    MIXER.sync();
  }

  const SLIDERS = [
    ["rsens", "osens", "sens"],
    ["rasens", "oasens", "asens"],
  ];
  const VOLUMES = [
    ["rvol", "ovol", "vol"],
    ["rvm", "ovm", "vm"],
    ["rvs", "ovs", "vs"],
  ];
  function sync() {
    for (const [range, out, key] of SLIDERS) {
      const value = STY[key] || 1;
      let best = 0;
      SENS.forEach((v, i) => {
        if (Math.abs(v - value) < Math.abs(SENS[best] - value)) best = i;
      });
      $(range).value = best;
      $(out).textContent = Math.round(value * 100) + " %";
    }
    $("cfgtap").textContent = "Tocar para disparar: " + (LAYOUT.state.tapFire ? "Sí" : "No");
    for (const [range, out, key] of VOLUMES) {
      $(range).value = Math.round(STY[key] * 10);
      $(out).textContent = Math.round(STY[key] * 100) + " %";
    }
    $("cfgmute").textContent = STY.mute ? "Activar sonido" : "Silenciar todo";
    $("cfgmute").classList.toggle("sel", !!STY.mute);
    $("musnote").textContent = MUSIC.title ? "Sonando: " + MUSIC.title : "La música cambia según lo que ocurre: paseo, al manejar, interiores, retos, acción y persecución.";
  }
  for (const [range, , key] of SLIDERS)
    $(range).addEventListener("input", (e) => {
      STY[key] = SENS[+e.target.value];
      saveCfg();
      sync();
    });
  // con mando, "A" sobre una barra avanza un paso (el núcleo llama a click())
  for (const [range] of SLIDERS)
    $(range).addEventListener("click", (e) => {
      if (e.isTrusted) return;
      const el = $(range);
      el.value = (+el.value + 1) % SENS.length;
      el.dispatchEvent(new Event("input"));
    });
  for (const [range, , key] of VOLUMES) {
    const el = $(range);
    el.addEventListener("input", () => {
      gesture = true;
      audio();
      MIXER.set(key, +el.value / 10);
      sync();
    });
    // al soltar la barra de efectos o general se oye una muestra con el nivel nuevo
    if (key !== "vm") el.addEventListener("change", () => sfxPickup("cash"));
    el.addEventListener("click", (e) => {
      if (e.isTrusted) return;
      el.value = (+el.value + 1) % 11;
      el.dispatchEvent(new Event("input"));
    });
  }
  $("cfgmute").addEventListener("click", () => {
    gesture = true;
    audio();
    MIXER.toggle();
    sync();
  });
  $("cfgtest").addEventListener("click", () => {
    gesture = true;
    audio();
    SOUND.reward(3);
  });
  $("cfgclose").addEventListener("click", () => SOUND.ui("back"));
  $("cfgtap").addEventListener("click", () => {
    LAYOUT.set({ tapFire: !LAYOUT.state.tapFire });
    sync();
  });
  for (const b of tabs)
    b.addEventListener("click", () => {
      sfxUI();
      show(b.dataset.tab);
    });

  /* al abrir: en partida se empieza por Partida (guardar a mano); desde el menú, por Controles */
  new MutationObserver(() => {
    const open = $("cfg").classList.contains("on");
    if (open && !SETTINGS.open) {
      show(APP.inMenu ? "controles" : "juego");
      sync();
    }
    if (!open) EDITOR.close();
    SETTINGS.open = open;
  }).observe($("cfg"), { attributes: true, attributeFilter: ["class"] });

  ICON.fill();
  show("juego");
  return { open: false, show, sync };
})();
