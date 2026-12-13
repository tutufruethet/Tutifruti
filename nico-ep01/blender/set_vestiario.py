"""Vestiário do quartel: wide (lockers + bench) and Nico's locker opening (15-frame sequence)."""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import toon as T

T.reset("vestiario")
W, D, H = 4.8, 4.0, 2.9
T.plane("floor", (W, D + 3), (0, D / 2 - 1.5, 0), None,
        m=T.checker_mat("#b9c4c8", "#a9b5ba", scale=10.0, name="tiles"))
T.box("ceiling", (W, D + 3, 0.05), (0, D / 2 - 1.5, H), "#eef0ec")
y = D
T.box("wall", (W, 0.1, H), (0, y, H / 2), "#e9ece4")
T.box("wall_low", (W, 0.11, 1.05), (0, y - 0.005, 0.525), "#8aa39a")
T.box("side_l", (0.1, D + 3, H), (-W / 2, D / 2 - 1.5, H / 2), "#dfe3da")
T.box("side_r", (0.1, D + 3, H), (W / 2, D / 2 - 1.5, H / 2), "#dfe3da")
T.box("tube", (1.4, 0.12, 0.06), (0, 2.2, H - 0.05), None, m=T.flat("#fbfdf2"))
T.box("board", (0.8, 0.03, 0.55), (1.75, y - 0.06, 1.85), "#b5823f")
for i in range(3):
    T.box(f"note{i}", (0.18, 0.01, 0.22), (1.5 + i * 0.25, y - 0.08, 1.85 + (i % 2) * 0.08), "#fff8d8")
T.cyl("clock", 0.16, 0.04, (-1.9, y - 0.06, 2.35), "#ffffff", rot=(90, 0, 0))
LK = "#6f8f86"; lw, ld, lh = 0.52, 0.5, 1.9
x0 = -1.3
for i in range(5):
    x = x0 + i * lw
    T.box(f"lk_body{i}", (lw - 0.02, ld, lh), (x, y - ld / 2 - 0.06, lh / 2 + 0.08), LK)
    T.box(f"lk_base{i}", (lw, ld, 0.08), (x, y - ld / 2 - 0.06, 0.04), "#3b3b44")
    T.text(f"lk_num{i}", str(31 + i), (x, y - ld - 0.075, 1.75), 0.08, "#f4f1e8")
    if i == 2:
        body = bpy.data.objects[f"lk_body{i}"]
        T.cut(body, T.cutter((lw - 0.07, ld, lh - 0.09), (x, y - ld / 2 - 0.13, lh / 2 + 0.08)))
        continue
    T.box(f"lk_door{i}", (lw - 0.04, 0.02, lh - 0.06), (x, y - ld - 0.065, lh / 2 + 0.08), "#7fa096")
    for v in range(4):
        T.box(f"lk_vent{i}_{v}", (0.22, 0.01, 0.025), (x, y - ld - 0.077, 1.55 - v * 0.06), "#4e6862")
    T.box(f"lk_handle{i}", (0.03, 0.02, 0.12), (x + 0.17, y - ld - 0.08, 1.05), "#c9c3b5")
# Nico's locker (#33): open interior + hinged door
x = x0 + 2 * lw; iy = y - ld - 0.06
T.box("in_back", (lw - 0.06, 0.02, lh - 0.1), (x, y - 0.12, lh / 2 + 0.08), "#3f554f")
T.box("in_shelf", (lw - 0.06, ld - 0.05, 0.02), (x, y - ld / 2 - 0.06, 1.72), "#5a746c")
T.cyl("in_rod", 0.012, lw - 0.08, (x, y - ld / 2 - 0.06, 1.62), "#c9c3b5", rot=(0, 90, 0))
# farda (PM shirt) on a hanger
T.box("farda_body", (0.34, 0.08, 0.5), (x - 0.04, y - 0.32, 1.3), "#5e7491", bevel=0.02)
T.box("farda_sl_l", (0.12, 0.07, 0.3), (x - 0.25, y - 0.32, 1.38), "#5e7491", rot=(0, 18, 0), bevel=0.02)
T.box("farda_sl_r", (0.12, 0.07, 0.3), (x + 0.17, y - 0.32, 1.38), "#5e7491", rot=(0, -18, 0), bevel=0.02)
T.box("farda_patch", (0.07, 0.01, 0.08), (x - 0.15, y - 0.365, 1.42), "#f2b84b")
T.box("farda_collar", (0.14, 0.085, 0.05), (x - 0.04, y - 0.32, 1.56), "#4b5f7a")
# broom leaning inside
T.cyl("broom_handle", 0.018, 1.45, (x + 0.08, y - 0.3, 0.82), "#e3b35a", rot=(0, -9, 0), verts=12)
T.box("broom_head", (0.3, 0.08, 0.1), (x + 0.19, y - 0.3, 0.14), "#c0392b", rot=(0, -9, 0))
T.box("broom_bristle", (0.32, 0.07, 0.12), (x + 0.2, y - 0.3, 0.05), "#b8873f", rot=(0, -9, 0))
# hinged door: pivot at the left edge
bpy.ops.object.empty_add(location=(x - lw / 2 + 0.02, iy - 0.005, 0))
hinge = bpy.context.object; hinge.name = "hinge"
door = T.box("door33", (lw - 0.04, 0.02, lh - 0.06), (x, iy - 0.005, lh / 2 + 0.08), "#7fa096")
paper = T.box("paper", (0.24, 0.004, 0.32), (x + 0.02, iy + 0.01, 1.3), None, m=T.flat("#fbfaf4"))
t1 = T.text("paper_t1", "SELEÇÃO BOPE", (x + 0.02, iy + 0.014, 1.38), 0.032, "#c0392b", rot=(90, 0, 180))
t2 = T.text("paper_t2", "14/03", (x + 0.02, iy + 0.014, 1.31), 0.06, "#2a1f1d", rot=(90, 0, 180))
for v in range(4):
    vv = T.box(f"door_vent{v}", (0.22, 0.01, 0.025), (x, iy - 0.017, 1.55 - v * 0.06), "#4e6862")
    vv.parent = hinge; vv.matrix_parent_inverse = hinge.matrix_world.inverted()
for o in (door, paper, t1, t2):
    o.parent = hinge; o.matrix_parent_inverse = hinge.matrix_world.inverted()
h2 = T.box("door_handle", (0.03, 0.02, 0.12), (x + 0.17, iy - 0.02, 1.05), "#c9c3b5")
h2.parent = hinge; h2.matrix_parent_inverse = hinge.matrix_world.inverted()
# bench
T.box("bench_top", (2.6, 0.38, 0.06), (-0.25, 2.25, 0.46), "#b5823f", bevel=0.01)
for bx in (-1.35, 0.85):
    T.box(f"bench_leg{bx}", (0.06, 0.32, 0.43), (bx, 2.25, 0.215), "#3b3b44")
T.box("bag", (0.5, 0.3, 0.3), (0.7, 2.25, 0.64), "#2b2b30", bevel=0.04)
T.freestyle(2.6)
cams = {"wide": T.camera("wide", (0.2, -0.4, 1.5), (0.0, 4.0, 0.85), lens=22),
        "locker": T.camera("locker", (x + 0.25, y - 2.35, 1.3), (x - 0.12, y, 1.0), lens=30)}
pts = {"floor_d2": (0, 1.6, 0), "floor_d25": (0, 2.0, 0), "bench_seat": (-0.6, 2.25, 0.49),
       "bench_seat_r": (0.2, 2.25, 0.49), "bench_floor": (-0.6, 1.95, 0)}
sc = bpy.context.scene
out = T.outdir()
hinge.rotation_euler = (0, 0, 0)
T.render(cams["wide"], os.path.join(out, "vest_wide.png"))
here = os.path.dirname(os.path.abspath(__file__))
seq = os.path.abspath(os.path.join(here, "..", "assets", "seq")); os.makedirs(seq, exist_ok=True)
N = 16
hinge.rotation_euler = (0, 0, math.radians(-112))
T.render(cams["locker"], os.path.join(out, "locker_open_last.png"))
for f in range(N if os.environ.get("NICO_SKIP_SEQ") != "1" else 0):
    t = f / (N - 1)
    e = 1 - (1 - t) ** 3  # ease-out cubic
    ang = -112 * e + (6 * math.sin(t * math.pi * 2) * (1 - t) if f < N - 1 else 0)
    hinge.rotation_euler = (0, 0, math.radians(ang))
    T.render(cams["locker"], os.path.join(seq, f"locker_{f:04d}.png"))
T.save_anchors("vestiario", {"wide": T.anchors(cams["wide"], pts)})
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here, "vestiario.blend"))
