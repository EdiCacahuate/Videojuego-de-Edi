/* Ciudad Neón · música original, compuesta en tiempo real (no hay archivos ni licencias ajenas).
   Un "ambiente" tiene una o varias canciones; cada canción alterna secciones y genera
   melodías nuevas en cada vuelta. Los cambios de ambiente se funden entre sí. */
const MUSIC = (() => {
  const SCALES = {
    min: [0, 2, 3, 5, 7, 8, 10],
    maj: [0, 2, 4, 5, 7, 9, 11],
    dor: [0, 2, 3, 5, 7, 9, 10],
    mix: [0, 2, 4, 5, 7, 9, 10],
    phr: [0, 1, 3, 5, 7, 8, 10],
    har: [0, 2, 3, 5, 7, 8, 11],
  };
  /* patrones de 16 pasos: x golpe, o golpe una octava arriba */
  const song = (name, bpm, root, scale, prog, parts) => ({ name, bpm, root, scale, prog, ...parts });
  const SONGS = {
    night: [
      song("Luces de la avenida", 92, 45, "min", [[0, 5, 2, 6], [0, 3, 5, 4]], {
        kick: "x.........x.....", snare: "........x.......", hat: "..x...x...x...x.",
        bass: "x.....x.x.....o.", pad: [0.0065, 800], lead: ["triangle", 0.017, 0.3],
      }),
      song("Glorieta a medianoche", 86, 41, "dor", [[0, 3, 0, 4], [5, 3, 1, 4]], {
        kick: "x......x..x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.",
        bass: "x..x....o..x....", pad: [0.0062, 700], lead: ["sine", 0.024, 0.26],
      }),
    ],
    day: [
      song("Puesto de la esquina", 104, 48, "maj", [[0, 4, 5, 3], [0, 3, 1, 4]], {
        kick: "x.......x.x.....", snare: "....x.......x...", hat: "..x...x...x...xx",
        bass: "x..x..o.x..x..o.", pad: [0.0042, 1200], pluck: ["triangle", 0.026, 0.34],
      }),
      song("Papel picado", 98, 43, "mix", [[0, 6, 3, 0], [0, 1, 6, 3]], {
        kick: "x.....x.x.......", snare: "....x.......x..x", hat: "x.x.x.x.x.x.x.x.",
        bass: "x.o...x.x.o...x.", pad: [0.004, 1100], pluck: ["square", 0.012, 0.38],
      }),
    ],
    coast: [
      song("Marea baja", 80, 50, "maj", [[0, 3, 0, 4], [5, 3, 0, 4]], {
        kick: "x.........x.....", hat: "....x.......x...",
        bass: "x.......x.....x.", pad: [0.0068, 950], pluck: ["sine", 0.034, 0.3],
      }),
    ],
    interior: [
      song("Sala de espera", 76, 46, "dor", [[0, 3, 4, 3], [1, 4, 0, 5]], {
        kick: "x.........x.....", snare: "........x.......", hat: "..x...x...x...x.",
        bass: "x.........x.....", pad: [0.0055, 620], pluck: ["sine", 0.022, 0.2],
      }),
    ],
    club: [
      song("Pulso", 124, 45, "min", [[0, 0, 5, 6], [0, 3, 5, 4]], {
        kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...x.",
        bass: "..x...x...x...o.", pad: [0.004, 1300], arp: ["square", 0.012],
      }),
      song("Ajolote eléctrico", 128, 40, "phr", [[0, 1, 0, 6], [0, 5, 1, 0]], {
        kick: "x...x...x...x..x", snare: "....x.......x...", hat: "x.xxx.xxx.xxx.xx",
        bass: "x.o.x.o.x.o.x.o.", pad: [0.0035, 1000], arp: ["sawtooth", 0.009],
      }),
      song("Cumbia láser", 100, 43, "har", [[0, 0, 3, 4], [0, 3, 4, 0]], {
        kick: "x...x...x...x...", snare: "...x...x...x...x", hat: "x.xxx.xxx.xxx.xx",
        bass: "x...o...x...o...", pad: [0.0038, 1500], pluck: ["square", 0.016, 0.5],
      }),
    ],
    action: [
      song("Esquina caliente", 116, 40, "phr", [[0, 0, 1, 0], [0, 5, 6, 1]], {
        kick: "x..x..x...x..x..", snare: "....x.......x...", hat: "xxxxxxxxxxxxxxxx",
        bass: "xx.xx.xxx.xx.x.o", pad: [0.0052, 900], lead: ["sawtooth", 0.008, 0.25], driving: true,
      }),
    ],
    chase: [
      song("Sirenas", 136, 45, "min", [[0, 5, 6, 4], [0, 3, 6, 4]], {
        kick: "x...x...x...x...", snare: "....x.......x..x", hat: "x.xxx.xxx.xxx.xx",
        bass: "x.o.x.o.x.o.x.o.", pad: [0.0055, 1400], arp: ["square", 0.0105], driving: true,
      }),
      song("Sin frenos", 142, 43, "har", [[0, 0, 5, 4], [3, 4, 0, 0]], {
        kick: "x..x..x.x..x..x.", snare: "....x.......x...", hat: "xxxxxxxxxxxxxxxx",
        bass: "xxoxxxoxxxoxxxox", pad: [0.0045, 1600], lead: ["square", 0.01, 0.4], driving: true,
      }),
    ],
    challenge: [
      song("Contrarreloj", 126, 47, "dor", [[0, 3, 4, 3], [0, 6, 3, 4]], {
        kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...x.",
        bass: "x..xx..xx..xx.o.", pad: [0.0042, 1500], arp: ["triangle", 0.019], driving: true,
      }),
    ],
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
  const BARS = 8;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const turn = {}; // canción que toca en cada ambiente
  let decks = [],
    current = null,
    pending = null,
    pendingAt = 0,
    fightUntil = 0,
    challenge = false;

  /* ---------- instrumentos ---------- */
  function voice(deck, type, f0, at, dur, gain, attack, cut, f1, echo) {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gain, at + (attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0004, at + dur);
    let node = o;
    if (cut) {
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = cut;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(deck.out);
    if (echo) g.connect(deck.echo);
    o.start(at);
    o.stop(at + dur + 0.02);
  }
  function hit(deck, at, dur, gain, type, freq) {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = NZ;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = 0.9;
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0004, at + dur);
    s.connect(f);
    f.connect(g);
    g.connect(deck.out);
    s.start(at, 0.6 * Math.random(), dur + 0.02);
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

  function step(deck, at) {
    const s = deck.song,
      i = deck.step % 16,
      bar = Math.floor(deck.step / 16),
      section = Math.floor(bar / BARS) % FORM.length,
      form = FORM[section],
      degree = s.prog[form.prog % s.prog.length][bar % 4],
      beat = 60 / s.bpm / 4,
      drums = form.drums || s.driving;

    if (i === 0)
      for (const k of [0, 2, 4])
        for (const detune of [-0.07, 0.07])
          voice(deck, "sawtooth", hz(note(s, degree + k, 1) + detune), at, 16.5 * beat, s.pad[0], beat * (drums ? 1.5 : 4), s.pad[1]);

    if (drums) {
      if (s.kick && s.kick[i] === "x") voice(deck, "sine", 135, at, 0.17, s.driving ? 0.13 : 0.085, 0.002, 0, 42);
      if (s.snare && s.snare[i] === "x") {
        hit(deck, at, 0.13, 0.04, "bandpass", 1900);
        voice(deck, "triangle", 190, at, 0.09, 0.024, 0.002, 0, 120);
      }
      if (s.hat && s.hat[i] === "x") hit(deck, at, 0.035, i % 4 === 2 ? 0.02 : 0.008, "highpass", 7400);
      // redoble antes de cambiar de sección
      if (bar % BARS === BARS - 1 && i >= 12) hit(deck, at, 0.08, 0.028 + 0.007 * (i - 12), "bandpass", 900 + 250 * (i - 12));
    }

    const b = s.bass[i];
    if (b === "x" || b === "o")
      voice(deck, "sawtooth", hz(note(s, degree, 0) - 12 + (b === "o" ? 12 : 0)), at, beat * 1.8, s.driving ? 0.046 : 0.036, 0.01, s.driving ? 700 : 400);

    if (!form.mel) return;
    // el motivo se repite cada dos compases dentro de la sección y cambia en la siguiente
    const phrase = random(deck.seed + Math.floor(bar / BARS) * 97 + (bar % 2) * 13 + i * 7919);
    phrase();
    const high = form.high ? 1 : 0;
    if (s.arp && i % 2 === 0) {
      const walk = [0, 2, 4, 7, 9, 11, 7, 4];
      voice(deck, s.arp[0], hz(note(s, degree + walk[(i / 2 + (section % 3)) % 8], 2 + (high && i % 4 === 0 ? 1 : 0))), at, beat * 1.4, s.arp[1], 0.004, 2600, 0, true);
    }
    const m = s.lead || s.pluck;
    if (m && i % 2 === 0 && phrase() < m[2]) {
      const k = [0, 2, 4, 5, 7, 4, 2, 6][Math.floor(phrase() * 8)];
      voice(deck, m[0], hz(note(s, degree + k, 2 + high)), at, s.pluck ? beat * 2.2 : beat * 4.5, m[1], s.pluck ? 0.004 : 0.03, s.pluck ? 3200 : 2400, 0, true);
    }
  }

  /* ---------- platos y fundidos ---------- */
  function makeDeck(mood, fade) {
    const list = SONGS[mood],
      n = (turn[mood] = turn[mood] === undefined ? Math.floor(Math.random() * list.length) : turn[mood] % list.length),
      s = list[n],
      now = ac.currentTime,
      out = ac.createGain(),
      echo = ac.createGain(),
      delay = ac.createDelay(1.5),
      back = ac.createGain(),
      wet = ac.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(1, now + fade);
    delay.delayTime.value = Math.min(1.4, (60 / s.bpm / 4) * 3);
    back.gain.value = 0.3;
    wet.gain.value = 0.35;
    echo.connect(delay);
    delay.connect(back);
    back.connect(delay);
    delay.connect(wet);
    wet.connect(out);
    out.connect(MIXER.music);
    return { mood, song: s, out, echo, nodes: [out, echo, delay, back, wet], step: 0, next: now + 0.08, seed: 101 + n * 1009 + Math.floor(Math.random() * 5000), end: 0 };
  }
  function drop(deck, fade) {
    if (deck.end) return;
    const now = ac.currentTime;
    deck.end = now + fade;
    deck.out.gain.cancelScheduledValues(now);
    deck.out.gain.setValueAtTime(deck.out.gain.value, now);
    deck.out.gain.linearRampToValueAtTime(0.0001, now + fade);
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
      const wait = urgent ? 0.2 : want === "club" || want === "interior" ? 0.4 : 3;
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
      if (d.step >= 16 * BARS * FORM.length && SONGS[d.mood].length > 1 && d.mood === current) {
        turn[d.mood]++;
        play(d.mood, 3);
        break;
      }
    }
  }

  return {
    tick,
    SONGS,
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
