"""Elenco: 30 especialistas e o Diretor. Rosto, roupa, acessórios e poses."""
import bpy
import numpy as np
from mathutils import Matrix, Vector, Euler
from escultor import *
from cabelos import C, R, S, ESTILOS, bloco, barba, bigode, chapeu, mecha
from objetos import OBJETOS, Grupo, notebook, pasta_lima, folha_revisao, LIMA, texto

PELE = dict(porcelana='#F8D9C6', clara='#F3C6A8', rosada='#EFB596', media='#DDA279', morena='#BF8156', marrom='#93593A', escura='#6A3F2C')
PRETO, CASTANHO, CHOCOLATE, RUIVO, LOIRO, MEL, GRIS = '#1F1A1C', '#5A3523', '#3A231B', '#C6562A', '#E9BE6A', '#C98A3C', '#C9CBC9'

# roupa: (tipo, cor principal, cor 2, cor 3)
ELENCO = {
    'D00': dict(pele='clara', cabelo='topete', cor='#25211F', roupa=('blazer', '#2B332D', '#FBFBF1', LIMA), brinco=None, cordao=LIMA),
    # ---- Leads
    'L01': dict(pele='media', cabelo='trancas', cor=CHOCOLATE, chapeu=('explorador', '#C9A66B', '#7A4E31'), roupa=('jaqueta_campo', '#A7894F', '#EFE6C8', '#5FA37A'), cachecol='#D96A42'),
    'L02': dict(pele='morena', cabelo='cacheado', cor='#2A1D1A', chapeu=('bucket', '#55704A', '#33462F'), roupa=('colete', '#EDE7D2', '#55704A', '#F2B63C')),
    'L03': dict(pele='porcelana', cabelo='grisalho', cor=GRIS, bigode=GRIS, oculos=('redondo', '#8A5A2B'), roupa=('cardiga', '#FFFFFF', '#7E3442', '#22303A'), gravatinha='#E0A33A'),
    'L04': dict(pele='escura', cabelo='black', cor='#231815', roupa=('sueter', '#E9A62B', '#F7E3B4'), brinco='#F2C14E'),
    'L05': dict(pele='porcelana', cabelo='tigela', cor=RUIVO, sardas=True, oculos=('quadrado', '#2C4030'), roupa=('colete_tricot', '#FDFDF4', '#3F8A63', '#C9E08A')),
    'L06': dict(pele='rosada', cabelo='chanel', cor='#1B1A20', roupa=('blazer', '#2F5FB3', '#FFFFFF', None), cordao='#3E74D8', cracha='#3E74D8'),
    'L07': dict(pele='marrom', cabelo='raspado', cor='#201614', barba='#201614', roupa=('listrada', '#F3E9D2', '#E2674A')),
    'L08': dict(pele='escura', cabelo='turbante', cor='#7B4BB3', roupa=('sueter', '#1F8A84', '#F2B63C'), brinco='#F2C14E', argola=True),
    'L09': dict(pele='media', cabelo='repartido', cor='#231B1A', oculos=('fino', '#B9BFB6'), roupa=('camisa', '#A9CBEB', '#FFFFFF'), gravatinha='#24476E'),
    'L10': dict(pele='porcelana', cabelo='coques', cor=LOIRO, roupa=('cardiga', '#FCEBEE', '#D9567C', '#FFFFFF'), sardas=False),
    # ---- Abordagem
    'A01': dict(pele='marrom', cabelo='dreads', cor='#2B1C18', roupa=('blazer_gola', '#C89A62', '#23211F', None)),
    'A02': dict(pele='clara', cabelo='ondulado', cor='#A4512B', chapeu=('boina', '#A32F45', '#A32F45'), roupa=('listrada', '#FBFAF0', '#2B3550'), batom='#B8323F'),
    'A03': dict(pele='media', cabelo='undercut', cor='#2AA7B0', roupa=('avental', '#FFFFFF', '#41658F', '#D08A45')),
    'A04': dict(pele='morena', cabelo='volumoso', cor='#7A4322', chapeu=('faixa', '#FFB43A', '#FFB43A'), roupa=('sueter', '#F07C3A', '#FFD98A'), brinco='#F2C14E'),
    'A05': dict(pele='escura', cabelo='flattop', cor='#1C1514', fone=('#F4F1E4', '#8E63C7'), roupa=('moletom', '#7A4FC0', '#F4F1E4')),
    'A06': dict(pele='rosada', cabelo='coque', cor='#D8D6DB', oculos=('gato', '#1F6F6B'), roupa=('cardiga', '#F6EFE2', '#2F9A94', '#FFFFFF'), perolas=True, batom='#C2476B'),
    'A07': dict(pele='clara', cabelo='pixie', cor='#7A4A2C', headset='#49B45E', roupa=('camisa', '#7FB4E8', '#FFFFFF')),
    'A08': dict(pele='porcelana', cabelo='chanel_curto', cor='#EF5F96', roupa=('jaqueta', '#C93A35', '#23211F', '#EDEDE4')),
    'A09': dict(pele='rosada', cabelo=None, cor=RUIVO, barba=RUIVO, sobrancelha=RUIVO, roupa=('uniforme', '#2F5B47', '#E8D9A8')),
    'A10': dict(pele='clara', cabelo='longo', cor='#17151A', roupa=('blazer', '#2FA17C', '#FBF6E4', None), brinco='#F2C14E', batom='#C6424A'),
    # ---- Planejamento & Site
    'S01': dict(pele='morena', cabelo='ondulado_curto', cor='#231A18', bigode='#231A18', roupa=('colete_social', '#FDFDF6', '#5B7489', '#D96A42')),
    'S02': dict(pele='marrom', cabelo='rabo', cor='#17110F', roupa=('puffer', '#F28130', '#31343A')),
    'S03': dict(pele='rosada', cabelo='samurai', cor=CASTANHO, barba=CASTANHO, barba_curta=True, oculos=('redondo', '#1F2A3A'), roupa=('gola_alta', '#24365A', '#24365A')),
    'S04': dict(pele='porcelana', cabelo='trancas', cor='#D9692F', sardas=True, roupa=('jardineira', '#3F8460', '#FBF3DD', '#E9A62B')),
    'S05': dict(pele='escura', cabelo='raspado', cor='#F0DFA6', sobrancelha='#8A6A3A', roupa=('gola_alta', '#C6303A', '#C6303A'), brinco='#F2C14E', argola=True, batom='#8E1F2B'),
    'S06': dict(pele='media', cabelo='assimetrico', cor='#6A3FB5', roupa=('bicolor', '#F5C542', '#EF6FA0'), brinco='#35A89A'),
    'S07': dict(pele='clara', cabelo='franja_baguncada', cor=LOIRO, chapeu=('gorro', '#E8604C', '#F7E9D0'), roupa=('moletom', '#8C97A0', '#FFFFFF')),
    'S08': dict(pele='marrom', cabelo='puffs', cor='#1E1412', oculos=('grande', '#EF6B4E'), roupa=('jaqueta', '#47B8AE', '#FFFFFF', '#F4F1E4')),
    'S09': dict(pele='porcelana', cabelo='moicano', cor='#E8E6EF', sobrancelha='#8D8796', roupa=('xadrez', '#F6F3EA', '#2A2B31'), brinco='#C9CFC4'),
    'S10': dict(pele='morena', cabelo='longo', cor='#2B1B17', chapeu=('bone', '#EFF4E2', '#2E9E84'), roupa=('colete_obra', '#33434A', '#F2902F', '#F4F6C8')),
}


# ---------------- poses: cotovelo e punho de cada braço (esquerda da tela, direita da tela) ----------------
def poses(nome, d=.20):
    return {
        'retrato': dict(e=((-.355, -.03, .29), (-.255, -.20, .17)), d=((.350, -.07, .28), (.300, -.27, .40)), mao_d=True),
        'cruzado': dict(e=((-.36, -.05, .30), (-.10, -.27, .30)), d=((.36, -.05, .30), (.10, -.29, .27)), mao_d=False),
        'parado': dict(e=((-.375, -.10, .33), (-.185, -.37, d + .062)), d=((.375, -.10, .33), (.185, -.37, d + .062))),
        'digita1': dict(e=((-.40, -.08, .36), (-.150, -.36, d + .145)), d=((.385, -.12, .31), (.130, -.38, d + .065)), olhar=-7),
        'digita2': dict(e=((-.385, -.12, .31), (-.130, -.38, d + .065)), d=((.40, -.08, .36), (.150, -.36, d + .145)), olhar=-7),
        'revisa': dict(e=((-.38, -.12, .34), (-.165, -.40, d + .17)), d=((.38, -.12, .34), (.165, -.40, d + .17)), olhar=-9, inclina=(9, 0, 0)),
        'pasta': dict(e=((-.375, -.10, .33), (-.185, -.37, d + .062)), d=((.455, -.14, .40), (.500, -.36, .665)), inclina=(0, -5, 0)),
        # Diretor em pé
        'pe': dict(e=((-.36, -.02, .28), (-.235, -.24, .30)), d=((.355, -.02, .24), (.335, -.10, .02))),
        'pe_chama': dict(e=((-.36, -.02, .28), (-.235, -.24, .30)), d=((.43, -.04, .50), (.50, -.12, .78)), inclina=(0, -4, 0)),
        'pe_escreve': dict(e=((-.36, -.04, .29), (-.200, -.28, .28)), d=((.36, -.08, .30), (.060, -.33, .36)), olhar=-10, inclina=(8, 6, 0)),
    }[nome]


CORPO_LO, CORPO_HI = (-.68, -.56, -.20), (.68, .36, .98)


EM_PE = False


def corpo(pose, folga=0.0, passo=.0115):
    b = Bloco(CORPO_LO, CORPO_HI, passo)
    b.soma(cone((0, .02, -.24), (0, .02, .02), .244 + folga, .238 + folga)).soma(cone((0, .02, .02), (0, .02, .50), .238 + folga, .165 + folga), .02).soma(elipse((0, .02, .505), (.245 + folga, .150 + folga, .112 + folga)), .06)
    for s, k in ((-1, 'e'), (1, 'd')):
        cot, pun = V(pose[k][0]), V(pose[k][1])
        b.soma(cone((s*.195, .02, .505), cot, .090 + folga, .084 + folga), .035).soma(cone(cot, pun, .084 + folga, .070 + folga), .03)
    if EM_PE:
        b.corta(caixa((0, 0, -.255), (.6, .6, .25), .01), .02)
    return b


def cunha(topo, base, z1, z0, prof=.4):
    """Recorte em V na frente do peito."""
    def f(X, Y, Z):
        t = (Z - z0)/(z1 - z0)
        w = base + (topo - base)*t
        return np.maximum(np.maximum((np.abs(X) - w)*.9, np.maximum(z0 - Z, Z - z1)), np.maximum(Y + .0, -Y - prof))
    m_ = max(topo, base)
    return Forma(f, (-m_, -prof, z0), (m_, 0, z1))


def frente_y(z):
    return .02 - (.238 + (.165 - .238)*np.clip((z - .02)/.48, 0, 1))


def gola_camisa(cor, abre=.0):
    for s in (-1, 1):
        cubo((s*.060, -.128, .592), (.098, .018, .056), mat(cor, .6, verniz=.05), .008, rot(-26, s*24, s*30))


def roupa(spec, pose):
    t, c1, c2, *r = (*spec['roupa'], None)
    c3 = r[0] if r else None
    tec = lambda c: mat(c, .70, verniz=.03)
    b = corpo(pose)
    pescoco = (0, .015, .60)

    def anel_gola(cor, R_=.108, r_=.030, z=.592, ez=1.0):
        a = Bloco((-.3, -.3, .45), (.3, .35, .8), .010); a.soma(anel((0, .015, z), R_, r_, rot(-6, 0, 0), ez)); a.malha('gola', tec(cor))

    def punhos(cor, r_=.076):
        for k in ('e', 'd'):
            cot, pun = V(pose[k][0]), V(pose[k][1]); u = (pun - cot)/np.linalg.norm(pun - cot)
            p = Bloco(pun - .13, pun + .13, .010); p.soma(cone(pun - u*.030, pun + u*.002, r_ + .006, r_ + .002)); p.malha('punho', tec(cor))

    def botoes(xs, zs, cor, dy=.0, r_=.012):
        for z in zs:
            esfera((xs, frente_y(z) - .010 - dy, z), (r_, r_*.5, r_), mat(cor, .3))

    def gravata(cor, dy=.0):
        cubo((0, frente_y(.545) - .012 - dy, .548), (.056, .034, .046), tec(cor), .012, rot(-10, 0, 0))
        cam = b.camada(.026 + dy, caixa((0, -.2, .400), (.034, .2, .130), .01)); cam.malha('gravata', tec(cor))

    if t in ('blazer', 'blazer_gola'):
        b.malha('corpo', tec(c1))
        b.camada(.008, cunha(.118, .004, .64, .300)).malha('peito', tec(c2))
        esc = '#1D231F' if c1 == '#2B332D' else escurece(c1, .74)
        lap = b.camada(.020, cunha(.172, .040, .600, .285)); lap.corta(cunha(.112, -.004, .70, .300)); lap.malha('lapela', tec(esc))
        botoes(.0, (.262, .195), escurece(c1, .5), .004, .013)
        if t == 'blazer':
            gola_camisa(c2)
        else:
            g = Bloco((-.2, -.2, .5), (.2, .25, .8), .010); g.soma(cone((0, .015, .56), (0, .010, .655), .122, .112)); g.malha('gola', tec(c2))
        if c3:
            gravata(c3)
        cubo((-.115, frente_y(.42) + .018, .425), (.062, .012, .014), tec(c3 or c2), .003, rot(0, 0, 22))
    elif t in ('camisa', 'uniforme'):
        b.malha('corpo', tec(c1)); gola_camisa(c2 if t == 'camisa' else c1)
        b.camada(.008, caixa((0, -.2, .30), (.022, .2, .30), .004)).malha('vista', tec(escurece(c1, .93))); botoes(0, (.48, .39, .30, .21), '#FFFFFF' if t == 'camisa' else c2)
        if t == 'uniforme':
            for s in (-1, 1):
                b.camada(.018, caixa((s*.205, .02, .62), (.050, .10, .09), .02)).malha('dragona', tec(c2)); b.camada(.014, caixa((s*.115, -.2, .365), (.052, .2, .046), .01)).malha('bolso', tec(escurece(c1, .85)))
            esfera((-.115, frente_y(.46) - .000, .462), (.026, .010, .030), mat('#E8C35A', .2, metal=.8))
    elif t in ('sueter', 'bicolor'):
        if t == 'bicolor':
            b.malha('corpo', listrado(c1, c2, 1, 0, 0, 0)); anel_gola('#35A89A'); punhos('#35A89A')
        else:
            b.malha('corpo', tec(c1)); anel_gola(c2); punhos(c2)
    elif t in ('listrada',):
        b.malha('corpo', listrado(c1, c2, 62, 2, .6, .15)); anel_gola(c2, .110, .022)
    elif t == 'xadrez':
        b.malha('corpo', xadrez(c1, c2)); gola_camisa(c1); botoes(0, (.48, .39, .30, .21), '#FFFFFF')
    elif t == 'gola_alta':
        b.malha('corpo', tec(c1)); g = Bloco((-.2, -.2, .5), (.2, .25, .8), .010)
        g.soma(cone((0, .015, .56), (0, .008, .650), .124, .116)).soma(anel((0, .010, .655), .104, .026), .02); g.malha('gola', tec(clareia(c1, .10))); punhos(clareia(c1, .10))
    elif t == 'moletom':
        b.malha('corpo', tec(c1)); h = Bloco((-.40, -.32, .40), (.40, .42, .90), .011)
        h.soma(anel((0, .055, .600), .160, .070, rot(-20, 0, 0), 1.05)).soma(elipse((0, .19, .58), (.19, .10, .12)), .06); h.malha('capuz', tec(c1))
        for s in (-1, 1):
            tubo([(s*.052, -.148, .555), (s*.056, frente_y(.49) - .012, .49), (s*.060, frente_y(.38) - .014, .385)], .0095, tec(c2)); esfera((s*.060, frente_y(.38) - .014, .372), .014, tec(c2))
        b.camada(.014, caixa((0, -.2, .155), (.135, .2, .075), .03)).malha('bolso', tec(escurece(c1, .92))); punhos(escurece(c1, .88))
    elif t in ('jaqueta', 'jaqueta_campo'):
        b.malha('corpo', tec(c1)); b.camada(.008, cunha(.105, .030, .66, .10)).malha('dentro', tec(c2)); anel_gola(c3 if t == 'jaqueta' else escurece(c1, .82), .118, .034, .590, 1.15); punhos(c3 if t == 'jaqueta' else escurece(c1, .82))
        for s in (-1, 1):
            b.camada(.013, caixa((s*.130, -.2, .230 if t == 'jaqueta' else .350), (.050, .2, .012 if t == 'jaqueta' else .046), .006)).malha('bolso', tec(c3 if t == 'jaqueta' else escurece(c1, .85)))
    elif t == 'puffer':
        b.malha('corpo', tec(c1)); p = corpo(pose, -.012)
        for z in (.08, .20, .32, .44):
            p.soma(anel((0, .02, z), .198 - (z - .08)*.14, .064, None, 1.0), .018)
        for k, s in (('e', -1), ('d', 1)):
            a0, a1, a2 = V(s*.195, .02, .505), V(pose[k][0]), V(pose[k][1])
            for q in (.35, .85):
                p.soma(bola(a0*(1-q) + a1*q, .104), .018)
            for q in (.30, .72):
                p.soma(bola(a1*(1-q) + a2*q, .097), .018)
        p.malha('puffer', mat(c1, .38, verniz=.35)); anel_gola(c1, .128, .052, .600, 1.2); cubo((0, frente_y(.3) - .034, .31), (.018, .020, .46), mat(c2, .4), .006, rot(-8.5, 0, 0)); punhos(c2)
    elif t in ('colete', 'colete_obra', 'colete_social', 'colete_tricot'):
        b.malha('corpo', tec(c1))
        v = b.camada(.024, caixa((0, .02, .29), (.176 if t != 'colete_obra' else .19, .40, .335), .05)); v.corta(cunha(.100, .012, .72, .30 if t != 'colete_tricot' else .40), .01)
        if t in ('colete', 'colete_obra'):
            v.corta(caixa((0, -.2, .16), (.016, .2, .20), .004), .004)
        if t == 'colete_tricot':
            v.malha('colete', tec(c2)); bor = b.camada(.034, cunha(.125, .034, .600, .375)); bor.corta(cunha(.098, .008, .72, .40)); bor.malha('borda', tec(c3)); gola_camisa(c1)
        else:
            v.malha('colete', tec(c2))
        if t == 'colete':
            for s in (-1, 1):
                b.camada(.042, caixa((s*.104, -.2, .175), (.050, .2, .055), .012)).malha('bolso', tec(escurece(c2, .84))); b.camada(.046, caixa((s*.104, -.2, .222), (.054, .2, .014), .006)).malha('aba', tec(escurece(c2, .72))); b.camada(.040, caixa((s*.106, -.2, .375), (.042, .2, .040), .010)).malha('bolso2', tec(escurece(c2, .84)))
            anel_gola(c1, .106, .024)
        if t == 'colete_obra':
            for z in (.17, .33):
                b.camada(.032, caixa((0, .02, z), (.192, .4, .023), .004)).malha('faixa', mat(c3, .35, brilho=.12))
            for s in (-1, 1):
                b.camada(.032, caixa((s*.108, .02, .50), (.022, .4, .15), .004)).malha('faixa', mat(c3, .35, brilho=.12))
            anel_gola(c1, .106, .026)
        if t == 'colete_social':
            gola_camisa(c1); gravata(c3); botoes(0, (.27, .19, .11), '#E8D9A8', .024)
    elif t == 'cardiga':
        b.malha('corpo', tec(c1)); v = b.camada(.020, caixa((0, .0, .4), (.7, .6, .62), .02)); v.corta(cunha(.115, .020, .72, .24), .012); v.corta(caixa((0, -.2, .12), (.014, .2, .20), .004), .004); v.malha('cardiga', tec(c2))
        bor = b.camada(.030, cunha(.140, .046, .605, .215)); bor.corta(cunha(.113, .018, .72, .24)); bor.malha('borda', tec(escurece(c2, .82))); botoes(.030, (.19, .11), '#F2E4B8', .022); punhos(escurece(c2, .82), .092)
        if c1 != '#FFFFFF':
            anel_gola(c1, .104, .022)
        else:
            gola_camisa(c1)
    elif t == 'jardineira':
        b.malha('corpo', listrado(c2, c3, 62, 2, .6, .2)); anel_gola(c2, .108, .024)
        j = b.camada(.020, caixa((0, -.2, .265), (.132, .2, .125), .02), caixa((0, .0, .05), (.30, .5, .095), .02)); j.malha('peitoral', tec(c1))
        for s in (-1, 1):
            b.camada(.026, caixa((s*.118, .0, .49), (.027, .5, .155), .006, rot(0, s*6, 0))).malha('alca', tec(c1)); esfera((s*.106, frente_y(.355) - .020, .355), (.021, .010, .021), mat('#F2C14E', .2, metal=.7))
        b.camada(.032, caixa((0, -.2, .260), (.062, .2, .046), .012)).malha('bolso', tec(escurece(c1, .86)))
    elif t == 'avental':
        b.malha('corpo', tec(c1)); anel_gola(c1, .106, .022)
        b.camada(.022, caixa((0, -.2, .285), (.128, .2, .135), .03), caixa((0, -.10, .06), (.235, .4, .115), .03)).malha('avental', tec(c2))
        for s in (-1, 1):
            b.camada(.026, caixa((s*.100, .0, .50), (.018, .5, .135), .004, rot(0, s*-13, 0))).malha('alca', tec(c3))
        b.camada(.036, caixa((0, -.2, .175), (.105, .2, .050), .012)).malha('bolso', tec(escurece(c2, .84)))
    else:
        raise ValueError(t)
    return b


def _hex(c): return [int(c[i:i+2], 16) for i in (1, 3, 5)]
def escurece(c, k): return '#%02X%02X%02X' % tuple(int(x*k) for x in _hex(c))
def clareia(c, k): return '#%02X%02X%02X' % tuple(int(x + (255 - x)*k) for x in _hex(c))


def xadrez(c1, c2):
    mt = mat(c1, .7, verniz=.03, chave='xadrez' + c2)
    nt = mt.node_tree
    if 'xz' in nt.nodes:
        return mt
    g = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); s.name = 'xz'; nt.links.new(g.outputs['Object'], s.inputs[0])
    fat = []
    for eixo in (0, 2):
        a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = 40
        b = nt.nodes.new('ShaderNodeMath'); b.operation = 'SINE'; c = nt.nodes.new('ShaderNodeMath'); c.operation = 'GREATER_THAN'; c.inputs[1].default_value = .1
        nt.links.new(s.outputs[eixo], a.inputs[0]); nt.links.new(a.outputs[0], b.inputs[0]); nt.links.new(b.outputs[0], c.inputs[0]); fat.append(c)
    q = nt.nodes.new('ShaderNodeMath'); q.operation = 'ADD'; nt.links.new(fat[0].outputs[0], q.inputs[0]); nt.links.new(fat[1].outputs[0], q.inputs[1])
    h = nt.nodes.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; h.inputs[1].default_value = .5; nt.links.new(q.outputs[0], h.inputs[0])
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs['A'].default_value = linear(c1); x.inputs['B'].default_value = linear(c2)
    nt.links.new(h.outputs[0], x.inputs['Factor']); nt.links.new(x.outputs['Result'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return mt


OLHO_AZ, OLHO_EL = 21.5, -7


def rosto(spec, olhar=0, piscando=False):
    cor = PELE[spec['pele']]
    boch = [S(-37, -21, 1.0), S(37, -21, 1.0)]
    escuro = spec['pele'] in ('escura', 'marrom')
    pl = pele(cor, boch, '#B8402F' if escuro else '#F2705F', .30 if escuro else .36)
    b = Bloco((-.52, -.48, .56), (.52, .46, 1.44), .0105)
    b.soma(elipse(C, R)).soma(elipse(C + V(-.175, -.10, -.135), (.225, .235, .185)), .06).soma(elipse(C + V(.175, -.10, -.135), (.225, .235, .185)), .06)
    for s in (-1, 1):
        o = S(s*88, -6, 1.0); b.soma(elipse(o + V(s*.012, .0, 0), (.042, .062, .078), rot(0, 0, s*18)), .015); b.corta(elipse(o + V(s*.050, -.012, 0), (.022, .036, .050)), .012)
    b.soma(elipse(S(0, -14, 1.005), (.026, .020, .020)), .018)
    b.malha('cabeca', pl)
    if spec.get('sardas'):
        rng = np.random.default_rng(8)
        for s in (-1, 1):
            for _ in range(7):
                p = S(s*(30 + rng.uniform(-10, 10)), -17 + rng.uniform(-5, 6), 1.035); esfera(p, .0062, mat('#C9774B', .6))
    pr = mat('#171313', .08, verniz=1.0)
    for s in (-1, 1):
        az, el = s*OLHO_AZ, OLHO_EL + olhar*.55
        p = S(az, el, 1.0); n = V(np.sin(np.radians(az))/R[0], -np.cos(np.radians(az))/R[1], np.sin(np.radians(el))/R[2]); n /= np.linalg.norm(n)
        M_ = rot(0, 0, az)
        frente = p + n*(.020)
        if piscando or spec.get('_sorri'):
            arco = [frente + M_ @ V(x, -.004, -.014*(1 - (x/.040)**2) + .004) for x in np.linspace(-.040, .040, 9)]
            tubo(arco, .0078, pr)
        else:
            esfera(frente - n*.006, (.0335, .018, .0475 if not olhar else .043), pr, M_)
            esfera(frente + n*.0085 + M_ @ V(-.010, 0, .018), (.0082, .005, .0092), mat('#FFFFFF', .2, brilho=1.0))
        # sobrancelha
        cs = spec.get('sobrancelha') or (spec['cor'] if spec.get('cabelo') not in ('turbante', None) else '#241814')
        if spec.get('cabelo') in ('undercut', 'chanel_curto', 'assimetrico'):
            cs = '#3B2A2A'
        q = [S(s*(OLHO_AZ + d), 11.5 + h, 1.022) for d, h in ((-8.5, .5), (0, 2.6), (9, .2))]
        tubo(curva(q, 7), .0098, mat(cs, .6))
    if spec.get('batom'):
        bc = Bloco(S(0, -29, 1) - .07, S(0, -29, 1) + .07, .0045); c_ = S(0, -29.5, 1.03)
        bc.soma(elipse(c_ + V(-.012, 0, .003), (.021, .011, .0095))).soma(elipse(c_ + V(.012, 0, .003), (.021, .011, .0095)), .004).soma(elipse(c_ + V(0, 0, -.006), (.023, .011, .0095)), .004); bc.malha('boca', mat(spec['batom'], .3, verniz=.6))
    elif not spec.get('bigode'):
        tubo(curva([S(-6.0, -28, 1.036), S(0, -31.5, 1.042), S(6.0, -28, 1.036)], 9), .0068, mat('#5A2A22' if not escuro else '#2A1210', .5))


def oculos(tipo, cor):
    mt = mat(cor, .25, verniz=.6) if tipo != 'fino' else mat(cor, .2, metal=.85)
    r_ = dict(redondo=(.092, .092), quadrado=(.096, .076), fino=(.088, .070), gato=(.100, .074), grande=(.116, .108))[tipo]
    e = dict(redondo=.0125, quadrado=.0155, fino=.0075, gato=.0145, grande=.0150)[tipo]
    pts = {}
    for s in (-1, 1):
        az = s*(OLHO_AZ + .5); M_ = rot(0, 0, az*.80); c0 = S(az, OLHO_EL, 1.16)
        P = []
        for i in range(40):
            a = 2*np.pi*i/40; x, z = np.cos(a), np.sin(a)
            if tipo in ('quadrado', 'fino'):
                q = 3.6; k = (abs(x)**q + abs(z)**q)**(-1/q); x, z = x*k, z*k
            x, z = x*r_[0], z*r_[1]
            if tipo == 'gato' and x*s > 0 and z > 0:
                z += .040*(x*s/r_[0])**2; x += s*.014*(x*s/r_[0])**2
            P.append(c0 + M_ @ V(x, 0, z))
        tubo(P, e, mt, True); pts[s] = (c0, M_)
        fora = c0 + M_ @ V(s*r_[0], 0, .015); tubo([fora, (S(s*70, 0, 1.13)), S(s*92, 0, 1.08)], e*.8, mt)
    a, b = pts[-1][0] + pts[-1][1] @ V(r_[0], 0, .012), pts[1][0] + pts[1][1] @ V(-r_[0], 0, .012)
    tubo(curva([a, (a + b)/2 + V(0, -.004, .018), b], 7), e*.95, mt)


def fones(c1, c2, mic=False, cor=None):
    m1, m2 = mat(c1, .3, verniz=.5), mat(c2, .4, verniz=.3)
    rx, rz, y = (.485, .455, .01) if mic else (.555, .640, .02)
    P = [C + V(np.cos(a)*rx, y, np.sin(a)*rz) for a in np.linspace(-.06, np.pi + .06, 44)]
    tubo(P, .0165 if mic else .034, m1)
    for s in (-1, 1):
        c_ = C + V(s*(.468 if mic else .500), -.005, -.045); M_ = rot(0, 90, 0)
        q = .078 if mic else .140
        disco(c_, q, .062 if mic else .100, m2, M_, 40, .024); disco(c_ + V(s*(.034 if mic else .054), 0, 0), q*.62, .012, m1, M_, 40)
    if mic:
        a = C + V(-.48, -.05, -.08); tubo(curva([a, S(-62, -36, 1.24), S(-20, -33, 1.20)], 14), .0100, m1); esfera(S(-19, -33, 1.20), (.032, .024, .024), mat('#23302A', .5))


def cordao(cor, crach, b):
    al = b.camada(.036, caixa((-.062, -.2, .470), (.0135, .22, .150), .003, rot(0, -22, 0)), caixa((.062, -.2, .470), (.0135, .22, .150), .003, rot(0, 22, 0)))
    al.corta(caixa((0, .25, .5), (.6, .25, .6), .01)); al.malha('cordao', mat(cor, .55))
    y = frente_y(.285) - .046
    cubo((0, y, .325), (.034, .014, .026), mat('#C9CFC4', .25, metal=.7), .005); cubo((0, y - .002, .262), (.092, .014, .108), mat(crach, .4, verniz=.4), .012, rot(-6, 0, 0))
    if crach != LIMA:
        cubo((0, y - .012, .255), (.066, .004, .064), mat('#FFFFFF', .5), .006, rot(-6, 0, 0))


def boneco(ident, pose_nome='retrato', objeto_na_mao=True, d=.20):
    """Monta o boneco na origem. Devolve o grupo da cabeça e o do corpo."""
    global EM_PE
    EM_PE = pose_nome.startswith('pe')
    spec = ELENCO[ident]; p = poses(pose_nome.replace('_pisca', ''), d); pisca = pose_nome.endswith('_pisca')
    with Grupo() as cab:
        rosto(spec, p.get('olhar', 0), pisca)
        if spec.get('cabelo'):
            b = bloco()
            ESTILOS[spec['cabelo']](b)
            if spec.get('chapeu') and spec['chapeu'][0] != 'faixa':
                b.corta(caixa((0, 0, C[2] + .13 + .66), (.9, .9, .60), .02), .03) if spec['chapeu'][0] != 'boina' else b.corta(caixa((0, 0, C[2] + .20 + .62), (.9, .9, .60), .02), .03)
            tecido = spec['cabelo'] == 'turbante'
            fosco = spec['cabelo'] in ('raspado', 'black', 'puffs', 'flattop', 'dreads')
            b.malha('cabelo', mat(spec['cor'], .86 if fosco else .66 if tecido else .46, verniz=0 if fosco else .03 if tecido else .16))
        if spec.get('barba'):
            b = bloco((-.6, -.62, .40), (.6, .5, 1.35)); barba(b, not spec.get('barba_curta')); b.malha('barba', mat(spec['barba'], .5, verniz=.15))
        if spec.get('bigode') or (spec.get('barba')):
            b = bloco((-.4, -.62, .6), (.4, .1, 1.2), .0085); bigode(b, spec.get('bigode') == GRIS or ident == 'A09'); b.malha('bigode', mat(spec.get('bigode') or spec['barba'], .5, verniz=.2))
        if spec.get('chapeu'):
            for bl, mt in chapeu(*spec['chapeu']):
                bl.malha('chapeu', mt)
        if spec.get('oculos'):
            oculos(*spec['oculos'])
        if spec.get('fone'):
            fones(*spec['fone'])
        if spec.get('headset'):
            fones('#23302A', spec['headset'], True)
        if spec.get('brinco'):
            for s in (-1, 1):
                q = S(s*86, -24, 1.10)
                tubo([q + V(0, np.cos(a)*.0, 0) + V(np.sin(a)*.040, 0, np.cos(a)*.040 - .040) for a in np.linspace(0, 2*np.pi, 24)], .0085, mat(spec['brinco'], .2, metal=.9)) if spec.get('argola') else esfera(q, .020, mat(spec['brinco'], .2, metal=.85))
    ix, iy, iz = p.get('inclina', (0, 0, 0))
    if pose_nome not in ('retrato', 'cruzado', 'retrato_pisca'):
        ix -= 21
    if (ix, iy, iz) != (0, 0, 0):
        piv = Matrix.Translation((0, .02, .66)); mm = piv @ Euler([np.radians(a) for a in (ix, iy, iz)]).to_matrix().to_4x4() @ piv.inverted()
        for o in cab.obs:
            o.matrix_world = mm @ o.matrix_world
    with Grupo() as cor:
        pl = mat(PELE[spec['pele']], .46, sss=.12, verniz=.18)
        n_ = Bloco((-.15, -.15, .45), (.15, .2, .80), .010); n_.soma(cone((0, .015, .48), (0, .015, .76), .086, .092)); n_.malha('pescoco', pl)
        b = roupa(spec, p)
        for k in ('e', 'd'):
            cot, pun = V(p[k][0]), V(p[k][1]); u = (pun - cot)/np.linalg.norm(pun - cot); c_ = pun + u*.050
            m_ = Bloco(c_ - .13, c_ + .13, .0095); m_.soma(elipse(c_, (.064, .064, .060))).soma(bola(c_ + V(-.045 if k == 'd' else .045, -.020, .030), .025), .018); m_.malha('mao', pl)
        if spec.get('cachecol'):
            a = Bloco((-.32, -.36, .40), (.32, .34, .82), .010); a.soma(anel((0, .015, .600), .128, .058, rot(-8, 0, 0), 1.05)).soma(cone((.075, -.165, .565), (.100, -.215, .36), .055, .062), .02); a.malha('cachecol', mat(spec['cachecol'], .75, verniz=.02))
        if spec.get('gravatinha'):
            g = Bloco((-.16, -.26, .48), (.16, -.06, .66), .007); y = -.168
            g.soma(cone((-.012, y, .570), (-.068, y, .572), .018, .040)).soma(cone((.012, y, .570), (.068, y, .572), .018, .040)).soma(bola((0, y - .010, .570), .024), .006); g.malha('gravatinha', mat(spec['gravatinha'], .5))
        if spec.get('perolas'):
            for a in np.linspace(-62, 62, 13):
                r_ = np.radians(a); esfera((np.sin(r_)*.150, .015 - np.cos(r_)*.165, .560 - .030*np.cos(r_)), .0185, mat('#FBF6EA', .18, verniz=1))
        if not spec.get('cachecol') and spec['roupa'][0] not in ('puffer',):
            cordao(spec.get('cordao', '#DDE8B0' if spec['roupa'][1] == LIMA else LIMA), spec.get('cracha', LIMA), b)
    if pose_nome.startswith('pe'):
        with Grupo() as pernas:
            ca, sa = mat('#55635A', .7, verniz=.03), mat('#F4F4EC', .4, verniz=.4)
            q = Bloco((-.34, -.30, -.46), (.34, .32, .12), .010)
            q.soma(elipse((0, .02, .015), (.212, .175, .075)))
            for s in (-1, 1):
                q.soma(cone((s*.112, .02, -.02), (s*.122, .02, -.355), .104, .082), .012)
            q.malha('calca', ca)
            for s in (-1, 1):
                z = Bloco((s*.13 - .16, -.32, -.47), (s*.13 + .16, .20, -.28), .010); z.soma(elipse((s*.128, -.055, -.400), (.098, .165, .070))).corta(caixa((s*.128, -.05, -.56), (.3, .4, .11), .01), .01); z.malha('tenis', sa)
        cor.obs += pernas.obs
        cot, pun = V(p['e'][0]), V(p['e'][1]); u = (pun - cot)/np.linalg.norm(pun - cot); mao = pun + u*.05
        with Grupo() as ob:
            OBJETOS[ident]()
        ob.por(mao + V(.055, -.060, .070), (-20, -4, -12), 1.12)
    if objeto_na_mao and p.get('mao_d'):
        pun, cot = V(p['d'][1]), V(p['d'][0]); u = (pun - cot)/np.linalg.norm(pun - cot); mao = pun + u*.050
        with Grupo() as ob:
            OBJETOS[ident]()
        esc = {'S04': 1.02, 'A01': 1.05, 'A04': 1.05}.get(ident, 1.18)
        ob.por(mao + V(.035, -.115, .115), (-4, 6, 8), esc)
    return cab, cor
