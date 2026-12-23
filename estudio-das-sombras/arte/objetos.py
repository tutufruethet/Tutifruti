"""Os 30 objetos de trabalho, o notebook da mesa, a pasta lima e a folha de revisão.

Todos são modelados em pé, de frente para -Y, centrados na origem e com cerca de 0,3 de altura.
"""
import bpy
import numpy as np
from mathutils import Matrix, Euler, Vector
from escultor import *

LIMA, PAPEL, TINTA = '#D9FA38', '#F6F7E4', '#141B15'
CREME, VERDE, MADEIRA = '#F1F4D7', '#2C4030', '#B98555'


class Grupo:
    """Junta tudo que for criado dentro do `with` para mover de uma vez."""
    def __enter__(self):
        self._antes = set(bpy.data.objects); return self

    def __exit__(self, *a):
        self.obs = [o for o in bpy.data.objects if o not in self._antes]

    def por(self, pos=(0, 0, 0), giro=(0, 0, 0), esc=1.0):
        m = Matrix.Translation(Vector([float(x) for x in pos])) @ Euler([np.radians(g) for g in giro]).to_matrix().to_4x4() @ Matrix.Scale(esc, 4)
        for o in self.obs:
            o.matrix_world = m @ o.matrix_world
        return self


def texto(t, tam, material, pos=(0, 0, 0), prof=.003, alinha='CENTER'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = tam; cu.extrude = prof
    cu.align_x, cu.align_y = alinha, 'CENTER'; cu.offset = tam*.028
    ob = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(ob)
    cu.materials.append(material)
    ob.matrix_world = Matrix.Translation(pos) @ Euler((np.pi/2, 0, 0)).to_matrix().to_4x4()
    return ob


m = mat
FR = rot(90, 0, 0)  # disco virado para a câmera


def linhas(xs, zs, larg, y, cor, esp=.007):
    for i, z in enumerate(zs):
        w = larg if not hasattr(larg, '__len__') else larg[i % len(larg)]
        cubo((xs + w/2, y, z), (w, .004, esp), m(cor, .6, verniz=0), .001)


def marca_ok(c, e, material, esp=.008):
    c = V(c)
    tubo([c + V(-.5*e, 0, .02*e), c + V(-.12*e, 0, -.36*e), c + V(.55*e, 0, .42*e)], esp, material)


def mapa():
    for i in range(4):
        x = -.156 + i*.104
        a = 20 if i % 2 else -20
        R_ = rot(0, 0, a)
        cubo((x, 0, 0), (.110, .006, .27), m(PAPEL, .7, verniz=0), .001, R_)
        cubo(V(x, 0, 0) + R_ @ V(0, -.0045, -.02 + .03*(i % 2)), (.085, .002, .12 + .03*i % .05), m('#A9C98A' if i % 2 else '#C5DBA0', .8, verniz=0), .001, R_)
    tubo([(-.17, -.030, -.07), (-.10, -.030, .02), (-.02, -.030, -.03), (.06, -.030, .05), (.12, -.030, .03)], .006, m('#3E7C5A', .5))
    bl = Bloco((.05, -.12, 0), (.20, .02, .20), .006)
    bl.soma(bola((.125, -.045, .115), .034)).soma(cone((.125, -.045, .10), (.125, -.040, .035), .026, .004), .01)
    bl.malha('pino', m('#F0604D', .3, verniz=.6)); esfera((.125, -.078, .118), .012, m('#FFFFFF'))


def binoculos():
    a, b, v = m('#33493A', .45), m('#1B261E', .5), m('#7FC4D9', .08, verniz=1)
    for s in (-1, 1):
        g = Bloco((s*.075 - .09, -.16, -.10), (s*.075 + .09, .16, .10), .007)
        g.soma(cone((s*.078, .10, 0), (s*.078, .0, 0), .040, .046), 0).soma(cone((s*.078, -.02, 0), (s*.078, -.10, 0), .050, .062), .02)
        g.malha('tubo', a)
        disco((s*.078, -.158, 0), .060, .022, b, FR); disco((s*.078, -.171, 0), .047, .006, v, FR)
    cubo((0, .01, 0), (.09, .08, .045), b, .015); disco((0, .0, .035), .022, .05, m(LIMA), FR)


def visor():
    cubo((0, 0, 0), (.25, .055, .20), m('#F0EBD8', .4), .028); cubo((0, -.027, .022), (.195, .008, .098), m('#1A2A1C', .3, verniz=.8), .010)
    texto('8.5', .098, m(LIMA, .4, brilho=1.6), (0, -.034, .020)); 
    for i, c in enumerate(('#F0604D', '#FFD477', '#5FB878')):
        disco((-.06 + i*.06, -.030, -.058), .015, .012, m(c), FR)


def bloco_notas():
    cubo((0, .012, 0), (.20, .026, .27), m('#E8A33D', .5), .010); cubo((0, -.006, -.006), (.185, .016, .245), m(PAPEL, .8, verniz=0), .003)
    linhas(-.072, [.05, .02, -.01, -.04, -.07], [.14, .11, .14, .09, .12], -.0155, '#8FA08F')
    for i in range(7):
        disco((-.078 + i*.026, -.002, .130), .013, .006, m('#C9CFC4', .25, metal=.8), rot(0, 90, 0))
    with Grupo() as g:
        lapis('#5F8FD6', .8)
    g.por((.125, -.03, -.01), (0, 16, 0), .62)


def lupa(cor='#E0B34A'):
    ouro = m(cor, .22, metal=.85, verniz=.6)
    b = Bloco((-.15, -.05, -.04), (.15, .05, .26), .006); b.soma(anel((0, 0, .11), .098, .019, rot(90, 0, 0))); b.malha('aro', ouro)
    disco((0, 0, .11), .092, .010, m('#D3ECF3', .08, verniz=1), FR)
    tubo([(-.052, -.010, .145), (-.030, -.010, .168), (0, -.010, .176)], .006, m('#FFFFFF', .2, brilho=.6))
    c = Bloco((-.05, -.05, -.20), (.05, .05, .04), .006); c.soma(cone((0, 0, .0), (0, 0, -.15), .017, .028)); c.malha('cabo', m('#3B2A20', .4))
    disco((0, 0, .006), .022, .018, ouro)


def cracha_azul():
    a = m('#3E74D8', .35)
    cubo((0, 0, -.02), (.19, .020, .25), a, .022); cubo((0, -.011, -.035), (.155, .006, .185), m(PAPEL, .6), .012)
    esfera((0, -.016, .000), (.030, .010, .032), m('#8FA9CF')); esfera((0, -.014, -.062), (.054, .010, .034), m('#8FA9CF'))
    linhas(-.045, [-.108], .09, -.016, '#3E74D8', .012)
    cubo((0, 0, .118), (.055, .016, .030), m('#C9CFC4', .25, metal=.8), .006); tubo([(-.012, 0, .130), (-.05, .01, .20)], .010, a); tubo([(.012, 0, .130), (.05, .01, .20)], .010, a)


def pastas():
    for i, (c, a) in enumerate((('#4F8FE0', 20), ('#F2B63C', 2), ('#EE6B4E', -17))):
        R_ = rot(0, a, 0); d = V((i - 1)*-.055, -.028*(i - 1) + .0, 0)
        cubo(d + V(0, .008, 0), (.20, .010, .25), m(c, .5), .006, R_); cubo(d + R_ @ V(-.055, .008, .135), (.075, .010, .030), m(c, .5), .006, R_)
        cubo(d + R_ @ V(.006, .000, .010), (.185, .006, .235), m(PAPEL, .8, verniz=0), .002, R_); cubo(d + R_ @ V(0, -.008, -.012), (.20, .008, .222), m(c, .5), .006, R_)


def prancheta(quadriculado=False, checks=False, cor='#7A5236'):
    cubo((0, .010, 0), (.225, .016, .30), m(cor, .5), .016); cubo((0, -.003, -.012), (.195, .010, .25), m(PAPEL, .8, verniz=0), .003)
    cubo((0, -.006, .132), (.090, .024, .034), m('#BFC7BB', .25, metal=.85), .009)
    if quadriculado:
        for i in range(7):
            cubo((-.084 + i*.028, -.009, -.02), (.0035, .003, .21), m('#7FA68A', .7, verniz=0), 0)
        for i in range(8):
            cubo((0, -.009, -.120 + i*.028), (.172, .003, .0035), m('#7FA68A', .7, verniz=0), 0)
        for i, j, c in ((1, 5, '#EE6B4E'), (3, 5, '#F2B63C'), (4, 3, '#4F8FE0'), (2, 2, '#5FB878'), (0, 1, '#4F8FE0'), (5, 1, '#EE6B4E')):
            cubo((-.070 + i*.028, -.0095, -.106 + j*.028), (.024, .004, .024), m(c, .6), .001)
    if checks:
        for i, z in enumerate((.070, .015, -.040, -.095)):
            cubo((-.062, -.0095, z), (.034, .004, .034), m('#DDE6C8', .6), .004)
            if i < 3:
                marca_ok((-.060, -.014, z + .002), .038, m('#2F8A57', .4), .0055)
        linhas(-.030, (.070, .015, -.040, -.095), (.10, .08, .10, .06), -.0095, '#7F8C7D', .010)


def tablet():
    cubo((0, 0, 0), (.225, .018, .29), m('#26352A', .3), .018); cubo((0, -.008, 0), (.198, .006, .258), m('#F4F8DF', .35, brilho=.35), .006)
    for j, z in enumerate((.092, .050, .008, -.034, -.076)):
        cubo((-.070, -.0125, z), (.030, .004, .024), m(('#2F6D4A', '#D9FA38', '#D9FA38', '#FFD477', '#D9FA38')[j], .5), .004)
        linhas(-.040, [z], [.125, .10, .118, .085, .11][j], -.0125, '#8A9A8A' if j else '#2F6D4A', .010)


def relatorios():
    cubo((0, .014, 0), (.225, .040, .285), m('#C2476B', .45), .010); cubo((.010, .014, 0), (.215, .028, .270), m(PAPEL, .8, verniz=0), .003)
    cubo((0, -.008, 0), (.225, .008, .285), m('#D9567C', .45), .004); cubo((0, -.0125, .012), (.155, .004, .150), m('#FBE9EC', .6), .004)
    for i, h in enumerate((.040, .070, .055, .100)):
        cubo((-.050 + i*.033, -.0165, -.050 + h/2), (.022, .006, h), m('#8E2F4E' if i < 3 else LIMA, .5), .002)


def tabuleiro():
    cubo((0, 0, -.115), (.27, .20, .022), m('#5B3A26', .4), .006)
    for i in range(6):
        for j in range(4):
            cubo((-.10 + i*.04, -.06 + j*.04, -.102), (.039, .039, .005), m('#EFE3C4' if (i + j) % 2 else '#7A4E31', .4), 0)
    def peca(x, y, h, cor, topo):
        b = Bloco((x - .05, y - .05, -.105), (x + .05, y + .05, .16), .0055)
        b.soma(cone((x, y, -.09), (x, y, -.084), .032, .030)).soma(cone((x, y, -.08), (x, y, -.08 + h), .024, .012), .012).soma(elipse((x, y, -.075 + h), (.021, .021, .007)), .004)
        if topo == 'peao':
            b.soma(bola((x, y, -.055 + h), .022), .004)
        else:
            b.soma(cone((x, y, -.075 + h), (x, y, -.030 + h), .014, .024), .006)
            b.soma(caixa((x, y, -.002 + h), (.006, .006, .024), .003), .003).soma(caixa((x, y, .004 + h), (.017, .006, .006), .003), .003)
        b.malha('peca', m(cor, .3, verniz=.7))
    peca(-.055, -.02, .13, '#F4EFD9', 'rei'); peca(.035, -.045, .062, '#22302A', 'peao'); peca(.085, .030, .062, '#22302A', 'peao')


def lapis(cor='#F6C52F', e=1.0):
    with Grupo() as g:
        b = Bloco((-.05, -.05, -.17), (.05, .05, .17), .0055)
        cubo((0, 0, .01), (.046, .046, .21), m(cor, .35), .012, rot(0, 0, 45)); cubo((0, 0, .128), (.048, .048, .028), m('#C9CFC4', .25, metal=.8), .010, rot(0, 0, 45))
        disco((0, 0, .154), .027, .034, m('#EE7F86', .6), bisel=.010)
        b.soma(cone((0, 0, -.096), (0, 0, -.150), .027, .007)); b.malha('ponta', m('#EBCB9A', .7, verniz=0)); b2 = Bloco((-.02, -.02, -.18), (.02, .02, -.13), .003)
        b2.soma(cone((0, 0, -.146), (0, 0, -.166), .0100, .003)); b2.malha('grafite', m('#2A2A2A', .4))
    return g


def carimbo():
    b = Bloco((-.10, -.10, -.09), (.10, .10, .18), .0065)
    b.soma(cone((0, 0, -.045), (0, 0, .03), .040, .024)).soma(bola((0, 0, .095), .056), .035); b.malha('cabo', m('#8A4B2A', .3, verniz=.8))
    cubo((0, 0, -.085), (.19, .14, .055), m('#5B3220', .35), .012); cubo((0, 0, -.118), (.175, .125, .020), m('#D8503F', .6), .004)
    disco((0, -.074, -.085), .020, .008, m(LIMA), FR)


def calendario():
    cubo((0, .010, -.01), (.25, .024, .25), m('#FFFFFF', .6), .012, rot(-6, 0, 0)); cubo((0, -.008, .085), (.25, .016, .062), m('#EE6B4E', .45), .010, rot(-6, 0, 0))
    for i in range(5):
        disco((-.085 + i*.0425, -.003, .124), .014, .006, m('#C9CFC4', .25, metal=.8), rot(0, 90, 0))
    for j in range(4):
        for i in range(5):
            hot = (i, j) == (3, 2)
            cubo((-.084 + i*.042, -.0075 - .0030*j*0, .030 - j*.041), (.028, .006 if not hot else .012, .026), m(LIMA if hot else '#D9E0D0', .6), .003)


def microfone():
    b = Bloco((-.07, -.07, -.02), (.07, .07, .19), .0065); b.soma(cone((0, 0, .05), (0, 0, .11), .048, .048)); b.malha('cap', m('#8E63C7', .5))
    for z in (.045, .075, .105):
        disco((0, 0, z), .0505, .006, m('#5E3E8C', .4))
    tubo([(0, 0, .0), (0, 0, -.12)], .012, m('#2A2F2B', .3, metal=.6)); disco((0, 0, -.125), .068, .020, m('#2A2F2B', .4), bisel=.006)


def balao(c, w, h, cor, y, lado=1, pontos=False, giro=0):
    R_ = rot(0, giro, 0)
    b = Bloco(V(c) - V(w, .05, h + .06), V(c) + V(w, .05, h), .006)
    b.soma(caixa(c, (w/2, .014, h/2), .013, R_)).soma(cone(V(c) + R_ @ V(lado*w*.26, 0, -h*.42), V(c) + R_ @ V(lado*w*.40, 0, -h*.80), .020, .004), .012)
    b.malha('balao', m(cor, .45))
    if pontos:
        for i in (-1, 0, 1):
            esfera(V(c) + R_ @ V(i*.036, -.017, 0), (.0125, .007, .0125), m('#26352A'))


def conversa():
    balao((-.045, .035, .085), .20, .125, '#F2B63C', 0, -1, giro=-8); balao((.055, .0, .000), .21, .13, '#FFFFFF', 0, 1, True, 5); balao((-.040, -.035, -.088), .19, .115, '#4FA39A', 0, -1, giro=-3)
    marca_ok((-.040, -.056, -.086), .055, m('#FFFFFF', .4), .008)


def telefone():
    cubo((0, 0, 0), (.150, .020, .285), m('#22302A', .3), .022); cubo((0, -.0095, .0), (.130, .004, .250), m('#E9F6D8', .4, brilho=.3), .012)
    cubo((-.018, -.0135, .070), (.080, .005, .040), m('#FFFFFF', .5), .010); cubo((.018, -.0135, .014), (.080, .005, .040), m('#7FCB62', .5), .010); cubo((-.024, -.0135, -.042), (.068, .005, .040), m('#FFFFFF', .5), .010)


def claquete():
    p, b = m('#20262A', .45), m('#F4F4EC', .5)
    cubo((0, 0, -.035), (.29, .020, .19), p, .008); linhas(-.115, (.000, -.045, -.090), (.23, .15, .19), -.0125, '#8E9A98', .006)
    def regua(z, a):
        R_ = rot(0, a, 0); o = V(-.135, 0, z)
        cubo(o + R_ @ V(.140, 0, 0), (.29, .024, .042), p, .006, R_)
        for i in range(4):
            cubo(o + R_ @ V(.040 + i*.070, -.0125, 0), (.030, .003, .040), b, 0, R_ @ rot(0, 28, 0))
    regua(.082, 0); regua(.135, -20)
    esfera((-.130, -.016, .100), .014, m('#EE6B4E'))


def escudo():
    def forma(e, y, esp):
        def f(X, Y, Z):
            x, z = np.abs(X), Z
            topo = z - .125*e
            lado = x - .118*e
            baixo = (np.sqrt((x + .10*e)**2 + (z - .02*e)**2) - .218*e)
            corpo_ = np.where(z > .02*e, np.maximum(lado, topo), baixo)
            return np.maximum(corpo_, np.abs(Y - y) - esp)
        return Forma(f, (-.13, y - esp, -.20), (.13, y + esp, .14))
    a = Bloco((-.16, -.06, -.23), (.16, .06, .17), .0055); a.soma(forma(1, 0, .022)); a.malha('e1', m('#E8D9A8', .25, metal=.55))
    b = Bloco((-.16, -.06, -.23), (.16, .06, .17), .0055); b.soma(forma(.83, -.018, .012)); b.malha('e2', m('#2F7A56', .3, verniz=.7))
    marca_ok((0, -.038, .012), .125, m('#FFFFFF', .3), .013)


def chave():
    o = m('#F0B73A', .16, metal=.95, verniz=.6)
    b = Bloco((-.12, -.05, -.20), (.12, .05, .20), .0055)
    b.soma(anel((0, 0, .100), .058, .021, rot(90, 0, 0))).soma(cone((0, 0, .040), (0, 0, -.160), .019, .017), .012)
    b.soma(elipse((0, 0, .032), (.032, .026, .016)), .006).soma(caixa((.040, 0, -.140), (.036, .014, .015), .005), .004).soma(caixa((.032, 0, -.092), (.028, .014, .013), .005), .004)
    b.malha('chave', o)


def regua():
    v = m('#F2B63C', .3, verniz=.7)
    cubo((.045, .004, 0), (.062, .014, .34), v, .005, rot(0, 14, 0))
    for i in range(12):
        R_ = rot(0, 14, 0); cubo(V(.045, -.0045, 0) + R_ @ V(-.020 + (.004 if i % 3 else 0), 0, -.150 + i*.0275), (.014 if i % 3 else .024, .003, .0045), m('#3B2A14', .6), 0, R_)
    pts = [(-.15, 0, -.13), (.085, 0, -.13), (-.15, 0, .10)]
    tubo(pts, .013, m('#4FA39A', .25, verniz=.8), True); tubo([(-.115, 0, -.095), (.005, 0, -.095), (-.115, 0, .020)], .006, m('#3B807A', .3), True)


def lanterna():
    b = Bloco((-.10, -.10, -.17), (.10, .10, .17), .0065)
    b.soma(cone((0, 0, -.13), (0, 0, .03), .036, .036)).soma(cone((0, 0, .05), (0, 0, .10), .044, .068), .02); b.malha('corpo', m('#E8742E', .35, verniz=.6))
    for z in (-.10, -.075, -.05):
        disco((0, 0, z), .0385, .010, m('#33302C', .5))
    disco((0, 0, .118), .070, .026, m('#33302C', .4)); disco((0, 0, .130), .058, .010, m('#FFF6C9', .2, brilho=5)); esfera((0, -.040, -.012), (.012, .008, .016), m(LIMA))


def planta_papel():
    a = m('#2E5FA8', .6, verniz=0); br = m('#EAF2FF', .5)
    cubo((0, .006, -.01), (.30, .008, .23), a, .002)
    for p in ([(-.12, 0, -.09), (-.12, 0, .07), (.04, 0, .07), (.04, 0, -.09)], [(.04, 0, .02), (.12, 0, .02), (.12, 0, -.09), (.04, 0, -.09)], [(-.12, 0, -.02), (-.05, 0, -.02)], [(-.01, 0, -.02), (.04, 0, -.02)]):
        tubo([(x, -.002, z) for x, _, z in p], .0035, br)
    tubo([(-.155, -.002, .115), (.155, -.002, .115)], .022, a); tubo([(-.157, -.002, .115), (-.150, -.002, .115)], .020, br); tubo([(.150, -.002, .115), (.157, -.002, .115)], .020, br)


def maquina():
    c, e = m('#7CC4B0', .32, verniz=.7), m('#25312B', .4)
    b = Bloco((-.19, -.17, -.14), (.19, .15, .10), .0075)
    b.soma(caixa((0, .03, -.045), (.150, .085, .060), .035)).soma(caixa((0, -.075, -.090), (.150, .070, .028), .022), .04); b.malha('corpo', c)
    tubo([(-.165, .045, .030), (.165, .045, .030)], .026, e)
    for s in (-1, 1):
        disco((s*.172, .045, .030), .030, .020, m('#F2B63C'), rot(0, 90, 0))
    cubo((0, .060, .090), (.180, .006, .15), m(PAPEL, .8, verniz=0), .001, rot(-10, 0, 0)); linhas(-.062, (.125, .100), (.12, .08), .047, '#7F8C7D')
    for j in range(3):
        for i in range(8 - j):
            disco((-.105 + i*.030 + j*.015, -.050 - j*.030, -.058 - j*.010), .0105, .012, m(CREME if (i + j) % 5 else '#EE6B4E', .4), rot(18, 0, 0), 16, .003)


def caneta():
    v = m('#E0413A', .25, verniz=.8)
    b = Bloco((-.05, -.05, -.19), (.05, .05, .19), .0055); b.soma(cone((0, 0, -.090), (0, 0, .110), .030, .027)).soma(bola((0, 0, .118), .024), .01); b.malha('c', v)
    disco((0, 0, -.012), .0325, .016, m('#F4F4EC', .4)); b2 = Bloco((-.04, -.04, -.19), (.04, .04, -.09), .0045); b2.soma(cone((0, 0, -.105), (0, 0, -.150), .025, .012)); b2.malha('p', m('#F4F4EC', .4))
    b3 = Bloco((-.03, -.03, -.20), (.03, .03, -.14), .0035); b3.soma(cone((0, 0, -.153), (0, 0, -.172), .0105, .006)); b3.malha('q', m('#B32620', .5)); cubo((0, -.034, .075), (.014, .010, .080), m('#B32620', .4), .004)


def leque():
    for i, c in enumerate(('#6B4FD8', '#3E7FE0', '#35A89A', '#8CC63F', '#F2C230', '#F28A2E', '#E5484D')):
        a = -48 + i*16; R_ = rot(0, a, 0); o = V(0, .018 - i*.007, -.125)
        cubo(o + R_ @ V(0, 0, .125), (.062, .005, .25), m('#FFFFFF', .5), .008, R_); cubo(o + R_ @ V(0, -.0032, .150), (.060, .003, .190), m(c, .4), .006, R_)
        cubo(o + R_ @ V(0, -.0045, .105), (.060, .002, .004), m('#FFFFFF', .5), 0, R_)
    disco((0, -.034, -.112), .016, .012, m('#2A2F2B', .4), FR)


def notebook_adesivo():
    cubo((0, .010, 0), (.31, .018, .215), m('#C7CEC8', .3, metal=.35), .014); disco((-.075, -.001, .035), .036, .003, m('#EE6B4E'), FR); disco((-.075, -.003, .035), .022, .003, m('#FFFFFF'), FR)
    cubo((.060, -.001, .045), (.085, .003, .040), m('#5F8FE0'), .010, rot(0, -8, 0)); cubo((.030, -.0015, -.045), (.055, .003, .055), m(LIMA), .012, rot(0, 14, 0)); disco((-.060, -.0015, -.050), .027, .003, m('#8E63C7'), FR, 6)
    tubo([(.088, -.003, -.030), (.105, -.003, -.055), (.090, -.003, -.055), (.108, -.003, -.082)], .0055, m('#F2B63C'))


def mesa_digital():
    cubo((0, .006, -.01), (.30, .018, .215), m('#28332C', .4), .016); cubo((.018, -.004, -.01), (.225, .005, .165), m('#EAF3E4', .5), .006)
    for i in range(4):
        cubo((-.122, -.0045, .050 - i*.040), (.018, .006, .024), m('#6B7A6E', .4), .004)
    tubo([tuple(p) for p in curva([(-.075, -.009, -.055), (-.02, -.009, .13), (.03, -.009, -.14), (.105, -.009, .040)], 24)], .0055, m('#3FA7C9', .4))
    for p in ((-.075, -.010, -.055), (.105, -.010, .040)):
        esfera(p, .011, m('#EE6B4E'))
    with Grupo() as g:
        b = Bloco((-.03, -.03, -.15), (.03, .03, .15), .005); b.soma(cone((0, 0, -.10), (0, 0, .12), .015, .012)).soma(cone((0, 0, -.10), (0, 0, -.135), .014, .003), .004); b.malha('caneta', m('#F4F4EC', .3))
    g.por((.125, -.055, .055), (24, 28, 0), .95)


def amostras():
    for i, (a, d) in enumerate(((13, -.05), (-3, 0), (-19, .05))):
        R_ = rot(0, a, 0); c = V(-d, -.020*i + .02, .0)
        cubo(c, (.185, .007, .245), m('#FFFFFF', .7, verniz=0), .003, R_)
        if i < 2:
            cubo(c + R_ @ V(0, -.0042, .02), (.160, .002, .175), m(('#EE6B4E', '#3E7FE0')[i], .5), .002, R_)
    R_, c = rot(0, -19, 0), V(-.05, -.0245, 0)
    for (x, z), cor in zip(((-.026, .045), (.026, .045), (0, .0)), ('#28A9D9', '#E0428F', '#F6D02F')):
        disco(c + R_ @ V(x, -.001 - abs(z)*.02, z), .042, .003, m(cor, .5, alfa=.88), R_ @ FR)
    for i, cor in enumerate(('#28A9D9', '#E0428F', '#F6D02F', '#22262A')):
        cubo(c + R_ @ V(-.045 + i*.030, -.001, -.085), (.024, .003, .024), m(cor, .5), 0, R_)


def folha_revisao():
    cubo((0, 0, 0), (.25, .005, .31), m('#FDFDF2', .8, verniz=0), .002)
    linhas(-.095, (.095, .060, .025, -.010, -.045, -.080), (.18, .15, .19, .12, .17, .10), -.004, '#7F8C7D', .010)
    cubo((.015, -.0035, .025), (.14, .002, .026), m(LIMA, .6), .002); marca_ok((.075, -.006, -.105), .060, m('#2F8A57', .4), .008)


def pasta_lima(brilho=.35):
    cubo((0, .010, .0), (.31, .012, .22), m(LIMA, .45, brilho=brilho), .012); cubo((-.090, .010, .122), (.115, .012, .040), m(LIMA, .45, brilho=brilho), .012)
    cubo((.004, .0, .010), (.285, .007, .205), m('#FFFFFF', .7, verniz=0), .002); cubo((0, -.010, -.014), (.31, .012, .195), m('#C6E62A', .45, brilho=brilho*.8), .012)
    disco((0, -.018, -.010), .030, .006, m(TINTA, .4), FR); disco((.012, -.0215, .000), .024, .005, m('#C6E62A', .45, brilho=brilho*.8), FR)


def notebook(aberto=True, luz=True, adesivos=False):
    """Notebook na mesa, com a tampa para a câmera. Origem no centro da base."""
    a, b = m('#E6EBDD', .32, metal=.15), m('#26352A', .45)
    cubo((0, 0, .010), (.44, .28, .020), a, .009); cubo((0, .020, .0205), (.390, .140, .003), b, .003)
    with Grupo() as g:
        cubo((0, 0, .155), (.44, .014, .31), a, .014)
        disco((0, -.0085, .160), .048, .004, m(LIMA if luz else '#A9B5A2', .35, brilho=3.0 if luz else 0), FR)
        disco((.021, -.0112, .176), .039, .004, a, FR)
        if adesivos:
            disco((-.140, -.0085, .225), .036, .003, m('#EE6B4E'), FR); cubo((.135, -.0085, .080), (.095, .003, .040), m('#5F8FE0'), .010, rot(0, -8, 0)); cubo((-.125, -.0085, .078), (.056, .003, .056), m('#F2B63C'), .012, rot(0, 14, 0))
        if luz:
            cubo((0, .0085, .158), (.405, .003, .265), m('#F0FFB8', .5, brilho=9), .004)
    g.por((0, -.133, .020), (-3, 0, 0) if aberto else (-90, 0, 0))
    if not aberto:
        for o in g.obs:
            o.matrix_world = Matrix.Translation((0, 0, .006)) @ o.matrix_world


OBJETOS = {
    'L01': mapa, 'L02': binoculos, 'L03': visor, 'L04': bloco_notas, 'L05': lupa, 'L06': cracha_azul, 'L07': pastas,
    'L08': lambda: prancheta(quadriculado=True), 'L09': tablet, 'L10': relatorios,
    'A01': tabuleiro, 'A02': lapis, 'A03': carimbo, 'A04': calendario, 'A05': microfone, 'A06': conversa, 'A07': telefone,
    'A08': claquete, 'A09': escudo, 'A10': chave,
    'S01': regua, 'S02': lanterna, 'S03': planta_papel, 'S04': maquina, 'S05': caneta, 'S06': leque, 'S07': notebook_adesivo,
    'S08': mesa_digital, 'S09': amostras, 'S10': lambda: prancheta(checks=True, cor='#2F7A56'),
    'D00': lambda: prancheta(checks=True, cor='#1B261E'),
}
