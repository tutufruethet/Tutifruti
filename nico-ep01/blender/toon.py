"""Toon helpers for the NICO EP01 sets (Blender 5.3, headless Cycles).

Look: flat emission colour with 2 light bands computed from the face normal
(no lamps, no noise), Freestyle outline, Standard view transform so the hex
colours land 1:1 in the PNG. Every set script imports this module.
"""
import bpy, bmesh, json, math, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

INK = "#2a1f1d"
LIGHT_DIR = Vector((-0.35, -0.55, 0.76)).normalized()


def hex2lin(h, mul=1.0):
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255 * mul
        c = min(c, 1.0)
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def reset(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = name
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 6
    sc.cycles.use_adaptive_sampling = False
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 0
    sc.cycles.diffuse_bounces = sc.cycles.glossy_bounces = 0
    sc.cycles.transmission_bounces = sc.cycles.volume_bounces = 0
    sc.cycles.transparent_max_bounces = 4
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.film_transparent = False
    world = bpy.data.worlds.new("W")
    sc.world = world
    return sc


_mats = {}


def mat(hexcol, name=None, shade=0.72, hi=1.0):
    """Toon emission material: colour x (shade | 1.0) by normal . light."""
    key = (hexcol, shade, hi)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name or f"toon_{hexcol}")
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    dot = nt.nodes.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = LIGHT_DIR
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (shade, shade, shade, 1)
    e[1].position = 0.12; e[1].color = (hi, hi, hi, 1)
    rgb = nt.nodes.new("ShaderNodeRGB"); rgb.outputs[0].default_value = hex2lin(hexcol)
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 1.0
    nt.links.new(geo.outputs["Normal"], dot.inputs[0])
    nt.links.new(dot.outputs["Value"], ramp.inputs[0])
    nt.links.new(rgb.outputs[0], mix.inputs[6])
    nt.links.new(ramp.outputs[0], mix.inputs[7])
    nt.links.new(mix.outputs[2], em.inputs[0])
    nt.links.new(em.outputs[0], out.inputs[0])
    _mats[key] = m
    return m


def flat(hexcol, name=None):
    """Unshaded emission (screens, sky cards, lit windows)."""
    return mat(hexcol, name, shade=1.0, hi=1.0)


def checker_mat(hex_a, hex_b, scale=4.0, name="checker"):
    m = bpy.data.materials.new(name)
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ck = nt.nodes.new("ShaderNodeTexChecker")
    ck.inputs["Scale"].default_value = scale
    ck.inputs["Color1"].default_value = hex2lin(hex_a)
    ck.inputs["Color2"].default_value = hex2lin(hex_b)
    nt.links.new(tc.outputs["Object"], ck.inputs["Vector"])
    nt.links.new(ck.outputs["Color"], em.inputs[0])
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


def sky(top, bottom, horizon=0.0):
    """World gradient seen through windows: bottom colour at the horizon, top above."""
    w = bpy.context.scene.world
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = horizon
    ramp.color_ramp.elements[0].color = hex2lin(bottom)
    ramp.color_ramp.elements[1].position = 0.55
    ramp.color_ramp.elements[1].color = hex2lin(top)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs[0])
    nt.links.new(bg.outputs[0], out.inputs[0])


def box(name, size, loc, color, rot=(0, 0, 0), bevel=0.0, m=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=[math.radians(r) for r in rot])
    o = bpy.context.object; o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        bv = o.modifiers.new("bv", "BEVEL"); bv.width = bevel; bv.segments = 2
    o.data.materials.append(m or mat(color))
    return o


def cyl(name, r, h, loc, color, rot=(0, 0, 0), verts=24, m=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts,
                                        rotation=[math.radians(x) for x in rot])
    o = bpy.context.object; o.name = name
    o.data.materials.append(m or mat(color))
    return o


def sphere(name, r, loc, color, scale=(1, 1, 1), seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.object; o.name = name; o.scale = scale
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat(color))
    return o


def plane(name, size, loc, color, rot=(0, 0, 0), m=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=[math.radians(r) for r in rot])
    o = bpy.context.object; o.name = name
    o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m or mat(color))
    return o


def camera(name, loc, look_at, lens=24.0, shift=(0, 0)):
    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = lens
    cam_data.sensor_fit = "VERTICAL"
    cam_data.sensor_height = 36
    cam_data.shift_x, cam_data.shift_y = shift
    cam = bpy.data.objects.new(name, cam_data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    d = Vector(look_at) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return cam


def freestyle(thickness=2.4, crease=134.0):
    sc = bpy.context.scene
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = "ABSOLUTE"
    sc.render.line_thickness = thickness
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    fs.crease_angle = math.radians(crease)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
    ls.select_by_visibility = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = True
    ls.select_material_boundary = True
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("ink")
    ls.linestyle.color = hex2lin(INK)[:3]
    ls.linestyle.thickness = thickness


def anchors(cam, points):
    """Project named world points to pixel coordinates of the 1080x1920 frame."""
    sc = bpy.context.scene
    out = {}
    for k, p in points.items():
        v = world_to_camera_view(sc, cam, Vector(p))
        out[k] = [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), round(v.z, 3)]
    return out


SCALE = float(os.environ.get("NICO_SCALE", "1"))


def render(cam, path, scale=None):
    sc = bpy.context.scene
    scale = SCALE if scale is None else scale
    sc.camera = cam
    sc.render.resolution_percentage = int(100 * scale)
    # Freestyle ABSOLUTE thickness already follows resolution_percentage
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def outdir():
    here = os.path.dirname(os.path.abspath(__file__))
    d = os.path.join(here, "..", "assets", "bg")
    os.makedirs(d, exist_ok=True)
    return os.path.abspath(d)


def save_anchors(name, data):
    p = os.path.join(outdir(), f"{name}.anchors.json")
    json.dump(data, open(p, "w"), indent=1)


def cut(obj, *cutters):
    """Boolean-difference each cutter from obj, apply, delete the cutters."""
    bpy.context.view_layer.objects.active = obj
    for c in cutters:
        md = obj.modifiers.new("cut", "BOOLEAN")
        md.operation = "DIFFERENCE"; md.object = c; md.solver = "EXACT"
        bpy.ops.object.modifier_apply(modifier=md.name)
        bpy.data.objects.remove(c, do_unlink=True)
    return obj


def cutter(size, loc):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return o


def render_layer(cam, path, keep):
    """Render only objects whose name starts with one of `keep`, on transparent film."""
    sc = bpy.context.scene
    hidden = []
    for o in sc.objects:
        if o.type == "MESH" or o.type == "FONT":
            if not any(o.name.startswith(k) for k in keep) and not o.hide_render:
                o.hide_render = True; hidden.append(o)
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
    render(cam, path)
    sc.render.film_transparent = False
    sc.render.image_settings.color_mode = "RGB"
    for o in hidden:
        o.hide_render = False


def text(name, body, loc, size, color, rot=(90, 0, 0), extrude=0.005, align="CENTER"):
    bpy.ops.object.text_add(location=loc, rotation=[math.radians(r) for r in rot])
    o = bpy.context.object; o.name = name
    o.data.body = body; o.data.size = size; o.data.extrude = extrude
    o.data.align_x = align; o.data.align_y = "CENTER"
    try:
        o.data.font = bpy.data.fonts.load("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
    except Exception:
        pass
    o.data.materials.append(flat(color))
    return o
