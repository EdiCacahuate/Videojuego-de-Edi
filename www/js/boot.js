/* Ciudad Neón · arranque (se carga al final) */
ATMOS = true;
applyStyle();
Math.random = RAND0; // el mundo ya se generó con semilla fija
applyChar(PROG.cos.eq);
APP.toMenu();
requestAnimationFrame(loop);
