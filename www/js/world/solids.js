/* Ciudad Neón · colisiones de la arquitectura que antes se atravesaba.
   Sólido: equipos y antenas de azotea, postes de farolas y semáforos, troncos de parque,
   marquesinas y balcones (estos dos últimos los registra world/city.js al dibujarlos).
   Decorativo: copas de árboles, letreros, cables, banderines y hologramas. */
const SOLIDS = (() => {
  const info = { gear: 0, poles: 0, trunks: 0, ledges: 0, moved: 0 };
  let fallback = null; // equipos de azotea visibles en el perfil sin detalle

  function column(x, z, w, d, top, extra) {
    const b = addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, top);
    b.nograb = true;
    return Object.assign(b, extra);
  }
  /* losa en voladizo: se puede pisar y se pasa por debajo */
  function ledge(x, z, w, d, top) {
    const b = column(x, z, w, d, top);
    b.y0 = Math.max(3.2, top - 0.2); // por debajo de 3,2 m el motor la trataría como un muro
    b.ledge = true;
    info.ledges++;
    return b;
  }

  /* se leen antes de construir (las mallas originales aún existen) y se añaden después,
     para que el reparto del mobiliario de world/city.js no cambie */
  function findPoles() {
    const found = [];
    for (const [x, z] of SHOPS.lampPoles()) found.push([x, z, 0.24, 6, { thin: true }]);
    for (const o of scene.children) {
      const p = o.isMesh && !o.isInstancedMesh && o.geometry.parameters;
      if (!p || p.depth !== p.width) continue;
      const { x, y, z } = o.position;
      if (p.width === 0.4 && p.height === 6) found.push([x, z, 0.4, 6, { thin: true }]); // semáforo
      else if (p.width === 0.6 && p.height === 8) found.push([x, z, 0.6, y + 4, null]); // antena de rascacielos
    }
    return found;
  }
  function poles(found) {
    for (const [x, z, w, top, extra] of found) {
      column(x, z, w, w, top, extra);
      if (extra) info.poles++;
      else info.gear++;
    }
  }

  function roofGear() {
    if (!DETG) {
      mkDetail();
      DETG.visible = QUALITY.cfg.detail;
    }
    const geometry = new THREE.BoxGeometry(1, 1, 1),
      material = new THREE.MeshLambertMaterial({ color: 0x8b8f9a });
    fallback = new THREE.InstancedMesh(geometry, material, ROOFGEAR.length);
    fallback.frustumCulled = false;
    const dummy = new THREE.Object3D();
    ROOFGEAR.forEach(([x, z, w, d, y0, y1], i) => {
      column(x, z, w, d, y1);
      dummy.position.set(x, (y0 + y1) / 2, z);
      dummy.scale.set(w, y1 - y0, d);
      dummy.updateMatrix();
      fallback.setMatrixAt(i, dummy.matrix);
      info.gear++;
    });
    fallback.visible = !QUALITY.cfg.detail;
    scene.add(fallback);
  }

  /* coleccionables que quedaban dentro de un equipo: se corren a un lado en la misma azotea */
  function uncover() {
    const inGear = (x, y, z, margin) =>
      ROOFGEAR.some(([gx, gz, w, d, y0, y1]) =>
        Math.abs(x - gx) < w / 2 + margin && Math.abs(z - gz) < d / 2 + margin && y >= y0 - 0.2 && y < y1 - 0.2);
    function side(o) {
      const y = o.y || 0;
      if (!inGear(o.x, y, o.z, 0.5)) return null;
      // altura del techo del edificio: la base del equipo que lo tapa
      const roof = ROOFGEAR.find(([gx, gz, w, d, y0, y1]) =>
        Math.abs(o.x - gx) < w / 2 + 0.5 && Math.abs(o.z - gz) < d / 2 + 0.5 && y >= y0 - 0.2 && y < y1 - 0.2)[4];
      for (let r = 1; r <= 7; r += 0.5)
        for (let a = 0; a < 16; a++) {
          const x = o.x + Math.cos(a * 0.3927) * r,
            z = o.z + Math.sin(a * 0.3927) * r;
          if (!inGear(x, y, z, 0.9) && !overlaps(x, z, 0.6, y) && Math.abs(groundAt(x, z, roof) - roof) < 0.2)
            return { x, z };
        }
      return null;
    }
    for (const list of [PK, ORBS, VINYLS.items])
      for (const o of list) {
        const to = side(o);
        if (!to) continue;
        o.x = to.x;
        o.z = to.z;
        if (o.g) {
          o.g.position.x = to.x;
          o.g.position.z = to.z;
        }
        info.moved++;
      }
  }

  function trunks(list) {
    for (const [x, z] of list) {
      column(x, z, 0.5, 0.5, 2.6, { thin: true });
      info.trunks++;
    }
  }

  const baseBuild = CITY.build;
  CITY.build = async function () {
    const found = findPoles();
    await baseBuild.call(CITY);
    poles(found);
    roofGear();
    uncover();
    trunks(NATURE.info.parkList || []);
  };

  // al reiniciar la partida el núcleo vuelve a crear los recogibles en su sitio original
  const baseReset = hardReset;
  hardReset = function () {
    baseReset.apply(this, arguments);
    if (fallback) uncover();
  };

  const baseDraw = renderFrame;
  renderFrame = function () {
    if (fallback) fallback.visible = !QUALITY.cfg.detail;
    baseDraw.apply(this, arguments);
  };

  return { info, ledge };
})();
