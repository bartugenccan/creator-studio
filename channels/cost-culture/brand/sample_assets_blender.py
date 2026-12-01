"""P2b örnek görselleri — tamamen kendi üretimimiz (Blender, yerel, ücretsiz; marka/logo/kişi yok).

    blender --background --factory-startup --python channels/cost-culture/brand/sample_assets_blender.py -- <çıktı klasörü>

Üretilenler: cup.png (saydam zeminli kağıt bardak kesiti), bg-vertical.png (1080x1920), bg-landscape.png (1920x1080)
— sıcak ışık benekli, alan derinlikli koyu tezgâh. Sabit tohum; dış doku/model kullanılmaz.
"""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

OUT = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
OUT.mkdir(parents=True, exist_ok=True)


def lin(hex_color: str) -> tuple[float, float, float, float]:
    def c(v: int) -> float:
        s = v / 255
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    h = hex_color.lstrip("#")
    return (c(int(h[0:2], 16)), c(int(h[2:4], 16)), c(int(h[4:6], 16)), 1.0)


def reset(width: int, height: int, transparent: bool, samples: int) -> bpy.types.Scene:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.seed = 7
    sc.render.resolution_x = width
    sc.render.resolution_y = height
    sc.render.film_transparent = transparent
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    world = bpy.data.worlds.new("w")
    sc.world = world
    world.use_nodes = True
    bgn = world.node_tree.nodes["Background"]
    bgn.inputs["Color"].default_value = lin("#3a3430") if transparent else lin("#0d0c0b")
    bgn.inputs["Strength"].default_value = 1.0
    return sc


def material(name: str, color: str, rough: float, bump: float = 0.0, bump_scale: float = 120.0) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = lin(color)
    bsdf.inputs["Roughness"].default_value = rough
    if bump:
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = bump_scale
        coord = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(coord.outputs["Object"], noise.inputs["Vector"])
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        b.inputs["Distance"].default_value = 0.02
        nt.links.new(noise.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def lathe(name: str, profile: list[tuple[float, float]], mat: bpy.types.Material, seg: int = 160) -> bpy.types.Object:
    """(yarıçap, z) profilini z ekseni etrafında döndürür."""
    verts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    n = len(profile)
    faces = []
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(35))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def area_light(loc: tuple[float, float, float], target: tuple[float, float, float], energy: float, size: float, color: str) -> None:
    li = bpy.data.lights.new("a", "AREA")
    li.energy = energy
    li.size = size
    li.color = lin(color)[:3]
    ob = bpy.data.objects.new("a", li)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob)


def camera(loc: tuple[float, float, float], target: tuple[float, float, float], lens: float, focus: float | None = None, fstop: float = 1.4):
    cam = bpy.data.cameras.new("c")
    cam.lens = lens
    ob = bpy.data.objects.new("c", cam)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    if focus is not None:
        cam.dof.use_dof = True
        cam.dof.focus_distance = focus
        cam.dof.aperture_fstop = fstop
    return ob


def render(path: Path) -> None:
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print("yazıldı:", path)


def cup() -> None:
    reset(1100, 1500, True, 192)
    paper = material("paper", "#EDE8DC", 0.62, 0.25, 90)
    sleeve = material("sleeve", "#8A6440", 0.85, 0.7, 55)
    lid = material("lid", "#171615", 0.34, 0.04, 200)
    # Gövde: alta doğru daralan kağıt bardak, ağızda kıvrım.
    lathe("body", [(0.0, 0.03), (0.74, 0.03), (0.755, 0.0), (0.775, 0.0), (0.785, 0.05), (1.05, 2.8), (1.08, 2.83), (1.05, 2.86)], paper)

    def r_at(z: float) -> float:
        return 0.785 + (1.05 - 0.785) * (z - 0.05) / 2.75

    z0, z1 = 0.78, 1.92
    lathe("sleeve", [(r_at(z0) + 0.004, z0), (r_at(z0) + 0.04, z0 + 0.015), (r_at(z1) + 0.04, z1 - 0.015), (r_at(z1) + 0.004, z1)], sleeve)
    lathe(
        "lid",
        [(1.05, 2.78), (1.13, 2.80), (1.14, 2.90), (1.10, 2.93), (1.08, 3.02), (0.98, 3.05), (0.93, 3.20), (0.90, 3.23), (0.78, 3.23), (0.74, 3.17), (0.30, 3.16), (0.0, 3.16)],
        lid,
    )
    bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=0.03, location=(0.28, -0.62, 3.235))
    sip = bpy.context.object
    sip.scale = (1.5, 0.7, 1.0)
    sip.data.materials.append(material("hole", "#050505", 0.9))
    area_light((-4.5, -4.0, 4.5), (0, 0, 1.6), 330, 2.6, "#FFF1E0")
    area_light((4.5, 1.2, 3.2), (0, 0, 1.8), 380, 0.9, "#FFB36B")
    area_light((2.0, -5.0, 0.8), (0, 0, 1.4), 60, 3.0, "#DDE8FF")
    camera((0.0, -11.0, 4.4), (0.0, 0.0, 1.63), 105)
    render(OUT / "cup.png")


def background(name: str, width: int, height: int) -> None:
    reset(width, height, False, 96)
    rng = random.Random(41)
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 18, 0))
    bpy.context.object.data.materials.append(material("table", "#4a2f1e", 0.3, 0.35, 3.5))
    colors = ["#FFB257", "#FF8A3D", "#FFD9A0", "#C9682B", "#7FA7A0"]
    mats = []
    for i, c in enumerate(colors):
        m = bpy.data.materials.new(f"e{i}")
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.remove(nt.nodes["Principled BSDF"])
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = lin(c)
        em.inputs["Strength"].default_value = 9.0 if i < 4 else 2.5
        nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
        mats.append(m)
    for _ in range(90):
        y = rng.uniform(14, 30)
        loc = (rng.uniform(-11, 11), y, rng.uniform(0.4, 15))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rng.uniform(0.025, 0.085), location=loc)
        bpy.context.object.data.materials.append(rng.choice(mats))
    area_light((-3.5, 1.5, 5.0), (0, 3.5, 0), 420, 3.0, "#FFC48A")
    area_light((3.0, 4.0, 3.0), (0.5, 3.0, 0), 140, 1.5, "#FF9A55")
    area_light((8, 12, 4), (0, 8, 0), 260, 2.0, "#6F93A8")
    camera((0.0, -6.0, 3.2), (0.0, 6.0, 2.6), 50, focus=6.0, fstop=0.28)
    render(OUT / name)


if "--bg-only" not in sys.argv:
    cup()
background("bg-vertical.png", 1080, 1920)
background("bg-landscape.png", 1920, 1080)
