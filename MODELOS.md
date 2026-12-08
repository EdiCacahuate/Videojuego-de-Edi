# Cómo meter tus modelos de Blender

Cada objeto reemplazable es una **ranura**. Pones tu `.glb` en `www/models/`, lo anotas en
`www/models/manifest.json` y listo: no hay que tocar código. Si una ranura no tiene archivo
(o el archivo falla), el juego usa su versión hecha por código.

## Exportar desde Blender

1. Medidas en metros (1 unidad de Blender = 1 metro).
2. Origen del objeto **en la base y al centro**, apoyado en Z = 0.
3. El frente del modelo mirando a **-Y** en Blender (al exportar queda hacia +Z).
4. Aplica transformaciones: `Ctrl+A` → *All Transforms*.
5. `File → Export → glTF 2.0`, formato **glTF Binary (.glb)**, con *+Y Up* activado.
6. No actives la compresión Draco (el juego no la lee).

## Ranuras

| Ranura | Qué reemplaza | Tamaño aproximado (ancho × alto × fondo) |
|---|---|---|
| `maquina` | Máquina expendedora | 1.1 × 2.1 × 0.7 |
| `banca` | Banca | 2.0 × 0.95 × 0.7 |
| `jardinera` | Jardinera | 1.6 × 1.2 × 0.7 |
| `kiosko` | Tótem de anuncios | 0.9 × 2.3 × 0.5 |
| `bote` | Bote de basura | 0.7 × 1.05 × 0.7 |
| `veh_sedan`, `veh_taxi`, `veh_van`, `veh_sport`, `veh_cop`, `veh_moto` | Vehículos | Compáralo con el del juego y ajusta `escala` |
| `pickup_<tipo>` | Objetos recogibles (`<tipo>` es el nombre interno del objeto) | ~0.6 |
| `jugador` | Personaje | ~1.8 de alto |
| `npc_civil`, `npc_policia`, `npc_enemigo` | Peatones, policías y rivales | ~1.8 de alto |
| `arbol_fresno`, `arbol_jacaranda`, `arbol_cipres` | Árboles de parques y aceras | ~4.5 de alto |

En el mobiliario, la colisión conserva el tamaño de la tabla: respeta esas medidas.
En vehículos, personaje y recogibles solo cambia lo que se ve; la física es la misma.

## manifest.json

```json
{
  "modelos": {
    "maquina":   { "archivo": "mi_maquina.glb" },
    "veh_sedan": { "archivo": "mi_auto.glb", "escala": 0.9, "rotacionY": 180, "altura": 0 }
  },
  "colocaciones": [
    { "archivo": "mi_estatua.glb", "x": 12, "z": -40, "rotacionY": 90, "escala": 1, "colision": true }
  ]
}
```

- `modelos`: sustituye una ranura. `escala` multiplica el tamaño, `rotacionY` va en grados y `altura` sube o baja el modelo.
- `colocaciones`: pone un modelo nuevo en un punto del mapa. Con `"colision": true` es sólido.

## Personajes animados

Nombra las acciones como en la tabla (en español o en inglés). Solo `idle` es imprescindible:
si falta otra, se usa la de caminar o la de estar quieto.

| Acción | Cuándo se usa | `jugador` | `npc_*` |
|---|---|---|---|
| `idle` / `quieto` | Sin moverse | sí | sí |
| `walk` / `caminar` | Caminando | sí | sí |
| `run` / `correr` | Corriendo | sí | sí |
| `jump` / `saltar` | En el aire | sí | no |
| `swim` / `nadar` | En el agua | sí | no |
| `climb` / `escalar` | Escaleras y bordes | sí | no |
| `drive` / `conducir` | En auto, moto o bote | sí | no |
| `aim` / `apuntar` | Apuntando | sí | no |

**Arma en la mano:** si `jugador` tiene un hueso u objeto llamado `mano_derecha` (también valen
`hand_r`, `RightHand` o `mixamorigRightHand`), el arma equipada se dibuja ahí, con el cañón hacia +Z
y la mira hacia +Y de ese hueso.

Los `npc_*` reemplazan al personaje completo: no heredan las poses por código (sentarse en bancas,
mirar el celular), solo las tres animaciones de la tabla.

## Consejos para celular

- Mobiliario: menos de 1 000 triángulos. Vehículos: menos de 3 000. Personaje: menos de 5 000.
- `npc_*`: menos de 1 500 triángulos (puede haber decenas a la vez). Árboles: menos de 600.
- Pocos materiales por modelo (cada material es una llamada de dibujo).
- Texturas de 512 px o menos.
- Para brillos de neón usa *Emission*. Metalness y roughness se ignoran.

## Probar

Sirve la carpeta con un servidor local (`python3 -m http.server -d www`): abrir `index.html`
con doble clic no deja cargar los modelos. Si algo falla, aparece un aviso `[modelos]` en la consola.
