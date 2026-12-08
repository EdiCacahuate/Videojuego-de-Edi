/* Ciudad Neón · textos.
   1) En pantalla táctil ningún aviso nombra teclas: se traducen a los botones visibles.
   2) Las acciones que se repiten tienen varias frases, que se van turnando.
   Solo cambia lo que se lee: no toca reglas ni consume números al azar. */
const PHRASES = (() => {
  /* frase exacta del juego -> opciones (la primera vez sale la primera) */
  const EXACT = {
    "¡Coche robado!": ["¡Ahora es tuyo!", "¡Préstamo sin permiso!", "¿Llaves? ¿Qué llaves?", "¡Me lo llevo!"],
    "¡Robaste un coche patrulla!": ["¡Patrulla prestada!", "¡Te llevaste una patrulla!"],
    "¡Embarcación robada!": ["¡A toda vela… sin permiso!", "¡Lancha nueva!"],
    "¡Eh, mi coche!": ["¡Eh, mi coche!", "¡Oye, aún lo estoy pagando!", "¡Ese carro es mío!"],
    "¡Alto! ¡Policía!": ["¡Alto! ¡Policía!", "¡Quieto ahí!", "¡Ni un paso más!"],
    "¡Alto, policía!": ["¡Alto, policía!", "¡Manos donde las vea!", "¡Hasta ahí llegaste!"],
    "¡Al ladrón!": ["¡Al ladrón!", "¡Mi cartera!", "¡Que alguien lo pare!"],
    "¡La policía te busca!": ["¡Ya te reportaron!", "¡Sirenas! Vienen por ti", "¡La policía te busca!"],
    "¡Saliste volando de la moto!": ["¡Adiós, moto!", "¡Vuelo sin boleto!", "¡Saliste disparado de la moto!"],
    "¡Aterrizaje chueco!": ["¡Eso dolió!", "¡Casi! Endereza antes de caer", "¡Aterrizaje chueco!"],
    "Aterrizaje torcido · sin premio": ["Caíste de lado: esta no cuenta", "Torcido: sin premio"],
    "¡Caída fuerte!": ["¡Auch! Eso estaba muy alto", "¡Tus rodillas protestan!", "¡Caída fuerte!"],
    "¡Resbalaste!": ["¡Resbalón!", "¡Se te fue la mano!"],
    "Sin fuerzas para trepar": ["Brazos de gelatina: recupera aire", "Sin fuerzas para trepar"],
    "Sin fuerzas para impulsarte": ["Te falta aire para el impulso", "Respira antes de impulsarte"],
    "Sin munición": ["¡Clic! Sin balas", "Cargador vacío"],
    "¡Bala esquivada! +$5": ["¡Pasó rozando! +$5", "¡Ni te tocó! +$5", "¡Por un pelo! +$5"],
    "Salto largo": ["¡Qué vuelo!", "¡Salto largo!", "¡Sin tocar el piso!"],
    "¡Rampa!": ["¡A volar!", "¡Rampa!", "¡Despegue!"],
    "¡Golpe!": ["¡Pum!", "¡Zas!", "¡Toma!"],
    Reparado: ["¡Como nuevo!", "Reparado"],
    "¡El coche se hunde! Nada a la orilla": ["¡Glu, glu! Sal y nada a la orilla", "¡El coche se hunde! Nada a la orilla"],
    "¡Llegaste a tu destino!": ["¡Llegaste!", "¡Destino alcanzado!", "Aquí es. ¡Buen viaje!"],
    "No con la policía buscándote": ["Primero pierde a la policía", "Ahora no: te están buscando"],
  };
  /* avisos con una cifra detrás: solo cambia el principio */
  const PREFIX = {
    "¡Los despistaste! +$": ["¡Los despistaste! +$", "¡Se quedaron dando vueltas! +$", "¡Ni tu sombra encontraron! +$"],
    "¡Misión completada! +$": ["¡Misión completada! +$", "¡Trabajo impecable! +$", "¡Encargo cumplido! +$"],
    "¡Coche destruido! +$": ["¡Pura chatarra! +$", "¡Coche destruido! +$"],
    "Cofre +$": ["¡Botín! +$", "¡Premio escondido! +$"],
  };

  const turn = {};
  function next(key, list) {
    const i = turn[key] || 0;
    turn[key] = i + 1;
    return list[i % list.length];
  }

  function vary(text) {
    if (typeof text !== "string") return text;
    if (Object.prototype.hasOwnProperty.call(EXACT, text)) return next(text, EXACT[text]);
    for (const head in PREFIX)
      if (text.startsWith(head)) return next(head, PREFIX[head]) + text.slice(head.length);
    return text;
  }

  const touching = () => document.body.classList.contains("tc") && !(PAD.on && PAD.last);

  /* nombres de teclas que pudieran quedar, en cualquier posición y con cualquier mayúscula */
  function buttons(text) {
    if (!text) return text;
    const verb = (letter) => (letter === "P" ? "Toca " : "toca ");
    return text
      .replace(/([Pp])ulsa F\b/g, (m, p) => verb(p) + CONTEXT.useLabel())
      .replace(/([Pp])ulsa G\b/g, (m, p) => verb(p) + CONTEXT.actLabel())
      .replace(/\bF: bajar/g, () => CONTEXT.useLabel() + ": bajar")
      .replace(/\bShift\b/g, "SPRINT")
      .replace(/\bEspacio\b/g, "SALTO");
  }

  const baseTip = touchTip;
  touchTip = function (text) {
    return buttons(baseTip(text));
  };

  /* con mando, la misma corrección para las frases en minúscula */
  const basePad = padTip;
  padTip = function (text) {
    return basePad(text).replace(/pulsa F\b/g, "pulsa Y").replace(/pulsa G\b/g, "pulsa cruceta ↑");
  };

  const screen = (text) => (touching() ? buttons(vary(text)) : vary(text));

  const baseMsg = msg;
  msg = function (text, ms) {
    return baseMsg.call(this, screen(text), ms);
  };
  const baseFloat = flt;
  flt = function (text, ...rest) {
    return baseFloat.call(this, screen(text), ...rest);
  };
  const baseBanner = banner;
  banner = function (title, sub, color) {
    return baseBanner.call(this, screen(title), sub && screen(sub), color);
  };
  const baseArcade = arcadeShow;
  arcadeShow = function (text, kind) {
    return baseArcade.call(this, touching() ? buttons(text) : text, kind);
  };

  return { vary, buttons, EXACT, PREFIX };
})();
