"""Dublagem do filme: voz feminina brasileira, clonada de uma referência desenhada por IA (não é a voz de ninguém).

gerar:   python tools/voz.py gerar <pasta> [sementes]     precisa de torch e qwen-tts (Qwen3-TTS Base, Apache-2.0)
tratar:  python tools/voz.py tratar <pasta-com-NN.wav>     precisa de numpy, scipy, soundfile, faster-whisper e ffmpeg

O texto de cada fala está em FALAS. "tratar" corta silêncio, equaliza, comprime, iguala o volume, grava
public/audio/voz/NN.mp3 e src/falas.json (duração e segundo de cada palavra), que é o relógio das cenas.
"""
import json
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
REF = RAIZ / "tools" / "voz-referencia.wav"
TEXTO_REF = "Bom dia, gente! No fim de semana, nada te cobra. Volte pra casa. No fim de semana, nada te cobra."
FALAS = {
    "01": "Você abre esta página trinta vezes por dia.",
    "02": "Ela nunca foi sua.",
    "03": "Até agora...",
    "04": "Essa é a nova Dashy.",
    "05": "Um dashboard lindo... feito em volta de você.",
    "06": "Qualquer wallpaper.",
    "07": "Qualquer visual.",
    "08": "Qualquer layout.",
    "09": "Do seu jeito.",
    "10": "Um clique... e o dia muda de forma.",
    "11": "No fim de semana, nada te cobra.",
    "12": "Fale com a sua IA.",
    "13": "Monta a minha viagem pro Japão!",
    "14": "E veja tudo aparecer.",
    "15": "Até como agradecer em japonês.",
    "16": "Abra uma nova aba.",
    "17": "Volte pra casa.",
    "18": "Dashy. Chega em janeiro.",
}


def gerar(pasta, sementes):
    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
    voz = m.create_voice_clone_prompt(ref_audio=str(REF), ref_text=TEXTO_REF, x_vector_only_mode=False)
    pasta.mkdir(parents=True, exist_ok=True)
    for s in sementes:
        torch.manual_seed(s)
        ondas, sr = m.generate_voice_clone(text=list(FALAS.values()), language=["Portuguese"] * len(FALAS), voice_clone_prompt=voz)
        for n, x in zip(FALAS, ondas):
            sf.write(pasta / f"{n}-{s}.wav", x, sr)


def tratar(pasta):
    import numpy as np
    import soundfile as sf
    from faster_whisper import WhisperModel
    from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

    SR = 48000
    rng = np.random.default_rng(3)
    f = lambda x, t, c, o=2: sosfilt(butter(o, np.asarray(c) / (SR / 2), t, output="sos"), x)
    n = int(0.5 * SR)
    sala = rng.normal(size=n) * np.exp(-np.arange(n) / SR * 13)
    sala = f(f(sala, "high", 350), "low", 5200)
    sala /= np.sqrt((sala**2).sum())
    ouvido = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
    saida = RAIZ / "public" / "audio" / "voz"
    saida.mkdir(parents=True, exist_ok=True)
    falas = {}
    for id_, texto in FALAS.items():
        x, sr = sf.read(pasta / f"{id_}.wav")
        x = x if x.ndim == 1 else x.mean(axis=1)
        x = resample_poly(x, SR, sr)
        x = f(x, "high", 75)
        # corta o silêncio, deixando respirar 20 ms antes e 90 ms depois
        e = np.sqrt(np.convolve(x**2, np.ones(480) / 480, "same"))
        v = np.where(e > e.max() * 0.045)[0]
        x = x[max(0, v[0] - int(0.02 * SR)) : v[-1] + int(0.09 * SR)]
        # calor embaixo, menos caixa no meio, presença em cima
        x = x + f(x, "band", [120, 240]) * 0.16 - f(x, "band", [300, 520]) * 0.16 + f(x, "band", [2600, 5200]) * 0.20
        s = f(x, "band", [5500, 9500])  # segura os esses
        es = np.sqrt(np.convolve(s**2, np.ones(240) / 240, "same"))
        lim_s = np.quantile(es, 0.93)
        x = x - s * np.clip(1 - lim_s / (es + 1e-9), 0, 1) * 0.6
        # compressor 3:1 com ataque de 5 ms e soltura de 90 ms
        env, a, r, alvo = 0.0, np.exp(-1 / (0.005 * SR)), np.exp(-1 / (0.09 * SR)), 0.0
        nivel = np.empty_like(x)
        for i, q in enumerate(np.abs(x)):
            env = a * env + (1 - a) * q if q > env else r * env + (1 - r) * q
            nivel[i] = env
        lim_c = np.quantile(nivel, 0.55)
        x = x * np.where(nivel > lim_c, (nivel / lim_c) ** (1 / 3 - 1), 1)
        ativo = nivel > np.quantile(nivel, 0.35)
        x = x / np.sqrt((x[ativo] ** 2).mean()) * 0.16
        x = np.tanh(x * 1.25) / 1.25
        d = int(0.006 * SR)
        x[:d] *= np.linspace(0, 1, d)
        fim = int(0.05 * SR)
        x[-fim:] *= np.linspace(1, 0, fim)
        rabo = np.concatenate([x, np.zeros(int(0.35 * SR))])
        molhado = fftconvolve(rabo, sala)[: len(rabo)] * 0.10
        est = np.stack([rabo + molhado, rabo + np.roll(molhado, 311)], 1)
        bruto = pasta / f"{id_}-tratado.wav"
        sf.write(bruto, np.clip(est, -0.98, 0.98).astype(np.float32), SR, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-c:a", "libmp3lame", "-b:a", "192k", str(saida / f"{id_}.mp3")], check=True)
        seg, _ = ouvido.transcribe(resample_poly(x, 1, 3).astype(np.float32), language="pt", word_timestamps=True, beam_size=5)
        pal = [[p.word.strip(), round(float(p.start), 3), round(float(p.end), 3)] for s_ in seg for p in s_.words]
        falas[id_] = {"texto": texto, "dur": round(len(x) / SR, 3), "palavras": pal}
        print(id_, falas[id_]["dur"], " ".join(f"{p}@{t:.2f}" for p, t, _ in pal))
    (RAIZ / "src" / "falas.json").write_text(json.dumps(falas, ensure_ascii=False, indent=1) + "\n", encoding="utf8")


if __name__ == "__main__":
    pasta_ = Path(sys.argv[2])
    if sys.argv[1] == "gerar":
        gerar(pasta_, [int(s) for s in (sys.argv[3] if len(sys.argv) > 3 else "1,2,3").split(",")])
    else:
        tratar(pasta_)
