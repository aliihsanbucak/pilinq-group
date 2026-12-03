"""Pilinq Group açılış sahnesi: dalgalanan waffle kumaş, kusursuz döngü.
Çalıştır:  blender -b -P hero_kumas.py -- <cikti_klasoru> [tek_kare]
Döngü: dalga fazları 2*pi*kare/KARE ile döner, ilk ve son kare aynıdır.
"""
import bpy, math, sys, os

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else os.path.join(os.path.dirname(__file__), "render")
SINGLE = int(argv[1]) if len(argv) > 1 else None
FRAMES, FPS = 192, 24  # 8 sn
W, H = 1920, 1080

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, FRAMES
sc.render.fps = FPS
sc.render.resolution_x, sc.render.resolution_y = W, H

for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        sc.render.engine = eng
        break
    except TypeError:
        pass
try:
    sc.eevee.taa_render_samples = 64
except Exception:
    pass
try:
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass

# ---------- kumaş yüzeyi ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=360, y_subdivisions=240, size=1)
cloth = bpy.context.active_object
cloth.name = "Kumas"
cloth.scale = (9.0, 6.0, 1.0)
bpy.ops.object.transform_apply(scale=True)

ng = bpy.data.node_groups.new("Dalga", "GeometryNodeTree")
ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
N = ng.nodes
L = ng.links
gin = N.new("NodeGroupInput"); gout = N.new("NodeGroupOutput")
pos = N.new("GeometryNodeInputPosition")
sep = N.new("ShaderNodeSeparateXYZ"); L.new(pos.outputs[0], sep.inputs[0])
tnode = N.new("GeometryNodeInputSceneTime")

def math_node(op, a=None, b=None):
    m = N.new("ShaderNodeMath"); m.operation = op
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            m.inputs[i].default_value = v
        else:
            L.new(v, m.inputs[i])
    return m.outputs[0]

# faz = 2*pi*(kare-1)/KARE
fr = math_node("SUBTRACT", tnode.outputs["Frame"], 1.0)
phase = math_node("MULTIPLY", fr, 2 * math.pi / FRAMES)
X, Y = sep.outputs[0], sep.outputs[1]

def wave(kx, ky, speed, amp, off=0.0):
    arg = math_node("ADD", math_node("MULTIPLY", X, kx), math_node("MULTIPLY", Y, ky))
    arg = math_node("ADD", arg, math_node("ADD", math_node("MULTIPLY", phase, speed), off))
    return math_node("MULTIPLY", math_node("SINE", arg), amp)

z = math_node("ADD", wave(0.95, 0.25, 1, 0.38), wave(-0.35, 1.25, 2, 0.16, 1.3))
z = math_node("ADD", z, wave(2.1, -0.7, 3, 0.05, 0.4))
z = math_node("ADD", z, wave(0.12, 0.31, -1, 0.30, 2.1))
off = N.new("ShaderNodeCombineXYZ"); L.new(z, off.inputs[2])
setp = N.new("GeometryNodeSetPosition")
L.new(gin.outputs[0], setp.inputs["Geometry"]); L.new(off.outputs[0], setp.inputs["Offset"])
smooth = N.new("GeometryNodeSetShadeSmooth")
L.new(setp.outputs[0], smooth.inputs["Geometry"]); L.new(smooth.outputs[0], gout.inputs[0])
mod = cloth.modifiers.new("Dalga", "NODES"); mod.node_group = ng

# ---------- waffle malzeme ----------
mat = bpy.data.materials.new("Waffle"); mat.use_nodes = True
nt = mat.node_tree; MN = nt.nodes; ML = nt.links
bsdf = next(n for n in MN if n.type == "BSDF_PRINCIPLED")
bsdf.inputs["Base Color"].default_value = (0.018, 0.06, 0.48, 1)  # kobalt
bsdf.inputs["Roughness"].default_value = 0.82
for key in ("Sheen Weight", "Sheen"):
    if key in bsdf.inputs:
        bsdf.inputs[key].default_value = 0.6
        break
if "Sheen Tint" in bsdf.inputs:
    try:
        bsdf.inputs["Sheen Tint"].default_value = (0.75, 0.82, 1.0, 1)
    except Exception:
        pass
TEX = os.environ.get("KUMAS", "waffle_pique_cotton")
TINT = tuple(float(x) for x in os.environ.get("TON", "0.02,0.07,0.55").split(","))
TD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
tc = MN.new("ShaderNodeTexCoord"); mp = MN.new("ShaderNodeMapping")
REP = float(os.environ.get("TEKRAR", "7"))
mp.inputs["Scale"].default_value = (REP * 1.5, REP, 1)
ML.new(tc.outputs["UV"], mp.inputs[0])
def img(name, non_color=False):
    t = MN.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(TD, f"{TEX}_{name}.jpg"))
    if non_color: t.image.colorspace_settings.name = "Non-Color"
    ML.new(mp.outputs[0], t.inputs[0]); return t
dif = img("diff"); nor = img("nor", True); rgh = img("rough", True)
bw = MN.new("ShaderNodeRGBToBW"); ML.new(dif.outputs[0], bw.inputs[0])
mix = MN.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
mix.inputs["Factor"].default_value = 1.0
ML.new(bw.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = (*[c * 2.2 for c in TINT], 1)
ML.new(mix.outputs[2], bsdf.inputs["Base Color"])
nm = MN.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 1.4
ML.new(nor.outputs[0], nm.inputs["Color"]); ML.new(nm.outputs[0], bsdf.inputs["Normal"])
ML.new(rgh.outputs[0], bsdf.inputs["Roughness"])
cloth.data.materials.append(mat)

# ---------- ışık + kamera ----------
world = bpy.data.worlds.new("W"); sc.world = world; world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.80, 0.82, 0.80, 1); bg.inputs[1].default_value = 0.55

def area(name, loc, rot, energy, size, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA"); d.energy = energy; d.size = size; d.color = color
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    return o

area("Ana", (-6, -3, 4.5), (0, -55, -30), 900, 6, (1.0, 0.97, 0.93))   # yalayan sıcak ışık
area("Kenar", (6, 5, 1.4), (0, 75, 140), 500, 3, (0.7, 0.82, 1.0))     # soğuk kenar
area("Dolgu", (0, -6, 6), (40, 0, 0), 250, 10)

camd = bpy.data.cameras.new("Kam"); camd.lens = 85
camd.dof.use_dof = True; camd.dof.aperture_fstop = 4.0
cam = bpy.data.objects.new("Kam", camd); sc.collection.objects.link(cam)
cam.location = (0.4, -5.6, 3.6)
cam.rotation_euler = (math.radians(58), 0, math.radians(4))
camd.dof.focus_distance = 6.4
sc.camera = cam

os.makedirs(OUT, exist_ok=True)
sc.render.image_settings.file_format = "PNG"
if SINGLE:
    sc.frame_set(SINGLE)
    sc.render.filepath = os.path.join(OUT, f"deneme_{SINGLE:04d}.png")
    bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(OUT, "kare_")
    bpy.ops.render.render(animation=True)
print("BITTI", OUT)
