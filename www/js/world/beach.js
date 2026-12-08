/* Ciudad Neón · usar la playa y las bancas.
   Sombrillas que hunden y devuelven el salto (parkour), camastros para acostarse y bancas
   para sentarse en la playa, la ciudad y el mirador de la laguna. */
const BEACH = (() => {
  const RIM = 2.22, // borde de la lona
    TALL = 0.85,
    RAD = 2.1,
    UP = 13.5, // rebote normal
    HIGH = 16.5, // manteniendo saltar
    HEAD = 2.2;
  const info = { bounces: 0, benches: 0 };
  const dummy = new THREE.Object3D();
  let canopy, poles, knobs;
  const squash = []; // {i, t}

  const top = (d) => RIM + TALL * (1 - d / RAD);

  function setCanopy(i, k) {
    const u = UMBRELLAS[i];
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(u.x, RIM + (TALL / 2) * (1 - 0.55 * k), u.z);
    dummy.scale.set(1 + 0.14 * k, 1 - 0.55 * k, 1 + 0.14 * k);
    dummy.updateMatrix();
    canopy.setMatrixAt(i, dummy.matrix);
    dummy.position.set(u.x, RIM + TALL * (1 - 0.55 * k) + 0.1, u.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    knobs.setMatrixAt(i, dummy.matrix);
    canopy.instanceMatrix.needsUpdate = knobs.instanceMatrix.needsUpdate = true;
  }

  function umbrellas() {
    const n = UMBRELLAS.length,
      white = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
    canopy = new THREE.InstancedMesh(new THREE.ConeGeometry(RAD, TALL, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
    poles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, RIM + 0.2, 0.16), white, n);
    knobs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), white, n);
    const color = new THREE.Color();
    UMBRELLAS.forEach((u, i) => {
      dummy.position.set(u.x, (RIM + 0.2) / 2, u.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);
      canopy.setColorAt(i, color.setHex(u.col));
      setCanopy(i, 0);
    });
    for (const m of [canopy, poles, knobs]) {
      m.frustumCulled = false;
      scene.add(m);
    }
  }

  function bounce(i, p) {
    PS.vy = k.Space ? HIGH : UP;
    // si casi no lleva impulso, la lona la despide hacia un lado: nadie se queda botando
    if (Math.hypot(PS.vx, PS.vz) < 3.5) {
      const u = UMBRELLAS[i],
        d = Math.hypot(p.x - u.x, p.z - u.z),
        a = d > 0.2 ? Math.atan2(p.x - u.x, p.z - u.z) : face;
      PS.vx = Math.sin(a) * 3.5;
      PS.vz = Math.cos(a) * 3.5;
    }
    PS.gr = false;
    PS.jumped = true;
    PS.coy = PS.buf = 0;
    PS.jt = tm;
    const old = squash.findIndex((s) => s.i === i);
    if (old >= 0) squash.splice(old, 1);
    squash.push({ i, t: 0 });
    info.bounces++;
    tone(170, k.Space ? 620 : 470, 0.22, "sine", 0.08);
    noise(0.12, 700, 0.05, "bandpass", 1);
    dust(p.x, p.y, p.z, 4, 2);
  }

  const baseFoot = footUpdate;
  footUpdate = function () {
    const p = player.position,
      before = p.y;
    baseFoot.apply(this, arguments);
    if (SEAT.cur || inCar || inBoat || PS.swim || hp <= 0 || !canopy || p.y > 4.5) return;
    for (let i = 0; i < UMBRELLAS.length; i++) {
      const u = UMBRELLAS[i],
        dx = p.x - u.x,
        dz = p.z - u.z;
      if (Math.abs(dx) > RAD || Math.abs(dz) > RAD) continue;
      const d = Math.hypot(dx, dz);
      // el poste estorba al caminar (a los coches no les afecta)
      if (d < 0.45 && p.y < RIM - 0.3) {
        const f = 0.45 / (d || 0.01);
        p.x = u.x + (d ? dx * f : 0.45);
        p.z = u.z + dz * f;
        return;
      }
      if (d >= RAD) continue;
      const y = top(d);
      if (!PS.gr && PS.vy < 0 && p.y <= y && before >= y - 0.4) {
        p.y = y;
        bounce(i, p);
      } else if (!PS.gr && PS.vy > 0 && before + HEAD <= RIM + 0.25 && p.y + HEAD > RIM) {
        // desde abajo la lona es un techo: no se atraviesa
        p.y = Math.max(before, RIM - HEAD);
        PS.vy = 0;
      }
      return;
    }
  };

  const baseUpdate = update;
  update = function (dt) {
    baseUpdate.apply(this, arguments);
    for (let n = squash.length - 1; n >= 0; n--) {
      const s = squash[n];
      s.t += dt;
      const done = s.t > 0.8;
      setCanopy(s.i, done ? 0 : Math.exp(-5.5 * s.t) * Math.cos(17 * s.t));
      if (done) squash.splice(n, 1);
    }
  };

  /* ---------- sentarse y acostarse ---------- */
  const ease = (t) => t * t * (3 - 2 * t);
  const occupied = (x, z) => enemies.some((e) => !e.dead && Math.hypot(e.g.position.x - x, e.g.position.z - z) < 1.1);

  /* primer punto de salida sin nada encima */
  function wayOut(list, y) {
    for (const [x, z] of list) {
      const q = { x, z };
      if (!pushN(q, 0.55, y) && !water(x, z)) return [x, y, z];
    }
    return [list[0][0], y, list[0][1]];
  }

  /* pasa suavemente de donde está a la postura; al salir, regresa a `out` */
  function rest({ at, yaw, lean, legs, arms, out, tip, done }) {
    const p = player.position,
      from = [p.x, p.y, p.z],
      yaw0 = face;
    let t = 0,
      leaving = false;
    const state = {
      stick: true,
      tip,
      done,
      leave() {
        if (!leaving) {
          leaving = true;
          t = Math.min(t, 0.4);
        }
      },
      update(dt) {
        t += leaving ? -dt : dt;
        const s = ease(clamp(t / 0.4, 0, 1)),
          start = leaving ? out : from;
        p.set(start[0] + (at[0] - start[0]) * s, start[1] + (at[1] - start[1]) * s, start[2] + (at[2] - start[2]) * s);
        face = leaving ? yaw : yaw0 + wrap(yaw - yaw0) * s;
        player.rotation.y = face;
        SEAT.pose(legs * s, arms * s, lean * s);
        if (leaving && t <= 0) {
          SEAT.end(out[0], out[1], out[2]);
        }
      },
    };
    SEAT.take(state);
    noise(0.18, 500, 0.045, "lowpass", 0.8);
  }

  function bench(x, z, ground, seat, yaw, front, id) {
    const fx = Math.sin(yaw),
      fz = Math.cos(yaw);
    SEAT.spots.push({
      x,
      y: ground,
      z,
      r: 1.75,
      label: "SENTARSE",
      tip: "⁣Pulsa F para sentarte",
      open: () => (id === undefined || !PEOPLE.taken.has(id)) && !occupied(x, z),
      use() {
        // la banca queda apartada mientras la usas
        if (id !== undefined) PEOPLE.taken.add(id);
        rest({
          at: [x - fx * 0.04, seat - 0.69, z - fz * 0.04],
          yaw,
          lean: 0,
          legs: -1.45,
          arms: -0.5,
          out: wayOut([front, [x + fx * 1.7, z + fz * 1.7], [x + fz * 1.8, z - fx * 1.8]], ground),
          tip: "⁣Muévete o pulsa F para levantarte",
          done: () => id !== undefined && PEOPLE.taken.delete(id),
        });
      },
    });
    info.benches++;
  }

  function loungers() {
    for (const L of LOUNGERS)
      SEAT.spots.push({
        x: L.x,
        y: 0,
        z: L.z,
        r: 2,
        label: "ACOSTARSE",
        tip: "⁣Pulsa F para acostarte en el camastro",
        open: () => !occupied(L.x, L.z),
        use() {
          const p = player.position,
            near = p.x < L.x ? -1 : 1;
          rest({
            at: [L.x, 0.74, L.z + 0.95],
            yaw: 0,
            lean: -Math.PI / 2 + 0.2,
            legs: 0,
            arms: -0.12,
            out: wayOut([[L.x + 1.2 * near, L.z], [L.x - 1.2 * near, L.z], [L.x, L.z + 1.9]], 0),
            tip: "⁣Tomando el sol · muévete o pulsa F para levantarte",
          });
        },
      });
  }

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    umbrellas();
    loungers();
    for (const b of SEABENCH) for (const dx of [-0.75, 0.75]) bench(b.x + dx, b.z + 0.05, 0, 0.6, 0, [b.x + dx, b.z + 1.35]);
    for (const b of CITY.benches) bench(b.x, b.z, 0, 0.54, b.rot, [b.fx, b.fz], b.id);
    for (const b of LAGOON.info.benches) {
      const fx = Math.sin(b.face),
        fz = Math.cos(b.face);
      bench(b.x, b.z, b.y, b.y + b.seat, b.face, [b.x + fx * 1.3, b.z + fz * 1.3]);
    }
  };

  return { info, top, RAD, RIM };
})();
