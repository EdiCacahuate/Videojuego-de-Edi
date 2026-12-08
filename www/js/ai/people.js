/* Ciudad Neón · peatones.
   Cada persona tiene un carácter que decide qué hace cuando pasea y cómo reacciona.
   Se conservan los campos que usa el resto del juego: fl (huyendo), fx/fz (dirección),
   cow (encogido), pause (quieto) y stay (actor de un evento). */
const PEOPLE = (() => {
  /* ws: paso · stop: probabilidad de detenerse al llegar · nerve: aguante ante el peligro
     curious: ganas de mirar o grabar · pesos de cada actividad */
  const KINDS = {
    paseante: { ws: [1.0, 1.4], stop: 0.75, nerve: 0.5, curious: 0.35, sit: 3, look: 3, talk: 1.5, stand: 1,
      bump: ["¡Ay, despacito!", "Con calma, ¿no?"], hello: ["Buenas", "Bonita noche"] },
    apurado: { ws: [1.75, 2.2], stop: 0.22, nerve: 0.6, curious: 0.08, sit: 0.1, look: 0.2, talk: 0.2, stand: 3,
      bump: ["¡Voy tarde!", "¡Fíjate!"], hello: [] },
    sociable: { ws: [1.2, 1.6], stop: 0.7, nerve: 0.45, curious: 0.4, sit: 1.5, look: 1, talk: 5, stand: 0.5,
      bump: ["¡Epa!", "¿Todo bien?"], hello: ["¡Qué onda!", "¡Hola, vecina!"] },
    curioso: { ws: [1.15, 1.65], stop: 0.65, nerve: 0.65, curious: 0.92, sit: 0.6, look: 4, talk: 1.5, stand: 1,
      bump: ["¿Y tú qué?", "¡Oye!"], hello: ["¿Eres nueva por aquí?"] },
    miedoso: { ws: [1.3, 1.8], stop: 0.4, nerve: 0.1, curious: 0.04, sit: 0.8, look: 1.5, talk: 1, stand: 1.5,
      bump: ["¡No me hagas nada!", "¡Ay!"], hello: [] },
    valiente: { ws: [1.2, 1.7], stop: 0.5, nerve: 0.95, curious: 0.55, sit: 1, look: 1.5, talk: 2, stand: 1.5,
      bump: ["¡Más respeto!", "¡Eh, cuidado!"], hello: ["Con cuidado por ahí"] },
  };
  const NAMES = Object.keys(KINDS);
  const MIX = ["paseante", "paseante", "paseante", "apurado", "apurado", "sociable", "sociable", "curioso", "miedoso", "valiente"];
  const CHAT = ["Ja, ja, ja", "¿En serio?", "No puede ser", "Te lo juro", "¿Vamos por tacos?", "Luego te cuento"];
  const BUSY = { flee: 1, step: 1, film: 1, call: 1, help: 1, watch: 1 };
  const taken = new Set(); // bancas ocupadas
  let spokeAt = 0,
    chaseAt = 0,
    fillAt = 0;

  const pick = (list) => list[(Math.random() * list.length) | 0];
  const range = (a, b) => a + (b - a) * Math.random();
  const far = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  const alive = (t) => t.civ && !t.dead && !(t.kd > 0) && (!t.stay || !t.stay.lying);

  function init(t) {
    t.who = t.who || pick(MIX);
    const k = KINDS[t.who];
    t.ws = range(...k.ws);
    t.act = "walk";
    t.pause = t.pause || 0;
    t.wary = t.wary || 0;
    t.cow = t.cow || 0;
    t.timer = 0;
    t.sense = Math.random() * 0.2;
    t.hush = 0;
  }

  function say(t, text, color) {
    const p = t.g.position;
    if (!text || tm - spokeAt < 1.6 || Math.hypot(p.x - cam.position.x, p.z - cam.position.z) > 24) return;
    spokeAt = tm;
    flt(text, p.x, 3.4, p.z, color || "#ffffff");
  }

  /* ---------- poses ---------- */
  function phone(t, show) {
    const arm = t.g.userData.aR;
    if (!t.phone) {
      if (!show) return;
      t.phone = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.42), new THREE.MeshBasicMaterial({ color: 0x9ff6ff }));
      t.phone.position.set(0, -1.02, 0.06);
      arm.add(t.phone);
    }
    t.phone.visible = show;
  }
  function relax(t) {
    const g = t.g,
      a = g.userData;
    g.rotation.x = g.rotation.z = 0;
    a.aL.rotation.set(0, 0, 0);
    a.aR.rotation.set(0, 0, 0);
    a.lL.rotation.x = a.lR.rotation.x = 0;
    phone(t, false);
  }
  /* deja lo que estuviera haciendo */
  function stop(t) {
    if (t.act === "sit") {
      t.sat = tm + 45;
      t.g.position.y = 0;
      if (t.seat) {
        // se levanta hacia delante de la banca, fuera de su colisión
        t.g.position.x = t.seat.fx;
        t.g.position.z = t.seat.fz;
      }
    }
    if (t.seat) {
      taken.delete(t.seat.id);
      t.seat = null;
    }
    const mate = t.mate;
    t.mate = null;
    if (mate && mate.mate === t) {
      mate.mate = null;
      if (mate.act === "talk" || mate.act === "meet") {
        mate.act = "walk";
        relax(mate);
        civPt(mate);
      }
    }
    relax(t);
  }
  function set(t, act, time) {
    if (t.act !== act) relax(t);
    t.act = act;
    t.timer = time || 0;
    t.clock = 0;
  }
  function turn(t, x, z, dt, rate) {
    const g = t.g,
      want = Math.atan2(x - g.position.x, z - g.position.z);
    g.rotation.y += wrap(want - g.rotation.y) * Math.min(1, (rate || 6) * dt);
  }
  function move(t, x, z, speed, dt) {
    const g = t.g,
      heading = stepTo(t, x, z, speed, dt);
    g.rotation.y += wrap(heading - g.rotation.y) * Math.min(1, (speed > 3 ? 10 : 5.5) * dt);
    walk(g, tm * (speed > 3 ? 14 : 3.6 + 2.8 * speed) + 9 * t.ws, speed > 3 ? 1 : 0.32 + 0.15 * speed);
  }
  function resume(t) {
    stop(t);
    set(t, "walk");
    civPt(t);
  }

  /* ---------- qué hacer al llegar a un sitio ---------- */
  function freeBench(t) {
    const p = t.g.position;
    if (tm < (t.sat || 0)) return null; // acaba de levantarse
    let best = null,
      near = 30;
    for (const b of CITY.benches) {
      if (taken.has(b.id)) continue;
      const d = far(p, b);
      if (d < near && !(walkScore(p.x, p.z, b.fx, b.fz) < 0)) {
        near = d;
        best = b;
      }
    }
    return best;
  }
  function interest(t) {
    const p = t.g.position;
    const options = CITY.sights.filter((s) => far(p, s) < 24 && !(walkScore(p.x, p.z, s.x, s.z) < 0));
    return options.length ? pick(options) : null;
  }
  function partner(t) {
    const p = t.g.position;
    return enemies.find(
      (o) =>
        o !== t && o.civ && alive(o) && !o.ev && !o.stay && !o.mate && o.act === "walk" && !(o.fl > 0) && !(o.wary > 0) &&
        o.beach === t.beach && o.lake === t.lake && far(p, o.g.position) > 2 && far(p, o.g.position) < 18 &&
        !(walkScore(p.x, p.z, o.g.position.x, o.g.position.z) < 0),
    );
  }

  /* devuelve la actividad elegida, o null si sigue caminando */
  function choose(t, forced) {
    if (!t.who || t.act === undefined) init(t);
    const k = KINDS[t.who],
      rain = WX.k > 0.35;
    if (!forced && Math.random() > k.stop * (rain && !t.beach ? 0.5 : 1)) return null;
    const weights = { sit: rain ? 0 : k.sit, look: k.look, talk: k.talk, stand: k.stand };
    let r = Math.random() * (weights.sit + weights.look + weights.talk + weights.stand);
    let want = forced;
    if (!want)
      for (const key in weights) {
        r -= weights[key];
        if (r <= 0) {
          want = key;
          break;
        }
      }
    const p = t.g.position;
    if (want === "sit") {
      if (t.beach) {
        set(t, "sit", range(12, 25));
        t.seat = null;
        return "sit";
      }
      const bench = freeBench(t);
      if (bench) {
        taken.add(bench.id);
        t.seat = bench;
        set(t, "goto", 24);
        t.goal = { x: bench.fx, z: bench.fz, then: "sit" };
        return "goto";
      }
      want = "stand";
    }
    if (want === "look") {
      if (t.beach || t.lake) {
        set(t, "look", range(4, 9));
        t.target = { x: p.x, z: p.z + 20 }; // el mar queda al norte
        return "look";
      }
      const sight = interest(t);
      if (sight) {
        set(t, "goto", 18);
        t.goal = { x: sight.x, z: sight.z, then: "look" };
        t.target = { x: sight.lx, z: sight.lz };
        return "goto";
      }
      want = "stand";
    }
    if (want === "talk") {
      const o = partner(t);
      if (o) {
        stop(o);
        const time = range(8, 16);
        set(t, "meet", 9);
        set(o, "meet", 9);
        t.mate = o;
        o.mate = t;
        t.chat = o.chat = time;
        return "meet";
      }
      want = "stand";
    }
    set(t, "stand", range(2, 6));
    return "stand";
  }

  /* ---------- reacciones ---------- */
  function flee(t, x, z, time) {
    stop(t);
    set(t, "flee");
    const p = t.g.position,
      angle = Math.atan2(p.x - x, p.z - z) + range(-0.35, 0.35);
    t.fx = Math.sin(angle);
    t.fz = Math.cos(angle);
    t.fl = Math.max(t.fl || 0, time);
    t.pause = 0;
    t.wary = 7;
  }
  function watch(t, x, z, act, time) {
    stop(t);
    set(t, act, time);
    t.target = { x, z };
    t.pause = 0;
    t.wary = Math.max(t.wary || 0, 4);
  }
  function stepAside(t, x, z, dirX, dirZ) {
    // dirX/dirZ: hacia dónde va lo que se acerca; el peatón se quita de lado
    const p = t.g.position,
      side = (p.x - x) * dirZ - (p.z - z) * dirX >= 0 ? 1 : -1;
    stop(t);
    set(t, "step", 0.55);
    t.sx = dirZ * side;
    t.sz = -dirX * side;
    t.target = { x, z };
  }
  function seekHelp(t, x, z) {
    stop(t);
    const p = t.g.position;
    let goal = null,
      near = 80;
    for (const o of enemies) {
      if (!o.pol || o.dead) continue;
      const d = far(p, o.g.position);
      if (d < near) {
        near = d;
        goal = { x: o.g.position.x, z: o.g.position.z, officer: true };
      }
    }
    for (const car of cars) {
      if (!car.cop || car.dead || car === inCar) continue;
      const d = far(p, car.g.position);
      if (d < near) {
        near = d;
        goal = { x: car.g.position.x, z: car.g.position.z, officer: true };
      }
    }
    if (!goal) {
      // sin policía a la vista: busca refugio en un local alejado del problema
      for (const s of CITY.sights) {
        const d = far(p, s);
        if (d < near && Math.hypot(s.x - x, s.z - z) > 18) {
          near = d;
          goal = { x: s.x, z: s.z, officer: false };
        }
      }
    }
    if (!goal) return false;
    set(t, "help", 14);
    t.goal = goal;
    t.target = { x, z };
    t.shout = 0;
    return true;
  }

  /* tras huir, algunos se quedan a mirar, llaman o piden ayuda */
  function afterFright(t) {
    const then = t.after;
    t.after = null;
    if (then === "film") {
      watch(t, t.source.x, t.source.z, "film", range(4, 7));
    } else if (then === "call") watch(t, t.source.x, t.source.z, "call", 4.5);
    else if (then !== "help" || !seekHelp(t, t.source.x, t.source.z)) resume(t);
  }

  function react(t, kind, x, z, radius) {
    const k = KINDS[t.who],
      p = t.g.position,
      d = Math.hypot(p.x - x, p.z - z),
      roll = Math.random();
    t.source = { x, z };
    const run = (time) => {
      flee(t, x, z, time);
      t.after = Math.random() < k.curious * 0.45 ? "film" : Math.random() < (t.who === "miedoso" ? 0.55 : t.who === "valiente" ? 0.5 : 0.1) ? (t.who === "valiente" ? "call" : "help") : null;
    };
    const cower = () => {
      if (d > 2.5 && d < 10 && roll > k.nerve && Math.random() < 0.7 && !(inCar && d < 14)) {
        stop(t);
        t.cow = range(1, 2.6);
      }
    };
    switch (kind) {
      case "explosion":
        run(range(4.5, 6.5));
        cower();
        break;
      case "shot":
      case "violence":
        if (t.who === "valiente" && d > 6 && kind === "violence") seekHelp(t, x, z) || run(3);
        else if (d > Math.max(20, radius * 0.5) && Math.random() < k.curious) watch(t, x, z, "film", range(3, 6));
        else {
          run(range(3.5, 5));
          cower();
        }
        if (roll < 0.25) say(t, t.who === "miedoso" ? "¡Socorro!" : "¡Corran!", "#ffd33d");
        break;
      case "fight":
        if (d < 7) run(3);
        else if (Math.random() < k.curious) watch(t, x, z, "film", range(3, 6));
        else if (t.who === "valiente") watch(t, x, z, "call", 4.5);
        else flee(t, x, z, 1.6);
        break;
      case "crash":
        if (d < 4.5) flee(t, x, z, 1.4);
        else if (Math.random() < k.curious) watch(t, x, z, "film", range(4, 7));
        else if (t.who === "valiente") {
          watch(t, x, z, "call", 4.5);
          say(t, "Llamo a una ambulancia");
        } else if (t.who !== "apurado") {
          watch(t, x, z, "watch", range(2, 4.5));
          if (t.who === "sociable") say(t, "¿Están bien?");
        }
        break;
      case "chase":
        if (t.who === "miedoso") flee(t, x, z, 2);
        else if (t.who !== "apurado" && d < 18 && t.act !== "watch") watch(t, x, z, "watch", range(1.2, 2.5));
        break;
      case "armed":
        if (t.who === "valiente" && d > 4) seekHelp(t, x, z) || flee(t, x, z, 3);
        else flee(t, x, z, t.who === "miedoso" ? 4.5 : 2.6);
        if (t.who === "miedoso") say(t, "¡Tiene un arma!", "#ffd33d");
        break;
      default:
        run(range(3.5, 5));
        cower();
    }
  }

  /* algo pasó en (x,z) */
  function event(kind, x, z, radius) {
    for (const t of enemies) {
      if (!alive(t)) continue;
      const d = Math.hypot(t.g.position.x - x, t.g.position.z - z);
      if (d >= radius) continue;
      if (!t.who) init(t);
      // quien ya está huyendo solo cambia de rumbo ante algo más grave
      if ((t.fl > 0 || t.cow > 0) && kind !== "explosion" && kind !== "shot") continue;
      if (kind !== "explosion" && kind !== "shot" && kind !== "violence" && tm < t.hush) continue;
      t.hush = tm + 2.5;
      react(t, kind, x, z, radius);
    }
  }

  /* ---------- lo que perciben de cerca ---------- */
  function sense(t) {
    const p = t.g.position,
      k = KINDS[t.who],
      me = player.position;
    // coches que se le vienen encima
    for (const car of cars) {
      const c = car.g.position;
      if (Math.abs(c.x - p.x) > 11 || Math.abs(c.z - p.z) > 11 || car.dead || Math.abs((car.y || 0) - p.y) > 1.2) continue;
      const speed = Math.hypot(car.vx || 0, car.vz || 0);
      if (speed < 4.5) continue;
      const dx = car.vx / speed,
        dz = car.vz / speed,
        along = (p.x - c.x) * dx + (p.z - c.z) * dz,
        side = Math.abs((p.x - c.x) * dz - (p.z - c.z) * dx);
      if (along > 0 && along < 11 && side < 2.4) {
        stepAside(t, c.x, c.z, dx, dz);
        if (car === inCar && Math.random() < 0.3) say(t, pick(k.bump), "#ffd33d");
        return true;
      }
    }
    // al pasar junto a una banca libre o un aparador, a veces se queda
    if (t.act === "walk" && t.wary <= 0 && !t.beach && !t.lake) {
      if (Math.random() < 0.006 * k.sit && WX.k < 0.35 && CITY.benches.some((b) => !taken.has(b.id) && far(p, b) < 9)) {
        if (choose(t, "sit") === "goto") return true;
      } else if (Math.random() < 0.0025 * k.look && CITY.sights.some((s) => far(p, s) < 6)) {
        if (choose(t, "look") === "goto") return true;
      }
    }
    if (inCar || inBoat || PS.swim || PS.heli || Math.abs((me.y || 0) - p.y) > 2) return false;
    const d = far(p, me);
    if (d > 9) return false;
    const speed = Math.hypot(PS.vx || 0, PS.vz || 0);
    if (speed > 5.5 && d < 5.5 && d > 1.1) {
      const dx = PS.vx / speed,
        dz = PS.vz / speed;
      if (((p.x - me.x) * dx + (p.z - me.z) * dz) / d > 0.8) {
        stepAside(t, me.x, me.z, dx, dz);
        if (Math.random() < 0.35) say(t, pick(k.bump), "#ffd33d");
        return true;
      }
    }
    if (AIM.on && cur !== HANDS && d < 9 && tm > t.hush) {
      const toward = ((p.x - me.x) * Math.sin(face) + (p.z - me.z) * Math.cos(face)) / (d || 1);
      if (toward > 0.8) {
        t.hush = tm + 3;
        t.source = { x: me.x, z: me.z };
        react(t, "armed", me.x, me.z, 12);
        return true;
      }
    }
    // saludo cuando la jugadora se detiene cerca
    if (speed < 0.5 && d < 3.4 && k.hello.length && (t.act === "walk" || t.act === "stand") && tm > (t.greeted || 0) && stars === 0 && cur === HANDS) {
      t.greeted = tm + 40;
      if (Math.random() < 0.6) {
        watch(t, me.x, me.z, "greet", 2.2);
        t.wary = 0;
        say(t, pick(k.hello));
      }
    }
    return false;
  }

  /* ---------- actualización ---------- */
  function update(t, dt) {
    if (!t.who || t.act === undefined) init(t);
    const g = t.g,
      p = g.position,
      a = g.userData;
    t.fl -= dt;
    t.wary -= dt;
    t.clock = (t.clock || 0) + dt;

    if (t.cow > 0) {
      t.cow -= dt;
      g.rotation.x = 0.32;
      a.aL.rotation.x = a.aR.rotation.x = -2.7;
      a.lL.rotation.x = 0.5;
      a.lR.rotation.x = -0.2;
      t.fl = Math.max(t.fl, 2.5);
      if (t.cow <= 0) relax(t);
      return;
    }
    if (t.fl > 0) {
      if (t.act !== "flee") {
        // otro sistema (sirenas, eventos) pidió que corra
        stop(t);
        set(t, "flee");
        t.pause = 0;
        t.wary = Math.max(t.wary, 5);
      }
      move(t, p.x + 6 * t.fx, p.z + 6 * t.fz, t.who === "miedoso" ? 7 : t.who === "valiente" ? 5.8 : 6.4, dt);
      if (t.who === "miedoso") {
        a.aL.rotation.x = -2.7 + 0.4 * Math.sin(tm * 15);
        a.aR.rotation.x = -2.7 - 0.4 * Math.sin(tm * 15);
      }
      t.stT = (t.stT || 0) + dt;
      if (t.stT > 0.8) {
        if (t.stP && Math.hypot(p.x - t.stP[0], p.z - t.stP[1]) < 1.3) {
          const turnTo = Math.random() < 0.5 ? 1 : -1,
            old = t.fx;
          t.fx = -t.fz * turnTo;
          t.fz = old * turnTo;
        }
        t.stT = 0;
        t.stP = [p.x, p.z];
      }
      return;
    }
    if (t.act === "flee") {
      relax(t);
      if (t.source) afterFright(t);
      else resume(t);
    }
    if (t.stay) return void civStay(t, dt);
    if (t.pause > 0) {
      t.pause -= dt;
      walk(g, 0, 0);
      g.rotation.y += Math.sin(0.9 * tm + 9 * t.ws) * dt * 0.8;
      if (t.pause <= 0) civPt(t);
      return;
    }
    // sentado o conversando, un empujón lo saca de la actividad
    if (t.act === "sit" && t.seat && far(p, t.seat) > 1.2) resume(t);

    t.sense -= dt;
    if (t.sense <= 0 && !t.ev) {
      t.sense = 0.18;
      if (t.act !== "step" && t.act !== "flee" && !(t.act === "sit" && !t.seat) && sense(t)) return;
    }
    if (t.timer > 0) t.timer -= dt;

    switch (t.act) {
      case "walk": {
        if (Math.hypot(t.tx - p.x, t.tz - p.z) < 2.2) {
          if (t.wary <= 0 && !t.ev && choose(t)) return;
          civPt(t);
        }
        // antes de cruzar, mira a ambos lados
        if (!t.beach && !t.lake && t.wary <= 0 && !t.ev) {
          const ahead = isRoad(p.x + 2.4 * Math.sin(g.rotation.y), p.z + 2.4 * Math.cos(g.rotation.y)),
            here = isRoad(p.x, p.z);
          if (ahead && !here && !t.crossing) {
            t.crossing = true;
            if (Math.random() < (t.who === "apurado" ? 0.15 : 0.55)) return set(t, "wait", range(0.9, 2.6));
          } else if (!ahead && !here) t.crossing = false;
        }
        const speed = t.wary > 0 ? 2.7 : t.ws * (WX.k > 0.35 && !t.beach ? 1.3 : 1);
        move(t, t.tx, t.tz, speed, dt);
        t.stT = (t.stT || 0) + dt;
        if (t.stT > 1.6) {
          if (t.stP && Math.hypot(p.x - t.stP[0], p.z - t.stP[1]) < 0.45 * speed) civPt(t);
          t.stT = 0;
          t.stP = [p.x, p.z];
        }
        return;
      }
      case "goto": {
        const goal = t.goal;
        if (far(p, goal) > 0.9 && t.timer > 0) return move(t, goal.x, goal.z, t.ws, dt);
        if (t.timer <= 0 && far(p, goal) > 2) return resume(t);
        if (goal.then === "sit" && t.seat) {
          set(t, "sit", range(10, 24));
          p.x = t.seat.x;
          p.z = t.seat.z;
          g.rotation.y = t.seat.rot;
        } else set(t, "look", range(3, 8));
        return;
      }
      case "meet": {
        const o = t.mate;
        if (!o || !alive(o) || t.timer <= 0) return resume(t);
        if (far(p, o.g.position) > 2) return move(t, o.g.position.x, o.g.position.z, t.ws, dt);
        set(t, "talk", t.chat);
        set(o, "talk", t.chat);
        return;
      }
      case "talk": {
        const o = t.mate;
        if (!o || !alive(o) || t.timer <= 0) return resume(t);
        turn(t, o.g.position.x, o.g.position.z, dt);
        walk(g, 0, 0);
        const speaking = Math.sin(t.clock * 1.5 + (t.ws > o.ws ? 0 : Math.PI)) > 0.15;
        a.aR.rotation.x = speaking ? -0.9 + 0.45 * Math.sin(tm * 7 + t.ws) : 0;
        a.aL.rotation.x = speaking && Math.sin(t.clock * 0.7) > 0.5 ? -0.7 : 0;
        g.rotation.x = speaking ? 0 : 0.04 * Math.sin(tm * 4);
        if (speaking && Math.random() < dt * 0.12) say(t, pick(CHAT));
        return;
      }
      case "sit": {
        if (t.timer <= 0) return resume(t);
        const hip = 1.4 * g.scale.y;
        p.y = (t.seat ? 0.68 : 0.24) - hip;
        a.lL.rotation.x = a.lR.rotation.x = t.seat ? -1.2 : -1.5;
        a.aL.rotation.x = a.aR.rotation.x = -0.45 + 0.03 * Math.sin(tm * 1.7 + t.ws);
        if (t.who === "apurado" || (t.who === "curioso" && t.ws > 1.4)) {
          a.aR.rotation.x = -1.2;
          phone(t, true);
        }
        return;
      }
      case "stand": {
        if (t.timer <= 0) return resume(t);
        walk(g, 0, 0);
        if (t.who === "apurado" || (t.who === "sociable" && t.ws > 1.4)) {
          a.aR.rotation.x = -1.25;
          a.aL.rotation.x = -0.2;
          phone(t, true);
          g.rotation.x = 0.06;
        } else {
          g.rotation.y += Math.sin(0.8 * tm + 9 * t.ws) * dt * 0.9;
          a.aR.rotation.x = a.aL.rotation.x = 0.04 * Math.sin(tm * 2 + t.ws);
        }
        return;
      }
      case "wait": {
        if (t.timer <= 0) {
          set(t, "walk");
          return;
        }
        walk(g, 0, 0);
        if (t.base === undefined || t.clock < dt * 1.5) t.base = g.rotation.y;
        g.rotation.y = t.base + 0.8 * Math.sin(t.clock * 3.1);
        a.lR.rotation.x = -Math.max(0, Math.sin(t.clock * 9)) * 0.14;
        return;
      }
      case "look": {
        if (t.timer <= 0) return resume(t);
        turn(t, t.target.x, t.target.z, dt);
        walk(g, 0, 0);
        g.rotation.x = 0.09 + 0.02 * Math.sin(tm * 1.3);
        const chin = Math.sin(t.clock * 0.8 + t.ws) > 0.2;
        a.aR.rotation.x = chin ? -2.15 : 0;
        a.aR.rotation.z = chin ? -0.45 : 0;
        return;
      }
      case "watch": {
        if (t.timer <= 0) return resume(t);
        turn(t, t.target.x, t.target.z, dt, 8);
        walk(g, 0, 0);
        a.aL.rotation.x = a.aR.rotation.x = -0.35;
        a.aL.rotation.z = -0.25;
        a.aR.rotation.z = 0.25;
        return;
      }
      case "film": {
        if (t.timer <= 0) return resume(t);
        turn(t, t.target.x, t.target.z, dt, 8);
        walk(g, 0, 0);
        a.aR.rotation.x = -1.6;
        a.aL.rotation.x = -1.45;
        a.aL.rotation.z = 0.5;
        phone(t, true);
        return;
      }
      case "call": {
        if (t.timer <= 0) return resume(t);
        turn(t, t.target.x, t.target.z, dt);
        walk(g, 0, 0);
        a.aR.rotation.x = -2.55;
        a.aR.rotation.z = -0.5;
        a.aL.rotation.x = Math.sin(t.clock * 5) > 0.4 ? -0.8 : 0;
        phone(t, true);
        return;
      }
      case "greet": {
        if (t.timer <= 0) return resume(t);
        turn(t, player.position.x, player.position.z, dt, 9);
        walk(g, 0, 0);
        a.aR.rotation.x = -2.8;
        a.aR.rotation.z = 0.35 * Math.sin(tm * 10);
        return;
      }
      case "step": {
        if (t.timer <= 0) {
          relax(t);
          set(t, "watch", 0.9);
          return;
        }
        p.x += t.sx * 4.6 * dt;
        p.z += t.sz * 4.6 * dt;
        pushOut(p, 0.6);
        turn(t, t.target.x, t.target.z, dt, 10);
        walk(g, tm * 13, 0.55);
        a.aL.rotation.z = -0.7;
        a.aR.rotation.z = 0.7;
        return;
      }
      case "help": {
        const goal = t.goal;
        if (far(p, goal) > (goal.officer ? 3.2 : 1.4) && t.timer > 4) {
          move(t, goal.x, goal.z, 4.8, dt);
          return;
        }
        // llegó: señala el lugar del problema y pide ayuda
        if (t.timer > 4) t.timer = 4;
        if (t.timer <= 0) return resume(t);
        turn(t, goal.officer ? goal.x : t.target.x, goal.officer ? goal.z : t.target.z, dt, 9);
        walk(g, 0, 0);
        a.aL.rotation.x = -2.5 + 0.35 * Math.sin(tm * 9);
        a.aR.rotation.x = -1.55;
        if (!t.shout) {
          t.shout = 1;
          say(t, goal.officer ? "¡Agente, por allá!" : "¡Ayuda!", "#ffd33d");
        }
        return;
      }
      default:
        resume(t);
    }
  }

  /* ---------- densidad: la gente que quedó muy lejos reaparece en calles cercanas ---------- */
  const forward = new THREE.Vector3();
  function populate() {
    const me = pp();
    const wanted = Math.round((night > 0.5 ? 12 : 17) * (WX.k > 0.35 ? 0.6 : 1));
    let near = 0;
    const spare = [];
    for (const t of enemies) {
      if (!t.civ || t.dead || t.beach || t.lake || t.ev || t.stay || t.tmp) continue;
      const d = far(t.g.position, me);
      if (d < 75) near++;
      else if (d > 130 && !(t.fl > 0) && !(t.cow > 0) && !t.mate && !WANT.pend.some((w) => w.w === t)) spare.push(t);
    }
    if (near >= wanted || !spare.length) return 0;
    cam.getWorldDirection(forward);
    let moved = 0;
    for (let tries = 0; tries < 90 && moved < 3 && spare.length && near < wanted; tries++) {
      // aceras: justo antes de la calle, a 21,6 m del centro de cada manzana
      const along = tries % 2,
        line = 60 * Math.round((along ? me.x : me.z) / 60 + range(-1, 1)) + (Math.random() < 0.5 ? 21.6 : -21.6),
        run = (along ? me.z : me.x) + range(-70, 70),
        x = along ? line : run,
        z = along ? run : line;
      const d = Math.hypot(x - me.x, z - me.z);
      if (d < 38 || d > 75 || Math.abs(x) > 262 || Math.abs(z) > 262) continue;
      if (((x - me.x) * forward.x + (z - me.z) * forward.z) / d > 0.35 && d < 62) continue; // no aparecer a la vista
      if (blocked(x, z) || isRoad(x, z) || water(x, z) || beachZone(x, z)) continue;
      const t = spare.pop();
      stop(t);
      t.g.position.set(x, 0, z);
      t.px = undefined;
      set(t, "walk");
      civPt(t);
      if (Math.random() < 0.4) choose(t); // ya estaba haciendo algo cuando se llega a verlo
      near++;
      moved++;
    }
    return moved;
  }

  function tick(dt) {
    chaseAt -= dt;
    if (chaseAt <= 0) {
      chaseAt = 1;
      if (stars > 0 && (inCar ? inCar.sp > 8 : Math.hypot(PS.vx || 0, PS.vz || 0) > 5)) {
        const p = pp();
        event("chase", p.x, p.z, 22);
      }
    }
    fillAt -= dt;
    if (fillAt <= 0) {
      fillAt = 2;
      if (!curInt && !PS.pk) populate();
    }
  }

  function reset(t) {
    if (!t.civ) return;
    if (t.act !== undefined) stop(t);
    t.act = undefined;
    t.after = t.source = null;
  }

  return { KINDS, NAMES, update, event, tick, reset, populate, choose, init, taken };
})();

/* nombres que ya usa el resto del juego */
function civAI(t, dt) {
  PEOPLE.update(t, dt);
}
function scare(x, z, radius, kind) {
  PEOPLE.event(kind || "danger", x, z, radius);
}
