"""Rua do bairro (manhã): facades, wires, bakery front; motoboys pass on the asphalt (2D)."""
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import toon as T

T.reset("rua")
T.sky("#7fc4f0", "#fde3b2", 0.5)
rnd = random.Random(3)
T.plane("asphalt", (30, 9), (0, 2.5, 0), "#5b5d66")
for i in range(8):
    T.box(f"lane{i}", (0.9, 0.12, 0.005), (-7 + i * 2, 3.2, 0.003), "#f2d35b")
T.box("curb", (30, 0.25, 0.16), (0, 7.1, 0.08), "#c9c3b5")
T.plane("sidewalk", (30, 2.2), (0, 8.3, 0.16), "#d8cdb8")
pal = ["#e8735a", "#f2b84b", "#6fb7c9", "#e9e2d0", "#c96f9b", "#8fc27a", "#f08d5e", "#b9a6e0"]
x = -6.0; i = 0
while x < 6.5:
    w = rnd.uniform(2.0, 3.0); h = rnd.choice((3.0, 5.6, 5.8, 8.4))
    col = pal[i % len(pal)]
    if abs(x + w / 2 - 0.2) < 1.6 and h > 3:  # the bakery
        h = 5.6; col = "#f4f1e8"
        T.box("bakery", (w, 3, h), (x + w / 2, 10.9, h / 2), col)
        T.box("awning", (w, 0.9, 0.12), (x + w / 2, 9.0, 2.75), "#d23b2f", rot=(-18, 0, 0))
        for k in range(int(w / 0.35)):
            T.box(f"awn_s{k}", (0.17, 0.92, 0.125), (x + 0.2 + k * 0.35, 8.995, 2.752), "#ffffff", rot=(-18, 0, 0))
        T.box("bk_sign", (w * 0.8, 0.06, 0.5), (x + w / 2, 9.35, 3.55), "#d23b2f")
        T.text("bk_sign_t", "PADARIA DO ZÉ", (x + w / 2, 9.31, 3.55), 0.3, "#fff6e0")
        T.box("bk_door", (1.4, 0.05, 2.3), (x + w / 2, 9.38, 1.31), "#3b4a66")
    else:
        T.box(f"house{i}", (w, 3, h), (x + w / 2, 10.9, h / 2), col)
        floors = int(h // 2.8)
        for f in range(floors):
            for wx in (0.25, 0.65):
                T.box(f"win{i}_{f}_{wx}", (0.55, 0.06, 0.7), (x + w * wx, 9.38, 1.5 + f * 2.8), "#3d4a66")
                T.box(f"wfr{i}_{f}_{wx}", (0.65, 0.05, 0.08), (x + w * wx, 9.36, 1.1 + f * 2.8), "#ffffff")
            if f > 0:
                T.box(f"balc{i}_{f}", (w * 0.5, 0.6, 0.08), (x + w * 0.4, 9.1, f * 2.8 + 0.1), "#9aa0a6")
                for r in range(4):
                    T.box(f"rail{i}_{f}_{r}", (0.03, 0.03, 0.6), (x + w * 0.18 + r * w * 0.14, 8.82, f * 2.8 + 0.4), "#3b3b44")
        T.box(f"tank{i}", (0.7, 0.7, 0.55), (x + w * 0.7, 10.5, h + 0.28), "#2f6db5")
        if rnd.random() < 0.6:
            for r in range(3):
                T.box(f"rebar{i}_{r}", (0.025, 0.025, 0.5), (x + 0.2 + r * 0.2, 9.6, h + 0.25), "#7a4b33")
    x += w; i += 1
# poles + wires
for px in (-3.4, 3.2):
    T.cyl(f"pole{px}", 0.12, 9.5, (px, 7.6, 4.75), "#9aa0a6", verts=12)
    T.box(f"cross{px}", (1.4, 0.12, 0.12), (px, 7.6, 8.6), "#9aa0a6")
for k in range(5):
    z0 = 8.5 - k * 0.22
    bpy.ops.curve.primitive_bezier_curve_add(location=(0, 7.6, 0))
    cu = bpy.context.object; cu.name = f"wire{k}"
    sp = cu.data.splines[0]
    sp.bezier_points[0].co = (-3.4, 0, z0); sp.bezier_points[0].handle_left = (-4, 0, z0); sp.bezier_points[0].handle_right = (-1.5, 0, z0 - 0.9 - k * 0.1)
    sp.bezier_points[1].co = (3.2, 0, z0 + 0.1); sp.bezier_points[1].handle_left = (1.3, 0, z0 - 0.9); sp.bezier_points[1].handle_right = (4, 0, z0)
    cu.data.bevel_depth = 0.018
    cu.data.materials.append(T.mat("#2a1f1d"))
T.box("hill", (40, 6, 7), (0, 18, 1.0), "#7c8f55")
for k in range(16):
    hw2, hh2 = rnd.uniform(1.6, 2.6), rnd.uniform(2.2, 3.6)
    hx2 = -11 + k * 1.5 + rnd.uniform(-0.3, 0.3)
    T.box(f"back{k}", (hw2, 2, hh2), (hx2, 16.0 + (k % 3) * 0.8, 4.5 + (k % 4) * 0.9 + hh2 / 2), pal[(k * 5 + 1) % len(pal)])
    T.box(f"bwin{k}", (0.45, 0.05, 0.5), (hx2, 14.95 + (k % 3) * 0.8, 4.9 + (k % 4) * 0.9 + hh2 * 0.6), "#3d4a66")
    T.box(f"btank{k}", (0.6, 0.6, 0.45), (hx2 + 0.4, 16.0 + (k % 3) * 0.8, 4.5 + (k % 4) * 0.9 + hh2 + 0.22), "#2f6db5")
T.freestyle(2.6)
cam = T.camera("wide", (0.2, -1.2, 1.5), (0.2, 9, 3.0), lens=20)
pts = {"road_near": (0, 1.6, 0), "road_far": (0, 4.6, 0), "sidewalk": (0, 8.0, 0.16)}
out = T.outdir()
T.render(cam, os.path.join(out, "rua_wide.png"))
T.save_anchors("rua", {"wide": T.anchors(cam, pts)})
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), "rua.blend"))
