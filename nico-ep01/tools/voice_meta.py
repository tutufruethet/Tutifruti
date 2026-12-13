"""Writes assets/voice/lines.json (speaker, kind, text, duration) and visemes.json (lip-sync).
Run from anywhere: python3 tools/voice_meta.py
"""
import json, os, subprocess
import numpy as np

V = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "voice")
L = [
    ("L01", "NICO", "off", "Meu cunhado quebrou meu PS5. Minha esposa veio correndo, desesperada…"),
    ("L02", "LIA", "", "Amor, tu se machucou?"), ("L03", "NICO", "", "Tô bem!"), ("L04", "LIA", "", "Tô falando com meu irmão, Nico."),
    ("L05", "BETO", "", "Escorregou, cunhado. Foi mal."), ("L06", "NICO", "", "De boa, Beto. Amanhã a gente vê o conserto."),
    ("L07", "LIA", "", "Ah, Nico, tu vai cobrar? Meu irmão tá desempregado!"), ("L08", "DONA CIDA", "", "Nico, pega a vassoura! O Beto tá descalço!"),
    ("L09", "NICO", "off", "Eu também tava."), ("L10", "NICO", "", "Valeu, Beto!"),
    ("L11", "NICO", "off", "Na minha cidade, todo mundo me humilha porque eu sou calmo. O Beto jogou o vídeo no grupo do bairro. Em dez minutos eu virei figurinha."),
    ("L12", "SEU ZÉ", "", "Ih, Nico! Quebrei. Vai me agradecer também?"), ("L13", "MOTOBOYS", "", "Valeu, Beto!"),
    ("L14", "NICO", "off", "No fim do plantão, abri meu armário. Tinha uma vassoura lá dentro."), ("L15", "NICO", "shout", "Quem foi o FILHO DA…"),
    ("L16", "ANDRÉ", "", "Nico, tu viu o começo do vídeo?"), ("L17", "NICO", "shout", "André, eu já vi essa porra mil vezes!"),
    ("L18", "ANDRÉ", "", "Tu viu a versão cortada. Senta aqui."),
    ("L19", "BETO", "", "Aposto quinhentos conto que eu quebro o Play desse otário e ele ainda me agradece."),
    ("L20", "NICO", "off", "Aí eu ouvi a voz de quem tava filmando."), ("L21", "LIA", "", "Segura a pazinha pra ele, Beto. Ele sempre agradece. Vai, ele tá vindo!"),
    ("L22", "BETO", "", "Chegou, patrão! Hoje é por minha conta. Ganhei quinhentão numa aposta aí."),
    ("L23", "DONA CIDA", "", "E aí, Nico? Não vai agradecer ao teu cunhado?"), ("L24fx", "LIA", "echo", "Ele sempre agradece"),
    ("X01", "NICO", "shout", "AGRADECER?!"), ("X02", "NICO", "shout", "AGRADECER O QUÊ, PORRA?!"), ("X03", "NICO", "shout", "TÁ DE SACANAGEM COMIGO, CARALHO?!"),
    ("X04", "NICO", "shout", "VALEU, BETO, É O CARALHO!"), ("X05", "NICO", "shout", "VALEU É O CACETE, SEU MERDA!"),
    ("X06", "NICO", "shout", "EU FIZ QUATORZE PLANTÕES EXTRAS PRA COMPRAR ESSA PORRA, CARALHO!"), ("X07", "NICO", "shout", "QUATORZE, PORRA!"),
    ("X08", "NICO", "shout", "E TU, SEU FILHO DA PUTA, GANHA QUINHENTOS CONTO PRA ME FAZER DE OTÁRIO NA CIDADE INTEIRA?!"),
    ("X09", "NICO", "shout", "E EU AINDA TENHO QUE TE AGRADECER POR UMA FATIA DE CALABRESA?!"), ("X10", "NICO", "shout", "ENFIA ESSA CALABRESA NO CU, DESGRAÇADO!"),
    ("L28", "DONA CIDA", "", "Mas o menino…"),
    ("X11", "NICO", "shout", "MENINO O CARALHO, DONA CIDA!"), ("X12", "NICO", "shout", "ESSE VAGABUNDO TEM TRINTA E DOIS ANOS! TRINTA E DOIS, PORRA!"),
    ("X13", "NICO", "shout", "COMPRA UMA CHINELA PRA ESSE DESGRAÇADO, PUTA QUE PARIU!"),
    ("L30", "LIA", "", "Repete a parte da chinela, amor. Eu não gravei."), ("L31", "NICO", "", "Tá gravando agora?"),
    ("L32", "LIA", "", "Tô."), ("L33", "NICO", "", "Eu quero o divórcio."),
]


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)


def visemes(p, shout):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 1600
    db = np.array([20 * np.log10(np.sqrt((x[i * hop:(i + 1) * hop] ** 2).mean()) + 1e-9) for i in range(len(x) // hop)])
    st = []
    for d in db:
        if d > (-15 if shout else -19): st.append("wide" if shout else "open")
        elif d > -32: st.append("open")
        elif d > -40: st.append("mid")
        else: st.append("closed")
    for i in range(1, len(st) - 1):
        if st[i - 1] == st[i + 1] and st[i] != st[i - 1]: st[i] = st[i - 1]
    st = ["closed" if s == "mid" else s for s in st]
    run = 0
    for i, s in enumerate(st):
        run = run + 1 if s != "closed" else 0
        if run >= 6 and i + 1 < len(st) and st[i + 1] != "closed" and not shout: st[i] = "closed"; run = 0
    ch, prev = [], None
    for i, s in enumerate(st):
        if s != prev: ch.append([round(i / 30, 3), s]); prev = s
    if prev != "closed": ch.append([round(len(st) / 30, 3), "closed"])
    return ch


out, vis = [], {}
for i, s, k, t in L:
    p = os.path.join(V, f"{i}.wav")
    out.append({"id": i, "speaker": s, "kind": k, "text": t, "dur": round(dur(p), 3)})
    vis[i] = visemes(p, k == "shout")
json.dump(out, open(os.path.join(V, "lines.json"), "w"), ensure_ascii=False, indent=1)
json.dump(vis, open(os.path.join(V, "visemes.json"), "w"))
print(len(out), "lines,", round(sum(o["dur"] for o in out), 1), "s of speech")
