/* Ciudad Neón · formas suaves.
   Arma una sola malla con colores por vértice a partir de varias piezas (cajas redondeadas,
   cápsulas, esferas…), para tener más detalle sin sumar llamadas de dibujo.
   No crea nada al cargarse: así no altera la semilla con la que se genera el mundo. */
const SHAPES = (() => {
  const cache = new Map();
  const kept = (key, make) => {
    if (!cache.has(key)) cache.set(key, make().toNonIndexed());
    return cache.get(key);
  };

  /* caja de esquinas redondeadas, en medidas reales */
  const round = (w, h, d, r = 0.08) =>
    kept("r" + [w, h, d, r], () => {
      const g = new THREE.BoxGeometry(w, h, d, 4, 4, 4),
        p = g.attributes.position,
        n = g.attributes.normal,
        half = [w / 2, h / 2, d / 2],
        k = Math.min(r, ...half),
        v = [0, 0, 0],
        c = [0, 0, 0];
      for (let i = 0; i < p.count; i++) {
        v[0] = p.getX(i);
        v[1] = p.getY(i);
        v[2] = p.getZ(i);
        for (let a = 0; a < 3; a++) {
          // las dos filas intermedias se llevan al inicio de la curva
          const edge = half[a] - k;
          if (Math.abs(v[a]) < half[a] - 1e-6 && Math.abs(v[a]) > 1e-6) v[a] = Math.sign(v[a]) * edge;
          c[a] = Math.max(-edge, Math.min(edge, v[a]));
        }
        const dx = v[0] - c[0],
          dy = v[1] - c[1],
          dz = v[2] - c[2],
          len = Math.hypot(dx, dy, dz);
        if (len > 1e-6) {
          p.setXYZ(i, c[0] + (dx / len) * k, c[1] + (dy / len) * k, c[2] + (dz / len) * k);
          n.setXYZ(i, dx / len, dy / len, dz / len);
        }
      }
      return g;
    });
  const ball = (r, seg = 12) => kept("b" + [r, seg], () => new THREE.SphereGeometry(r, seg, Math.max(6, seg - 4)));
  const dome = (r, cut = 0.55, seg = 14) =>
    kept("d" + [r, cut, seg], () => new THREE.SphereGeometry(r, seg, 7, 0, Math.PI * 2, 0, Math.PI * cut));
  const tube = (top, bottom, h, seg = 10) =>
    kept("t" + [top, bottom, h, seg], () => new THREE.CylinderGeometry(top, bottom, h, seg));
  const ring = (r, t, arc = Math.PI * 2) => kept("o" + [r, t, arc], () => new THREE.TorusGeometry(r, t, 6, 20, arc));

  /* piezas: [geometría, color, posición, giro, escala] */
  function merge(parts) {
    let total = 0;
    for (const [g] of parts) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3),
      nor = new Float32Array(total * 3),
      col = new Float32Array(total * 3),
      m = new THREE.Matrix4(),
      nm = new THREE.Matrix3(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      v = new THREE.Vector3(),
      s = new THREE.Vector3(),
      t = new THREE.Vector3(),
      color = new THREE.Color();
    let o = 0;
    for (const [g, hex, at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1]] of parts) {
      m.compose(t.fromArray(at), q.setFromEuler(e.set(turn[0], turn[1], turn[2])), s.fromArray(scale));
      nm.getNormalMatrix(m);
      color.setHex(hex);
      const p = g.attributes.position,
        n = g.attributes.normal;
      for (let i = 0; i < p.count; i++, o += 3) {
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(pos, o);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, o);
        color.toArray(col, o);
      }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    out.setAttribute("color", new THREE.BufferAttribute(col, 3));
    out.computeBoundingSphere();
    return out;
  }

  let lit = null,
    glow = null;
  /* malla lista: sombreada o encendida (neón, luces) */
  function mesh(parts, shine) {
    if (!lit) {
      lit = new THREE.MeshLambertMaterial({ vertexColors: true });
      glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    }
    return new THREE.Mesh(merge(parts), shine ? glow : lit);
  }

  return { round, ball, dome, tube, ring, merge, mesh };
})();
