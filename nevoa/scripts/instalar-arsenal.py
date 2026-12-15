"""Instala componentes de vários registries shadcn num projeto, cada lib na sua pasta.

Uso: python3 -I arsenal.py <raiz-do-projeto>
"""
import json, os, re, sys, urllib.request
from urllib.parse import urlparse

ROOT = sys.argv[1]
SRC = os.path.join(ROOT, "src")

LIBS = {
    "magicui": ("https://magicui.design/r/{}.json", [
        "marquee", "text-animate", "morphing-text", "blur-fade", "progressive-blur", "number-ticker",
        "smooth-cursor", "light-rays", "noise-texture", "scroll-progress", "text-reveal", "video-text",
        "interactive-hover-button", "highlighter", "backlight"]),
    "aceternity": ("https://ui.aceternity.com/registry/{}.json", [
        "3d-card", "spotlight-new", "lens", "sticky-scroll-reveal", "focus-cards", "apple-cards-carousel",
        "draggable-card", "text-hover-effect", "noise-background", "cloud-shader", "sparkles",
        "text-generate-effect", "layout-text-flip", "chromatic-image", "parallax-scroll"]),
    "reactbits": ("https://reactbits.dev/r/{}-TS-TW.json", [
        "LiquidEther", "Silk", "Grainient", "SoftAurora", "TextPressure", "SplitText", "ScrollReveal",
        "ScrollFloat", "ScrollVelocity", "CircularText", "GradualBlur", "Noise", "Magnet", "ModelViewer",
        "CircularGallery", "ShinyText"]),
    "motion-primitives": ("https://motion-primitives.com/c/{}.json", [
        "text-effect", "text-roll", "text-scramble", "text-loop", "text-morph", "sliding-number", "magnetic",
        "tilt", "infinite-slider", "morphing-dialog", "transition-panel", "in-view", "cursor", "glow-effect"]),
    "animate-ui": ("https://animate-ui.com/r/{}.json", [
        "primitives-texts-rolling", "primitives-texts-sliding-number", "primitives-texts-highlight",
        "primitives-texts-morphing", "primitives-texts-shimmering", "primitives-texts-splitting",
        "primitives-effects-magnetic", "primitives-effects-tilt", "primitives-animate-cursor",
        "components-backgrounds-hole", "components-backgrounds-bubble", "components-backgrounds-gradient",
        "components-buttons-liquid"]),
    "kibo-ui": ("https://www.kibo-ui.com/r/{}.json", [
        "rating", "image-zoom", "marquee", "ticker", "comparison", "choicebox", "deck", "stories", "reel",
        "glimpse", "pill", "announcement", "spinner"]),
    "origin": ("https://coss.com/ui/r/{}.json", [
        "number-field", "segmented-control", "input-group", "toast", "slider", "meter", "menu",
        "preview-card", "field", "checkbox-group", "select", "drawer"]),
}
HOST_LIB = {
    "magicui.design": "magicui", "ui.aceternity.com": "aceternity", "reactbits.dev": "reactbits",
    "motion-primitives.com": "motion-primitives", "animate-ui.com": "animate-ui",
    "www.kibo-ui.com": "kibo-ui", "kibo-ui.com": "kibo-ui", "coss.com": "origin",
}
NAMESPACES = {
    "@animate-ui/": "https://animate-ui.com/r/{}.json",
    "@coss/": "https://coss.com/ui/r/{}.json",
    "@react-bits/": "https://reactbits.dev/r/{}.json",
    "@magicui/": "https://magicui.design/r/{}.json",
    "@aceternity/": "https://ui.aceternity.com/registry/{}.json",
    "@kibo-ui/": "https://www.kibo-ui.com/r/{}.json",
    "@motion-primitives/": "https://motion-primitives.com/c/{}.json",
}
# pacotes que não existem no npm (artefatos dos registries)
BAD_DEPS = {"cn"}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "registry-fetcher"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def resolve(dep):
    if dep.startswith("http"):
        return dep
    for ns, tpl in NAMESPACES.items():
        if dep.startswith(ns):
            return tpl.format(dep[len(ns):])
    return None  # nome puro = componente base do shadcn


items = {}            # url -> (lib, item)
top = []              # (lib, name, url, ok)
shadcn_base = set()
errors = []


def load(url, lib_hint=None):
    if url in items:
        return True
    try:
        item = fetch(url)
    except Exception as e:  # noqa: BLE001
        errors.append(f"{url}: {e}")
        return False
    lib = HOST_LIB.get(urlparse(url).netloc, lib_hint)
    items[url] = (lib, item)
    for dep in item.get("registryDependencies") or []:
        u = resolve(dep)
        if u:
            load(u, lib)
        else:
            shadcn_base.add(dep)
    return True


for lib, (tpl, names) in LIBS.items():
    for n in names:
        url = tpl.format(n)
        top.append((lib, n, url, load(url, lib)))

# ---------- destino de cada arquivo ----------
def dest(lib, f, item_type):
    rel = f.get("target") or f.get("path")
    t = f.get("type") or item_type
    base = os.path.basename(rel)
    if t == "registry:hook":
        return "hooks/" + base
    if t == "registry:lib":
        return "lib/" + base
    if lib in ("animate-ui", "kibo-ui") and f.get("target"):
        return rel
    if lib == "reactbits":
        return "components/reactbits/" + rel
    if lib == "motion-primitives":
        return "components/motion-primitives/" + base
    # magicui, aceternity, origin e o que sobrar: pasta própria da lib
    sub = rel.split("/ui/", 1)[1] if "/ui/" in rel else base
    return f"components/{lib}/{sub}"


written = {}   # caminho -> (lib, conteúdo)
moved = {}     # lib -> nomes de módulo que saíram de components/ui
collisions = []
for url, (lib, item) in items.items():
    for f in item.get("files", []):
        if "content" not in f:
            continue
        d = dest(lib, f, item.get("type"))
        prev = written.get(d)
        if prev and prev[1] != f["content"]:
            if d.startswith("lib/") or d.startswith("hooks/"):
                stem, ext = os.path.splitext(d)
                d = f"{stem}.{lib}{ext}"
                collisions.append(f"{lib}: {f.get('path')} -> {d}")
            else:
                collisions.append(f"{lib}: {d} sobrescreveria outro arquivo")
                continue
        written[d] = (lib, f["content"])
        if d.startswith(f"components/{lib}/") and lib in ("magicui", "aceternity", "origin"):
            moved.setdefault(lib, set()).add(os.path.splitext(d[len(f"components/{lib}/"):])[0])


def fix_imports(lib, code):
    code = re.sub(r"@/registry/magicui/", "@/components/magicui/", code)
    code = re.sub(r"@/registry/default/ui/", "@/components/origin/", code)
    code = code.replace("@/registry/default/lib/", "@/lib/").replace("@/registry/default/hooks/", "@/hooks/")
    code = code.replace("@repo/shadcn-ui/components/ui/", "@/components/ui/").replace("@repo/shadcn-ui/lib/", "@/lib/")
    for n in sorted(moved.get(lib, ()), key=len, reverse=True):
        code = re.sub(rf"([\"'])@/components/ui/{re.escape(n)}\1", rf"\1@/components/{lib}/{n}\1", code)
    return code


utils_existing = os.path.join(SRC, "lib/utils.ts")
for d, (lib, code) in written.items():
    path = os.path.join(SRC, d)
    if d == "lib/utils.ts" and os.path.exists(utils_existing):
        continue  # o cn() do shadcn já existe e é igual
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as fh:
        fh.write(fix_imports(lib, code))

# ---------- CSS ----------
def kebab(s):
    return re.sub(r"[A-Z]", lambda m: "-" + m.group(0).lower(), s)


def css_block(sel, body, ind=""):
    out = [f"{ind}{sel} {{"]
    for k, v in body.items():
        if isinstance(v, dict):
            out += css_block(k, v, ind + "  ")
        else:
            out.append(f"{ind}  {k if k.startswith('--') else kebab(k)}: {v};")
    out.append(f"{ind}}}")
    return out


theme, light, dark, blocks = {}, {}, {}, {}
for url, (lib, item) in items.items():
    cv = item.get("cssVars") or {}
    theme.update(cv.get("theme") or {})
    light.update(cv.get("light") or {})
    dark.update(cv.get("dark") or {})
    for k, v in (item.get("css") or {}).items():
        blocks[k] = v
    ext = ((item.get("tailwind") or {}).get("config") or {}).get("theme", {}).get("extend", {})
    for name, val in (ext.get("animation") or {}).items():
        theme[f"animate-{name}"] = val
    for name, frames in (ext.get("keyframes") or {}).items():
        blocks[f"@keyframes {name}"] = frames

lines = ["/* Gerado pelo instalador do arsenal: keyframes e variáveis dos componentes. */"]
if theme:
    lines += css_block("@theme inline", {"--" + k.lstrip("-"): v for k, v in theme.items()})
if light:
    lines += css_block(":root", {"--" + k.lstrip("-"): v for k, v in light.items()})
if dark:
    lines += css_block(".dark", {"--" + k.lstrip("-"): v for k, v in dark.items()})
for k, v in blocks.items():
    lines += css_block(k, v) if isinstance(v, dict) else [f"{k};"]
os.makedirs(os.path.join(SRC, "styles"), exist_ok=True)
open(os.path.join(SRC, "styles/arsenal.css"), "w").write("\n".join(lines) + "\n")

# ---------- dependências ----------
deps = set()
for url, (lib, item) in items.items():
    for dd in (item.get("dependencies") or []) + (item.get("devDependencies") or []):
        if dd not in BAD_DEPS:
            deps.add(dd)

manifest = {
    "components": [{"lib": l, "name": n, "url": u, "ok": ok} for l, n, u, ok in top],
    "files": sorted(written),
    "npm": sorted(deps),
    "shadcn_base": sorted(shadcn_base),
    "collisions": collisions,
    "errors": errors,
}
json.dump(manifest, open(os.path.join(sys.argv[2] if len(sys.argv) > 2 else ".", "manifest.json"), "w"), indent=2)
ok = sum(1 for *_, o in top if o)
print(f"componentes: {ok}/{len(top)}  arquivos: {len(written)}  npm: {len(deps)}")
print("shadcn base:", sorted(shadcn_base))
print("colisões:", collisions)
print("erros:", errors)
