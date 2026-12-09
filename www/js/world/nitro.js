/* Ciudad Neón · nitro y comportamiento del vehículo en el aire.
   El depósito es la variable `nitro` del núcleo (0-100). Aquí se decide cuándo empuja, cuánto
   gasta y cómo se ve y se oye. El empuje continuo lo aplican drive() y driveBoat() con `nit`. */
const NITRO = (() => {
  const DRAIN = 28, // un depósito lleno dura unos 3.6 s
    REGEN = 5,
    REGEN_UP = 8, // con la mejora "Nitro mejorado"
    DELAY = 1, // segundos sin usarlo antes de que empiece a recargar
    MIN = 6, // no arranca con una gota
    KICK = 2.6, // tirón al activarlo (m/s)
    SURGE = 0.6, // segundos de empuje extra tras encenderlo
    PUSH = 11, // aceleración extra al encender (m/s²), decae hasta cero
    REARM = 1.2; // pulsar a golpecitos no regala tirones

  let active = false,
    spent = false, // se vació con el botón apretado: hay que soltarlo
    wait = 0,
    puffT = 0,
    flames = null,
    host = null,
    surge = 0,
    rearm = 0;

  /* wants: el jugador lo está pidiendo. Devuelve si este fotograma empuja. */
  function step(wants, dt) {
    if (!wants) spent = false;
    const go = wants && !spent && nitro > 0 && (active || nitro >= MIN);
    if (go) {
      nitro = Math.max(0, nitro - DRAIN * dt);
      wait = DELAY;
      if (nitro <= 0) {
        spent = true;
        tone(300, 90, 0.22, "square", 0.04);
      }
    } else if (wait > 0) wait -= dt;
    else if (!wants) nitro = Math.min(100, nitro + (PROG.unlock.nitro ? REGEN_UP : REGEN) * dt);
    return go;
  }

  /* dos llamas en el escape (una en la moto); se crean al usarlas por primera vez */
  function build() {
    const group = new THREE.Group(),
      cone = (r, len, color, opacity) => {
        const g = new THREE.ConeGeometry(r, len, 8, 1, true);
        g.rotateX(-Math.PI / 2);
        g.translate(0, 0, -len / 2);
        return new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        );
      };
    for (let i = 0; i < 2; i++) {
      const jet = new THREE.Group();
      jet.add(cone(0.24, 1.7, 0x2f6bff, 0.75), cone(0.12, 1.0, 0xbffcff, 0.95));
      group.add(jet);
    }
    return group;
  }

  function mount(vehicle) {
    if (!flames) flames = build();
    host = vehicle;
    const [a, b] = flames.children;
    if (vehicle.moto) {
      a.position.set(0.17, 0.55, -1.05);
      b.visible = false;
    } else {
      a.position.set(0.55, 0.55, -2.12);
      b.position.set(-0.55, 0.55, -2.12);
      b.visible = true;
    }
    vehicle.g.add(flames);
  }

  function off() {
    if (flames && flames.parent) flames.parent.remove(flames);
    host = null;
    surge = 0;
    document.body.classList.remove("nitro");
    active = false;
  }

  /* efectos del fotograma. vehicle: coche, moto o lancha del jugador */
  function effects(vehicle, on, dt, boat) {
    if (!on) {
      if (active) {
        noise(0.28, 2600, 0.05, "highpass"); // soplido al soltarlo
        off();
      }
      return;
    }
    if (!active) {
      // arranque: tirón, soplido y una sacudida corta
      const fx = Math.sin(vehicle.h),
        fz = Math.cos(vehicle.h),
        vf = vehicle.vx * fx + vehicle.vz * fz;
      if (!boat && rearm <= 0) {
        surge = SURGE;
        if (vf > 1 && vf < vehicle.mx + 5) {
          vehicle.vx += fx * KICK;
          vehicle.vz += fz * KICK;
        }
        tone(130, 42, 0.32, "sawtooth", 0.07); // golpe grave del encendido
        tone(240, 700, 0.55, "triangle", 0.035); // y la turbina subiendo
      }
      rearm = REARM;
      noise(0.45, 700, 0.2, "bandpass", 1.2, 3200);
      shake = Math.max(shake, surge > 0 ? 0.3 : 0.12);
      HUD.vibrate(surge > 0 ? 35 : 15);
      document.body.classList.add("nitro");
    }
    active = true;
    if (!boat) {
      if (host !== vehicle) mount(vehicle);
      let flare = 0;
      if (surge > 0) {
        flare = surge / SURGE;
        surge -= dt;
        // empuje decreciente: se nota el arranque sin subir la velocidad máxima
        const fx = Math.sin(vehicle.h),
          fz = Math.cos(vehicle.h),
          vf = vehicle.vx * fx + vehicle.vz * fz;
        if (carH(vehicle) <= 0.25 && vf > 1 && vf < vehicle.mx + 7.5) {
          const dv = Math.min(PUSH * flare * dt, vehicle.mx + 7.5 - vf);
          vehicle.vx += fx * dv;
          vehicle.vz += fz * dv;
        }
      }
      const flick = 0.85 + Math.random() * 0.35;
      for (const jet of flames.children) jet.scale.set(1 + flare * 0.7, 1 + flare * 0.7, flick + flare * 1.3);
    }
    puffT -= dt;
    if (puffT <= 0) {
      puffT = 0.11;
      noise(0.17, 1300 + Math.random() * 500, 0.06, "bandpass", 0.8);
    }
  }

  /* en el aire no hay tracción: se conserva la trayectoria y el nitro empuja hacia el morro */
  function air(car, fx, fz, dt) {
    const drag = Math.exp(-0.06 * dt);
    car.vx *= drag;
    car.vz *= drag;
    if (car.nit && car.vx * fx + car.vz * fz < car.mx + 9) {
      car.vx += fx * 6 * dt;
      car.vz += fz * 6 * dt;
    }
  }

  /* al tocar el suelo: la suspensión se hunde y el agarre vuelve poco a poco */
  function landed(car, speed) {
    car.squash = Math.min(0.3, speed * 0.022);
    car.grip = Math.min(car.grip, 3.2);
  }
  function settle(car, dt) {
    if (!car.squash) return;
    car.squashT = (car.squashT || 0) + dt;
    car.squash *= Math.exp(-6 * dt);
    car.body.position.y = -car.squash * Math.cos(car.squashT * 17);
    if (car.squash < 0.008) car.squash = car.squashT = car.body.position.y = 0;
  }

  /* anillo del botón táctil y número junto a la barra */
  let shown = "";
  function hud() {
    const riding = !!(inCar || inBoat),
      value = Math.floor(nitro),
      next = riding + "|" + value;
    if (next === shown) return;
    shown = next;
    const btn = document.getElementById("bsprint");
    btn.style.setProperty("--nitro", value + "%");
    btn.classList.toggle("vacio", riding && value < MIN);
  }

  const baseUpdate = update;
  update = function (dt, rdt) {
    baseUpdate(dt, rdt);
    if (!active && rearm > 0) rearm -= dt;
    if (active && ((!inCar && !inBoat) || hp <= 0)) off();
    if (host && host !== inCar) off();
    hud();
  };
  APP.onChange(off);

  return {
    step,
    effects,
    air,
    landed,
    settle,
    off,
    get active() {
      return active;
    },
  };
})();
