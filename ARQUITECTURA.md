# Ciudad Neón · arquitectura

## Archivos
| Archivo | Responsabilidad |
|---|---|
| `www/index.html` | Estructura, agrupada en `ui-hud`, `ui-panels`, `ui-menu`, `ui-touch` |
| `www/css/base.css` | Estilos originales de paneles, mapa, muerte y efectos |
| `www/css/hud.css` | Paleta, HUD, minimapa, joystick, botones e iconos |
| `www/css/menu.css` | Menú principal, logotipo y transiciones |
| `www/css/touch.css` | Posición y tamaño de los controles táctiles |
| `www/js/state.js` | `APP`: menú / jugando / mapa / ajustes / muerte |
| `www/js/core.js` | Mundo, simulación, render, audio, HUD, mapa, ajustes, tutorial, teclado y mando |
| `www/js/save.js` | Ranuras, guardar, cargar, nueva partida, autoguardado |
| `www/js/engine/perf.js` | Nivel de detalle y resolución dinámica |
| `www/js/engine/assets.js` | Carga de `.glb` según `models/manifest.json` |
| `www/js/engine/entities.js` | Modelos propios para vehículos, personaje y recogibles |
| `www/js/world/atmosphere.js` | Paleta nocturna, cielo, ciclo y horizonte |
| `www/js/world/textures.js` | Fachadas |
| `www/js/world/city.js` | Remates, locales, letreros, mobiliario, papel picado, ajolote |
| `www/js/world/visual.js` | Engancha lo anterior a cada cuadro dibujado |
| `www/js/ui/menu_scene.js` | Cámara cinematográfica del menú |
| `www/js/ui/hud.js` | Reloj, inventario, aviso de dinero, botón sugerido, vibración |
| `www/js/touch.js` | Joystick, botones, grupo ⋯, modo vehículo |
| `www/js/menu.js` | Botones del menú y confirmaciones |
| `www/js/boot.js` | Arranque: muestra el menú, carga modelos y viste la ciudad |

Los modelos de Blender se explican en [MODELOS.md](MODELOS.md).

Son scripts clásicos (sin bundler) que comparten el ámbito global. **El orden de carga en `index.html` importa.**

## Estados
- `APP.inMenu`: sin simulación ni controles; solo se dibuja el fondo.
- `APP.session`: hay partida en curso. Sin ella no se guarda nada.
- `APP.toMenu()` / `APP.play()` son las únicas puertas de entrada y salida. `APP.onChange(fn)` avisa de los cambios.

## Reglas de la capa visual
- La ciudad se genera con semilla fija; los módulos visuales usan su propio azar para no moverla.
- La decoración se une en pocas mallas por zona. Evita crear una malla por adorno.
- El nivel de detalle usa `layers`, nunca `visible`. Para excluir algo: `userData.noLod = true`.
- Todo objeto sólido nuevo se registra con `addBox(...)` y `nograb`.

## Contrato que la interfaz debe respetar
- No cambiar los `id` ni los atributos `data-*` (el JavaScript los usa).
- Clases de `body` que controlan visibilidad: `in-menu`, `tc` (táctil), `veh`, `drv`, `mapon`, `dead`, `warding`, `tutor`, `aiming`, `pad`.
- Los textos FUEGO, SALTO, SPRINT, APUNTAR, ARMA, SUBIR, MISIÓN y MAPA aparecen en el tutorial y las pistas.
- Botones táctiles: mínimo 44 px y respetar `--sal`, `--sar`, `--sat`, `--sab` (áreas seguras).

## Guardado
`localStorage`: `cn7_auto`, `cn7_save` (formato `v:7`, sin cambios), `cn4` (ajustes) y `cn_ui` (vibración).

## Deuda pendiente
`core.js` se recuperó del código minificado: las variables locales tienen nombres de una letra y sigue siendo un archivo grande.
Si existe el HTML original sin minificar, conviene usarlo para sustituir este núcleo (conservando los puntos marcados `[APP]`).
