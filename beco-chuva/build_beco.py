"""Beco noturno com chuva — Blender (bpy 5.x), render Cycles na CPU.

Uso:  python build_beco.py -- <pasta_saida> <draft|final> [frame]
Paleta (regra do repo): 3 neutros frios + 1 acento.
  INK #0a0d14 · SLATE #2b323c · FOG #9fb4cf · ACENTO #ff4d1f
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT, PRESET = ARGS[0], ARGS[1]
FRAME = int(ARGS[2]) if len(ARGS) > 2 else 1
rng = random.Random(7)


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, 1.0)


INK, SLATE, FOG, ACCENT = lin('0a0d14'), lin('2b323c'), lin('9fb4cf'), lin('ff4d1f')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_set(FRAME)


# ───────────────────────── helpers de material ─────────────────────────
def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    return m


def N(m, kind, **kw):
    n = m.node_tree.nodes.new(kind)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def L(m, a, b):
    m.node_tree.links.new(a, b)


def out_bsdf(m, bsdf):
    o = N(m, 'ShaderNodeOutputMaterial')
    L(m, bsdf.outputs[0], o.inputs['Surface'])
    return o


def principled(m, color, rough, metal=0.0, **extra):
    b = N(m, 'ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in extra.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    out_bsdf(m, b)
    return b


def mix_color(m, fac, a, b):
    """ShaderNodeMix em modo RGBA; a/b podem ser tupla ou socket."""
    x = N(m, 'ShaderNodeMix', data_type='RGBA')
    for idx, v in ((6, a), (7, b)):
        if isinstance(v, tuple):
            x.inputs[idx].default_value = v
        else:
            L(m, v, x.inputs[idx])
    if isinstance(fac, (int, float)):
        x.inputs[0].default_value = fac
    else:
        L(m, fac, x.inputs[0])
    return x.outputs[2]


def ramp(m, src, stops):
    r = N(m, 'ShaderNodeValToRGB')
    r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = stops[0][0], (stops[0][1],) * 3 + (1,)
    r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = stops[1][0], (stops[1][1],) * 3 + (1,)
    L(m, src, r.inputs['Fac'])
    return r.outputs['Color']


def noise(m, coord, scale, detail=6, rough=0.55, dist=0.0):
    n = N(m, 'ShaderNodeTexNoise', noise_dimensions='3D')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    n.inputs['Distortion'].default_value = dist
    L(m, coord, n.inputs['Vector'])
    return n.outputs['Fac']


def mapping(m, src, scale=(1, 1, 1)):
    mp = N(m, 'ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale
    L(m, src, mp.inputs['Vector'])
    return mp.outputs['Vector']


def bump(m, height, strength, dist, bsdf):
    b = N(m, 'ShaderNodeBump')
    b.inputs['Strength'].default_value = strength
    b.inputs['Distance'].default_value = dist
    L(m, height, b.inputs['Height'])
    L(m, b.outputs['Normal'], bsdf.inputs['Normal'])


def emissive(name, color, strength):
    m = new_mat(name)
    e = N(m, 'ShaderNodeEmission')
    e.inputs['Color'].default_value = color
    e.inputs['Strength'].default_value = strength
    out_bsdf(m, e)
    return m


def plane_coords(m, axis):
    """Coordenadas de objeto reorganizadas para o tijolo (2D) cair na parede."""
    tc = N(m, 'ShaderNodeTexCoord')
    sp = N(m, 'ShaderNodeSeparateXYZ')
    cb = N(m, 'ShaderNodeCombineXYZ')
    L(m, tc.outputs['Object'], sp.inputs[0])
    if axis == 'x':   # parede lateral: (y, z)
        L(m, sp.outputs['Y'], cb.inputs['X']); L(m, sp.outputs['Z'], cb.inputs['Y'])
    else:             # parede de fundo: (x, z)
        L(m, sp.outputs['X'], cb.inputs['X']); L(m, sp.outputs['Z'], cb.inputs['Y'])
    L(m, sp.outputs['Y' if axis == 'x' else 'X'], cb.inputs['Z'])
    return cb.outputs[0], sp.outputs['Z'], tc.outputs['Object']


# ───────────────────────── materiais ─────────────────────────
def mat_brick():
    m = new_mat('Tijolo')
    uv, height, obj = plane_coords(m, 'x')
    br = N(m, 'ShaderNodeTexBrick')
    br.offset = 0.5
    br.inputs['Color1'].default_value = lin('36373c')
    br.inputs['Color2'].default_value = lin('292a30')
    br.inputs['Mortar'].default_value = lin('14171d')
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = 0.012
    br.inputs['Mortar Smooth'].default_value = 0.08
    br.inputs['Bias'].default_value = 0.0
    br.inputs['Brick Width'].default_value = 0.215
    br.inputs['Row Height'].default_value = 0.065
    L(m, uv, br.inputs['Vector'])
    # sujeira: escurece perto do chão + manchas verticais de água
    grime = noise(m, mapping(m, uv, (2.2, 0.35, 1)), 3.0, 5, 0.6)
    stain = ramp(m, grime, [(0.40, 0.0), (0.62, 1.0)])
    low = ramp(m, height, [(0.0, 1.0), (3.5, 0.0)])
    col = mix_color(m, stain, br.outputs['Color'], lin('0c0f14'))
    col = mix_color(m, low, col, lin('0a0d12'))
    b = principled(m, (0, 0, 0, 1), 0.55)
    L(m, col, b.inputs['Base Color'])
    # parede molhada: brilho em algumas áreas
    wet = ramp(m, noise(m, mapping(m, uv, (1.0, 0.5, 1)), 1.6, 3), [(0.45, 0.8), (0.7, 0.18)])
    L(m, wet, b.inputs['Roughness'])
    bump(m, br.outputs['Fac'], 0.9, 0.02, b)
    return m


def mat_concrete():
    m = new_mat('Concreto')
    uv, height, obj = plane_coords(m, 'x')
    pan = N(m, 'ShaderNodeTexBrick', offset=0.0)
    pan.inputs['Color1'].default_value = lin('4a525e')
    pan.inputs['Color2'].default_value = lin('424a56')
    pan.inputs['Mortar'].default_value = lin('0e1218')
    pan.inputs['Mortar Size'].default_value = 0.014
    pan.inputs['Mortar Smooth'].default_value = 0.05
    pan.inputs['Brick Width'].default_value = 2.4
    pan.inputs['Row Height'].default_value = 1.2
    L(m, uv, pan.inputs['Vector'])
    pits = noise(m, obj, 18.0, 8, 0.6)
    streak = noise(m, mapping(m, uv, (3.0, 0.25, 1)), 2.5, 5, 0.6)
    col = mix_color(m, ramp(m, streak, [(0.38, 0.0), (0.68, 1.0)]), pan.outputs['Color'], lin('10141a'))
    col = mix_color(m, ramp(m, height, [(0.0, 1.0), (3.0, 0.0)]), col, lin('0a0d12'))
    b = principled(m, (0, 0, 0, 1), 0.7)
    L(m, col, b.inputs['Base Color'])
    L(m, ramp(m, streak, [(0.4, 0.85), (0.7, 0.25)]), b.inputs['Roughness'])
    bump(m, pits, 0.35, 0.01, b)
    return m


def mat_asphalt():
    m = new_mat('Asfalto molhado')
    tc = N(m, 'ShaderNodeTexCoord')
    sp = N(m, 'ShaderNodeSeparateXYZ')
    L(m, tc.outputs['Object'], sp.inputs[0])
    # poças: ruído alongado ao longo do beco
    stretch = N(m, 'ShaderNodeCombineXYZ')
    L(m, sp.outputs['X'], stretch.inputs['X'])
    L(m, sp.outputs['Y'], stretch.inputs['Y'])
    pool_n = noise(m, mapping(m, stretch.outputs[0], (1.0, 0.55, 1)), 0.55, 4, 0.5, 0.4)
    puddle = ramp(m, pool_n, [(0.50, 0.0), (0.56, 1.0)])      # máscara da poça
    grain = noise(m, tc.outputs['Object'], 55.0, 8, 0.65)
    base = mix_color(m, ramp(m, grain, [(0.35, 0.0), (0.7, 1.0)]), lin('151a22'), lin('232a34'))
    b = principled(m, (0, 0, 0, 1), 0.2)
    L(m, base, b.inputs['Base Color'])
    # poça = espelho (0.03); resto = molhado fosco (0.3 ± ruído)
    rough_dry = ramp(m, grain, [(0.3, 0.22), (0.75, 0.5)])
    mix = N(m, 'ShaderNodeMix', data_type='FLOAT')
    L(m, puddle, mix.inputs[0])
    L(m, rough_dry, mix.inputs[2])
    mix.inputs[3].default_value = 0.025
    L(m, mix.outputs[0], b.inputs['Roughness'])
    # relevo só fora da poça
    inv = ramp(m, puddle, [(0.0, 1.0), (1.0, 0.0)])
    h = N(m, 'ShaderNodeMath', operation='MULTIPLY')
    L(m, grain, h.inputs[0]); L(m, inv, h.inputs[1])
    bump(m, h.outputs[0], 0.5, 0.02, b)
    return m


def mat_metal(name, color, rough=0.45, metal=1.0, grime=True):
    m = new_mat(name)
    tc = N(m, 'ShaderNodeTexCoord')
    b = principled(m, color, rough, metal)
    if grime:
        g = noise(m, tc.outputs['Object'], 6.0, 8, 0.65)
        L(m, mix_color(m, ramp(m, g, [(0.35, 0.0), (0.7, 1.0)]), color, lin('0a0c10')), b.inputs['Base Color'])
        L(m, ramp(m, g, [(0.3, 0.3), (0.75, 0.75)]), b.inputs['Roughness'])
        bump(m, g, 0.25, 0.01, b)
    return m


def mat_plastic():
    m = new_mat('Saco plastico')
    tc = N(m, 'ShaderNodeTexCoord')
    b = principled(m, lin('07090d'), 0.22, 0.0, Coat_Weight=0.6, Coat_Roughness=0.1)
    wr = noise(m, tc.outputs['Object'], 9.0, 6, 0.6, 0.3)
    bump(m, wr, 0.8, 0.03, b)
    return m


def mat_cardboard():
    m = new_mat('Papelao')
    tc = N(m, 'ShaderNodeTexCoord')
    b = principled(m, lin('3a3a3c'), 0.85)
    n = noise(m, tc.outputs['Object'], 12.0, 6, 0.6)
    L(m, mix_color(m, ramp(m, n, [(0.3, 0.0), (0.7, 1.0)]), lin('34343a'), lin('241f1e')), b.inputs['Base Color'])
    bump(m, n, 0.3, 0.01, b)
    return m


def mat_glass(lit=False):
    m = new_mat('Janela acesa' if lit else 'Janela')
    if lit:
        e = N(m, 'ShaderNodeEmission')
        e.inputs['Color'].default_value = ACCENT
        e.inputs['Strength'].default_value = 2.2
        out_bsdf(m, e)
    else:
        principled(m, lin('06080c'), 0.06, 0.0)
    return m


def mat_rain():
    m = new_mat('Chuva')
    tr = N(m, 'ShaderNodeBsdfTransparent')
    tl = N(m, 'ShaderNodeBsdfTranslucent')
    tl.inputs['Color'].default_value = lin('d6e6ff')
    em = N(m, 'ShaderNodeEmission')
    em.inputs['Color'].default_value = FOG
    em.inputs['Strength'].default_value = 0.12
    add = N(m, 'ShaderNodeAddShader')
    L(m, tl.outputs[0], add.inputs[0]); L(m, em.outputs[0], add.inputs[1])
    mx = N(m, 'ShaderNodeMixShader')
    mx.inputs[0].default_value = 0.16
    L(m, tr.outputs[0], mx.inputs[1]); L(m, add.outputs[0], mx.inputs[2])
    out_bsdf(m, mx)
    return m


def mat_ripple():
    m = new_mat('Respingo')
    tr = N(m, 'ShaderNodeBsdfTransparent')
    gl = N(m, 'ShaderNodeBsdfGlossy')
    gl.inputs['Color'].default_value = lin('dbe8ff')
    gl.inputs['Roughness'].default_value = 0.08
    mx = N(m, 'ShaderNodeMixShader')
    mx.inputs[0].default_value = 0.4
    L(m, tr.outputs[0], mx.inputs[1]); L(m, gl.outputs[0], mx.inputs[2])
    out_bsdf(m, mx)
    return m


MAT = dict(
    brick=mat_brick(), concrete=mat_concrete(), asphalt=mat_asphalt(),
    steel=mat_metal('Aco escuro', lin('2f3640'), 0.5),
    rust=mat_metal('Ferro velho', lin('2d2a2a'), 0.6),
    dump=mat_metal('Cacamba', lin('27323a'), 0.42),
    bag=mat_plastic(), card=mat_cardboard(),
    glass=mat_glass(), glass_lit=mat_glass(True), rain=mat_rain(), ripple=mat_ripple(),
    neon=emissive('Neon', ACCENT, 14.0),
    bulb=emissive('Lampada', lin('d8e6ff'), 40.0),
    sky=emissive('Fundo da rua', lin('8fb0d8'), 3.2),
    black=None,
)
mb = new_mat('Silhueta'); principled(mb, lin('030405'), 0.8); MAT['black'] = mb


# ───────────────────────── construtor de geometria ─────────────────────────
class G:
    def __init__(self, name, mat, bevel=0.0):
        self.name, self.mat, self.bevel = name, mat, bevel
        self.bm = bmesh.new()

    def box(self, c, size, rz=0.0):
        M = Matrix.Translation(c) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((*size, 1))
        bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)

    def cyl(self, p0, p1, r, seg=10):
        a, b = Vector(p0), Vector(p1)
        d = b - a
        q = d.to_track_quat('Z', 'Y')
        M = Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4()
        bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=seg,
                              radius1=r, radius2=r, depth=d.length, matrix=M)

    def sphere(self, c, r, scale=(1, 1, 1), seg=24):
        M = Matrix.Translation(c) @ Matrix.Diagonal((*scale, 1))
        bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=seg // 2, radius=r, matrix=M)

    def done(self, smooth=False):
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        for p in me.polygons:
            p.use_smooth = smooth
        ob = bpy.data.objects.new(self.name, me)
        scene.collection.objects.link(ob)
        ob.data.materials.append(self.mat)
        if self.bevel:
            md = ob.modifiers.new('bevel', 'BEVEL')
            md.width, md.segments, md.limit_method = self.bevel, 2, 'ANGLE'
        return ob


def quad_object(name, mat, verts):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], [(i, i + 1, i + 2, i + 3) for i in range(0, len(verts), 4)])
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


# ───────────────────────── cenário ─────────────────────────
W, Y0, Y1, H = 2.4, -4.0, 38.0, 15.0     # meia-largura, início, fim, altura


def wall(name, x, mat):
    g = G(name, mat)
    g.box((x, (Y0 + Y1) / 2, H / 2), (0.4, Y1 - Y0, H))
    return g.done()


wall('Parede esquerda', -W - 0.2, MAT['brick'])
wall('Parede direita', W + 0.2, MAT['concrete'])

# chão + calçadas
floor = G('Chao', MAT['asphalt'])
floor.box((0, (Y0 + Y1) / 2, -0.1), (2 * W, Y1 - Y0, 0.2))
floor.done()
for s in (-1, 1):
    k = G('Calcada', MAT['concrete'], 0.02)
    k.box((s * (W - 0.3), (Y0 + Y1) / 2, 0.06), (0.6, Y1 - Y0, 0.12))
    k.done()

# parede de fundo (rua ao longe, luz fria) + figura de guarda-chuva
fund = G('Fundo da rua', MAT['sky'])
fund.box((0, Y1 + 4, 7), (14, 0.2, 18))
fund.done()

fig = G('Figura', MAT['black'])
fig.cyl((0.35, 24, 0.0), (0.35, 24, 1.25), 0.17, 12)
fig.sphere((0.35, 24, 1.38), 0.1, seg=16)
fig.cyl((0.35, 24, 1.25), (0.35, 24, 1.95), 0.012, 6)
fig.sphere((0.35, 24, 1.85), 0.52, (1, 1, 0.3), seg=24)
fig.done(smooth=True)

# janelas (recuadas) nas duas paredes
lit_spots = {(-1, 9.0, 7.0), (1, 18.0, 4.2), (-1, 22.5, 4.2)}
gl, gll, fr = G('Vidros', MAT['glass']), G('Vidros acesos', MAT['glass_lit']), G('Molduras', MAT['steel'], 0.01)
for side in (-1, 1):
    for y in [3.0, 9.0, 14.0, 18.0, 22.5, 28.0]:
        for z in (4.2, 7.0, 9.8, 12.6):
            if rng.random() < 0.18:
                continue
            x = side * W
            target = gll if (side, y, z) in lit_spots else gl
            target.box((x - side * 0.03, y, z), (0.06, 1.0, 1.4))
            for dy in (-0.55, 0.55):
                fr.box((x - side * 0.05, y + dy, z), (0.1, 0.1, 1.5))
            for dz in (-0.75, 0.75):
                fr.box((x - side * 0.05, y, z + dz), (0.1, 1.2, 0.1))
            fr.box((x - side * 0.05, y, z), (0.08, 0.05, 1.4))
gl.done(); gll.done(); fr.done()

# escada de incêndio (parede direita)
fe = G('Escada de incendio', MAT['steel'], 0.008)
fe_z = [4.4, 7.2, 10.0]
for z in fe_z:
    fe.box((W - 0.55, 12.0, z), (1.1, 3.2, 0.06))
    for y in (10.4, 13.6):
        fe.cyl((W - 1.1, y, z), (W - 1.1, y, z + 1.0), 0.02)
    fe.cyl((W - 1.1, 10.4, z + 1.0), (W - 1.1, 13.6, z + 1.0), 0.025)
    for yy in [10.4 + i * 0.32 for i in range(11)]:
        fe.cyl((W - 1.1, yy, z), (W - 1.1, yy, z + 1.0), 0.008, 6)
    for yy in (10.4, 13.6):
        fe.cyl((W - 1.1, yy, z + 1.0), (W - 0.04, yy, z + 1.0), 0.02)
for a, b in zip(fe_z[:-1], fe_z[1:]):   # lances inclinados
    for i in range(10):
        t = i / 10
        fe.box((W - 0.4, 13.0 - 0.9 * 0 + 0.0, a + (b - a) * t), (0.7, 0.28, 0.04))
    for dx in (-0.3, 0.3):
        fe.cyl((W - 0.4 + dx * 0.0, 13.0 + dx * 0.0, a), (W - 0.4, 13.0, b), 0.02)
fe.done()

# canos na parede esquerda
pipes = G('Canos', MAT['rust'], 0.0)
pipes.cyl((-W + 0.12, Y0, 3.2), (-W + 0.12, Y1, 3.2), 0.09, 14)
pipes.cyl((-W + 0.12, Y0, 3.55), (-W + 0.12, Y1, 3.55), 0.04, 10)
pipes.cyl((-W + 0.1, 15.0, 0.0), (-W + 0.1, 15.0, 13.8), 0.07, 14)
for y in range(-3, 38, 3):
    pipes.box((-W + 0.06, y, 3.2), (0.06, 0.12, 0.34))
for y in (4.0, 9.5, 21.0):
    pipes.cyl((-W + 0.1, y, 0.0), (-W + 0.1, y, 3.2), 0.05, 10)
pipes.done(smooth=True)

# caçamba
d = G('Cacamba', MAT['dump'], 0.025)
d.box((-W + 1.05, 8.5, 0.62), (1.9, 1.0, 1.0))
d.box((-W + 1.05, 8.5, 1.18), (1.96, 1.06, 0.12))
for dy in (-0.7, -0.35, 0.0, 0.35, 0.7):
    d.box((-W + 1.05 + dy * 0.0, 8.5, 0.62), (1.9 + 0.04, 0.05, 1.02)) if False else None
for dx in (-0.8, -0.4, 0.0, 0.4, 0.8):
    d.box((-W + 1.05 + dx, 7.99, 0.62), (0.05, 0.04, 0.9))
for sx in (-0.8, 0.8):
    d.cyl((-W + 1.05 + sx, 7.9, 0.0), (-W + 1.05 + sx, 7.9, 0.1), 0.08, 10)
    d.cyl((-W + 1.05 + sx, 9.1, 0.0), (-W + 1.05 + sx, 9.1, 0.1), 0.08, 10)
d.done()

# sacos de lixo
bags = G('Sacos de lixo', MAT['bag'])
for i in range(7):
    cx = -W + 1.0 + rng.uniform(-1.0, 1.1)
    cy = 6.7 + rng.uniform(-0.7, 0.4) - (i % 3) * 0.1
    r = rng.uniform(0.22, 0.34)
    bags.sphere((cx, cy, r * 0.8), r, (1.0, rng.uniform(0.8, 1.1), rng.uniform(0.7, 0.95)), seg=22)
bags.done(smooth=True)

# caixas de papelão
cb = G('Caixas', MAT['card'], 0.012)
for (cx, cy, s, rz) in [(1.35, 4.6, 0.55, 0.3), (1.55, 4.0, 0.42, -0.2), (1.4, 4.3, 0.34, 0.9), (-0.5, 12.5, 0.4, 0.5)]:
    cb.box((cx, cy, 0.12 + s / 2), (s * 1.2, s, s * 0.9), rz)
cb.box((1.4, 4.35, 0.12 + 0.55 + 0.17), (0.5, 0.4, 0.34), 0.9)
cb.done()

# bueiro e grade
mh = G('Bueiro', MAT['steel'])
mh.cyl((0.3, 11.0, 0.0), (0.3, 11.0, 0.015), 0.42, 40)
for i in range(7):
    mh.box((0.3, 11.0, 0.02), (0.84 - i * 0.02, 0.025, 0.012), i * math.pi / 7) if False else None
mh.done()

# fios cruzando o beco
wires = G('Fios', MAT['black'])
for (y, zc, sag) in [(4.0, 11.0, 0.35), (13.0, 12.2, 0.45), (21.0, 11.6, 0.3), (29.0, 12.0, 0.4)]:
    pts = [Vector((-W + 0.1 + (2 * W - 0.2) * t / 20, y + 0.4 * math.sin(t / 3), zc - sag * (1 - (2 * t / 20 - 1) ** 2))) for t in range(21)]
    for a, b in zip(pts[:-1], pts[1:]):
        wires.cyl(a, b, 0.011, 6)
wires.done()

# ── neon "RAMEN" (placa em balanço, parede direita)
sign_y, sign_z = 8.5, 3.9
sign_plate = G('Placa', MAT['steel'], 0.01)
sign_plate.box((W - 1.05, sign_y, sign_z), (1.9, 0.08, 0.9))
sign_plate.cyl((W - 0.05, sign_y, sign_z + 0.35), (W - 1.95, sign_y, sign_z + 0.35), 0.015)
sign_plate.cyl((W - 0.05, sign_y, sign_z - 0.35), (W - 1.95, sign_y, sign_z - 0.35), 0.015)
sign_plate.cyl((W - 1.0, sign_y, sign_z + 0.45), (W - 1.0, sign_y, sign_z + 1.2), 0.012)
sign_plate.done()
cu = bpy.data.curves.new('Neon', 'FONT')
cu.body, cu.size, cu.align_x, cu.align_y = 'RAMEN', 0.52, 'CENTER', 'CENTER'
cu.fill_mode, cu.bevel_depth, cu.bevel_resolution = 'NONE', 0.014, 3
neon = bpy.data.objects.new('Neon RAMEN', cu)
neon.location = (W - 1.05, sign_y - 0.07, sign_z)
neon.rotation_euler = (math.pi / 2, 0, 0)
scene.collection.objects.link(neon)
neon.data.materials.append(MAT['neon'])
# moldura de neon
nf = G('Neon moldura', MAT['neon'])
for (p0, p1) in [((-0.88, -0.38), (0.88, -0.38)), ((-0.88, 0.38), (0.88, 0.38)), ((-0.88, -0.38), (-0.88, 0.38)), ((0.88, -0.38), (0.88, 0.38))]:
    nf.cyl((W - 1.05 + p0[0], sign_y - 0.07, sign_z + p0[1]), (W - 1.05 + p1[0], sign_y - 0.07, sign_z + p1[1]), 0.013, 8)
nf.done()

# lâmpada de parede (lado esquerdo, fundo) + poste de luz distante
lamp = G('Luminaria', MAT['steel'], 0.01)
lamp.cyl((-W, 16.0, 5.0), (-W + 0.55, 16.0, 5.0), 0.02)
lamp.box((-W + 0.6, 16.0, 4.92), (0.4, 0.3, 0.06))
lamp.done()
bulb = G('Lampada', MAT['bulb'])
bulb.sphere((-W + 0.6, 16.0, 4.82), 0.1, (1.3, 1, 0.7), seg=16)
bulb.done(smooth=True)
for i, (bx, by, bz, col, st) in enumerate([(-3.0, 44, 4, lin('cfe0ff'), 120), (3.2, 46, 6, ACCENT, 90), (0.8, 50, 3, lin('cfe0ff'), 160), (-1.6, 52, 8, lin('9fb4cf'), 140), (2.0, 55, 5, ACCENT, 60)]):
    g = G(f'Bokeh {i}', emissive(f'Bokeh {i}', col, st))
    g.sphere((bx, by, bz), 0.28, seg=12)
    g.done(smooth=True)

# ── chuva: riscos + respingos
rain = []
for _ in range(9000):
    x, y, z = rng.uniform(-W + 0.1, W - 0.1), rng.uniform(2.5, 40), rng.uniform(0.1, 14)
    ln, wd = rng.uniform(0.5, 1.1), rng.uniform(0.004, 0.008) * (1 + y / 25)
    dv = Vector((0.07, 0.02, -1)).normalized() * ln
    for side in (Vector((1, 0, 0)), Vector((0, 1, 0))):
        s = side * wd
        a, b = Vector((x, y, z)) - dv / 2, Vector((x, y, z)) + dv / 2
        rain += [a - s, a + s, b + s, b - s]
quad_object('Chuva', MAT['rain'], rain)

rip = bmesh.new()
for _ in range(700):
    cx, cy = rng.uniform(-W + 0.5, W - 0.5), rng.uniform(-2, 34)
    r = rng.uniform(0.04, 0.14)
    bmesh.ops.create_circle(rip, cap_ends=False, radius=r, segments=18, matrix=Matrix.Translation((cx, cy, 0.004)))
    inner = bmesh.ops.create_circle(rip, cap_ends=False, radius=r * 0.82, segments=18, matrix=Matrix.Translation((cx, cy, 0.004)))
me = bpy.data.meshes.new('Respingos')
# gera anéis como faixas (anel externo - anel interno)
rip.free()
rv, rf = [], []
for _ in range(700):
    cx, cy = rng.uniform(-W + 0.5, W - 0.5), rng.uniform(-2, 34)
    r = rng.uniform(0.04, 0.14)
    n0 = len(rv)
    for k in range(16):
        a = 2 * math.pi * k / 16
        rv.append((cx + math.cos(a) * r, cy + math.sin(a) * r * 0.9, 0.006))
        rv.append((cx + math.cos(a) * r * 0.84, cy + math.sin(a) * r * 0.9 * 0.84, 0.006))
    for k in range(16):
        i0, i1 = n0 + 2 * k, n0 + 2 * ((k + 1) % 16)
        rf.append((i0, i0 + 1, i1 + 1, i1))
me.from_pydata(rv, [], rf)
ro = bpy.data.objects.new('Respingos', me)
scene.collection.objects.link(ro)
ro.data.materials.append(MAT['ripple'])

# neblina volumétrica
vol = new_mat('Neblina')
pv = N(vol, 'ShaderNodeVolumePrincipled')
pv.inputs['Color'].default_value = lin('b9cdea')
pv.inputs['Density'].default_value = 0.014
pv.inputs['Anisotropy'].default_value = 0.35
o = N(vol, 'ShaderNodeOutputMaterial')
L(vol, pv.outputs[0], o.inputs['Volume'])
vg = G('Neblina', vol)
vg.box((0, (Y0 + Y1) / 2 + 2, 7.5), (2 * W - 0.05, Y1 - Y0 - 2, 15.0))
vob = vg.done()
vob.display_type = 'BOUNDS'

# ── luzes
def light(kind, name, loc, energy, color, size=0.2, rot=(0, 0, 0), shape='RECTANGLE', size_y=None):
    ld = bpy.data.lights.new(name, kind)
    ld.energy, ld.color = energy, color[:3]
    if kind == 'AREA':
        ld.shape, ld.size = shape, size
        if size_y: ld.size_y = size_y
    elif kind == 'POINT':
        ld.shadow_soft_size = size
    ob = bpy.data.objects.new(name, ld)
    ob.location, ob.rotation_euler = loc, rot
    scene.collection.objects.link(ob)
    return ob


light('POINT', 'Neon laranja', (W - 1.1, sign_y - 0.6, sign_z), 260, ACCENT, 0.25)
light('POINT', 'Neon chao', (W - 1.1, sign_y - 1.2, 1.2), 140, ACCENT, 0.3)
light('POINT', 'Lampada fria', (-W + 0.75, 16.0, 4.7), 2600, lin('cfe0ff'), 0.12)
light('AREA', 'Contraluz rua', (0, 36, 5), 16000, lin('9fc0ee'), 9, (math.pi / 2, 0, 0), size_y=10)
light('AREA', 'Ceu azul', (0, 14, 16), 3200, lin('5e7fb8'), 6, (0, 0, 0), size_y=40)
light('POINT', 'Janela laranja', (-W + 0.5, 9.0, 6.8), 120, ACCENT, 0.2)

# mundo: azul-tinta quase preto (sombra nunca preta)
w = bpy.data.worlds.new('Mundo'); w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = lin('0d1424'); bg.inputs['Strength'].default_value = 0.7
scene.world = w

# ── câmera
cam_d = bpy.data.cameras.new('Camera')
cam = bpy.data.objects.new('Camera', cam_d)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = Vector((0.7, -1.8, 1.4))
tgt = Vector((-0.1, 12.0, 2.2))
cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_d.lens, cam_d.sensor_width = 26, 36
cam_d.dof.use_dof = True
cam_d.dof.focus_distance = (Vector((W - 1.1, sign_y, sign_z)) - cam.location).length
cam_d.dof.aperture_fstop = 2.2

# ── render
res = {'draft': (640, 360, 24), 'final': (1920, 1080, 112)}[PRESET]
r = scene.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = res[0], res[1], 100
cy = scene.cycles
cy.device, cy.samples = 'CPU', res[2]
cy.use_adaptive_sampling, cy.adaptive_threshold = True, 0.03
cy.use_denoising, cy.denoiser = True, 'OPENIMAGEDENOISE'
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 8, 3, 5
cy.transmission_bounces, cy.volume_bounces, cy.transparent_max_bounces = 4, 1, 24
cy.sample_clamp_indirect = 6.0
cy.caustics_reflective = cy.caustics_refractive = False
cy.volume_step_rate = 1.5
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    pass
scene.view_settings.exposure = 0.0
r.image_settings.file_format = 'PNG'
r.filepath = f'{OUT}/beco_{PRESET}.png'
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/beco_{PRESET}.blend')
bpy.ops.render.render(write_still=True)
print('OK', r.filepath)
