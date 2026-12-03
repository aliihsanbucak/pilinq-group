"""Asılı kumaş dökümü: kumaş simülasyonu, GLB çıktısı ve deneme render'ı.
blender -b -P drape.py -- <cikti_klasoru> [kare]
Ortam: KUMAS (doku adı), TON (r,g,b), TEKRAR (doku tekrar sayısı)
"""
import bpy, bmesh, math, os, sys

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0]
FRAME = int(argv[1]) if len(argv) > 1 else 90
HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.environ.get("KUMAS", "waffle_pique_cotton")
TINT = tuple(float(x) for x in os.environ.get("TON", "0.02,0.07,0.55").split(","))
REP = float(os.environ.get("TEKRAR", "5"))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, FRAME
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        sc.render.engine = eng; break
    except TypeError:
        pass
try:
    sc.eevee.taa_render_samples = 96
    sc.eevee.use_raytracing = True
except Exception:
    pass
try:
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass

# ---- kumaş: 3 x 2.2 m, üst kenardan 4 noktadan asılı ----
bpy.ops.mesh.primitive_grid_add(x_subdivisions=120, y_subdivisions=90, size=1)
cl = bpy.context.active_object; cl.name = "Kumas"
cl.scale = (3.0, 2.2, 1); bpy.ops.object.transform_apply(scale=True)
cl.rotation_euler = (math.radians(90), 0, 0); bpy.ops.object.transform_apply(rotation=True)
cl.location = (0, 0, 1.4)
# hafif rastgele başlangıç kıvrımı: kumaş tam düz başlamasın
me = cl.data
for v in me.vertices:
    x, z = v.co.x, v.co.z
    v.co.y += 0.05 * math.sin(x * 7.3) + 0.03 * math.sin(z * 5.1 + x * 2.0)
vg = cl.vertex_groups.new(name="Pin")
top = max(v.co.z for v in me.vertices)
pins = []
for v in me.vertices:
    if abs(v.co.z - top) < 1e-4:
        # dört askı noktası, aralarında kumaş sarkar
        for px in (-1.5, -0.55, 0.45, 1.5):
            if abs(v.co.x - px) < 0.03:
                pins.append(v.index)
vg.add(pins, 1.0, "REPLACE")
# askı noktaları kendi aralarında yaklaşsın: kıvrım derinleşir
for v in me.vertices:
    if v.index in pins:
        v.co.x *= 0.72

mod = cl.modifiers.new("Cloth", "CLOTH")
cs = mod.settings
cs.quality = 8
cs.mass = 0.25
cs.tension_stiffness = cs.compression_stiffness = 12
cs.shear_stiffness = 6
cs.bending_stiffness = 0.35
cs.air_damping = 1.5
cs.vertex_group_mass = "Pin"
mod.collision_settings.use_self_collision = True
mod.collision_settings.self_distance_min = 0.004
mod.point_cache.frame_start, mod.point_cache.frame_end = 1, FRAME

bpy.ops.object.effector_add(type="WIND", location=(-2.5, -2.5, 1.2))
wind = bpy.context.active_object
wind.rotation_euler = (math.radians(90), 0, math.radians(-40))
wind.field.strength = 180; wind.field.noise = 2.0; wind.field.flow = 0.6

# simülasyonu çalıştır
for f in range(1, FRAME + 1):
    sc.frame_set(f)

# döküm sabit: modifiyeri uygula, pürüzsüzleştir
bpy.context.view_layer.objects.active = cl
cl.select_set(True)
bpy.ops.object.modifier_apply(modifier="Cloth")
sub = cl.modifiers.new("Sub", "SUBSURF"); sub.levels = 1; sub.render_levels = 2
sol = cl.modifiers.new("Kalinlik", "SOLIDIFY"); sol.thickness = 0.004
bpy.ops.object.shade_smooth()

# ---- malzeme: gerçek taranmış doku + marka tonu ----
mat = bpy.data.materials.new("Kumas"); mat.use_nodes = True
nt = mat.node_tree; N = nt.nodes; L = nt.links
bsdf = next(n for n in N if n.type == "BSDF_PRINCIPLED")
for key in ("Sheen Weight",):
    if key in bsdf.inputs:
        bsdf.inputs[key].default_value = 0.5
TD = os.path.join(HERE, "tex")
tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping")
mp.inputs["Scale"].default_value = (REP * 3 / 2.2, REP, 1)
L.new(tc.outputs["UV"], mp.inputs[0])
def img(name, nc=False):
    t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(TD, f"{TEX}_{name}.jpg"))
    if nc: t.image.colorspace_settings.name = "Non-Color"
    L.new(mp.outputs[0], t.inputs[0]); return t
dif, nor, rgh = img("diff"), img("nor", True), img("rough", True)
bw = N.new("ShaderNodeRGBToBW"); L.new(dif.outputs[0], bw.inputs[0])
mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
mix.inputs["Factor"].default_value = 1.0
L.new(bw.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = (*[c * 2.0 for c in TINT], 1)
L.new(mix.outputs[2], bsdf.inputs["Base Color"])
nm = N.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 1.2
L.new(nor.outputs[0], nm.inputs["Color"]); L.new(nm.outputs[0], bsdf.inputs["Normal"])
L.new(rgh.outputs[0], bsdf.inputs["Roughness"])
cl.data.materials.append(mat)

# ---- stüdyo: kırık beyaz sonsuz fon ----
world = bpy.data.worlds.new("W"); sc.world = world; world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.86, 0.87, 0.85, 1); bg.inputs[1].default_value = 0.35
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -0.2))
floor = bpy.context.active_object
fm = bpy.data.materials.new("Fon"); fm.use_nodes = True
fb = next(n for n in fm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
fb.inputs["Base Color"].default_value = (0.80, 0.81, 0.79, 1); fb.inputs["Roughness"].default_value = 0.9
floor.data.materials.append(fm)

def area(name, loc, rot, e, size, col=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA"); d.energy = e; d.size = size; d.color = col
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
area("Ana", (-3.2, -2.6, 3.0), (52, 0, -50), 900, 3, (1.0, 0.97, 0.93))
area("Kenar", (3.0, 1.5, 2.2), (70, 0, 120), 500, 2, (0.8, 0.88, 1.0))
area("Dolgu", (0.5, -4, 1.0), (85, 0, 0), 120, 5)

camd = bpy.data.cameras.new("Kam"); camd.lens = 42
cam = bpy.data.objects.new("Kam", camd); sc.collection.objects.link(cam)
cam.location = (1.35, -3.4, 1.55); cam.rotation_euler = (math.radians(84), math.radians(-4), math.radians(20))
sc.camera = cam

os.makedirs(OUT, exist_ok=True)
sc.render.film_transparent = True
floor.hide_render = True
sc.frame_set(FRAME)
sc.render.filepath = os.path.join(OUT, f"drape_{TEX}.png")
bpy.ops.render.render(write_still=True)

# web için: yalnız kumaş, UV + normaller, doku yok (tarayıcıda atanır)
bpy.ops.object.select_all(action="DESELECT"); cl.select_set(True)
bpy.context.view_layer.objects.active = cl
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "kumas_drape.glb"), use_selection=True,
                          export_apply=True, export_materials="NONE", export_draco_mesh_compression_enable=True)
print("BITTI")
