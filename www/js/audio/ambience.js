/* Ciudad Neón · sonido del entorno: murmullo de ciudad, interiores, aves y grillos,
   tráfico cercano con posición estéreo, puertas e interfaz. Todo sintetizado. */
const SOUND = (() => {
  let beds = null,
    voices = null,
    nextOne = 0,
    place = null,
    ride = null,
    slow = 0;

  function loop(type, freq, q) {
    const s = noiseLoop(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f);
    f.connect(g);
    g.connect(AG);
    return { f, g };
  }
  function build() {
    beds = { traffic: loop("lowpass", 190, 0.7), air: loop("bandpass", 700, 0.4), room: loop("lowpass", 130, 1.4) };
    voices = [0, 1, 2].map(() => {
      const o = ac.createOscillator(),
        f = ac.createBiquadFilter(),
        g = ac.createGain(),
        p = ac.createStereoPanner ? ac.createStereoPanner() : null;
      o.type = "sawtooth";
      o.frequency.value = 55;
      f.type = "lowpass";
      f.frequency.value = 340;
      g.gain.value = 0;
      o.connect(f);
      f.connect(g);
      if (p) {
        g.connect(p);
        p.connect(AG);
      } else g.connect(AG);
      o.start();
      return { o, f, g, p, car: null };
    });
  }

  /* posición de un punto del mundo respecto a la cámara: [paneo, atenuación] */
  function locate(x, z, range) {
    const dx = x - cam.position.x,
      dz = z - cam.position.z,
      d = Math.hypot(dx, dz);
    const pan = d > 1 ? 0.85 * clamp(-(dx * Math.cos(camA) - dz * Math.sin(camA)) / d, -1, 1) : 0;
    const near = Math.max(0, 1 - d / range);
    return [pan, near * near];
  }

  function traffic(now) {
    const p = pp();
    const close = [];
    for (const car of cars) {
      if (car === inCar || car.dead || !(Math.abs(car.sp) > 2.5)) continue;
      const d = Math.hypot(car.g.position.x - p.x, car.g.position.z - p.z);
      if (d < 36) close.push([d, car]);
    }
    close.sort((a, b) => a[0] - b[0]);
    voices.forEach((v, i) => {
      const entry = !curInt && !PS.pk && close[i];
      if (!entry) {
        v.g.gain.setTargetAtTime(0, now, 0.2);
        return;
      }
      const car = entry[1],
        [pan, near] = locate(car.g.position.x, car.g.position.z, 38),
        speed = Math.abs(car.sp),
        moto = car.moto || car.ty === "moto";
      v.o.frequency.setTargetAtTime((moto ? 82 : 46) + speed * (moto ? 4.5 : 2.6), now, 0.12);
      v.f.frequency.setTargetAtTime(220 + speed * 22, now, 0.15);
      v.g.gain.setTargetAtTime(near * (0.018 + Math.min(0.03, speed * 0.0016)), now, 0.15);
      if (v.p) v.p.pan.setTargetAtTime(pan, now, 0.1);
    });
  }

  /* sonidos sueltos que dan vida a cada lugar */
  function oneShot() {
    const key = curInt || PS.pk ? String(PLACE.key()) : null,
      pan = Math.random() * 1.6 - 0.8,
      p = pp();
    if (key) {
      if (key.includes("arcade")) {
        const f = 400 + 900 * Math.random();
        tone(f, f * (Math.random() < 0.5 ? 1.5 : 0.7), 0.09, "square", 0.012, pan);
        later(110, () => tone(f * 1.26, f * 1.26, 0.07, "square", 0.01, pan));
      } else if (key.includes("oficina")) {
        for (let i = 0; i < 5; i++) later(i * (70 + 60 * Math.random()), () => noise(0.018, 2600, 0.018, "bandpass", 3, 0, pan));
      } else if (key.includes("tienda")) tone(1180, 1180, 0.14, "sine", 0.01, pan);
      else if (key.includes("taller") || key.includes("almacen")) tone(320 + 500 * Math.random(), 120, 0.1, "triangle", 0.02, pan);
      return 2 + 5 * Math.random();
    }
    if (WX.k > 0.3) return 6;
    if (beachZone(p.x, p.z)) {
      // gaviotas
      tone(1250, 880, 0.22, "triangle", 0.018, pan);
      later(260, () => tone(1180, 760, 0.28, "triangle", 0.013, pan));
      return 4 + 7 * Math.random();
    }
    if (night > 0.45) {
      // grillos
      for (let i = 0; i < 4; i++) later(i * 55, () => tone(4300, 4200, 0.032, "sine", 0.006, pan));
      if (Math.random() < 0.12) sfxFarHorn(pan);
      return 0.7 + 1.8 * Math.random();
    }
    const base = 2400 + 1400 * Math.random();
    const n = 2 + Math.floor(3 * Math.random());
    for (let i = 0; i < n; i++) later(i * 120, () => tone(base, base * (1.15 + 0.3 * Math.random()), 0.07, "sine", 0.01, pan));
    if (Math.random() < 0.18) sfxFarHorn(-pan);
    return 2.5 + 5 * Math.random();
  }
  function sfxFarHorn(pan) {
    tone(262, 258, 0.3, "square", 0.007, pan);
    tone(330, 325, 0.3, "square", 0.005, pan);
  }

  function door() {
    noise(0.09, 420, 0.12, "lowpass", 1, 160);
    tone(120, 60, 0.1, "sine", 0.08);
    later(120, () => noise(0.04, 2200, 0.05, "bandpass", 4));
  }
  function carDoor() {
    noise(0.07, 700, 0.11, "lowpass", 1, 220);
    tone(95, 55, 0.09, "triangle", 0.09);
  }

  /* se llama ~25 veces por segundo desde audioTick() */
  function tick() {
    if (!ac || ac.state !== "running") return;
    if (!beds) build();
    const now = ac.currentTime,
      paused = APP.inMenu || cfgOpen || mapOpen || DEATH.on || hp <= 0;
    if (paused) {
      for (const bed of Object.values(beds)) bed.g.gain.setTargetAtTime(0, now, 0.1);
      for (const v of voices) v.g.gain.setTargetAtTime(0, now, 0.1);
      return;
    }
    const inside = !!(curInt || PS.pk),
      where = inside ? String(PLACE.key()) : "calle",
      vehicle = inCar || inBoat || null;
    if (place !== null && (where === "calle") !== (place === "calle")) door();
    place = where;
    if (vehicle !== ride && (vehicle ? !PS.heli : true) && ride !== undefined) {
      if (ride !== null || vehicle !== null) carDoor();
    }
    ride = vehicle;
    if (++slow % 3) return;
    const p = pp(),
      high = Math.min(1, Math.max(0, p.y / 40)),
      sea = beachZone(p.x, p.z) ? 0.45 : 1;
    beds.traffic.g.gain.setTargetAtTime(inside ? 0 : 0.05 * (1 - 0.7 * high) * (1 - 0.35 * night) * sea, now, 0.8);
    beds.air.g.gain.setTargetAtTime(inside ? 0 : 0.006 + 0.03 * high, now, 0.8);
    beds.room.g.gain.setTargetAtTime(inside ? 0.035 : 0, now, 0.4);
    traffic(now);
    if (now > nextOne) nextOne = now + oneShot();
  }

  return {
    tick,
    locate,
    /* premio: más notas cuanto mayor (1 bronce, 2 plata, 3 oro) */
    reward(level) {
      const notes = [523, 659, 784, 1047, 1319, 1568].slice(0, 2 + level);
      arp(notes, 85, 0.22, "triangle", 0.07);
      later(85 * notes.length, () => noise(0.4, 6500, 0.025 + 0.008 * level, "highpass"));
    },
    ui(kind) {
      if (kind === "back") tone(660, 440, 0.06, "square", 0.02);
      else if (kind === "no") {
        tone(190, 170, 0.09, "square", 0.04);
        later(110, () => tone(150, 130, 0.12, "square", 0.04));
      } else if (kind === "ok") {
        tone(784, 790, 0.05, "square", 0.025);
        later(60, () => tone(1175, 1180, 0.08, "square", 0.025));
      } else sfxUI();
    },
  };
})();
