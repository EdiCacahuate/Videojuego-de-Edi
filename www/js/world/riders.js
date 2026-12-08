/* Ciudad Neón · motociclistas del tráfico.
   Usan el mismo personaje que los peatones (engine/figures.js) en lugar del muñeco de
   cajas. Brazos y piernas se calculan hacia el manubrio y los apoyapiés de buildMoto,
   así que la postura sigue siendo correcta al agacharse con la velocidad o al apoyar
   un pie cuando la moto se detiene. */
const RIDERS = (() => {
  // puntos de la moto, en coordenadas de su carrocería (ver buildMoto)
  const HIP = [0, 1.14, -0.32],
    GRIP = [0.45, 1.43, 0.56],
    PEG = [0.31, 0.6, 0.12],
    GROUND = [0.52, 0.13, 0.02];
  // medidas del personaje en sus propias unidades
  const HIP_Y = 1.45, // altura de la cadera sobre sus pies
    THIGH = 0.7,
    SHIN = 0.62;

  const DOWN = new THREE.Vector3(0, -1, 0),
    AXIS = new THREE.Vector3(1, 0, 0),
    from = new THREE.Vector3(),
    to = new THREE.Vector3(),
    dir = new THREE.Vector3(),
    pole = new THREE.Vector3(),
    knee = new THREE.Vector3(),
    inv = new THREE.Quaternion();
  const made = new Set();
  let helmetGeo, visorGeo, visorMat;
  const helmetMats = new Map();

  /* punto de un hueso del personaje (sin pose) visto desde la carrocería */
  function joint(x, y, lean, out) {
    return out.set(x * HS, (y - HIP_Y) * HS, 0).applyAxisAngle(AXIS, lean).add(pole.set(...HIP));
  }
  /* giro que lleva el hueso (apunta hacia abajo) en la dirección dada de la carrocería */
  function aim(bone, v, lean) {
    dir.copy(v).applyAxisAngle(AXIS, -lean).normalize();
    bone.quaternion.setFromUnitVectors(DOWN, dir);
  }

  function pose(r, lean, foot) {
    const u = r.userData.who.userData;
    r.userData.tilt.rotation.x = lean;
    for (const [side, arm, leg, shinBone] of [
      [-1, u.aL, u.lL, u.kL],
      [1, u.aR, u.lR, u.kR],
    ]) {
      // brazo recto del hombro al puño
      joint(side * 0.55, 2.35, lean, from);
      to.set(side * GRIP[0], GRIP[1], GRIP[2]).sub(from);
      aim(arm, to, lean);

      // pierna de dos segmentos con la rodilla hacia delante y afuera
      const down = side < 0 ? foot : 0; // solo el pie izquierdo baja al suelo
      joint(side * 0.2, 1.4, lean, from);
      to.set(
        side * (PEG[0] + (GROUND[0] - PEG[0]) * down),
        PEG[1] + (GROUND[1] - PEG[1]) * down,
        PEG[2] + (GROUND[2] - PEG[2]) * down,
      ).sub(from);
      const a = THIGH * HS,
        b = SHIN * HS,
        d = clamp(to.length(), 0.05, a + b - 0.002),
        bend = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
      to.normalize();
      pole.set(side * 0.35, 0.6, 1);
      pole.addScaledVector(to, -pole.dot(to)).normalize();
      knee.copy(to).multiplyScalar(Math.cos(bend)).addScaledVector(pole, Math.sin(bend));
      aim(leg, knee, lean);
      knee.multiplyScalar(a);
      to.multiplyScalar(d).sub(knee); // de la rodilla al pie
      to.applyAxisAngle(AXIS, -lean).normalize();
      inv.copy(leg.quaternion).invert();
      to.applyQuaternion(inv);
      shinBone.quaternion.setFromUnitVectors(DOWN, to);
    }
  }

  function helmet(who, color) {
    if (!helmetGeo) {
      helmetGeo = new THREE.SphereGeometry(0.33, 10, 8);
      visorGeo = new THREE.BoxGeometry(0.4, 0.13, 0.12);
      visorMat = new THREE.MeshBasicMaterial({ color: 0x1f7f8a });
    }
    let m = helmetMats.get(color);
    if (!m) helmetMats.set(color, (m = new THREE.MeshLambertMaterial({ color })));
    const shell = new THREE.Mesh(helmetGeo, m),
      visor = new THREE.Mesh(visorGeo, visorMat);
    shell.position.set(0, 2.81, -0.01);
    visor.position.set(0, 2.76, 0.28);
    who.add(shell, visor);
  }

  function build(color) {
    const r = new THREE.Group(),
      tilt = new THREE.Group(),
      who = human(color, 0x23262f);
    scene.remove(who);
    FIGURES.list.delete(who); // su postura la fija esta pose, no la animación de peatón
    tilt.position.set(...HIP);
    who.position.set(0, -HIP_Y * HS, 0);
    who.rotation.set(0, 0, 0);
    helmet(who, color);
    tilt.add(who);
    r.add(tilt);
    r.userData = { who, tilt, lean: 0.5, foot: 0 };
    pose(r, 0.5, 0);
    made.add(r);
    return r;
  }

  // el núcleo pide aquí el piloto de cada moto del tráfico
  mkRider = build;

  const base = motoUpdate;
  motoUpdate = function (dt) {
    base.apply(this, arguments);
    for (const c of cars) {
      const r = c.moto && c.nr;
      if (!r || !r.visible) continue;
      const p = c.g.position;
      if (Math.hypot(p.x - cam.position.x, p.z - cam.position.z) > 70) continue;
      const s = r.userData,
        tuck = 0.47 + 0.16 * clamp((c.sp - 8) / 14, 0, 1),
        foot = c.sp < 0.8 ? 1 : 0;
      if (Math.abs(tuck - s.lean) < 0.003 && Math.abs(foot - s.foot) < 0.003) continue; // postura ya puesta
      s.lean += (tuck - s.lean) * Math.min(1, 4 * dt);
      s.foot += (foot - s.foot) * Math.min(1, 7 * dt);
      pose(r, s.lean, s.foot);
    }
  };

  return { build, pose, made };
})();
