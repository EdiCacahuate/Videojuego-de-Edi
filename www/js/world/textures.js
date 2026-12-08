/* Ciudad Neón · texturas dibujadas por código: fachadas y paleta de edificios. */
(() => {
  let seed = 4242;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (list) => list[(rand() * list.length) | 0];

  function noise(g, n, alpha) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = (rand() < 0.6 ? "rgba(0,0,0," : "rgba(255,255,255,") + alpha + ")";
      g.fillRect((rand() * 128) | 0, (rand() * 128) | 0, 2, 2);
    }
  }

  /* cada familia define su fachada y dónde están las ventanas [x,y,ancho,alto] */
  const FAMILIES = {
    win: {
      // departamentos: balcones y ventanas en parejas
      windows: [0, 1].flatMap((r) => [0, 1, 2].map((c) => [10 + c * 40, 14 + r * 64, 28, 34])),
      lights: ["#ffc66b", "#ffe9b8", "#7fe6ff", "#ff7ac6"],
      lit: 0.46,
      wall(g) {
        g.fillStyle = "#b9b6c8";
        g.fillRect(0, 0, 128, 128);
        noise(g, 380, 0.09);
        for (const y of [0, 64]) {
          g.fillStyle = "#6f6a86";
          g.fillRect(0, y + 54, 128, 6);
          g.fillStyle = "#e6e3f2";
          g.fillRect(0, y + 53, 128, 2);
          g.fillStyle = "#4a4664";
          for (let x = 4; x < 128; x += 8) g.fillRect(x, y + 60, 2, 4);
        }
        g.fillStyle = "#8a86a0";
        g.fillRect(0, 0, 4, 128);
      },
    },
    glass: {
      // torre de cristal: bandas horizontales continuas
      windows: [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => [2 + c * 32, 5 + r * 32, 28, 21])),
      lights: ["#4fe3ff", "#bff2ff", "#8f6bff", "#ff5fc0", "#ffe3a0"],
      lit: 0.3,
      pane: ["#c4dcff", "#5a6cb0"],
      streak: true,
      wall(g) {
        g.fillStyle = "#aab4e0";
        g.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y += 32) {
          g.fillStyle = "#eef1ff";
          g.fillRect(0, y, 128, 2);
          g.fillStyle = "#7680b0";
          g.fillRect(0, y + 27, 128, 4);
        }
        // montantes verticales: sin ellos la torre parecía una persiana
        g.fillStyle = "#e4e9ff";
        for (let x = 0; x < 128; x += 64) g.fillRect(x, 0, 3, 128);
      },
    },
    brick: {
      // edificio viejo: ladrillo, marcos y ductos
      windows: [[16, 28, 30, 44], [76, 28, 30, 44]],
      lights: ["#ffb24d", "#ffdc8a", "#ff8f5a", "#9ff5e0"],
      lit: 0.58,
      wall(g) {
        g.fillStyle = "#a9807c";
        g.fillRect(0, 0, 128, 128);
        g.fillStyle = "#6c4a55";
        for (let y = 0; y < 128; y += 8) {
          g.fillRect(0, y, 128, 1);
          for (let x = (y % 16) / 1; x < 128; x += 16) g.fillRect(x, y, 1, 8);
        }
        noise(g, 300, 0.12);
        g.fillStyle = "#d8c2c4";
        for (const x of [12, 72]) {
          g.fillRect(x, 22, 38, 5);
          g.fillRect(x, 73, 38, 5);
        }
        g.fillStyle = "#3d3348";
        g.fillRect(118, 0, 5, 128);
        g.fillRect(0, 108, 128, 3);
      },
    },
    ind: {
      // bodega: lámina acanalada, rejillas y óxido
      windows: [[12, 28, 40, 14], [76, 28, 40, 14]],
      lights: ["#ffa04d", "#8dffc0", "#7fd8ff"],
      lit: 0.5,
      wall(g) {
        g.fillStyle = "#a3a8bd";
        g.fillRect(0, 0, 128, 128);
        for (let x = 0; x < 128; x += 8) {
          g.fillStyle = "#6a6f88";
          g.fillRect(x, 0, 3, 128);
          g.fillStyle = "#d3d7ea";
          g.fillRect(x + 4, 0, 1, 128);
        }
        for (let i = 0; i < 10; i++) {
          g.fillStyle = "rgba(150,80,60,.28)";
          g.fillRect((rand() * 124) | 0, (rand() * 70) | 0, 3, 30 + rand() * 30);
        }
        g.fillStyle = "#4d5068";
        g.fillRect(0, 62, 128, 4);
        g.fillRect(0, 118, 128, 10);
      },
    },
  };

  function build(family) {
    const f = FAMILIES[family];
    const map = hdCanvas((g) => {
      f.wall(g);
      for (const [x, y, w, h] of f.windows) {
        g.fillStyle = "#262a45";
        g.fillRect(x - 2, y - 2, w + 4, h + 4);
        const pane = f.pane || ["#7d8cc4", "#232949"];
        const grad = g.createLinearGradient(0, y, 0, y + h);
        grad.addColorStop(0, pane[0]);
        grad.addColorStop(1, pane[1]);
        g.fillStyle = grad;
        g.fillRect(x, y, w, h);
        g.fillStyle = "rgba(255,255,255,.2)";
        if (f.streak) {
          // reflejo diagonal del cielo en cada cristal
          g.beginPath();
          g.moveTo(x + w * 0.15, y + h);
          g.lineTo(x + w * 0.45, y);
          g.lineTo(x + w * 0.62, y);
          g.lineTo(x + w * 0.32, y + h);
          g.fill();
        } else g.fillRect(x + 3, y + 2, 3, h - 4);
      }
    });
    const em = [0, 1, 2].map(() =>
      hdCanvas((g) => {
        g.fillStyle = "#000";
        g.fillRect(0, 0, 128, 128);
        const main = pick(f.lights);
        for (const [x, y, w, h] of f.windows) {
          if (rand() > f.lit) continue;
          // un color dominante por variante: menos confeti, más intención
          g.fillStyle = rand() < 0.75 ? main : pick(f.lights);
          g.globalAlpha = 0.55 + rand() * 0.45;
          g.fillRect(x, y, w, h);
          g.globalAlpha = 1;
          g.fillStyle = "rgba(0,0,0,.45)";
          g.fillRect(x + w / 2 - 1, y, 2, h);
          if (rand() < 0.4) g.fillRect(x, y, w, h * (0.25 + 0.3 * rand()));
          if (rand() < 0.2) g.fillRect(x + 4, y + h * 0.5, 6, h * 0.5);
        }
      }),
    );
    for (const t of [map, ...em]) t.anisotropy = 4;
    return { map, em };
  }

  mkHD = function () {
    HDT = {};
    for (const family of Object.keys(FAMILIES)) HDT[family] = build(family);
  };

  /* tonos de fachada: oscuros y saturados para que el neón destaque */
  const TONES = {
    win: [0x6d6a9e, 0x5b7794, 0x8a6a94, 0x5f6482, 0x7a7488],
    glass: [0x5668b0, 0x3f7f9c, 0x7456a8, 0x4a5a86],
    brick: [0x9a5f62, 0x7d5470, 0x8c6a58, 0x6e4d5e],
    ind: [0x6c7490, 0x74687e, 0x586a76],
  };
  const baseFacades = facades;
  const toned = []; // [material, tono nocturno]
  facades = function (hd) {
    baseFacades(hd);
    toned.length = 0;
    for (const b of BLDL) {
      const tones = TONES[b.tex];
      if (!tones) continue;
      const i = Math.abs(Math.round(b.x * 7 + b.z * 13)) % tones.length;
      b.m.material.color.setHex(hd ? tones[i] : b.col);
      if (hd) toned.push([b.m.material, tones[i]]);
    }
    lastDay = -1;
  };
  /* de día las fachadas se aclaran (de noche vuelven a su tono para que resalte el neón) */
  let lastDay = -1;
  const lighten = () => {
    const day = Math.round((1 - night) * 20) / 20;
    if (day === lastDay) return;
    lastDay = day;
    for (const [material, hex] of toned) material.color.setHex(hex).multiplyScalar(1 + 0.5 * day);
  };
  const baseUpdate = dayUpdate;
  dayUpdate = function (dt) {
    baseUpdate(dt);
    lighten();
  };
  HDT = null;
})();
