/* Ciudad Neón · banco de instrumentos.
   Cada sonido se calcula aquí la primera vez que se usa (no hay archivos de audio ni licencias
   ajenas) y queda guardado como una muestra: suena mucho más rico que un oscilador suelto y en
   el teléfono solo cuesta reproducirlo. */
const BANK = (() => {
  const RATE = 32000;
  const TAU = Math.PI * 2;
  const cache = new Map();
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* azar propio: no toca Math.random, que fija cómo se genera la ciudad */
  function noise(seed) {
    let v = (seed % 2147483646) + 1;
    return () => ((v = (v * 48271) % 2147483647) / 2147483647) * 2 - 1;
  }

  /* filtro de segundo orden (fórmulas de R. Bristow-Johnson), sobre el propio arreglo */
  function filter(d, type, f, q = 0.707, db = 0) {
    const w = (TAU * f) / RATE,
      c = Math.cos(w),
      alpha = Math.sin(w) / (2 * q),
      A = Math.pow(10, db / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === "lp") [b0, b1, b2, a0, a1, a2] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + alpha, -2 * c, 1 - alpha];
    else if (type === "hp") [b0, b1, b2, a0, a1, a2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + alpha, -2 * c, 1 - alpha];
    else if (type === "bp") [b0, b1, b2, a0, a1, a2] = [alpha, 0, -alpha, 1 + alpha, -2 * c, 1 - alpha];
    else [b0, b1, b2, a0, a1, a2] = [1 + alpha * A, -2 * c, 1 - alpha * A, 1 + alpha / A, -2 * c, 1 - alpha / A];
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    for (let i = 0; i < d.length; i++) {
      const x = d[i],
        y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      d[i] = y;
    }
    return d;
  }
  const make = (secs, fn) => {
    const d = new Float32Array(Math.round(secs * RATE));
    for (let i = 0; i < d.length; i++) d[i] = fn(i / RATE, i);
    return d;
  };
  const mix = (a, b, k = 1) => {
    for (let i = 0; i < a.length && i < b.length; i++) a[i] += b[i] * k;
    return a;
  };
  const drive = (d, k) => {
    for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k);
    return d;
  };

  /* cuerda pulsada (Karplus-Strong): un bucle de ruido que se va apagando */
  function string(f, secs, decay, bright, seed) {
    const out = new Float32Array(Math.round(secs * RATE)),
      period = RATE / f - 0.5,
      n = Math.floor(period),
      frac = period - n,
      line = new Float32Array(n + 2),
      rnd = noise(seed);
    let last = 0;
    for (let i = 0; i < line.length; i++) {
      last += (rnd() - last) * bright;
      line[i] = last;
    }
    let mean = 0;
    for (const v of line) mean += v;
    mean /= line.length;
    for (let i = 0; i < line.length; i++) line[i] -= mean;
    const size = line.length;
    let w = 0,
      prev = 0;
    for (let i = 0; i < out.length; i++) {
      // lectura con retardo fraccionario para que la nota afine
      const a = line[(w - n + size * 2) % size],
        b = line[(w - n - 1 + size * 2) % size],
        v = a + (b - a) * frac;
      out[i] = v;
      line[w] = (v + prev) * 0.5 * decay;
      prev = v;
      w = (w + 1) % size;
    }
    return out;
  }
  /* onda de sierra sin el chirrido digital (polyBLEP) */
  function saw(d, f, k, vib = 0) {
    let p = (f * 0.00137) % 1;
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE,
        dp = (f * (1 + (vib && t > 0.22 ? vib * Math.sin(TAU * 5.4 * t) : 0))) / RATE;
      p += dp;
      if (p >= 1) p -= 1;
      let v = 2 * p - 1;
      if (p < dp) {
        const x = p / dp;
        v -= x + x - x * x - 1;
      } else if (p > 1 - dp) {
        const x = (p - 1) / dp;
        v -= x * x + x + x + 1;
      }
      d[i] += v * k;
    }
    return d;
  }
  /* parciales metálicos de los platillos */
  const metal = (secs, base) =>
    make(secs, (t) => {
      let v = 0;
      for (const r of [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523]) v += (t * base * r) % 1 < 0.5 ? 1 : -1;
      return v / 6;
    });
  const white = (secs, seed) => {
    const rnd = noise(seed);
    return make(secs, () => rnd());
  };
  const env = (d, fn) => {
    for (let i = 0; i < d.length; i++) d[i] *= fn(i / RATE);
    return d;
  };

  /* ---------- batería ---------- */
  const DRUMS = {
    kick() {
      let phase = 0;
      const d = make(0.36, (t) => {
        phase += (TAU * (46 + 120 * Math.exp(-t * 38))) / RATE;
        return Math.sin(phase) * Math.exp(-t * 9) * Math.min(1, t * 900);
      });
      mix(d, env(filter(white(0.012, 11), "bp", 2800, 1), (t) => Math.exp(-t * 380)), 0.5);
      return drive(d, 1.7);
    },
    snare() {
      const d = make(0.3, (t) => (Math.sin(TAU * 186 * t) * 0.6 + Math.sin(TAU * 332 * t) * 0.35) * Math.exp(-t * 24));
      const n = filter(filter(white(0.3, 23), "hp", 1300), "pk", 4200, 0.8, 5);
      mix(d, env(n, (t) => Math.exp(-t * 17)), 0.75);
      return drive(d, 1.4);
    },
    clap() {
      const n = filter(filter(white(0.3, 31), "bp", 1250, 1.1), "hp", 600);
      return env(n, (t) => (t < 0.03 ? Math.exp(-(t % 0.01) * 320) : Math.exp(-(t - 0.03) * 19)));
    },
    hat() {
      const d = filter(mix(metal(0.09, 4100), white(0.09, 41), 0.8), "hp", 7600, 0.8);
      return env(d, (t) => Math.exp(-t * 62));
    },
    open() {
      const d = filter(mix(metal(0.42, 4100), white(0.42, 43), 0.8), "hp", 7000, 0.8);
      return env(d, (t) => Math.exp(-t * 9));
    },
    crash() {
      const d = filter(mix(metal(1.5, 3050), white(1.5, 47), 1.3), "hp", 3800);
      return env(d, (t) => Math.exp(-t * 2.8) * Math.min(1, t * 300));
    },
    tom() {
      let phase = 0;
      return make(0.34, (t) => {
        phase += (TAU * (105 + 70 * Math.exp(-t * 20))) / RATE;
        return Math.sin(phase) * Math.exp(-t * 10);
      });
    },
    shaker() {
      return env(filter(white(0.09, 53), "bp", 6200, 1.4), (t) => Math.sin(Math.min(1, t / 0.09) * Math.PI) ** 2);
    },
  };

  /* ---------- instrumentos con nota ---------- */
  function distorted(f, secs, decay, seed) {
    const d = string(f, secs, decay, 0.62, seed);
    mix(d, string(f * 1.4983, secs, decay, 0.62, seed + 7), 0.85);
    mix(d, string(f * 2.004, secs, decay, 0.55, seed + 13), 0.6);
    filter(d, "hp", 95);
    drive(d, 7);
    filter(d, "pk", 1500, 0.9, 4);
    filter(d, "lp", 3900, 0.8);
    return filter(d, "lp", 5200);
  }
  const TONES = {
    bass(f) {
      const d = make(1.1, (t) => {
        let v = 0;
        for (let h = 1; h <= 9; h++) v += (Math.sin(TAU * f * h * t) / Math.pow(h, 0.7)) * Math.exp(-t * (1.6 + (h - 1) * 1.1));
        return v * Math.min(1, t * 400);
      });
      mix(d, env(filter(white(0.02, 61), "bp", 1700, 1), (t) => Math.exp(-t * 260)), 0.35);
      return filter(drive(d, 0.9), "pk", 750, 0.8, 4);
    },
    guitar(f) {
      const d = string(f, 1.6, 0.9965, 0.5, 71);
      mix(d, string(f * 1.003, 1.6, 0.996, 0.45, 73), 0.45);
      return filter(filter(d, "hp", 110), "pk", 2600, 0.8, 3);
    },
    power: (f) => distorted(f, 1.8, 0.998, 83),
    mute(f) {
      return env(filter(distorted(f, 0.28, 0.985, 89), "lp", 2200), (t) => Math.exp(-t * 11));
    },
    epiano(f) {
      return make(1.8, (t) => {
        const index = 0.25 + 1.9 * Math.exp(-t * 6),
          body = Math.sin(TAU * f * t + index * Math.sin(TAU * f * t)),
          tine = Math.sin(TAU * f * 7.02 * t) * Math.exp(-t * 22) * 0.22;
        return (body * Math.exp(-t * 2.1) + tine) * Math.min(1, t * 500);
      });
    },
    marimba(f) {
      return make(0.9, (t) => {
        const v =
          Math.sin(TAU * f * t) * Math.exp(-t * 6) +
          Math.sin(TAU * f * 3.93 * t) * Math.exp(-t * 24) * 0.35 +
          Math.sin(TAU * f * 9.2 * t) * Math.exp(-t * 55) * 0.15;
        return v * Math.min(1, t * 700);
      });
    },
    brass(f) {
      const d = new Float32Array(Math.round(1.3 * RATE));
      saw(d, f, 0.5, 0.006);
      saw(d, f * 1.006, 0.4, 0.006);
      saw(d, f * 0.994, 0.4, 0.006);
      filter(d, "lp", Math.min(7000, f * 7), 0.9);
      filter(d, "pk", 1200, 0.8, 4);
      return env(d, (t) => Math.min(1, t / 0.03) * (0.75 + 0.25 * Math.exp(-t * 7)) * Math.min(1, (1.3 - t) * 4));
    },
    synth(f) {
      const d = new Float32Array(Math.round(1.3 * RATE));
      saw(d, f, 0.55, 0.007);
      saw(d, f * 2.003, 0.2, 0.007);
      mix(d, make(1.3, (t) => ((t * f * 0.5) % 1 < 0.5 ? 0.18 : -0.18)));
      filter(d, "lp", Math.min(6200, f * 9), 1.4);
      return env(d, (t) => Math.min(1, t / 0.012) * Math.min(1, (1.3 - t) * 4));
    },
  };

  function toBuffer(ctx, d) {
    let peak = 0;
    for (const v of d) peak = Math.max(peak, Math.abs(v));
    if (peak > 0) for (let i = 0; i < d.length; i++) d[i] /= peak;
    // un final suave evita el chasquido al terminar la muestra
    const tail = Math.min(d.length, 640);
    for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;
    const b = ctx.createBuffer(1, d.length, RATE);
    b.getChannelData(0).set(d);
    return b;
  }

  return {
    hz,
    drum(ctx, name) {
      let b = cache.get(name);
      if (!b) cache.set(name, (b = toBuffer(ctx, DRUMS[name]())));
      return b;
    },
    /* una muestra cada pocos semitonos; el resto se afina cambiando la velocidad */
    tone(ctx, name, midi) {
      const zone = Math.round(midi / 4) * 4,
        key = name + zone;
      let b = cache.get(key);
      if (!b) cache.set(key, (b = toBuffer(ctx, TONES[name](hz(zone)))));
      return { buffer: b, rate: Math.pow(2, (midi - zone) / 12) };
    },
    /* eco de sala: cola de ruido que se apaga, distinta en cada oído */
    room(ctx, secs) {
      const len = Math.round(secs * ctx.sampleRate),
        b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c),
          rnd = noise(97 + c * 101);
        let low = 0;
        for (let i = 0; i < len; i++) {
          low += (rnd() - low) * 0.45;
          d[i] = low * Math.pow(1 - i / len, 2.6) * Math.min(1, i / 220);
        }
      }
      return b;
    },
    get size() {
      let n = 0;
      for (const b of cache.values()) n += b.length * 4;
      return { samples: cache.size, bytes: n };
    },
  };
})();
