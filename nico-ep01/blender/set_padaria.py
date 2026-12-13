"""Padaria do Zé (manhã): wide + close, counter as a foreground layer."""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import toon as T

T.reset("padaria")
T.sky("#9fd6f5", "#fde6b0", 0.45)
W, D, H = 4.6, 4.2, 3.0
T.plane("floor", (W, D + 3), (0, D / 2 - 1.5, 0), None,
        m=T.checker_mat("#eeeeea", "#d6d9d3", scale=12.0, name="tiles"))
T.box("ceiling", (W, D + 3, 0.05), (0, D / 2 - 1.5, H), "#fbf3e4")
y = D
T.box("wall_tile", (W, 0.1, 1.55), (0, y, 0.775), "#f4f6f2")
T.box("wall_stripe", (W, 0.12, 0.12), (0, y - 0.01, 1.6), "#2f6db5")
T.box("wall_up", (W, 0.1, H - 1.66), (0, y, 1.66 + (H - 1.66) / 2), "#f3e3c3")
T.box("side_l", (0.1, D + 3, H), (-W / 2, D / 2 - 1.5, H / 2), "#ecd8b2")
T.box("side_r", (0.1, D + 3, H), (W / 2, D / 2 - 1.5, H / 2), "#ecd8b2")
# sign
T.box("sign", (2.4, 0.06, 0.42), (-0.1, y - 0.08, 2.7), "#d23b2f", bevel=0.02)
T.text("sign_txt", "PADARIA DO ZÉ", (-0.1, y - 0.12, 2.7), 0.26, "#fff6e0")
# shelves with bread
for k, z in enumerate((1.85, 2.2)):
    T.box(f"shelf{k}", (2.0, 0.32, 0.035), (-0.3, y - 0.18, z), "#8a5a3b")
    for i in range(6):
        x = -1.15 + i * 0.34
        if (i + k) % 3 == 0:
            T.box(f"pack{k}_{i}", (0.24, 0.16, 0.22), (x, y - 0.18, z + 0.13), "#e8b45a", bevel=0.02)
            T.box(f"lbl{k}_{i}", (0.2, 0.005, 0.07), (x, y - 0.265, z + 0.13), "#2f6db5")
        else:
            T.box(f"bask{k}_{i}", (0.28, 0.22, 0.08), (x, y - 0.18, z + 0.05), "#b5823f")
            for j in range(3):
                T.sphere(f"bun{k}_{i}_{j}", 0.05, (x - 0.08 + j * 0.08, y - 0.2, z + 0.12), "#e0a24a",
                         scale=(1.4, 0.9, 0.8), seg=10)
# menu board
T.box("menu", (0.95, 0.04, 0.75), (-1.75, y - 0.07, 1.95), "#2b2b30", bevel=0.01)
T.box("menu_frame", (1.01, 0.03, 0.81), (-1.75, y - 0.05, 1.95), "#8a5a3b")
for i, t in enumerate(("PÃO FRANCÊS", "SONHO", "CAFÉ COADO", "PINGADO")):
    T.text(f"menu{i}", t, (-1.75, y - 0.1, 2.2 - i * 0.16), 0.075, "#f4f1e8")
# wall TV (viral video goes here)
T.box("tv", (0.95, 0.06, 0.56), (1.35, y - 0.25, 2.15), "#1d1e24", rot=(0, 0, 0), bevel=0.01)
T.box("tv_screen", (0.88, 0.01, 0.5), (1.35, y - 0.285, 2.15), None, m=T.flat("#2a2f3a"))
T.box("tv_arm", (0.06, 0.25, 0.06), (1.35, y - 0.12, 2.15), "#3b3b44")
# back counter + coffee machine
T.box("bcounter", (3.2, 0.55, 0.95), (-0.6, y - 0.45, 0.475), "#c9c3b5")
T.box("coffee", (0.45, 0.35, 0.5), (-1.55, y - 0.45, 1.2), "#b8bcc2", bevel=0.02)
T.box("coffee_top", (0.45, 0.35, 0.08), (-1.55, y - 0.45, 1.49), "#2b2b30")
T.cyl("cup", 0.05, 0.09, (-1.55, y - 0.62, 1.0), "#ffffff")
# front counter (FOREGROUND LAYER: names start with fg_)
cy = 2.35
T.box("fg_counter", (3.4, 0.6, 1.0), (-0.3, cy, 0.5), "#c0392b", bevel=0.015)
T.box("fg_counter_top", (3.5, 0.7, 0.05), (-0.3, cy, 1.02), "#f2efe8")
T.box("fg_stripe", (3.41, 0.01, 0.08), (-0.3, cy - 0.305, 0.78), "#f2b84b")
T.box("fg_glass", (1.4, 0.5, 0.42), (-0.9, cy, 1.255), None, m=T.flat("#d7eef7"))
for i in range(4):
    for j in range(2):
        T.sphere(f"fg_pao{i}_{j}", 0.07, (-1.4 + i * 0.32, cy - 0.05 + j * 0.14, 1.12), "#e2a14a",
                 scale=(1.5, 0.95, 0.75), seg=12)
T.box("fg_register", (0.42, 0.36, 0.22), (1.0, cy + 0.05, 1.16), "#3b3b44", bevel=0.02)
T.box("fg_register_scr", (0.3, 0.02, 0.12), (1.0, cy - 0.14, 1.3), None, m=T.flat("#8fd18a"))
T.cyl("fg_napkin", 0.07, 0.14, (0.35, cy - 0.1, 1.12), "#e9e2d0")
T.freestyle(2.6)
cams = {"wide": T.camera("wide", (0.1, -0.3, 1.78), (0.1, 4.2, 1.3), lens=22),
        "close": T.camera("close", (0.75, 0.85, 1.65), (1.2, 4.2, 1.7), lens=30)}
pts = {"floor_q1": (0, 0.6, 0), "floor_q2": (0, 1.05, 0), "counter_top": (0, cy - 0.3, 1.04),
       "behind_floor": (0, 3.1, 0), "behind_head": (0, 3.1, 1.75),
       "tv_tl": (0.91, y - 0.29, 2.4), "tv_br": (1.79, y - 0.29, 1.9)}
out = T.outdir(); data = {}
for c, cam in cams.items():
    T.render(cam, os.path.join(out, f"padaria_{c}.png"))
    T.render_layer(cam, os.path.join(out, f"padaria_{c}_fg.png"), ["fg_"])
    data[c] = T.anchors(cam, pts)
T.save_anchors("padaria", data)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), "padaria.blend"))
