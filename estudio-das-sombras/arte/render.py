"""Renderiza os recursos do jogo.

  python render.py retratos --saida ../cliente/public/arte [--ids L01 A02] [--px 520] [--amostras 64]
"""
import sys, os, argparse, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector, Matrix, Euler
import escultor
from escultor import *


def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    escultor.limpa_materiais()


def motor(px, py, amostras, transparente=True):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = amostras
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 3; s.cycles.transparent_max_bounces = 8
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = px, py, 100
    s.render.film_transparent = transparente
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.compression = 40
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'
    s.render.use_persistent_data = False
    return s


def mundo(cor, forca):
    w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True
    b = w.node_tree.nodes['Background']; b.inputs[0].default_value = linear(cor); b.inputs[1].default_value = forca


def area(pos, alvo, tam, forca, cor='#FFFFFF'):
    l = bpy.data.lights.new('a', 'AREA'); l.size = tam; l.energy = forca; l.color = linear(cor)[:3]
    o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o


def sol(direcao, forca, angulo, cor='#FFFFFF'):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = forca; l.angle = np.radians(angulo); l.color = linear(cor)[:3]
    o = bpy.data.objects.new('s', l); bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(direcao).to_track_quat('-Z', 'Y').to_euler(); return o


def camera(pos, alvo, lente=None, orto=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = pos; o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    if orto:
        c.type = 'ORTHO'; c.ortho_scale = orto
    else:
        c.lens = lente or 85
    bpy.context.scene.camera = o; return o


def salva(caminho):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    bpy.context.scene.render.filepath = caminho
    bpy.ops.render.render(write_still=True)


def retrato(ident, saida, px, amostras, pose='retrato'):
    from bonecos import boneco
    limpa(); motor(px, px, amostras)
    mundo('#FBF3EC', .50)
    boneco(ident, pose)
    area((-2.2, -3.0, 3.2), (0, 0, .9), 2.2, 210, '#FFF9EC')
    area((2.6, -2.2, 1.6), (0, 0, .9), 2.6, 70, '#FFF3EA')
    area((1.6, 2.4, 2.8), (0, 0, 1.0), 1.4, 170, '#F2FFD0')
    area((-2.2, 1.8, 1.6), (0, 0, 1.0), 1.2, 60, '#FFFFFF')
    camera((0.0, -6.2, 1.60), (0.0, 0, .930), 128)
    salva(f'{saida}/{ident}.png')


# ---------------- cenário e mesas ----------------
MARGEM = .55
QUADRO = dict(l=1.62, a=2.12, base=-.13)      # moldura do boneco na mesa, em unidades
QUADROS = ['parado', 'parado_pisca', 'digita1', 'digita2', 'revisa', 'pasta']


def camera_orto(cx, cv, larg):
    """Câmera de três quartos centrada no ponto (cx, cv) da tela, em unidades."""
    import cenario as ce
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    c.type = 'ORTHO'; c.ortho_scale = larg; c.sensor_fit = 'HORIZONTAL'; c.clip_end = 200
    e = np.radians(ce.ELEV)
    # base da câmera: direita = X, cima = (0, sen, cos), olhar = (0, cos, -sen)
    alvo = Vector((cx, 0, 0)) + Vector((0, np.sin(e), np.cos(e)))*cv
    o.location = alvo - Vector((0, np.cos(e), -np.sin(e)))*40
    o.rotation_euler = Euler((np.pi/2 - e, 0, 0)); bpy.context.scene.camera = o


def limites():
    import cenario as ce
    x0, x1 = -ce.XMAX - MARGEM, ce.XMAX + MARGEM
    v0 = ce.tela((0, ce.FRENTE - .22, -.37))[1] - .42; v1 = ce.tela((0, ce.FUNDO + ce.PAREDE, ce.ALT + .05))[1] + .34
    return x0, x1, v0, v1


def cenario(saida, px_un, amostras, noite=False, sala=None):
    import cenario as ce
    limpa(); x0, x1, v0, v1 = limites()
    if sala is not None:
        cx = ce.CENTROS[sala]; x0, x1 = cx - 3.7, cx + 3.7
    motor(round((x1 - x0)*px_un), round((v1 - v0)*px_un), amostras)
    ce.monta(); (ce.luz_da_noite if noite else ce.luz_do_dia)()
    chao = cubo((0, 0, -.40), (80, 60, .02), mat('#0E130F', .9, verniz=0), 0); chao.is_shadow_catcher = True
    camera_orto((x0 + x1)/2, (v0 + v1)/2, x1 - x0)
    salva(f'{saida}/cenario{"-noite" if noite else ""}{"" if sala is None else sala}.png')


def _receptores(z, ce, chao=False):
    for c, t_ in (((0, -.59, .17), (4.2, .72, .06)), ((0, -.87, -.11), (4.2, .035, .46)))[:0 if chao else 2] + ((((0, 0, z), (12, 12, .02)),) if chao else ()):
        o = cubo(c, t_, mat('#2F4635', .5), .010); o.is_shadow_catcher = True


# A mesa de cada um vem do catálogo, igual ao jogo.
MESA = {a['id']: a['mesa'] for a in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catalogo', 'agentes.json'), encoding='utf8'))['agentes']}


def mesa(ident, saida, px_un, amostras, quadros=None):
    """Quadros do boneco sentado. A mesa só recebe sombra: quem desenha a mesa é o cenário."""
    import cenario as ce
    from bonecos import boneco
    from objetos import OBJETOS, Grupo, notebook, pasta_lima, folha_revisao
    for q in quadros or QUADROS:
        limpa(); motor(round(QUADRO['l']*px_un), round(QUADRO['a']*px_un), amostras); ce.luz_do_dia()
        if ident != 'vazio':
            boneco(ident, q, objeto_na_mao=False)
            trabalho = q.startswith('digita')
            with Grupo() as nb:
                notebook(aberto=trabalho, luz=trabalho, adesivos=False)
            nb.por((0, -.60, .20))
            if trabalho:
                area((0, -.70, .40), (0, -.20, .95), .34, 6.5, '#ECFFA8')
            with Grupo() as ob:
                OBJETOS[ident]()
            deita = {'S04': (0, 0, 0), 'A01': (0, 0, 0), 'A03': (0, 0, 0), 'A05': (0, 0, 0), 'A04': (0, 0, -8)}.get(ident, (-24, 0, -10))
            ob.por((.455, -.56, .20 + (.150 if ident not in ('A01', 'A03', 'A05', 'S04') else .130)), deita, .98)
            if q == 'revisa':
                with Grupo() as f:
                    folha_revisao()
                f.por((0, -.455, .455), (-38, 0, 0), 1.05)
            if q == 'pasta':
                with Grupo() as f:
                    pasta_lima()
                f.por((.495, -.470, .845), (-26, 8, 0), 1.06)
        _receptores(-ce.Z_ASSENTO, ce)
        camera_orto(0, QUADRO['base'] + QUADRO['a']/2 - ce.Z_ASSENTO*ce.COS, QUADRO['l'])
        salva(f'{saida}/{ident}-{q}.png')


def diretor(saida, px_un, amostras):
    import cenario as ce
    from bonecos import boneco
    for q in ('pe', 'pe_pisca', 'pe_escreve', 'pe_chama'):
        limpa(); motor(round(QUADRO['l']*px_un), round((QUADRO['a'] + .12)*px_un), amostras); ce.luz_do_dia()
        boneco('D00', q); _receptores(-ce.Z_ASSENTO, ce, True)
        camera_orto(0, -.25 + (QUADRO['a'] + .12)/2 - ce.Z_ASSENTO*ce.COS, QUADRO['l']); salva(f'{saida}/D00-{q}.png')


def capa(saida, larg, alt, amostras, celular=False):
    """Capa do menu: a maquete inteira à noite, com foco raso de miniatura."""
    import cenario as ce
    from bonecos import boneco
    from objetos import OBJETOS, Grupo, notebook
    limpa(); escultor.ESCALA = 1.9; motor(larg, alt, amostras, False)
    bpy.context.scene.cycles.max_bounces = 5
    ce.monta(); mundo('#16261C', .30); sol((.42, .62, -1.0), .16, 20, '#BFE6D2')
    for cx in ce.CENTROS:
        area((cx, 2.9, 4.6), (cx, 2.7, 0), 3.2, 210, '#FFDDA8'); area((cx, ce.FUNDO - .9, 3.4), (cx, ce.FUNDO, 1.7), 2.6, 60, '#FFEBC8')
    area((0, -1.4, 4.0), (0, -1.16, 0), 1.6, 120, '#E9FF9A'); area((-14, -9, 6), (0, 0, 0), 5, 260, '#CFF07A'); area((15, 9, 5), (0, 2, 1), 5, 300, '#9ED7C0')
    poses_ = ['digita1', 'parado', 'revisa', 'digita2', 'parado', 'parado', 'digita1', 'pasta', 'digita2', 'revisa']
    for s, l in enumerate('LAS'):
        for i in range(10):
            ident = f'{l}{i+1:02d}'; m = MESA[ident] - 1; q = poses_[(m + s*3) % 10]; p = ce.lugar(s, m)
            with Grupo() as g:
                boneco(ident, q, objeto_na_mao=False); tr = q.startswith('digita')
                with Grupo() as nb:
                    notebook(tr, tr, False)
                nb.por((0, -.60, .20))
                with Grupo() as ob:
                    OBJETOS[ident]()
                ob.por((.455, -.56, .34), (-24, 0, -10), .98)
            g.por(p)
    with Grupo() as g:
        boneco('D00', 'pe_chama')
    g.por((0, -1.16, ce.Z_ASSENTO + .05))
    cubo((0, 0, -.42), (160, 160, .02), mat('#0F1611', .55, verniz=.12), 0)
    alvo = (.4, 1.3, .7) if not celular else (0, 1.2, .8)
    pos = (-9.5, -21, 13.5) if not celular else (-5.5, -20, 15)
    c = camera(pos, alvo, 59 if not celular else 58)
    c.data.dof.use_dof = True; c.data.dof.focus_distance = (Vector(pos) - Vector((-.4, .2, .8))).length; c.data.dof.aperture_fstop = .055
    if not celular:
        c.data.shift_x, c.data.shift_y = -.235, .035
    salva(f'{saida}/capa{"-celular" if celular else ""}.png'); escultor.ESCALA = 1.0


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('oque'); a.add_argument('--saida', default='/tmp/arte'); a.add_argument('--ids', nargs='*'); a.add_argument('--px', type=int, default=520)
    a.add_argument('--amostras', type=int, default=64); a.add_argument('--pose', default='retrato'); a.add_argument('--quadros', nargs='*'); a.add_argument('--sala', type=int); a.add_argument('--noite', action='store_true')
    g = a.parse_args()
    from bonecos import ELENCO
    ids = g.ids or list(ELENCO)
    if g.oque == 'diretor':
        diretor(g.saida, g.px, g.amostras); print('FEITO diretor', flush=True)
    if g.oque in ('capa', 'capa-celular'):
        t = time.time(); cel = g.oque != 'capa'; w, h = (900, 1600) if cel else (1920, 1080); k = g.px/520
        capa(g.saida, round(w*k), round(h*k), g.amostras, cel); print('FEITO', g.oque, round(time.time() - t, 1), flush=True)
    if g.oque == 'cenario':
        t = time.time(); cenario(g.saida, g.px, g.amostras, g.noite, g.sala); print('FEITO cenario', round(time.time() - t, 1), flush=True)
    for i in ids if g.oque in ('retratos', 'mesas') else []:
        t = time.time()
        if g.oque == 'retratos':
            retrato(i, g.saida, g.px, g.amostras, g.pose)
        elif i != 'D00':
            mesa(i, g.saida, g.px, g.amostras, g.quadros)
        print('FEITO', i, round(time.time() - t, 1), flush=True)
