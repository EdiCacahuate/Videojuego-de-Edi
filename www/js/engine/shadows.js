/* Ciudad Neón · sombras reales del sol y la luna (perfiles Alto y Máximo).
   El mapa de sombras solo cubre los alrededores del jugador, así su coste no depende
   del tamaño de la ciudad. En los perfiles bajos quedan las sombras de contacto. */
const SHADOWS = (() => {
  let size = 0,
    markAt = 0;
  const HALF = 46,
    anchor = new THREE.Vector3(),
    dir = new THREE.Vector3(),
    saved = new THREE.Vector3();
  scene.add(sun.target);

  /* quién proyecta y quién recibe: nada transparente ni sin iluminación */
  function mark() {
    scene.traverse((o) => {
      if (!o.isMesh || o.userData.shadowSet) return;
      o.userData.shadowSet = true;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || m.isMeshBasicMaterial || m.isShaderMaterial || m.transparent) return;
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      if (!g.boundingSphere) g.computeBoundingSphere();
      const flat = g.boundingBox.max.y - g.boundingBox.min.y < 0.35;
      // personajes y vehículos (piezas pequeñas) proyectan sombra pero no la reciben:
      // así se siguen leyendo bien de noche entre edificios
      o.receiveShadow = m === groundM || g.boundingSphere.radius > 3.2;
      o.castShadow = !flat && m !== groundM;
    });
  }

  function apply() {
    const next = QUALITY.cfg.shadow;
    if (next === size) return;
    const toggled = !!next !== !!size;
    size = next;
    renderer.shadowMap.enabled = !!size;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.castShadow = !!size;
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    if (size) {
      sun.shadow.mapSize.set(size, size);
      const c = sun.shadow.camera;
      c.left = c.bottom = -HALF;
      c.right = c.top = HALF;
      c.near = 1;
      c.far = 240;
      c.updateProjectionMatrix();
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.05;
      mark();
    }
    if (toggled)
      scene.traverse((o) => {
        if (!o.material) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true;
      });
  }

  const baseStyle = applyStyle;
  applyStyle = function () {
    baseStyle();
    apply();
  };

  const baseDraw = renderFrame;
  renderFrame = function () {
    if (!size) return baseDraw();
    const now = performance.now();
    if (now > markAt) {
      markAt = now + 2000;
      mark();
    }
    // el foco de sombras sigue a la cámara de juego, ajustado a la rejilla para que no "hierva"
    const texel = (HALF * 2) / size,
      p = APP.inMenu ? cam.position : pp();
    anchor.set(Math.round(p.x / texel) * texel, 0, Math.round(p.z / texel) * texel);
    // dentro de una sala no hay sol: el foco se aparta en lugar de recompilar materiales
    if (curInt || PS.pk) anchor.y = -900;
    saved.copy(sun.position);
    dir.copy(saved).normalize().multiplyScalar(110);
    sun.position.copy(anchor).add(dir);
    sun.target.position.copy(anchor);
    sun.target.updateMatrixWorld();
    // algo más de luz ambiente compensa las zonas en sombra
    const ambient = hemi.intensity;
    hemi.intensity = ambient * 1.18;
    baseDraw();
    hemi.intensity = ambient;
    sun.position.copy(saved);
  };

  return {
    mark,
    get size() {
      return size;
    },
  };
})();
