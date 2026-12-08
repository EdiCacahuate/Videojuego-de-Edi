/* Ciudad Neón · puestos de las tiendas.
   El núcleo creaba la armería y el Pay'n'Spray como un aro en medio del arroyo (SH). Aquí se
   llevan a la acera o a un hueco junto a la calle y se les da un local reconocible. Las
   posiciones salen de la propia ciudad (sin azar): son iguales en cada partida. */
const SHOPS = (() => {
  const RING = 2.2; // radio del aro ya en su sitio
  const placed = [];

  const SAMPLES = [[0, 0]];
  for (let i = 0; i < 12; i++) SAMPLES.push([Math.cos(i * 0.5236), Math.sin(i * 0.5236)]);

  /* postes de farola: no tienen caja de colisión propia, se leen de su malla instanciada */
  let poles = null;
  function lampPoles() {
    const list = [],
      m = new THREE.Matrix4();
    for (const o of scene.children) {
      const p = o.isInstancedMesh && o.geometry.parameters;
      if (!p || p.width !== 0.22 || p.height !== 6) continue;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        list.push([m.elements[12], m.elements[14]]);
      }
    }
    return list;
  }

  /* suelo libre: sin calle, agua, playa ni obstáculos */
  function clear(x, z, r) {
    if (Math.abs(x) > 345 || Math.abs(z) > 345 || beachZone(x, z) || inInt(x, z, r)) return false;
    for (const [a, b] of SAMPLES) {
      const px = x + a * r,
        pz = z + b * r;
      if (isRoad(px, pz) || water(px, pz)) return false;
    }
    if (poles.some(([px, pz]) => Math.hypot(px - x, pz - z) < r + 0.9)) return false;
    return !boxes.some((o) => o.h > 0.15 && x + r > o.x0 && x - r < o.x1 && z + r > o.z0 && z - r < o.z1);
  }
  const apart = (x, z) =>
    !MK.some((m) => Math.hypot(m.x - x, m.z - z) < 12) &&
    !placed.some((m) => Math.hypot(m.x - x, m.z - z) < 40) &&
    !DOORS.some((d) => Math.hypot(d.wx - x, d.wz - z) < 4.5) &&
    !LAD.some((l) => Math.hypot(l.wx - x, l.wz - z) < 4.5);

  /* sitio junto a la calle más cercana al punto original.
     (nx, nz) apunta desde la calle hacia el local. */
  function spot(from) {
    const road = ROADP.slice().sort(
      (a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z),
    );
    let fallback = null;
    for (const q of road) {
      if (fallback && Math.hypot(q.x - from.x, q.z - from.z) > 90) break;
      for (const side of [1, -1]) {
        const nx = Math.cos(q.h) * side,
          nz = -Math.sin(q.h) * side;
        for (let d = 5; d <= 15; d += 0.5) {
          const x = q.x + nx * d,
            z = q.z + nz * d;
          if (!clear(x, z, RING) || !apart(x, z)) continue;
          // se llega en línea recta desde la calzada
          let open = true;
          for (let k = 1; k < d - RING; k += 0.8)
            if (boxes.some((o) => o.h > 0.35 && Math.abs((o.x0 + o.x1) / 2 - (q.x + nx * k)) < (o.x1 - o.x0) / 2 + 1.1 && Math.abs((o.z0 + o.z1) / 2 - (q.z + nz * k)) < (o.z1 - o.z0) / 2 + 1.1))
              open = false;
          // ni farolas en la entrada
          if (poles.some(([px, pz]) => {
            const along = (px - q.x) * nx + (pz - q.z) * nz,
              aside = Math.abs((px - q.x) * nz - (pz - q.z) * nx);
            return along > 0 && along < d + RING && aside < RING + 0.8;
          })) open = false;
          if (!open) continue;
          const back = clear(x + nx * (RING + 0.9), z + nz * (RING + 0.9), 0.8);
          const found = { x, z, nx, nz, back, road: q };
          if (back) return found;
          fallback = fallback || found;
          break;
        }
      }
    }
    return fallback;
  }

  function board(group, texture, y, w, z) {
    for (const turn of [0, Math.PI]) {
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w / 4),
        new THREE.MeshBasicMaterial({ map: texture }),
      );
      face.position.set(0, y, z + (turn ? -0.03 : 0.03));
      face.rotation.y = turn;
      group.add(face);
    }
  }

  /* el local mira a la calle: +Z local = hacia atrás (lejos de la calzada) */
  function build(shop, at, signTexture) {
    const gun = shop.k === "gun",
      color = gun ? 0xff8f00 : 0xb98bff,
      group = new THREE.Group(),
      dark = new THREE.MeshLambertMaterial({ color: 0x2c2748 }),
      glow = new THREE.MeshBasicMaterial({ color });
    group.position.set(at.x, 0, at.z);
    group.rotation.y = Math.atan2(at.nx, at.nz);
    const part = (w, h, d, m, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    // colisión alineada con los ejes: se usa el rectángulo que envuelve la pieza girada
    const solid = (x, z, w, d, h) => {
      const c = Math.cos(group.rotation.y),
        s = Math.sin(group.rotation.y),
        wx = at.x + x * c + z * s,
        wz = at.z - x * s + z * c,
        hw = (Math.abs(w * c) + Math.abs(d * s)) / 2,
        hd = (Math.abs(w * s) + Math.abs(d * c)) / 2;
      addBox(wx - hw, wx + hw, wz - hd, wz + hd, h).nograb = true;
    };
    const name = signTexture(gun ? "ARMERÍA" : "PAY'N'SPRAY", color);
    if (gun) {
      const z = at.back ? RING + 0.8 : RING;
      if (at.back) {
        part(2.6, 1.05, 0.7, dark, 0, 0.52, z);
        part(2.7, 0.08, 0.8, glow, 0, 1.09, z);
        solid(0, z, 2.6, 0.7, 1.1);
      }
      for (const x of [-1.35, 1.35]) {
        part(0.14, 2.9, 0.14, dark, x, 1.45, z + 0.3);
        solid(x, z + 0.3, 0.2, 0.2, 2.9);
      }
      part(3.1, 0.14, 1.3, dark, 0, 2.95, z);
      part(3.1, 0.06, 0.06, glow, 0, 2.9, z - 0.66);
      board(group, name, 3.4, 3.0, z - 0.4);
    } else {
      // pórtico de lavado: se pasa por debajo con el coche
      for (const x of [-RING - 0.25, RING + 0.25]) {
        part(0.3, 3.6, 0.3, dark, x, 1.8, 0);
        part(0.08, 3.2, 0.32, glow, x * 0.94, 1.7, 0);
        solid(x, 0, 0.32, 0.32, 3.6);
      }
      part(2 * RING + 0.8, 0.3, 0.4, dark, 0, 3.75, 0);
      board(group, name, 4.45, 4.4, 0);
    }
    scene.add(group);
  }

  function place(signTexture) {
    poles = lampPoles();
    for (const shop of SH) {
      const at = spot(shop);
      if (!at) continue; // sin sitio válido se queda donde estaba
      const icon = ICONS.find((i) => i.s.position.x === shop.x && i.s.position.z === shop.z),
        marker = shop.ring.parent;
      shop.x = at.x;
      shop.z = at.z;
      marker.position.set(at.x, 0, at.z);
      marker.scale.set(RING / 3, 0.7, RING / 3);
      if (icon) {
        icon.s.position.x = at.x;
        icon.s.position.z = at.z;
      }
      build(shop, at, signTexture);
      placed.push(at);
    }
  }

  return { place, placed, lampPoles };
})();
