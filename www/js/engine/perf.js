/* Ciudad Neón · rendimiento.
   1) LOD: las piezas pequeñas o que quedan detrás de la niebla dejan de dibujarse.
      Usa `layers`, así que no toca `visible` ni ninguna lógica del juego.
   2) Límite de cuadros según el perfil (ahorra batería y temperatura).
   3) Resolución dinámica y, en modo automático, cambio de perfil si no se sostiene. */
const PERF = (() => {
  const items = [];
  let scanAt = 0,
    cullAt = 0,
    prev = 0,
    sum = 0,
    n = 0,
    scale = 1,
    slow = 0,
    fast = 0,
    due = 0;
  const center = new THREE.Vector3();

  function scan() {
    items.length = 0;
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.frustumCulled || o.userData.noLod) return;
      if (o.material && o.material.fog === false) return;
      items.push(o);
    });
  }

  function cull() {
    const limit = QUALITY.cfg.lod,
      far = scene.fog.far,
      p = cam.position,
      zoom = AIM.on ? 0.4 : 1; // al apuntar se ve más lejos
    for (const o of items) {
      if (o.userData.replaced) continue;
      const g = o.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere(); // el juego cambia geometrías al vuelo
      const e = o.matrixWorld.elements,
        s = Math.hypot(e[0], e[1], e[2]) || 1,
        r = g.boundingSphere.radius * s;
      // lo que está por completo detrás de la niebla no se ve: no se dibuja
      center.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
      const hidden = center.distanceTo(p) - r > far * (AIM.on ? 1.3 : 1.02);
      if (hidden) {
        o.layers.disable(0);
        continue;
      }
      let show = true;
      if (r <= 6 && !o.userData.farOnly) {
        const d = Math.hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z);
        show = d < 14 || r / d > limit * zoom;
      }
      if (show) o.layers.enable(0);
      else o.layers.disable(0);
    }
  }

  const baseHeight = renderHeight;
  renderHeight = () => Math.round(baseHeight() * scale);

  /* límite de cuadros: se saltan los repintados que sobran */
  const baseLoop = loop;
  loop = function (t) {
    const gap = 1000 / QUALITY.fps;
    if (t < due - 3) return void requestAnimationFrame(loop);
    due = Math.max(due + gap, t + gap - 3);
    baseLoop(t);
  };

  function applyScale(k) {
    k = Math.min(1, Math.max(QUALITY.cfg.minScale, k));
    if (Math.abs(k - scale) < 0.01) return;
    scale = k;
    RH = renderHeight();
    resize();
  }

  function judge(avg, now) {
    const target = 1000 / QUALITY.fps;
    if (avg > target * 1.45) {
      fast = 0;
      if (scale > QUALITY.cfg.minScale + 0.01) applyScale(scale - 0.1);
      else if (++slow >= 3 && QUALITY.adapt(-1, now)) change();
    } else if (avg < target * 1.12) {
      slow = 0;
      if (scale < 0.999) applyScale(scale + 0.05);
      else if (++fast >= 25 && QUALITY.adapt(1, now)) change();
    }
  }
  function change() {
    slow = fast = 0;
    scale = 1;
    applyStyle();
  }

  return {
    get scale() {
      return scale;
    },
    judge,
    /* cambio de perfil: se vuelve a medir desde cero */
    reset() {
      scale = 1;
      slow = fast = sum = n = 0;
      scanAt = cullAt = 0;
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
        judge(avg, now);
      }
    },
  };
})();
