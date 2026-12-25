"""One smooth surface round a dressed body, from which every garment is cut.

The avatars wear shirts, ties, open jackets and vests. Cloth grown straight from those meshes follows every lapel and
armhole, and whatever lies below pokes through as soon as an arm moves. So the clothed body is first wrapped: a field of
distances to its surface is closed over gaps of a few centimetres, and the wrapping is taken from that field.
"""
import bpy
import numpy as np
from mathutils.bvhtree import BVHTree


def surface(field, origin, h):
    """Surface nets: quads round the zero of a field that is positive outside."""
    inside = field < 0
    n = np.array(field.shape)
    crossed = np.zeros(n - 1, np.int32)
    total = np.zeros((*(n - 1), 3))
    corner = np.array([(x, y, z) for x in (0, 1) for y in (0, 1) for z in (0, 1)])
    for a in range(8):
        for b in range(a + 1, 8):
            d = corner[b] - corner[a]
            if np.abs(d).sum() != 1:
                continue
            at = lambda c, g: g[c[0]:n[0] - 1 + c[0], c[1]:n[1] - 1 + c[1], c[2]:n[2] - 1 + c[2]]
            fa, fb = at(corner[a], field), at(corner[b], field)
            cut = (fa < 0) != (fb < 0)
            t = np.where(cut, fa / np.where(cut, fa - fb, 1), 0)
            crossed += cut
            for k in range(3):
                total[..., k] += np.where(cut, corner[a][k] + t * d[k], 0)
    live = crossed > 0
    ids = np.full(live.shape, -1)
    ids[live] = np.arange(live.sum())
    v = (np.argwhere(live) + total[live] / crossed[live][:, None]) * h + origin
    faces = []
    for k in range(3):
        u, w = (k + 1) % 3, (k + 2) % 3
        lo = [slice(1, -1)] * 3
        lo[k] = slice(0, -1)
        hi = list(lo)
        hi[k] = slice(1, None)
        a, b = inside[tuple(lo)], inside[tuple(hi)]
        for sign in (True, False):
            q = np.argwhere(a & ~b if sign else b & ~a)
            if not len(q):
                continue
            q[:, u] += 1
            q[:, w] += 1
            step = lambda du, dw: ids[tuple((q - du * np.eye(3, dtype=int)[u] - dw * np.eye(3, dtype=int)[w]).T)]
            ring = np.stack([step(1, 1), step(0, 1), step(0, 0), step(1, 0)], 1)
            ring = ring[(ring >= 0).all(1)]
            faces.append(ring if sign else ring[:, ::-1])
    return v, np.concatenate(faces)


def flood(free, seeds):
    """The part of a grid that can be reached from the seeds."""
    out = seeds & free
    while True:
        grown = out.copy()
        for k in range(3):
            a, b = [slice(None)] * 3, [slice(None)] * 3
            a[k], b[k] = slice(1, None), slice(0, -1)
            grown[tuple(a)] |= out[tuple(b)]
            grown[tuple(b)] |= out[tuple(a)]
        grown &= free
        if (grown == out).all():
            return out
        out = grown


def mend(v, faces, passes=3):
    """Needles left by the simplification: the long side is turned, so that no triangle is flat or faces inwards."""
    for _ in range(passes):
        side = {}
        for i, f in enumerate(faces):
            for a, b in zip(f, f[1:] + f[:1]):
                side[a, b] = i
        done, out = set(), {}
        for i, f in enumerate(faces):
            if i in done or len(f) != 3:
                continue
            edges = [(np.linalg.norm(v[f[k]] - v[f[k - 1]]), k) for k in range(3)]
            longest, k = max(edges)
            area = np.linalg.norm(np.cross(v[f[1]] - v[f[0]], v[f[2]] - v[f[0]]))
            if area > longest * longest * .06:
                continue
            a, b, tip = f[k - 1], f[k], f[k - 2]
            other = side.get((b, a))
            if other is None or other in done or other == i:
                continue
            far = [q for q in faces[other] if q not in (a, b)]
            if len(far) != 1 or (tip, far[0]) in side or (far[0], tip) in side:
                continue
            done |= {i, other}
            out[i], out[other] = (a, far[0], tip), (far[0], b, tip)
        if not out:
            break
        faces = [out.get(i, f) for i, f in enumerate(faces)]
    return faces


def wrap(co, faces, low, high, offset=.004, gap=.032, h=.0135, smooth=6, count=3400):
    """The body as a tailor's dummy: returns vertices, triangles and normals between two heights."""
    tree = BVHTree.FromPolygons([tuple(p) for p in co], [tuple(int(i) for i in f) for f in faces])
    near = co[(co[:, 2] > low - .1) & (co[:, 2] < high + .1)]
    lo = np.array([near[:, 0].min(), near[:, 1].min(), low]) - (gap * 2.2, gap * 2.2, 0)
    hi = np.array([near[:, 0].max(), near[:, 1].max(), high]) + (gap * 2.2, gap * 2.2, 0)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    grid = lo + np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3) * h
    far = gap * 2.4

    def distance(bvh):
        out = np.full(len(grid), far)
        for i, p in enumerate(grid.tolist()):
            hit = bvh.find_nearest(p, far)
            if hit[3] is not None:
                out[i] = hit[3]
        return out.reshape(n)
    d = distance(tree)
    seeds = np.zeros(n, bool)
    seeds[[0, -1]] = True
    seeds[:, [0, -1]] = True
    out = flood(d > gap, seeds)
    f = np.where(out | (d <= gap), d - gap, -(far - gap))
    v, q = surface(f, lo, h)
    d2 = distance(BVHTree.FromPolygons([tuple(p) for p in v], [tuple(int(i) for i in t) for t in q]))
    v, q = surface(np.where(out, d2, -d2) + gap - offset, lo, h)
    # Taubin smoothing takes the steps of the grid away without shrinking the arms
    a = np.concatenate([q[:, [i, (i + 1) % 4]] for i in range(4)])
    a = np.unique(np.sort(a, 1), axis=0)
    deg = np.bincount(a.ravel(), minlength=len(v))[:, None]
    for _ in range(smooth):
        for k in (.55, -.57):
            s = np.zeros_like(v)
            np.add.at(s, a[:, 0], v[a[:, 1]])
            np.add.at(s, a[:, 1], v[a[:, 0]])
            v = v + (s / np.maximum(deg, 1) - v) * k
    me = bpy.data.meshes.new('wrap')
    me.from_pydata([tuple(p) for p in v], [], [tuple(int(i) for i in t) for t in q])
    obj = bpy.data.objects.new('wrap', me)
    bpy.context.scene.collection.objects.link(obj)
    m = obj.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1, count / (2 * len(q)))
    m.use_collapse_triangulate = True
    g = bpy.context.evaluated_depsgraph_get()
    done = obj.evaluated_get(g).to_mesh()
    v = np.array([p.co for p in done.vertices])
    t = mend(v, [tuple(p.vertices) for p in done.polygons])
    nr = np.array([p.normal for p in done.vertices])
    bpy.data.objects.remove(obj)
    centre = v[:, :2].mean(0)
    chest = (np.abs(v[:, 0]) < .1) & (v[:, 1] < centre[1])
    if nr[chest][:, 1].mean() > 0:  # front faces look forward
        t, nr = [f[::-1] for f in t], -nr
    return v, t, nr


def borrow(v, co, weights, passes, faces, k=6):
    """Bone weights for new points from the nearest points of the body, then evened out along the cloth."""
    out = []
    for i in range(0, len(v), 400):
        d = np.linalg.norm(v[i:i + 400, None] - co[None], axis=2)
        near = np.argpartition(d, k, axis=1)[:, :k]
        for row, ids in enumerate(near):
            w = 1 / (d[row][ids] + .004) ** 2
            w /= w.sum()
            acc = {}
            for j, x in zip(ids, w):
                for b, y in weights[j].items():
                    acc[b] = acc.get(b, 0) + x * y
            out.append(acc)
    nb = [set() for _ in v]
    for f in faces:
        for a, b in zip(f, f[1:] + f[:1]):
            nb[a].add(b)
            nb[b].add(a)
    for _ in range(passes):
        new = []
        for i, w in enumerate(out):
            acc = {b: x * .4 for b, x in w.items()}
            for j in nb[i]:
                for b, x in out[j].items():
                    acc[b] = acc.get(b, 0) + x * .6 / len(nb[i])
            new.append(acc)
        out = new
    return out
