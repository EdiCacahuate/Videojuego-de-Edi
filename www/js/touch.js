/* Ciudad Neón · controles táctiles contextuales.
   Traduce toques a las mismas entradas que usa el teclado (k, TJ y funciones del núcleo).
   Qué se ve depende de la situación; dónde se ve lo decide ui/layout.js.
   Contrato con el HTML: data-h = tecla mantenida · data-a = acción · data-k = atajo. */

/* Situación actual y a qué sirve cada botón. La usan también las pistas del núcleo. */
const CONTEXT = (() => {
  function mode() {
    if (SEAT.cur) return "seat";
    if (PS.heli) return "heli";
    if (inCar) return inCar.moto ? "moto" : "car";
    if (inBoat) return "boat";
    if (PS.lad) return "climb";
    if (PS.hang) return "hang";
    if (PS.swim) return "swim";
    return "foot";
  }
  const dist = (o) => Math.hypot(o.x - player.position.x, o.z - player.position.z);

  /* mismo orden de prioridad que toggleCar() */
  function use() {
    if (hp <= 0) return null;
    if (SEAT.cur || PS.heli || inCar || inBoat) return "SALIR";
    if (PS.lad) return "SOLTAR";
    if (PS.pk) return PS.pk.R.exits.some((e) => dist(e) < 3.4) ? "SALIR" : null;
    if (PS.climb || PS.hang) return null;
    const spot = SEAT.near();
    if (spot) return spot.label;
    if (heliNear()) return HELIQ.open() ? "SUBIR" : "REVISAR";
    if (!PS.swim && PS.gr && ladTop(player.position)) return "BAJAR";
    let car = 1e9;
    if (!PS.swim)
      for (const c of cars)
        if (!c.dead && Math.abs(c.g.position.y - player.position.y) <= 2.2) car = Math.min(car, dist(c.g.position));
    if (!PS.swim && car > 3.8 && nearDoor(2.3)) return "ENTRAR";
    if (nearBoat(player.position)) return "SUBIR";
    return !PS.swim && car < 6.5 ? "SUBIR" : null;
  }

  /* mismo orden que tryMission() */
  function act() {
    if (hp <= 0 || SEAT.cur) return null;
    if (nearSpot()) return "USAR";
    const p = pp();
    if ((p.y || 0) < -0.7) return null;
    const near = (m) => Math.hypot(m.x - p.x, m.z - p.z) < 5;
    if (SH.some(near)) return "TIENDA";
    if (mis || PS.pk || ACTS.busy()) return null;
    if (ACTS.nearest()) return "RETO";
    if (PROG.story < STORY.length && near(STM)) return "MISIÓN";
    return MK.some(near) ? "MISIÓN" : null;
  }

  return { mode, use, act, useLabel: () => use() || "SUBIR", actLabel: () => act() || "MISIÓN" };
})();

const TOUCH = (() => {
  const joy = $("joy"),
    knob = joy.firstElementChild,
    drawer = $("tutil");
  const ids = ["bfire", "bjump", "bsprint", "taim", "bcar", "bweapon", "bholster", "breload", "bmission", "bwheel"];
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
    reload: () => AMMO.reload(),
    holster() {
      aimClear();
      setWeapon(HANDS);
    },
    aim() {
      if (!armed()) return;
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
    let drag = null;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      HUD.vibrate(key === "KeyC" ? 14 : 8);
      // desde disparar y apuntar también se puede mover la mira
      if (btn.id === "bfire" || btn.id === "taim") drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      // "aim" es interruptor: su estado "on" lo pinta el núcleo
      if (action !== "aim") btn.classList.add("on");
      held.set(btn, () => {
        drag = null;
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
    btn.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      camLook(0.006 * -(e.clientX - drag.x), 0.0042 * (e.clientY - drag.y));
      drag.x = e.clientX;
      drag.y = e.clientY;
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
      btn.addEventListener(type, () => release(btn));
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* --- grupo de utilidades --- */
  let timer = 0;
  function setDrawer(open) {
    drawer.classList.toggle("open", open);
    document.body.classList.toggle("drawer", open);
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

  /* --- contexto --- */
  /* [icono, etiqueta] */
  function face(id, mode, useL, actL) {
    const ride = mode === "car" || mode === "moto";
    switch (id) {
      case "bfire":
        return ["fire", "FUEGO"];
      case "taim":
        return ["aim", "APUNTAR"];
      case "bweapon":
        return ["swap", "ARMA"];
      case "bholster":
        return ["holster", "GUARDAR"];
      case "bwheel":
        return ["wheelie", "CABALLITO"];
      case "breload":
        return ["reload", "RECARGAR"];
      case "bjump":
        if (mode === "heli") return ["up", "SUBIR"];
        if (ride) return ["drift", "DERRAPE"];
        if (mode === "hang") return ["up", "TREPAR"];
        return mode === "climb" ? ["down", "SOLTAR"] : ["jump", "SALTO"];
      case "bsprint":
        if (mode === "heli") return ["down", "BAJAR"];
        if (ride) return ["nitro", "NITRO"];
        if (mode === "boat") return ["nitro", "TURBO"];
        return mode === "swim" ? ["swim", "NADAR"] : ["sprint", "SPRINT"];
      case "bcar": {
        const icons = { SALIR: "exit", ENTRAR: "enter", BAJAR: "ladder", SOLTAR: "ladder", SENTARSE: "use", ACOSTARSE: "use", HABLAR: "use", REVISAR: "lock" };
        return [icons[useL] || "car", useL || "SUBIR"];
      }
      case "bmission":
        return [actL === "TIENDA" ? "bag" : actL === "USAR" ? "use" : "flag", actL || "MISIÓN"];
    }
  }

  let signature = "",
    group = "foot";
  function refresh(force) {
    const mode = CONTEXT.mode(),
      ride = mode === "car" || mode === "moto" || mode === "boat" || mode === "heli";
    const weapons = WORDER.some((w) => w !== HANDS && OWN[w]),
      canFight = !ride && mode !== "climb" && mode !== "hang" && mode !== "seat" && !PLACE.safe();
    group = ride ? "ride" : canFight && armed() ? "armed" : "foot";
    const useL = CONTEXT.use(),
      actL = CONTEXT.act();
    const next = [mode, group, weapons, canFight, useL, actL].join("|");
    if (next === signature && !force) return;
    signature = next;
    document.body.classList.toggle("veh", ride);
    document.body.dataset.mode = mode;
    const show = {
      bjump: mode !== "seat",
      bwheel: mode === "moto",
      bsprint: mode !== "seat",
      bfire: group === "armed",
      taim: group === "armed",
      bholster: group === "armed",
      breload: group === "armed",
      bweapon: canFight && weapons,
      bcar: !!useL,
      bmission: !!actL,
    };
    for (const id of ids) {
      const btn = $(id),
        c = LAYOUT.get(group, id),
        visible = show[id] && c && !c.hide;
      // un botón que se oculta no debe quedarse presionado
      if (!visible) release(btn);
      btn.hidden = !visible;
      if (!c) continue;
      LAYOUT.place(btn, c);
      const [icon, label] = face(id, mode, useL, actL);
      ICON.set(btn.firstElementChild, icon);
      btn.lastElementChild.textContent = label;
      btn.setAttribute("aria-label", label);
    }
    const j = LAYOUT.get(group, "joy");
    joy.hidden = j.hide;
    if (j.hide) joyEnd();
    LAYOUT.place(joy, j);
    knob.style.width = knob.style.height = knob.style.left = knob.style.top = "";
    $("tb").classList.toggle("nolabels", !LAYOUT.state.labels);
  }

  setInterval(() => {
    if (APP.inMenu) return;
    refresh();
    // el botón de recargar se atenúa si el cargador está lleno y gira mientras recarga
    $("breload").classList.toggle("dim", !AMMO.reloading() && AMMO.full(cur));
    $("breload").classList.toggle("busy", AMMO.reloading());
  }, 100);
  LAYOUT.onChange(() => refresh(true));
  addEventListener("resize", () => refresh(true));
  APP.onChange(() => {
    releaseAll();
    setDrawer(false);
    refresh(true);
  });
  addEventListener("blur", releaseAll);
  return { refresh, releaseAll, face };
})();
