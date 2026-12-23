"""A maquete: três salas, duas bancadas de cinco lugares em cada, e um corredor na frente.

Unidades: 1 = largura de uma cabeça e pouco. X para a direita, Y para o fundo, Z para cima.
Estas medidas são exportadas para a interface em `cena.json`.
"""
import bpy
import numpy as np
from mathutils import Vector, Matrix, Euler
from escultor import *
from objetos import Grupo, texto, LIMA, PAPEL, TINTA, CREME, balao, marca_ok

ELEV = 40                     # inclinação da câmera, em graus
SALA_L, PAREDE = 6.80, .14    # largura interna e espessura
FUNDO, FRENTE = 5.75, -2.35   # parede do fundo e borda do corredor
ALT = 2.75
PASSO = 1.25                  # distância entre lugares
Y_FILA = (4.10, 1.52)         # fila de trás, fila da frente
Z_ASSENTO, Z_MESA = .45, .65
CENTROS = [-(SALA_L + PAREDE), 0.0, SALA_L + PAREDE]
SALAS = ['Leads', 'Abordagem', 'Planejamento & Site']
XMAX = 1.5*SALA_L + 2*PAREDE

m = mat


def lugar(sala, i):
    """Posição do lugar i (0 a 9) na sala. Os cinco primeiros ficam na fila de trás."""
    return V(CENTROS[sala] + (i % 5 - 2)*PASSO, Y_FILA[i//5], Z_ASSENTO)


def planta(x, y, z=0, e=1.0, tipo=0, sem=1):
    rng = np.random.default_rng(sem)
    vaso = Bloco((-.35, -.35, 0), (.35, .35, .55), .014)
    vaso.soma(cone((0, 0, .06), (0, 0, .32), .17, .23), 0).corta(caixa((0, 0, .60), (.6, .6, .22), .01), .01)
    with Grupo() as g:
        vaso.malha('vaso', m('#F7F4E3', .5) if tipo != 1 else m('#2C4030', .5)); disco((0, 0, .355), .19, .03, m('#4A3A2A', .9, verniz=0))
        b = Bloco((-.8, -.8, .25), (.8, .8, 1.75), .016)
        if tipo == 0:   # folhas largas
            for i in range(13):
                a = i*2.4; r = .26 + .28*rng.random(); h = .62 + .62*(1 - i/13)
                p = V(np.cos(a)*r, np.sin(a)*r, h)
                b.soma(cone((0, 0, .36), p*V(.8, .8, .92), .014, .012), .01)
                b.soma(elipse(p, (.155, .105, .028), rot(0, -34, np.degrees(a))), .012)
        elif tipo == 1:  # espada
            for i in range(11):
                a = i*2.4; r = .03 + .11*rng.random(); p = V(np.cos(a)*r, np.sin(a)*r, .34); q = V(np.cos(a)*(r + .10), np.sin(a)*(r + .10), .85 + .45*rng.random())
                b.soma(cone(p, (p + q)/2, .048, .046), .004).soma(cone((p + q)/2, q, .046, .008), .004)
        else:            # arbusto redondo
            for i in range(26):
                d = rng.normal(size=3); d /= np.linalg.norm(d); b.soma(bola(V(0, 0, .74) + d*.27, .15*rng.uniform(.75, 1.15)), .015)
        b.malha('folhas', m(('#4E8B4A', '#6FA24B', '#3F7A4E')[tipo], .55, verniz=.08))
    g.por((x, y, z), (0, 0, 0), e)


def moldura(x, z, w, h, cor, fundo, y=FUNDO - .06, esp=.05):
    """Quadro preso à parede do fundo."""
    cubo((x, y, z), (w + .12, .06, h + .12), m(cor, .5), .02); cubo((x, y - .028, z), (w, .03, h), m(fundo, .75, verniz=0), .004)


def papel(x, z, w, h, cor=PAPEL, giro=0, y=FUNDO - .115):
    cubo((x, y, z), (w, .008, h), m(cor, .8, verniz=0), .002, rot(0, giro, 0))


def risco(x, z, w, cor, y=FUNDO - .122, esp=.022):
    cubo((x + w/2, y, z), (w, .006, esp), m(cor, .7, verniz=0), .002)


# Objetos principais: (sala, id, centro x relativo à sala, centro z, largura, altura)
PRINCIPAIS = [
    (0, 'mapa', -1.62, 1.86, 2.70, 1.34), (0, 'fontes', 1.42, 1.86, 2.10, 1.34),
    (1, 'fones', -2.42, 1.84, 1.10, 1.20), (1, 'caixa', -.62, 1.84, 1.50, 1.24), (1, 'respostas', 1.72, 1.86, 2.40, 1.34),
    (2, 'ideias', -1.88, 1.86, 2.30, 1.34), (2, 'cores', .22, 1.84, 1.10, 1.24), (2, 'previa', 2.02, 1.88, 2.06, 1.30),
]


def objetos_parede():
    x0 = CENTROS[0]
    # ---- mapa do território
    cx, cz = x0 - 1.62, 1.86; moldura(cx, cz, 2.70, 1.34, '#8A5B38', '#BFDCD6')
    b = Bloco((cx - 1.34, FUNDO - .20, cz - .66), (cx + 1.34, FUNDO - .06, cz + .66), .014); y = FUNDO - .09
    for px, pz, r, s in ((-.75, .16, .42, .32), (-.45, -.12, .38, .34), (-.08, .05, .40, .36), (.30, .22, .36, .26), (.42, -.18, .40, .28), (.80, .02, .30, .30), (-.98, -.26, .20, .18), (.95, .40, .16, .12)):
        b.soma(elipse((cx + px, y, cz + pz), (r, .040, s)), .06)
    b.malha('terra', m('#9CC287', .8, verniz=0))
    c = Bloco((cx - 1.34, FUNDO - .20, cz - .66), (cx + 1.34, FUNDO - .06, cz + .66), .014)
    for px, pz, r, s in ((-.55, .05, .26, .18), (.38, .06, .30, .16), (-.05, .16, .16, .12)):
        c.soma(elipse((cx + px, y - .022, cz + pz), (r, .034, s)), .05)
    c.malha('relevo', m('#7FAE6B', .8, verniz=0))
    rio = [(cx + a, y - .058, cz + d) for a, d in ((-.90, .30), (-.60, .02), (-.30, -.04), (-.02, -.20), (.25, -.02), (.55, .04), (.86, -.12))]
    tubo([tuple(p) for i in range(len(rio) - 1) for p in curva([rio[i], (V(rio[i]) + V(rio[i+1]))/2 + V(0, 0, .03*(-1)**i), rio[i+1]], 6)], .011, m('#F4F6E6', .6))
    # ---- mural de fontes
    cx = x0 + 1.42; moldura(cx, cz, 2.10, 1.34, '#8A5B38', '#D2A878')
    pinos = []
    for i, (px, pz, w, h, c_, g) in enumerate(((-.76, .30, .40, .46, PAPEL, -4), (-.22, .36, .46, .34, '#FFFFFF', 3), (.34, .30, .34, .46, '#DDEBC9', -3), (.80, .32, .34, .40, PAPEL, 5), (-.66, -.30, .48, .36, '#FFFFFF', 4), (-.06, -.24, .38, .50, PAPEL, -5), (.48, -.32, .42, .34, '#F6E3B8', 3), (.86, -.24, .24, .32, '#FFFFFF', -4))):
        papel(cx + px, cz + pz, w, h, c_, g)
        if i % 3 == 0:
            cubo((cx + px, FUNDO - .121, cz + pz + h*.14), (w*.74, .006, h*.44), m(('#7FA68A', '#C98A6A', '#7C9BC4')[i//3 % 3], .7, verniz=0), .002, rot(0, g, 0))
            risco(cx + px - w*.34, cz + pz - h*.24, w*.60, '#8E9A86'); risco(cx + px - w*.34, cz + pz - h*.36, w*.42, '#8E9A86')
        else:
            for k in range(3):
                risco(cx + px - w*.34, cz + pz + h*(.18 - .17*k), w*(.66, .52, .60)[k], '#8E9A86')
        p = V(cx + px, FUNDO - .14, cz + pz + h*.42); esfera(p, .028, m('#F0604D' if i % 2 else LIMA, .3, verniz=.6)); pinos.append(p)
    for a, d in ((0, 1), (1, 5), (5, 2), (2, 3), (4, 5)):
        tubo([pinos[a], (pinos[a] + pinos[d])/2 + V(0, 0, -.03), pinos[d]], .0065, m('#D8503F', .6))

    x0 = CENTROS[1]
    # ---- fones
    cx, cz = x0 - 2.42, 1.84; cubo((cx, FUNDO - .05, cz), (1.10, .06, 1.20), m('#C98F62', .55), .03)
    for px, pz, c_ in ((-.27, .26, '#33463A'), (.27, .26, '#EE6B4E'), (0, -.32, '#F1F4D7')):
        px += cx; pz += cz; cubo((px, FUNDO - .14, pz + .16), (.05, .16, .04), m('#6B4327', .5), .012)
        tubo([(px + np.cos(a)*.165, FUNDO - .19, pz - .02 + np.sin(a)*.20) for a in np.linspace(-.25, np.pi + .25, 26)], .020, m(c_, .35, verniz=.5))
        for s in (-1, 1):
            disco((px + s*.150, FUNDO - .19, pz - .085), .078, .085, m('#1E2A22' if c_ != '#33463A' else LIMA, .45), rot(0, 90, 0), 32, .016); disco((px + s*.185, FUNDO - .19, pz - .085), .060, .040, m(c_, .35, verniz=.5), rot(0, 90, 0), 32, .010)
    # ---- caixa de entrada: três bandejas
    cx = x0 - .62; cubo((cx, FUNDO - .05, cz), (1.50, .06, 1.24), m('#E9C9A0', .6), .03)
    for k, pz in enumerate((.36, -.04, -.44)):
        z = cz + pz; cubo((cx, FUNDO - .22, z - .10), (1.30, .30, .035), m('#C76B45', .5), .012); cubo((cx, FUNDO - .37, z - .03), (1.30, .035, .17), m('#D97C54', .5), .012)
        for s in (-1, 1):
            cubo((cx + s*.64, FUNDO - .22, z - .03), (.035, .30, .17), m('#D97C54', .5), .012)
        for i in range((4, 3, 2)[k]):
            px = cx - .42 + i*.29 + .06*k; a = (-6, 4, -3, 7)[i]; R_ = rot(-8, a, 0); p = V(px, FUNDO - .25 + .02*i, z + .085)
            cubo(p, (.34, .012, .235), m(PAPEL, .7, verniz=0), .004, R_)
            for s in (-1, 1):
                tubo([p + R_ @ V(s*.165, -.009, .110), p + R_ @ V(0, -.012, -.005)], .0055, m('#B9B99A', .7))
            if i == 0:
                disco(p + R_ @ V(0, -.014, .0), .030, .010, m('#D8503F', .4), R_ @ rot(90, 0, 0), 24)
    # ---- quadro de respostas
    cx, cz = x0 + 1.72, 1.86; moldura(cx, cz, 2.40, 1.34, '#2C4030', '#33493A')
    y = FUNDO - .11
    for px, pz, w, h, c_, l in ((-.62, .40, .90, .30, '#FFFFFF', -1), (.52, .22, .98, .34, '#CFE86A', 1), (-.58, -.06, .98, .30, '#FFFFFF', -1), (.60, -.30, .80, .28, '#CFE86A', 1), (-.76, -.46, .60, .24, '#F6E3B8', -1)):
        balao((cx + px, y, cz + pz), w, h, c_, 0, l)
        risco(cx + px - w*.40, cz + pz + h*.14, w*.74, '#5D6E5B', y - .020, .026); risco(cx + px - w*.40, cz + pz - h*.14, w*.50, '#5D6E5B', y - .020, .026)

    x0 = CENTROS[2]
    # ---- quadro de ideias
    cx, cz = x0 - 1.88, 1.86; moldura(cx, cz, 2.30, 1.34, '#C9D2CB', '#FCFDF6')
    y = FUNDO - .10; nota = lambda px, pz, c_, g=0, w=.30: (cubo((cx + px, y, cz + pz), (w, .012, .28), m(c_, .75, verniz=0), .004, rot(0, g, 0)), risco(cx + px - w*.32, cz + pz + .05, w*.60, '#5C6B5E', y - .010, .020), risco(cx + px - w*.32, cz + pz - .03, w*.40, '#5C6B5E', y - .010, .020))
    for px, pz, c_, g in ((-.86, .38, '#FFD98A', -3), (-.50, .40, '#FFD98A', 3), (-.86, .02, '#A9D8E8', 2), (-.50, -.02, '#F6B7C6', -4), (-.68, -.40, '#D6EE7A', 3), (.88, .40, '#F6B7C6', 4), (.88, -.38, '#A9D8E8', -3)):
        nota(px, pz, c_, g)
    tr = m('#3E7FA8', .5)
    for a, c_ in (((-.06, .34), 0), ((.44, .34), 1), ((.18, -.06), 2), ((.44, -.42), 3)):
        w, h = (.32, .22); p = [(cx + a[0] + dx*w/2, y - .004, cz + a[1] + dz*h/2) for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; tubo(p, .010, tr, True)
    for a, d in (((.11, .34), (.27, .34)), ((.02, .22), (.12, .06)), ((.42, .22), (.28, .06)), ((.24, -.18), (.36, -.30))):
        tubo([(cx + a[0], y - .004, cz + a[1]), (cx + d[0], y - .004, cz + d[1])], .009, tr)
    # ---- amostras de cor
    cx, cz = x0 + .22, 1.84; cubo((cx, FUNDO - .05, cz), (1.10, .06, 1.24), m('#FBFBF0', .6), .03)
    cores = (('#17324A', '#2E6A8E', '#6FB0C9', '#CFE8EE'), ('#5B2A3C', '#B0405B', '#E98A8C', '#F9D9D2'), ('#6B4A18', '#D08A2C', '#F3C05A', '#FBE9BD'), ('#1F4A34', '#3F8A58', '#9CC76A', '#E4F2B8'))
    for i, col in enumerate(cores):
        for j, c_ in enumerate(col):
            cubo((cx - .375 + i*.25, FUNDO - .095, cz + .42 - j*.28), (.215, .03, .245), m(c_, .45, verniz=.2), .012)
    # ---- monitor de prévia (a tela é preenchida pela interface)
    cx, cz = x0 + 2.02, 1.88; cubo((cx, FUNDO - .09, cz), (2.06, .10, 1.30), m('#141C16', .3, verniz=.5), .045); cubo((cx, FUNDO - .145, cz + .015), (1.92, .012, 1.13), m('#202C23', .2, verniz=.8), .010)
    esfera((cx, FUNDO - .150, cz - .598), (.022, .008, .022), m(LIMA, .4, brilho=2))


def bancada(cx, y):
    """Mesa corrida para cinco lugares. `y` é a posição de quem senta."""
    w = 5*PASSO + .14; yc = y - .59
    cubo((cx, yc, Z_MESA - .030), (w, .72, .060), m('#2F4635', .42, verniz=.35), .022); cubo((cx, yc - .355, Z_MESA - .030), (w - .06, .020, .022), m(LIMA, .4), .006)
    cubo((cx, yc - .28, .34), (w - .24, .035, .46), m('#24362A', .55), .012)
    for s in (-1, 0, 1):
        cubo((cx + s*(w/2 - .10), yc + .02, .30), (.065, .54, .60), m('#1E2C22', .5), .016)
    for i in range(5):
        x = cx + (i - 2)*PASSO; b = Bloco((x - .40, y - .06, .25), (x + .40, y + .50, 1.25), .016)
        b.soma(caixa((x, y + .285, .84), (.285, .055, .26), .055, rot(-7, 0, 0))).soma(caixa((x, y + .02, .42), (.29, .26, .055), .05), .03); b.malha('cadeira', m('#D9DCC2', .6, verniz=.05))
        disco((x, y + .05, .20), .035, .34, m('#8B958A', .35, metal=.5)); disco((x, y + .05, .030), .24, .035, m('#6E7A70', .4, metal=.4))


def predio(tapetes=('#93AD80', '#D6AE8A', '#94B2B9'), paredes=('#EDF0D6', '#F6EAD6', '#E6EDE8')):
    larg = 2*XMAX
    cubo((0, (FUNDO + FRENTE)/2 + .04, -.16), (larg + .20, FUNDO - FRENTE + .30, .30), m('#DDE2BE', .7, verniz=0), .05)       # base da maquete
    cubo((0, (FUNDO + FRENTE)/2 + .04, -.335), (larg + .34, FUNDO - FRENTE + .44, .07), m('#26382B', .5), .03)
    cubo((0, FRENTE/2 + .02, .005), (larg, -FRENTE - .02, .03), m('#EDE9D3', .6, verniz=.08), .006)                            # corredor
    for i in range(1, 15):   # juntas do piso do corredor
        cubo((-XMAX + i*larg/15, FRENTE/2, .021), (.012, -FRENTE - .06, .003), m('#D8D3B8', .8, verniz=0), 0)
    for k, cx in enumerate(CENTROS):
        cubo((cx, FUNDO/2, .008), (SALA_L, FUNDO, .036), m('#F0EDDA', .65, verniz=0), .004)
        cubo((cx, FUNDO/2 - .02, .030), (SALA_L - .34, FUNDO - .62, .022), m(tapetes[k], .95, verniz=0), .010)
        esc = tuple('#%02X%02X%02X' % tuple(int(int(tapetes[k][a:a+2], 16)*.90) for a in (1, 3, 5)) for _ in range(1))[0]
        if k == 0:
            for i in range(1, 9):
                cubo((cx - SALA_L/2 + .17 + i*(SALA_L - .34)/9, FUNDO/2 - .02, .0425), (.016, FUNDO - .66, .002), m(esc, .95, verniz=0), 0)
            for i in range(1, 7):
                cubo((cx, .29 + i*(FUNDO - .62)/7, .0425), (SALA_L - .38, .016, .002), m(esc, .95, verniz=0), 0)
        elif k == 1:
            for i in range(26):
                cubo((cx - SALA_L/2 + .30 + i*.25, FUNDO/2 - .02, .0425), (.085, FUNDO - .66, .002), m(esc, .95, verniz=0), 0)
        else:
            for i in range(17):
                for j in range(13):
                    disco((cx - 3.0 + i*.375, .58 + j*.385, .0415), .030, .003, m(esc, .95, verniz=0), None, 12, 0)
        cubo((cx, FUNDO + PAREDE/2, ALT/2), (SALA_L + PAREDE, PAREDE, ALT), m(paredes[k], .75, verniz=0), .012)
        cubo((cx, FUNDO - .012, .46), (SALA_L, .03, .92), m(tapetes[k], .7, verniz=0), .004); cubo((cx, FUNDO - .024, .935), (SALA_L, .05, .05), m('#FBFBEE', .5), .010); cubo((cx, FUNDO - .024, .06), (SALA_L, .05, .12), m('#FBFBEE', .5), .010)
        cubo((cx, FUNDO + PAREDE/2, ALT + .025), (SALA_L + PAREDE, PAREDE + .05, .05), m('#2F4635', .5), .012)
        # mureta de vidro da frente, com porta no meio
        for s in (-1, 1):
            w = SALA_L/2 - .85; x = cx + s*(.85 + w/2)
            cubo((x, .03, .24), (w, .035, .40), m('#D6EBDD', .08, verniz=1, alfa=.42), .008); cubo((x, .03, .455), (w, .06, .035), m('#2F4635', .5), .010); cubo((cx + s*.85, .03, .26), (.07, .08, .50), m('#2F4635', .5), .012)
    for x in (-XMAX + PAREDE/2, -(SALA_L + PAREDE)/2, (SALA_L + PAREDE)/2, XMAX - PAREDE/2):
        cubo((x, FUNDO/2, .56), (PAREDE, FUNDO, 1.12), m('#F6F5E4', .7, verniz=0), .012); cubo((x, FUNDO/2, 1.13), (PAREDE + .04, FUNDO + .02, .045), m('#2F4635', .5), .012)
    # trilha lima: por onde a pasta caminha
    t_ = m(LIMA, .5, brilho=.12)
    cubo((0, -1.16, .0235), (2*CENTROS[2] + .06, .060, .008), t_, .003)
    for cx in CENTROS:
        cubo((cx, -.56, .0235), (.060, 1.24, .008), t_, .003); cubo((cx, 1.42, .0445), (.060, 2.80, .006), t_, .002); disco((cx, -1.16, .026), .11, .012, t_, None, 32, .003)
    # tapete do Diretor
    disco((0, -1.16, .028), .82, .024, m('#2F4635', .9, verniz=0), None, 64, .008); disco((0, -1.16, .040), .72, .008, m(LIMA, .6), None, 64, .002); disco((0, -1.16, .043), .685, .010, m('#2F4635', .9, verniz=0), None, 64, .002)


def mobilia():
    for cx in CENTROS:
        for y in Y_FILA:
            bancada(cx, y)
    a, b, c = CENTROS
    # Leads: luneta, estante, plantas
    planta(a + 3.02, 5.18, .04, .92, 0, 3); planta(a - 3.02, .52, .04, .74, 1, 5)
    # Abordagem
    planta(b + 3.06, 5.20, .04, .86, 1, 7); planta(b - 3.04, .50, .04, .70, 2, 2)
    # Site
    planta(c - 3.06, 5.18, .04, .90, 2, 9); planta(c + 3.04, .52, .04, .78, 0, 4)
    # Corredor: sofá, bebedouro, plantas, capacho
    s = Bloco((-1.2, -.6, 0), (1.2, .6, 1.0), .018)
    s.soma(caixa((0, 0, .26), (.92, .34, .16), .10)).soma(caixa((0, .28, .46), (.94, .12, .30), .10), .04)
    for k in (-1, 1):
        s.soma(caixa((k*.92, .02, .38), (.13, .36, .24), .11), .04)
    for x in (a - 1.9, c + 1.9):
        with Grupo() as g:
            s.malha('sofa', m('#5F8A5A' if x < 0 else '#4F7F8A', .8, verniz=.02))
        g.por((x, -.62, .03)); planta(x + (-1.45 if x < 0 else 1.45), -.62, .02, .84, 0 if x < 0 else 1, 12)
    for x, z in ((-2.75, 6), (2.75, 8)):
        planta(x, -.50, .02, .66, 2 if x < 0 else 0, z)
    x = a + 2.35; cubo((x, -.42, .46), (.40, .36, .88), m('#F7F6EA', .4, verniz=.3), .05); g_ = Bloco((x - .3, -.8, .85), (x + .3, 0, 1.55), .014); g_.soma(cone((x, -.42, 1.02), (x, -.42, 1.30), .165, .165)); g_.malha('galao', m('#A9DCEB', .08, verniz=1, alfa=.75)); cubo((x, -.615, .62), (.24, .04, .16), m('#2F4635', .4), .02)
    x = c - 2.30; cubo((x, -.42, .40), (.62, .40, .78), m('#8A5B38', .5), .02); cubo((x, -.42, .81), (.70, .46, .05), m('#A8744A', .45), .015)
    cubo((x - .12, -.42, .97), (.26, .24, .28), m('#C94F3F', .3, verniz=.6), .05); disco((x + .20, -.46, .885), .055, .10, m('#FFFFFF', .3, verniz=.5)); disco((x + .20, -.46, .936), .046, .006, m('#4A2E1E', .3))


def luz_do_dia():
    from render import mundo, sol
    mundo('#F7F7F0', .95); sol((.42, .62, -1.0), 2.6, 16, '#FFF8EC')


def luz_da_noite():
    from render import mundo, sol, area
    mundo('#21402F', .42); sol((.42, .62, -1.0), .30, 20, '#A9D9C9')
    for cx in CENTROS:
        area((cx, 3.0, 4.2), (cx, 2.8, 0), 3.4, 150, '#FFD9A0')
        area((cx, FUNDO - .9, 3.3), (cx, FUNDO, 1.7), 2.6, 46, '#FFE7BE')
    area((0, -1.2, 3.4), (0, -1.16, 0), 1.2, 70, '#D9FA38')


def monta():
    predio(); mobilia(); objetos_parede()


# ---------- projeção usada pela interface ----------
SEN, COS = np.sin(np.radians(ELEV)), np.cos(np.radians(ELEV))
def tela(p): return float(p[0]), float(p[1]*SEN + p[2]*COS)
