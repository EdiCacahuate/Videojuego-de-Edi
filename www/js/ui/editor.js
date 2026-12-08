/* Ciudad Neón · editor de controles.
   Trabaja con copias de muestra (no con los botones del juego), así que editar nunca dispara
   acciones. Todo cambio se aplica y se guarda al momento. */
const EDITOR = (() => {
  const root = $("hudedit"),
    stage = $("hestage");
  let group = "foot",
    selected = null,
    drag = null;

  const SAMPLE = { foot: ["foot", "SUBIR", "MISIÓN"], armed: ["foot", "SUBIR", "MISIÓN"], ride: ["car", "SALIR", "MISIÓN"] };

  function draw() {
    const st = LAYOUT.state;
    stage.textContent = "";
    for (const id of LAYOUT.ids(group)) {
      const c = LAYOUT.get(group, id);
      const el = document.createElement("div");
      el.className = "heb" + (id === "joy" ? " joy" : "") + (id === selected ? " sel" : "") + (c.hide ? " off" : "");
      el.dataset.id = id;
      if (id !== "joy") {
        const [mode, use, act] = SAMPLE[group],
          [icon, label] = TOUCH.face(id, mode, use, act);
        el.innerHTML = ICON(icon) + (st.labels ? "<span>" + label + "</span>" : "");
      } else el.innerHTML = "<b></b>";
      LAYOUT.place(el, c);
      if (c.hide) el.style.opacity = 0.25;
      stage.appendChild(el);
    }
    for (const b of root.querySelectorAll("[data-profile]")) b.classList.toggle("sel", b.dataset.profile === st.profile);
    for (const b of root.querySelectorAll("[data-group]")) b.classList.toggle("sel", b.dataset.group === group);
    $("helefty").classList.toggle("sel", st.lefty);
    $("helabels").classList.toggle("sel", st.labels);
    $("heall").value = Math.round(st.opacity * 100);
    const c = selected && LAYOUT.get(group, selected);
    root.classList.toggle("has-sel", !!c);
    $("hename").textContent = c ? LAYOUT.NAMES[selected] : "Toca un control para ajustarlo";
    if (!c) return;
    $("hesize").value = Math.round(c.s);
    $("heopacity").value = Math.round(c.o * 100);
    $("hehide").textContent = c.hide ? "Mostrar" : "Ocultar";
  }

  stage.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".heb");
    if (!el) {
      selected = null;
      return draw();
    }
    e.preventDefault();
    selected = el.dataset.id;
    const r = el.getBoundingClientRect();
    drag = { id: e.pointerId, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, x: e.clientX, y: e.clientY, moved: false };
    stage.setPointerCapture(e.pointerId);
    draw();
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.moved = true;
    const sc = LAYOUT.screen(),
      cx = e.clientX - drag.dx,
      cy = e.clientY - drag.dy,
      side = cx > sc.w / 2 ? "r" : "l";
    const x = (side === "r" ? sc.w - sc.r - cx : cx - sc.l) / sc.k,
      y = (sc.h - sc.b - cy) / sc.k;
    LAYOUT.edit(group, selected, { side, x: Math.round(Math.max(0, x)), y: Math.round(Math.max(0, y)) });
    draw();
  });
  for (const type of ["pointerup", "pointercancel"]) stage.addEventListener(type, () => (drag = null));

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    sfxUI();
    if (b.dataset.profile) LAYOUT.setProfile(b.dataset.profile);
    else if (b.dataset.group) {
      group = b.dataset.group;
      selected = null;
    } else if (b.id === "helefty") LAYOUT.set({ lefty: !LAYOUT.state.lefty });
    else if (b.id === "helabels") LAYOUT.set({ labels: !LAYOUT.state.labels });
    else if (b.id === "hereset") {
      LAYOUT.reset();
      selected = null;
    } else if (b.id === "hehide" && selected) LAYOUT.edit(group, selected, { hide: !LAYOUT.get(group, selected).hide });
    else if (b.id === "hedone") return close();
    else if (b.id === "hefold") root.classList.toggle("folded");
    draw();
  });
  $("hesize").addEventListener("input", (e) => {
    if (selected) LAYOUT.edit(group, selected, { s: +e.target.value });
    draw();
  });
  $("heopacity").addEventListener("input", (e) => {
    if (selected) LAYOUT.edit(group, selected, { o: e.target.value / 100 });
    draw();
  });
  $("heall").addEventListener("input", (e) => {
    LAYOUT.set({ opacity: e.target.value / 100 });
    draw();
  });
  root.addEventListener("pointerdown", (e) => e.stopPropagation());

  function open() {
    group = APP.session && (inCar || inBoat || PS.heli) ? "ride" : APP.session && armed() ? "armed" : "foot";
    selected = null;
    root.classList.add("on");
    root.classList.remove("folded");
    document.body.classList.add("editing");
    draw();
  }
  function close() {
    root.classList.remove("on");
    document.body.classList.remove("editing");
    drag = null;
  }
  addEventListener("resize", () => root.classList.contains("on") && draw());
  $("cfgedit").addEventListener("click", open);
  return { open, close, get isOpen() { return root.classList.contains("on"); } };
})();
