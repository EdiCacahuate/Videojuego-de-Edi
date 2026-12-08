/* Ciudad Neón · sustitución visual de vehículos, personaje y objetos recogibles.
   La física, las colisiones y las reglas siguen siendo las del juego: solo cambia lo que se ve.
   Ranuras: veh_sedan, veh_taxi, veh_van, veh_sport, veh_cop, veh_moto, pickup_<tipo>, jugador */
const ENTITIES = (() => {
  let nextScan = 0,
    hero = null,
    lastX = 0,
    lastZ = 0,
    speed = 0,
    lastNow = 0;

  function hideMeshes(root) {
    root.traverse((o) => {
      if (!o.isMesh || o.userData.custom || o.userData.replaced) return;
      o.userData.replaced = true;
      o.layers.disable(0);
    });
  }

  function swap(group, slot) {
    group.userData.slot = slot;
    if (!ASSETS.has(slot)) return null;
    hideMeshes(group);
    const model = ASSETS.get(slot).scene.clone(true);
    model.traverse((o) => (o.userData.noLod = true));
    group.add(model);
    return model;
  }

  function setupHero() {
    const data = ASSETS.get("jugador");
    hideMeshes(player);
    const model = data.scene;
    model.traverse((o) => (o.userData.noLod = o.userData.custom = true));
    player.add(model);
    const mixer = new THREE.AnimationMixer(model),
      actions = {};
    // nombres de animación aceptados (en Blender: nombre de la acción)
    for (const [key, names] of Object.entries({
      idle: ["idle", "quieto"],
      walk: ["walk", "caminar"],
      run: ["run", "correr"],
    })) {
      const clip = data.clips.find((c) => names.includes(c.name.toLowerCase()));
      if (clip) actions[key] = mixer.clipAction(clip);
    }
    hero = { mixer, actions, current: null };
  }

  function animateHero(now) {
    const dt = Math.min(0.1, (now - lastNow) / 1000) || 0.016;
    const d = Math.hypot(player.position.x - lastX, player.position.z - lastZ);
    lastX = player.position.x;
    lastZ = player.position.z;
    speed += (Math.min(20, d / dt) - speed) * 0.2;
    const want = speed > 7 ? "run" : speed > 0.6 ? "walk" : "idle";
    const action = hero.actions[want] || hero.actions.idle;
    if (action && action !== hero.current) {
      if (hero.current) hero.current.fadeOut(0.18);
      action.reset().fadeIn(0.18).play();
      hero.current = action;
    }
    if (!APP.inMenu && !cfgOpen && !mapOpen) hero.mixer.update(dt);
  }

  return {
    init() {
      if (ASSETS.has("jugador")) setupHero();
    },
    tick(now) {
      if (hero) animateHero(now);
      lastNow = now;
      if (now < nextScan) return;
      nextScan = now + 400;
      if (hero) hideMeshes(player); // ropa o armas que el juego añada después
      for (const c of cars) if (!c.g.userData.slot) swap(c.g, "veh_" + (c.moto ? "moto" : c.ty));
      for (const p of PK) if (!p.g.userData.slot) swap(p.g, "pickup_" + p.t);
    },
  };
})();
