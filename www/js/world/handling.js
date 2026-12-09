/* Ciudad Neón · manejo: turbo por derrape y caballito.
   Derrape: DERRAPE + girar. El coche se desliza sin perder velocidad y las chispas cambian
   de color al cargarse (azul, naranja, rosa). Al soltar sale disparado.
   Caballito (solo motos): mantener CABALLITO. Corre un poco más y paga si aguantas, pero
   gira peor, un choque te tira antes y si te pasas la moto se va de espaldas.
   drive() consulta drift() y aquí se mueve lo que se ve. */
const KART = (() => {
  const CFG = {
    start: 9, // velocidad mínima para empezar a derrapar
    keep: 6,
    levels: [0.7, 1.7, 2.9], // segundos de carga de cada nivel
    time: [0, 0.7, 1.2, 1.9], // duración del turbo
    kick: [0, 1.5, 3, 4.5],
    wheelieMax: 5, // segundos antes de irse de espaldas
    wheelieAngle: 0.62,
  };
  const COLORS = [0xdfe8ff, 0x45fff0, 0xff9a1f, 0xff4fd8],
    NAMES = ["", "¡Turbo!", "¡Súper turbo!", "¡Ultra turbo!"];
  const info = { drifts: 0, boosts: [0, 0, 0, 0], wheelies: 0, best: 0, falls: 0 };
  let sparks3 = null,
    sparkHost = null;

  const level = (charge) => CFG.levels.filter((t) => charge >= t).length;

  function cancel(car) {
    car.drifting = false;
    car.charge = 0;
  }

  /* lo llama drive() cada fotograma con el vehículo del jugador. Devuelve si está derrapando */
  function drift(car, steer, brake, forward, air, dt) {
    if (car.boostT > 0) car.boostT -= dt;
    if (car.dead || hp <= 0) {
      cancel(car);
      return false;
    }
    if (!car.drifting) {
      if (!brake || air || forward < CFG.start || Math.abs(steer) < 0.3) return false;
      car.drifting = true;
      car.driftDir = Math.sign(steer);
      car.charge = 0;
      car.driftLevel = 0;
      info.drifts++;
    }
    if (!brake) {
      // soltar: se cobra lo cargado
      const n = level(car.charge);
      cancel(car);
      if (n) release(car, n);
      return false;
    }
    if (!air && forward < CFG.keep) {
      cancel(car);
      return false;
    }
    if (!air) car.charge += dt * (0.8 + 0.4 * Math.max(0, steer * car.driftDir));
    const n = level(car.charge);
    if (n > car.driftLevel) {
      car.driftLevel = n;
      tone(520 + n * 190, 780 + n * 240, 0.12, "square", 0.04);
      HUD.vibrate(12);
    }
    car.driftLevel = n;
    return true;
  }

  function release(car, n) {
    car.boostT = CFG.time[n];
    car.vx += Math.sin(car.h) * CFG.kick[n];
    car.vz += Math.cos(car.h) * CFG.kick[n];
    info.boosts[n]++;
    const p = car.g.position;
    flt(NAMES[n], p.x, p.y + 3.4, p.z, "#" + COLORS[n].toString(16).padStart(6, "0"));
    sfx([300 + n * 90, 600 + n * 160, 900 + n * 220]);
    shake = Math.max(shake, 0.1 + n * 0.08);
    HUD.vibrate(20 + n * 10);
  }

  /* ---------- chispas en las ruedas traseras ---------- */
  function build() {
    const group = new THREE.Group(),
      geo = new THREE.TetrahedronGeometry(0.09),
      mat = new THREE.MeshBasicMaterial({ color: COLORS[0], fog: false });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.userData.noLod = true;
      group.add(m);
    }
    group.userData.mat = mat;
    return group;
  }
  function showSparks(car) {
    const on = car && car.drifting && carH(car) <= 0.15;
    if (!on) {
      if (sparkHost) {
        sparkHost.g.remove(sparks3);
        sparkHost = null;
      }
      return;
    }
    if (!sparks3) sparks3 = build();
    if (sparkHost !== car) {
      car.g.add(sparks3);
      sparkHost = car;
    }
    const n = car.driftLevel || 0,
      size = 0.7 + n * 0.28;
    sparks3.userData.mat.color.setHex(COLORS[n]);
    sparks3.children.forEach((m, i) => {
      const side = car.moto ? 0 : i % 2 ? 0.95 : -0.95,
        back = Math.random();
      m.position.set(side + (Math.random() - 0.5) * 0.5, 0.15 + back * 0.7 * size, (car.moto ? -1.15 : -1.55) - back * size);
      m.rotation.set(-0.3 - back * 0.5, (side ? Math.sign(side) : i % 2 ? 1 : -1) * -0.18, back * 6);
      // alargadas hacia atrás: se leen como chispas y no como confeti
      const s = size * (1 - back * 0.7);
      m.scale.set(s * 0.55, s * 0.55, s * 2.1);
    });
  }

  /* ---------- caballito ---------- */
  const wants = () => !!k.KeyV;

  function wheelie(car, dt) {
    const mine = car === inCar && hp > 0 && !car.dead;
    if (car.wheelieCool > 0) car.wheelieCool -= dt;
    const forward = car.vx * Math.sin(car.h) + car.vz * Math.cos(car.h),
      up = mine && wants() && !(car.wheelieCool > 0) && forward > 3 && carH(car) <= 0.15;
    car.wh = clamp((car.wh || 0) + (up ? 3.2 : -4.5) * dt, 0, 1);
    if (up && car.wh > 0.6) {
      if (!car.whT) info.wheelies++;
      car.whT = (car.whT || 0) + dt;
      info.best = Math.max(info.best, car.whT);
      if (car.whT > CFG.wheelieMax) {
        // te pasaste: cae de golpe y pierde velocidad
        car.whT = 0;
        car.wheelieCool = 1.2;
        car.vx *= 0.55;
        car.vz *= 0.55;
        car.sh = Math.max(car.sh, 1.4);
        shake = Math.max(shake, 0.4);
        info.falls++;
        msg("¡Casi te vas de espaldas! Suelta antes", 1800);
      }
    } else if (!up && car.whT) {
      const held = car.whT;
      car.whT = 0;
      const p = car.g.position;
      dust(p.x + Math.sin(car.h), p.y, p.z + Math.cos(car.h), 5, 2);
      // solo paga un caballito aguantado y bien bajado
      if (mine && held >= 1.2 && !car.wheelieCool)
        STUNTS.trick("wheelie", "Caballito " + held.toFixed(1) + " s", held * 28, held * 4, p.x, p.z);
    }
  }

  /* gira la carrocería sobre la rueda trasera, que se queda apoyada */
  function lift(car) {
    const t = car.wh || 0;
    if (!t && !car.lifted) return;
    const a = -CFG.wheelieAngle * t * t * (3 - 2 * t),
      py = 0.5,
      pz = -0.96;
    car.body.rotation.x = a;
    const squash = car.squash ? car.body.position.y - (car.liftY || 0) : 0;
    car.liftY = py - (py * Math.cos(a) - pz * Math.sin(a));
    car.body.position.y = squash + car.liftY;
    car.body.position.z = pz - (py * Math.sin(a) + pz * Math.cos(a));
    car.lifted = t > 0;
    if (!t) {
      car.body.rotation.x = car.body.position.z = car.liftY = 0;
      car.body.position.y = squash;
    }
  }

  const baseMoto = motoUpdate;
  motoUpdate = function (dt) {
    baseMoto.apply(this, arguments);
    for (const car of cars) {
      if (!car.moto) continue;
      if (car === inCar || car.wh || car.whT) wheelie(car, dt);
      lift(car);
    }
  };

  /* en caballito basta un golpe menor para salir volando */
  const baseCrash = crash;
  crash = function (car, force, x, z) {
    if (car === inCar && car.drifting && force > 6) cancel(car);
    if (car.moto && car === inCar && (car.wh || 0) > 0.5 && force > 8 && force <= 13 && !stuntSafe(car) && !CHEAT.on) {
      const dir = (car.vf || 0) < 0 ? -1 : 1;
      car.ejectV = force;
      car.ejX = Math.sin(car.h) * dir;
      car.ejZ = Math.cos(car.h) * dir;
    }
    return baseCrash.apply(this, arguments);
  };

  const baseUpdate = update;
  update = function () {
    const out = baseUpdate.apply(this, arguments);
    // al bajarse, nada queda a medias
    for (const car of cars) if (car !== inCar && (car.drifting || car.boostT > 0)) ((car.boostT = 0), cancel(car));
    showSparks(inCar);
    return out;
  };

  return { cfg: CFG, info, drift, cancel };
})();
