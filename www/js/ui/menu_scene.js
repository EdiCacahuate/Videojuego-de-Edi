/* Ciudad Neón · escena 3D del menú: planos cinematográficos con fundido entre ellos. */
const MENU_SCENE = (() => {
  const LENGTH = 11000;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  /* [posición inicial, posición final, mira inicial, mira final] */
  function shots() {
    const m = CITY.landmark || { x: 30, z: -30 };
    return [
      [[m.x + 6, 6, m.z + 29], [m.x + 2, 9, m.z + 41], [m.x - 7, 13.5, m.z], [m.x - 9, 13.5, m.z]], // ajolote
      [[30, 7, 196], [30, 9, 150], [28, 11, 90], [28, 13, 40]], // avenida
      [[-200, 70, 200], [-172, 60, 188], [-60, 5, 40], [-50, 10, 30]], // torres
      [[-76, 5, -88], [-94, 6, -88], [-90, 9, -40], [-100, 11, -35]], // taquería
    ];
  }
  let start = 0,
    list = null;

  /* cielo y mar siguen a la cámara con la niebla actual (en juego lo hace atmosUpdate) */
  function follow(now) {
    sky.position.copy(cam.position);
    ocean.position.x = 2 * Math.round(cam.position.x / 2);
    ocean.position.z = 2 * Math.round(cam.position.z / 2);
    OU.uFogC.value.copy(scene.fog.color);
    OU.uFogN.value = scene.fog.near;
    OU.uFogF.value = scene.fog.far;
    OU.uT.value = SU.uTime.value = now / 1000;
  }

  return {
    enter() {
      start = performance.now();
      list = null;
    },
    frame(now) {
      if (!list || !APP.ready) list = shots();
      const t = Math.max(0, now - start), // la marca del cuadro puede ser anterior a enter()
        shot = list[Math.floor(t / LENGTH) % list.length],
        u = (t % LENGTH) / LENGTH;
      const [x, y, z] = mix(shot[0], shot[1], u);
      cam.position.set(x, y, z);
      cam.lookAt(...mix(shot[2], shot[3], u));
      follow(now);
      const edge = Math.min(u, 1 - u) * LENGTH;
      $("mfade").style.opacity = Math.max(0, 1 - edge / 700).toFixed(2);
      renderFrame();
    },
  };
})();
