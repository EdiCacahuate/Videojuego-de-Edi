/* Ciudad Neón · punto único de actualización visual: se ejecuta antes de cada cuadro dibujado
   (juego, menú y ajustes), sin tocar la simulación. */
(() => {
  const draw = renderFrame;
  renderFrame = function () {
    const now = performance.now();
    PERF.tick(now);
    ATMOSPHERE.tick();
    CITY.tick(now);
    ENTITIES.tick(now);
    draw();
  };
})();
