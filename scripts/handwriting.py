"""Гар бичмэл фонтын үсэг бүрээс дүрс, үзгийн зам хоёрыг гаргаж lib/handwriting/*.json болгоно.

Нээлтийн үгийг жинхэнэ үзгээр бичиж байгаа мэт харуулахад (lib/handwriting.ts) хэрэглэнэ.
Дахин үүсгэх шаардлага зөвхөн фонт солих үед гарна:

  uv run --with fonttools,brotli,numpy,scipy,scikit-image,pillow,uharfbuzz scripts/handwriting.py

Фонтууд бүгд SIL Open Font License 1.1.
"""
import io, json, math, re, sys, urllib.request
from pathlib import Path

import numpy as np
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from skimage.morphology import skeletonize

LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
SIGNS = "0123456789.,!?&'’\"“”:-–()+"
CYRILLIC = "АБВГДЕЁЖЗИЙКЛМНОӨПРСТУҮФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмноөпрстуүфхцчшщъыьэюя"
FONTS = {
    "pinyon": ("Pinyon Script", False), "great-vibes": ("Great Vibes", True),
    "sacramento": ("Sacramento", False), "bad-script": ("Bad Script", True),
    "delafield": ("Mrs Saint Delafield", False), "comforter": ("Comforter", True),
    "kaushan": ("Kaushan Script", False), "pacifico": ("Pacifico", True),
    "caveat": ("Caveat", True),
}
PX = 640  # нэг em хэдэн цэгээр зурагдах
PAD = 420


def load(name):
    css = urllib.request.urlopen(f"https://fonts.googleapis.com/css2?family={name.replace(' ', '+')}").read().decode()
    font = TTFont(io.BytesIO(urllib.request.urlopen(re.findall(r"url\((.*?)\)", css)[0]).read()))
    complete(font)
    out = io.BytesIO()
    font.save(out)
    return font, out.getvalue()


def complete(font):
    """Ө, Ү-гүй кирилл фонтод О, V-ээс нь угсарч нэмнэ."""
    cmap = font.getBestCmap()
    if ord("Я") not in cmap or ord("Ө") in cmap:
        return
    glyphs = font.getGlyphSet()

    def box(ch):
        pen = BoundsPen(glyphs)
        glyphs[cmap[ord(ch)]].draw(pen)
        return pen.bounds

    thin = font["head"].unitsPerEm * 0.02
    slant = 0.36

    def add(ch, base, contour):
        pen = TTGlyphPen(glyphs)
        rec = DecomposingRecordingPen(glyphs)
        glyphs[cmap[ord(base)]].draw(rec)
        rec.replay(TransformPen(pen, (1, 0, 0, 1, 0, 0)))
        pen.moveTo(contour[0])
        for p in contour[1:]:
            pen.lineTo(p)
        pen.closePath()
        name = f"uni{ord(ch):04X}"
        font.setGlyphOrder(font.getGlyphOrder() + [name]) if name not in font.getGlyphOrder() else None
        font["glyf"][name] = pen.glyph()
        font["hmtx"][name] = font["hmtx"][cmap[ord(base)]]
        for table in font["cmap"].tables:
            if table.isUnicode():
                table.cmap[ord(ch)] = name

    for ch, base in ("ӨО", "өо"):
        x0, y0, x1, y1 = box(base)
        w, mid = x1 - x0, (y0 + y1) / 2
        a, b = x0 + w * 0.2, x1 - w * 0.2
        add(ch, base, [tuple(map(round, p)) for p in ((a, mid - thin), (b, mid - thin * 0.3), (b, mid + thin * 1.7), (a, mid + thin))])
    for ch, base in ("ҮV", "үv"):
        x0, y0, x1, y1 = box(base)
        coords = font["glyf"][cmap[ord(base)]].getCoordinates(font["glyf"])[0]
        foot = min(coords, key=lambda p: p[1])[0]
        drop = (y1 - y0) * (0.85 if ch == "ү" else 0.38)
        t = thin * 1.5
        add(ch, base, [tuple(map(round, p)) for p in ((foot - t, y0 + t * 2.4), (foot - t - drop * slant, y0 - drop), (foot + t * 0.6 - drop * slant, y0 - drop), (foot + t * 1.4, y0 + t * 2.4))])


def outline(font, name, k):
    rec = DecomposingRecordingPen(font.getGlyphSet())
    font.getGlyphSet()[name].draw(rec)
    f = lambda p: f"{round(p[0] * k)} {round(-p[1] * k)}"
    d = []
    for op, a in rec.value:
        if op == "moveTo": d.append("M" + f(a[0]))
        elif op == "lineTo": d.append("L" + f(a[0]))
        elif op == "curveTo": d.append("C" + " ".join(map(f, a)))
        elif op == "qCurveTo":
            pts = list(a)
            if pts[-1] is None:  # эхлэх цэггүй битүү муруй
                pts = pts[:-1]
                start = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2)
                d.append("M" + f(start))
                pts.append(start)
            for i, c in enumerate(pts[:-1]):
                n = pts[i + 1]
                end = n if i == len(pts) - 2 else ((c[0] + n[0]) / 2, (c[1] + n[1]) / 2)
                d.append(f"Q{f(c)} {f(end)}")
            if len(pts) == 1: d.append("L" + f(pts[0]))
        elif op == "closePath": d.append("Z")
    return "".join(d)


# ---- үзгийн зам ----

def graph(sk):
    """Нимгэн ясыг зангилаа, ирмэг болгоно."""
    pix = set(map(tuple, np.argwhere(sk)))
    near = lambda p: [(p[0] + a, p[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (p[0] + a, p[1] + b) in pix]
    nodes = {p for p in pix if len(near(p)) != 2}
    where, centers = {}, []
    for p in sorted(nodes):
        if p in where: continue
        group, todo = [], [p]
        where[p] = len(centers)
        while todo:
            q = todo.pop()
            group.append(q)
            for n in near(q):
                if n in nodes and n not in where:
                    where[n] = len(centers)
                    todo.append(n)
        centers.append(tuple(np.mean(group, axis=0)))
    edges, seen = [], set()
    for p in sorted(nodes):
        for n in near(p):
            if n in nodes or n in seen: continue
            path, prev, cur = [centers[where[p]], n], p, n
            seen.add(n)
            while True:
                step = [q for q in near(cur) if q != prev and q not in seen]
                end = [q for q in near(cur) if q in nodes and q != prev]
                if end and not (len(path) == 2 and where[end[0]] == where[p] and step and step[0] not in nodes):
                    path.append(centers[where[end[0]]])
                    edges.append([where[p], where[end[0]], path])
                    break
                if not step:
                    centers.append(cur)
                    edges.append([where[p], len(centers) - 1, path])
                    break
                prev, cur = cur, step[0]
                seen.add(cur)
                path.append(cur)
    left = {p for p in pix if p not in seen and p not in nodes}
    while left:  # зангилаагүй битүү тойрог
        start = min(left)
        path, cur = [start], start
        left.discard(start)
        while True:
            step = [q for q in near(cur) if q in left]
            if not step: break
            cur = step[0]
            left.discard(cur)
            path.append(cur)
        path.append(start)
        centers.append(start)
        edges.append([len(centers) - 1, len(centers) - 1, path])
    # Цэг мэт нэг л зангилаа
    used = {n for e in edges for n in e[:2]}
    dots = [c for i, c in enumerate(centers) if i not in used]
    return centers, edges, dots


length = lambda path: float(np.sum(np.hypot(*np.diff(np.array(path), axis=0).T))) if len(path) > 1 else 0.0


def prune(centers, edges, dist):
    """Булангийн үсэнцрийг хасаж, хоёр ирмэгтэй болсон зангилааг залгана."""
    r = lambda i: dist[int(round(centers[i][0])), int(round(centers[i][1]))]
    while True:
        deg = {}
        for a, b, _ in edges:
            deg[a] = deg.get(a, 0) + 1
            deg[b] = deg.get(b, 0) + 1
        spur = [e for e in edges if e[0] != e[1] and (deg[e[0]] == 1) != (deg[e[1]] == 1) and length(e[2]) < 1.45 * r(e[0] if deg[e[0]] > 1 else e[1]) + 3]
        if spur:
            edges.remove(min(spur, key=lambda e: length(e[2])))
        else:
            pair = None
            for n, d in deg.items():
                own = [e for e in edges if n in e[:2]]
                if d == 2 and len(own) == 2:
                    pair = (n, *own)
                    break
            if not pair: return edges
            n, e, f = pair
            edges.remove(e); edges.remove(f)
            p = e[2] if e[1] == n else e[2][::-1]
            q = f[2] if f[0] == n else f[2][::-1]
            edges.append([e[0] if e[1] == n else e[1], f[1] if f[0] == n else f[0], p + q[1:]])


def trace(centers, edges, dist):
    r = lambda i: dist[int(round(centers[i][0])), int(round(centers[i][1]))]
    free, strokes, bridges = list(range(len(edges))), [], {}

    def out(node, i, flip):
        return edges[i][2][::-1] if flip else edges[i][2]

    def leaving(node, pool):
        for i in pool:
            if edges[i][0] == node: yield i, False
            if edges[i][1] == node: yield i, True

    def heading(path, reach):
        a, total = np.array(path[0]), 0
        for p, q in zip(path, path[1:]):
            total += math.dist(p, q)
            if total >= reach: break
        v = np.array(q) - a
        return v / (np.hypot(*v) or 1)

    while free:
        deg = {}
        for i in free:
            for n in edges[i][:2]: deg[n] = deg.get(n, 0) + 1
        every = {}
        for a, b, _ in edges:
            every[a] = every.get(a, 0) + 1
            every[b] = every.get(b, 0) + 1
        node = min(deg, key=lambda n: (every[n] > 1, centers[n][1] + 0.35 * centers[n][0]))
        path = [centers[node]]
        while True:
            reach = max(14, 2.2 * r(node))
            come = -heading(path[::-1], reach) if len(path) > 1 else None
            options = []
            for i, flip in leaving(node, free):
                p = out(node, i, flip)
                options.append((heading(p, reach), [(i, flip)]))
            # Огтлолцол дээрх богино гүүрээр цаашаа шулуун гарна
            for i, flip in leaving(node, range(len(edges))):
                if length(edges[i][2]) > 3.2 * r(node) + 8 or edges[i][0] == edges[i][1] or bridges.get(i, 0) > 1: continue
                far = edges[i][0] if flip else edges[i][1]
                for j, g in leaving(far, free):
                    if j != i: options.append((heading(out(far, j, g), reach), [(i, flip), (j, g)]))
            if not options: break
            if come is None: pick = options[0]
            else:
                pick = max(options, key=lambda o: float(np.dot(o[0], come)) - 0.05 * len(o[1]))
                if float(np.dot(pick[0], come)) < -0.25: break
            for i, flip in pick[1]:
                path = path + out(node, i, flip)[1:]
                node = edges[i][0] if flip else edges[i][1]
                bridges[i] = bridges.get(i, 0) + 1
                if i in free: free.remove(i)
        strokes.append(path)
    # Зөвхөн бусад зураасаар дамжсан гүүр үлдсэн бол тэр нь аль хэдийн харагдсан
    top = max(map(length, strokes))
    strokes = [s if (s[-1][1] - s[0][1]) + 0.7 * (s[-1][0] - s[0][0]) >= 0 else s[::-1] for s in strokes]
    return [s for s in strokes if length(s) >= 0.45 * top] + [s for s in strokes if length(s) < 0.45 * top]


def simplify(p, eps):
    if len(p) < 3: return p
    a, b = p[0], p[-1]
    v = b - a
    n = np.hypot(*v)
    d = np.abs(np.cross(v, p - a)) / n if n > 1e-6 else np.hypot(*(p - a).T)
    i = int(np.argmax(d))
    if d[i] <= eps and n > 1e-6: return np.array([a, b])
    if i in (0, len(p) - 1): return np.array([a, b])
    return np.vstack([simplify(p[: i + 1], eps)[:-1], simplify(p[i:], eps)])


def pen_strokes(pil, ch):
    size = (PX * 3 + 2 * PAD, PX * 2 + 2 * PAD)
    img = Image.new("L", size)
    base = PAD + PX
    ImageDraw.Draw(img).text((PAD, base), ch, font=pil, fill=255, anchor="ls")
    ink = np.array(img) > 127
    if not ink.any(): return [], 1.0
    dist = ndimage.distance_transform_edt(ink)
    parts, count = ndimage.label(ink, np.ones((3, 3)))
    groups = []
    for n in range(1, count + 1):
        part = parts == n
        if part.sum() < 30: continue
        centers, edges, dots = graph(skeletonize(part))
        edges = prune(centers, edges, dist)
        found = trace(centers, edges, dist) if edges else []
        found += [[c, (c[0], c[1] + 2)] for c in dots] if not found else []
        groups.append((part.sum(), np.argwhere(part)[:, 1].min(), found))
    big = max(g[0] for g in groups)
    # Үндсэн бие эхэлж, цэг, өргөлт сүүлд нь
    groups.sort(key=lambda g: (g[0] < big * 0.3, g[1]))
    cover = Image.new("L", size)
    draw = ImageDraw.Draw(cover)
    out, k = [], 1000 / PX
    for _, _, found in groups:
        for path in found:
            p = np.array(path, float)
            wide = float(np.percentile(ndimage.map_coordinates(dist, p.T, order=1), 96)) * 2 * 1.16 + 7
            if len(p) > 8:
                smooth = ndimage.gaussian_filter1d(p, 3, axis=0, mode="nearest")
                smooth[0], smooth[-1] = p[0], p[-1]
                p = smooth
            p = simplify(p, 1.1)
            line = [(x, y) for y, x in p]
            draw.line(line, fill=255, width=round(wide), joint="curve")
            for x, y in line: draw.ellipse([x - wide / 2, y - wide / 2, x + wide / 2, y + wide / 2], fill=255)
            pts = [(round((x - PAD) * k), round((y - base) * k)) for x, y in line]
            out.append([round(wide * k), round(max(length(line) * k, 1)), "M" + "L".join(f"{x} {y}" for x, y in pts)])
    return out, float((ink & (np.array(cover) > 0)).sum() / ink.sum())


def main():
    folder = Path(__file__).parent.parent / "lib" / "handwriting"
    folder.mkdir(exist_ok=True)
    for key, (name, cyrillic) in FONTS.items():
        if sys.argv[1:] and key not in sys.argv[1:]: continue
        font, data = load(name)
        cmap, k = font.getBestCmap(), 1000 / font["head"].unitsPerEm
        pil = ImageFont.truetype(io.BytesIO(data), PX, layout_engine=ImageFont.Layout.BASIC)
        chars = [c for c in LATIN + SIGNS + (CYRILLIC if cyrillic else "") if ord(c) in cmap]
        glyphs, weak = {}, []
        for ch in chars:
            strokes, seen = pen_strokes(pil, ch)
            if seen < 0.985: weak.append(f"{ch}:{seen:.3f}")
            glyphs[ch] = [round(font["hmtx"][cmap[ord(ch)]][0] * k), outline(font, cmap[ord(ch)], k), strokes]
        face = hb.Font(hb.Face(data))
        kern = {}
        for a in chars:
            for b in chars:
                if (a in CYRILLIC) != (b in CYRILLIC) and a.isalpha() and b.isalpha(): continue
                buf = hb.Buffer()
                buf.add_str(a + b)
                buf.guess_segment_properties()
                hb.shape(face, buf, {"liga": False, "calt": False, "clig": False})
                pos = buf.glyph_positions
                if len(pos) != 2: continue
                v = round(pos[0].x_advance * k) - glyphs[a][0]
                if abs(v) > 4: kern[a + b] = v
        out = {"font": name, "space": round(font["hmtx"][cmap[32]][0] * k), "glyphs": glyphs, "kern": kern}
        file = folder / f"{key}.json"
        file.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
        print(f"{key}: {len(glyphs)} үсэг, {len(kern)} хос, {file.stat().st_size // 1024} КБ, дутуу: {' '.join(weak) or '-'}")


main()
