/* Ciudad Neón · iconografía propia.
   Rejilla de 24, trazo de 1.8, extremos rectos con esquinas en bisel (aire de tubo de neón).
   Uso: ICON("car") devuelve el SVG; <i data-icon="car"></i> en el HTML se rellena solo. */
const ICON = (() => {
  const S = {
    jump: "M6 11l6-6 6 6M12 5v10M5 20h14",
    sprint: "M5 6l6 6-6 6M13 6l6 6-6 6",
    fire: "M12 3v4M12 17v4M3 12h4M17 12h4M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 11.2v1.6",
    aim: "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M12 9v6M9 12h6",
    swap: "M4 8h13l-3.5-3.5M20 16H7l3.5 3.5",
    reload: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3M17.5 2.5v4.6h-4.6M10 9.5h4v5h-4z",
    holster: "M5 4h9v6l-3 2v5H7v-6L5 9zM18 9v10M15 16l3 3 3-3",
    use: "M9 12V5.5a1.5 1.5 0 0 1 3 0V11V8.5a1.5 1.5 0 0 1 3 0V12v-1.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6c-2.5 0-4-1-6.5-5.5-.8-1.5 1-2.7 2.2-1.3L9 16z",
    car: "M4 17v-5l2.5-5h11l2.5 5v5zM4 12h16M7 17v2.5M17 17v2.5M7 14.5h2M15 14.5h2",
    enter: "M13 4h6v16h-6M4 12h11M11 8l4 4-4 4",
    exit: "M11 4H5v16h6M9 12h11M16 8l4 4-4 4",
    flag: "M6 21V4M6 5h12l-3 4 3 4H6",
    bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
    moto: "M5.5 13a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M18.5 13a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M5.5 16.5l4-6h6l3 6M9.5 10.500L8 8H5.500M15.500 10.500L17 6h3",
    boat: "M3 14h18l-3 5H6zM8 14V5l8 9M3 21.500c3-1.500 5 1.500 9 0s6 1.500 9 0",
    heli: "M3 4h18M12 4v4M8 8h5a6 6 0 0 1 6 6v1H10a4 4 0 0 1-4-4V8.500M6 11H2.500M9 19h12M11 15v4M17 15v4",
    up: "M5 14l7-7 7 7",
    down: "M5 10l7 7 7-7",
    nitro: "M13 3L5 14h6l-1 7 9-12h-6z",
    wheelie: "M6 15a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M17 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M6 18.5l3-7 5 1 3-5M9 11.5L8 8.5H5.5M3 22h18",
    drift: "M5 20c0-8 4-4 7-8s2-6 7-8M10 20c0-5 3-3 5-6M15 4h4v4",
    gear: "M4 6h9M17 6h3M15 3.5v5M4 12h3M11 12h9M9 9.5v5M4 18h11M19 18h1M17 15.5v5",
    more: "M5 11v2M12 11v2M19 11v2",
    map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
    time: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l4 2",
    sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
    moon: "M14.500 3.500a8.500 8.500 0 1 0 6 13.500a7 7 0 0 1-6-13.500z",
    rain: "M7 14h10a4 4 0 0 0 .3-8A5.5 5.5 0 0 0 6.700 7.200 3.500 3.500 0 0 0 7 14zM8 17l-1 3.500M13 17l-1 3.500M18 17l-1 3.500",
    storm: "M7 13h10a4 4 0 0 0 .3-8A5.5 5.5 0 0 0 6.700 6.200 3.500 3.500 0 0 0 7 13zM13 15l-3 4h4l-3 4",
    hands: "M7 12V6.500a1.500 1.500 0 0 1 3 0V11V4.500a1.500 1.500 0 0 1 3 0V11V5.500a1.500 1.500 0 0 1 3 0V12V8.500a1.500 1.500 0 0 1 3 0V14a7 7 0 0 1-7 7c-3 0-4.500-1.500-7-6-.8-1.500 1-2.800 2.300-1.500L7 15z",
    pistol: "M3 6h18v5h-8l-1 3H9l-2 6H3.500l2-8L3 10z",
    gun: "M2 9h11V6h3v3h6v3h-6v2h-3l1 5h-3.500L9 14H7l-3 4H2l2-6-2-1z",
    rocket: "M14 4c3 0 6-1 6-1s-1 3-1 6l-7 7-5-5zM7 11l-3 1 3-5h4M13 17l-1 3 5-3v-4M6 18l-2.500 2.500",
    star: "M12 3l2.700 5.800 6.300.700-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.700z",
    orb: "M12 2.500l9 9.500-9 9.500L3 12zM12 8.500l3.300 3.500-3.300 3.500L8.700 12z",
    money: "M12 3v18M16.500 7c-1-1.500-2.500-2-4.500-2-2.500 0-4 1.300-4 3.200 0 4.800 9 2.600 9 7.400 0 2-1.800 3.400-4.700 3.400-2.200 0-4-.8-5-2.500",
    pin: "M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0C19 14.500 12 21 12 21zM12 7.500a2.300 2.300 0 1 0 0 4.600a2.300 2.300 0 1 0 0-4.600",
    lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
    check: "M4 13l5 5L20 6",
    warn: "M12 4l9.500 16h-19zM12 10v4.500M12 17v.5",
    info: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7v.5",
    save: "M4 4h13l3 3v13H4zM8 4v5h7V4M7 20v-7h10v7",
    sound: "M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11",
    mute: "M4 9h4l5-4v14l-5-4H4zM16 9.500l5 5M21 9.500l-5 5",
    music: "M9 18V5l11-2v13M9 18a3 2.500 0 1 1-6 0a3 2.500 0 1 1 6 0M20 16a3 2.500 0 1 1-6 0a3 2.500 0 1 1 6 0",
    close: "M5 5l14 14M19 5L5 19",
    plus: "M12 4v16M4 12h16",
    minus: "M4 12h16",
    edit: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
    eye: "M2 12s3.500-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
    eyeoff: "M3 3l18 18M9.500 6.300A11 11 0 0 1 12 6c6.500 0 10 6 10 6a17 17 0 0 1-3 3.700M6 7.600C3.500 9.500 2 12 2 12s3.500 6 10 6c1.500 0 2.800-.3 3.900-.8",
    mirror: "M12 3v18M8 7l-5 5 5 5zM16 7l5 5-5 5z",
    reset: "M5 12a7 7 0 1 1 2 4.900M5 20v-4h4",
    trophy: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a4 4 0 0 0 3.500 4M17 6h3v1a4 4 0 0 1-3.500 4M12 14v4M8 20h8",
    swim: "M3 17c3-1.500 5 1.500 9 0s6 1.500 9 0M5 13l5-4 4 4M15 6a2 2 0 1 0 0 4a2 2 0 1 0 0-4",
    ladder: "M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10",
    home: "M3 11l9-8 9 8M6 9v11h12V9",
    play: "M7 4l13 8-13 8z",
    skip: "M5 5l9 7-9 7zM18 5v14",
    shirt: "M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z",
    list: "M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5",
  };
  const svg = (name) =>
    '<svg class="ic ic-' + name + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="square" stroke-linejoin="bevel" aria-hidden="true"><path d="' + (S[name] || S.info) + '"/></svg>';
  svg.fill = (root) => {
    for (const el of (root || document).querySelectorAll("[data-icon]")) svg.set(el, el.dataset.icon);
  };
  /* cambia el icono solo si hace falta */
  svg.set = (el, name) => {
    if (el._icon === name) return;
    el._icon = name;
    el.innerHTML = svg(name);
  };
  return svg;
})();
