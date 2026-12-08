/* Ciudad Neón · enemigos y policía a pie: percepción, estados, arma y animación.
   Estados: patrol, walk, guard (en calma) · wary (vigilando) · investigate · alert ·
   attack · cover · reload · chase · search · flee · (derrotado = t.dead).
   El arma solo está en la mano cuando el estado lo justifica. */
const FOES = (() => {
  const CALM = { patrol: 1, walk: 1, guard: 1 };
  const FIGHT = { alert: 1, attack: 1, cover: 1, reload: 1, chase: 1 };
  const MAG = { gang: 7, police: 12 };

  const gunMesh = (t) => t.g.userData.aR.children[1];
  const near = (p, r) => Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < r;
  const say = (t, text, color) => {
    const p = t.g.position;
    if (near(p, 40)) flt(text, p.x, 3.4, p.z, color || "#ffd33d");
  };

  function init(t) {
    if (t.fs) return;
    t.fs = 1;
    t.mag = t.pol ? MAG.police : MAG.gang;
    t.drawn = t.rl = t.kick = t.hop = t.warnT = t.search = t.noiseT = 0;
    t.said = t.fled = false;
    t.noise = "";
    t.ph = Math.random() * 6.28;
    const pick = Math.random();
    t.role = pick < 0.3 ? "guard" : pick < 0.65 ? "walk" : "patrol";
    if (t.st === "patrol") t.st = t.role;
    t.pa = { x: t.home.x, z: t.home.z };
    t.pb = null;
    const u = t.g.userData;
    u.aL.rotation.set(0, 0, 0);
    u.aR.rotation.set(0, 0, 0);
    gunMesh(t).visible = false;
  }

  function toCalm(t) {
    t.st = t.role === "guard" ? "walk" : t.role;
    t.idle = 0.8;
    t.al = t.warnT = 0;
    t.said = false;
    t.noise = "";
    nextRoutePoint(t);
  }

  function alertTo(t, delay) {
    if (FIGHT[t.st]) return;
    t.st = "alert";
    t.react = delay;
    t.hop = 0.35;
    t.idle = 0;
    say(t, "!", "#ff6a6a");
    if (near(t.g.position, 30)) tone(620, 990, 0.09, "square", 0.025);
  }

  /* siguiente destino en calma, según el tipo de enemigo y dónde está */
  function nextRoutePoint(t) {
    let p;
    if (t.spots) {
      const s = t.spots[rnd(0, t.spots.length)];
      p = { x: s.x + R(), z: s.z + R() };
    } else if (t.role === "guard") p = { x: t.home.x + 6 * R(), z: t.home.z + 6 * R() };
    else if (t.role === "patrol" && !t.pol) {
      t.pb = t.pb || homePt(t);
      t.leg = !t.leg;
      p = t.leg ? t.pb : t.pa;
    } else p = homePt(t);
    t.tx = p.x;
    t.tz = p.z;
  }

  function searchPoint(t) {
    let p;
    if (t.pol && stars > 0) p = searchPt();
    else if (t.spots) {
      const s = t.spots[rnd(0, t.spots.length)];
      p = { x: s.x, z: s.z };
    } else p = { x: t.lx + 22 * R(), z: t.lz + 22 * R() };
    t.tx = p.x;
    t.tz = p.z;
  }

  /* distancia, campo de visión y obstáculos; en calma ven menos y solo al frente */
  function canSee(t, e, dist, angle, calm) {
    const range = (calm ? 26 : 46) * (night > 0.5 ? 0.8 : 1);
    if (dist > range) return false;
    if (dist > 4.5 && Math.abs(wrap(angle - t.g.rotation.y)) > (calm ? 1.2 : 2.3)) return false;
    const s = t.g.position;
    return rayWall(s.x, s.z, (e.x - s.x) / dist, (e.z - s.z) / dist, dist, 1.85, (e.y || 0) + 1.85) >= dist - 0.5;
  }

  const insideTurf = (t, e) => !!t.turf && Math.abs(e.x - t.turf.x) < t.turf.r && Math.abs(e.z - t.turf.z) < t.turf.r;

  /* el jugador te está apuntando */
  const aimedAt = (dx, dz, dist) => AIM.on && dist < 20 && Math.abs(wrap(Math.atan2(-dx, -dz) - camA)) < 0.25;

  function provoke(victim, x, z, radius) {
    const cx = victim ? victim.g.position.x : x,
      cz = victim ? victim.g.position.z : z;
    if (victim && !victim.dead && !victim.civ && !victim.pol) {
      init(victim);
      victim.hostile = true;
      victim.lx = x;
      victim.lz = z;
      victim.lost = 0;
      if (victim.st !== "flee") alertTo(victim, 0.25 + 0.4 * Math.random());
    }
    for (const o of enemies) {
      if (o === victim || o.civ || o.pol || o.dead) continue;
      const p = o.g.position,
        d = Math.hypot(p.x - cx, p.z - cz);
      if (d >= radius) continue;
      init(o);
      o.hostile = true;
      if (FIGHT[o.st] || o.st === "flee") continue;
      if (los(p.x, p.z, cx, cz, 0)) {
        o.lx = x;
        o.lz = z;
        alertTo(o, 0.4 + 0.7 * Math.random());
      } else investigate(o, cx, cz, "shot", d);
    }
  }

  function investigate(t, x, z, kind, dist) {
    if (t.st !== "investigate") {
      t.react = 0.35 + dist / 45;
      say(t, "?");
    }
    t.st = "investigate";
    t.noise = kind;
    t.tx = x + 4 * R();
    t.tz = z + 4 * R();
    t.al = t.idle = t.noiseT = 0;
  }

  /* un ruido: van a ver qué pasó, no saben dónde está el jugador */
  function hear(x, z, radius, kind) {
    for (const t of enemies) {
      if (t.civ || t.pol || t.dead || t.kd > 0) continue;
      const p = t.g.position,
        d = Math.hypot(p.x - x, p.z - z);
      if (d > radius) continue;
      init(t);
      if (FIGHT[t.st] || t.st === "flee") continue;
      // disparar casi encima de alguien que lo está viendo es una agresión
      if (d < 12 && los(p.x, p.z, x, z, 0)) {
        provoke(t, x, z, 10);
        continue;
      }
      if (t.st === "search") {
        t.tx = t.lx = x;
        t.tz = t.lz = z;
      } else investigate(t, x, z, kind, d);
    }
  }

  function fire(t, e, dist) {
    const s = t.g.position;
    t.shoot = 0.9 + 0.8 * Math.random();
    t.wr = false;
    t.mag--;
    t.kick = 0.16;
    const cover = coverHit(s.x, s.z),
      hit = evade(
        ((t.pol ? [0, 0.05, 0.15, 0.28, 0.38, 0.48][stars] || 0.1 : 0.12 + 0.5 * t.aim) -
          (inCar && inCar.sp > 15 ? 0.15 : 0)) *
          cover.k,
      );
    const fx = Math.sin(t.g.rotation.y),
      fz = Math.cos(t.g.rotation.y);
    puff(s.x + 0.9 * fx, 1.7, s.z + 0.9 * fz, 2 * fx, 0, 2 * fz, 0.07, "f", 1.2);
    if (cover.b && !hit) {
      tracer(s.x, s.z, cover.x, cover.z, 16738922, 1.76, cover.y);
      sparks(cover.x, cover.y, cover.z, 3);
    } else
      tracer(s.x, s.z, hit ? e.x : e.x + 6 * R(), hit ? e.z : e.z + 6 * R(), 16738922, 1.76, (e.y || 0) + 1.76);
    sfxFoe(s.x, s.z);
    if (hit) {
      hurt(7, s.x, s.z);
      if (inCar) carDmg(inCar, 2);
      else if (inBoat) boatDmg(inBoat, 2);
    }
    if (t.mag <= 0) {
      t.st = "reload";
      t.rl = 1.9;
      if (dist < 28) say(t, "Recargando", "#9ff6ff");
      if (!t.spots && Math.random() < 0.6) coverPt(t, e);
      else {
        t.tx = s.x;
        t.tz = s.z;
      }
    }
  }

  function update(t, dt, e, active) {
    init(t);
    const g = t.g,
      s = g.position,
      dx = e.x - s.x,
      dz = e.z - s.z,
      dist = Math.hypot(dx, dz) || 1,
      angle = Math.atan2(dx, dz),
      calm = !!CALM[t.st] || t.st === "wary";
    // en una zona segura nadie puede disparar
    const safe = PLACE.safe();

    let sees;
    if (t.pol)
      sees =
        active &&
        stars > 0 &&
        !pocketOn() &&
        (t.sees ||
          (!!FIGHT[t.st] &&
            t.lost < 1.5 &&
            dist < 40 &&
            Math.abs(wrap(angle - g.rotation.y)) < 1.7 &&
            los(s.x, s.z, e.x, e.z, e.y || 0)));
    else sees = active && canSee(t, e, dist, angle, calm);

    if (sees && (t.hostile || t.pol)) {
      t.lx = e.x;
      t.lz = e.z;
      t.lost = 0;
    } else t.lost += dt;
    t.cvt -= dt;
    t.kick = Math.max(0, t.kick - dt);
    t.hop = Math.max(0, t.hop - dt);

    // la policía solo tiene motivos mientras te buscan
    if (t.pol && stars === 0 && !CALM[t.st]) toCalm(t);
    else if (t.pol && stars > 0 && CALM[t.st] && !sees) {
      t.st = "search";
      t.search = 20;
      t.idle = 0;
      searchPoint(t);
    }

    // malherido: la mayoría se retira, se encuentre como se encuentre
    if (!t.pol && !t.fled && t.hp < 22 && !t.ev && !t.story && !t.turf && FIGHT[t.st]) {
      t.fled = true;
      if (Math.random() < 0.7) {
        t.st = "flee";
        t.fleeT = 7;
        say(t, "¡Me largo!", "#9ff6ff");
      }
    }

    let face = g.rotation.y,
      speed = 0;
    const move = (x, z, v) => {
      face = stepTo(t, x, z, v, dt);
      speed = v;
    };
    const lookAround = () => {
      face = g.rotation.y + Math.cos(1.5 * tm + t.ph) * 1.1;
    };
    const arrived = (r) => Math.hypot(t.tx - s.x, t.tz - s.z) < r;

    switch (t.st) {
      case "patrol":
      case "walk":
      case "guard":
        if (sees && (t.hostile || t.pol)) alertTo(t, 0.7 + 0.5 * Math.random());
        else if (sees && !t.hostile && !inCar && (insideTurf(t, e) || (armed() && dist < 13))) {
          t.st = "wary";
          t.warnT = 0;
          t.said = false;
        } else if (t.idle > 0) {
          t.st = "guard";
          t.idle -= dt;
          if (t.role === "guard") face = g.rotation.y + Math.sin(0.7 * tm + t.ph) * 0.35;
          if (t.idle <= 0) nextRoutePoint(t);
        } else if (arrived(2.5)) t.idle = t.role === "guard" ? 6 + 8 * Math.random() : 2 + 4 * Math.random();
        else {
          t.st = t.role === "patrol" ? "patrol" : "walk";
          move(t.tx, t.tz, 1.5);
        }
        break;

      case "wary": {
        face = angle;
        const territory = insideTurf(t, e);
        if (!sees || inCar || (!territory && (!armed() || dist > 18))) toCalm(t);
        else {
          t.warnT += dt * (aimedAt(dx, dz, dist) ? 3 : territory ? (armed() ? 2.4 : 1) : dist < 5 ? 1.4 : 0.4);
          if (!t.said) {
            t.said = true;
            say(t, territory ? "¡Largo de aquí!" : "Guarda eso");
          }
          if (t.warnT > 3) {
            provoke(t, e.x, e.z, 14);
            say(t, "¡A por ella!", "#ff6a6a");
          }
        }
        break;
      }

      case "investigate":
        if (sees && t.hostile) alertTo(t, 0.4);
        else if (sees && !t.hostile && armed() && dist < 12 && !inCar) {
          t.st = "wary";
          t.warnT = 0;
          t.said = false;
        } else if (t.react > 0) {
          t.react -= dt;
          face = Math.atan2(t.tx - s.x, t.tz - s.z);
        } else if (!arrived(3) && (t.noiseT += dt) < 14) move(t.tx, t.tz, 2.8);
        else {
          lookAround();
          t.al += dt;
          if (t.al > 4.5) {
            t.hostile = false;
            toCalm(t);
          }
        }
        break;

      case "alert":
        face = Math.atan2(t.lx - s.x, t.lz - s.z);
        t.react -= dt;
        if (t.react <= 0) {
          t.st = sees ? "attack" : "chase";
          t.aim = 0;
          t.noiseT = 0;
        }
        break;

      case "attack": {
        face = angle;
        if (t.lost > 1.4) {
          t.st = "chase";
          t.noiseT = 0;
          break;
        }
        const watched =
          active && !inCar && !inBoat && dist < 35 && Math.abs(wrap(Math.atan2(-dx, -dz) - heroFace())) < 0.3;
        if (t.cvt <= 0 && (watched || dist < 7 || t.hp < 25) && !t.spots) {
          t.st = "cover";
          t.cv = 3 + 2 * Math.random();
          coverPt(t, e);
          break;
        }
        const px = -dz / dist,
          pz = dx / dist,
          // sin permiso para disparar, la policía se acerca a detener
          pref = t.pol && stars < 2 ? 4 : t.spots ? 6 : t.pref;
        if (dist > pref + 4) move(e.x + px * t.flank * (dist > 20 ? 9 : 0), e.z + pz * t.flank * (dist > 20 ? 9 : 0), 3.6);
        else if (dist < pref - 5) move(s.x - (dx / dist) * 5, s.z - (dz / dist) * 5, 2.6);
        else move(s.x + px * t.flank * 4, s.z + pz * t.flank * 4, 1.5);
        face = angle;
        if (Math.random() < 0.3 * dt) t.flank *= -1;
        t.aim = Math.min(1, t.aim + 0.3 * dt);
        if (t.drawn >= 1) t.shoot -= dt;
        const clear = sees && !safe && t.drawn >= 1;
        if (clear && t.shoot > 0 && t.shoot < 0.45) {
          warn(s.x, 4, s.z);
          if (!t.wr) {
            t.wr = true;
            tone(1500, 1500, 0.05, "square", 0.014);
          }
        } else if (!sees) {
          t.shoot = Math.max(t.shoot, 0.45);
          t.wr = false;
        }
        if (t.pol && stars < 2) {
          t.shoot = Math.max(t.shoot, 0.8);
          if (sees && dist < 22 && tm - (CDW.alto === undefined ? -99 : CDW.alto) > 6) {
            CDW.alto = tm;
            flt("¡Alto, policía!", s.x, 3.6, s.z, "#8fb8ff");
          }
        } else if (clear && t.shoot <= 0) fire(t, e, dist);
        break;
      }

      case "reload":
        face = angle;
        t.rl -= dt;
        if (!arrived(2)) move(t.tx, t.tz, 3.2);
        face = angle;
        if (t.rl <= 0) {
          t.mag = t.pol ? MAG.police : MAG.gang;
          t.st = sees ? "attack" : "chase";
          t.noiseT = 0;
          t.shoot = Math.max(t.shoot, 0.5);
          if (near(s, 30)) snd(320, 0.05, "square", 0.03);
        }
        break;

      case "cover":
        t.cv -= dt;
        if (!arrived(2)) move(t.tx, t.tz, 4);
        else face = angle;
        if (t.cv <= 0) {
          t.st = "attack";
          t.cvt = 6;
          t.aim *= 0.5;
          if (t.mag < 3) t.mag = t.pol ? MAG.police : MAG.gang;
        }
        break;

      case "chase":
        t.noiseT += dt;
        if (sees) t.st = "attack";
        else if (Math.hypot(t.lx - s.x, t.lz - s.z) < 3 || t.noiseT > 12) {
          t.st = "search";
          t.search = t.pol ? 20 : 12;
          t.idle = 1.2;
          searchPoint(t);
          say(t, "¿Dónde está?");
        } else move(t.lx, t.lz, 4.2);
        break;

      case "search":
        if (sees && (t.hostile || t.pol)) {
          alertTo(t, 0.25);
          break;
        }
        t.search -= dt;
        if (t.idle > 0) {
          t.idle -= dt;
          lookAround();
        } else if (arrived(2.5)) {
          t.idle = 1 + 1.5 * Math.random();
          searchPoint(t);
        } else move(t.tx, t.tz, 2.4);
        if (t.search <= 0) {
          if (t.pol && stars > 0) t.search = 20;
          else {
            t.hostile = false;
            toCalm(t);
            say(t, "Se habrá ido", "#cfd8ff");
          }
        }
        break;

      case "flee":
        t.fleeT -= dt;
        move(s.x - (dx / dist) * 8, s.z - (dz / dist) * 8, 5.2);
        if (t.fleeT <= 0 || dist > 55) {
          // se recupera lejos del peligro
          t.hostile = false;
          t.hp = Math.max(t.hp, 35);
          t.home = { x: s.x, z: s.z };
          t.pa = { x: s.x, z: s.z };
          t.pb = null;
          toCalm(t);
        }
        break;

      default:
        toCalm(t);
    }
    pose(t, dt, face, speed);
  }

  /* ¿el estado justifica llevar el arma en la mano? */
  function wantsGun(t) {
    if (t.pol && stars < 2) return false;
    if (!t.pol && !t.hostile) return t.st === "investigate" && t.noise === "shot";
    return !!FIGHT[t.st] || t.st === "search" || t.st === "investigate";
  }

  function pose(t, dt, face, speed) {
    const g = t.g,
      u = g.userData,
      want = wantsGun(t),
      before = t.drawn;
    t.drawn = want ? Math.min(1, t.drawn + dt / 0.45) : Math.max(0, t.drawn - dt / 0.6);
    if (want && !before && near(g.position, 25)) snd(240, 0.04, "square", 0.025);
    gunMesh(t).visible = t.drawn > 0.35;

    const turn = wrap(face - g.rotation.y);
    g.rotation.y += turn * Math.min(1, (speed > 3 ? 10 : 7) * dt);

    const run = speed > 3,
      amp = speed > 0 ? (run ? 0.95 : 0.55) : Math.abs(turn) > 0.45 ? 0.2 : 0,
      phase = tm * (run ? 12.5 : speed > 0 ? 7.5 : 9) + t.ph;
    walk(g, phase, amp);
    g.rotation.x = run ? 0.15 : t.st === "reload" || t.st === "cover" ? 0.08 : 0;
    g.position.y = t.hop > 0 ? 0.16 * Math.sin((t.hop / 0.35) * Math.PI) : 0;

    const l = u.aL.rotation,
      r = u.aR.rotation,
      swing = Math.sin(phase) * amp;
    l.z = r.z = 0;
    if (t.drawn > 0) {
      if (t.drawn < 0.35) r.x = 0.6 * (t.drawn / 0.35);
      else {
        const k = (t.drawn - 0.35) / 0.65,
          aiming = t.st === "attack" || t.st === "cover" || t.st === "alert";
        r.x = 0.6 + ((aiming ? -1.5 : -0.55) - 0.6) * k;
        if (aiming) {
          l.x = -1.35 * k;
          l.z = 0.55 * k;
        }
      }
      if (t.kick > 0) r.x -= 2.8 * t.kick;
      if (t.st === "reload") {
        r.x = -0.85;
        l.x = -1 - 0.35 * Math.abs(Math.sin(13 * tm));
        l.z = 0.6;
      }
    } else {
      r.x = swing;
      if (t.st === "guard" && !speed && t.role === "guard") {
        l.x = r.x = -1;
        l.z = 0.75;
        r.z = -0.75;
      } else if (t.st === "wary") {
        r.x = 0.45;
        r.z = 0.2;
        l.x = -0.35;
      } else if (t.st === "flee") {
        l.x = -2.3 + 0.5 * Math.sin(phase);
        r.x = -2.3 - 0.5 * Math.sin(phase);
      }
    }
    if (t.hop > 0) l.x = -0.9;
  }

  /* caída al ser derrotado */
  function fall(t, dt) {
    if (t.fall === undefined || t.fall >= 1) return;
    t.fall = Math.min(1, t.fall + dt / 0.45);
    const k = t.fall * t.fall,
      u = t.g.userData;
    t.g.rotation.x = (-Math.PI / 2) * k;
    t.g.position.y = 0.4 * k;
    u.aL.rotation.x = -2.2 * Math.sin(k * 2.4);
    u.aR.rotation.x = -1.8 * Math.sin(k * 2.2);
    u.aL.rotation.z = -0.8 * k;
    u.aR.rotation.z = 0.8 * k;
  }

  function die(t) {
    t.fall = 0;
    t.g.rotation.x = 0;
    if (!t.civ) {
      gunMesh(t).visible = false;
      t.drawn = 0;
    }
  }

  /* arma fuera de inmediato (peleas entre bandas) */
  function ready(t) {
    init(t);
    t.drawn = 1;
    gunMesh(t).visible = true;
  }

  /* hacia dónde mira el jugador */
  const heroFace = () => player.rotation.y;

  return { update, provoke, hear, fall, die, ready, init, CALM, FIGHT };
})();

/* nombres que usa el núcleo */
function provoke(t, x, z, radius) {
  FOES.provoke(t, x, z, radius);
}
