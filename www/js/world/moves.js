/* Ciudad Neón · movimiento a pie.
   Pensado como un juego de plataformas: la carrera toma impulso, un giro brusco hace
   patinar y los saltos premian el momento en que se pulsan.
     - Salto corto: soltar el botón pronto. Salto normal: mantenerlo.
     - Cadena: volver a saltar justo al caer da un doble y, corriendo, un triple.
     - Lateral: saltar mientras patinas al cambiar de sentido.
     - Pared: saltar otra vez al tocar un muro en el aire.
   El núcleo llama a steer(), takeoff(), air(), wall() y landed(). */
const MOVES = (() => {
  const CFG = {
    walk: 3.1,
    run: 5.8,
    sprint: 9.2,
    accel: 9, // hasta la velocidad de trote
    build: 2.6, // del trote al sprint: se gana poco a poco
    turnSlow: 16, // rad/s que puede girar la carrera
    turnFast: 7,
    skidSpeed: 5.2,
    skidTime: 0.2,
    window: 0.24, // segundos tras caer en los que el salto se encadena
    jump1: 12,
    jump2: 13.4,
    jump3: 15.2,
    chain2: 3, // velocidad mínima para el doble
    chain3: 4.8, // y para el triple
    triple: 10.4,
    side: 14.5,
    sideSpeed: 4.8,
    wallUp: 12.2,
    wallOut: 6.6,
    wallTime: 0.2,
  };
  const info = { jumps: 0, double: 0, triple: 0, side: 0, wall: 0, short: 0, skids: 0 };
  let plain = 0, // saltos sueltos seguidos, para enseñar el truco una vez
    taught = false;

  const speed = () => Math.hypot(PS.vx, PS.vz);

  function clear() {
    PS.chain = 0;
    PS.skid = 0;
    PS.flip = null;
    PS.held = false;
    PS.wallT = PS.lock = -9;
    PS.landT = -9;
    rig.rotation.x = rig.rotation.z = 0;
  }

  /* velocidad horizontal. tilt: cuánto se inclina el joystick (0-1) */
  function steer(dt, tilt, moving, mx, mz, wade) {
    let top = tired ? 3.4 : PS.spr ? CFG.sprint : tilt < 0.6 ? CFG.walk : CFG.run;
    if (boost > 0) top *= 1.22;
    if (wade && PS.gr) top *= 0.7;
    if (AIM.on) top = Math.min(top, 3.9);
    const hs = speed();

    if (!PS.gr) {
      // en el aire se corrige poco y nunca se gana velocidad
      if (moving && tm > PS.lock) {
        const sp = Math.max(hs, 4.6),
          q = Math.min(1, 2.3 * dt);
        PS.vx += (mx * sp - PS.vx) * q;
        PS.vz += (mz * sp - PS.vz) * q;
      }
      return;
    }
    if (tm - PS.landT > CFG.window) PS.chain = 0;

    if (PS.skid > 0) {
      PS.skid -= dt;
      const drag = Math.exp(-9 * dt);
      PS.vx *= drag;
      PS.vz *= drag;
      if (Math.random() < dt * 30) dust(player.position.x, player.position.y, player.position.z, 1, 1.5);
      if (PS.skid <= 0) {
        // sale ya hacia el otro lado
        PS.vx = PS.skidX * 3.5;
        PS.vz = PS.skidZ * 3.5;
      }
      return;
    }
    if (!moving || AIM.on) {
      const q = Math.min(1, (moving ? 13 : 17) * dt);
      PS.vx += ((moving ? mx * top : 0) - PS.vx) * q;
      PS.vz += ((moving ? mz * top : 0) - PS.vz) * q;
      return;
    }
    const want = Math.atan2(mx, mz);
    let dir = hs > 0.4 ? Math.atan2(PS.vx, PS.vz) : want;
    const off = wrap(want - dir);
    if (hs > CFG.skidSpeed && Math.abs(off) > 2.35) {
      PS.skid = CFG.skidTime;
      PS.skidX = mx;
      PS.skidZ = mz;
      info.skids++;
      noise(0.18, 900, 0.07, "bandpass", 1.4);
      return;
    }
    const turn = CFG.turnSlow + (CFG.turnFast - CFG.turnSlow) * clamp((hs - 3) / (CFG.sprint - 3), 0, 1);
    dir += clamp(off, -turn * dt, turn * dt);
    const rate = hs > top ? 6 : hs < CFG.run - 0.3 ? CFG.accel : CFG.build,
      sp = hs + (top - hs) * Math.min(1, rate * dt);
    PS.vx = Math.sin(dir) * sp;
    PS.vz = Math.cos(dir) * sp;
  }

  function shout(text, color) {
    const p = player.position;
    flt(text, p.x, p.y + 3.4, p.z, color);
  }
  function flip(seconds, turns) {
    PS.flip = { at: tm, T: seconds, turns };
  }

  /* decide qué salto sale. Devuelve el gasto de energía y si fue uno grande */
  function takeoff() {
    const hs = speed(),
      since = tm - PS.landT,
      big = boost > 0 ? 1.07 : 1;
    let vy = CFG.jump1,
      cost = 12,
      level = 1,
      kind = "normal";
    info.jumps++;
    if (PS.skid > 0 && !AIM.on) {
      kind = "side";
      vy = CFG.side;
      cost = 14;
      PS.vx = PS.skidX * CFG.sideSpeed;
      PS.vz = PS.skidZ * CFG.sideSpeed;
      face = Math.atan2(PS.skidX, PS.skidZ);
      flip((2 * vy) / 28, -1);
      info.side++;
      shout("¡Salto lateral!", "#45fff0");
    } else if (since < CFG.window && !AIM.on && PS.chain === 1 && hs > CFG.chain2) {
      level = 2;
      vy = CFG.jump2;
      info.double++;
      shout("¡Doble!", "#c6ff3d");
    } else if (since < CFG.window && !AIM.on && PS.chain === 2 && hs > CFG.chain3) {
      level = 3;
      vy = CFG.jump3;
      cost = 16;
      const push = Math.max(hs, CFG.triple) / hs;
      PS.vx *= push;
      PS.vz *= push;
      flip(((2 * vy) / 28) * 0.8, 1);
      info.triple++;
      shout("¡TRIPLE!", "#ffd33d");
      sfx([520, 700, 940, 1250]);
    }
    PS.vy = vy * big;
    PS.chain = level === 3 || kind === "side" ? 0 : level;
    PS.skid = 0;
    PS.held = level === 1 && kind === "normal" && !!k.Space;

    // enseña la cadena una vez, a quien salta corriendo sin descubrirla
    plain = level === 1 && hs > CFG.chain3 ? plain + 1 : 0;
    if (level > 1) taught = true;
    if (!taught && plain >= 5 && !TUT.on) {
      taught = true;
      msg("Truco: salta justo al caer para encadenar saltos más altos", 4200);
    }
    return { cost, big: level === 3 || kind === "side" };
  }

  /* muro tocado en el aire */
  function wall(n) {
    PS.wallX = n.x;
    PS.wallZ = n.z;
    PS.wallT = tm;
  }

  /* cada fotograma en el aire, antes de la gravedad */
  function air() {
    if (PS.held && !k.Space) {
      PS.held = false;
      if (PS.vy > 5 && !PS.pad && !PS.jetOn) {
        PS.vy = 5 + (PS.vy - 5) * 0.45;
        info.short++;
      }
    }
    if (PS.buf <= 0 || !PS.jumped || PS.coy > 0 || PS.pad || PS.jetOn || tired || stamina <= 4) return;
    if (tm - PS.wallT > CFG.wallTime || tm - PS.jt < 0.15) return;
    PS.vy = CFG.wallUp;
    PS.vx = PS.wallX * CFG.wallOut;
    PS.vz = PS.wallZ * CFG.wallOut;
    face = Math.atan2(PS.wallX, PS.wallZ);
    PS.buf = 0;
    PS.jt = tm;
    PS.wallT = -9;
    PS.lock = tm + 0.3; // un instante sin control para despegarse del muro
    PS.regrab = tm + 0.25;
    PS.chain = 0;
    PS.held = false;
    useSt(10);
    sfxJump(true);
    dust(player.position.x - PS.wallX * 0.6, player.position.y + 1, player.position.z - PS.wallZ * 0.6, 6, 2);
    info.wall++;
    shout("¡Pared!", "#ff8cf5");
  }

  function landed() {
    PS.held = false;
    PS.lock = -9;
    if (PS.flip) {
      PS.flip = null;
      rig.rotation.x = 0;
    }
  }

  /* inclinaciones y volteretas; se aplica después de la animación del núcleo */
  function pose(dt) {
    if (PS.flip) {
      const t = clamp((tm - PS.flip.at) / PS.flip.T, 0, 1),
        eased = t * t * (3 - 2 * t);
      rig.rotation.x = eased * Math.PI * 2 * PS.flip.turns;
      if (t >= 1) {
        PS.flip = null;
        rig.rotation.x = 0;
      }
      return;
    }
    const q = Math.min(1, 12 * dt),
      hs = speed();
    let tilt = 0,
      roll = 0;
    if (PS.gr && PS.skid > 0) tilt = -0.38;
    else if (PS.gr && hs > 2) {
      tilt = clamp((hs - CFG.run) * 0.05, 0, 0.18);
      roll = clamp(wrap(Math.atan2(PS.vx, PS.vz) - (PS.heading ?? face)) / Math.max(dt, 0.001), -6, 6) * hs * -0.0042;
    }
    PS.heading = Math.atan2(PS.vx, PS.vz);
    rig.rotation.x += (tilt - rig.rotation.x) * q;
    rig.rotation.z += (clamp(roll, -0.25, 0.25) - rig.rotation.z) * q;
  }

  const baseAnim = animFoot;
  animFoot = function (l, mx, mz, dt) {
    baseAnim.apply(this, arguments);
    pose(dt);
  };
  const baseReset = resetPS;
  resetPS = function (y) {
    baseReset.apply(this, arguments);
    clear();
  };
  /* si se agarra, nada, sube a un vehículo o muere a media voltereta, queda derecho */
  const baseUpdate = update;
  update = function () {
    const out = baseUpdate.apply(this, arguments);
    if (inCar || inBoat || PS.heli || PS.hang || PS.climb || PS.lad || SEAT.cur || hp <= 0) {
      PS.flip = null;
      rig.rotation.z = 0;
      if ((PS.hang || PS.climb || PS.lad) && Math.abs(rig.rotation.x) > 0.001) rig.rotation.x = 0;
    }
    return out;
  };

  clear();
  return { cfg: CFG, info, steer, takeoff, air, wall, landed, clear };
})();
