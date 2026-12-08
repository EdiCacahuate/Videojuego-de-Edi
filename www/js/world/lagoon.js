/* Ciudad Neón · cierre del paseo de Laguna Neón.
   En el suroeste la franja de tierra se vuelve un filo y el paseo se cortaba. Aquí continúa
   sobre un malecón de piedra y madera que completa la vuelta (a pie o en vehículo) y suma
   un mirador hacia el mar. La altura se registra en SPANS, igual que los puentes. */
const LAGOON = (() => {
  const H = 0.74, // sobre las rocas de la orilla (0,72) y alcanzable desde el agua
    FROM = 29, // el paseo original usa 120 tramos por vuelta
    TO = 61,
    RAMP = 4,
    MID = 47, // radio del paseo
    HALF = 2.4,
    RIN = MID - HALF,
    ROUT = MID + HALF,
    LOOK = 45, // tramo donde sale el mirador
    LOOKR = 51.6,
    LOOKW = 5.2;
  const info = { rails: 0, fills: 0, cells: 0, benches: [] };
  const TAU = Math.PI * 2;

  const angle = (i) => (i / 120) * TAU;
  const at = (i, r) => [LAG.x + r * Math.cos(angle(i)), LAG.z + r * Math.sin(angle(i))];
  const rise = (i) => H * clamp(Math.min(i - FROM, TO - i) / RAMP, 0, 1);
  const look = at(LOOK, LOOKR);

  function height(z, x) {
    if (Math.hypot(x - look[0], z - look[1]) < LOOKW) return H;
    const dx = x - LAG.x,
      dz = z - LAG.z,
      r = Math.hypot(dx, dz);
    if (r < RIN || r > ROUT) return 0;
    const i = (((Math.atan2(dz, dx) + TAU) % TAU) / TAU) * 120;
    return i > FROM && i < TO ? rise(i) : 0;
  }

  function sign(text) {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 96;
    const g = cv.getContext("2d");
    g.fillStyle = "#140c26";
    g.fillRect(0, 0, 512, 96);
    g.strokeStyle = g.fillStyle = "#45fff0";
    g.lineWidth = 6;
    g.strokeRect(6, 6, 500, 84);
    g.font = '700 44px "Orbitron", "Arial Narrow", sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 50, 470);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: t, color: 0xb4b4b4 });
  }

  function build() {
    const { quad, block, flush } = RELIEF.maker(),
      solid = RELIEF.solid;
    SPANS.push({
      x0: Math.min(LAG.x - ROUT, look[0] - LOOKW),
      x1: LAG.x + ROUT,
      z0: LAG.z - ROUT,
      z1: Math.max(LAG.z + ROUT, look[1] + LOOKW),
      h: height,
    });
    const rail = (x, z, y) => {
      solid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, y + 0.95);
      info.rails++;
    };
    const inLook = (x, z, margin) => Math.hypot(x - look[0], z - look[1]) < LOOKW + margin;

    /* tablero, costados y pretil */
    for (let i = FROM; i < TO; i += 0.5) {
      const j = i + 0.5,
        a = rise(i),
        b = rise(j),
        [ix, iz] = at(i, RIN),
        [ox, oz] = at(i, ROUT),
        [jx, jz] = at(j, RIN),
        [px, pz] = at(j, ROUT);
      quad(Math.floor(i) % 2 ? "plank" : "plank2", [ix, a + 0.03, iz], [ox, a + 0.03, oz], [px, b + 0.03, pz], [jx, b + 0.03, jz]);
      quad("stone", [ix, -1.9, iz], [ix, a + 0.03, iz], [jx, b + 0.03, jz], [jx, -1.9, jz]);
      quad("stone", [ox, -1.9, oz], [ox, a + 0.03, oz], [px, b + 0.03, pz], [px, -1.9, pz]);
      if (i < FROM + RAMP || j > TO - RAMP) continue;
      for (const [r, color] of [
        [RIN + 0.18, "cyan"],
        [ROUT - 0.18, "pink"],
      ]) {
        const [x, z] = at(i, r),
          [x2, z2] = at(j, r);
        if (color === "pink" && inLook(x, z, -0.3)) continue; // paso al mirador
        const len = Math.hypot(x2 - x, z2 - z),
          turn = Math.atan2(x2 - x, z2 - z),
          mx = (x + x2) / 2,
          mz = (z + z2) / 2;
        block("wood", 0.22, 0.4, len + 0.06, mx, H + 0.2, mz, turn);
        block(color, 0.1, 0.1, len + 0.06, mx, H + 0.92, mz, turn);
        block("wood", 0.12, 0.6, 0.12, x, H + 0.62, z);
        rail(x, z, H);
        rail(mx, mz, H);
      }
    }

    /* mirador */
    const N = 28;
    for (let k = 0; k < N; k++) {
      const a = (k / N) * TAU,
        b = ((k + 1) / N) * TAU,
        x = look[0] + LOOKW * Math.cos(a),
        z = look[1] + LOOKW * Math.sin(a),
        x2 = look[0] + LOOKW * Math.cos(b),
        z2 = look[1] + LOOKW * Math.sin(b);
      quad("plank2", [look[0], H + 0.04, look[1]], [x, H + 0.04, z], [x2, H + 0.04, z2], [look[0], H + 0.04, look[1]]);
      quad("stone", [x, -1.9, z], [x, H + 0.04, z], [x2, H + 0.04, z2], [x2, -1.9, z2]);
      if (Math.hypot(x - LAG.x, z - LAG.z) < ROUT + 0.2) continue;
      const rx = look[0] + (LOOKW - 0.2) * Math.cos(a),
        rz = look[1] + (LOOKW - 0.2) * Math.sin(a),
        sx = look[0] + (LOOKW - 0.2) * Math.cos(b),
        sz = look[1] + (LOOKW - 0.2) * Math.sin(b),
        turn = Math.atan2(sx - rx, sz - rz),
        len = Math.hypot(sx - rx, sz - rz);
      block("pink", 0.1, 0.1, len + 0.05, (rx + sx) / 2, H + 0.95, (rz + sz) / 2, turn);
      block("wood", 0.12, 0.95, 0.12, rx, H + 0.47, rz);
      rail(rx, rz, H);
      rail((rx + sx) / 2, (rz + sz) / 2, H);
    }
    // dirección hacia el mar y su perpendicular
    const out = angle(LOOK),
      ux = Math.cos(out),
      uz = Math.sin(out),
      face = Math.atan2(ux, uz);
    // dos bancas mirando al mar
    for (const side of [-2.4, 2.4]) {
      const x = look[0] + ux * 1.6 - uz * side,
        z = look[1] + uz * 1.6 + ux * side;
      block("wood", 1.8, 0.12, 0.6, x, H + 0.5, z, face);
      block("wood", 1.8, 0.6, 0.12, x - ux * 0.3, H + 0.86, z - uz * 0.3, face);
      for (const e of [-0.75, 0.75]) block("iron", 0.12, 0.5, 0.5, x + uz * e, H + 0.25, z - ux * e, face);
      const seat = solid(x - 0.55, x + 0.55, z - 0.55, z + 0.55, H + 0.55);
      seat.thin = true;
      info.benches.push({ x, z, y: H, seat: 0.56, face });
    }
    // telescopio en la punta
    {
      const x = look[0] + ux * 4,
        z = look[1] + uz * 4;
      block("iron", 0.16, 1.1, 0.16, x, H + 0.55, z);
      block("cyan", 0.28, 0.26, 0.8, x, H + 1.2, z, face);
      solid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, H + 1.35);
    }
    // arco de entrada con letrero
    {
      const [x, z] = at(LOOK, ROUT - 0.2),
        tx = -uz,
        tz = ux;
      for (const e of [-2.9, 2.9]) {
        block("iron", 0.26, 3.6, 0.26, x + tx * e, H + 1.8, z + tz * e);
        solid(x + tx * e - 0.3, x + tx * e + 0.3, z + tz * e - 0.3, z + tz * e + 0.3, H + 3.6);
      }
      const text = sign("MIRADOR LAGUNA"),
        plate = new THREE.PlaneGeometry(5.8, 1.1);
      for (const [turn, off] of [
        [Math.PI, -0.03],
        [0, 0.03],
      ]) {
        const board = new THREE.Mesh(plate, text);
        board.position.set(x + ux * off, H + 3.3, z + uz * off);
        board.rotation.y = face + turn;
        scene.add(board);
      }
    }
    /* faroles y guirnaldas, como en el resto del paseo */
    const lamps = [];
    for (let i = FROM + 4; i <= TO - 3; i += 5) {
      const [x, z] = at(i, ROUT + 0.35);
      if (inLook(x, z, 0.4)) continue;
      block("iron", 0.22, 3.8, 0.22, x, 1.9, z);
      block(["cyan", "pink", "gold"][lamps.length % 3], 0.55, 0.55, 0.55, x, 4, z);
      lamps.push([x, z, i]);
    }
    for (let k = 1; k < lamps.length; k++) {
      const [ax, az, ai] = lamps[k - 1],
        [bx, bz, bi] = lamps[k];
      if (bi - ai > 5) continue;
      for (let t = 0.12; t < 0.95; t += 0.12)
        block(["gold", "pink", "cyan"][Math.round(8 * t) % 3], 0.14, 0.14, 0.14, ax + (bx - ax) * t, 3.75 - 0.55 * Math.sin(Math.PI * t), az + (bz - az) * t);
    }

    /* el malecón es macizo: lanchas y nadadores no lo atraviesan */
    for (let i = FROM + RAMP * 0.5; i <= TO - RAMP * 0.5; i += 0.75) {
      const [x, z] = at(i, MID);
      if (![[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => waterWV(x + a, z + b))) continue;
      solid(x - 1.7, x + 1.7, z - 1.7, z + 1.7, 0.05, { wet: true });
      info.fills++;
    }
    solid(look[0] - 3.4, look[0] + 3.4, look[1] - 3.4, look[1] + 3.4, 0.05, { wet: true });

    // encima del malecón ya no es agua: ni se hunden los coches ni se bloquea el paso
    for (let j = 0; j < NC; j++)
      for (let i = 0; i < NC; i++) {
        const x = (i + 0.5) * CS - E,
          z = (j + 0.5) * CS - E;
        if (WG[j * NC + i] && Math.abs(x - LAG.x) < 62 && Math.abs(z - LAG.z) < 62 && height(z, x) > 0) {
          WG[j * NC + i] = 0;
          info.cells++;
        }
      }

    const side = THREE.DoubleSide,
      lambert = (color) => new THREE.MeshLambertMaterial({ color, side }),
      basic = (color) => new THREE.MeshBasicMaterial({ color, side });
    flush(
      {
        plank: lambert(0x9a6a3f),
        plank2: lambert(0x8a5d36),
        stone: lambert(0x5f6270),
        wood: lambert(0x6b4a2e),
        iron: lambert(0x2d3440),
        cyan: basic(0x2aa9b8),
        pink: basic(0xc4357f),
        gold: basic(0xc99a2e),
      },
      "malecon",
    );
    map(oc, (x, z) => [E + MM - x, E + MM - z], 1);
    RELIEF.raise();
  }

  /* trazo del malecón en el minimapa y en el mapa grande */
  function map(g, toPx, scale) {
    g.strokeStyle = g.fillStyle = "#b08a5c";
    g.lineWidth = HALF * 2 * scale;
    g.beginPath();
    for (let i = FROM; i <= TO; i++) {
      const [x, z] = at(i, MID),
        [u, v] = toPx(x, z);
      if (i === FROM) g.moveTo(u, v);
      else g.lineTo(u, v);
    }
    g.stroke();
    const [u, v] = toPx(look[0], look[1]);
    g.beginPath();
    g.arc(u, v, LOOKW * scale, 0, TAU);
    g.fill();
  }

  const baseBuild = CITY.build;
  CITY.build = async function () {
    await baseBuild.call(CITY);
    build();
  };
  const baseBig = bigBase;
  bigBase = function () {
    const cv = baseBig.apply(this, arguments);
    map(cv.getContext("2d"), (x, z) => [(BR2 - x) * BPX, (BR2 - z) * BPX], BPX);
    return cv;
  };

  return { info, height, look: { x: look[0], z: look[1] }, at, FROM, TO, H };
})();
