#!/usr/bin/env python3
"""Generate the original low-poly Nova courier character as a self-contained GLB."""
import json
import math
import pathlib
import struct

OUTPUT = pathlib.Path(__file__).resolve().parents[1] / "public/assets/skyline-sprint/nova-courier.glb"
MATERIALS = [
    ("Jacket", [0.88, 0.24, 0.13, 1]),
    ("Trousers", [0.12, 0.20, 0.24, 1]),
    ("Skin", [0.92, 0.67, 0.46, 1]),
    ("Cap", [0.09, 0.19, 0.24, 1]),
    ("Backpack", [0.96, 0.68, 0.24, 1]),
    ("Sneakers", [0.94, 0.87, 0.67, 1]),
]
groups = [[] for _ in MATERIALS]


def triangle(material, a, b, c):
    group = groups[material]
    points = (a, b, c)
    ax, ay, az = a
    bx, by, bz = b
    cx, cy, cz = c
    u = (bx - ax, by - ay, bz - az)
    v = (cx - ax, cy - ay, cz - az)
    normal = (
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
    )
    length = math.sqrt(sum(component * component for component in normal)) or 1
    normal = tuple(component / length for component in normal)
    for point in points:
        group.append((point, normal))


def box(material, center, size):
    x, y, z = center
    sx, sy, sz = (value / 2 for value in size)
    vertices = [
        (x - sx, y - sy, z - sz), (x + sx, y - sy, z - sz),
        (x + sx, y + sy, z - sz), (x - sx, y + sy, z - sz),
        (x - sx, y - sy, z + sz), (x + sx, y - sy, z + sz),
        (x + sx, y + sy, z + sz), (x - sx, y + sy, z + sz),
    ]
    for face in ((0, 2, 1, 0, 3, 2), (4, 5, 6, 4, 6, 7), (0, 1, 5, 0, 5, 4),
                 (3, 7, 6, 3, 6, 2), (0, 4, 7, 0, 7, 3), (1, 2, 6, 1, 6, 5)):
        for offset in range(0, 6, 3):
            triangle(material, *(vertices[index] for index in face[offset:offset + 3]))


def ellipsoid(material, center, radii, segments=10, rings=7):
    cx, cy, cz = center
    rx, ry, rz = radii
    points = []
    for ring in range(rings + 1):
        phi = math.pi * ring / rings
        row = []
        for segment in range(segments):
            theta = math.tau * segment / segments
            row.append((cx + rx * math.sin(phi) * math.cos(theta),
                        cy + ry * math.cos(phi),
                        cz + rz * math.sin(phi) * math.sin(theta)))
        points.append(row)
    for ring in range(rings):
        for segment in range(segments):
            next_segment = (segment + 1) % segments
            a, b = points[ring][segment], points[ring][next_segment]
            c, d = points[ring + 1][next_segment], points[ring + 1][segment]
            triangle(material, a, b, c)
            triangle(material, a, c, d)


# Coordinates are centered on the ground plane; +Y is up and +Z is forward.
box(4, (-0.38, 1.03, -0.02), (0.18, 0.47, 0.33))
ellipsoid(0, (0, 1.12, 0), (0.28, 0.34, 0.20))
box(0, (-0.20, 1.15, 0.01), (0.15, 0.48, 0.15))
box(0, (0.20, 1.15, 0.01), (0.15, 0.48, 0.15))
ellipsoid(2, (0, 1.66, 0.015), (0.20, 0.23, 0.19))
box(3, (0, 1.83, 0), (0.45, 0.085, 0.28))
box(3, (0, 1.78, 0.11), (0.25, 0.07, 0.25))
box(4, (0, 1.17, -0.235), (0.30, 0.40, 0.14))
box(1, (-0.115, 0.68, 0), (0.16, 0.43, 0.17))
box(1, (0.115, 0.68, 0), (0.16, 0.43, 0.17))
box(5, (-0.115, 0.39, 0.06), (0.19, 0.13, 0.30))
box(5, (0.115, 0.39, 0.06), (0.19, 0.13, 0.30))

binary = bytearray()
buffer_views = []
accessors = []
meshes = []
nodes = []
for material_index, group in enumerate(groups):
    if not group:
        continue
    start = len(binary)
    flat_positions = [component for point, _ in group for component in point]
    flat_normals = [component for _, normal in group for component in normal]
    for value in flat_positions:
        binary.extend(struct.pack("<f", value))
    position_view = len(buffer_views)
    buffer_views.append({"buffer": 0, "byteOffset": start, "byteLength": len(flat_positions) * 4, "target": 34962})
    position_count = len(flat_positions) // 3
    positions = [flat_positions[i:i + 3] for i in range(0, len(flat_positions), 3)]
    accessors.append({"bufferView": position_view, "componentType": 5126, "count": position_count,
                      "type": "VEC3", "min": [min(p[i] for p in positions) for i in range(3)],
                      "max": [max(p[i] for p in positions) for i in range(3)]})
    position_accessor = len(accessors) - 1
    normal_start = len(binary)
    for value in flat_normals:
        binary.extend(struct.pack("<f", value))
    normal_view = len(buffer_views)
    buffer_views.append({"buffer": 0, "byteOffset": normal_start, "byteLength": len(flat_normals) * 4, "target": 34962})
    accessors.append({"bufferView": normal_view, "componentType": 5126, "count": position_count, "type": "VEC3"})
    normal_accessor = len(accessors) - 1
    index_start = len(binary)
    for index in range(position_count):
        binary.extend(struct.pack("<H", index))
    index_view = len(buffer_views)
    buffer_views.append({"buffer": 0, "byteOffset": index_start, "byteLength": position_count * 2, "target": 34963})
    accessors.append({"bufferView": index_view, "componentType": 5123, "count": position_count, "type": "SCALAR"})
    index_accessor = len(accessors) - 1
    meshes.append({"name": MATERIALS[material_index][0], "primitives": [{
        "attributes": {"POSITION": position_accessor, "NORMAL": normal_accessor},
        "indices": index_accessor, "material": material_index, "mode": 4,
    }]})
    nodes.append({"name": MATERIALS[material_index][0], "mesh": len(meshes) - 1})

materials = [{"name": name, "pbrMetallicRoughness": {"baseColorFactor": color, "metallicFactor": 0.0, "roughnessFactor": 0.76}}
             for name, color in MATERIALS]
document = {
    "asset": {"version": "2.0", "generator": "Skyline Sprint original asset generator"},
    "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}],
    "nodes": nodes, "meshes": meshes, "materials": materials,
    "accessors": accessors, "bufferViews": buffer_views,
    "buffers": [{"byteLength": len(binary)}],
}
json_chunk = json.dumps(document, separators=(",", ":")).encode("utf-8")
json_chunk += b" " * ((4 - len(json_chunk) % 4) % 4)
binary.extend(b"\0" * ((4 - len(binary) % 4) % 4))
total_length = 12 + 8 + len(json_chunk) + 8 + len(binary)
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with OUTPUT.open("wb") as glb:
    glb.write(struct.pack("<4sII", b"glTF", 2, total_length))
    glb.write(struct.pack("<I4s", len(json_chunk), b"JSON"))
    glb.write(json_chunk)
    glb.write(struct.pack("<I4s", len(binary), b"BIN\0"))
    glb.write(binary)
print(f"Wrote {OUTPUT} ({total_length} bytes)")
