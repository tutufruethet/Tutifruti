"""PS5-like console falls and shatters (procedural, deterministic).
blender -b -P ps5.py   -> assets/seq/ps5_0000..0047.png + broken stills
"""
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import toon as T
import set_sala as S
from mathutils import Vector, Euler, Matrix

cams, pts, tvpts, flpts = S.build(False)
CR = Vector((0.85, 2.15, 0.0))
K = 1.3  # cartoon exaggeration
WHITE, BLACK, BLUE = "#f7f7f5", "#22232a", "#7cc3ff"
parts = []
def P(name, size, off, col, flat=False):
    o = T.box(name, tuple(s * K for s in size), (0, 0, 0), None if flat else col,
              m=T.flat(col) if flat else None, bevel=0.004)
    parts.append((o, Vector(off) * K))
    return o
P("core_t", (0.07, 0.26, 0.13), (0, 0, 0.13), BLACK)
P("core_m", (0.07, 0.24, 0.13), (0, 0, 0.0), BLACK)
P("core_b", (0.07, 0.22, 0.13), (0, 0, -0.13), BLACK)
for sx in (-1, 1):
    P(f"pan{sx}_u", (0.02, 0.30, 0.21), (0.05 * sx, 0, 0.095), WHITE)
    P(f"pan{sx}_l", (0.02, 0.28, 0.19), (0.05 * sx, 0, -0.105), WHITE)
rnd = random.Random(42)
for i in range(12):
    col = WHITE if i % 3 else BLACK
    o = P(f"shard{i}", (rnd.uniform(0.02, 0.05), rnd.uniform(0.02, 0.06), rnd.uniform(0.008, 0.02)),
          (rnd.uniform(-0.03, 0.03), rnd.uniform(-0.08, 0.08), rnd.uniform(-0.15, 0.15)), col)
FPS, N, IMP = 30, 48, 13
g = Vector((0, 0, -9.81))
# fall: whole console as one rigid group
z0, zc = 1.05, 0.27 * K
def group_pose(f):
    t = f / FPS
    z = max(zc, z0 - 0.5 * 9.81 * t * t)
    ang = math.radians(-8 - 34 * min(1, t / (IMP / FPS)))
    return Vector((CR.x, CR.y, z)), Euler((0, ang, math.radians(-47)), "XYZ")
def corners(o, loc, rot):
    m = Matrix.Translation(loc) @ rot.to_matrix().to_4x4()
    return [m @ Vector(c) for c in o.bound_box]
state = []
for o, off in parts:
    loc, rot = group_pose(IMP)
    wloc = loc + rot.to_matrix() @ off
    out = (wloc - Vector((CR.x, CR.y, wloc.z)))
    out = out.normalized() if out.length > 1e-4 else Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)).normalized()
    out.rotate(Euler((0, 0, rnd.uniform(-0.6, 0.6))))
    sp = rnd.uniform(0.5, 1.4) * (1.6 if o.name.startswith("shard") else 1.0)
    v = out * sp + Vector((0, 0, rnd.uniform(0.8, 1.9)))
    w = Vector((rnd.uniform(-9, 9), rnd.uniform(-9, 9), rnd.uniform(-6, 6)))
    state.append([wloc, rot.copy(), v, w])
for f in range(N):
    for idx, (o, off) in enumerate(parts):
        if f <= IMP:
            loc, rot = group_pose(f)
            o.location = loc + rot.to_matrix() @ off
            o.rotation_euler = rot
        else:
            st = state[idx]
            dt = 1 / FPS
            st[2] += g * dt
            st[0] += st[2] * dt
            st[1] = Euler([a + b * dt for a, b in zip(st[1], st[3])], "XYZ")
            mz = min(c.z for c in corners(o, st[0], st[1]))
            if mz < 0:
                st[0].z -= mz
                if st[2].z < 0:
                    st[2].z = -st[2].z * 0.28
                    st[2].x *= 0.55; st[2].y *= 0.55
                    st[3] *= 0.5
                if abs(st[2].z) < 0.25:
                    st[2].z = 0; st[2].x *= 0.7; st[2].y *= 0.7; st[3] *= 0.6
            o.location = st[0]; o.rotation_euler = st[1]
        o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 0, N - 1
sc.render.fps = FPS
here = os.path.dirname(os.path.abspath(__file__))
seq = os.path.abspath(os.path.join(here, "..", "assets", "seq")); os.makedirs(seq, exist_ok=True)
if os.environ.get("NICO_SKIP_SEQ") != "1":
    sc.camera = cams["floor"]
    sc.render.resolution_percentage = 100
    sc.render.filepath = os.path.join(seq, "ps5_####")
    bpy.ops.render.render(animation=True)
sc.frame_set(N - 1)
out = T.outdir()
for c in ("wide", "floor"):
    T.render(cams[c], os.path.join(out, f"sala_day_{c}_broken.png"))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here, "ps5.blend"))
