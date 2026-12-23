"""Cabelos, chapéus e barbas. Cada estilo muda a silhueta, não só a cor."""
import numpy as np
from escultor import *

C = V(0, 0, 1.0)            # centro da cabeça
R = V(0.42, 0.375, 0.37)    # raios da cabeça


def S(az, el, k=1.0):
    """Ponto na superfície da cabeça. az 0 = frente, positivo = direita de quem vê."""
    a, e = np.radians(az), np.radians(el)
    return C + k*R*V(np.sin(a)*np.cos(e), -np.cos(a)*np.cos(e), np.sin(e))


def bloco(lo=(-0.86, -0.66, 0.24), hi=(0.86, 0.72, 1.98), passo=0.0100):
    return Bloco(lo, hi, passo)


def calota(bl, folga=0.045, testa=0.15, largura=0.375, nuca=-0.30, prof=0.36):
    """Base do cabelo: casca da cabeça com a abertura do rosto."""
    bl.soma(elipse(C + V(0, 0.018, 0.014), R + folga))
    alt = 0.44
    bl.corta(elipse(C + V(0, -0.45, testa - alt), (largura, prof, alt)), 0.035)
    bl.corta(caixa(C + V(0, 0, nuca - 0.30), (0.9, 0.9, 0.30), 0.02), 0.04)
    return bl


def mecha(bl, a, b, r0=0.06, r1=0.016, k0=1.0, k1=1.06, alto=1.14, barriga=0.012, funde=0.012, n=7):
    m = ((a[0]+b[0])/2, (a[1]+b[1])/2)
    return fita(bl, [S(*a, k0), S(*m, alto), S(*b, k1)], r0, r1, funde, n, barriga)


def fib(n, el_min=-90):
    """Direções espalhadas por igual na esfera."""
    out = []
    for i in range(n):
        z = 1 - 2*(i + 0.5)/n
        el = np.degrees(np.arcsin(z)); az = (i*137.508) % 360 - 180
        if el >= el_min:
            out.append((az, el))
    return out


def fora_do_rosto(az, el, linha=30, lado=68):
    return abs(az) > lado or el > linha + 0.10*abs(az)


# ---------------- estilos ----------------
def topete(bl):
    calota(bl, 0.022, 0.185, .37)
    for i, az in enumerate((94, 118, 144, 172, 200, 228, 256, 268)):
        mecha(bl, (az*.25, 84), (az, -8), .085, .022, 1.0, 1.06, 1.17, .018, .006)
    for az, el, r in [(-66, 12, .060), (-50, 25, .066)]:
        mecha(bl, (-30, 60), (az, el), r, .012, 1.0, 1.075, 1.17, .016, .005)
    for i, (az, el) in enumerate([(66, 6), (52, 17), (35, 24), (15, 29), (-6, 33)]):
        p = [S(-30 + i*3, 58 + i*3, 1.0), S(-16 + i*2, 60, 1.52 - i*.015), S(az*.72, el + 30, 1.44 - i*.01), S(az, el, 1.10)]
        fita(bl, p, .082, .011, .005, 11, .024)
    for az, el in [(-40, 70), (30, 80), (90, 66)]:
        mecha(bl, (-20, 66), (az*.8 + 40, el - 22), .085, .030, 1.02, 1.12, 1.36, .02, .006)


def pixie(bl):
    calota(bl, 0.020, 0.17)
    for i, az in enumerate(range(-66, 67, 19)):
        mecha(bl, (10, 74), (az, 19 + (i % 2)*8), .070, .009, 1.0, 1.11, 1.21, .016, .005)
    for i, az in enumerate(range(84, 278, 24)):
        mecha(bl, (az*.3, 80), (az, -8 - (i % 2)*8), .078, .012, 1.0, 1.12, 1.19, .014, .005)
    for az, el in [(-30, 60), (35, 64), (170, 60), (110, 62), (-110, 62)]:
        mecha(bl, (0, 86), (az, el), .06, .012, 1.05, 1.18, 1.16, .012)


def espetado(bl):
    calota(bl, 0.03, 0.17)
    for i, az in enumerate(range(-60, 61, 20)):
        bl.soma(cone(S(az*.8, 44, .97), S(az, 40 + (i % 2)*10, 1.36), .088, .010), .02)
    for i, az in enumerate(range(80, 281, 28)):
        bl.soma(cone(S(az, 38, .97), S(az, 34 + (i % 2)*12, 1.36), .095, .012), .02)
    for az, el in [(0, 78), (60, 68), (-60, 68), (150, 66), (-150, 66)]:
        bl.soma(cone(S(az, el, .97), S(az, el, 1.36), .09, .012), .02)


def cacheado(bl, r=.082, folga=1.06, linha=27, baixo=-20):
    calota(bl, 0.03, 0.15)
    rng = np.random.default_rng(7)
    for az, el in fib(130, baixo):
        if fora_do_rosto(az, el, linha):
            bl.soma(bola(S(az, el, folga + rng.uniform(-.02, .04)), r*rng.uniform(.82, 1.12)), .006)


def volumoso(bl):
    cacheado(bl, .088, 1.12, 29, -50)
    rng = np.random.default_rng(3)
    for az, el in fib(170, -58):
        if abs(az) > 62 or el > 45:
            bl.soma(bola(S(az, el, 1.27 + rng.uniform(-.03, .05)), .092*rng.uniform(.8, 1.15)), .006)


def black(bl):
    bl.soma(elipse(C + V(0, .05, .10), R + V(.17, .15, .19)))
    rng = np.random.default_rng(11)
    for az, el in fib(300, -42):
        d = V(np.sin(np.radians(az))*np.cos(np.radians(el)), -np.cos(np.radians(az))*np.cos(np.radians(el)), np.sin(np.radians(el)))
        bl.soma(bola(C + V(0, .05, .10) + (R + V(.17, .15, .19))*d*.985, .058*rng.uniform(.75, 1.25)), .030)
    bl.corta(elipse(C + V(0, -.48, -.27), (.365, .42, .44)), .03)
    bl.corta(caixa(C + V(0, 0, -.62), (.9, .9, .30), .02), .05)


def puffs(bl):
    calota(bl, 0.022, 0.17)
    rng = np.random.default_rng(5)
    for s in (-1, 1):
        c = C + V(s*.37, .05, .33)
        bl.soma(bola(c, .165))
        for az, el in fib(70):
            d = V(np.sin(np.radians(az))*np.cos(np.radians(el)), -np.cos(np.radians(az))*np.cos(np.radians(el)), np.sin(np.radians(el)))
            bl.soma(bola(c + d*.17, .044*rng.uniform(.75, 1.25)), .022)


def flattop(bl):
    calota(bl, 0.028, 0.17)
    b = Bloco(bl.lo, bl.lo + bl.passo*(np.array(bl.d.shape)-1), bl.passo)
    bl.soma(caixa(C + V(0, .03, .34), (.335, .30, .17), .07), .05)
    rng = np.random.default_rng(9)
    for i in range(130):
        x, y = rng.uniform(-.29, .29), rng.uniform(-.24, .30)
        bl.soma(bola(C + V(x, y, .495), .030*rng.uniform(.8, 1.2)), .010)


def raspado(bl):
    calota(bl, 0.016, 0.165, .37)


def repartido(bl):
    calota(bl, 0.035, 0.17)
    for i, (az, el) in enumerate([(2, 30), (24, 27), (46, 22), (66, 10)]):
        mecha(bl, (-32, 64), (az, el), .068, .022, 1.0, 1.05, 1.15, .012, .02)
    for az, el in [(-50, 26), (-68, 10)]:
        mecha(bl, (-36, 62), (az, el), .055, .02, 1.0, 1.045, 1.10, .008, .02)
    for az in range(90, 271, 26):
        mecha(bl, (az*.3, 80), (az, -10), .085, .045, 1.0, 1.035, 1.09, .01, .03)


def ondulado_curto(bl):
    calota(bl, 0.035, 0.16)
    for i, (az, el) in enumerate([(-58, 14), (-38, 26), (-16, 30), (8, 28), (30, 28), (50, 20), (68, 4)]):
        p = [S(6, 72, 1.0), S(az*.5 - 9, 60, 1.24), S(az*.8 + 10, 42, 1.20), S(az, el, 1.09)]
        fita(bl, p, .07, .022, .012, 9, .014)
    for i, az in enumerate(range(86, 275, 27)):
        p = [S(az*.2, 82, 1.0), S(az - 12, 50, 1.20), S(az + 12, 16, 1.16), S(az, -16, 1.10)]
        fita(bl, p, .085, .03, .012, 9, .014)


def tigela(bl):
    bl.soma(elipse(C + V(0, .01, .03), R + V(.075, .07, .07)))
    bl.corta(caixa(C + V(0, 0, -.40), (.9, .9, .47), .02), .03)
    bl.corta(elipse(C + V(0, -.60, -.10), (.40, .30, .20)), .03)
    for i in range(24):
        az = i*15 - 172
        el0 = 16 if abs(az) < 70 else 4
        mecha(bl, (az*.6, 78), (az, el0), .072, .050, 1.02, 1.115, 1.17, .008, .014)


def chanel(bl, fim=-46, franja=True, curva_dentro=.96, folga=1.13):
    calota(bl, 0.045, 0.19 if franja else .16)
    if franja:
        for az in range(-54, 55, 12):
            mecha(bl, (az*.55, 70), (az, 17), .062, .040, 1.02, 1.09, 1.15, .006, .014)
    for i, az in enumerate(range(66, 295, 15)):
        p = [S(az*.5 + 90*.0, 74, 1.0), S(az, 34, 1.20), S(az, -8, folga + .06), S(az, fim, curva_dentro + .12)]
        fita(bl, p, .082, .040, .012, 9, .012)


def chanel_curto(bl):
    chanel(bl, -34, True, .98, 1.10)


def assimetrico(bl):
    calota(bl, 0.045, 0.16)
    for i, (az, el) in enumerate([(-8, 26), (14, 20), (34, 10), (50, -6)]):
        mecha(bl, (-34, 64), (az, el), .080, .020, 1.0, 1.10, 1.24, .016)
    for i, az in enumerate(range(62, 150, 14)):
        p = [S(10, 80, 1.0), S(az, 36, 1.24), S(az, -10, 1.22), S(az, -54 + i*4, 1.16)]
        fita(bl, p, .085, .026, .012, 9, .012)
    for az in range(160, 300, 18):
        p = [S(az*.4, 78, 1.0), S(az, 36, 1.18), S(az, 0, 1.13), S(az, -26, 1.06)]
        fita(bl, p, .080, .030, .012, 8, .010)


def longo(bl, z=.42, parte=0, onda=0.0):
    calota(bl, 0.045, 0.15)
    for s in (-1, 1):
        for az, el in [(24, 30), (44, 16), (60, -2)]:
            mecha(bl, (parte, 72), (s*az, el), .074, .034, 1.0, 1.085, 1.16, .012, .02)
        for i, az in enumerate((74, 92, 112, 134)):
            fim = S(s*az, -20, 1.12); fim[2] = z + i*.015
            meio = S(s*az, -10, 1.24)
            fita(bl, [S(s*az*.5, 76, 1.0), S(s*az, 30, 1.24), meio + V(s*onda, 0, 0), fim + V(-s*onda*.5, -.02, 0)], .085, .040, .012, 11, .014)
    for az in range(150, 211, 15):
        fim = S(az, -20, 1.10); fim[2] = z
        fita(bl, [S(az*.4, 78, 1.0), S(az, 30, 1.2), S(az, -10, 1.22), fim], .09, .05, .02, 10, .014)


def ondulado(bl):
    longo(bl, .50, -18, .07)


def rabo(bl):
    calota(bl, 0.026, 0.155)
    for az, el in [(-50, 24), (-30, 32), (-10, 34), (10, 34), (30, 32), (50, 24), (66, 8), (-66, 8)]:
        mecha(bl, (150, 64), (az, el), .05, .040, 1.0, 1.02, 1.09, .004, .03)
    a = C + V(.12, .20, .42)
    bl.soma(elipse(a, (.09, .09, .075)), .02)
    for dx, dy, dz in [(.40, .20, -.10), (.46, .10, -.02), (.34, .26, -.14), (.40, .04, -.20)]:
        fita(bl, [a, a + V(.22, .06, .26), a + V(dx, dy*.4, .10), a + V(dx, dy*.3, dz - .22)], .070, .020, .012, 10, .038)


def coque(bl, alto=.44, r=.150):
    calota(bl, 0.030, 0.155)
    for az, el in [(-60, 12), (-42, 26), (-20, 33), (0, 35), (20, 33), (42, 26), (60, 12)]:
        mecha(bl, (0, 84), (az, el), .055, .042, 1.0, 1.03, 1.10, .006, .02)
    c = C + V(0, .03, alto)
    bl.soma(elipse(c, (r, r, r*.86)), .02)
    for i in range(7):
        a = i*51.4
        d = V(np.cos(np.radians(a)), np.sin(np.radians(a)), 0)
        fita(bl, [c + d*r*.9 + V(0, 0, -.05), c + d*r*1.02 + V(0, 0, .05), c + V(0, 0, r*.80) - d*.02], .045, .022, .012, 6, .008)


def samurai(bl):
    coque(bl, .40, .105)


def coques(bl):
    calota(bl, 0.032, 0.17)
    for az in range(-52, 53, 13):
        mecha(bl, (az*.5, 70), (az, 20), .056, .030, 1.02, 1.075, 1.12, .006, .014)
    for s in (-1, 1):
        c = C + V(s*.295, .02, .345)
        bl.soma(elipse(c, (.135, .125, .12)), .01)
        for i in range(6):
            a = np.radians(i*60)
            u, w = V(s*.62, -.1, .77), V(0, 1, .1)
            t = np.cross(u, w)
            d = np.cos(a)*w + np.sin(a)*t
            fita(bl, [c + d*.115, c + d*.125 + u*.05, c + u*.115 - d*.01], .036, .018, .012, 5, .006)
        fita(bl, [S(s*64, 12, 1.06), S(s*68, -14, 1.14), S(s*64, -34, 1.08)], .034, .008, .012, 7, .006)


def trancas(bl, frente=True):
    calota(bl, 0.040, 0.155)
    for s in (-1, 1):
        for az, el in [(20, 31), (40, 20), (58, 4)]:
            mecha(bl, (0, 72), (s*az, el), .070, .034, 1.0, 1.07, 1.13, .010, .018)
        a, b = S(s*82, -26, 1.12), V(s*.36, -.20, .40)
        for i in range(6):
            t = i/5
            p = a*(1-t) + b*t + V(s*.05*np.sin(np.pi*t), 0, 0)
            bl.soma(elipse(p + V((-1)**i*.016, 0, 0), (.070 - t*.018, .062 - t*.014, .062 - t*.010), rot(0, (-1)**i*24, 0)), .004)
        bl.soma(cone(b + V(0, 0, -.05), b + V(s*.01, -.01, -.13), .034, .046), .01)


def dreads(bl):
    calota(bl, 0.020, 0.165)
    rng = np.random.default_rng(2)
    def corda(pts, r):
        c = curva(pts, 15)
        for i in range(14):
            k = r*(1.0 + .16*np.sin(i*2.4)) * (1 - .25*(i/14))
            bl.soma(cone(c[i], c[i+1], k, k*.96), .004)
    for i, az in enumerate(range(66, 295, 19)):
        fim = S(az, -20, 1.30); fim[2] = .50 + rng.uniform(-.05, .06)
        corda([S(az*.5 + 90*(0 if az < 180 else 1), 72, 1.0), S(az, 40, 1.30), S(az, -6, 1.36), fim], .050)
    for i, az in enumerate(range(-54, 55, 18)):
        corda([S(180, 74, 1.12), S(az*.5, 72, 1.26), S(az, 50, 1.20), S(az, 27, 1.06)], .046)
    c = C + V(0, .10, .42)
    for i in range(7):
        a = np.radians(i*51 + 10)
        corda([c, c + V(np.cos(a)*.14, np.sin(a)*.12, .20), c + V(np.cos(a)*.30, np.sin(a)*.22, .12), c + V(np.cos(a)*.33, np.sin(a)*.25, -.06)], .044)


def moicano(bl):
    calota(bl, 0.014, 0.165)
    for i, el in enumerate((36, 50, 64, 78)):
        for s in (-1, 1):
            fita(bl, [S(s*14, el, 1.0), S(s*10, el + 5, 1.28), S(26, el - 6 + i*3, 1.42)], .078, .012, .014, 8, .014)
    for el in (78, 62, 46, 30, 12):
        for s in (-1, 1):
            fita(bl, [S(180 + s*14, el, 1.0), S(180 + s*8, el + 5, 1.26), S(180, el + 14, 1.38)], .082, .016, .014, 7, .014)


def undercut(bl):
    calota(bl, 0.014, 0.165)
    for i, (az, el) in enumerate([(-14, 32), (8, 24), (30, 16), (50, 4), (66, -10)]):
        mecha(bl, (-40, 60), (az, el), .080, .014, 1.0, 1.13, 1.32, .020)
    for az, el in [(84, -14), (100, -4), (120, 10), (150, 24)]:
        mecha(bl, (-60, 72), (az, el), .085, .020, 1.0, 1.12, 1.26, .018)


def grisalho(bl):
    bl.soma(elipse(C + V(0, .03, -.01), R + .05))
    bl.corta(elipse(C + V(0, -.06, .36), (.41, .52, .30)), .03)
    bl.corta(elipse(C + V(0, -.45, -.22), (.385, .36, .46)), .03)
    bl.corta(caixa(C + V(0, 0, -.60), (.9, .9, .30), .02), .04)
    rng = np.random.default_rng(4)
    for az, el in fib(150, -24):
        if abs(az) > 66 and el < 28:
            bl.soma(bola(S(az, el, 1.08), .062*rng.uniform(.85, 1.15)), .012)


def franja_baguncada(bl):
    calota(bl, 0.030, 0.14)
    for i, az in enumerate(range(-62, 63, 14)):
        mecha(bl, (az*.6 + 8, 56), (az + (i % 2)*6 - 3, 14 + (i % 3)*4), .062, .010, 1.0, 1.10, 1.14, .010)
    for az in range(80, 281, 20):
        mecha(bl, (az, 30), (az, -20 - (az % 3)*5), .070, .014, 1.0, 1.12, 1.12, .010)


def turbante(bl):
    """Turbante de tecido: faixas cruzadas e nó no alto."""
    calota(bl, 0.05, 0.13, .39)
    for i in range(5):
        s = 1 if i % 2 else -1
        fita(bl, [S(s*92, -2 + i*9, 1.04), S(s*40, 24 + i*9, 1.21), S(-s*30, 40 + i*7, 1.21), S(-s*92, 26 + i*10, 1.05)], .060, .060, .004, 14, .010)
    for i in range(5):
        fita(bl, [S(92, 6 + i*17, 1.05), S(180, 4 + i*18, 1.20), S(268, 6 + i*17, 1.05)], .078, .078, .004, 12, .01)
    c = C + V(.03, -.12, .47)
    for i, (dx, dz) in enumerate(((-.21, .10), (-.12, .20), (.02, .235), (.15, .19), (.23, .08))):
        fita(bl, [c + V(dx*.2, 0, 0), c + V(dx*.75, -.05, dz*.9), c + V(dx, .02, dz)], .058, .040, .004, 8, .026)
    bl.soma(elipse(c + V(0, -.055, .03), (.085, .060, .072)), .004)


ESTILOS = {k: v for k, v in globals().items() if callable(v) and k in (
    'topete pixie espetado cacheado volumoso black puffs flattop raspado repartido ondulado_curto tigela chanel chanel_curto '
    'assimetrico longo ondulado rabo coque samurai coques trancas dreads moicano undercut grisalho franja_baguncada turbante').split()}


# ---------------- barbas ----------------
def barba(bl, cheia=True):
    bl.soma(elipse(C + V(0, .01, -.02), R + .028))
    bl.corta(elipse(C + V(0, -.37, .115), (.345, .34, .350)), .025)
    bl.corta(caixa(C + V(0, 0, .235), (.9, .9, .30), .02), .04)
    bl.corta(caixa(C + V(0, .42, 0), (.9, .40, .9), .02), .04)
    if cheia:
        for az in range(-65, 66, 13):
            fita(bl, [S(az, -41 + abs(az)*.30, 1.0), S(az, -54 + abs(az)*.16, 1.15), S(az*.5, -76, 1.30 - abs(az)*.002)], .062, .016, .006, 8, .014)
    else:
        bl.corta(caixa(C + V(0, 0, -.60), (.9, .9, .26), .02), .03)


def bigode(bl, grande=True):
    q = 1.0 if grande else .72
    for s in (-1, 1):
        fita(bl, [S(s*1.5, -15, 1.02), S(s*12*q, -19, 1.09), S(s*24*q, -13, 1.05)], .036*q, .009, .006, 8, .010*q)


# ---------------- chapéus ----------------
def aba(raio_x, raio_y, z, esp=.018, frente=0.0, cai=.0):
    def f(X, Y, Z):
        x, y = X/raio_x, (Y - frente)/raio_y
        d = np.sqrt(x*x + y*y)
        zz = Z - (z - cai*np.maximum(d - .5, 0)**1.5)
        return np.maximum((d - 1)*min(raio_x, raio_y), np.abs(zz) - esp)*.7
    return Forma(f, (-raio_x, frente - raio_y, z - cai - esp*2), (raio_x, frente + raio_y, z + esp*2))


def chapeu(tipo, c1, c2):
    """Devolve lista de (bloco, material)."""
    m1, m2 = mat(c1, .72, verniz=.04), mat(c2, .62, verniz=.05)
    z0 = C[2] + .13
    if tipo == 'explorador':
        b = Bloco((-.72, -.72, 1.0), (.72, .72, 1.72), .012)
        b.soma(elipse((0, .02, z0 + .04), (.445, .405, .40)), 0).corta(caixa((0, 0, z0 - .30), (.9, .9, .31), .01), .01)
        b.soma(aba(.66, .62, z0 + .03, .016, 0, .10), .03)
        b.corta(fita_forma((-.02, -.2, z0 + .47), (.02, .22, z0 + .47), .055), .05)
        f = Bloco((-.5, -.5, 1.0), (.5, .5, 1.4), .012)
        f.soma(anel((0, .02, z0 + .075), .425, .034, None, 1.5)); f.corta(caixa((0, 0, z0 - .2), (.9, .9, .2), .01), 0)
        return [(b, m1), (f, m2)]
    if tipo == 'bucket':
        b = Bloco((-.72, -.72, .92), (.72, .72, 1.72), .012)
        b.soma(cone((0, .02, z0 - .02), (0, .02, z0 + .26), .455, .345), 0).corta(caixa((0, 0, z0 + .62), (.9, .9, .25), .02), .05)
        b.corta(caixa((0, 0, z0 - .34), (.9, .9, .33), .01), .01)
        b.soma(aba(.60, .57, z0 + .02, .018, 0, .19), .03)
        return [(b, m1)]
    if tipo == 'gorro':
        b = Bloco((-.6, -.6, .95), (.6, .6, 1.85), .012)
        b.soma(elipse((0, .03, z0 + .02), (.452, .415, .43)), 0).corta(caixa((0, 0, z0 - .30), (.9, .9, .31), .01), .01)
        d = Bloco((-.6, -.6, .95), (.6, .6, 1.5), .010)
        for i in range(40):
            a = np.radians(i*9)
            p = V(np.sin(a)*.440, -np.cos(a)*.402 + .02, 0)
            d.soma(cone(p + V(0, 0, z0 - .005), p*V(.985, .985, 1) + V(0, 0, z0 + .115), .040, .040), .008)
        e = Bloco((-.25, -.25, 1.4), (.25, .25, 1.9), .010)
        rng = np.random.default_rng(1)
        for az, el in fib(80):
            u = V(np.sin(np.radians(az))*np.cos(np.radians(el)), -np.cos(np.radians(az))*np.cos(np.radians(el)), np.sin(np.radians(el)))
            e.soma(bola(V(0, .03, z0 + .49) + u*.085, .034*rng.uniform(.8, 1.2)), .008)
        return [(b, m1), (d, m2), (e, m2)]
    if tipo in ('bone', 'bone_tras'):
        s = -1 if tipo == 'bone' else 1
        b = Bloco((-.62, -.95, .95), (.62, .95, 1.7), .012)
        b.soma(elipse((0, .02, z0), (.455, .415, .40)), 0).corta(caixa((0, 0, z0 - .30), (.9, .9, .31), .01), .01)
        a = Bloco((-.62, -.95, .95), (.62, .95, 1.5), .012)
        a.soma(aba(.33, .42, z0 + .035, .017, s*.44, .05), 0).corta(elipse((0, .02, z0), (.44, .40, .5)), .01)
        t = Bloco((-.1, -.1, 1.4), (.1, .1, 1.7), .010); t.soma(elipse((0, .02, z0 + .40), (.036, .036, .022)))
        return [(b, m1), (a, m2), (t, m2)]
    if tipo == 'boina':
        b = Bloco((-.75, -.65, 1.0), (.75, .7, 1.75), .012)
        b.soma(elipse((.085, .03, z0 + .185), (.535, .48, .165), rot(0, 9, 0)), 0)
        b.soma(elipse((0, .02, z0 + .105), (.435, .395, .115)), .05)
        b.soma(anel((0, .02, z0 + .030), .412, .030, None, 1.3), .02)
        b.soma(cone((.065, .03, z0 + .33), (.055, .03, z0 + .415), .020, .016), .015)
        return [(b, m1)]
    if tipo == 'faixa':
        b = Bloco((-.6, -.6, .95), (.6, .6, 1.6), .010)
        for i in range(48):
            a = i*7.5 - 180
            p, q = S(a, 34 - 10*np.cos(np.radians(a))*-1 - 14, 1.13), S(a + 7.5, 34 + 10*np.cos(np.radians(a + 7.5)) - 14, 1.13)
            b.soma(cone(p, q, .046, .046), .01)
        for s in (-1, 1):
            b.soma(elipse(S(28, 36, 1.42) + V(s*.115, -.02, -s*.030), (.120, .052, .080), rot(0, s*16 + 14, 10)), .01)
        b.soma(bola(S(28, 36, 1.46), .046), .006)
        return [(b, m1)]
    raise ValueError(tipo)


def fita_forma(a, b, r):
    return cone(a, b, r, r)
