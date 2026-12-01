"""Costco pilotu test render'ı için kendi üretimimiz dikey sahne görselleri (Blender, yerel, ücretsiz).
Marka, logo, kişi ve dış doku/model yok; sabit tohum.

    blender --background --factory-startup --python cc_plates.py -- <çıktı klasörü> [hero close coins factory] [--preview]
"""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector, noise

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = Path(argv[0]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW = "--preview" in argv
WANT = [a for a in argv[1:] if not a.startswith("--")] or ["hero", "close", "coins", "factory"]
W, H = (540, 960) if PREVIEW else (1188, 2112)
SAMPLES = 24 if PREVIEW else 160


def lin(h: str):
    def c(v):
        s = v / 255
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    h = h.lstrip("#")
    return (c(int(h[0:2], 16)), c(int(h[2:4], 16)), c(int(h[4:6], 16)), 1.0)


def reset(world="#0b0a09", strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(11)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            for d in prefs.devices:
                d.use = d.type != "CPU"
            sc.cycles.device = "GPU"
            break
        except Exception:
            continue
    sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True
    sc.cycles.seed = 7
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = lin(world)
    bg.inputs["Strength"].default_value = strength
    return sc


def mat(name, color, rough=0.5, metal=0.0, bump=0.0, bscale=40.0, color2=None, cscale=3.0, coat=0.0, attr=None, emit=0.0, stretch=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = lin(color)
        b.inputs["Emission Strength"].default_value = emit
    coord = nt.nodes.new("ShaderNodeTexCoord")
    vec = coord.outputs["Object"]
    if stretch:
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        nt.links.new(vec, mp.inputs["Vector"])
        vec = mp.outputs["Vector"]

    def tex(scale, detail=6.0):
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        nt.links.new(vec, n.inputs["Vector"])
        return n

    if attr:
        a = nt.nodes.new("ShaderNodeAttribute")
        a.attribute_name = attr
        n = tex(cscale, 8)
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = 0.3
        mr.inputs["From Max"].default_value = 0.7
        mr.inputs["To Min"].default_value = 0.72
        mr.inputs["To Max"].default_value = 1.18
        nt.links.new(n.outputs["Fac"], mr.inputs["Value"])
        mul = nt.nodes.new("ShaderNodeVectorMath")
        mul.operation = "SCALE"
        nt.links.new(a.outputs["Color"], mul.inputs[0])
        nt.links.new(mr.outputs["Result"], mul.inputs["Scale"])
        nt.links.new(mul.outputs["Vector"], b.inputs["Base Color"])
    elif color2:
        n = tex(cscale)
        r = nt.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].position = 0.36
        r.color_ramp.elements[0].color = lin(color)
        r.color_ramp.elements[1].position = 0.68
        r.color_ramp.elements[1].color = lin(color2)
        nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
        nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    if bump:
        n = tex(bscale, 4)
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.06
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def link(ob, parent=None):
    bpy.context.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    return ob


def mesh(name, verts, faces, m, parent=None, smooth=True, colors=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if colors:
        ca = me.color_attributes.new("col", "FLOAT_COLOR", "POINT")
        for i, c in enumerate(colors):
            ca.data[i].color = c
    me.materials.append(m)
    return link(bpy.data.objects.new(name, me), parent)


def empty(loc=(0, 0, 0), rz=0.0):
    e = bpy.data.objects.new("e", None)
    e.location = loc
    e.rotation_euler = (0, 0, math.radians(rz))
    return link(e)


def catmull(pts, per):
    out = []
    n = len(pts)
    for i in range(n):
        p0, p1, p2, p3 = (Vector(pts[(i + k - 1) % n]) for k in range(4))
        for j in range(per):
            t = j / per
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out


def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(a[i] * (1 - t) + b[i] * t for i in range(4))


def bun(parent, L=5.1):
    half = [(0.0, 0.0), (0.46, 0.015), (0.74, 0.17), (0.85, 0.42), (0.78, 0.66), (0.61, 0.77), (0.45, 0.74), (0.37, 0.60), (0.33, 0.42), (0.19, 0.29), (0.0, 0.25)]
    loop = half + [(-y, z) for y, z in half[-2:0:-1]]
    sec = catmull([(y, z) for y, z in loop], 6)
    ns, nl = len(sec), 110
    crumb, pale, gold, brown = lin("#F3DFAE"), lin("#E7BE76"), lin("#C47F32"), lin("#8F4F1B")
    verts, cols = [], []
    for i in range(nl + 1):
        u = -1 + 2 * i / nl
        s = max(0.05, (1 - abs(u) ** 3.2)) ** 0.5
        for p in sec:
            y, z = p.x, p.y
            v = Vector((u * L / 2, y * s * (1.14 + 0.05 * math.sin(u * 3)), (0.34 + (z - 0.34) * (0.35 + 0.65 * s)) * 1.12))
            d = noise.noise(v * 2.3) * 0.045 + noise.noise(v * 6.0) * 0.012
            radial = Vector((0, y, z - 0.38)).normalized()
            verts.append(v + radial * d)
            inner = abs(y) < 0.50 and z > 0.20
            edge = max(0.0, min(1.0, (0.55 - abs(y)) / 0.16)) if z > 0.45 else (1.0 if inner else 0.0)
            crust = mix(pale, gold, (z - 0.02) / 0.4)
            crust = mix(crust, brown, (z - 0.45) / 0.3 * (0.65 + noise.noise(v * 1.4) * 0.7))
            cols.append(mix(crust, crumb, edge))
    faces = []
    for i in range(nl):
        for k in range(ns):
            a, b = i * ns + k, i * ns + (k + 1) % ns
            faces.append((a, a + ns, b + ns, b))
    faces.append(tuple(range(ns)))
    faces.append(tuple(range(nl * ns + ns - 1, nl * ns - 1, -1)))
    m = mat("bun", "#C98A3E", 0.52, bump=0.35, bscale=16, attr="col", cscale=2.6)
    mesh("bun", verts, faces, m, parent, colors=cols)
    seed_m = mat("seed", "#F2E2B4", 0.4)
    me = bpy.data.meshes.new("seed")
    import bmesh

    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(seed_m)
    cand = [(i, k) for i in range(10, nl - 10) for k in range(ns) if 0.52 < abs(sec[k].x) < 0.84 and sec[k].y > 0.45]
    for i, k in random.sample(cand, 150):
        v = Vector(verts[i * ns + k])
        n = Vector((0, sec[k].x, (sec[k].y - 0.42) * 1.2)).normalized()
        o = link(bpy.data.objects.new("s", me), parent)
        o.location = v + n * 0.008
        o.rotation_euler = (n.to_track_quat("Z", "Y").to_matrix() @ Matrix.Rotation(random.random() * 6.28, 3, "Z")).to_euler()
        o.scale = (0.036, 0.021, 0.010)


def sausage_z(x, L):
    return 0.66 + 0.07 * (x / (L / 2)) ** 2


def sausage(parent, L=5.75, R=0.325, loc=None, m=None):
    nl, ns = 120, 64
    m = m or mat("sausage", "#8E2C16", 0.24, bump=0.16, bscale=7, color2="#B3492A", cscale=2.2, coat=0.35, stretch=(0.35, 2.2, 2.2))
    verts = []
    for i in range(nl + 1):
        x = -L / 2 + L * i / nl
        e = abs(x) - (L / 2 - R)
        r = R if e <= 0 else R * math.sqrt(max(0.004, 1 - (e / R) ** 2))
        zc = sausage_z(x, L)
        for k in range(ns):
            a = 2 * math.pi * k / ns
            rr = r * (1 + noise.noise(Vector((x * 1.6, math.cos(a) * 2, math.sin(a) * 2))) * 0.018)
            verts.append((x, rr * math.cos(a), zc + rr * math.sin(a)))
    faces = [(i * ns + k, (i + 1) * ns + k, (i + 1) * ns + (k + 1) % ns, i * ns + (k + 1) % ns) for i in range(nl) for k in range(ns)]
    faces += [tuple(range(ns - 1, -1, -1)), tuple(range(nl * ns, nl * ns + ns))]
    o = mesh("sausage", verts, faces, m, parent)
    if loc:
        o.location = loc
    return o


def squiggle(parent, L=5.75, color="#E8A800", amp=0.19, freq=5.2, phase=0.0, rad=0.062):
    cu = bpy.data.curves.new("sq", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = rad
    cu.bevel_resolution = 8
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    n = 260
    sp.points.add(n - 1)
    for i in range(n):
        u = i / (n - 1)
        x = -2.2 + 4.4 * u
        y = amp * math.sin(x * freq + phase) + noise.noise(Vector((x * 2, phase, 0))) * 0.03
        z = sausage_z(x, L) + math.sqrt(max(0.01, 0.325 ** 2 - y * y)) + rad * 0.55
        sp.points[i].co = (x, y, z, 1)
        taper = min(1.0, u / 0.05, (1 - u) / 0.07)
        sp.points[i].radius = max(0.25, taper) * (1 + noise.noise(Vector((x * 5, 3, phase))) * 0.18)
    cu.materials.append(mat("sauce" + color, color, 0.22, coat=0.5))
    link(bpy.data.objects.new("sq", cu), parent)


def paper(parent, sx=6.9, sy=3.5, z=-0.03):
    nx, ny = 140, 90
    verts = []
    for i in range(nx + 1):
        for j in range(ny + 1):
            x = -sx / 2 + sx * i / nx
            y = -sy / 2 + sy * j / ny
            curl = max(0.0, abs(y) - sy * 0.27) ** 2 * 0.75 + max(0.0, abs(x) - sx * 0.42) ** 2 * 0.5
            n = noise.noise(Vector((x * 0.9, y * 0.9, 1.3))) * 0.07 + abs(noise.noise(Vector((x * 2.4, y * 2.4, 4.0)))) * 0.035
            verts.append((x * (1 + noise.noise(Vector((y * 1.7, 0, 0))) * 0.025), y, z + curl + n * min(1.0, abs(y) / 0.9)))
    faces = [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)]
    mesh("paper", verts, faces, mat("kraft", "#A9784A", 0.78, bump=0.3, bscale=22, color2="#BF9060", cscale=4), parent, smooth=False)


def hotdog(loc=(0, 0, 0), rz=0.0, wrap=True, sauces=True):
    e = empty(loc, rz)
    if wrap:
        paper(e)
    bun(e)
    sausage(e)
    if sauces:
        squiggle(e)
    return e


def lathe(name, profile, m, parent=None, seg=160):
    n = len(profile)
    verts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    faces = []
    for i in range(seg):
        j = (i + 1) % seg
        faces += [(i * n + k, j * n + k, j * n + k + 1, i * n + k + 1) for k in range(n - 1)]
    o = mesh(name, verts, faces, m, parent)
    o.data.set_sharp_from_angle(angle=math.radians(35))
    return o


def cup(loc):
    e = empty(loc)
    paper_m = mat("cuppaper", "#EDE7D8", 0.55, bump=0.06, bscale=60)
    band = mat("cupband", "#26211D", 0.5)
    rb, rt, h = 0.86, 1.18, 4.0
    r = lambda z: rb + (rt - rb) * z / h
    lathe("c0", [(0.0, 0.02), (rb - 0.03, 0.02), (rb, 0.06), (r(1.25), 1.25)], paper_m, e)
    lathe("c1", [(r(1.25) + 0.004, 1.25), (r(2.05) + 0.004, 2.05)], band, e)
    lathe("c2", [(r(2.05), 2.05), (r(h), h), (rt + 0.07, h + 0.05), (rt + 0.03, h + 0.1)], paper_m, e)
    lid = mat("lid", "#CFCAC0", 0.25, coat=0.4)
    lathe("lid", [(rt + 0.1, h + 0.04), (rt + 0.1, h + 0.17), (rt - 0.05, h + 0.2), (rt - 0.12, h + 0.38), (0.55, h + 0.44), (0.5, h + 0.38), (0.0, h + 0.38)], lid, e)
    straw = mat("straw", "#8D2A1E", 0.35)
    lathe("straw", [(0.095, 0.0), (0.095, 1.55), (0.06, 1.55), (0.06, 0.0)], straw, e).location = (0.1, 0, h + 0.3)
    bpy.context.collection.objects["straw"].rotation_euler = (math.radians(-9), math.radians(17), 0)


def box(loc, size, m, bevel=0.04, rz=0.0):
    sx, sy, sz = (s / 2 for s in size)
    v = [(x, y, z) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh("box", v, f, m, smooth=False)
    o.location = loc
    o.rotation_euler = (0, 0, math.radians(rz))
    if bevel:
        md = o.modifiers.new("b", "BEVEL")
        md.width = bevel
        md.segments = 3
    return o


def counter(color="#17120E", color2="#2A1E15", rough=0.36, z=-0.1):
    v = [(-60, -30, z), (60, -30, z), (60, 45, z), (-60, 45, z)]
    mesh("table", v, [(0, 1, 2, 3)], mat("table", color, rough, bump=0.05, bscale=9, color2=color2, cscale=1.4, stretch=(0.25, 2.4, 1)), smooth=False)


def area(loc, target, energy, size, color):
    li = bpy.data.lights.new("a", "AREA")
    li.energy, li.size, li.color = energy, size, lin(color)[:3]
    o = link(bpy.data.objects.new("a", li))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def bokeh(n, ymin, ymax, zmin, zmax, xr=14, colors=("#FFB45A", "#FF8A3D", "#FFD9A0"), e=9.0, rad=(0.1, 0.28)):
    import bmesh

    for i in range(n):
        me = bpy.data.meshes.new("bk")
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=random.uniform(*rad))
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat(f"bk{i}", random.choice(colors), 1.0, emit=e * random.uniform(0.4, 1.4)))
        o = link(bpy.data.objects.new("bk", me))
        o.location = (random.uniform(-xr, xr), random.uniform(ymin, ymax), random.uniform(zmin, zmax))


def camera(target, dist, elev, azim=0.0, lens=75, shift_y=0.0, focus=None, fstop=0.9):
    cam = bpy.data.cameras.new("c")
    cam.lens = lens
    cam.shift_y = shift_y
    o = link(bpy.data.objects.new("c", cam))
    t = Vector(target)
    el, az = math.radians(elev), math.radians(azim)
    o.location = t + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
    o.rotation_euler = (t - o.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o
    if fstop:
        cam.dof.use_dof = True
        cam.dof.focus_distance = (Vector(focus) - o.location).length if focus else dist
        cam.dof.aperture_fstop = fstop
    return o


def render(name):
    bpy.context.scene.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name, flush=True)


def hero():
    reset()
    counter()
    hotdog((-0.45, -0.55, 0.0), 17)
    cup((1.55, 1.35, -0.08))
    area((-7, -5, 10), (0, 0, 0), 1400, 5, "#FFF1DE")
    area((7, 6, 5), (0, 0.5, 1), 620, 2.5, "#FFB06A")
    area((3, -9, 4), (0, 0, 0), 320, 7, "#D5E0F2")
    bokeh(46, 16, 34, 0.5, 9)
    camera((0.05, 0.15, 1.5), 37, 30, shift_y=0.004, focus=(-0.2, -0.7, 0.9), fstop=0.35)
    render("hero")


def close():
    reset()
    counter("#141110", "#241B15", 0.3)
    e = hotdog((0, 0, 0), 112)
    squiggle(e, color="#9E1B10", amp=0.15, freq=3.6, phase=1.9, rad=0.05)
    area((6, -4, 7), (0, 0, 0), 900, 3.5, "#FFF4E4")
    area((-7, 5, 3), (0, 0, 1), 420, 2, "#FFA866")
    area((-2, -8, 5), (0, 0, 0), 260, 6, "#DAE3F4")
    bokeh(34, 14, 30, 0.5, 8)
    camera((0.05, 0.1, 0.65), 26, 38, azim=4, shift_y=-0.045, focus=(0.35, -0.9, 1.05), fstop=0.22)
    render("close")


def coin(loc, r, m, tilt=(0, 0, 0)):
    t = 0.16
    o = lathe("coin", [(0.0, 0.0), (r - 0.03, 0.0), (r, 0.03), (r, t - 0.03), (r - 0.03, t), (r - 0.1, t), (r - 0.14, t - 0.035), (r * 0.5, t - 0.035), (r * 0.46, t - 0.012), (r * 0.40, t - 0.035), (0.0, t - 0.035)], m, seg=96)
    o.location = loc
    o.rotation_euler = tilt


def coins():
    reset()
    counter("#121110", "#1F1B18", 0.42, 0.0)
    cu = mat("copper", "#B96B3E", 0.34, 1.0, bump=0.08, bscale=30, color2="#D88E58", cscale=3)
    ag = mat("silver", "#A8A49C", 0.3, 1.0, bump=0.08, bscale=30, color2="#CFCBC2", cscale=3)
    for k in range(7):
        coin((-1.15 + random.uniform(-0.07, 0.07), 0.7 + random.uniform(-0.07, 0.07), k * 0.162), 0.95, cu)
    for k in range(3):
        coin((1.25 + random.uniform(-0.08, 0.08), 1.7, k * 0.162), 1.05, ag)
    for x, y, r, m in [(0.55, -0.9, 0.95, cu), (-1.7, -1.7, 0.95, cu), (1.9, -0.1, 1.05, ag), (-0.35, -2.9, 0.95, cu), (2.3, -2.4, 0.95, cu), (-2.6, 2.6, 1.05, ag), (0.4, 3.6, 0.95, cu)]:
        coin((x, y, 0.0), r, m, (0, 0, random.random() * 6))
    coin((0.75, -0.35, 0.24), 0.95, cu, (math.radians(14), math.radians(-11), 0.4))
    area((-8, 1, 6), (0, 0, 0), 800, 2.5, "#FFD9A8")
    area((7, 4, 4), (0, 0, 0), 500, 4, "#FFB067")
    area((2, -7, 9), (0, 0, 0), 260, 7, "#D5DEF0")
    bokeh(30, 15, 30, 0.5, 8)
    camera((0.0, 0.0, 0.4), 30, 36, shift_y=-0.05, focus=(0.3, -0.6, 0.5), fstop=0.3)
    render("coins")


def factory():
    reset("#050505")
    counter("#0A0A0A", "#101010", 0.6, -3.0)
    steel = mat("steel", "#8D9094", 0.32, 1.0, bump=0.05, bscale=14, color2="#B7BABE", cscale=1.2, stretch=(0.2, 3, 3))
    belt = mat("belt", "#1C2224", 0.5, bump=0.25, bscale=18)
    box((0, 17, -0.35), (7.4, 52, 0.4), belt)
    for sx in (-4.0, 4.0):
        box((sx, 17, 0.05), (0.42, 52, 0.85), steel, 0.1)
        for y in range(-6, 42, 5):
            box((sx * 1.03, y, -1.7), (0.35, 0.35, 2.6), steel)
    sm = mat("sausage", "#8E2C16", 0.22, bump=0.12, bscale=7, color2="#B3492A", cscale=2.2, coat=0.45, stretch=(0.35, 2.2, 2.2))
    first = sausage(None, L=2.9, R=0.33, m=sm)
    first.location = (-1.75, -6.0, -0.47)
    for j in range(36):
        for i, x in enumerate((-1.75, 1.75)):
            if j == 0 and i == 0:
                continue
            o = link(bpy.data.objects.new("s", first.data))
            o.location = (x + random.uniform(-0.07, 0.07), -6 + j * 1.18, -0.47)
            o.rotation_euler = (random.uniform(-0.4, 0.4), 0, random.uniform(-0.025, 0.025))
    # bandın üstünden geçen köprü + uzaktaki makine gövdesi
    for y in (9.0, 23.0):
        for sx in (-4.7, 4.7):
            box((sx, y, 1.6), (0.5, 0.7, 5.0), steel, 0.1)
        box((0, y, 4.2), (10.0, 0.9, 0.75), steel, 0.14)
        box((0, y - 0.47, 3.86), (6.6, 0.08, 0.1), mat(f"strip{y}", "#FFD9A6", 1.0, emit=14), 0)
        area((0, y - 0.6, 3.6), (0, y - 2, -0.4), 380, 3.0, "#FFD2A0")
    box((0, 41, 2.2), (12, 3, 6.5), steel, 0.35)
    area((-8, -2, 9), (0, 6, 0), 900, 3, "#CFE0F5")
    area((9, 10, 6), (0, 10, 0), 800, 4, "#FFAA62")
    area((0, 34, 9), (0, 38, 1), 700, 4, "#B8CCE8")
    bokeh(36, 46, 70, 0.5, 16, xr=22, colors=("#FFC27A", "#BFD6FF"), e=7)
    camera((0.0, 7.0, 0.0), 29, 33, azim=-14, lens=60, shift_y=0.02, focus=(0, 1.5, 0), fstop=0.28)
    render("factory")


for name in WANT:
    {"hero": hero, "close": close, "coins": coins, "factory": factory}[name]()
