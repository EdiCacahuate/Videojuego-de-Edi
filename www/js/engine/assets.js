/* Ciudad Neón · modelos.
   Cada objeto reemplazable es una "ranura". Si models/manifest.json le asigna un archivo
   .glb/.gltf se usa ese modelo; si no, se usa el respaldo hecho por código de cada sistema.
   Guía para Blender: MODELOS.md */
const ASSETS = (() => {
  const loaded = new Map(), // ranura -> { scene, clips }
    files = new Map(),
    errors = [];
  let manifest = { modelos: {}, colocaciones: [] };
  const loader = new THREE.GLTFLoader();

  function loadFile(url) {
    if (!files.has(url))
      files.set(
        url,
        new Promise((ok, fail) => loader.load("models/" + url, ok, undefined, fail)),
      );
    return files.get(url);
  }

  /* Materiales PBR de Blender -> Lambert: se ven igual que el resto y cuestan menos en celular. */
  function adapt(root) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      const one = (m) => {
        if (!m.isMeshStandardMaterial) return m;
        const out = new THREE.MeshLambertMaterial({
          name: m.name,
          color: m.color,
          map: m.map,
          emissive: m.emissive,
          emissiveMap: m.emissiveMap,
          emissiveIntensity: m.emissiveIntensity,
          transparent: m.transparent,
          opacity: m.opacity,
          alphaTest: m.alphaTest,
          side: m.side,
          vertexColors: m.vertexColors,
          skinning: !!o.isSkinnedMesh,
        });
        if (out.map) out.map.encoding = THREE.LinearEncoding;
        return out;
      };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    });
    return root;
  }

  function transformed(gltf, cfg) {
    const inner = THREE.SkeletonUtils ? THREE.SkeletonUtils.clone(gltf.scene) : gltf.scene.clone(true);
    const root = new THREE.Group();
    inner.scale.multiplyScalar(cfg.escala || 1);
    inner.rotation.y += THREE.MathUtils.degToRad(cfg.rotacionY || 0);
    inner.position.y += cfg.altura || 0;
    root.add(inner);
    return adapt(root);
  }

  async function init() {
    try {
      const res = await fetch("models/manifest.json", { cache: "no-cache" });
      if (res.ok) manifest = Object.assign(manifest, await res.json());
    } catch (e) {
      errors.push("manifest: " + e.message);
    }
    const jobs = Object.entries(manifest.modelos || {}).map(async ([slot, cfg]) => {
      if (!cfg || !cfg.archivo) return;
      try {
        const gltf = await loadFile(cfg.archivo);
        loaded.set(slot, { scene: transformed(gltf, cfg), clips: gltf.animations || [] });
      } catch (e) {
        errors.push(slot + ": no se pudo cargar " + cfg.archivo);
        console.warn("[modelos]", slot, cfg.archivo, e.message || e);
      }
    });
    await Promise.all(jobs);
  }

  /* Convierte un modelo en piezas {geometry, material} para dibujarlo instanciado. */
  function parts(slot) {
    const src = loaded.get(slot).scene;
    src.updateMatrixWorld(true);
    const out = [];
    src.traverse((o) => {
      if (!o.isMesh) return;
      const geometry = o.geometry.clone();
      geometry.applyMatrix4(o.matrixWorld);
      out.push({ geometry, material: o.material });
    });
    return out;
  }

  return {
    errors,
    has: (slot) => loaded.has(slot),
    get: (slot) => loaded.get(slot),
    parts,
    loadFile,
    adapt,
    transformed,
    get manifest() {
      return manifest;
    },
    get loadedSlots() {
      return [...loaded.keys()];
    },
    ready: null,
    start() {
      this.ready = init();
      return this.ready;
    },
  };
})();
