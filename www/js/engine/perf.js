/* Ciudad Neón · rendimiento.
   1) LOD por tamaño en pantalla: las piezas pequeñas y lejanas dejan de dibujarse.
      Usa `layers`, así que no toca `visible` ni ninguna lógica del juego.
   2) Resolución dinámica: baja la resolución interna si el equipo no sostiene ~40 fps. */
const PERF = (() => {
  const items = [];
  const LIMIT = [0.0085, 0.0055, 0.0034]; // radio/distancia mínimo según calidad
  let scanAt = 0,
    cullAt = 0,
    prev = 0,
    sum = 0,
    n = 0,
    scale = 1;

  function scan() {
    items.length = 0;
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.frustumCulled || o.userData.noLod) return;
      items.push(o);
    });
  }

  function cull() {
    const limit = LIMIT[STY.q],
      p = cam.position,
      zoom = AIM.on ? 0.4 : 1; // al apuntar se ve más lejos
    for (const o of items) {
      if (o.userData.replaced) continue;
      const g = o.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere(); // el juego cambia geometrías al vuelo
      const e = o.matrixWorld.elements,
        s = Math.hypot(e[0], e[1], e[2]) || 1,
        r = g.boundingSphere.radius * s;
      if (r > 6) continue;
      const d = Math.hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z);
      const show = d < 14 || r / d > limit * zoom;
      if (show) o.layers.enable(0);
      else o.layers.disable(0);
    }
  }

  const baseHeight = renderHeight;
  renderHeight = () =>
    STY.cur === "ps1" ? baseHeight() : Math.round(baseHeight() * scale);

  function applyScale(k) {
    k = Math.min(1, Math.max(0.62, k));
    if (Math.abs(k - scale) < 0.01) return;
    scale = k;
    RH = renderHeight();
    resize();
  }

  return {
    get scale() {
      return scale;
    },
    /* una vez por cuadro dibujado */
    tick(now) {
      const dt = now - prev;
      prev = now;
      if (now > scanAt) {
        scanAt = now + 1500;
        scan();
      }
      if (now > cullAt) {
        cullAt = now + 200;
        cull();
      }
      // solo se mide durante el juego (menú y ajustes dibujan a propósito más lento)
      if (APP.inMenu || cfgOpen || mapOpen || document.hidden || dt > 200) {
        sum = n = 0;
        return;
      }
      sum += dt;
      if (++n >= 90) {
        const avg = sum / n;
        sum = n = 0;
        if (avg > 25) applyScale(scale - 0.1);
        else if (avg < 18.5) applyScale(scale + 0.05);
      }
    },
  };
})();
