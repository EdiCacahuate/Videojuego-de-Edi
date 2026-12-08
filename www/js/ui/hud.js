/* Ciudad Neón · HUD: reloj, icono de estado, inventario, aviso de dinero y vibración.
   Los valores (vida, dinero, etc.) los sigue escribiendo el núcleo; aquí solo se presentan. */
const HUD = (() => {
  const PREF = "cn_ui";
  let prefs = { vib: 1 };
  try {
    prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PREF) || "{}"));
  } catch (e) {}

  let lastKey = "",
    lastMoney = null,
    wasSession = false;

  function clock() {
    const hours = (tod * 24 + 8) % 24,
      h = Math.floor(hours),
      m = Math.floor(((hours - h) * 60) / 10) * 10;
    const period = tod < 0.42 ? "DÍA" : tod < 0.54 ? "ATARDECER" : tod < 0.89 ? "NOCHE" : "AMANECER";
    const sky = WX.cur === "storm" ? "tormenta" : WX.cur === "rain" ? "lluvia" : tod < 0.54 ? "sol" : "luna";
    $("clockt").textContent = String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
    $("clockp").textContent = period;
    $("clock").dataset.sky = sky;
  }

  function status() {
    const mode = PS.heli ? "heli" : inBoat ? "boat" : inCar ? (inCar.moto ? "moto" : "car") : cur === HANDS ? "hands" : cur === 0 ? "pistol" : "gun";
    $("wicon").dataset.mode = mode;
    const key = cur + ":" + OWN.map(Number).join("");
    if (key === lastKey) return;
    lastKey = key;
    $("slots").innerHTML = WORDER.map(
      (w) => '<i class="' + (OWN[w] ? "own" : "") + (w === cur ? " cur" : "") + '"></i>',
    ).join("");
  }

  /* la guía contextual del núcleo señala qué botón usar */
  function prompts() {
    const tip = $("help").classList.contains("empty") ? "" : $("tip").textContent;
    const act = /^(👉|⬆)/.test(tip) || /Toca (SUBIR|MISIÓN)/.test(tip);
    $("help").classList.toggle("act", act);
    $("bcar").classList.toggle("prompt", act && tip.includes("SUBIR"));
    $("bmission").classList.toggle("prompt", act && tip.includes("MISIÓN"));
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
      lastMoney = null;
      return;
    }
    clock();
    status();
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
