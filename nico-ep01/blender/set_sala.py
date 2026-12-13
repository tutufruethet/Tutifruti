"""Sala da família (dia e noite). Usage:
blender -b -P set_sala.py -- [day|night] [cams...]
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import toon as T

NIGHT = False


def C(h):
    """Night grade: darker, bluer walls; day returns the hex as is."""
    if not NIGHT:
        return h
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    r, g, b = r * 0.58, g * 0.56, b * 0.68 + 18
    return "#%02x%02x%02x" % tuple(int(min(255, v)) for v in (r, g, b))


def build(night=False):
    global NIGHT
    NIGHT = night
    T.reset("sala_night" if night else "sala_day")
    T._mats.clear()
    if night:
        T.sky("#151a3f", "#5a3466", 0.45)
    else:
        T.sky("#7ec3ee", "#d8f0ff", 0.45)
    W, D, H = 4.4, 4.4, 2.75   # x -2.2..2.2, y 0..4.4
    # shell
    floor = T.plane("floor", (W, D + 3), (0, D / 2 - 1.5, 0), None,
                    m=T.checker_mat(C("#e8d6b2"), C("#dcc59d"), scale=7.6, name="tiles"))
    T.box("ceiling", (W, D + 3, 0.05), (0, D / 2 - 1.5, H), C("#fbefdc"))
    # back wall with window hole + kitchen door: build from slabs
    wall = C("#f5d39b"); y = D
    bw = T.box("back_wall", (W, 0.12, H), (0, y, H / 2), wall)
    T.cut(bw, T.cutter((1.7, 0.4, H - 0.45 - 1.15), (-0.3, y, 1.15 + (H - 0.45 - 1.15) / 2)),
          T.cutter((0.85, 0.4, H - 0.6 + 0.01), (1.575, y, (H - 0.6) / 2 - 0.005)))
    T.box("barrado", (W, 0.01, 0.03), (0, y - 0.065, 0.95), C("#e3a868"))
    T.box("side_l", (0.12, D + 3, H), (-W / 2, D / 2 - 1.5, H / 2), C("#efc68c"))
    T.box("side_r", (0.12, D + 3, H), (W / 2, D / 2 - 1.5, H / 2), C("#efc68c"))
    # baseboards
    for nm, sz, loc in (("bb_back", (W, 0.03, 0.1), (0, y - 0.07, 0.05)),
                        ("bb_l", (0.03, D + 3, 0.1), (-W / 2 + 0.07, D / 2 - 1.5, 0.05)),
                        ("bb_r", (0.03, D + 3, 0.1), (W / 2 - 0.07, D / 2 - 1.5, 0.05))):
        T.box(nm, sz, loc, C("#9b6a45"))
    # window frame + bars (grade de janela)
    wx, wz = -0.3, 1.15 + (H - 0.45 - 1.15) / 2
    ww, wh = 1.7, H - 0.45 - 1.15
    for nm, sz, loc in (("wf_t", (ww, 0.16, 0.07), (wx, y, wz + wh / 2)),
                        ("wf_b", (ww + 0.12, 0.22, 0.07), (wx, y - 0.05, wz - wh / 2)),
                        ("wf_l", (0.07, 0.16, wh), (wx - ww / 2, y, wz)),
                        ("wf_r", (0.07, 0.16, wh), (wx + ww / 2, y, wz))):
        T.box(nm, sz, loc, C("#ffffff"))
    for i in range(1, 6):
        T.box(f"bar{i}", (0.025, 0.03, wh), (wx - ww / 2 + i * ww / 6, y + 0.05, wz), C("#3b3b44"))
    T.box("bar_h", (ww, 0.03, 0.025), (wx, y + 0.05, wz), C("#3b3b44"))
    # outside: favela houses stacked on a hill
    import random
    rnd = random.Random(7)
    pal = ["#e8735a", "#f2b84b", "#6fb7c9", "#e9e2d0", "#c96f9b", "#8fc27a", "#f08d5e", "#b9a6e0"]
    for i in range(26):
        hx = -5.6 + (i % 9) * 1.3 + rnd.uniform(-0.2, 0.2)
        row = i // 9
        hy = 16 + row * 3.0
        hz = 0.9 + row * 0.9 + rnd.uniform(-0.2, 0.2)
        hw, hh = rnd.uniform(0.8, 1.2), rnd.uniform(0.9, 1.4)
        col = pal[(i * 3) % len(pal)]
        T.box(f"house{i}", (hw, 0.8, hh), (hx, hy, hz + hh / 2), C(col))
        for j in range(2):
            wcol = "#ffd36b" if (NIGHT and rnd.random() < 0.55) else C("#3d4a66")
            T.box(f"hw{i}_{j}", (0.18, 0.02, 0.22), (hx - 0.2 + j * 0.4, hy - 0.41, hz + hh * 0.6),
                  None, m=T.flat(wcol) if NIGHT else T.mat(wcol))
        T.box(f"tank{i}", (0.28, 0.28, 0.22), (hx + 0.2, hy, hz + hh + 0.11), C("#2f6db5"))
    T.box("hill", (30, 8, 2.0), (0, 19, 0.0), C("#7c8f55"))
    # kitchen through the door
    T.box("k_back", (1.6, 0.1, H), (1.6, D + 1.6, H / 2), C("#9fd3bd"))
    T.box("k_side", (0.1, 1.6, H), (2.25, D + 0.8, H / 2), C("#8cc4ad"))
    T.box("k_floor", (1.6, 1.8, 0.01), (1.6, D + 0.8, 0.005), C("#cfd8d6"))
    T.box("fridge", (0.62, 0.6, 1.7), (1.85, D + 1.2, 0.85), C("#f4f4f2"), bevel=0.03)
    T.box("fridge_line", (0.6, 0.01, 0.01), (1.85, D + 0.895, 1.15), C("#9aa0a6"))
    T.box("fridge_handle", (0.03, 0.04, 0.3), (1.62, D + 0.88, 1.35), C("#9aa0a6"))
    T.box("k_cab", (0.9, 0.35, 0.55), (1.45, D + 1.4, 2.0), C("#e9e2d0"))
    T.box("door_jamb_l", (0.06, 0.16, H - 0.6), (1.18, y, (H - 0.6) / 2), C("#ffffff"))
    T.box("door_jamb_r", (0.06, 0.16, H - 0.6), (1.97, y, (H - 0.6) / 2), C("#ffffff"))
    T.box("door_jamb_t", (0.85, 0.16, 0.06), (1.575, y, H - 0.6), C("#ffffff"))
    # sofa under the window
    s = C("#3e6fb8"); sx = -0.35
    T.box("sofa_base", (2.1, 0.85, 0.42), (sx, D - 0.5, 0.21), s, bevel=0.04)
    T.box("sofa_back", (2.1, 0.25, 0.55), (sx, D - 0.2, 0.68), s, bevel=0.05)
    T.box("sofa_arm_l", (0.22, 0.85, 0.62), (sx - 1.05, D - 0.5, 0.31), C("#3463a8"), bevel=0.05)
    T.box("sofa_arm_r", (0.22, 0.85, 0.62), (sx + 1.05, D - 0.5, 0.31), C("#3463a8"), bevel=0.05)
    for i, cx in enumerate((-0.48, 0.48)):
        T.box(f"cush{i}", (0.93, 0.7, 0.14), (sx + cx, D - 0.56, 0.49), C("#4b7fca"), bevel=0.04)
    T.box("pillow", (0.4, 0.14, 0.36), (sx - 0.7, D - 0.3, 0.72), C("#f0b13b"), rot=(0, 12, 0), bevel=0.05)
    # rug + coffee table
    T.box("rug", (2.4, 1.6, 0.012), (-0.2, 2.75, 0.006), C("#c4493c"))
    T.box("rug_in", (2.0, 1.2, 0.014), (-0.2, 2.75, 0.007), C("#d76b4d"))
    T.box("ct_top", (1.1, 0.55, 0.05), (-0.3, 3.05, 0.42), C("#8a5a3b"))
    for i, (dx, dy) in enumerate(((-0.5, -0.22), (0.5, -0.22), (-0.5, 0.22), (0.5, 0.22))):
        T.box(f"ct_leg{i}", (0.05, 0.05, 0.4), (-0.3 + dx, 3.05 + dy, 0.2), C("#6d4329"))
    if NIGHT:  # pizza box on the coffee table
        T.box("pz_box", (0.5, 0.5, 0.03), (-0.3, 3.05, 0.46), C("#d6b07a"))
        T.cyl("pizza", 0.22, 0.025, (-0.3, 3.05, 0.48), "#f2c14e", verts=32)
        for i in range(9):
            a = i * 2.39996
            r = 0.06 + 0.12 * ((i * 37) % 10) / 10
            T.cyl(f"cal{i}", 0.032, 0.012, (-0.3 + math.cos(a) * r, 3.05 + math.sin(a) * r, 0.495), "#c0392b", verts=16)
        T.box("soda", (0.09, 0.09, 0.28), (0.12, 3.12, 0.58), C("#2e8b57"))
        T.box("floor_lamp_pole", (0.03, 0.03, 1.5), (-1.9, D - 0.4, 0.75), C("#3b3b44"))
        T.cyl("floor_lamp", 0.2, 0.3, (-1.9, D - 0.4, 1.6), None, m=T.flat("#ffd98a"))
    # TV wall (right): rack, TV, PS5 spot
    rx = W / 2 - 0.3
    T.box("rack", (0.45, 1.7, 0.5), (rx, 2.3, 0.25), C("#8a5a3b"), bevel=0.01)
    T.box("rack_shelf", (0.42, 1.6, 0.02), (rx - 0.02, 2.3, 0.26), C("#6d4329"))
    T.box("tv", (0.07, 1.3, 0.78), (W / 2 - 0.12, 2.3, 1.25), C("#1d1e24"), bevel=0.01)
    T.box("tv_screen", (0.01, 1.22, 0.7), (W / 2 - 0.16, 2.3, 1.25), None, m=T.flat("#20232c" if not NIGHT else "#2b3e6b"))
    T.box("sound", (0.1, 0.8, 0.09), (rx - 0.1, 2.3, 0.55), C("#24252b"))
    T.cyl("pot", 0.13, 0.26, (rx, 3.35, 0.63), C("#b5653d"))
    T.sphere("plant", 0.24, (rx, 3.35, 0.95), C("#3f9c52"), scale=(1, 1, 1.25), seg=12)
    # wall details
    T.cyl("clock", 0.17, 0.04, (-1.55, D - 0.07, 2.05), C("#ffffff"), rot=(90, 0, 0))
    T.cyl("clock_rim", 0.19, 0.03, (-1.55, D - 0.05, 2.05), C("#c0392b"), rot=(90, 0, 0))
    T.box("hand_h", (0.02, 0.01, 0.1), (-1.55, D - 0.1, 2.09), C("#2a1f1d"))
    T.box("hand_m", (0.13, 0.01, 0.018), (-1.49, D - 0.1, 2.05), C("#2a1f1d"))
    T.cyl("fan_hub", 0.09, 0.14, (0, 2.0, H - 0.18), C("#f4f4f2"))
    T.cyl("fan_rod", 0.015, 0.2, (0, 2.0, H - 0.05), C("#9aa0a6"))
    for i in range(3):
        T.box(f"blade{i}", (0.5, 0.12, 0.015), (0.3 * math.cos(i * 2.094), 2.0 + 0.3 * math.sin(i * 2.094), H - 0.22),
              C("#b07a4f"), rot=(0, 0, math.degrees(i * 2.094)))
    T.box("frame", (0.45, 0.03, 0.55), (0.95, D - 0.08, 1.75), C("#6d4329"))
    T.box("frame_art", (0.37, 0.02, 0.47), (0.95, D - 0.1, 1.75), C("#f08d5e"))
    T.box("shelf_l", (0.25, 1.0, 0.03), (-W / 2 + 0.18, 2.2, 1.55), C("#8a5a3b"))
    for i in range(4):
        T.box(f"book{i}", (0.16, 0.05, 0.22), (-W / 2 + 0.18, 1.9 + i * 0.09, 1.68), C(pal[i * 2]))
    T.cyl("ceil_lamp", 0.16, 0.08, (0, 2.4, H - 0.05), None, m=T.flat("#fff4d6") if NIGHT else T.mat(C("#fff4d6")))
    T.freestyle(2.6)
    cams = {
        "wide": T.camera("wide", (0.0, -0.35, 1.5), (-0.05, 4.4, 0.62), lens=22),
        "tv": T.camera("tv", (0.05, 2.3, 1.25), (2.2, 2.3, 1.2), lens=26),
        "floor": T.camera("floor", (-0.2, 1.15, 0.3), (1.3, 2.55, 0.4), lens=22),
    }
    pts = {"floor_d1.8": (0, 1.45, 0), "floor_d2.3": (0, 1.95, 0), "floor_d2.8": (0, 2.45, 0),
           "floor_d3.3": (0, 2.95, 0), "head_d2.3": (0, 1.95, 1.7), "sofa_seat_l": (-1.0, D - 0.55, 0.56),
           "sofa_seat_r": (0.3, D - 0.55, 0.56), "sofa_floor": (-0.35, D - 0.95, 0),
           "door_floor": (1.575, D, 0), "door_top": (1.575, D, H - 0.6), "rack_floor": (rx - 0.25, 2.3, 0),
           "ps5_spot": (rx, 2.95, 0.5), "table_top": (-0.3, 3.05, 0.45)}
    tvpts = {"screen_tl": (W / 2 - 0.17, 1.69, 1.6), "screen_br": (W / 2 - 0.17, 2.91, 0.9)}
    flpts = {"crash": (0.85, 2.15, 0), "floor_near": (0.2, 1.7, 0)}
    return cams, pts, tvpts, flpts


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    night = bool(argv) and argv[0] == "night"
    want = argv[1:] or ["wide", "tv", "floor"]
    cams, pts, tvpts, flpts = build(night)
    tag = "night" if night else "day"
    out = T.outdir()
    data = {}
    for c in want:
        T.render(cams[c], os.path.join(out, f"sala_{tag}_{c}.png"))
        if night and c == "wide":
            T.render_layer(cams[c], os.path.join(out, f"sala_{tag}_{c}_fg.png"), ["ct_", "pz_", "pizza", "cal", "soda"])
        p = {"wide": pts, "tv": tvpts, "floor": flpts}[c]
        data[c] = T.anchors(cams[c], p)
    T.save_anchors(f"sala_{tag}", data)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), f"sala_{tag}.blend"))
