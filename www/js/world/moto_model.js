/* Ciudad Neón · modelo de la moto.
   Silueta de motocicleta (llantas delgadas con rayos que giran, tanque, motor a la vista,
   horquilla, manubrio, escape) unida en pocas mallas: gasta menos que la de cajas.
   Respeta los puntos donde se sienta el piloto (puño, apoyapié y asiento de buildMoto).
   Las motos creadas al cargar se cambian al armar la ciudad, para no alterar su semilla. */
const MOTOMODEL = (() => {
  const info = { built: 0, spun: 0 };
  const REAR = { z: -0.96, r: 0.5 },
    FRONT = { z: 1.02, r: 0.48 };
  const DARK = 0x16171e, ENGINE = 0x3b3e49, STEEL = 0x8f96a6, CHROME = 0xc7cedb, TIRE = 0x0d0e12;
  let geos = null,
    lit = null,
    shine = null;

  function templates() {
    const { round, ball, tube, ring, merge } = SHAPES,
      Q = Math.PI / 2,
      ACROSS = [0, 0, Q];
    /* tubo recto entre dos puntos del mismo costado (x constante o casi) */
    const rod = (a, b, r, color) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2],
        len = Math.hypot(dx, dy, dz);
      return [
        tube(r, r, +len.toFixed(3), 7),
        color,
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
        [Math.atan2(dz, dy), 0, -Math.asin(dx / len)],
      ];
    };

    const paint = [
      [ball(0.3, 14), 0xffffff, [0, 1.02, 0.17], [0.1, 0, 0], [0.86, 0.68, 1.42]], // tanque
      [round(0.36, 0.3, 0.24, 0.1), 0xffffff, [0, 1.19, 0.8], [-0.3, 0, 0]], // careta
      [round(0.24, 0.17, 0.62, 0.08), 0xffffff, [0, 1.08, -0.84], [0.24, 0, 0]], // colín
      [ring(0.56, 0.045, Math.PI * 0.55), 0xffffff, [0, FRONT.r, FRONT.z], [0, -Q, Math.PI * 0.22], [1, 1, 3]],
      [ring(0.58, 0.04, Math.PI * 0.3), 0xffffff, [0, REAR.r, REAR.z], [0, -Q, Math.PI * 0.46], [1, 1, 2.6]],
    ];
    for (const s of [-1, 1])
      paint.push(
        [round(0.05, 0.2, 0.44, 0.02), 0xffffff, [s * 0.2, 0.86, -0.3], [0.2, 0, 0]], // tapas laterales
        [round(0.05, 0.26, 0.3, 0.02), 0xffffff, [s * 0.2, 0.88, 0.5], [-0.5, 0, 0]], // aletas del radiador
      );

    const solid = [
      [round(0.28, 0.11, 0.7, 0.05), DARK, [0, 1.07, -0.36], [0.03, 0, 0]], // asiento
      [round(0.32, 0.3, 0.46, 0.08), ENGINE, [0, 0.66, 0.1]],
      [tube(0.13, 0.15, 0.26, 10), ENGINE, [0, 0.86, 0.24], [0.4, 0, 0]],
      [tube(0.17, 0.17, 0.42, 14), STEEL, [0, 0.57, 0.02], ACROSS],
      [tube(0.09, 0.09, 0.46, 10), CHROME, [0, 0.57, 0.02], ACROSS],
      [ball(0.13, 10), CHROME, [0, 1.19, 0.86], [0, 0, 0], [1, 1, 0.8]], // faro
      [round(0.28, 0.17, 0.025, 0.01), 0x6fa8d6, [0, 1.42, 0.84], [-0.6, 0, 0]], // parabrisas
      [round(0.2, 0.12, 0.03, 0.01), 0xe9ecf2, [0, 0.84, -1.38], [0.2, 0, 0]], // placa
      rod([0, 1.14, 0.68], [0, 0.56, 0.36], 0.05, STEEL), // bastidor
      rod([0, 1.12, 0.64], [0, 0.97, -0.72], 0.045, DARK),
      rod([0, 0.52, -0.12], [0, 0.95, -0.52], 0.04, DARK),
      rod([0, 1.28, 0.74], [0, 1.42, 0.58], 0.04, DARK),
      rod([0, 0.62, -0.42], [0, 1.0, -0.66], 0.055, 0xd8402c), // amortiguador
      [tube(0.03, 0.03, 0.94, 7), DARK, [0, 1.42, 0.58], ACROSS], // manubrio
      // escape: sale del motor, baja y sube hasta el silenciador
      rod([0.16, 0.8, 0.36], [0.22, 0.46, 0.34], 0.045, CHROME),
      rod([0.22, 0.46, 0.34], [0.26, 0.44, -0.4], 0.045, CHROME),
      rod([0.26, 0.44, -0.4], [0.28, 0.56, -0.72], 0.05, CHROME),
      rod([0.28, 0.56, -0.7], [0.3, 0.72, -1.34], 0.095, CHROME),
      rod([0.298, 0.716, -1.33], [0.302, 0.732, -1.4], 0.08, DARK),
    ];
    for (const y of [0.8, 0.86, 0.92]) solid.push([round(0.36, 0.022, 0.28, 0.01), STEEL, [0, y, 0.2 + (y - 0.86) * 0.4], [0.4, 0, 0]]);
    for (const s of [-1, 1])
      solid.push(
        rod([s * 0.13, FRONT.r, FRONT.z], [s * 0.13, 0.94, 0.855], 0.034, CHROME), // horquilla
        rod([s * 0.13, 0.9, 0.87], [s * 0.13, 1.3, 0.72], 0.05, DARK),
        rod([s * 0.15, 0.58, -0.18], [s * 0.15, REAR.r, REAR.z], 0.04, STEEL), // basculante
        [round(0.17, 0.075, 0.075, 0.03), DARK, [s * 0.45, 1.43, 0.57]], // puños
        rod([s * 0.3, 1.43, 0.6], [s * 0.38, 1.57, 0.62], 0.012, STEEL),
        [round(0.13, 0.07, 0.03, 0.015), DARK, [s * 0.4, 1.59, 0.62]], // espejos
        [tube(0.028, 0.028, 0.2, 6), STEEL, [s * 0.26, 0.58, 0.12], ACROSS], // apoyapiés
      );

    const lights = [
      [ball(0.092, 10), 0xfff6c8, [0, 1.19, 0.945], [0, 0, 0], [1, 1, 0.5]],
      [round(0.18, 0.075, 0.05, 0.02), 0xff2a2a, [0, 1.12, -1.15]],
    ];
    for (const s of [-1, 1])
      lights.push(
        [ball(0.035, 8), 0xffb020, [s * 0.2, 1.1, 0.9]],
        [ball(0.035, 8), 0xffb020, [s * 0.15, 1.04, -1.1]],
      );

    /* rueda centrada en su eje: llanta, rin, rayos, maza y disco */
    const wheel = (radius, thick, wide) => {
      const R = radius - thick,
        inner = R - thick + 0.012,
        parts = [
          [ring(+R.toFixed(3), thick), TIRE, [0, 0, 0], [0, Q, 0], [1, 1, wide]],
          [ring(+inner.toFixed(3), 0.028), CHROME, [0, 0, 0], [0, Q, 0], [1, 1, 2]],
          [tube(0.075, 0.075, 0.26, 10), STEEL, [0, 0, 0], ACROSS],
          [tube(0.17, 0.17, 0.025, 16), STEEL, [-0.1, 0, 0], ACROSS],
        ];
      for (let k = 0; k < 3; k++)
        parts.push([round(0.045, +(inner * 2).toFixed(3), 0.05, 0.015), k ? STEEL : CHROME, [0, 0, 0], [(k * Math.PI) / 3, 0, 0]]);
      return merge(parts);
    };

    geos = {
      paint: merge(paint),
      solid: merge(solid),
      lights: merge(lights),
      front: wheel(FRONT.r, 0.085, 1.15),
      rear: wheel(REAR.r, 0.115, 1.3),
    };
    lit = new THREE.MeshLambertMaterial({ vertexColors: true });
    shine = new THREE.MeshBasicMaterial({ vertexColors: true });
  }

  function build(body, bm) {
    if (!geos) templates();
    const add = (geo, mat, y, z) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(0, y || 0, z || 0);
      body.add(m);
      return m;
    };
    add(geos.paint, bm);
    add(geos.solid, lit);
    add(geos.lights, shine);
    body.userData.wheels = [add(geos.rear, lit, REAR.r, REAR.z), add(geos.front, lit, FRONT.r, FRONT.z)];
    body.userData.radii = [REAR.r, FRONT.r];
    info.built++;
  }
  /* las líneas de neón quedan como filete en las tapas laterales */
  function fitNeon(car) {
    for (const m of car.body.children)
      if (m.material === car.mn) {
        m.position.set(Math.sign(m.position.x) * 0.232, 0.86, -0.3);
        m.scale.set(1, 0.55, 0.32);
        m.updateMatrix();
      }
    car.neonFit = true;
  }
  function reskin(car) {
    if (car.body.userData.wheels) return;
    for (const m of [...car.body.children]) if (m.userData.stock) car.body.remove(m);
    build(car.body, car.bm);
  }

  buildMoto = build; // las motos que se creen desde ahora ya salen con el modelo nuevo

  const baseBuild = CITY.build;
  CITY.build = async function () {
    for (const c of cars) if (c.moto) reskin(c);
    await baseBuild.call(CITY);
  };
  const baseMoto = motoUpdate;
  motoUpdate = function (dt) {
    const out = baseMoto.apply(this, arguments);
    for (const c of cars) {
      if (!c.moto) continue;
      if (c.mn && !c.neonFit) fitNeon(c);
      // la moto conserva el brillo en el piso, sin las barras laterales de los coches
      if (c.ug && c.ug.children[1].visible) c.ug.children[1].visible = c.ug.children[2].visible = false;
      const w = c.body.userData.wheels;
      if (!w || c.dead) continue;
      const speed = c.vx * Math.sin(c.h) + c.vz * Math.cos(c.h);
      if (Math.abs(speed) < 0.1) continue;
      for (let i = 0; i < 2; i++) w[i].rotation.x = (w[i].rotation.x + (speed * dt) / c.body.userData.radii[i]) % (Math.PI * 2);
      info.spun++;
    }
    return out;
  };

  return { info };
})();
