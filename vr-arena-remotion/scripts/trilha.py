"""Trilha original da VR Arena Janga (livre de direitos), sincronizada com o vídeo.
Uso: python3 scripts/trilha.py  ->  public/trilha.wav
120 BPM a 30 fps: 1 batida = 15 frames. Os tempos abaixo estão em FRAMES do vídeo.
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
FPS = 30
TOTAL = 780            # frames (igual ao TOTAL do VRArena.jsx)
DROP = 240             # logo aparece
BEAT = 15              # frames por batida
STEP = BEAT / 4        # semicolcheia em frames
rng = np.random.default_rng(7)

N = int(TOTAL / FPS * SR) + SR * 2
L = np.zeros(N); R = np.zeros(N)

def t(n): return np.arange(n) / SR
def at(frame): return int(frame / FPS * SR)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def add(sig, frame, gain=1.0, pan=0.0):
    i = at(frame); n = min(len(sig), N - i)
    if n <= 0: return
    L[i:i+n] += sig[:n] * gain * (1 - max(0, pan))
    R[i:i+n] += sig[:n] * gain * (1 + min(0, pan))

def note(n):  # nome -> Hz (A4 = 440)
    names = {"C":-9,"C#":-8,"D":-7,"D#":-6,"E":-5,"F":-4,"F#":-3,"G":-2,"G#":-1,"A":0,"A#":1,"B":2}
    return 440 * 2 ** ((names[n[:-1]] + (int(n[-1]) - 4) * 12) / 12)

# ---------- instrumentos ----------
def kick(muffled=False):
    d = 0.45; x = t(int(SR*d))
    f = 45 + 110 * np.exp(-x * 28)
    s = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x * 7)
    s[:200] += rng.normal(0, .5, 200) * np.linspace(1, 0, 200)   # click
    s = np.tanh(s * 2.2)
    return lp(s, 400) if muffled else s

def clap():
    d = 0.35; x = t(int(SR*d)); e = np.zeros_like(x)
    for o in (0, .011, .022): e += np.exp(-np.clip(x-o, 0, None)*60) * (x >= o)
    e += .4*np.exp(-x*14)
    return bp(rng.normal(0, 1, len(x)), 900, 5000) * e

def hat(open_=False):
    d = .25 if open_ else .05; x = t(int(SR*d))
    return hp(rng.normal(0, 1, len(x)), 7000) * np.exp(-x * (9 if open_ else 70))

def sub808(freq, dur, glide_from=None):
    x = t(int(SR*dur))
    f = np.full_like(x, freq)
    if glide_from: f = freq + (glide_from - freq) * np.exp(-x * 18)
    s = np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, x*400) * np.exp(-x * 1.6)
    s = np.tanh(s * 2.6)                       # saturação pra ouvir no celular
    rel = np.minimum(1, (dur - x) * 40)        # corta sem estalo
    return lp(s, 1800) * rel

def bell(freq, dur=.9):
    x = t(int(SR*dur))
    mod = np.sin(2*np.pi*freq*3.5*x) * 2.2 * np.exp(-x*6)
    return np.sin(2*np.pi*freq*x + mod) * np.exp(-x*4.5) * np.minimum(1, x*800)

def pad(freqs, dur):
    x = t(int(SR*dur)); s = np.zeros_like(x)
    for fq in freqs:
        for det in (-0.12, 0, 0.12):
            ph = rng.uniform(0, 1)
            s += 2 * ((x * fq * 2**(det/12) + ph) % 1) - 1   # serra desafinada
    env = np.minimum(1, x/.25) * np.minimum(1, (dur - x)/.3)
    return lp(s / (len(freqs)*3), 1400) * env

def riser(dur):
    x = t(int(SR*dur)); p = x / dur
    noise = rng.normal(0, 1, len(x))
    out = np.zeros_like(x)
    centers = np.geomspace(300, 9000, 9)            # bandas fixas, peso segue o centro que sobe
    c = np.log(300 + 8700 * p**2)
    for fc in centers:
        w = np.exp(-((c - np.log(fc)) ** 2) / 0.18)
        out += bp(noise, fc*.75, fc*1.3) * w
    tone = np.sin(2*np.pi*np.cumsum(200 + 1400*p**2)/SR) * .25
    return (out + tone) * p**1.6

def whoosh(dur=.5):
    x = t(int(SR*dur)); p = x/dur
    env = np.sin(np.pi * p) ** 2
    return bp(rng.normal(0, 1, len(x)), 500, 6000) * env

def impact():
    x = t(int(SR*1.8))
    boom = np.sin(2*np.pi*np.cumsum(30 + 90*np.exp(-x*10))/SR) * np.exp(-x*2.2)
    crack = lp(rng.normal(0, 1, len(x)), 5000) * np.exp(-x*9)
    return np.tanh((boom*1.4 + crack*.6) * 1.5)

def tick():
    x = t(int(SR*.08))
    return np.sin(2*np.pi*2400*x) * np.exp(-x*60) + hp(rng.normal(0,.3,len(x)), 4000)*np.exp(-x*90)

# reverb (envio)
def ir(seed):
    x = t(int(SR*1.9)); g = np.random.default_rng(seed)
    return lp(g.normal(0, 1, len(x)) * np.exp(-x*3.2), 6000) * .011
revL = np.zeros(N); revR = np.zeros(N)
def send(sig, frame, gain):
    i = at(frame); n = min(len(sig), N - i)
    revL[i:i+n] += sig[:n]*gain; revR[i:i+n] += sig[:n]*gain

# ---------- arranjo ----------
CHORDS = [("A2", ["A3","C4","E4"]), ("D2", ["D3","F3","A3"]), ("F2", ["F3","A3","C4"]), ("E2", ["E3","G#3","B3"])]
BAR = BEAT * 4
kicks = []

# Pad em todo o vídeo (acorde por compasso)
for b in range(TOTAL // BAR + 1):
    root, ch = CHORDS[b % 4]
    p = pad([note(n) for n in ch], BAR / FPS + .3)
    if b * BAR < DROP: p = lp(p, 700)          # abafado antes do drop
    add(p, b*BAR, .22); send(p, b*BAR, .4)

# Intro (0-120): batida abafada
for f in np.arange(0, 120, STEP):
    s = round((f % BAR) / STEP)
    if s in (0, 8, 10): add(kick(True), f, .7)
    if s % 2 == 0: add(hat(), f, .10, pan=.3 if s % 4 else -.3)
add(riser(2.0), 60, .25)

# "…e não ACHOU?": corta a batida; impacto no ACHOU
add(impact(), 150, .9); send(impact(), 150, .5)
add(bell(note("A3"), 1.5), 150, .3); send(bell(note("A3"), 1.5), 150, .6)

# Riser + rufada até o drop
add(riser((DROP - 165) / FPS), 165, .45)
for i, f in enumerate(np.arange(195, DROP, STEP)):
    vel = (i + 1) / ((DROP - 195) / STEP)
    add(clap(), f, .15 + .35*vel);
for f in np.arange(225, DROP, STEP/2):
    add(clap(), f, .35)

# DROP (240-720): batida completa
MELODY = ["A4","C5","E5","D5","C5","A4","G4","A4","E5","D5","C5","A4","C5","D5","E5","G5"]
M_STEPS = [0, 3, 6, 8, 10, 12, 14, 15, 16, 19, 22, 24, 26, 28, 30, 31]   # em semicolcheias (2 compassos)
BASS_STEPS = [(0, 1.2), (3, .3), (7, .7), (10, .5), (14, .4)]
END = 720
for bar_start in range(DROP, END, BAR):
    b = (bar_start // BAR) % 4
    root = note(CHORDS[b][0])
    for s in range(16):
        f = bar_start + s * STEP
        if s in (0, 7, 10): add(kick(), f, .95); kicks.append(f)
        if s in (4, 12): c = clap(); add(c, f, .55); send(c, f, .35)
        # hats em colcheia + rolagem no fim de cada 2 compassos
        if (bar_start // BAR) % 2 == 1 and s >= 12:
            for k in range(3): add(hat(), f + k*STEP/3, .16, pan=-.4 + .4*k)
        elif s % 2 == 0: add(hat(s == 14), f, .17 if s % 4 else .12, pan=.35 if s % 4 else -.25)
    for s, d in BASS_STEPS:
        glide = root * 2 if s == 7 else None
        add(sub808(root, d, glide), bar_start + s*STEP, .75)
    # melodia (sino) a cada 2 compassos
    if ((bar_start - DROP) // BAR) % 2 == 0:
        for n, s in zip(MELODY, M_STEPS):
            bl = bell(note(n)); f = bar_start + s*STEP
            add(bl, f, .16, pan=rng.uniform(-.4, .4)); send(bl, f, .5)

# Efeitos sincronizados com o vídeo
for cut in (195, 315, 435, 540, 645):
    add(whoosh(.55), cut - 10, .35, pan=-.5); add(whoosh(.55), cut - 8, .25, pan=.5)
for i in range(7):                            # dias da semana acendendo (Daily: 315 + 45 + i*7.5)
    add(tick(), 360 + i*7.5, .35, pan=-.6 + i*.2)
add(impact(), END, 1.0); send(impact(), END, .7)
add(bell(note("A4"), 2.5), END, .3); send(bell(note("A4"), 2.5), END, .8)
add(pad([note(n) for n in ["A3","C4","E4","A4"]], 2.2), END, .25)

# ---------- mix ----------
# sidechain: tudo exceto bateria abaixa no kick (aproximação: aplica no bus inteiro, leve)
duck = np.ones(N)
for f in kicks:
    i = at(f); n = min(int(SR*.22), N - i)
    duck[i:i+n] = np.minimum(duck[i:i+n], 1 - .35*np.exp(-np.arange(n)/SR*14))
L += fftconvolve(revL, ir(1))[:N]; R += fftconvolve(revR, ir(2))[:N]
L *= duck; R *= duck
mix = np.stack([hp(L, 28), hp(R, 28)], 1)
mix /= np.abs(mix).max()
mix = np.tanh(mix * 1.6) / np.tanh(1.6)   # limitador suave
mix = mix[:int(TOTAL / FPS * SR)]
fade = int(SR * .6); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix /= np.abs(mix).max() / 0.89
wavfile.write("public/trilha.wav", SR, (mix * 32767).astype(np.int16))
print("ok", mix.shape[0] / SR, "s")
