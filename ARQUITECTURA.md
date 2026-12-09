# Ciudad Neón · arquitectura

## Archivos
| Archivo | Responsabilidad |
|---|---|
| `www/index.html` | Estructura, agrupada en `ui-hud`, `ui-panels`, `ui-menu`, `ui-touch` |
| `www/css/base.css` | Lienzo, mapa grande, Ajustes en pestañas, vestidor, muerte y mira |
| `www/css/hud.css` | Estado, minimapa, columna de avisos `#feed`, tutorial, guía y velocímetro |
| `www/css/menu.css` | Menú principal, logotipo y transiciones |
| `www/css/touch.css` | Aspecto de joystick, botones y editor de controles |
| `www/js/ui/icons.js` | Iconos SVG propios: `ICON("car")` o `<i data-icon="car">` |
| `www/js/ui/platform.js` | `PLATFORM.input`: táctil, teclado o mando (clases `tc` / `kb`) |
| `www/js/state.js` | `APP`: menú / jugando / mapa / ajustes / muerte |
| `www/js/core.js` | Mundo, simulación, render, efectos de sonido base, HUD, mapa, ajustes, tutorial, teclado y mando |
| `www/js/save.js` | Ranuras, guardar, cargar, nueva partida, autoguardado |
| `www/js/engine/quality.js` | Perfiles de calidad y detección del equipo |
| `www/js/engine/perf.js` | Nivel de detalle, límite de cuadros y resolución dinámica |
| `www/js/engine/shadows.js` | Sombras reales (Alto y Máximo) |
| `www/js/audio/mixer.js` | Volumen general, música y efectos; pausa y segundo plano |
| `www/js/audio/instruments.js` | Banco de instrumentos: calcula y guarda las muestras de batería, bajo, guitarra, etc. |
| `www/js/audio/music.js` | Canciones originales por ambientes (también al manejar), mezcla y fundidos |
| `www/js/audio/ambience.js` | Ciudad, interiores, tráfico en estéreo, puertas e interfaz |
| `www/js/engine/assets.js` | Carga de `.glb` según `models/manifest.json` |
| `www/js/engine/entities.js` | Modelos propios para vehículos, personaje y recogibles |
| `www/js/world/atmosphere.js` | Paleta nocturna, cielo, ciclo y horizonte |
| `www/js/world/textures.js` | Fachadas |
| `www/js/world/city.js` | Remates, locales, letreros, mobiliario, papel picado, ajolote |
| `www/js/world/visual.js` | Engancha lo anterior a cada cuadro dibujado |
| `www/js/world/nature.js` | Árboles, arbustos, flores y semáforos |
| `www/js/world/nitro.js` | Nitro (consumo, efectos) y vehículo en el aire |
| `www/js/world/shops.js` | Armerías y Pay'n'Spray fuera de la calle, con su local |
| `www/js/engine/figures.js` | Personajes y armas en la mano |
| `www/js/ui/menu_scene.js` | Cámara cinematográfica del menú |
| `www/js/ui/layout.js` | Posición y tamaño de cada control, perfiles, `cn_controls`, `plain()` |
| `www/js/ui/hud.js` | Reloj, datos temporales, aviso de dinero, botón sugerido, vibración |
| `www/js/touch.js` | `CONTEXT` (qué se puede hacer) y `TOUCH` (joystick y botones según la situación) |
| `www/js/ui/editor.js` | Editor de controles |
| `www/js/ui/settings.js` | Pestañas de Ajustes, sensibilidad, tocar para disparar |
| `www/js/engine/shapes.js` | Formas redondeadas unidas en una sola malla |
| `www/js/world/moves.js` | Movimiento a pie: inercia y saltos encadenados |
| `www/js/world/handling.js` | Turbo por derrape y caballito |
| `www/js/ai/police_air.js` | Helicópteros policiales |
| `www/js/world/ride_feel.js` | Suspensión visible y ayuda para terminar giros en el aire |
| `www/js/world/hospital.js` | Hospital Central: al ser eliminado se despierta aquí |
| `www/js/world/islands.js` | Relieve de las tres islas: altura, agua, laderas, cámara, puentes y secretos |
| `www/js/world/prison.js` | Prisión de El Peñón y misión «El secreto del alcaide» |
| `www/js/ui/skins.js` | Selección de personaje |
| `www/js/ui/phrases.js` | Frases de las acciones y textos táctiles |
| `www/js/menu.js` | Botones del menú y confirmaciones |
| `www/js/engine/lifecycle.js` | `LIFE`: botón atrás, salir y volver, contexto gráfico, errores e informe técnico |
| `www/js/boot.js` | Arranque: muestra el menú, carga modelos y viste la ciudad |
| `tools/verificar.mjs` | Revisa que no falten recursos antes de empaquetar (corre en GitHub) |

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
- Clases de `body` que controlan visibilidad: `in-menu`, `tc` (táctil), `kb`, `veh`, `drv`, `mapon`, `dead`, `warding`, `tutor`, `asking`, `aiming`, `pad`, `editing`, `drawer`.
- Sin emojis ni pictogramas en la interfaz: usa `ICON()`.
- **Los nombres de zona en `zoneName()` y `PLACES` llevan un emoji porque son claves de las partidas v7. No los cambies;** muéstralos con `plain()`.
- Un aviso nuevo va dentro de `#feed` (nunca con posición fija propia). Su lugar en el HTML es su prioridad.
- Los nombres de los botones salen de `TOUCH.face()`; el tutorial y las pistas deben usar los mismos.
- La pista que empieza con `\u2063` es una acción disponible y no caduca.
- Un botón nuevo necesita su entrada en `LAYOUT` para cada grupo donde aparezca.
- Respetar `--sal`, `--sar`, `--sat`, `--sab` (áreas seguras) y procurar 44 px de zona táctil.

## Enemigos, combate e interiores
- `js/ai/foes.js` (`FOES`): percepción y estados de bandas y policía a pie
  (`patrol`, `walk`, `guard`, `wary`, `investigate`, `alert`, `attack`, `cover`, `reload`, `chase`, `search`, `flee`).
  `FOES.hear()` es un ruido (van a mirar); `provoke()` es una agresión. El arma solo se ve si el estado lo justifica.
- `js/combat/reload.js` (`AMMO`): cargadores y recarga. `AM[]` sigue siendo el total (formato v7 sin cambios).
- `js/world/interiors.js` (`PLACE`, `INTERIORS`): regla de cada lugar, almacenes y salas tomadas,
  objetos que se usan y decoración. Para un lugar nuevo, añade su entrada en `PLACE.RULES`;
  para un objeto nuevo, su función en `USE`, su texto en `LABELS` y su punto en `addSpots()`.

## Peatones
- `js/ai/people.js` (`PEOPLE`): seis caracteres (paseante, apurado, sociable, curioso, miedoso, valiente) definidos en `KINDS`. Estado en `t.act`.
- Avisar de un suceso: `scare(x, z, radio, tipo)` con tipo `explosion`, `shot`, `violence`, `fight`, `crash`, `chase` o `armed`. Cada carácter reacciona distinto.
- `CITY.benches` y `CITY.sights` (de `world/city.js`) son las bancas y los aparadores que usan para sentarse y mirar. Una banca nueva debe quedar fuera del arroyo (la calle empieza a 23 m del centro de la manzana; las aceras y rutas van a 21,7 m).
- `PEOPLE.populate()` reubica a quienes quedaron muy lejos, fuera de la vista, sin crear personajes nuevos.

## Retos y progresión
- `js/world/activities.js` (`ACTS`): los 8 retos opcionales (parkour, precisión, carrera, acrobacias, tiro, oleadas, rastreo). Para añadir uno, agrega una entrada a `LIST` con `play: { start, update, stop? }` y termina con `finish(valor)` o `abort(motivo)`. `low: true` = gana el número más bajo; `medals` = [bronce, plata, oro].
- Las plataformas de parkour existen solo mientras dura el reto (`addBox` al empezar, se retiran al terminar). Con un reto en marcha no se guarda.
- `js/world/progress.js`: `RECORDS`, `STUNTS` (derrapes y saltos), `VINYLS` (25 coleccionables; el índice se guarda, no reordenar), `EXTRAS` (accesorios y premios del vestidor) y el panel de progreso.
- Los marcadores y escondites se calculan antes de que `CITY.build()` ponga el mobiliario: si añades objetos grandes al escenario, revisa que no los tapen.

## Nitro y vehículo en el aire
- `NITRO.step(pide, dt)` es el único sitio que gasta y recarga el depósito (`nitro`, 0-100) mientras se conduce. El botón acelera por sí solo; no entra si se está frenando; vacío hay que soltarlo.
- Los recogibles siguen sumando directamente a `nitro` desde el núcleo; los trucos los premia `STUNTS`.

### Acrobacias (`STUNTS`, en `world/progress.js`)

Es el único sitio que paga saltos, giros y derrapes de coche y moto (el núcleo solo mueve el vehículo; la lancha conserva sus premios). Otros sistemas pagan a través de `STUNTS.trick`.

- Salto: cuenta con más de 8 m y 0.4 s en el aire, o con un giro completo. Dinero y nitro crecen con tiempo, distancia y giros; despegar derrapando suma.
- Aterrizaje: según lo torcido que cae, limpio (×1.4), normal o fallido (sin premio). Un choque fuerte en los 0.45 s siguientes también lo estropea.
- Derrape: paga a partir de 0.9 s; un choque lo anula.
- Cadena: cada truco en los 4.5 s siguientes sube hasta x5.
- Límites: repetir el mismo truco en la misma zona de 24 m paga 1, ½, ¼ y 1/10 (se olvida a los 75 s); las acrobacias dan como mucho 55 de nitro de golpe y la reserva se recupera a 2 por segundo.
- Las marcas y la actividad de acrobacias usan los mismos datos. No cambia el formato de guardado.
- En el aire (`drive()`), el coche del jugador conserva su trayectoria; `NITRO.landed/settle` dan la suspensión al caer.

## Letreros y tiendas
- `mkSign()` crea el rótulo; `CITY.build()` lo redibuja en 512×128 (`signTexture`). Un letrero nuevo debe usar esa vía.
- Regla de fachada (`signOrder`): manda el rótulo de la puerta; como mucho un letrero de otro negocio por edificio, nunca en la fachada de la puerta; anuncio grande solo si no hay letrero vertical ni holograma.
- `SHOPS.place()` mueve `SH` (creadas por el núcleo en mitad de la calle) a un sitio junto a la acera. Los recorridos que usan `SH` deben leer la posición en el momento, no al cargar.
- Los muros de las salas deben quedar bajo el umbral del brillo nocturno (luminancia < 0,55).

## Colisiones de la arquitectura

`world/solids.js` vuelve sólido lo que se atravesaba: equipos de azotea (`ROOFGEAR`, lo llena `mkDetail`), antenas, postes de farolas y semáforos, troncos de parque y las losas en voladizo (marquesinas, toldos, balcones; las registra `world/city.js` con `SOLIDS.ledge`).

- `box.thin`: obstáculo delgado. Detiene cuerpos, pero `blocked()` y la búsqueda de coberturas lo ignoran para no romper rutas de peatones.
- `box.ledge`: losa elevada; se pasa por debajo y se puede pisar.
- Copas, letreros, cables y hologramas siguen siendo decorativos.

## Puentes elevados

`world/relief.js` sustituye los siete puentes planos por tableros arqueados (2,4 m).

- `SPANS` / `spanAt(x, z)` en `core.js` es la altura transitable; la usan `groundAt`, `floorAt` y `drive`.
- Coches: `c.gy` es el suelo bajo el coche y `carH(c)` la altura sobre él. Para saber si un coche va en el aire usa `carH(c)`, no `c.y`.
- Lanchas y nadadores pasan por debajo; los estribos de las rampas les cierran el paso.
- El puente plano original se sigue creando y luego se retira: así no cambia la secuencia aleatoria de la ciudad ni las posiciones guardadas.
- Para el relieve futuro: añadir superficies a `SPANS` (hoy `h(z)` solo depende de z).

## Desniveles (`world/terrain.js`)

- Calles con cuesta (`HILLS`), un paso elevado en el cruce (30, 150) con la calle transversal por debajo,
  lomas en terreno abierto (`MOUNDS`) y un camino escondido en la costa norte (`TRAIL`).
- La altura sale de `SPANS`; la malla se genera con la misma función. El suelo base sigue en y = 0.
- `spanAt(x, z, altura)`: los tramos `high` solo cuentan para quien ya va arriba. Quien consulte el suelo
  de algo que puede estar sobre o bajo el tablero debe pasar su altura.
- El nodo del cruce lleva `over = "x"`: el tránsito solo sigue derecho y la avenida no respeta semáforo ahí.
- Choques entre vehículos y personas comparan alturas, no solo la posición en planta.
- En cuestas con `kick`, el coche de la jugadora despega al pasar la cresta a más de 18 m/s (cuenta como rampa).

## Motociclistas del tráfico

`world/riders.js` reemplaza `mkRider`: usa el mismo personaje que los peatones, con casco. Brazos y piernas se calculan hacia el manubrio y los apoyapiés de `buildMoto`; si cambias la moto, actualiza `GRIP` y `PEG`.

## Paseo de Laguna Neón (`world/lagoon.js`)

El paseo original (120 tramos de radio 47) se cortaba al suroeste, donde la tierra es un filo de
rocas. El malecón cubre los tramos 29 a 61 con rampas, tablero a 0,74 m, pretiles y un mirador.
Usa `SPANS` (altura calculada en coordenadas polares) y apaga `WG` solo en las celdas que cubre,
así que el nado y las lanchas (`WV`, cajas `wet`) siguen igual por fuera. Se construye después de
`CITY.build`, por lo que no altera la generación con semilla ni las partidas `v:7`.

## Sitios para usar el cuerpo (`world/seats.js`) y rueda de la fortuna (`world/wheel.js`)

`SEAT.spots` guarda dónde se puede usar algo ({x, y, z, r, label, tip, use}). Al usarlo, `SEAT.take`
pausa el movimiento a pie, bloquea disparar y las misiones, y solo se sale con el botón de salir.
Morir, cargar partida o usar un truco lo cancelan. Mientras dura, `PS.gr = false`, así que el
guardado `v:7` conserva la última posición en el suelo.

La rueda nueva sustituye a la anterior después de `CITY.build` (la original se crea igual para no
mover la semilla). Estados del paseo: espera, subir, viajar y bajar; solo para con una góndola abajo.
`lakeUpdate` sigue decidiendo si se dibuja. Los apoyos y barandales son cajas pequeñas y el andén
usa `SPANS` porque está girado.

## Playa y bancas (`world/beach.js`)

`core.js` anota sombrillas, camastros y bancas de playa (`UMBRELLAS`, `LOUNGERS`, `SEABENCH`) y
entierra la sombrilla fija. Las sombrillas visibles son tres `InstancedMesh`, así que se aplastan al
rebotar sin costar más dibujos. El rebote se calcula tras `footUpdate`. Camastros, bancas de playa,
de la ciudad (`CITY.benches`, apartadas de los peatones mientras se usan) y del mirador son `SEAT.spots`.

## Helicóptero: objetivo de exploración (`world/heli.js`)

- Bloqueado hasta reunir tres llaves de vuelo: mirador de la laguna, sobre una sombrilla (solo se alcanza
  rebotando con saltar mantenido) y en lo alto de la rueda de la fortuna (durante el paseo o con mochila cohete).
- Pistas: candado flotante y trabas en los patines, panel junto a la escalera, mecánico con cartel al pie
  del edificio (`SEAT.spots`, botón HABLAR), letreros en la playa y la rueda, y el texto del capítulo 5.
- Guardado `v:7` sin cambios de formato: llaves en `PROG.col.heli_a/b/c`, desbloqueo en `PROG.unlock.heli`.
- Quien ya había volado (`stats.heli`) o superado el capítulo 5 lo conserva desbloqueado.
- `boardHeli`, `checkUnlocks`, `update`, `hardReset`, `startDeath` y `CITY.build` se envuelven.
- Las azoteas marcadas `clear` (helipuerto y mochilas cohete) no reciben remate decorativo en `city.js`:
  el remate anterior impedía llegar al helicóptero.

## Personajes, vegetación y detalle urbano

- `engine/figures.js` (`FIGURES`): viste a todo lo que cree `human()` (peatones, policías, rivales,
  gente de locales) y dibuja el arma de la protagonista y de los personajes. El esqueleto no cambia
  (`userData {aL,aR,lL,lR}`, arma en `aR.children[1]`); se añaden rodillas `kL/kR`. Las cajas originales
  se esconden por `layers` con `userData.replaced`. Las geometrías se comparten entre personajes.
- `world/nature.js` (`NATURE`): árboles, arbustos, flores y semáforos por instancias. Los árboles de acera
  se plantan al terminar `CITY.build()` y sí tienen colisión en el tronco.
- `world/city.js`: balcones, entradas, locales pequeños, cornisas, tinacos (con colisión), juntas de las
  estructuras de parkour y ventanas de los locales en los que se puede entrar (hijas de cada muro,
  para que desaparezcan con el recorte de cámara).
- **Cuidado:** todo lo que se carga antes de `boot.js` corre con `Math.random` sembrado. Un módulo que cree
  objetos de Three.js ahí debe usar `RAND0` y restaurarlo, o el mundo se generaría distinto.

## Policía aérea (`ai/police_air.js`)
- Con 3★ llega un helicóptero, con 5★ dos; desde 4★ disparan con aviso (láser que se fija 0.45 s antes).
- Solo consulta `bxs`, `SPANS`, `curInt` y `WANT`: no depende del trazado del mapa.
- Te cubre: interior, techo (caja con `y0`), paso elevado alto o un edificio en la línea de visión.
- Todos los números están en `AIRCOPS.cfg`.

## Personajes (`ui/skins.js`, `engine/shapes.js`)
- Comparten los huesos de la protagonista; sus piezas originales quedan en grupos `ropa-original`.
- La elección se guarda en `localStorage` como `cn_skin`, aparte de la partida.
- Personaje nuevo: añade una entrada a `LIST` (colores en `look`, piezas extra en `extra` y `glow`).
- `SHAPES.mesh(partes)` une piezas redondeadas en una sola malla con color por vértice.
- Una copia de `rig` hereda las capas que apagó el LOD: reactívalas si se dibuja fuera de la escena.

## Textos (`ui/phrases.js`)
- En táctil, todo `msg`, `flt`, `banner` y pista pasa por `PHRASES.buttons`: no queda ninguna tecla a la vista.
- Frases alternas: tabla `EXACT` (texto completo) y `PREFIX` (texto seguido de una cifra).
- Evita adjetivos con género: hay personajes hombres, mujeres y un androide.

## Movimiento a pie (`world/moves.js`)
- `MOVES.cfg` concentra velocidades, ventanas y fuerzas: se ajusta ahí, no en `core.js`.
- `footUpdate` llama `steer` (inercia, derrape al invertir), `jump` pide `takeoff` y `land` avisa con `landed`.
- Saltos: corto si se suelta pronto; doble y triple al saltar dentro de `window` tras caer; voltereta lateral al saltar
  mientras se frena para cambiar de sentido; patada en la pared.
- Los saltos corriendo avanzan menos que antes (unos 8 m): al diseñar huecos, no pases de ahí sin pedir triple.

## Derrape y caballito (`world/handling.js`)
- `drive()` pregunta `KART.drift(...)`; derrapando no se pierde velocidad ni se gana por encima de la punta.
- Turbo: tres niveles según la carga (`cfg.levels`); usa `car.boostT`, no gasta nitro.
- Caballito: solo motos, tecla `KeyV` o botón `bwheel`. Paga por `STUNTS.trick`.

## La bahía y Las Colinas (`world/bay.js` y `world/bay_city.js`)
- La ciudad central no cambió: la zona nueva queda al oeste (x < -624), unida por dos puentes (`BAY.BRIDGES`).
- `bay.js` son las reglas: altura del terreno `BAY.H(x,z)`, tierra y agua, calles, tránsito, peatones y cámara.
  `bay_city.js` es lo que se ve (terreno, casas, puentes, hitos, tranvía, mapas) y se arma dentro de `CITY.build`.
- Las calles son una rejilla de 60 m con cruces planos; cambiar `PEAKS` cambia los cerros y todo lo demás se acomoda.
- Los límites del mundo están en `MAPB` y `zLimit` (core.js): mapa, GPS y guardado los usan.
- Toda geometría nueva se junta por zonas de 120 m con color por vértice; no crees un `Mesh` por objeto.
- Todo lo sólido se registra con `addBox` (no con `boxes.push`, que se salta la rejilla de colisiones).

## Modelo de la moto (`world/moto_model.js`)
- Sustituye a `buildMoto`. Las motos creadas al cargar se cambian en `CITY.build` (las mallas de cajas se
  siguen creando primero para no alterar la semilla del mundo).
- No muevas los puntos del piloto: puño (±0.45, 1.43, 0.56), apoyapié (±0.31, 0.6, 0.12) y asiento.

## Retos de Las Colinas (`world/hill_acts.js`)
- Se añaden con `ACTS.add({...})` al construir la ciudad; `play` usa `ACTS.finish` y `ACTS.abort`.
- `play.groove: true` deja sonando la música de manejar en vez de la de reto.
- La ruta de La Gran Bajada es `ROUTE` (cruces de la cuadrícula); el camión la sigue y no colisiona
  con nada: solo cuenta si alcanza a quien juega.

## Calidad gráfica
- Todo parámetro que cambie según el equipo vive en `QUALITY.PROFILES`. No uses `STY.q` en código nuevo.
- Jugador: `STY.pro` (`auto`, `eco`, `bal`, `high`, `max`) y `STY.fps` (0 según perfil, 30 o 60).
- En `auto` se detecta el equipo y se baja de perfil si no se sostiene la fluidez; nunca sube por encima de lo detectado.

## Audio
- `AG` es el canal de efectos y `MIXER.music` el de música; nada se conecta directo a `ac.destination`.
- Ambiente nuevo: añade canciones en `MUSIC.SONGS` y su condición en `wanted()`. Para un reto, `MUSIC.challenge(true/false)`.
- Toda la música y los efectos se sintetizan en el juego: no hay archivos con licencias de terceros.
- Canción con melodía escrita: `verse` y `hook` (4 compases de 8 corcheas) y `form: ROCK`.
- Para escucharla sin jugar: `await MUSIC.render("road", 0, 30)` devuelve el audio ya mezclado.
- `BANK` usa su propio azar; no uses `Math.random` ahí (cambiaría la ciudad generada).

## Guardado
- `prog.rec`, `prog.med` y `prog.col` (récords, medallas, vinilos) se añadieron dentro de v7; un guardado sin ellos carga vacío.
`localStorage`: `cn7_auto`, `cn7_save` (formato `v:7`, sin cambios), `cn4` (ajustes), `cn_ui` (vibración)
`cn_controls` (perfil de controles; si está dañado se vuelve a Clásico) y `cn_skin` (personaje).
- Escribe siempre con `writeSlot`: rechaza datos no numéricos y deja la versión anterior en `<ranura>_bak`.
- `readSlot` usa el respaldo solo si la ranura existe pero está dañada.
- `cn_log`: últimos errores, solo en el teléfono.

## Android y ciclo de vida
- Capacitor 8, `minSdk` 24, `compileSdk`/`targetSdk` 36, JDK 21 y Node 22.
- `appCategory="game"`: en tabletas con Android 16 se respeta la orientación horizontal.
- Zonas seguras en CSS: `var(--safe-area-inset-*, env(safe-area-inset-*, 0px))`; usa `--sat`, `--sar`, `--sab`, `--sal`.
- Botón atrás: todo panel nuevo debe agregarse a `LIFE.back()`.
- `loop` queda envuelto por `perf.js` y luego por `lifecycle.js`; este último debe cargarse al final, antes de `boot.js`.
- `versionName` sale de `package.json`; `versionCode` = 100 + número de compilación de GitHub.

## Deuda pendiente
`core.js` salió del código minificado. Con el original `ciudad_neon_v8.html` se les devolvieron sus nombres y
comentarios a las 406 funciones que no habían cambiado; las modificadas después conservan variables de una letra,
igual que las declaraciones sueltas fuera de funciones. Sigue siendo un archivo grande. El original no está en el
repositorio: conviene guardarlo aparte.

## Islas
- `ISLANDS.define()` crea una rejilla de alturas; la malla y el suelo usan los mismos triángulos.
- La altura entra por `SPANS`; el agua, por `water()` / `waterWV()`; las laderas, envolviendo `pushN()`.
- Nada actúa hasta que termina `CITY.build` (para no mover lo que se coloca al azar).
- El avance de la prisión y los ídolos se guarda en `PROG.paid` (formato v7 sin cambios).
