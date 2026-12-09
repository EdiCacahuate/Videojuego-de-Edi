/* Ciudad Neón · sensación de peso del vehículo del jugador.
   1) Suspensión visible: la carrocería se clava al frenar, se sienta al acelerar, se inclina
      en las curvas y responde a los cambios del suelo. Solo mueve `body`; las ruedas y la
      física no cambian.
   2) Ayuda en el aire: si sueltas el volante con el giro casi completo, el coche termina de
      alinearse para poder caer derecho.
   Las motos ya se inclinan con su propio sistema y no usan la suspensión. */
const RIDE = (() => {
  const CFG = {
    pitch: 0.0034, // radianes por m/s² de aceleración o frenada
    roll: 0.0024, // radianes por m/s² de aceleración lateral
    maxPitch: 0.06,
    maxRoll: 0.075,
    heave: 0.11, // recorrido vertical máximo (m)
    assist: 1.2, // hasta cuántos radianes fuera del giro completo se ayuda
    ease: 3.5,
  };
  // [rigidez, amortiguación, cuánto se mueve]
  const TUNE = { van: [55, 9, 1.35], sport: [140, 17, 0.7], taxi: [90, 11, 1], sedan: [90, 11, 1] };
  const info = { assists: 0, pitch: 0, roll: 0 };

  const clampTo = (v, max) => Math.max(-max, Math.min(max, v));

  function suspension(car, dt, driven) {
    const [stiff, damp, soft] = TUNE[car.ty] || TUNE.sedan,
      s = car.susp || (car.susp = { p: 0, pv: 0, r: 0, rv: 0, y: 0, yv: 0, vf: car.vf || 0, h: car.h, af: 0, al: 0, gv: car.gv || 0 }),
      grounded = carH(car) <= 0.12;
    // aceleraciones suavizadas: un choque no debe volcar la carrocería
    const af = driven && grounded ? clampTo(((car.vf || 0) - s.vf) / dt, 30) : 0,
      al = driven && grounded ? clampTo((wrap(car.h - s.h) / dt) * (car.vf || 0), 32) : 0;
    s.af += (af - s.af) * Math.min(1, 12 * dt);
    s.al += (al - s.al) * Math.min(1, 12 * dt);
    // un cambio brusco de pendiente empuja la carrocería hacia abajo o hacia arriba
    const bump = grounded ? clampTo((car.gv || 0) - s.gv, 6) : 0;
    s.yv -= bump * 0.13;
    s.vf = car.vf || 0;
    s.h = car.h;
    s.gv = car.gv || 0;

    const spring = (x, v, target) => {
      v += ((target - x) * stiff - v * damp) * dt;
      return [x + v * dt, v];
    };
    [s.p, s.pv] = spring(s.p, s.pv, clampTo(-s.af * CFG.pitch * soft, CFG.maxPitch));
    [s.r, s.rv] = spring(s.r, s.rv, clampTo(s.al * CFG.roll * soft, CFG.maxRoll));
    [s.y, s.yv] = spring(s.y, s.yv, 0);
    s.y = clampTo(s.y, CFG.heave);

    car.body.rotation.x = s.p;
    car.body.rotation.z += s.r; // drive() la acaba de fijar con la sacudida de choque
    car.body.position.y = (car.squash ? car.body.position.y : 0) + s.y;
    info.pitch = s.p;
    info.roll = s.r;

    if (!driven && Math.abs(s.p) + Math.abs(s.r) + Math.abs(s.y) + Math.abs(s.pv) + Math.abs(s.rv) < 0.004) {
      car.body.rotation.x = car.body.rotation.z = car.body.position.y = 0;
      car.susp = null;
    }
  }

  function airAssist(car, dt) {
    if (!car.stunt || !car.spun || carH(car) <= 0.35) return;
    if (Math.abs(axis()[0]) > 0.15) return; // todavía está girando
    const target = Math.round(car.spin / (Math.PI * 2)) * Math.PI * 2,
      diff = target - car.spin;
    if (Math.abs(diff) > CFG.assist || Math.abs(diff) < 0.01) return;
    car.spin += diff * Math.min(1, CFG.ease * dt);
    car.spinV *= Math.exp(-8 * dt);
    car.g.rotation.y = car.h + car.spin;
    info.assists++;
  }

  const baseDrive = drive;
  drive = function (car, thr, st, hb, dt) {
    baseDrive.apply(this, arguments);
    if (!(dt > 0)) return;
    const mine = car === inCar;
    if (mine) airAssist(car, dt);
    if (!car.moto && !car.dead && (mine || car.susp)) suspension(car, dt, mine);
  };

  return { info };
})();
