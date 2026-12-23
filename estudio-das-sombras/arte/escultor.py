"""Escultor: formas suaves por campo de distância, convertidas em malha do Blender.

Cada boneco é modelado por código. As peças se fundem com união suave, o que dá
o acabamento de miniatura de vinil sem depender de modelo externo.
"""
import bpy
import numpy as np
from math import radians
from skimage.measure import marching_cubes

V = lambda *a: np.array(a[0] if len(a) == 1 else a, dtype=np.float64)


def rot(rx=0, ry=0, rz=0):
    """Matriz de rotação em graus (ordem X, Y, Z)."""
    rx, ry, rz = radians(rx), radians(ry), radians(rz)
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


class Forma:
    def __init__(self, f, lo, hi):
        self.f, self.lo, self.hi = f, V(lo), V(hi)


def elipse(c, r, m=None):
    c, r = V(c), V(r)
    alc = np.abs(m) @ r if m is not None else r

    def f(X, Y, Z):
        x, y, z = X - c[0], Y - c[1], Z - c[2]
        if m is not None:
            x, y, z = (m[0, 0]*x + m[1, 0]*y + m[2, 0]*z, m[0, 1]*x + m[1, 1]*y + m[2, 1]*z, m[0, 2]*x + m[1, 2]*y + m[2, 2]*z)
        k0 = np.sqrt((x/r[0])**2 + (y/r[1])**2 + (z/r[2])**2)
        k1 = np.sqrt((x/r[0]**2)**2 + (y/r[1]**2)**2 + (z/r[2]**2)**2)
        return k0*(k0 - 1)/np.maximum(k1, 1e-9)
    return Forma(f, c - alc, c + alc)


def bola(c, r):
    return elipse(c, (r, r, r))


def cone(a, b, ra, rb):
    """Cápsula com raio diferente em cada ponta."""
    a, b = V(a), V(b)
    ba = b - a
    l2 = float(ba @ ba)
    if l2 < 1e-9 or abs(ra - rb) >= np.sqrt(l2):
        return bola(a, ra) if ra >= rb else bola(b, rb)
    rr, il2 = ra - rb, 1/l2
    a2 = l2 - rr*rr

    def f(X, Y, Z):
        px, py, pz = X - a[0], Y - a[1], Z - a[2]
        y = px*ba[0] + py*ba[1] + pz*ba[2]
        z = y - l2
        x2 = (px*l2 - ba[0]*y)**2 + (py*l2 - ba[1]*y)**2 + (pz*l2 - ba[2]*y)**2
        y2, z2 = y*y*l2, z*z*l2
        k = np.sign(rr)*rr*rr*x2
        meio = (np.sqrt(x2*a2*il2) + y*rr)*il2 - ra
        return np.where(np.sign(z)*a2*z2 > k, np.sqrt(x2 + z2)*il2 - rb,
                        np.where(np.sign(y)*a2*y2 < k, np.sqrt(x2 + y2)*il2 - ra, meio))
    m = max(ra, rb)
    return Forma(f, np.minimum(a, b) - m, np.maximum(a, b) + m)


def caixa(c, meia, raio=0.01, m=None):
    c, meia = V(c), V(meia)
    alc = np.abs(m) @ meia if m is not None else meia
    b = meia - raio

    def f(X, Y, Z):
        x, y, z = X - c[0], Y - c[1], Z - c[2]
        if m is not None:
            x, y, z = (m[0, 0]*x + m[1, 0]*y + m[2, 0]*z, m[0, 1]*x + m[1, 1]*y + m[2, 1]*z, m[0, 2]*x + m[1, 2]*y + m[2, 2]*z)
        qx, qy, qz = np.abs(x) - b[0], np.abs(y) - b[1], np.abs(z) - b[2]
        fora = np.sqrt(np.maximum(qx, 0)**2 + np.maximum(qy, 0)**2 + np.maximum(qz, 0)**2)
        return fora + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - raio
    return Forma(f, c - alc, c + alc)


def anel(c, R, r, m=None, ez=1.0):
    """Toro deitado no plano XY. `ez` achata ou estica na vertical."""
    c = V(c)
    ext = V(R + r, R + r, r*ez)
    alc = np.abs(m) @ ext if m is not None else ext

    def f(X, Y, Z):
        x, y, z = X - c[0], Y - c[1], Z - c[2]
        if m is not None:
            x, y, z = (m[0, 0]*x + m[1, 0]*y + m[2, 0]*z, m[0, 1]*x + m[1, 1]*y + m[2, 1]*z, m[0, 2]*x + m[1, 2]*y + m[2, 2]*z)
        return np.sqrt((np.sqrt(x*x + y*y) - R)**2 + (z/ez)**2) - r
    return Forma(f, c - alc, c + alc)


ESCALA = 1.0   # maior = malha mais leve, usada só na capa com os 31 bonecos juntos


class Bloco:
    """Grade onde as formas são somadas e cortadas, na ordem das chamadas."""

    def __init__(self, lo, hi, passo=0.011, fixo=False):
        passo = passo if fixo else passo*ESCALA
        self.lo, self.passo = V(lo), passo
        n = np.ceil((V(hi) - self.lo)/passo).astype(int) + 1
        self.eixos = [self.lo[i] + np.arange(n[i])*passo for i in range(3)]
        self.d = np.full(n, 0.2, dtype=np.float32)

    def _fatia(self, forma, margem):
        s, e = [], []
        for i in range(3):
            a = max(0, int((forma.lo[i] - margem - self.lo[i])/self.passo))
            b = min(self.d.shape[i], int((forma.hi[i] + margem - self.lo[i])/self.passo) + 2)
            if b <= a:
                return None, None
            s.append(slice(a, b)); e.append(self.eixos[i][a:b])
        return tuple(s), np.meshgrid(*e, indexing='ij', sparse=True)

    def soma(self, forma, k=0.0):
        s, g = self._fatia(forma, 0.05 + k)
        if s is None:
            return self
        a, b = self.d[s], forma.f(*g)
        if k > 0:
            h = np.clip(0.5 + 0.5*(a - b)/k, 0, 1)
            self.d[s] = a*(1 - h) + b*h - k*h*(1 - h)
        else:
            self.d[s] = np.minimum(a, b)
        return self

    def corta(self, forma, k=0.0):
        s, g = self._fatia(forma, 0.05 + k)
        if s is None:
            return self
        a, b = self.d[s], -forma.f(*g)
        if k > 0:
            h = np.clip(0.5 - 0.5*(a - b)/k, 0, 1)
            self.d[s] = a*(1 - h) + b*h + k*h*(1 - h)
        else:
            self.d[s] = np.maximum(a, b)
        return self

    def camada(self, espessura, *formas):
        """Casca fina sobre este bloco, recortada pelas formas (gola, listra, alça)."""
        novo = Bloco.__new__(Bloco)
        novo.lo, novo.passo, novo.eixos = self.lo, self.passo, self.eixos
        g = np.meshgrid(*self.eixos, indexing='ij', sparse=True)
        rec = None
        for f in formas:
            v = f.f(*g)
            rec = v if rec is None else np.minimum(rec, v)
        novo.d = np.maximum(self.d - espessura, rec).astype(np.float32)
        return novo

    def malha(self, nome, mat):
        d = np.pad(self.d, 1, constant_values=0.2)
        if d.min() >= 0:
            return None
        vs, fs, ns, _ = marching_cubes(d, 0.0, spacing=(self.passo,)*3)
        vs = vs + self.lo - self.passo
        me = bpy.data.meshes.new(nome)
        me.vertices.add(len(vs)); me.vertices.foreach_set('co', vs.astype(np.float32).ravel())
        me.loops.add(len(fs)*3); me.loops.foreach_set('vertex_index', fs[:, ::-1].astype(np.int32).ravel())
        me.polygons.add(len(fs)); me.polygons.foreach_set('loop_start', np.arange(0, len(fs)*3, 3, dtype=np.int32))
        me.update(); me.validate()
        me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=bool))
        ob = bpy.data.objects.new(nome, me)
        bpy.context.collection.objects.link(ob)
        ob.data.materials.append(mat)
        sm = ob.modifiers.new('s', 'SMOOTH'); sm.factor, sm.iterations = 0.5, 2
        return ob


def curva(pts, n=8):
    """Pontos ao longo de uma Bézier de 3 ou 4 pontos."""
    P = [V(p) for p in pts]
    t = np.linspace(0, 1, n)[:, None]
    if len(P) == 3:
        return (1-t)**2*P[0] + 2*(1-t)*t*P[1] + t**2*P[2]
    return (1-t)**3*P[0] + 3*(1-t)**2*t*P[1] + 3*(1-t)*t**2*P[2] + t**3*P[3]


def fita(bl, pts, r0, r1, k=0.012, n=7, barriga=0.0):
    """Mecha: corrente de cápsulas que afina de r0 para r1."""
    c = curva(pts, n)
    t = np.linspace(0, 1, n)
    r = r0*(1-t) + r1*t + barriga*np.sin(np.pi*t)
    tmp = Bloco(c.min(0) - r.max() - 0.05, c.max(0) + r.max() + 0.05, bl.passo, True)
    for i in range(n-1):
        tmp.soma(cone(c[i], c[i+1], r[i], r[i+1]), 0.006)
    # Alinha a mecha à grade do bloco e une, mantendo o vinco entre mechas.
    ini = np.round((tmp.lo - bl.lo)/bl.passo).astype(int)
    a = np.maximum(ini, 0); b = np.minimum(ini + tmp.d.shape, bl.d.shape)
    if (b <= a).any():
        return bl
    s = tuple(slice(a[i], b[i]) for i in range(3)); q = tuple(slice(a[i]-ini[i], b[i]-ini[i]) for i in range(3))
    x, y = bl.d[s], tmp.d[q]
    h = np.clip(0.5 + 0.5*(x - y)/k, 0, 1)
    bl.d[s] = x*(1-h) + y*h - k*h*(1-h)
    return bl


# ---------- materiais ----------
_mats = {}


def linear(hexa):
    c = [int(hexa.lstrip('#')[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= 0.04045 else ((x + 0.055)/1.055)**2.4 for x in c) + (1.0,)


def mat(cor, rug=0.42, sss=0.0, verniz=0.25, metal=0.0, brilho=0.0, alfa=1.0, chave=''):
    k = (cor, rug, sss, verniz, metal, brilho, alfa, chave)
    if k in _mats:
        return _mats[k]
    m = bpy.data.materials.new(f'{cor}_{len(_mats)}')
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = linear(cor)
    p.inputs['Roughness'].default_value = rug
    p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = verniz
    p.inputs['Coat Roughness'].default_value = 0.22
    p.inputs['Alpha'].default_value = alfa
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (0.05, 0.02, 0.012)
        p.inputs['Subsurface Scale'].default_value = 0.6
    if brilho:
        p.inputs['Emission Color'].default_value = linear(cor)
        p.inputs['Emission Strength'].default_value = brilho
    _mats[k] = m
    return m


def limpa_materiais():
    _mats.clear()


def listrado(c1, c2, freq=46, eixo=2, desloc=0.0, corte=0.0):
    k = ('listra', c1, c2, freq, eixo, desloc, corte)
    if k in _mats:
        return _mats[k]
    m = mat(c1, 0.55, verniz=0.05, chave=str(k))
    nt = m.node_tree
    g = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ')
    a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = freq; a.inputs[2].default_value = desloc
    b = nt.nodes.new('ShaderNodeMath'); b.operation = 'SINE'
    c = nt.nodes.new('ShaderNodeMath'); c.operation = 'GREATER_THAN'; c.inputs[1].default_value = corte
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'
    x.inputs['A'].default_value = linear(c1); x.inputs['B'].default_value = linear(c2)
    nt.links.new(g.outputs['Object'], s.inputs[0]); nt.links.new(s.outputs[eixo], a.inputs[0])
    nt.links.new(a.outputs[0], b.inputs[0]); nt.links.new(b.outputs[0], c.inputs[0]); nt.links.new(c.outputs[0], x.inputs['Factor'])
    nt.links.new(x.outputs['Result'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    _mats[k] = m
    return m


def pele(cor, faces, corado='#F2705F', forca=0.34, sardas=False):
    """Pele com bochecha corada. `faces` são os dois centros das bochechas."""
    m = mat(cor, 0.46, sss=0.12, verniz=0.18, chave='pele' + str(np.round(faces, 2).tolist()) + str(sardas))
    nt = m.node_tree
    if any(n.name.startswith('corado') for n in nt.nodes):
        return m
    g = nt.nodes.new('ShaderNodeTexCoord')
    soma = None
    for i, c in enumerate(faces):
        d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.name = f'corado{i}'
        d.inputs[1].default_value = tuple(c)
        r = nt.nodes.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'
        r.inputs['From Min'].default_value = 0.115; r.inputs['From Max'].default_value = 0.0
        r.inputs['To Min'].default_value = 0; r.inputs['To Max'].default_value = forca
        nt.links.new(g.outputs['Object'], d.inputs[0]); nt.links.new(d.outputs['Value'], r.inputs['Value'])
        if soma is None:
            soma = r.outputs[0]
        else:
            a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ADD'
            nt.links.new(soma, a.inputs[0]); nt.links.new(r.outputs[0], a.inputs[1]); soma = a.outputs[0]
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'
    x.inputs['A'].default_value = linear(cor); x.inputs['B'].default_value = linear(corado)
    nt.links.new(soma, x.inputs['Factor'])
    nt.links.new(x.outputs['Result'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m


# ---------- peças diretas, para objetos de canto reto ----------
def cubo(c, tam, material, bisel=0.008, m=None, nome='cubo'):
    me = bpy.data.meshes.new(nome)
    h = V(tam)/2
    vs = [(x*h[0], y*h[1], z*h[2]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    if m is not None:
        vs = [tuple(m @ V(v)) for v in vs]
    vs = [tuple(V(v) + V(c)) for v in vs]
    me.from_pydata(vs, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    me.materials.append(material)
    if bisel:
        b = ob.modifiers.new('b', 'BEVEL'); b.width = min(bisel, float(min(tam))*0.48); b.segments = 3; b.limit_method = 'NONE'
    me.polygons.foreach_set('use_smooth', [True]*6)
    if bisel:
        w = ob.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    return ob


def tubo(pts, raio, material, fechado=False, nome='tubo'):
    cu = bpy.data.curves.new(nome, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = raio; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*[float(x) for x in p], 1)
    sp.use_cyclic_u = fechado
    ob = bpy.data.objects.new(nome, cu); bpy.context.collection.objects.link(ob)
    cu.materials.append(material)
    return ob


def disco(c, r, alt, material, m=None, lados=48, bisel=0.004, nome='disco'):
    vs, fs = [], []
    for z in (-alt/2, alt/2):
        for i in range(lados):
            a = 2*np.pi*i/lados
            vs.append((r*np.cos(a), r*np.sin(a), z))
    fs.append(tuple(range(lados))[::-1]); fs.append(tuple(range(lados, 2*lados)))
    for i in range(lados):
        j = (i+1) % lados
        fs.append((i, j, lados+j, lados+i))
    if m is not None:
        vs = [tuple(m @ V(v)) for v in vs]
    vs = [tuple(V(v) + V(c)) for v in vs]
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs)
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    me.materials.append(material)
    if bisel:
        b = ob.modifiers.new('b', 'BEVEL'); b.width = min(bisel, alt*0.45); b.segments = 2; b.limit_method = 'ANGLE'
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    ob.modifiers.new('w', 'WEIGHTED_NORMAL')
    return ob


def esfera(c, r, material, m=None, nome='esfera'):
    r = V(r) if np.ndim(r) else V(r, r, r)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1)
    ob = bpy.context.object; ob.name = nome
    me = ob.data
    co = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)*r
    if m is not None:
        co = co @ m.T
    me.vertices.foreach_set('co', (co + V(c)).ravel()); me.update()
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    me.materials.append(material)
    return ob
