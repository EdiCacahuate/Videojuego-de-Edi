/* Ciudad Neón · usar cosas del mundo con el cuerpo: sentarse, acostarse o viajar sentada.
   Mientras dura, el movimiento a pie queda en pausa y solo se sale con el botón de salir.
   Cada sitio se registra en SEAT.spots; la partida guarda la última posición en el suelo. */
const SEAT = (() => {
  const spots = []; // {x, y, z, r, label, tip, use(spot), open?()}
  let cur = null; // {update(dt, rdt), leave(), tip, stick?, done?()}

  function near() {
    if (cur || inCar || inBoat || PS.heli || PS.pk || PS.swim || PS.climb || PS.hang || PS.lad || hp <= 0 || !PS.gr)
      return null;
    const p = player.position;
    let best = null,
      bd = 1e9;
    for (const s of spots) {
      const d = Math.hypot(s.x - p.x, s.z - p.z);
      if (d < s.r && d < bd && Math.abs(p.y - s.y) < 1.2 && (!s.open || s.open())) {
        best = s;
        bd = d;
      }
    }
    // un vehículo pegado manda: el botón es para subirse a él
    if (best)
      for (const c of cars)
        if (!c.dead && Math.hypot(c.g.position.x - p.x, c.g.position.z - p.z) < 3.8) return null;
    return best;
  }

  function take(state) {
    resetPS(player.position.y);
    aimClear();
    cur = state;
    PS.gr = false; // así el guardado conserva el último punto en el suelo
    gun.visible = false;
    shadow.visible = false;
  }

  function end(x, y, z) {
    if (!cur) return;
    const was = cur;
    cur = null;
    if (was.done) was.done(); // también si se interrumpe (muerte, cargar partida)
    if (x !== undefined) player.position.set(x, y, z);
    resetPS(player.position.y);
    player.visible = true;
    shadow.visible = true;
  }

  /* postura: piernas y brazos; `lie` recuesta el cuerpo */
  function pose(legs, arms, lean = 0) {
    const u = player.userData;
    u.lL.rotation.x = u.lR.rotation.x = legs;
    u.aL.rotation.set(arms, 0, 0.08);
    u.aR.rotation.set(arms, 0, -0.08);
    player.rotation.x = lean;
    gun.visible = false;
    shadow.visible = false;
  }

  const baseFoot = footUpdate;
  footUpdate = function (dt, rdt) {
    if (!cur) return baseFoot.apply(this, arguments);
    PS.gr = false;
    PS.vx = PS.vz = PS.vy = PS.buf = 0;
    // sentada en algo quieto, saltar o empujar la palanca también la levanta
    if (cur.stick) {
      const [x, y] = axis(),
        push = k.Space || Math.hypot(x, y) > 0.6;
      // primero hay que soltar: quien llega caminando no se levanta al instante
      if (!push) cur.armed = true;
      cur.stickT = push && cur.armed ? (cur.stickT || 0) + dt : 0;
      if (cur.stickT > 0.12) cur.leave();
    }
    if (cur) cur.update(dt, rdt);
  };
  const baseUse = toggleCar;
  toggleCar = function (force) {
    if (cur && !force) return cur.leave();
    const s = !force && near();
    if (s) return s.use(s);
    return baseUse.apply(this, arguments);
  };
  const baseAct = tryMission;
  tryMission = function () {
    if (!cur) return baseAct.apply(this, arguments);
  };
  const baseFire = fire;
  fire = function () {
    if (!cur) return baseFire.apply(this, arguments);
  };
  const baseDeath = startDeath;
  startDeath = function () {
    end();
    return baseDeath.apply(this, arguments);
  };
  const baseWarp = warpOut;
  warpOut = function () {
    end();
    return baseWarp.apply(this, arguments);
  };
  const baseReset = hardReset;
  hardReset = function () {
    end();
    return baseReset.apply(this, arguments);
  };

  /* pista en pantalla (la misma línea que usa el resto del juego) */
  const baseUpdate = update;
  update = function () {
    baseUpdate.apply(this, arguments);
    const s = cur ? null : near();
    let text = cur ? cur.tip : s ? s.tip : "";
    if (!text) return;
    if (document.body.classList.contains("tc")) text = touchTip(text);
    if (PAD.on && PAD.last) text = padTip(text);
    $("tip").textContent = text;
    $("help").className = "hud" + (hideHelp ? " nk" : "");
  };

  return {
    spots,
    near,
    take,
    end,
    pose,
    get cur() {
      return cur;
    },
  };
})();
