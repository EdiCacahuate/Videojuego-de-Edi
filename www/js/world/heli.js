/* Ciudad Neón · el helicóptero de la azotea como objetivo de exploración.
   Bloqueado hasta reunir tres llaves de vuelo (mirador de la laguna, sombrillas y rueda de la fortuna).
   Las pistas están en el mundo: panel del helipuerto, mecánico, cartel y letreros.
   Guardado v:7 sin cambios de formato: llaves en PROG.col y desbloqueo en PROG.unlock. */
const HELIQ = (() => {
  const GOLD = 0xffd33d,
    SHUT = 0xff3355,
    READY = 0x35e07a,
    BOUNCE_UMBRELLA = 8,
    HIGH_Y = 6.6; // solo el rebote manteniendo saltar sube tanto
  const keys = [
    { id: "heli_a", hint: "La copiloto se fue a ver el agua con catalejo… y volvió sin su llave." },
    { id: "heli_b", hint: "El piloto presume que en la playa se vuela sin motor. Algo allí rebota: hazlo con ganas." },
    { id: "heli_c", hint: "Al jefe le gusta ver la ciudad dando vueltas. Perdió la suya en lo más alto." },
  ];
  const info = { keys, mechanic: null, panel: null };
  let built = false,
    sig = "",
    turn = -1,
    mech = null,
    lock = null,
    clamps = null,
    panel = null,
    sayT = 0;

  const count = () => keys.filter((k) => PROG.col[k.id]).length;
  /* quien ya voló o pasó el capítulo del helicóptero antes de existir el candado lo conserva */
  const veteran = () => PROG.story > 4 || (PROG.stats.heli > 0 && !SAVE.cheated);
  const open = () => !!PROG.unlock.heli || CHEAT.on || veteran();

  UNL.heli = {
    n: "Helicóptero",
    k: "heli",
    get how() {
      return "Llaves de vuelo " + count() + "/3. Al pie del helipuerto saben algo";
    },
  };

  /* ---------- diálogo breve en la columna de avisos ---------- */
  const box = document.createElement("div");
  box.id = "say";
  box.innerHTML = "<b></b><span></span>";
  $("feed").appendChild(box);
  function say(who, text, ms = 6000) {
    box.firstChild.textContent = who;
    box.lastChild.textContent = text;
    box.classList.add("on");
    sayT = ms / 1000;
  }
  function hush() {
    sayT = 0;
    box.classList.remove("on");
  }

  function free() {
    if (!unlock("heli")) return;
    SOUND.reward(3);
    say("Radio del helipuerto", count() === 3 ? "¡Las tres llaves! El panel está en verde: sube a la azotea." : "Tu licencia de vuelo sigue vigente. El helicóptero es tuyo.");
  }

  function talk() {
    if (open()) {
      say("Beto, el mecánico", "El pájaro ya responde. Sube por la escalera y vuela con calma.");
      return;
    }
    const missing = keys.filter((k) => !PROG.col[k.id]);
    if (turn < 0) {
      turn = 0;
      say("Beto, el mecánico", "¿Viste el candado de arriba? Sin las tres llaves de vuelo no arranca. La tripulación las perdió de paseo. Pregúntame otra vez.", 7000);
    } else say("Beto, el mecánico", missing[turn++ % missing.length].hint, 7000);
    sfx([520, 660]);
  }

  function refuse() {
    const left = 3 - count();
    say("Panel de vuelo", (left === 1 ? "Falta 1 llave de vuelo." : "Faltan " + left + " llaves de vuelo.") + " Una nota pegada dice: «Beto sabe. Abajo, junto a la escalera».");
    tone(150, 90, 0.22, "square", 0.06);
  }

  /* ---------- carteles dibujados ---------- */
  function sign(w, h, color) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = Math.round((256 * h) / w);
    const g = c.getContext("2d"),
      tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.draw = (lines, accent = color) => {
      g.fillStyle = "#150a2b";
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = accent;
      g.lineWidth = 8;
      g.strokeRect(4, 4, c.width - 8, c.height - 8);
      g.textAlign = "center";
      g.textBaseline = "middle";
      const step = (c.height - 20) / lines.length;
      lines.forEach((text, i) => {
        let size = Math.min(34, step * 0.8);
        do g.font = "900 " + size + "px sans-serif";
        while (g.measureText(text).width > c.width - 28 && --size > 10);
        g.fillStyle = i ? "#ffffff" : accent;
        g.fillText(text, c.width / 2, 10 + step * (i + 0.5));
      });
      tex.needsUpdate = true;
    };
    return mesh;
  }

  /* letrero con poste y las dos caras legibles */
  function post(x, y, z, face, w, h, color, lines) {
    const g = new THREE.Group(),
      pole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), new THREE.MeshBasicMaterial({ color: 0x55507a }));
    pole.position.y = 0.75;
    g.add(pole);
    const front = sign(w, h, color),
      back = sign(w, h, color);
    front.position.set(0, 1.5 + h / 2, 0.07);
    back.position.set(0, 1.5 + h / 2, -0.07);
    back.rotation.y = Math.PI;
    front.draw(lines);
    back.draw(lines);
    g.add(front, back);
    g.position.set(x, y, z);
    g.rotation.y = face;
    scene.add(g);
    RELIEF.solid(x - 0.12, x + 0.12, z - 0.12, z + 0.12, y + 1.5 + h);
    g.faces = [front, back];
    return g;
  }

  function keyModel(item) {
    const g = new THREE.Group(),
      gold = new THREE.MeshBasicMaterial({ color: GOLD });
    const part = (geo, x, y) => {
      const m = new THREE.Mesh(geo, gold);
      m.position.set(x, y, 0);
      g.add(m);
    };
    part(new THREE.TorusGeometry(0.3, 0.09, 8, 18), 0, 0.38);
    part(new THREE.BoxGeometry(0.13, 0.8, 0.13), 0, -0.3);
    part(new THREE.BoxGeometry(0.28, 0.11, 0.11), 0.18, -0.46);
    part(new THREE.BoxGeometry(0.22, 0.11, 0.11), 0.15, -0.66);
    g.position.set(item.x, item.y, item.z);
    scene.add(g);
    item.g = g;
    item.glow = beacon(item.x, item.y - 1.6, item.z, GOLD, 3.6);
  }

  /* candado flotante y trabas en los patines: se ve a simple vista que está cerrado */
  function padlock() {
    const red = new THREE.MeshBasicMaterial({ color: SHUT }),
      dark = new THREE.MeshBasicMaterial({ color: 0x1a0d22 }),
      yellow = new THREE.MeshBasicMaterial({ color: GOLD });
    lock = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.34), red),
      shackle = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.11, 8, 16, Math.PI), red),
      hole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.36), dark);
    shackle.position.y = 0.45;
    hole.position.y = -0.05;
    lock.add(body, shackle, hole);
    HELI.g.add(lock);
    clamps = new THREE.Group();
    for (const z of [-0.9, 1.2]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 0.3), yellow);
      bar.position.set(0, 0.26, z);
      clamps.add(bar);
      for (const x of [-1.52, -0.5, 0.5, 1.52]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.32), dark);
        stripe.position.set(x, 0.26, z);
        clamps.add(stripe);
      }
    }
    HELI.g.add(clamps);
  }

  function mechanic() {
    const x = 7.7,
      z = 81.15;
    mech = human(0xe8761f, 0x2b3550);
    mech.position.set(x, 0, z);
    mech.userData.aR.rotation.x = 0;
    RELIEF.solid(x - 0.28, x + 0.28, z - 0.28, z + 0.28, 1.9);
    info.mechanic = { x, z };
    // cartel pegado a la fachada, detrás de él
    const ad = sign(3.1, 1.7, "#ffd33d");
    ad.position.set(x + 0.2, 3.1, 80.56);
    ad.draw(["SE BUSCAN", "3 llaves de vuelo", "Informes aquí abajo"]);
    scene.add(ad);
    SEAT.spots.push({ x, y: 0, z: z + 0.7, r: 2.2, label: "HABLAR", tip: "Pulsa F para hablar con el mecánico", use: talk });
  }

  function build() {
    padlock();
    mechanic();
    // panel de vuelo junto a la llegada de la escalera
    panel = post(HB.x - 3.3, HB.top, HB.z + 7.2, 0, 2.2, 1.25, "#ff3355", ["VUELO BLOQUEADO"]);
    info.panel = { x: panel.position.x, z: panel.position.z };

    keys[0].x = LAGOON.look.x + 1.9;
    keys[0].z = LAGOON.look.z + 0.4;
    keys[0].y = LAGOON.H + 1.2;
    const u = UMBRELLAS[BOUNCE_UMBRELLA];
    keys[1].x = u.x;
    keys[1].z = u.z;
    keys[1].y = 8.2;
    [keys[2].x, keys[2].z] = WHEEL.world(0, 1.5);
    keys[2].y = WHEEL.seatTop + 0.9;
    for (const item of keys) keyModel(item);

    post(u.x - 4.4, 0, u.z - 3.6, 0, 2.6, 1.3, "#45fff0", ["¡OJO!", "Estas sombrillas rebotan", "Con ganas, aún más"]);
    const [wx, wz] = WHEEL.world(6.4, 6.2);
    post(wx, 0, wz, LAG.wa, 2.6, 1.3, "#ff4fd8", ["RUEDA NEÓN", "Desde arriba se ve todo", "hasta lo que otros perdieron"]);
    built = true;
    sig = "";
  }

  function paint() {
    const done = open(),
      now = done + "|" + count();
    if (now === sig) return;
    sig = now;
    lock.visible = clamps.visible = !done;
    HELI.beam.material.color.setHex(done ? READY : SHUT);
    const color = done ? "#35e07a" : "#ff3355",
      lines = done ? ["LISTO PARA VOLAR", "Buen viaje"] : ["VUELO BLOQUEADO", "Llaves " + count() + " de 3", "Pregunta abajo"];
    for (const f of panel.faces) f.draw(lines, color);
  }

  function take(item) {
    PROG.col[item.id] = 1;
    item.g.visible = item.glow.visible = false;
    const n = count();
    note("Llave de vuelo", n + " de 3 para el helicóptero", "#ffd33d", 0);
    SOUND.reward(1);
    if (n === 3) free();
    autoSoon();
  }

  /* cada llave se consigue a su manera */
  function reached(item, i, p, flat) {
    if (i === 0) return flat < 1.6 && Math.abs((p.y || 0) + 1.1 - item.y) < 1.5;
    if (i === 1) return !inCar && !inBoat && flat < 3.2 && p.y >= HIGH_Y && p.y < 11;
    const ride = WHEEL.ride;
    if (ride && ride.stage === "ride") return p.y > WHEEL.seatTop - 0.4;
    return flat < 2 && Math.abs((p.y || 0) + 1.1 - item.y) < 1.6; // con la mochila cohete
  }

  function tick(dt) {
    paint();
    const p = pp(),
      done = open();
    for (let i = 0; i < keys.length; i++) {
      const item = keys[i],
        flat = Math.hypot(item.x - p.x, item.z - p.z),
        show = !done && !PS.pk && !PROG.col[item.id] && flat < 130;
      item.g.visible = item.glow.visible = show;
      if (!show) continue;
      item.g.rotation.y += 1.6 * dt;
      if (hp > 0 && reached(item, i, p, flat)) take(item);
    }
    if (!done) {
      lock.position.y = 4.5 + Math.sin(tm * 2) * 0.18;
      lock.rotation.y += 1.1 * dt;
    }
    const m = info.mechanic,
      dx = p.x - m.x,
      dz = p.z - m.z,
      close = Math.hypot(dx, dz);
    mech.visible = Math.hypot(m.x - cam.position.x, m.z - cam.position.z) < 120;
    mech.rotation.y = close < 6 && (p.y || 0) < 3 ? Math.atan2(dx, dz) : 0;
    if (sayT > 0 && (sayT -= dt) <= 0) hush();
  }

  const baseBoard = boardHeli;
  boardHeli = function () {
    if (open()) return baseBoard.apply(this, arguments);
    refuse();
  };
  const baseCheck = checkUnlocks;
  checkUnlocks = function () {
    baseCheck.apply(this, arguments);
    if (!PROG.unlock.heli && (count() === 3 || veteran())) free();
  };
  const baseReset = hardReset;
  hardReset = function () {
    turn = -1;
    sig = "";
    hush();
    return baseReset.apply(this, arguments);
  };
  const baseDeath = startDeath;
  startDeath = function () {
    hush();
    return baseDeath.apply(this, arguments);
  };
  const baseUpdate = update;
  update = function (dt) {
    baseUpdate.apply(this, arguments);
    if (!built) return;
    tick(dt);
    if (!heliNear() || open() || inCar || inBoat) return;
    let text = "Pulsa F para revisar el panel del helicóptero";
    if (document.body.classList.contains("tc")) text = touchTip(text);
    if (PAD.on && PAD.last) text = padTip(text);
    $("tip").textContent = text;
    $("help").className = "hud" + (hideHelp ? " nk" : "");
  };

  /* el capítulo que pide volar explica por qué todavía no se puede */
  const chapter = STORY[4],
    baseSteps = chapter.steps;
  chapter.steps = function () {
    const steps = baseSteps.apply(this, arguments),
      first = steps[0],
      normal = first.txt;
    Object.defineProperty(first, "txt", {
      configurable: true,
      enumerable: true,
      get: () => (open() ? normal : "El helicóptero está bloqueado: pregunta al pie del helipuerto"),
    });
    return steps;
  };

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    build();
  };

  return { info, open, count, talk };
})();
