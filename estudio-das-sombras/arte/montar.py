"""Monta os recursos finais a partir dos renders: folhas de quadros, retratos, cenário e `cena.json`.

  python montar.py <pasta dos renders> <pasta de saída>
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import cenario as ce, render as r

ent, sai = sys.argv[1], sys.argv[2]
so = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else {'mesas', 'diretor', 'retratos', 'cenario', 'capa', 'cena'}
os.makedirs(sai, exist_ok=True)
Q = r.QUADRO


def limpa_sombra(im, vazio, borda=14):
    """Tira o escurecimento que a própria mesa causa e esfuma a sombra nas bordas do quadro."""
    a = np.asarray(im.convert('RGBA')).astype(np.float32)/255
    if vazio is not None:
        a0 = np.clip(np.asarray(vazio.convert('RGBA')).astype(np.float32)[..., 3]/255, 0, .97)
        a[..., 3] = np.clip(1 - (1 - a[..., 3])/(1 - a0), 0, 1)
    h, w = a.shape[:2]
    x = np.minimum(np.arange(w), np.arange(w)[::-1]); y = np.minimum(np.arange(h), np.arange(h)[::-1])
    f = np.minimum(np.clip(x/borda, 0, 1)[None, :], np.clip(y/borda, 0, 1)[:, None])
    sombra = (a[..., :3].max(-1) < .10) & (a[..., 3] < .92)
    a[..., 3] = np.where(sombra, a[..., 3]*f, a[..., 3])
    a[..., 3] = np.where(a[..., 3] < .012, 0, a[..., 3])
    return Image.fromarray((a*255 + .5).astype(np.uint8), 'RGBA')


def folha(nomes, vazio=None):
    ims = [limpa_sombra(Image.open(f'{ent}/{n}.png'), vazio) for n in nomes]
    w, h = ims[0].size
    o = Image.new('RGBA', (w*len(ims), h))
    for i, im in enumerate(ims):
        o.paste(im, (i*w, 0))
    return o


if 'mesas' in so:
    v = Image.open(f'{ent}/mesas/vazio-parado.png')
    for l in 'LAS':
        for i in range(1, 11):
            d = f'{l}{i:02d}'
            folha([f'mesas/{d}-{q}' for q in r.QUADROS], v).save(f'{sai}/mesa-{d}.webp', quality=84, method=6, alpha_quality=90)
if 'diretor' in so:
    folha([f'mesas/D00-{q}' for q in ('pe', 'pe_pisca', 'pe_escreve', 'pe_chama')]).save(f'{sai}/mesa-D00.webp', quality=86, method=6)
if 'retratos' in so:
    for d in ['D00'] + [f'{l}{i:02d}' for l in 'LAS' for i in range(1, 11)]:
        im = Image.open(f'{ent}/retratos/{d}.png').convert('RGBA')
        im.save(f'{sai}/retrato-{d}.webp', quality=86, method=6)
if 'cenario' in so:
    for n in ('cenario', 'cenario-noite'):
        if os.path.exists(f'{ent}/{n}.png'):
            Image.open(f'{ent}/{n}.png').convert('RGBA').save(f'{sai}/{n}.webp', quality=84, method=6, alpha_quality=90)
if 'capa' in so:
    for n in ('capa', 'capa-celular'):
        if os.path.exists(f'{ent}/{n}.png'):
            Image.open(f'{ent}/{n}.png').convert('RGB').save(f'{sai}/{n}.webp', quality=82, method=6)
if 'cena' in so:
    x0, x1, v0, v1 = r.limites()
    px = lambda x, v: (round(x - x0, 4), round(v1 - v, 4))
    mesas = {(a['id'][0], a['mesa']): a['id'] for a in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catalogo', 'agentes.json'), encoding='utf8'))['agentes'] if a['id'] != 'D00'}
    c = dict(largura=round(x1 - x0, 4), altura=round(v1 - v0, 4), quadro=dict(l=Q['l'], a=Q['a'], n=len(r.QUADROS)), quadros=r.QUADROS,
             seno=round(float(ce.SEN), 5), cosseno=round(float(ce.COS), 5), salas=[], mesas=[], objetos=[])
    for s, cx in enumerate(ce.CENTROS):
        a, b = px(cx - ce.SALA_L/2, ce.tela((0, ce.FUNDO, ce.ALT))[1]), px(cx + ce.SALA_L/2, 0)
        c['salas'].append(dict(x=a[0], y=a[1], l=round(b[0] - a[0], 4), a=round(b[1] - a[1], 4), cx=px(cx, 0)[0], porta=px(cx, 0)[1]))
        for i in range(10):
            p = ce.lugar(s, i); base = p[1]*ce.SEN
            esq = px(p[0] - Q['l']/2, base + Q['base'] + Q['a']); tampo = px(0, ce.tela((0, p[1] - .59, ce.Z_MESA))[1])[1]; cab = px(0, ce.tela((0, p[1], ce.Z_ASSENTO + 1.0))[1])[1]
            c['mesas'].append(dict(id=mesas['LAS'[s], i+1], sala=s, fila=i//5, x=esq[0], y=esq[1], tampo=tampo, cabeca=cab))
    for s, n, dx, z, w, h in ce.PRINCIPAIS:
        q = px(ce.CENTROS[s] + dx - w/2, ce.tela((0, ce.FUNDO - .10, z + h/2))[1])
        c['objetos'].append(dict(id=n, sala=s, x=q[0], y=q[1], l=w, a=round(h*float(ce.COS), 4)))
    p = px(-Q['l']/2, ce.tela((0, -1.16, 0))[1] - .25 + Q['a'] + .12)
    c['diretor'] = dict(x=p[0], y=p[1], l=Q['l'], a=Q['a'] + .12, n=4, pe=px(0, ce.tela((0, -1.16, 0))[1])[1], cabeca=px(0, ce.tela((0, -1.16, ce.Z_ASSENTO + 1.0))[1])[1])
    c['trilha'] = dict(y=px(0, ce.tela((0, -1.16, 0))[1])[1], xs=[px(cx, 0)[0] for cx in ce.CENTROS])
    json.dump(c, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cliente', 'src', 'cena.json'), 'w'), ensure_ascii=False, indent=1)
print('montado', sorted(so))
