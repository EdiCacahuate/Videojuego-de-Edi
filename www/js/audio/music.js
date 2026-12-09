/* Ciudad Neón · música original: canciones escritas aquí y tocadas en tiempo real con los
   instrumentos de audio/instruments.js (no hay archivos ni licencias ajenas).
   Un "ambiente" tiene una o varias canciones; los cambios de ambiente se funden entre sí. */
const MUSIC = (() => {
  const SCALES = {
    min: [0, 2, 3, 5, 7, 8, 10],
    maj: [0, 2, 4, 5, 7, 9, 11],
    dor: [0, 2, 3, 5, 7, 9, 10],
    mix: [0, 2, 4, 5, 7, 9, 10],
    phr: [0, 1, 3, 5, 7, 8, 10],
    har: [0, 2, 3, 5, 7, 8, 11],
  };
  /* patrones de 16 pasos (semicorcheas):
       kick x · snare x caja, c palmada · hat x cerrado, o abierto, s sacudidor
       bass x raíz, o octava, f quinta · comp [instrumento, patrón, volumen]
     verse/hook: melodía escrita, 4 compases de 8 corcheas con grados de la escala;
     "-" alarga la nota anterior y "." es silencio. */
  const parse = (bars) =>
    bars.map((text) => {
      const t = text.split(" "),
        out = [];
      t.forEach((x, i) => {
        if (x === "-" || x === ".") return;
        let len = 1;
        while (t[i + len] === "-") len++;
        out[i * 2] = { d: +x, len: len * 2 };
      });
      return out;
    });
  const song = (name, bpm, root, scale, prog, parts) => {
    const s = { name, bpm, root, scale, prog, ...parts };
    if (s.verse) s.verse = parse(s.verse);
    if (s.hook) s.hook = parse(s.hook);
    return s;
  };
  /* secciones de 8 compases */
  const FORM = [
    { drums: 0, mel: 0, prog: 0 },
    { drums: 1, mel: 0, prog: 0 },
    { drums: 1, mel: 1, prog: 0 },
    { drums: 1, mel: 1, prog: 1 },
    { drums: 0, mel: 1, prog: 1 },
    { drums: 1, mel: 1, prog: 0, high: 1 },
  ];
  /* estrofa, estribillo y puente para las canciones con melodía escrita */
  const ROCK = [
    { drums: 1, mel: 0, prog: 0 },
    { drums: 1, mel: 1, prog: 0, part: "verse" },
    { drums: 1, mel: 1, prog: 1, part: "hook", chorus: 1 },
    { drums: 1, mel: 1, prog: 0, part: "verse" },
    { drums: 1, mel: 1, prog: 1, part: "hook", chorus: 1 },
    { drums: 0, mel: 0, prog: 1 },
    { drums: 1, mel: 1, prog: 1, part: "hook", chorus: 1, high: 1 },
  ];
  const BARS = 8;
  const LEVEL = 0.55; // volumen de la mezcla frente a los efectos del juego
  const SONGS = {
    /* al manejar: energía de arcade */
    road: [
      song("Bajada sin frenos", 168, 52, "maj", [[0, 4, 5, 3], [3, 4, 0, 5]], {
        kick: "x.....x.x.x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", hatB: "o.x.o.x.o.x.o.x.",
        bass: "x.x.x.x.x.x.x.x.", bassB: "x.x.o.x.x.f.o.x.",
        comp: ["mute", "x.x.x.x.x.x.x.x.", 0.075], compB: ["power", "x.....x...x.x...", 0.062],
        lead: ["brass", 0.085], form: ROCK, driving: true,
        verse: ["4 . 4 4 . 2 4 -", "4 . 4 4 . 6 4 -", "5 . 5 5 . 4 2 -", "3 - 2 - 0 - . ."],
        hook: ["7 - - 5 7 - 8 -", "8 - - 6 8 - 9 -", "9 - 7 - 4 - 7 -", "7 - 5 - - . 4 5"],
      }),
      song("Taxi exprés", 152, 50, "mix", [[0, 6, 3, 0], [3, 3, 0, 6]], {
        kick: "x.......x.x.....", snare: "....x.......x...", hat: "..x...x...x...x.", hatB: "x.o.x.o.x.o.x.o.",
        bass: "x...f...o...f...", bassB: "x.o.f.o.x.o.f.o.",
        comp: ["guitar", "..x...x...x...x.", 0.05], compB: ["brass", "x..x......x.....", 0.03],
        lead: ["brass", 0.085], form: ROCK, driving: true,
        verse: ["0 2 4 . 4 . 5 4", "6 - 4 . 1 - . .", "3 5 7 . 7 . 8 7", "4 - 2 - 0 - . ."],
        hook: ["7 . 7 8 7 - 5 .", "7 . 7 8 10 - - .", "9 - 7 . 4 . 7 -", "8 - 6 - 8 - . ."],
      }),
    ],
    night: [
      song("Luces de la avenida", 92, 45, "min", [[0, 5, 2, 6], [0, 3, 5, 4]], {
        kick: "x.........x.....", snare: "........c.......", hat: "..x...x...x...x.",
        bass: "x.....x.x.....o.", pad: [0.0045, 800], comp: ["epiano", "x.......x.....x.", 0.034], lead: ["synth", 0.034, 0.3],
      }),
      song("Glorieta a medianoche", 86, 41, "dor", [[0, 3, 0, 4], [5, 3, 1, 4]], {
        kick: "x......x..x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.",
        bass: "x..x....o..x....", pad: [0.0042, 700], comp: ["epiano", "x.....x.......x.", 0.036], lead: ["marimba", 0.07, 0.26],
      }),
    ],
    day: [
      song("Puesto de la esquina", 104, 48, "maj", [[0, 4, 5, 3], [0, 3, 1, 4]], {
        kick: "x.......x.x.....", snare: "....x.......x...", hat: "s.x.s.x.s.x.s.xx",
        bass: "x..x..o.x..x..o.", comp: ["guitar", "x..x..x...x.x...", 0.036], lead: ["marimba", 0.085, 0.3],
        hook: ["4 - 2 4 7 - 4 -", "5 - 3 5 7 - - .", "5 . 3 . 1 3 5 -", "4 - - . 6 - 4 ."],
      }),
      song("Papel picado", 98, 43, "mix", [[0, 6, 3, 0], [0, 1, 6, 3]], {
        kick: "x.....x.x.......", snare: "....x.......x..x", hat: "x.s.x.s.x.s.x.s.",
        bass: "x.o...x.x.o...x.", comp: ["guitar", "..x...x...x..x..", 0.036], lead: ["marimba", 0.08, 0.4],
      }),
    ],
    coast: [
      song("Marea baja", 80, 50, "maj", [[0, 3, 0, 4], [5, 3, 0, 4]], {
        kick: "x.........x.....", hat: "s.s.x.s.s.s.x.s.",
        bass: "x.......x.....x.", pad: [0.005, 950], comp: ["guitar", "x.....x...x.....", 0.04], lead: ["marimba", 0.075, 0.3],
      }),
    ],
    interior: [
      song("Sala de espera", 76, 46, "dor", [[0, 3, 4, 3], [1, 4, 0, 5]], {
        kick: "x.........x.....", snare: "........x.......", hat: "..s...s...s...s.",
        bass: "x.........x.....", pad: [0.0036, 620], comp: ["epiano", "x.......x.......", 0.032], lead: ["epiano", 0.045, 0.2],
      }),
    ],
    club: [
      song("Pulso", 124, 45, "min", [[0, 0, 5, 6], [0, 3, 5, 4]], {
        kick: "x...x...x...x...", snare: "....c.......c...", hat: "..o...o...o...o.",
        bass: "..x...x...x...o.", pad: [0.003, 1300], comp: ["synth", "..x...x...x..x..", 0.022], arp: ["synth", 0.026], driving: true,
      }),
      song("Ajolote eléctrico", 128, 40, "phr", [[0, 1, 0, 6], [0, 5, 1, 0]], {
        kick: "x...x...x...x..x", snare: "....c.......c...", hat: "x.xox.xox.xox.xo",
        bass: "x.o.x.o.x.o.x.o.", pad: [0.0028, 1000], arp: ["synth", 0.028], driving: true,
      }),
      song("Cumbia láser", 100, 43, "har", [[0, 0, 3, 4], [0, 3, 4, 0]], {
        kick: "x...x...x...x...", snare: "...c...c...c...c", hat: "s.xss.xss.xss.xs",
        bass: "x...o...x...f...", pad: [0.003, 1500], lead: ["synth", 0.036, 0.5], comp: ["guitar", "..x...x...x...x.", 0.036], driving: true,
      }),
    ],
    action: [
      song("Esquina caliente", 116, 40, "phr", [[0, 0, 1, 0], [0, 5, 6, 1]], {
        kick: "x..x..x...x..x..", snare: "....x.......x...", hat: "xxxxxxxxxxxxxxxx",
        bass: "xx.xx.xxx.xx.x.o", pad: [0.004, 900], comp: ["mute", "x..x..x.x..x..x.", 0.07], lead: ["synth", 0.03, 0.25], driving: true,
      }),
    ],
    chase: [
      song("Sirenas", 136, 45, "min", [[0, 5, 6, 4], [0, 3, 6, 4]], {
        kick: "x...x...x...x...", snare: "....x.......x..x", hat: "x.xox.xox.xox.xo",
        bass: "x.o.x.o.x.o.x.o.", pad: [0.0035, 1400], comp: ["mute", "xx.xx.xxx.xx.x..", 0.07], arp: ["synth", 0.026], driving: true,
      }),
      song("Sin frenos", 142, 43, "har", [[0, 0, 5, 4], [3, 4, 0, 0]], {
        kick: "x..x..x.x..x..x.", snare: "....x.......x...", hat: "xxxxxxxxxxxxxxxx",
        bass: "xxoxxxoxxxoxxxox", pad: [0.003, 1600], comp: ["power", "x..x..x.........", 0.06], lead: ["synth", 0.038, 0.4], driving: true,
      }),
    ],
    challenge: [
      song("Contrarreloj", 126, 47, "dor", [[0, 3, 4, 3], [0, 6, 3, 4]], {
        kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...o.",
        bass: "x..xx..xx..xx.o.", pad: [0.003, 1500], comp: ["mute", "x.x...x.x.x...x.", 0.06], arp: ["marimba", 0.055], driving: true,
      }),
    ],
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const turn = {}; // canción que toca en cada ambiente
  let decks = [],
    current = null,
    pending = null,
    pendingAt = 0,
    fightUntil = 0,
    challenge = false;

  /* ---------- reproducción ---------- */
  function voice(deck, type, f0, at, dur, gain, attack, cut) {
    const ctx = deck.ctx,
      o = ctx.createOscillator(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.value = f0;
    f.type = "lowpass";
    f.frequency.value = cut;
    g.gain.value = 0.0001;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gain, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0004, at + dur);
    o.connect(f);
    f.connect(g);
    g.connect(deck.bus.pad);
    o.start(at);
    o.stop(at + dur + 0.02);
  }
  function sample(deck, bus, buffer, at, gain, rate, dur, echo) {
    const ctx = deck.ctx,
      src = ctx.createBufferSource(),
      g = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate || 1;
    // el valor inicial va directo: con solo programarlo, la primera muestra sonaba a volumen completo
    g.gain.value = gain;
    src.connect(g);
    g.connect(deck.bus[bus]);
    if (echo) g.connect(deck.echo);
    src.start(at);
    if (dur) {
      g.gain.setValueAtTime(gain, at + dur);
      g.gain.setTargetAtTime(0.0001, at + dur, 0.03);
      src.stop(at + dur + 0.2);
    }
  }
  const drum = (deck, name, at, gain) =>
    sample(deck, name === "kick" ? "low" : "drums", BANK.drum(deck.ctx, name), at, gain * (name === "kick" ? 0.62 : 1.6));
  function pitched(deck, bus, name, midi, at, gain, dur, echo) {
    const t = BANK.tone(deck.ctx, name, midi);
    // en el altavoz del teléfono los graves casi no se oyen: pesan más los medios
    gain *= bus === "low" ? 0.6 : 1.75;
    sample(deck, bus, t.buffer, at, gain, t.rate, dur, echo);
  }

  /* ---------- composición ---------- */
  const note = (s, degree, octave) => {
    const sc = SCALES[s.scale],
      d = ((degree % 7) + 7) % 7;
    return s.root + 12 * (octave + Math.floor(degree / 7)) + sc[d];
  };
  function random(seed) {
    let v = (seed % 2147483646) + 1;
    return () => (v = (v * 48271) % 2147483647) / 2147483647;
  }

  function chord(deck, comp, degree, at, beat) {
    const s = deck.song,
      [inst, , gain] = comp;
    // la guitarra distorsionada ya trae raíz y quinta
    if (inst === "power" || inst === "mute") {
      pitched(deck, "comp", inst, note(s, degree, 0), at, gain, inst === "power" ? beat * 3.6 : beat * 1.7);
      return;
    }
    const dur = inst === "brass" || inst === "synth" ? beat * 1.6 : beat * 5;
    [0, 2, 4].forEach((k, n) => pitched(deck, "comp", inst, note(s, degree + k, 1), at + (inst === "guitar" ? n * 0.012 : 0), gain, dur));
  }

  function step(deck, at) {
    const s = deck.song,
      forms = s.form || FORM,
      i = deck.step % 16,
      bar = Math.floor(deck.step / 16),
      section = Math.floor(bar / BARS) % forms.length,
      form = forms[section],
      degree = s.prog[form.prog % s.prog.length][bar % 4],
      beat = 60 / s.bpm / 4,
      drums = form.drums || (s.driving && !s.form),
      soft = i % 4 === 0 ? 1 : 0.82; // los tiempos fuertes pesan más

    if (i === 0 && s.pad)
      for (const k of [0, 2, 4])
        for (const detune of [-0.09, 0.09])
          voice(deck, "sawtooth", BANK.hz(note(s, degree + k, 1) + detune), at, 16.5 * beat, s.pad[0], beat * (drums ? 1.5 : 4), s.pad[1]);

    const comp = form.chorus ? s.compB || s.comp : s.comp;
    if (comp && comp[1][i] === "x" && (drums || comp[0] === "epiano" || comp[0] === "guitar")) chord(deck, comp, degree, at, beat);

    if (drums) {
      if (s.kick && s.kick[i] === "x") drum(deck, "kick", at, s.driving ? 0.24 : 0.16);
      const sn = s.snare && s.snare[i];
      if (sn === "x" || sn === "c") drum(deck, sn === "c" ? "clap" : "snare", at, s.driving ? 0.12 : 0.085);
      const hat = (form.chorus && s.hatB) || s.hat,
        h = hat && hat[i];
      if (h === "x") drum(deck, "hat", at, 0.05 * soft);
      else if (h === "o") drum(deck, "open", at, 0.038 * soft);
      else if (h === "s") drum(deck, "shaker", at, 0.05 * soft);
      if (i === 0 && bar % BARS === 0 && (form.chorus || (s.driving && section > 0))) drum(deck, "crash", at, 0.06);
      // redoble antes de cambiar de sección
      if (bar % BARS === BARS - 1 && i >= 12) drum(deck, i < 14 ? "snare" : "tom", at, 0.06 + 0.016 * (i - 12));
    } else if (s.form && bar % BARS === BARS - 1 && i >= 8 && i % 2 === 0) drum(deck, "snare", at, 0.03 + 0.012 * (i - 8));

    const b = ((form.chorus && s.bassB) || s.bass)[i];
    if (b === "x" || b === "o" || b === "f") {
      const midi = note(s, degree + (b === "f" ? 4 : 0), 0) - 12 + (b === "o" ? 12 : 0);
      pitched(deck, "low", "bass", midi, at, (s.driving ? 0.15 : 0.12) * soft, beat * 1.8);
    }

    if (!form.mel) return;
    const high = form.high ? 1 : 0;
    // melodía escrita
    const written = form.part ? s[form.part] : !s.form && s.hook && form.prog === 1 ? s.hook : null;
    if (written) {
      const n = written[bar % 4][i];
      if (n) {
        const dur = beat * n.len * 0.94;
        pitched(deck, "lead", s.lead[0], note(s, n.d, 1), at, s.lead[1], dur, n.len > 3);
        // en el último estribillo entra una segunda voz una tercera arriba
        if (high) pitched(deck, "lead", "synth", note(s, n.d + 2, 1), at, s.lead[1] * 0.3, dur);
      }
      return;
    }
    // el motivo se repite cada dos compases dentro de la sección y cambia en la siguiente
    const phrase = random(deck.seed + Math.floor(bar / BARS) * 97 + (bar % 2) * 13 + i * 7919);
    phrase();
    if (s.arp && i % 2 === 0) {
      const walk = [0, 2, 4, 7, 9, 11, 7, 4];
      pitched(deck, "lead", s.arp[0], note(s, degree + walk[(i / 2 + (section % 3)) % 8], 1 + (high && i % 4 === 0 ? 1 : 0)), at, s.arp[1] * soft, beat * 1.4, true);
    }
    const m = s.lead;
    if (m && m[2] && i % 2 === 0 && phrase() < m[2]) {
      const k = [0, 2, 4, 5, 7, 4, 2, 6][Math.floor(phrase() * 8)];
      pitched(deck, "lead", m[0], note(s, degree + k, 1 + high), at, m[1], beat * 3.5, true);
    }
  }

  /* ---------- platos y fundidos ---------- */
  /* una sala compartida por contexto de audio; en calidad económica se omite */
  const rooms = new WeakMap();
  function room(ctx, dest) {
    if (STY.q === 0) return null;
    let r = rooms.get(ctx);
    if (!r) {
      r = ctx.createConvolver();
      r.buffer = BANK.room(ctx, 1.3);
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      r.connect(wet);
      wet.connect(dest);
      rooms.set(ctx, r);
    }
    return r;
  }
  /* canales de la mezcla: [posición izquierda/derecha, cuánto va a la sala] */
  const BUSES = { low: [0, 0], drums: [0.05, 0.1], comp: [-0.32, 0.2], lead: [0.22, 0.3], pad: [0, 0.35] };

  function buildDeck(ctx, dest, s, fade) {
    const now = ctx.currentTime,
      out = ctx.createGain(),
      send = ctx.createGain(),
      echo = ctx.createGain(),
      delay = ctx.createDelay(1.5),
      back = ctx.createGain(),
      wet = ctx.createGain(),
      verb = room(ctx, dest),
      nodes = [out, send, echo, delay, back, wet],
      bus = {};
    for (const g of [out, send]) {
      g.gain.setValueAtTime(0.0001, now);
      g.gain.value = 0.0001;
      g.gain.linearRampToValueAtTime(LEVEL, now + fade);
    }
    for (const key in BUSES) {
      const [pan, amount] = BUSES[key],
        input = (bus[key] = ctx.createGain());
      nodes.push(input);
      if (pan && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        input.connect(p);
        p.connect(out);
        nodes.push(p);
      } else input.connect(out);
      if (verb && amount) {
        const a = ctx.createGain();
        a.gain.value = amount;
        input.connect(a);
        a.connect(send);
        nodes.push(a);
      }
    }
    if (verb) send.connect(verb);
    delay.delayTime.value = Math.min(1.4, (60 / s.bpm / 4) * 3);
    back.gain.value = 0.3;
    wet.gain.value = 0.3;
    echo.connect(delay);
    delay.connect(back);
    back.connect(delay);
    delay.connect(wet);
    wet.connect(out);
    out.connect(dest);
    return { ctx, song: s, out, send, echo, bus, nodes, step: 0, next: now + 0.08, seed: 101, end: 0 };
  }
  function makeDeck(mood, fade) {
    const list = SONGS[mood],
      n = (turn[mood] = turn[mood] === undefined ? Math.floor(Math.random() * list.length) : turn[mood] % list.length),
      deck = buildDeck(ac, MIXER.music, list[n], fade);
    deck.mood = mood;
    deck.seed = 101 + n * 1009 + Math.floor(Math.random() * 5000);
    return deck;
  }
  function drop(deck, fade) {
    if (deck.end) return;
    const now = ac.currentTime;
    deck.end = now + fade;
    for (const g of [deck.out, deck.send]) {
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0.0001, now + fade);
    }
  }
  function play(mood, fade) {
    for (const d of decks) drop(d, fade);
    current = mood;
    if (mood) decks.push(makeDeck(mood, fade));
  }

  /* ---------- qué debe sonar ---------- */
  function fighting() {
    const p = pp();
    return enemies.some(
      (e) => e.fs && e.hp > 0 && FOES.FIGHT[e.st] && Math.abs(e.g.position.x - p.x) < 45 && Math.abs(e.g.position.z - p.z) < 45,
    );
  }
  function wanted() {
    if (APP.inMenu) return current;
    if (DEATH.on || hp <= 0) return null;
    const now = ac.currentTime;
    if (stars > 0) return "chase";
    if (fighting()) fightUntil = now + 6;
    if (now < fightUntil) return "action";
    if (challenge || mis) return "challenge";
    if (PS.pk || curInt) return String(PLACE.key()).includes("club") ? "club" : "interior";
    if (inCar) return "road";
    const p = pp();
    if (beachZone(p.x, p.z) || PS.swim || inBoat) return "coast";
    return night > 0.35 ? "night" : "day";
  }

  function tick() {
    if (!ac || ac.state !== "running" || !MIXER.music || !MIXER.shouldRun()) return;
    const now = ac.currentTime;
    decks = decks.filter((d) => {
      if (!d.end || now < d.end) return true;
      for (const node of d.nodes) node.disconnect();
      return false;
    });
    if (!STY.vm || STY.mute) {
      if (decks.length) play(null, 0.3);
      current = null;
      return;
    }
    const want = wanted();
    if (want !== current) {
      if (want !== pending) {
        pending = want;
        pendingAt = now;
      }
      // la acción entra enseguida; los cambios de paseo esperan para no parpadear
      const urgent = want === "chase" || want === "action" || want === null || current === null;
      const wait = urgent ? 0.2 : want === "club" || want === "interior" || want === "road" ? 0.4 : 3;
      if (now - pendingAt >= wait) play(want, want === "chase" || want === "action" ? 0.9 : 2.2);
    } else pending = want;

    for (const d of decks) {
      if (d.end) continue;
      if (d.next < now - 0.1) d.next = now + 0.06;
      while (d.next < now + 0.2) {
        step(d, d.next);
        d.next += 60 / d.song.bpm / 4;
        d.step++;
      }
      // al terminar la forma completa, pasa a la siguiente canción del ambiente
      if (d.step >= 16 * BARS * (d.song.form || FORM).length && SONGS[d.mood].length > 1 && d.mood === current) {
        turn[d.mood]++;
        play(d.mood, 3);
        break;
      }
    }
  }

  return {
    tick,
    SONGS,
    /* graba un trozo de una canción sin esperar a que suene (para revisarla y compartirla) */
    render(mood, index, secs, from = 0) {
      const ctx = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100),
        s = SONGS[mood][index],
        deck = buildDeck(ctx, ctx.destination, s, 0.05),
        beat = 60 / s.bpm / 4;
      deck.step = from * 16;
      for (let at = 0.05; at < secs; at += beat, deck.step++) step(deck, at);
      return ctx.startRendering();
    },
    get mood() {
      return current;
    },
    get title() {
      const d = decks.find((x) => !x.end);
      return d ? d.song.name : "";
    },
    get decks() {
      return decks.length;
    },
    /* las actividades piden música de reto */
    challenge(on) {
      challenge = !!on;
    },
    /* el DJ del club pone otra canción */
    dj() {
      turn.club = ((turn.club ?? 0) + 1) % SONGS.club.length;
      if (current === "club" && ac) play("club", 1.4);
      return SONGS.club[turn.club].name;
    },
  };
})();
