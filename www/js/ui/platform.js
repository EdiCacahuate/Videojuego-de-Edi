/* Ciudad Neón · plataforma y forma de control.
   PLATFORM.input: "touch" | "keys" | "pad". Se decide al arrancar y cambia con el uso real.
   Clases en body: tc (táctil, la usa el núcleo), kb (teclado y ratón), pad (la pone el núcleo). */
const PLATFORM = (() => {
  const ua = navigator.userAgent || "",
    native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()),
    mobile = native || /Android|iPhone|iPad|iPod|Mobile/i.test(ua),
    touchOnly = navigator.maxTouchPoints > 0 && !matchMedia("(any-pointer:fine)").matches;
  const listeners = [];
  const api = {
    native,
    mobile: mobile || touchOnly,
    input: mobile || touchOnly ? "touch" : "keys",
    onChange: (fn) => listeners.push(fn),
  };

  function set(input) {
    const body = document.body.classList;
    body.toggle("tc", input === "touch");
    body.toggle("kb", input === "keys");
    if (api.input === input) return;
    api.input = input;
    for (const fn of listeners) fn(input);
  }
  document.body.classList.toggle("tc", api.input === "touch");
  document.body.classList.toggle("kb", api.input === "keys");

  addEventListener("pointerdown", (e) => set(e.pointerType === "mouse" && !api.mobile ? "keys" : "touch"), true);
  addEventListener(
    "keydown",
    (e) => {
      // el botón "atrás" y el teclado en pantalla de Android no cuentan como teclado físico
      if (!api.mobile || /^(Key|Digit|Arrow|Space|Shift)/.test(e.code)) set("keys");
    },
    true,
  );
  addEventListener("gamepadconnected", () => set("pad"));
  addEventListener("gamepaddisconnected", () => set(api.mobile ? "touch" : "keys"));
  return api;
})();
