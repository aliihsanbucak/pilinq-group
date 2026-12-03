"""Açılış kumaşı, yeni stiller. Kumaş simülasyonu + GLB + deneme render'ı.
blender -b -P kumas_stil.py -- <cikti_klasoru>
Ortam: STIL = ucan (havada savrulan numune) | kaide (kaideye dökülen numune)
       KARE (simülasyonun dondurulacağı kare), KUMAS, TON
"""
import bpy, math, os, sys, random

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0]
HERE = os.path.dirname(os.path.abspath(__file__))
STIL = os.environ.get("STIL", "ucan")
FRAME = int(os.environ.get("KARE", "70"))
TEX = os.environ.get("KUMAS", "waffle_pique_cotton")
TINT = tuple(float(x) for x in os.environ.get("TON", "0.02,0.07,0.55").split(","))
REP = 5.0
random.seed(4)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, FRAME
sc.render.resolution_x, sc.render.resolution_y = 1200, 1200
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        sc.render.engine = eng; break
    except TypeError:
        pass
try:
    sc.eevee.taa_render_samples = 64; sc.eevee.use_raytracing = True
except Exception:
    pass
try:
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass

def kumas(boyut, bol, konum, rot):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=bol, y_subdivisions=bol, size=1)
    o = bpy.context.active_object; o.name = "Kumas"
    o.scale = (boyut[0], boyut[1], 1); bpy.ops.object.transform_apply(scale=True)
    o.rotation_euler = [math.radians(a) for a in rot]; bpy.ops.object.transform_apply(rotation=True)
    o.location = konum; bpy.ops.object.transform_apply(location=True)
    return o

def bez(o, mass=0.3, bend=0.25):
    m = o.modifiers.new("Cloth", "CLOTH"); s = m.settings
    s.quality = 8; s.mass = mass
    s.tension_stiffness = s.compression_stiffness = 12; s.shear_stiffness = 6
    s.bending_stiffness = bend; s.air_damping = 1.2
    m.collision_settings.use_self_collision = True
    m.collision_settings.self_distance_min = 0.004
    m.collision_settings.distance_min = 0.006
    m.point_cache.frame_start, m.point_cache.frame_end = 1, FRAME
    return m

carp = []
if STIL == "ucan":
    # 2 x 1.4 m numune, eğik başlar; düşük yerçekimi + girdaplı rüzgar ile havada S kıvrımı kazanır
    cl = kumas((2.0, 1.4), 110, (0, 0, 1.2), (25, -18, 10))
    for v in cl.data.vertices:
        v.co.z += 0.06 * math.sin(v.co.x * 4.1) + 0.04 * math.cos(v.co.y * 6.3)
    sc.gravity = (0, 0, float(os.environ.get("G", "-0.8")))
    bez(cl, mass=0.2, bend=float(os.environ.get("BUK", "0.6")))
    bpy.ops.object.effector_add(type="WIND", location=(-2.5, 0, 0.4))
    w = bpy.context.active_object; w.rotation_euler = (0, math.radians(70), 0)
    w.field.strength = 120; w.field.noise = 4; w.field.flow = 0.4
    bpy.ops.object.effector_add(type="TURBULENCE", location=(0, 0, 1.2))
    tb = bpy.context.active_object; tb.field.strength = float(os.environ.get("TURB", "70")); tb.field.size = 0.6; tb.field.flow = 0.5; tb.field.seed = int(os.environ.get("TOHUM", "3"))
else:
    # yuvarlak köşeli kaide; numune üstüne düşer, bir yanı kaideden aşağı dökülür
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.45))
    kd = bpy.context.active_object; kd.name = "Kaide"; kd.scale = (0.9, 0.9, 0.9)
    bv = kd.modifiers.new("Bevel", "BEVEL"); bv.width = 0.05; bv.segments = 6
    kd.modifiers.new("Carp", "COLLISION"); kd.collision.thickness_outer = 0.01; kd.collision.cloth_friction = 40
    carp.append(kd)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, 0))
    zm = bpy.context.active_object; zm.name = "Zemin"; zm.modifiers.new("Carp", "COLLISION"); zm.collision.cloth_friction = 15
    carp.append(zm)
    cl = kumas((1.7, 1.4), 110, (0.22, -0.05, 1.0), (3, -2, 18))
    for v in cl.data.vertices:
        v.co.z += 0.04 * math.sin(v.co.x * 5.0 + v.co.y * 3.0)
    bez(cl, mass=0.3, bend=1.2)

for f in range(1, FRAME + 1):
    sc.frame_set(f)

bpy.context.view_layer.objects.active = cl
for o in bpy.context.selected_objects: o.select_set(False)
cl.select_set(True)
bpy.ops.object.modifier_apply(modifier="Cloth")
cl.modifiers.new("Sub", "SUBSURF").levels = 1
cl.modifiers.new("Kalinlik", "SOLIDIFY").thickness = 0.004
bpy.ops.object.shade_smooth()

# malzeme: render önizlemesi için (GLB'ye malzeme yazılmaz)
mat = bpy.data.materials.new("Kumas"); mat.use_nodes = True
N = mat.node_tree.nodes; L = mat.node_tree.links
bsdf = next(n for n in N if n.type == "BSDF_PRINCIPLED")
if "Sheen Weight" in bsdf.inputs: bsdf.inputs["Sheen Weight"].default_value = 0.5
TD = os.path.join(HERE, "tex")
tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping")
mp.inputs["Scale"].default_value = (REP, REP, 1)
L.new(tc.outputs["UV"], mp.inputs[0])
def img(name, nc=False):
    t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(TD, f"{TEX}_{name}.jpg"))
    if nc: t.image.colorspace_settings.name = "Non-Color"
    L.new(mp.outputs[0], t.inputs[0]); return t
dif, nor = img("diff"), img("nor", True)
bw = N.new("ShaderNodeRGBToBW"); L.new(dif.outputs[0], bw.inputs[0])
mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
mix.inputs["Factor"].default_value = 1.0
L.new(bw.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = (*[c * 2.0 for c in TINT], 1)
L.new(mix.outputs[2], bsdf.inputs["Base Color"])
nm = N.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 1.2
L.new(nor.outputs[0], nm.inputs["Color"]); L.new(nm.outputs[0], bsdf.inputs["Normal"])
bsdf.inputs["Roughness"].default_value = 0.85
cl.data.materials.append(mat)
km = bpy.data.materials.new("Kaide"); km.use_nodes = True
kb = next(n for n in km.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
kb.inputs["Base Color"].default_value = (0.75, 0.76, 0.74, 1); kb.inputs["Roughness"].default_value = 0.6
for o in carp: o.data.materials.append(km)

world = bpy.data.worlds.new("W"); sc.world = world; world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.86, 0.87, 0.85, 1); bg.inputs[1].default_value = 0.4
def area(name, loc, rot, e, size, col=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA"); d.energy = e; d.size = size; d.color = col
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
area("Ana", (-3.2, -2.6, 3.4), (45, 0, -50), 900, 3, (1.0, 0.97, 0.93))
area("Kenar", (3.0, 1.5, 2.2), (70, 0, 120), 500, 2, (0.8, 0.88, 1.0))

# kamerayı kumaşa göre yerleştir
import mathutils
bpy.context.view_layer.update()
pts = [cl.matrix_world @ v.co for v in cl.data.vertices]
for o in carp:
    if o.name == "Kaide":
        pts += [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
mn = mathutils.Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = mathutils.Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
mer = (mn + mx) / 2; r = (mx - mn).length / 2
camd = bpy.data.cameras.new("Kam"); camd.lens = 50
cam = bpy.data.objects.new("Kam", camd); sc.collection.objects.link(cam)
yon = mathutils.Vector((0.55, -1.0, 0.45)).normalized()
cam.location = mer + yon * r * 2.6
cam.rotation_euler = (mer - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam

os.makedirs(OUT, exist_ok=True)
sc.render.film_transparent = True
zemin = bpy.data.objects.get("Zemin")
if zemin: zemin.hide_render = True
ETK = os.environ.get("ETIKET", "")
sc.render.filepath = os.path.join(OUT, f"stil_{STIL}{ETK}.png")
bpy.ops.render.render(write_still=True)

bpy.ops.object.select_all(action="DESELECT")
cl.select_set(True)
kaide = bpy.data.objects.get("Kaide")
if kaide: kaide.select_set(True)
bpy.context.view_layer.objects.active = cl
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, f"kumas_{STIL}{ETK}.glb"), use_selection=True,
                          export_apply=True, export_materials="NONE", export_draco_mesh_compression_enable=True)
print("BITTI", STIL, "boyut", mx - mn)
