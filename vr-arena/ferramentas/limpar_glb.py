"""Limpa o GLB da VR Arena e grava uma versão revisada.

Uso: python3 ferramentas/limpar_glb.py VR-Arena.glb VR-Arena-revisado.glb

O que faz, malha por malha (só triângulos; a nuvem de pontos passa intacta):
  1. Remove triângulos esticados: aresta maior que K vezes a mediana da malha.
  2. Remove triângulos com textura esticada: área na textura muito menor que
     a área no espaço (a foto foi "arrastada" sobre uma superfície grande).
  3. Remove pedaços soltos: componentes conectados com poucos triângulos.
  4. Descarta vértices que ficaram sem uso e recomprime as texturas em JPEG.
Os grupos (Estereo, Planos_estimados, Pontos_COLMAP) e os extras são mantidos.
Cada malha recebe extras.revisao com o que foi removido.
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image

# Limites. Planos estimados são grades regulares: só cortamos textura esticada.
LIMITES = {
    "Estereo": dict(aresta=6.0, textura=0.08, componente=6),
    "Planos_estimados": dict(aresta=12.0, textura=0.08, componente=8),
}
JPEG_QUALIDADE = 80
TEXTURA_MAX = 1536


def ler_glb(caminho):
    d = open(caminho, "rb").read()
    n = struct.unpack("<I", d[12:16])[0]
    j = json.loads(d[20:20 + n])
    o = 20 + n
    blen = struct.unpack("<I", d[o:o + 4])[0]
    return j, d[o + 8:o + 8 + blen]


def ler_acessor(j, buf, i):
    a = j["accessors"][i]
    bv = j["bufferViews"][a["bufferView"]]
    o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    tipo = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a["componentType"]]
    n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    arr = np.frombuffer(buf, tipo, a["count"] * n, o)
    return arr.reshape(-1, n) if n > 1 else arr


def componentes(P, T):
    """Rótulo de componente conectado por triângulo (vértices soldados por posição)."""
    chave = np.round(P / 1e-5).astype(np.int64)
    _, solda = np.unique(chave, axis=0, return_inverse=True)
    solda = solda.ravel()
    t = solda[T]
    rot = np.arange(solda.max() + 1)
    while True:
        m = rot[t].min(1)
        novo = rot.copy()
        for c in range(3):
            np.minimum.at(novo, t[:, c], m)
        novo = novo[novo]  # salto de ponteiro acelera a convergência
        if np.array_equal(novo, rot):
            break
        rot = novo
    return rot[t[:, 0]]


def limpar(P, U, T, lim):
    e = np.stack([np.linalg.norm(P[T[:, a]] - P[T[:, b]], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], 1)
    maior = e.max(1)
    area3 = 0.5 * np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1)
    u = U[T]
    area2 = 0.5 * np.abs((u[:, 1, 0] - u[:, 0, 0]) * (u[:, 2, 1] - u[:, 0, 1]) - (u[:, 2, 0] - u[:, 0, 0]) * (u[:, 1, 1] - u[:, 0, 1]))
    razao = area2 / np.maximum(area3, 1e-12)
    valida = area3 > 1e-12
    esticado = maior > lim["aresta"] * np.median(maior)
    textura = valida & (razao < lim["textura"] * np.median(razao[valida]))
    manter = valida & ~esticado & ~textura
    T2 = T[manter]
    soltos = 0
    if len(T2):
        rot = componentes(P, T2)
        _, inv, cont = np.unique(rot, return_inverse=True, return_counts=True)
        grande = cont[inv] >= lim["componente"]
        soltos = int((~grande).sum())
        T2 = T2[grande]
    if len(T2) < 0.5 * len(T):  # corte grande demais: fica só a limpeza de triângulos
        T2, soltos = T[manter], 0
    rel = dict(degenerados=int((~valida).sum()), esticados=int((esticado & valida).sum()),
               textura_esticada=int((textura & ~esticado).sum()), soltos=soltos)
    usados, Tn = np.unique(T2, return_inverse=True)
    return P[usados], U[usados], Tn.reshape(-1, 3).astype(np.uint32), rel


def main(entrada, saida):
    j, buf = ler_glb(entrada)
    grupo_de = {}
    for n in j["nodes"]:
        for c in n.get("children", []):
            grupo_de[c] = n["name"]
    malha_grupo = {n["mesh"]: grupo_de.get(i) for i, n in enumerate(j["nodes"]) if "mesh" in n}

    novo = bytearray()
    views, acessores = [], []

    def anexar(dados, alvo=None):
        while len(novo) % 4:
            novo.append(0)
        v = {"buffer": 0, "byteOffset": len(novo), "byteLength": len(dados)}
        if alvo:
            v["target"] = alvo
        novo.extend(dados)
        views.append(v)
        return len(views) - 1

    def acessor(arr, tipo_gl, tipo, alvo, minmax=False):
        a = {"bufferView": anexar(arr.tobytes(), alvo), "componentType": tipo_gl,
             "count": int(arr.shape[0]) if arr.ndim > 1 else int(arr.size), "type": tipo}
        if minmax:
            a["min"] = arr.min(0).tolist()
            a["max"] = arr.max(0).tolist()
        acessores.append(a)
        return len(acessores) - 1

    total_antes = total_depois = 0
    for mi, m in enumerate(j["meshes"]):
        p = m["primitives"][0]
        lim = LIMITES.get(malha_grupo.get(mi))
        P = ler_acessor(j, buf, p["attributes"]["POSITION"]).astype(np.float32)
        if p.get("mode", 4) != 4:
            orig = j["accessors"][p["attributes"]["COLOR_0"]]
            C = np.ascontiguousarray(ler_acessor(j, buf, p["attributes"]["COLOR_0"]))
            pos = acessor(P, 5126, "VEC3", 34962, True)
            cor = acessor(C, orig["componentType"], orig["type"], 34962)
            if orig.get("normalized"):
                acessores[cor]["normalized"] = True
            p["attributes"] = {"POSITION": pos, "COLOR_0": cor}
            continue
        U = ler_acessor(j, buf, p["attributes"]["TEXCOORD_0"]).astype(np.float32)
        T = ler_acessor(j, buf, p["indices"]).reshape(-1, 3)
        total_antes += len(T)
        if lim:
            P, U, T, rel = limpar(P, U, T, lim)
            m.setdefault("extras", {})["revisao"] = rel
        total_depois += len(T)
        p["attributes"] = {"POSITION": acessor(np.ascontiguousarray(P), 5126, "VEC3", 34962, True),
                           "TEXCOORD_0": acessor(np.ascontiguousarray(U), 5126, "VEC2", 34962)}
        p["indices"] = acessor(np.ascontiguousarray(T.ravel()), 5125, "SCALAR", 34963)
        print(f"{m['name']:26s} {malha_grupo.get(mi) or '-':18s} {m.get('extras', {}).get('revisao', '')}")

    for im in j["images"]:
        bv = j["bufferViews"][im["bufferView"]]
        img = Image.open(io.BytesIO(buf[bv["byteOffset"]:bv["byteOffset"] + bv["byteLength"]])).convert("RGB")
        if max(img.size) > TEXTURA_MAX:
            img.thumbnail((TEXTURA_MAX, TEXTURA_MAX), Image.LANCZOS)
        out = io.BytesIO()
        img.save(out, "JPEG", quality=JPEG_QUALIDADE, optimize=True, progressive=False)
        im["bufferView"] = anexar(out.getvalue())

    j["bufferViews"], j["accessors"] = views, acessores
    j["buffers"] = [{"byteLength": len(novo)}]
    j["extras"]["revisao"] = {"triangulos_antes": total_antes, "triangulos_depois": total_depois,
                              "ferramenta": "ferramentas/limpar_glb.py"}
    js = json.dumps(j, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    while len(novo) % 4:
        novo.append(0)
    corpo = struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(novo), b"BIN\0") + bytes(novo)
    with open(saida, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, 12 + len(corpo)) + corpo)
    print(f"triângulos: {total_antes} -> {total_depois}  ({100 * (1 - total_depois / total_antes):.1f}% removidos)")


if __name__ == "__main__":
    main(*sys.argv[1:3])
