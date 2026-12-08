/* Ciudad Neón · controles táctiles.
   Traduce toques a las mismas entradas que usa el teclado (k, TJ y funciones del núcleo).
   La posición y el tamaño viven en css/touch.css: se pueden rediseñar sin tocar este archivo.
   Contrato con el HTML: data-h = tecla mantenida · data-a = acción · data-k = atajo. */
(() => {
  const joy = $("joy"),
    knob = joy.firstElementChild,
    drawer = $("tutil");
  const held = new Map(); // botón -> función que lo suelta
  let joyId = null;

  /* --- joystick --- */
  function joyMove(e) {
    const r = joy.getBoundingClientRect(),
      radius = r.width * 0.375;
    let x = (e.clientX - r.left - r.width / 2) / radius,
      y = (e.clientY - r.top - r.height / 2) / radius;
    const d = Math.hypot(x, y);
    if (d > 1) {
      x /= d;
      y /= d;
    }
    TJ.x = x;
    TJ.y = y;
    const travel = r.width * 0.3;
    knob.style.transform = "translate(" + travel * x + "px," + travel * y + "px)";
  }
  function joyEnd() {
    joyId = null;
    TJ.x = TJ.y = 0;
    knob.style.transform = "";
  }
  joy.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    joyId = e.pointerId;
    joy.setPointerCapture(joyId);
    joyMove(e);
  });
  joy.addEventListener("pointermove", (e) => {
    if (e.pointerId === joyId) joyMove(e);
  });
  for (const type of ["pointerup", "pointercancel"])
    joy.addEventListener(type, (e) => {
      if (e.pointerId === joyId) joyEnd();
    });

  /* --- botones --- */
  const ACTIONS = {
    jump() {
      k.Space = true;
      queueJump();
    },
    car: () => toggleCar(),
    mission: () => tryMission(),
    weapon: () => cycleWeapon(1),
    aim() {
      if (!armed()) return msg("✋ Manos vacías: toca ARMA para sacar una", 1600);
      if (aimAllowed()) {
        AIM.tch = !AIM.tch;
        aimUpdate(0);
      }
    },
    mute: () => toggleMute(),
    menu: () => APP.toMenu(),
  };

  function release(btn) {
    const fn = held.get(btn);
    if (fn) {
      held.delete(btn);
      fn();
    }
  }
  function releaseAll() {
    for (const btn of [...held.keys()]) release(btn);
    joyEnd();
  }

  for (const btn of document.querySelectorAll("#tb button, #tdrawer button")) {
    const { h: key, a: action, k: shortcut } = btn.dataset;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      HUD.vibrate(key === "KeyC" ? 14 : 8);
      // "aim" es interruptor: su estado "on" lo pinta el núcleo
      if (action !== "aim") btn.classList.add("on");
      held.set(btn, () => {
        if (action !== "aim") btn.classList.remove("on");
        if (key) k[key] = false;
        if (action === "jump") k.Space = false;
      });
      if (key) {
        k[key] = true;
        if (key === "KeyC") fire();
      }
      if (shortcut === "KeyN") nextPhase();
      if (action) ACTIONS[action]();
      if (btn.closest("#tdrawer")) setDrawer(false);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
      btn.addEventListener(type, () => release(btn));
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* --- grupo de utilidades --- */
  let timer = 0;
  function setDrawer(open) {
    drawer.classList.toggle("open", open);
    $("bmore").setAttribute("aria-expanded", String(open));
    clearTimeout(timer);
    if (open) timer = setTimeout(() => setDrawer(false), 5000);
  }
  $("bmore").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDrawer(!drawer.classList.contains("open"));
  });
  $("c").addEventListener("pointerdown", () => setDrawer(false));

  /* --- contexto: a pie / vehículo --- */
  let inVehicle = false;
  setInterval(() => {
    const now = !!(inCar || inBoat || PS.heli);
    if (now === inVehicle) return;
    inVehicle = now;
    // los botones que se ocultan no deben quedarse presionados
    for (const id of ["bfire", "bweapon"]) release($(id));
    document.body.classList.toggle("veh", now);
  }, 120);

  APP.onChange(() => {
    releaseAll();
    setDrawer(false);
  });
  addEventListener("blur", releaseAll);
})();
