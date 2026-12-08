/* Ciudad Neón · HUD: reloj, estado, avisos temporales, guía contextual y vibración.
   Los valores (vida, dinero, etc.) los sigue escribiendo el núcleo; aquí solo se presentan. */
const HUD = (() => {
  const PREF = "cn_ui";
  let prefs = { vib: 1 };
  try {
    prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PREF) || "{}"));
  } catch (e) {}

  let lastKey = "",
    lastMoney = null,
    lastOrbs = null,
    lastKills = null,
    wasSession = false;

  /* muestra un dato unos segundos y lo vuelve a guardar */
  const timers = {};
  function flash(el, ms) {
    el.classList.add("show");
    clearTimeout(timers[el.id]);
    timers[el.id] = setTimeout(() => el.classList.remove("show"), ms || 3500);
  }

  function clock() {
    const hours = (tod * 24 + 8) % 24,
      h = Math.floor(hours),
      m = Math.floor(((hours - h) * 60) / 10) * 10;
    $("clockt").textContent = String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
    ICON.set($("sky"), WX.cur === "storm" ? "storm" : WX.cur === "rain" ? "rain" : tod < 0.54 ? "sun" : "moon");
  }

  function status() {
    const mode = PS.heli ? "heli" : inBoat ? "boat" : inCar ? (inCar.moto ? "moto" : "car") : cur === HANDS ? "hands" : WP[cur].ic;
    ICON.set($("wicon"), mode);
    // la tarjeta solo ocupa sitio cuando dice algo útil
    $("weapon").classList.toggle("idle", cur === HANDS || !!(PS.heli || inBoat || inCar));
    // la estamina se desvanece cuando está llena
    $("fatiga").classList.toggle("full", $("stn").textContent === "100" && !tired);
    const key = cur + ":" + OWN.map(Number).join("");
    if (key === lastKey) return;
    lastKey = key;
    $("slots").innerHTML = WORDER.map(
      (w) => '<i class="' + (OWN[w] ? "own" : "") + (w === cur ? " cur" : "") + '"></i>',
    ).join("");
  }

  function counters() {
    if (lastOrbs !== null && orbN !== lastOrbs) flash($("orbs"));
    lastOrbs = orbN;
    if (lastKills !== null && kills > lastKills) flash($("kl"));
    lastKills = kills;
  }

  /* la guía del núcleo marca con ⁣ las acciones disponibles; el botón correspondiente late */
  function prompts() {
    const empty = $("help").classList.contains("empty"),
      tip = empty ? "" : $("tip").textContent,
      act = tip.startsWith("⁣") || /Toca /.test(tip);
    $("help").classList.toggle("act", act);
    $("bcar").classList.toggle("prompt", act && tip.includes("Toca " + CONTEXT.useLabel()));
    $("bmission").classList.toggle("prompt", !!CONTEXT.act());
    $("bjump").classList.toggle("prompt", act && tip.includes("SALTO: subir"));
  }

  function moneyDelta() {
    const now = Math.round(money);
    if (lastMoney !== null && wasSession && now !== lastMoney) {
      const d = $("delta");
      d.textContent = (now > lastMoney ? "+$" : "−$") + Math.abs(now - lastMoney);
      d.className = "";
      void d.offsetWidth;
      d.className = now > lastMoney ? "up" : "down";
    }
    lastMoney = now;
    wasSession = APP.session && !APP.inMenu;
  }

  function vibrate(ms) {
    if (prefs.vib && navigator.vibrate) navigator.vibrate(ms);
  }
  function label() {
    $("cfgvib").textContent = "Vibración: " + (prefs.vib ? "Sí" : "No");
  }
  $("cfgvib").addEventListener("click", () => {
    prefs.vib = prefs.vib ? 0 : 1;
    try {
      localStorage.setItem(PREF, JSON.stringify(prefs));
    } catch (e) {}
    label();
    vibrate(20);
  });
  label();

  setInterval(() => {
    if (APP.inMenu) {
      lastMoney = lastOrbs = lastKills = null;
      return;
    }
    clock();
    status();
    counters();
    prompts();
    moneyDelta();
  }, 200);

  // la tarjeta de arma también sirve para cambiar de arma en pantalla táctil
  $("weapon").addEventListener("pointerdown", (e) => {
    if (!document.body.classList.contains("tc")) return;
    e.preventDefault();
    e.stopPropagation();
    cycleWeapon(1);
    vibrate(8);
  });

  return { vibrate, refresh: () => (clock(), status()) };
})();
