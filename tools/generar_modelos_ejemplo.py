#!/usr/bin/env python3
"""Genera los .glb de ejemplo de www/models (solo biblioteca estándar).

Sirven para comprobar la carga de modelos y como referencia de medidas:
+Y arriba, origen en la base, frente hacia +Z, 1 unidad = 1 metro.
Sustitúyelos por tus exportaciones de Blender (ver MODELOS.md).
"""
import json
import pathlib
import struct

FACES = [  # normal, cuatro esquinas (sentido antihorario visto desde fuera)
    ((1, 0, 0), [(1, -1, 1), (1, -1, -1), (1, 1, -1), (1, 1, 1)]),
    ((-1, 0, 0), [(-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1)]),
    ((0, 1, 0), [(-1, 1, 1), (1, 1, 1), (1, 1, -1), (-1, 1, -1)]),
    ((0, -1, 0), [(-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1)]),
    ((0, 0, 1), [(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)]),
    ((0, 0, -1), [(1, -1, -1), (-1, -1, -1), (-1, 1, -1), (1, 1, -1)]),
]


def srgb(hex_color):
    return [((hex_color >> s) & 255) / 255 for s in (16, 8, 0)]


def linear(c):
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


def write_glb(path, boxes):
    """boxes: [cx, cy, cz, ancho, alto, fondo, color, brilla]"""
    groups = {}
    for b in boxes:
        groups.setdefault((b[6], b[7]), []).append(b)
    blob = bytearray()
    views, accessors, materials, primitives = [], [], [], []

    def add(data, fmt, component, kind, target, minmax=False):
        while len(blob) % 4:
            blob.append(0)
        flat = [v for item in data for v in (item if isinstance(item, (tuple, list)) else [item])]
        raw = struct.pack("<%d%s" % (len(flat), fmt), *flat)
        views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(raw), "target": target})
        blob.extend(raw)
        acc = {"bufferView": len(views) - 1, "componentType": component, "count": len(data), "type": kind}
        if minmax:
            acc["min"] = [min(d[i] for d in data) for i in range(3)]
            acc["max"] = [max(d[i] for d in data) for i in range(3)]
        accessors.append(acc)
        return len(accessors) - 1

    for (color, glow), items in groups.items():
        pos, nor, idx = [], [], []
        for cx, cy, cz, w, h, d, _, _ in items:
            for normal, corners in FACES:
                base = len(pos)
                for x, y, z in corners:
                    pos.append((cx + x * w / 2, cy + y * h / 2, cz + z * d / 2))
                    nor.append(normal)
                idx += [base, base + 1, base + 2, base, base + 2, base + 3]
        # el juego usa los colores tal cual (sin gestión de color), igual que su geometría propia
        rgb = srgb(color)
        material = {"name": "m%06x" % color, "pbrMetallicRoughness": {
            "baseColorFactor": ([0, 0, 0] if glow else rgb) + [1], "metallicFactor": 0, "roughnessFactor": 1}}
        if glow:
            material["emissiveFactor"] = rgb
        materials.append(material)
        primitives.append({
            "attributes": {"POSITION": add(pos, "f", 5126, "VEC3", 34962, True),
                           "NORMAL": add(nor, "f", 5126, "VEC3", 34962)},
            "indices": add(idx, "H", 5123, "SCALAR", 34963),
            "material": len(materials) - 1,
        })
    while len(blob) % 4:
        blob.append(0)
    doc = {
        "asset": {"version": "2.0", "generator": "Ciudad Neon"},
        "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": path.stem}],
        "meshes": [{"primitives": primitives}], "materials": materials,
        "buffers": [{"byteLength": len(blob)}], "bufferViews": views, "accessors": accessors,
    }
    text = json.dumps(doc, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    total = 12 + 8 + len(text) + 8 + len(blob)
    path.write_bytes(struct.pack("<4sII", b"glTF", 2, total)
                     + struct.pack("<I4s", len(text), b"JSON") + text
                     + struct.pack("<I4s", len(blob), b"BIN\0") + bytes(blob))
    print(path.name, total, "bytes")


MAQUINA = [  # máquina expendedora, 1.1 x 2.2 x 0.7
    [0, 1.05, 0, 1.1, 2.0, 0.68, 0x3b1d5e, 0], [0, 0.04, 0, 1.0, 0.08, 0.6, 0x150d26, 0],
    [-0.14, 1.3, 0.35, 0.68, 1.2, 0.02, 0x16324a, 0],
    [-0.14, 1.72, 0.37, 0.6, 0.05, 0.02, 0x7ff3ff, 1], [-0.14, 1.34, 0.37, 0.6, 0.05, 0.02, 0x7ff3ff, 1],
    [-0.14, 0.96, 0.37, 0.6, 0.05, 0.02, 0x7ff3ff, 1],
    [-0.31, 1.86, 0.37, 0.11, 0.2, 0.04, 0xff3fae, 1], [-0.12, 1.86, 0.37, 0.11, 0.2, 0.04, 0xffc23d, 1],
    [0.07, 1.86, 0.37, 0.11, 0.2, 0.04, 0x4dffa6, 1], [-0.31, 1.48, 0.37, 0.11, 0.2, 0.04, 0xffc23d, 1],
    [-0.12, 1.48, 0.37, 0.11, 0.2, 0.04, 0xff3fae, 1], [0.07, 1.48, 0.37, 0.11, 0.2, 0.04, 0x9b6bff, 1],
    [-0.31, 1.1, 0.37, 0.11, 0.2, 0.04, 0x4dffa6, 1], [0.07, 1.1, 0.37, 0.11, 0.2, 0.04, 0xff3fae, 1],
    [0.37, 1.35, 0.36, 0.2, 0.55, 0.03, 0xff3fae, 1], [0.37, 0.92, 0.36, 0.12, 0.08, 0.04, 0xffc23d, 1],
    [-0.14, 0.4, 0.35, 0.68, 0.24, 0.03, 0x0c0716, 0], [0, 2.14, 0, 1.16, 0.18, 0.76, 0xff3fae, 1],
]
BANCA = [  # banca urbana, 2.0 x 0.95 x 0.7
    [0, 0.48, 0.2, 2.0, 0.08, 0.17, 0x8a6aa0, 0], [0, 0.48, 0.0, 2.0, 0.08, 0.17, 0x8a6aa0, 0],
    [0, 0.48, -0.2, 2.0, 0.08, 0.17, 0x8a6aa0, 0], [0, 0.72, -0.29, 2.0, 0.13, 0.07, 0x8a6aa0, 0],
    [0, 0.9, -0.31, 2.0, 0.13, 0.07, 0x8a6aa0, 0],
    [-0.84, 0.23, 0, 0.1, 0.46, 0.6, 0x2c2748, 0], [0.84, 0.23, 0, 0.1, 0.46, 0.6, 0x2c2748, 0],
    [-0.84, 0.7, -0.33, 0.08, 0.52, 0.06, 0x2c2748, 0], [0.84, 0.7, -0.33, 0.08, 0.52, 0.06, 0x2c2748, 0],
    [0, 0.42, 0.29, 1.9, 0.035, 0.035, 0x2ee6ff, 1],
]

if __name__ == "__main__":
    out = pathlib.Path(__file__).resolve().parent.parent / "www" / "models"
    out.mkdir(exist_ok=True)
    write_glb(out / "ejemplo_maquina.glb", MAQUINA)
    write_glb(out / "ejemplo_banca.glb", BANCA)
