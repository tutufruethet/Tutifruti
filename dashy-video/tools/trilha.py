"""Trilha original do filme, sintetizada e travada no relógio das cenas (120 BPM, 50 s).

uso: python tools/trilha.py    precisa de numpy, scipy, soundfile e ffmpeg
Arco: cinza quase mudo -> a cor abre a música (8 s) -> a noite filtra tudo (29 s) -> Tóquio é o drop (36 s)
      -> a aba nova esvazia (42 s) -> o logo resolve o acorde (46 s). Os segundos são os de src/tempo.ts.
"""
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
DUR = 50.0
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(27)
SAIDA = Path(__file__).resolve().parent.parent / "public" / "audio" / "trilha.mp3"


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def filtro(x, tipo, f, ordem=2):
    return sosfilt(butter(ordem, np.clip(np.asarray(f) / (SR / 2), 1e-5, 0.999), tipo, output="sos"), x, axis=-1)


def env(n, a, d, s, r, dur):
    """ADSR em segundos; devolve n amostras"""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    fim = np.clip(1 - (t - dur) / max(r, 1e-4), 0, 1)
    return e * np.where(t < dur, 1, fim**2)


def soma(bus, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0:
        x, i = x[..., -i:], 0
    f = min(bus.shape[-1], i + x.shape[-1])
    if f > i:
        bus[..., i:f] += x[..., : f - i] * g


def pan(x, p):
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.2


# ── instrumentos ──────────────────────────────────────────
def serra(f, n, fase=0.0, harm=24):
    """dente de serra somando só harmônicos abaixo de 9 kHz (sem aliasing)"""
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, min(harm, int(9000 / f)) + 1):
        x += np.sin(2 * np.pi * f * k * t + fase * k) / k
    return x * 0.6


def almofada(notas, dur, corte0, corte1, ataque=0.5):
    n = int((dur + 1.4) * SR)
    esq, dir_ = np.zeros(n), np.zeros(n)
    for m in notas:
        for j, (dt, p) in enumerate([(-0.11, -0.9), (-0.05, 0.6), (0.0, 0.0), (0.06, -0.5), (0.12, 0.9)]):
            v = serra(hz(m + dt), n, rng.uniform(0, 6.28), 16)
            a = (p + 1) * np.pi / 4
            esq += v * np.cos(a)
            dir_ += v * np.sin(a)
    x = np.stack([esq, dir_]) / (len(notas) * 2.6)
    # filtro que abre: mistura de duas versões, uma fechada e uma aberta
    mov = np.linspace(0, 1, n) ** 1.2
    x = filtro(x, "low", corte0) * (1 - mov) + filtro(x, "low", corte1) * mov
    return x * env(n, ataque, 9, 0.9, 1.3, dur)


def tecla(m, dur, forca=1.0, brilho=1.0):
    """piano elétrico FM: corpo 1:1 e uma ponta metálica curta 14:1"""
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    corpo = np.sin(2 * np.pi * f * t + 1.5 * forca * np.exp(-t * 3.2) * np.sin(2 * np.pi * f * t))
    ponta = np.sin(2 * np.pi * f * t + 0.5 * brilho * np.exp(-t * 26) * np.sin(2 * np.pi * f * 14 * t)) * np.exp(-t * 7)
    return (corpo * 0.75 + ponta * 0.35) * np.exp(-t * 1.5) * env(n, 0.004, 9, 1, 0.5, dur) * forca


def dedilha(m, forca=1.0, corte=3200):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = hz(m)
    x = serra(f, n, 0.0, 18) * 0.6 + np.sin(2 * np.pi * f * 2 * t) * 0.25
    aberto, fechado = filtro(x, "low", corte), filtro(x, "low", corte * 0.22)
    e = np.exp(-t * 22)
    return (aberto * e + fechado * (1 - e)) * np.exp(-t * 7.5) * np.minimum(1, t / 0.002) * forca


def bumbo(forca=1.0):
    n = int(0.34 * SR)
    t = np.arange(n) / SR
    fase = 2 * np.pi * (46 * t + (128 - 46) / 34 * (1 - np.exp(-t * 34)))
    x = np.sin(fase) * np.exp(-t * 9.5)
    x += filtro(rng.normal(size=n), "high", 2500) * np.exp(-t * 420) * 0.18
    return np.tanh(x * 1.5) * 0.75 * forca * np.minimum(1, t / 0.001) * np.clip((0.34 - t) / 0.03, 0, 1)


def palma(forca=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    r = rng.normal(size=(2, n))
    e = sum(np.where(t >= d, np.exp(-(t - d) * 190), 0) for d in (0, 0.011, 0.021)) * 0.5 + np.where(t >= 0.028, np.exp(-(t - 0.028) * 24), 0)
    return filtro(filtro(r, "high", 950), "low", 7200) * e * 0.30 * forca


def chimbal(forca=1.0, solta=60):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    return filtro(rng.normal(size=n), "high", 7800) * np.exp(-t * solta) * 0.17 * forca


def baixo(m, dur, forca=1.0):
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 2) + 0.10 * np.sin(2 * np.pi * 3 * f * t)
    return np.tanh(x * 1.15) * 0.55 * env(n, 0.008, 9, 1, 0.06, dur) * forca


def sobe(dur, f0, f1, g=1.0):
    """subida: ruído com filtro que abre + tom que escala"""
    n = int(dur * SR)
    k = np.linspace(0, 1, n)
    r = rng.normal(size=(2, n))
    blocos = 40
    out = np.zeros((2, n))
    jan = n // blocos
    for b in range(blocos + 1):
        i = max(0, b * jan - jan // 2)
        f = min(n, b * jan + jan)
        if f <= i:
            continue
        c = f0 * (f1 / f0) ** min(1, b / blocos)
        pe = filtro(filtro(r[:, i:f], "high", c * 0.6), "low", min(c * 1.8, 15000))
        out[:, i:f] += pe * np.hanning(f - i)
    tom = np.sin(2 * np.pi * np.cumsum(hz(50) * 2 ** (k * 1.0)) / SR) * 0.10 + np.sin(2 * np.pi * np.cumsum(hz(57) * 2 ** (k * 1.0)) / SR) * 0.08
    return (out * 0.34 + tom) * (k**2.3) * g


def impacto(g=1.0):
    n = int(2.6 * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (36 * t + 44 / 9 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.3)
    ar = filtro(rng.normal(size=(2, n)), "low", 5200) * np.exp(-t * 3.0) * 0.20
    return (np.tanh(sub * 1.4) * 0.62 + ar) * g


# ── harmonia (Ré maior): um acorde por compasso ───────────
G = ([55, 59, 62, 66], 31)
A = ([57, 61, 64, 66], 33)
Bm = ([54, 59, 62, 66], 35)
D = ([54, 57, 62, 64], 38)
Em = ([55, 59, 62, 64], 28)
As = ([57, 62, 64, 67], 33)
ACORDES = [
    (8, 2, G), (10, 2, A), (12, 2, Bm), (14, 2, G), (16, 2, D), (18, 2, A), (20, 2, Bm), (22, 2, G),
    (24, 2, Em), (26, 2, Bm), (28, 2, Em), (30, 2, Em), (32, 2, G), (34, 2, As), (36, 2, G), (38, 2, A), (40, 2, Bm),
    (42, 2, G), (44, 2, As), (46, 4, D),
]
DROP, NOITE, CASA, LOGO = 36.0, 29.0, 42.0, 46.0


def forca_em(t):
    """0 = respira, 1 = cheio"""
    if t < 8: return 0.0
    if t < 14: return 0.55
    if t < 24: return 0.85
    if t < NOITE: return 0.6
    if t < DROP: return 0.0
    if t < CASA - 0.45: return 1.0
    return 0.0


def main():
    pads, graves, notas, bat, efeitos = (np.zeros((2, N)) for _ in range(5))
    chutes = []

    # cinza: um ar grave que mal se ouve, depois a subida até a barra abrir
    ar = almofada([38, 45], 4.6, 160, 420, 2.2)
    soma(efeitos, ar, 3.0, 0.34)
    soma(efeitos, sobe(2.6, 260, 7000), 5.4, 0.5)
    soma(efeitos, impacto(0.95), 8.0)

    for t0, dur, (ac, raiz) in ACORDES:
        f = forca_em(t0 + 0.01)
        noite = t0 >= 28 and t0 < DROP
        c0, c1 = (420, 700) if noite else (900 + 900 * f, 1700 + 1900 * f)
        if t0 >= CASA: c0, c1 = 1200, 900
        if t0 == 34: c0, c1 = 600, 4200
        if t0 == 28: c0, c1 = 1700, 420
        soma(pads, almofada(ac, dur, c0, c1, 0.12 if t0 in (8, 36, 46) else 0.35), t0, 0.74 if not noite else 0.62)

        # piano elétrico: acorde no tempo 1 e uma resposta no contratempo
        for i, m in enumerate(ac):
            g = 0.13 if f > 0 else 0.17
            soma(notas, pan(tecla(m + 12, dur * 0.9, 0.9), -0.35 + 0.23 * i), t0 + i * 0.012, g)
            if f > 0.5: soma(notas, pan(tecla(m + 12, 0.5, 0.6), 0.3 - 0.2 * i), t0 + 1.25, g * 0.7)

        # grave
        if f > 0:
            for q, d_, v in [(0, 0.72, 1), (0.75, 0.2, 0.8), (1.0, 0.45, 0.9), (1.5, 0.22, 0.75), (1.75, 0.22, 0.85)]:
                soma(graves, pan(baixo(raiz + (12 if raiz < 31 else 0), d_, v), 0), t0 + q, 0.42 * (0.7 + 0.3 * f))
        elif t0 >= 30:
            soma(graves, pan(baixo(raiz + (12 if raiz < 31 else 0), dur * 0.96, 0.8), 0), t0, 0.30)

        # arpejo em semicolcheias, com acento que gira
        esc = [ac[0] + 24, ac[2] + 12, ac[1] + 24, ac[3] + 12, ac[2] + 24, ac[1] + 12, ac[3] + 24, ac[2] + 12]
        if f > 0 or t0 in (32, 34):
            passo = 0.125 if (f > 0.7 or t0 == 34) else 0.25
            q = 0.0
            i = 0
            while q < dur - 1e-6:
                t = t0 + q
                if DROP - 0.28 <= t < DROP: break
                if t0 == 28 and t >= NOITE: break
                vel = (1.0 if i % 4 == 0 else 0.62 if i % 2 == 0 else 0.42) * (0.9 + 0.2 * rng.random())
                corte = 1500 + 2600 * f if f > 0 else 700 + 2600 * max(0, (t - 32) / 4)
                soma(notas, pan(dedilha(esc[i % 8], vel, corte), 0.75 * np.sin(i * 1.9)), t, 0.115 + 0.075 * f)
                q += passo
                i += 1

    # bateria
    for b in range(int(DUR / BEAT)):
        t = b * BEAT
        f = forca_em(t + 0.01)
        if f == 0: continue
        compasso = (b % 4)
        if f > 0.7 or compasso in (0, 2) or (f > 0.5 and t >= 12):
            soma(bat, pan(bumbo(), 0), t, 0.78)
            chutes.append(t)
        if compasso in (1, 3) and t >= 12: soma(bat, palma(), t, 0.85 if f > 0.7 else 0.55)
        if t >= 11:
            soma(bat, pan(chimbal(1.0, 38), 0.25), t + 0.25, 0.8 * f)
            if f > 0.7:
                for s_, v in ((0.125, 0.42), (0.375, 0.5)):
                    soma(bat, pan(chimbal(v, 90), -0.3), t + s_ + 0.008, 0.9)
    # viradas
    for t in (13.5, 13.75, 17.75, 23.5, 23.625, 23.75, 23.875, 41.25, 41.375): soma(bat, palma(0.45), t, 0.6)
    # rufo que aperta até Tóquio e corta um instante antes
    t = 34.0
    while t < 35.7:
        k = (t - 34) / 1.7
        soma(bat, palma(0.18 + 0.5 * k), t, 0.62)
        t += 0.25 if t < 35 else 0.125
    soma(efeitos, sobe(2.62, 300, 9500), 33.1, 0.62)
    soma(efeitos, impacto(1.2), DROP)
    prato = filtro(rng.normal(size=(2, int(2.4 * SR))), "high", 4200) * np.exp(-np.arange(int(2.4 * SR)) / SR * 2.0)
    for t, g in ((8.0, 0.10), (14.0, 0.08), (24.0, 0.05), (DROP, 0.13)): soma(efeitos, prato, t, g)
    # pratos ao contrário puxando os cortes
    rev = prato[:, ::-1][:, -int(0.9 * SR):]
    for t, g in ((14.0, 0.07), (24.0, 0.055), (LOGO, 0.05)): soma(efeitos, rev, t - 0.9, g)
    soma(efeitos, impacto(0.7), LOGO)

    # ambiente: chuva fina em Tóquio e um sopro de noite antes dela
    n_ = int((CASA - DROP + 0.3) * SR)
    chuva = filtro(filtro(rng.normal(size=(2, n_)), "high", 1500), "low", 9000) * 0.030
    gotas = (rng.random((2, n_)) > 0.99965) * rng.random((2, n_))
    chuva += filtro(gotas, "band", [1800, 6000]) * 1.6
    k_ = np.arange(n_) / SR
    soma(efeitos, chuva * np.clip(k_ / 0.5, 0, 1) * np.clip((n_ / SR - k_) / 0.5, 0, 1), DROP, 1.0)

    # motivo do final: três notas que sobem quando o D fecha
    for t, m, v in ((42.0, 78, 0.6), (42.5, 81, 0.5), (43.0, 86, 0.6), (44.0, 85, 0.5), (44.5, 81, 0.45), (45.0, 76, 0.4), (46.0, 78, 0.7), (46.25, 81, 0.6), (46.5, 86, 0.75), (47.5, 90, 0.42), (48.5, 86, 0.3)):
        soma(notas, pan(tecla(m, 1.6, v, 1.6), 0.25 * np.sin(m)), t, 0.20)

    # sala: resposta ao impulso feita de ruído que decai
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    ri = rng.normal(size=(2, n)) * np.exp(-t * 2.9) * np.clip(t / 0.012, 0, 1)
    ri = filtro(filtro(ri, "low", 6200), "high", 260)
    ri /= np.sqrt((ri**2).sum(axis=1, keepdims=True))

    def sala(x, g):
        return np.stack([fftconvolve(x[c], ri[c])[:N] for c in (0, 1)]) * g

    # eco pontuado de lado a lado
    eco = np.zeros((2, N))
    d = int(0.375 * SR)
    fonte = filtro(notas, "high", 380)
    for i in range(1, 5):
        eco[:, d * i:] += fonte[::(-1 if i % 2 else 1), : N - d * i] * 0.36**i
    notas = notas + eco * 0.8

    # o bumbo abre espaço: pads, grave e notas cedem e voltam
    cede = np.ones(N)
    te = np.arange(int(0.36 * SR)) / SR
    curva = 1 - np.exp(-te * 11)
    for c in chutes:
        i = int(c * SR)
        f = min(N, i + len(curva))
        cede[i:f] = np.minimum(cede[i:f], curva[: f - i])
    pads *= 0.30 + 0.70 * cede
    graves *= 0.22 + 0.78 * cede
    notas_ = notas * (0.62 + 0.38 * cede)

    mix = pads * 0.60 + graves * 0.95 + notas_ * 1.15 + bat * 0.92 + efeitos * 0.85
    mix += sala(pads * 0.35 + notas_ * 0.85 + bat * np.array([[0.10], [0.10]]) + efeitos * 0.25, 0.30)

    # acabamento: tira o embolado, dá ar, cola e limita
    mix = filtro(mix, "high", 32)
    lama = filtro(filtro(mix, "low", 420), "high", 190)
    mix = mix - lama * 0.22 - filtro(mix, "low", 70) * 0.34           # sobra pouco subgrave: celular não toca
    mix = mix + filtro(mix, "high", 1100) * 0.75 + filtro(mix, "high", 5200) * 0.45
    silencio = np.ones(N)
    i, f = int((DROP - 0.26) * SR), int(DROP * SR)
    silencio[i:f] = np.linspace(1, 0.04, f - i) ** 2 + 0.02     # o ar some antes do drop
    mix *= silencio
    tt = np.arange(N) / SR
    mix *= np.clip((DUR - tt) / 1.6, 0, 1) ** 1.4
    pico = np.quantile(np.abs(mix), 0.9995)
    mix = np.tanh(mix / pico * 1.05) * 0.84
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as pasta:
        bruto = Path(pasta) / "trilha.wav"
        sf.write(bruto, mix.T.astype(np.float32), SR, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-c:a", "libmp3lame", "-b:a", "256k", str(SAIDA)], check=True)
    print("trilha", SAIDA.name, f"{DUR:.0f}s", "pico", round(float(np.abs(mix).max()), 3))


if __name__ == "__main__":
    main()
