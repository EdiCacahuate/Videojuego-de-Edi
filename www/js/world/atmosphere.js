/* Ciudad Neón · atmósfera: paleta nocturna, cielo, luz de contraste y horizonte lejano. */
const ATMOSPHERE = (() => {
  /* KF: [momento, color niebla/fondo, cerca, lejos, hemisferio cielo, rebote suelo,
     intensidad, color luz principal, intensidad, noche 0..1, altura] */
  const NIGHT_KEY = [0x1c1140, 62, 520, 0x5f86e8, 0x8a2f7c, 0.66, 0x7fd6ff, 0.5, 1, 80];
  const DUSK_KEY = [0x8a3d78, 90, 650, 0xffa88a, 0x4a2a72, 0.66, 0xff8a5c, 0.72, 0.45, 34];
  const DAWN_KEY = [0x7a5aa6, 90, 650, 0xc9a8ff, 0x4a2c62, 0.64, 0xffa478, 0.55, 0.45, 34];
  for (const key of KF) {
    const at = key[0],
      src = at === 0.57 || at === 0.85 ? NIGHT_KEY : at === 0.47 ? DUSK_KEY : at === 0.93 ? DAWN_KEY : null;
    if (src) key.splice(1, src.length, ...src);
  }

  const MAGENTA = new THREE.Color(0xff3fae),
    CYAN = new THREE.Color(0x2ee6ff);
  const glowUniforms = { uGlow: { value: new THREE.Color(0xc8308f) } };

  /* cielo: se añade resplandor urbano en el horizonte y estrellas */
  Object.assign(sky.material.uniforms, glowUniforms);
  sky.material.fragmentShader = sky.material.fragmentShader
    .replace("void main(){", "uniform vec3 uGlow;\nvoid main(){")
    .replace(
      "gl_FragColor=vec4(col,1.);",
      "float h=clamp(d.y,0.,1.);" +
        "col+=uGlow*uNight*(exp(-h*13.)*.62+exp(-h*3.5)*.10)*(.75+.25*sin(atan(d.x,d.z)*3.+1.3));" +
        "vec3 g=floor(d*210.);float s=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453);" +
        "col+=vec3(.8,.86,1.)*step(.9975,s)*smoothstep(.08,.3,d.y)*uNight*(1.-a)*(.5+.5*sin(uTime*1.7+s*600.));" +
        "gl_FragColor=vec4(col,1.);",
    );
  sky.material.needsUpdate = true;

  const baseDay = dayUpdate;
  dayUpdate = function (dt) {
    // el ciclo sigue existiendo, pero la ciudad vive sobre todo de noche
    const pace = todTo !== null ? 1 : tod < 0.4 ? 3.2 : tod < 0.55 ? 1.2 : 0.75;
    baseDay(dt * pace);
    fillL.color.copy(CYAN).lerp(MAGENTA, night);
    fillL.intensity += 0.3 * night;
    skylineMat.color.setScalar(0.45 + 0.55 * night);
    skylineMat.opacity = 0.35 + 0.65 * night;
  };

  /* horizonte: siluetas de otra ciudad al otro lado del mar (1 sola llamada de dibujo) */
  const skylineMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    fog: false,
    transparent: true,
    depthWrite: false,
  });
  skylineMat.defines = { NOSNAP: "" };
  function buildSkyline() {
    let seed = 91;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pos = [],
      col = [],
      c = new THREE.Color();
    function quad(a, w, y0, y1, r, color, offset) {
      const cx = Math.sin(a) * r,
        cz = Math.cos(a) * r,
        tx = Math.cos(a),
        tz = -Math.sin(a);
      const l = offset - w / 2,
        h = offset + w / 2;
      const p = [
        [cx + tx * l, y0, cz + tz * l],
        [cx + tx * h, y0, cz + tz * h],
        [cx + tx * h, y1, cz + tz * h],
        [cx + tx * l, y1, cz + tz * l],
      ];
      c.setHex(color);
      for (const i of [0, 2, 1, 0, 3, 2]) {
        pos.push(...p[i]);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let layer = 0; layer < 2; layer++) {
      const r = layer ? 590 : 650;
      for (let a = 0; a < Math.PI * 2; a += 0.045 + 0.03 * rand()) {
        // hueco al norte: se conserva el mar abierto frente a la playa
        const north = Math.cos(a) > 0.86;
        if (north && rand() < 0.9) continue;
        const w = 12 + 22 * rand(),
          h = (layer ? 22 : 38) + Math.pow(rand(), 2) * (layer ? 70 : 105);
        quad(a, w, -8, h, r, layer ? 0x140c2e : 0x241a4c, 0);
        if (rand() < 0.5) quad(a, w * 0.35, h, h + 6 + 18 * rand(), r, layer ? 0x140c2e : 0x241a4c, 0);
        if (rand() < 0.35) quad(a, w, h - 0.9, h, r - 0.5, rand() < 0.5 ? 0xff3fae : 0x2ee6ff, 0);
        for (let i = 0; i < h / 4.5; i++) {
          if (rand() > 0.55) continue;
          const y = 4 + rand() * (h - 8);
          quad(a, 1.6, y, y + 1.4, r - 1, [0xffc36b, 0x6fd8ff, 0xff74c8, 0x6a5aa8][(rand() * 4) | 0], (rand() - 0.5) * (w - 3));
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(g, skylineMat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -9;
    mesh.userData.noLod = true;
    scene.add(mesh);
    return mesh;
  }
  const skyline = buildSkyline();

  return {
    skyline,
    tick() {
      // el horizonte acompaña a la cámara para dar sensación de distancia
      skyline.position.set(cam.position.x * 0.85, 0, cam.position.z * 0.85);
      skyline.visible = !curInt && !PS.pk;
    },
  };
})();
