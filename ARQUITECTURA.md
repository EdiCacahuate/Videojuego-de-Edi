# Ciudad Neón · arquitectura

## Archivos
| Archivo | Responsabilidad | ¿Tocar al rediseñar lo visual? |
|---|---|---|
| `www/index.html` | Estructura, agrupada en `ui-hud`, `ui-panels`, `ui-menu`, `ui-touch` | Con cuidado (ver contrato) |
| `www/css/base.css` | Estilos originales de HUD, paneles y efectos | Sí |
| `www/css/menu.css` | Menú principal | Sí |
| `www/css/touch.css` | Posición y tamaño de los controles táctiles | Sí |
| `www/js/state.js` | `APP`: menú / jugando / mapa / ajustes / muerte | No |
| `www/js/core.js` | Mundo, simulación, render, audio, HUD, mapa, ajustes, tutorial, teclado y mando | No |
| `www/js/save.js` | Ranuras, guardar, cargar, nueva partida, autoguardado | No |
| `www/js/touch.js` | Joystick, botones, grupo ⋯, modo vehículo | No |
| `www/js/menu.js` | Botones del menú y confirmaciones | Solo textos |
| `www/js/boot.js` | Arranque | No |

Son scripts clásicos (sin bundler) que comparten el ámbito global. **El orden de carga en `index.html` importa.**

## Estados
- `APP.inMenu`: sin simulación ni controles; solo se dibuja el fondo.
- `APP.session`: hay partida en curso. Sin ella no se guarda nada.
- `APP.toMenu()` / `APP.play()` son las únicas puertas de entrada y salida. `APP.onChange(fn)` avisa de los cambios.

## Contrato que el rediseño debe respetar
- No cambiar los `id` ni los atributos `data-*` (el JavaScript los usa).
- Clases de `body` que controlan visibilidad: `in-menu`, `tc` (táctil), `veh`, `drv`, `mapon`, `dead`, `warding`, `tutor`, `aiming`, `pad`.
- Los textos FUEGO, SALTO, SPRINT, APUNTAR, ARMA, SUBIR, MISIÓN y MAPA aparecen en el tutorial y las pistas.
- Botones táctiles: mínimo 44 px y respetar `--sal`, `--sar`, `--sat`, `--sab` (áreas seguras).

## Guardado
`localStorage`: `cn7_auto`, `cn7_save` (formato `v:7`, sin cambios) y `cn4` (ajustes).

## Deuda pendiente
`core.js` se recuperó del código minificado: las variables locales tienen nombres de una letra y sigue siendo un archivo grande.
Si existe el HTML original sin minificar, conviene usarlo para sustituir este núcleo (conservando los puntos marcados `[APP]`).
