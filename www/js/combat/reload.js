/* Ciudad Neón · cargadores y recarga.
   AM[arma] sigue siendo la munición total (así lo guarda la partida v:7);
   el cargador es la parte de ese total que ya está dentro del arma y no se guarda. */
const AMMO = (() => {
  const SIZE = [12, 30, 6, 30, 5, 1];
  const TIME = [1, 1.5, 2, 1.6, 2.2, 1.3];
  const mag = SIZE.slice();
  let left = 0,
    weapon = -1;

  const has = (w) => w >= 0 && w < SIZE.length;
  const loaded = (w) => (has(w) ? Math.min(mag[w], AM[w]) : 0);
  const reloading = () => left > 0;
  const full = (w) => !has(w) || loaded(w) >= SIZE[w] || loaded(w) >= AM[w];

  function reload() {
    if (hp <= 0 || !has(cur) || !OWN[cur] || reloading() || full(cur) || PLACE.safe()) return false;
    if (inCar || inBoat || PS.heli) return false;
    weapon = cur;
    left = TIME[cur];
    sfxReload();
    return true;
  }

  /* lo llama fire() antes de cada disparo; false = ahora no se puede disparar */
  function shot(w) {
    if (!has(w)) return true;
    if (reloading()) return false;
    mag[w] = loaded(w);
    if (mag[w] <= 0) {
      reload();
      return false;
    }
    mag[w]--;
    return true;
  }

  function update(dt) {
    if (reloading()) {
      if (cur !== weapon || hp <= 0 || inCar || inBoat || PS.heli) left = 0;
      else {
        left -= dt;
        if (left <= 0) {
          left = 0;
          mag[weapon] = Math.min(SIZE[weapon], AM[weapon]);
          snd(520, 0.05, "square", 0.035);
        }
      }
    } else if (has(cur) && OWN[cur] && loaded(cur) === 0 && AM[cur] > 0 && cd <= 0) reload();
  }

  /* gesto de recargar; se aplica justo antes de dibujar */
  function pose() {
    if (!reloading() || inCar || PS.swim) return;
    const u = player.userData;
    u.aR.rotation.x = -0.85;
    u.aL.rotation.x = -1 - 0.4 * Math.abs(Math.sin(12 * tm));
    u.aL.rotation.z = 0.6;
    poseSet = true;
  }
  let poseSet = false;
  function unpose() {
    if (poseSet && !reloading()) {
      player.userData.aL.rotation.z = 0;
      poseSet = false;
    }
  }

  function text(w) {
    if (!has(w)) return "";
    if (reloading() && w === weapon) return "Recargando";
    const total = AM[w];
    return loaded(w) + " | " + (total === Infinity ? "∞" : total - loaded(w));
  }

  function reset() {
    left = 0;
    SIZE.forEach((n, i) => (mag[i] = n));
  }

  return {
    SIZE,
    reload,
    shot,
    update,
    pose,
    unpose,
    text,
    reset,
    reloading,
    full,
    loaded,
    get progress() {
      return reloading() ? 1 - left / TIME[weapon] : 0;
    },
  };
})();
