"""Gera o mapa de cada foto: R = profundidade (perto = 1), G = céu/ar, B = água/chão.

uso: python tools/profundidade.py <depth-anything-v2-small.onnx> [mundo ...]
modelo (Apache-2.0): huggingface.co/onnx-community/depth-anything-v2-small  onnx/model.onnx
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent / "mundos" / "assets"
MUNDOS = ["ridge", "forest", "dunes", "dusk", "aurora", "city", "lake", "milkyway", "tokyo"]
MEDIA = np.array([0.485, 0.456, 0.406], np.float32)
DESVIO = np.array([0.229, 0.224, 0.225], np.float32)


def suave(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def borra(a, r):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def profundidade(sessao, im):
    w, h = im.size
    th, tw = 14 * 60, int(round(w / h * 60)) * 14
    x = np.asarray(im.resize((tw, th), Image.BICUBIC), np.float32) / 255
    x = ((x - MEDIA) / DESVIO).transpose(2, 0, 1)[None]
    d = sessao.run(None, {sessao.get_inputs()[0].name: x})[0][0]
    d = (d - d.min()) / (d.max() - d.min())
    return np.asarray(Image.fromarray(d.astype(np.float32)).resize((1280, round(1280 * h / w)), Image.BICUBIC))


def main():
    op = ort.SessionOptions()
    op.intra_op_num_threads = 4
    sessao = ort.InferenceSession(sys.argv[1], op, providers=["CPUExecutionProvider"])
    for nome in sys.argv[2:] or MUNDOS:
        im = Image.open(RAIZ / "foto" / f"{nome}.webp").convert("RGB")
        d = np.clip(profundidade(sessao, im), 0, 1)
        h, w = d.shape
        y = np.linspace(0, 1, h)[:, None] * np.ones((1, w))
        ceu = borra(1 - suave(d, 0.004, 0.03), 1.2)
        chao = np.zeros_like(d)
        if nome == "dusk":
            chao = suave(y, 0.528, 0.56)
            ceu = 1 - suave(y, 0.515, 0.535)
        elif nome == "lake":
            chao = suave(y, 0.525, 0.55)
            ceu = suave(y, 0.16, 0.34) * (1 - suave(y, 0.47, 0.52))  # faixa de névoa
        elif nome == "forest":
            ceu = 1 - suave(d, 0.05, 0.42)  # quanto mais longe, mais névoa
        elif nome == "dunes":
            chao = suave(d, 0.02, 0.10)
        elif nome == "tokyo":
            # chão = plano que sobe com y; pessoas e postes fogem do plano
            base = d[int(h * 0.62):, :]
            linha = np.median(base, axis=1)
            plano = np.zeros_like(d)
            plano[int(h * 0.62):, :] = linha[:, None]
            perto = np.abs(d - plano) < 0.055 + 0.05 * y
            chao = borra(perto * (y > 0.63), 2.2) * suave(y, 0.64, 0.74)
            ceu = np.zeros_like(d)
        # dilata o que está perto: esconde a borda "elástica" atrás das silhuetas
        im8 = Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8))
        if nome in ("tokyo", "aurora", "city"):
            im8 = im8.filter(ImageFilter.MaxFilter(11 if nome == "tokyo" else 5))
        dd = np.asarray(im8.filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255
        rgb = np.stack([dd, ceu, chao], -1)
        Image.fromarray((np.clip(rgb, 0, 1) * 255).round().astype(np.uint8)).save(
            RAIZ / "prof" / f"{nome}.png", optimize=True
        )
        print(nome, im.size, "->", (w, h))


if __name__ == "__main__":
    main()
