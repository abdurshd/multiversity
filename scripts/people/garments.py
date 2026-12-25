"""Cloth, headwear and hair for the period characters. Works on a rigged avatar in Blender.

Coordinates are metres, Z up, the figure faces -Y and its left hand is +X.
Every builder returns (vertices, faces, uvs per face corner, weights per vertex, material name).
"""
import math
import numpy as np

SEG = 56


class Piece:
    def __init__(self, material):
        self.material = material
        self.v, self.f, self.uv, self.w = [], [], [], []

    def add(self, v, f, uv, w):
        o = len(self.v)
        self.v += [tuple(p) for p in v]
        self.f += [tuple(i + o for i in t) for t in f]
        self.uv += uv
        self.w += w
        return self


def grid(piece, rows, weights, closed=True, uvscale=(3.0, 1.0)):
    """rows: list of (n,3) arrays. closed joins the last column to the first."""
    n = len(rows[0])
    v = np.concatenate(rows)
    f, uv = [], []
    cols = n if closed else n - 1
    lens = [0.0]
    for a, b in zip(rows, rows[1:]):
        lens.append(lens[-1] + float(np.mean(np.linalg.norm(np.asarray(b) - np.asarray(a), axis=1))))
    for r in range(len(rows) - 1):
        for c in range(cols):
            d = (c + 1) % n
            f.append((r * n + c, r * n + d, (r + 1) * n + d, (r + 1) * n + c))
            u0, u1 = c / cols * uvscale[0], (c + 1) / cols * uvscale[0]
            uv.append([(u0, lens[r] * uvscale[1] * 2.4), (u1, lens[r] * uvscale[1] * 2.4),
                       (u1, lens[r + 1] * uvscale[1] * 2.4), (u0, lens[r + 1] * uvscale[1] * 2.4)])
    # wind the faces outwards: lights and shadow offsets both read the normal
    out = v - np.repeat([np.asarray(r).mean(0) for r in rows], n, axis=0)
    a, b, c = (v[[q[k] for q in f]] for k in (0, 1, 3))
    if (np.cross(b - a, c - a) * out[[q[0] for q in f]]).sum() < 0:
        f = [q[::-1] for q in f]
        uv = [q[::-1] for q in uv]
    return piece.add(v, f, uv, weights)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Body:
    """Rest pose measurements used to fit clothes on any of the avatars."""

    def __init__(self, co, dominant, joints):
        self.co, self.dom, self.j = co, dominant, joints
        low = np.array([any(k in d for k in ('Thigh', 'Calf', 'Pelvis', 'Spine', 'Foot')) and 'Toe' not in d for d in dominant])
        self.lower = co[low]
        self.waist = joints['Bip01 Spine'][2] + 0.035
        self.head = joints['Bip01 Head']
        h = co[[d == 'Bip01 Head' or 'Eye' in d or 'Mouth' in d for d in dominant]]
        self.crown = h[:, 2].max()
        self.eye = (joints['Bip01 LEye'][2] + joints['Bip01 REye'][2]) / 2
        skull = h[(h[:, 2] > self.eye + 0.02) & (h[:, 2] < self.eye + 0.075)]
        self.skull = (skull[:, 0].max() - skull[:, 0].min()) / 2, (skull[:, 1].max() - skull[:, 1].min()) / 2
        self.skull_y = (skull[:, 1].max() + skull[:, 1].min()) / 2

    def radius(self, z, band=0.04):
        """Convex outline of the hips and legs at one height, by direction."""
        p = self.lower[np.abs(self.lower[:, 2] - z) < band]
        c = np.array([0, float(np.median(self.lower[np.abs(self.lower[:, 2] - self.waist) < 0.06][:, 1]))])
        ang = np.linspace(0, 2 * math.pi, SEG, endpoint=False)
        d = np.stack([np.sin(ang), -np.cos(ang)], 1)  # 0 = front
        s = ((p[:, None, :2] - c) * d[None]).sum(2).max(0) if len(p) else np.zeros(SEG)
        # polar radius of the support polygon
        r = np.min([s[k] / np.maximum(np.cos(ang - ang[k]), 1e-3) + (np.cos(ang - ang[k]) < 0.12) * 9 for k in range(SEG)], axis=0)
        return ang, d, r, c


def leg_weights(x, z, body, stiff=0.0):
    """Blend from the pelvis to both thighs and calves going down."""
    hip = body.j['Bip01 L Thigh'][2]
    knee = body.j['Bip01 L Calf'][2]
    down = float(smooth(hip + 0.08, hip - 0.24, z)) * (1 - stiff)
    calf = float(smooth(knee + 0.12, knee - 0.3, z)) * 0.5
    side = float(np.clip(0.5 + x / 0.2, 0, 1))
    w = {'Bip01 Pelvis': 1 - down * 0.86}
    for name, s in (('L', side), ('R', 1 - side)):
        w[f'Bip01 {name} Thigh'] = down * 0.86 * s * (1 - calf)
        w[f'Bip01 {name} Calf'] = down * 0.86 * s * calf
    return w


def apron(gown, material, body, bottom, half=1.0, lift=.012):
    """A cloth laid over the front of a gown: it borrows the gown's own folds, so the two never cross."""
    c = body.radius(body.waist)[3]
    out, ids = Piece(material), {}
    turn = lambda k: math.atan2(gown.v[k][0] - c[0], c[1] - gown.v[k][1])
    for f, uv in zip(gown.f, gown.uv):
        if all(abs(turn(k)) < half and gown.v[k][2] > bottom for k in f):
            for k in f:
                if k not in ids:
                    ids[k] = len(out.v)
                    x, y, z = gown.v[k]
                    a = turn(k)
                    out.v.append((x + math.sin(a) * lift, y - math.cos(a) * lift, z))
                    out.w.append(gown.w[k])
            out.f.append([ids[k] for k in f])
            out.uv.append(uv)
    return out


def skirt(body, material, top, bottom, flare=0.05, clear=0.02, folds=9, depth=0.012, gap=0.0, seed=1, stiff=0.0, back=0.0, hem=None, start=None, hold=None):
    """A hanging skirt, coat tail or robe. gap = half angle in radians left open at the front, or that angle at the top and at the hem.
    start: how far out the cloth above it ends, so that both make one coat. hold: bone weights of that cloth."""
    gap = gap if isinstance(gap, tuple) else (gap * .55, gap)
    rng = np.random.default_rng(seed)
    phase, phase2 = rng.uniform(0, 6.28, 2)
    zs = np.linspace(top, bottom, max(6, int((top - bottom) / 0.055)))
    prev = None
    rows, weights = [], []
    for z in zs:
        ang, d, r, c = body.radius(z)
        t = (top - z) / max(top - bottom, 1e-3)
        r = r + clear
        if prev is not None:
            r = np.maximum(r, prev)
        prev = r.copy()
        shown = r + flare * t ** 1.15 + back * t * np.clip(-np.cos(ang), 0, 1)
        shown = shown + depth * t ** 0.8 * (np.cos(ang * folds + phase + 0.5 * np.sin(z * 9)) + 0.5 * np.cos(ang * (folds * 2 - 3) + phase2))
        if start is not None:
            k = smooth(0, .16, top - z)
            shown = start * (1 - k) + np.maximum(shown, start * .97) * k
        if any(gap):
            # resample the ring so it starts and ends at the front edges
            half = gap[0] + (gap[1] - gap[0]) * t
            a2 = np.linspace(half, 2 * math.pi - half, SEG + 1)
            shown = np.interp(a2, np.r_[ang, 2 * math.pi], np.r_[shown, shown[0]])
            ang = a2
        pts = np.stack([c[0] + np.sin(ang) * shown, c[1] - np.cos(ang) * shown, np.full(len(ang), z)], 1)
        rows.append(pts)
        legs = [leg_weights(p[0], z, body, stiff) for p in pts]
        if hold is not None and top - z < .16:
            k = float(smooth(0, .16, top - z))
            legs = [{b: a.get(b, 0) * (1 - k) + w.get(b, 0) * k for b in {*a, *w}} for a, w in zip(hold(pts), legs)]
        weights += legs
    gap = any(gap)
    p = grid(Piece(material), rows, weights, closed=not gap)
    out = [p]
    if hem:
        width, name = hem
        band = Piece(name)
        zc = bottom
        lift = 0.006
        rr = [rows[-1].copy(), rows[-1] * 0.0 + rows[-1]]
        k = max(1, int(round(width / (abs(zs[1] - zs[0])))))
        rr = [r.copy() for r in rows[-1 - k:]]
        for r in rr:
            m = r[:, :2].mean(0)
            v = r[:, :2] - m
            r[:, :2] += v / np.linalg.norm(v, axis=1, keepdims=True) * lift
        ww = []
        for r in rr:
            ww += [leg_weights(q[0], q[2], body, stiff) for q in r]
        grid(band, rr, ww, closed=not gap, uvscale=(10, 1))
        out.append(band)
        if gap:  # front edges
            for edge in (0, -1):
                e = Piece(name)
                line = np.array([r[edge] for r in rows])
                inward = np.array([r[1 if edge == 0 else -2] for r in rows]) - line
                inward /= np.linalg.norm(inward, axis=1, keepdims=True)
                out_dir = np.array([[0, -1, 0]])
                strip = [np.stack([l + out_dir[0] * lift, l + i * width * 0.8 + out_dir[0] * lift]) for l, i in zip(line, inward)]
                if edge == 0:
                    strip = [s[::-1] for s in strip]
                ww = []
                for s in strip:
                    ww += [leg_weights(q[0], q[2], body, stiff) for q in s]
                grid(e, strip, ww, closed=False, uvscale=(1, 1))
                out.append(e)
    return out


def ring(body, material, z, height, clear, bone='Bip01 Spine', bulge=0.004, uv=(6, 1)):
    ang, d, r, c = body.radius(z, 0.05)
    # torso points at the waist can include the hands in some poses, so the profile is capped
    r = np.minimum(r, 0.26)
    rows, w = [], []
    for k in range(5):
        t = k / 4
        rad = r + clear + bulge * math.sin(math.pi * t)
        rows.append(np.stack([c[0] + np.sin(ang) * rad, c[1] - np.cos(ang) * rad, np.full(SEG, z + height / 2 - height * t)], 1))
        w += [{bone: 0.65, 'Bip01 Pelvis': 0.35}] * SEG
    return grid(Piece(material), rows, w, uvscale=uv)


# ─── Headwear: revolved profiles fitted to the skull ───────────────────────
def lathe(body, material, profile, seg=40, tilt=0.0, squash=1.0, shape=None, dz=0.0, dy=0.0):
    """profile: (radius relative to the skull, height above the eyes in metres)."""
    sx, sy = body.skull
    rows, w = [], []
    ang = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    for rad, h in profile:
        rx, ry = sx * rad, sy * rad * squash
        x, y, z = np.sin(ang) * rx, -np.cos(ang) * ry, np.full(seg, h)
        if shape is not None:
            x, y, z = shape(ang, x, y, z, rad, h)
        y2 = y * math.cos(tilt) - z * math.sin(tilt)
        z2 = y * math.sin(tilt) + z * math.cos(tilt)
        rows.append(np.stack([x, y2 + body.skull_y + dy, z2 + body.eye + dz], 1))
        w += [{'Bip01 Head': 1.0}] * seg
    return grid(Piece(material), rows, w, uvscale=(4, 1.6))


def hood(body, material, rings, tilt=90.0, up=.0, arc=None, wave=0.0, seg=36, hold=None, gather=0.0):
    """Caps, bonnets and shawls: rings about an axis that leans back by tilt degrees.
    rings: (way along the axis, half width, reach towards the forehead or crown, reach towards the nape or chin)."""
    t = math.radians(tilt)
    c = np.array([0, body.skull_y, body.eye + up])
    axis, side = np.array([0, math.sin(t), math.cos(t)]), np.array([0, -math.cos(t), math.sin(t)])
    a = np.linspace(-arc, math.pi + arc, seg) if arc is not None else np.linspace(0, 2 * math.pi, seg, endpoint=False)
    rows = []
    for k, (d, rx, top, low) in enumerate(rings):
        ruffle = 1 + wave * np.cos(a * 17) * (k < 2) + gather * (np.cos(a * 21 + .6 * np.sin(a * 3)) + .5 * np.sin(a * 5 + k)) * (2 < k < len(rings) - 2)
        v = np.where(np.sin(a) > 0, top, low) * np.sin(a) * ruffle
        rows.append(c + axis * d + np.outer(np.cos(a) * rx * ruffle, (1, 0, 0)) + np.outer(v, side))
    return grid(Piece(material), rows, [hold or {'Bip01 Head': 1.0}] * (seg * len(rows)), closed=arc is None, uvscale=(3, 1.6))


def knot(body, material, z, y, size=.02, fall=.07):
    """Two ends tied under the chin."""
    p = Piece(material)
    w = {'Bip01 Head': .8, 'Bip01 Neck': .2}
    c = np.array([0, y, z])
    box(p, c, (size * .55, size * .5, size * .55), w)
    for s in (-1, 1):
        tube(p, [c, c + (s * size * .9, -.006, -.012), c + (s * size * 1.5, -.004, -fall * .6), c + (s * size * 1.2, .0, -fall)], [size * .3, size * .5, size * .55, size * .1], w, 7)
    return p


def headscarf(body, skin, face, hem=.066, gap=.006, seg=64, rings=20):
    """A square of cloth folded over the head and tied under the chin. It lies tight over whatever stands out most, as a cloth under tension does.
    skin: the places of the head's surface, face: how far forward the eyes lie, hem: height of its front edge above the eyes.
    Also gives what presses the places of a head inside it."""
    rng = np.random.default_rng(3)
    d = np.concatenate([rng.normal(size=(1400, 3)), rng.normal(size=(700, 3)) * .4 + (0, 1, 0)])
    d /= np.linalg.norm(d, axis=1)[:, None]
    reach = np.concatenate([(d[i:i + 100] @ skin.T).max(1) for i in range(0, len(d), 100)]) + gap
    mid = body.eye - .012
    def out(y, a):  # from the axis through the head to the cloth
        u = np.stack([np.cos(a), np.zeros_like(a), np.sin(a)], 1)
        toward = u @ d.T
        room = reach[None] - np.stack([np.zeros_like(y), y, np.full_like(y, mid)], 1) @ d.T
        return np.where(toward > .03, room / np.maximum(toward, .03), 9).min(1).clip(0)
    back = min((reach[i] - mid * d[i, 2]) / d[i, 1] for i in np.nonzero(d[:, 1] > .6)[0]) - .001
    def lies(y, a):  # round at the back, where the axis comes out
        return np.minimum(out(y, a), 1.04 * out(np.full_like(a, face + .086), a) * np.sqrt(np.clip(1 - ((y - face - .086).clip(0) / (back - face - .086)) ** 2, 0, 1)))
    a = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    # its edge: over the brow where the forehead bends back, before the ears, close under the chin
    ys = np.linspace(face - .03, face + .05, 60)
    high = mid + out(ys, np.full(60, math.pi / 2))
    brow = np.clip(ys[np.argmax(high > body.eye + hem)], face - .006, face + .014)
    side, chin = face + .043, face + .017
    ease = lambda t: t * t * (3 - 2 * t)
    rim = lambda s: np.where(s > 0, side + (brow - side) * ease(np.abs(s)), side + (chin - side) * ease(np.abs(s)))
    s = np.sin(a)
    edge = rim(s)
    rows, w = [], []
    for k in range(-1, rings + 1):
        t = max(0, k) / rings
        y = edge + (back - edge) * math.sin(t * math.pi / 2)
        r = lies(y, a)
        # creases run from the knot over the cheeks to the back of the head, and deepen behind, where the cloth is gathered
        under = np.clip(.35 - s, 0, 1) / 1.35
        ply = .0030 * np.sin(a * 13 + 3.2 * t + .8 * np.sin(a * 2)) * (.25 + .75 * under) + .0022 * np.sin(a * 7 - 5 * t + 1)
        r = r + (ply + .004 * under * math.sin(t * math.pi)) * min(1, r.mean() / .04)
        if k < 0:  # the hem is turned in
            r, y = r - .005, y + .004
        elif k == 0:
            r = r + .0015
        rows.append(np.stack([np.cos(a) * r, y, mid + s * r], 1))
        w += [{'Bip01 Head': 1.0}] * seg
    P = [grid(Piece('hat'), rows, w, uvscale=(3, 1.6))]
    # the corner of the square hangs over the nape
    t, u = np.linspace(0, 1, 16), np.linspace(-1, 1, 15)
    straight = d[:, 1] > .05
    def behind(x, z):  # how far back the cloth on the head reaches there
        flat = ((reach[None, straight] - np.stack([x, z], 1) @ d[straight][:, (0, 2)].T) / d[None, straight, 1]).min(1)
        wide = 1.04 * out(np.full_like(x, face + .086), np.arctan2(z - mid, x))
        return np.minimum(flat, face + .086 + (back - face - .086) * np.sqrt(np.clip(1 - (np.hypot(x, z - mid) / wide) ** 2, 0, 1)))
    fall, hang = [], None
    for q in t:
        x, z = u * np.interp(q, (0, .15, .4, .7, 1), (.028, .058, .076, .058, .003)), body.eye + .056 - q * .285 + .016 * u ** 2 * q
        on = behind(x, np.maximum(z, body.eye - .004)) + .0025
        hang = on if hang is None or z[7] > body.eye - .004 else hang + .0012 - .0022 * u ** 2
        fall.append(np.stack([x, hang + .005 * np.sin(u * 8 + q) * max(0, q - .25), z], 1))
    P.append(grid(Piece('hat'), fall, [{'Bip01 Head': 1 - .7 * q, 'Bip01 Neck': .7 * q} for q in t for _ in u], closed=False, uvscale=(3, 1.6)))
    low = mid - out(np.array([chin + .006]), np.array([-math.pi / 2]))[0]
    P.append(knot(body, 'hat', low - .006, chin - .002, .019, .075))

    def inside(c):
        x, y, z = c.T
        far, turn = np.hypot(x, z - mid), np.arctan2(z - mid, x)
        room = np.concatenate([lies(y[i:i + 400], turn[i:i + 400]) for i in range(0, len(c), 400)]) - .007
        k = np.where((y > rim(np.sin(turn)) + .002) & (z > body.eye - .1), np.minimum(1, room.clip(.004) / np.maximum(far, 1e-4)), 1)
        return np.stack([x * k, np.minimum(y, np.where(z > body.eye - .1, back - .008, y)), mid + (z - mid) * k], 1)
    return P, inside


def headwear(kind, body):
    H = body.crown - body.eye  # eye line to crown, about 0.13 m
    P = []

    def shaggy(ang, x, y, z, rad, h):  # locks of fleece stand out unevenly
        k = 1 + (.014 * np.sin(ang * 13 + z * 190) + .011 * np.sin(ang * 29 - z * 260 + 1.7) + .008 * np.sin(ang * 7 + z * 90)) * (rad > .5)
        return x * k, y * k, z + .0022 * np.sin(ang * 17 + rad * 31)
    if kind == 'turban':
        # many turns of thin cloth, crossing over the brow, round a small cap
        h_ = np.array([.030, .040, .062, .09, .118, .14, .154, .160])
        r_ = np.array([1.0, 1.1, 1.24, 1.33, 1.28, 1.08, .78, .5])
        def folds(ang, x, y, z, rad, h):
            turn = np.abs((ang + math.pi) % (2 * math.pi) - math.pi) / math.pi        # 0 at the brow, 1 behind
            ph = h / .0185 + 1.7 * np.where(np.sin(ang) > 0, turn, -turn) + .25 * np.sin(ang * 3)
            k = 1 + (.030 * np.abs(np.sin(ph * math.pi)) ** .7 + .018 * np.sin(ang * 2 + 1)) * min(1, (h - .028) / .02)
            return x * k, y * k, z + .010 * np.cos(ang) + .006 * np.sin(ang + .6) * (h > .05)
        P.append(lathe(body, 'hat', [(np.interp(h, h_, r_), h) for h in np.linspace(.030, .160, 22)], seg=44, shape=folds))
        P.append(lathe(body, 'hat2', [(.62, .148), (.52, .172), (.32, .19), (.1, .2), (.01, .202)], seg=20))
    elif kind == 'skullcap':
        P.append(lathe(body, 'hat', [(1.07, .05), (1.08, .075), (1.05, .11), (.86, .142), (.5, .163), (.01, .172)]))
        P.append(lathe(body, 'hat2', [(1.085, .046), (1.1, .052), (1.1, .07), (1.085, .076)]))
    elif kind == 'felt-cap':  # the tall soft cap of the Greeks and their neighbours, its brim turned up all round
        nod = lambda ang, x, y, z, rad, h: (x, y + max(0, h - .12) * .22, z)
        P.append(lathe(body, 'hat', [(1.06, .05), (1.06, .08), (1., .125), (.84, .166), (.5, .194), (.01, .203)], shape=nod))
        P.append(lathe(body, 'hat2', [(1.075, .046), (1.13, .05), (1.18, .088), (1.14, .094), (1.09, .064)]))
    elif kind == 'timurid-helm':
        P.append(lathe(body, 'metal', [(1.17, .03), (1.18, .06), (1.15, .1), (.98, .15), (.66, .2), (.3, .25), (.1, .29), (.05, .33), (.01, .36)]))
        P.append(lathe(body, 'gold', [(1.19, .028), (1.23, .035), (1.23, .062), (1.19, .068)]))
        def drape(ang, x, y, z, rad, h):  # mail curtain, open at the face
            open_ = np.clip((np.cos(ang) - .25) / .75, 0, 1)
            return x, y + .0 * open_, z + open_ * (.03 - h) * (h < .03)
        P.append(lathe(body, 'mail', [(1.17, .035), (1.2, -.02), (1.27, -.08), (1.4, -.13)], shape=drape))
    elif kind == 'ming-helm':  # an iron bowl with a broad turned-down rim, a spike and a red tassel
        P.append(lathe(body, 'metal', [(1.16, .05), (1.15, .1), (1.02, .145), (.76, .185), (.4, .215), (.12, .235), (.06, .27), (.05, .3), (.01, .305)]))
        P.append(lathe(body, 'metal', [(1.14, .058), (1.42, .04), (1.7, .018), (1.71, .024), (1.42, .049), (1.14, .068)]))
        P.append(lathe(body, 'gold', [(1.165, .066), (1.19, .072), (1.18, .088), (1.155, .092)]))
        fall = lambda ang, x, y, z, rad, h: (x * (1 + .2 * np.sin(ang * 9)), y * (1 + .2 * np.sin(ang * 9)), z)
        P.append(lathe(body, 'plume', [(.07, .3), (.24, .292), (.36, .268), (.4, .238), (.3, .236), (.05, .24)], seg=28, shape=fall))
    elif kind == 'ming-hat':  # red felt with a flat round rim
        P.append(lathe(body, 'hat', [(1.07, .058), (1.05, .1), (.9, .15), (.62, .185), (.26, .205), (.01, .21)]))
        P.append(lathe(body, 'hat', [(1.05, .062), (1.45, .05), (1.78, .036), (1.79, .043), (1.45, .059), (1.05, .072)]))
        P.append(lathe(body, 'hat2', [(1.075, .066), (1.085, .074), (1.075, .092), (1.06, .095)]))
        P.append(strap(body))
    elif kind == 'bork':  # the janissary's tall white felt, folded over behind
        back = lambda ang, x, y, z, rad, h: (x, y + np.clip(h - .17, 0, 1) * .55, z - np.clip(h - .24, 0, 1) * .5)
        P.append(lathe(body, 'hat', [(1.08, .05), (1.07, .1), (1.03, .17), (1.0, .24), (.96, .3), (.86, .345), (.5, .37), (.01, .375)], shape=back))
        flap = Piece('hat')
        rows = [np.array([[x, body.skull_y + y, body.eye + z] for x in np.linspace(-w, w, 7)]) for w, y, z in ((.07, .1, .3), (.082, .155, .24), (.086, .168, .12), (.08, .165, 0), (.07, .16, -.1))]
        P.append(grid(flap, rows, [{'Bip01 Head': 1.0}] * 35, closed=False))
        P.append(lathe(body, 'gold', [(1.085, .05), (1.11, .056), (1.105, .082), (1.08, .088)]))
    elif kind == 'fur-crown':
        P.append(lathe(body, 'hat', [(1.06, .08), (1.05, .13), (.94, .19), (.62, .23), (.25, .245), (.01, .25)]))
        P.append(lathe(body, 'fur', [(1.06, .035), (1.22, .04), (1.28, .065), (1.24, .095), (1.06, .1)]))
        P.append(lathe(body, 'gold', [(.12, .24), (.14, .255), (.1, .275), (.01, .285)]))
    elif kind == 'crown':
        def points(ang, x, y, z, rad, h):
            return x, y, z + (.022 * (np.cos(ang * 8) > .2) if h > .1 else 0)
        P.append(lathe(body, 'gold', [(1.07, .07), (1.1, .075), (1.1, .1), (1.13, .125), (1.1, .125), (1.06, .08)], seg=64, shape=points))
    elif kind == 'laurel':
        # two sprays of gilded leaves meeting over the brow
        leaves = Piece('gold')
        for side in (-1, 1):
            for i in range(15):
                a = side * (.1 + i * .165)
                for lift in (-1, 1):
                    r = np.array([body.skull[0] * 1.1, body.skull[1] * 1.1])
                    c = np.array([math.sin(a) * r[0], -math.cos(a) * r[1] + body.skull_y, body.eye + .078 - .012 * math.cos(a) * -1])
                    along = np.array([-side * math.cos(a), -side * math.sin(a), .55 * lift]); along /= np.linalg.norm(along)
                    out = np.array([math.sin(a), -math.cos(a), 0])
                    wide = np.cross(along, out)
                    tip, mid = c + along * .034 + out * .008, c + along * .016 + out * .007
                    leaves.add([c, mid + wide * .0085, tip, mid - wide * .0085], [(0, 1, 2, 3)], [[(0, 0), (1, 0), (1, 1), (0, 1)]], [{'Bip01 Head': 1.0}] * 4)
        P.append(leaves)
        P.append(lathe(body, 'gold', [(1.08, .072), (1.11, .076), (1.08, .081)]))
    elif kind == 'mitre':
        def peak(ang, x, y, z, rad, h):
            t = np.clip((h - .06) / .24, 0, 1)
            return x * (1 - t * .1), y * (1 - t * .75), z - t * .2 * np.abs(np.sin(ang)) ** 1.5
        P.append(lathe(body, 'hat', [(1.07, .05), (1.1, .1), (1.16, .17), (1.12, .24), (.9, .3)], seg=48, shape=peak))
        P.append(lathe(body, 'gold', [(1.08, .046), (1.12, .05), (1.13, .078), (1.09, .084)], seg=48))
        band = Piece('gold')
        rows = [np.array([[-w, -body.skull[1] * k + body.skull_y - .006, body.eye + h], [w, -body.skull[1] * k + body.skull_y - .006, body.eye + h]]) for w, k, h in ((.013, 1.1, .08), (.013, 1.02, .16), (.012, .78, .24), (.01, .45, .3))]
        P.append(grid(band, rows, [{'Bip01 Head': 1.0}] * 8, closed=False))
    elif kind == 'brass-cap':  # the grenadiers of Prussia and Hesse: a pointed brass plate before a cloth bag with a tuft on top
        lean = lambda ang, x, y, z, rad, h: (x, y - body.skull[1] * .5 * np.clip((h - .08) / .25, 0, 1), z)
        P.append(lathe(body, 'hat', [(1.06, .045), (1.05, .1), (.88, .18), (.52, .27), (.12, .322), (.01, .326)], shape=lean))
        P.append(lathe(body, 'gold', [(1.08, .042), (1.105, .047), (1.105, .084), (1.07, .09)]))
        P.append(lathe(body, 'plume', [(.01, .33), (.17, .338), (.22, .354), (.16, .374), (.01, .382)], seg=12, shape=lambda ang, x, y, z, rad, h: (x, y - body.skull[1] * .56, z)))
        rows, seg = [], 17
        for t in np.linspace(0, 1, 16):
            half = math.radians(80 * (1 - t ** 2.3) + 2)
            boss = .02 * math.exp(-((t - .42) / .16) ** 2)  # the arms beaten into the plate
            for_side = lambda r, a: np.stack([np.sin(a) * body.skull[0] * r, -np.cos(a) * body.skull[1] * r + body.skull_y, np.full(seg, body.eye + .05 + .29 * t)], 1)
            a = np.linspace(-half, half, seg)
            r = 1.15 - .2 * t + boss * np.exp(-(a / .32) ** 2)
            rows.append(np.r_[for_side(r, a), for_side(1.12 - .2 * t, a[::-1])])
        P.append(grid(Piece('gold'), rows, [{'Bip01 Head': 1.0}] * (2 * seg * len(rows)), uvscale=(4, 1.6)))
    elif kind == 'tricorne':
        P.append(lathe(body, 'hat', [(1.08, .05), (1.08, .1), (.98, .14), (.6, .158), (.01, .163)]))
        def brim(ang, x, y, z, rad, h):
            t = np.clip((rad - 1.06) / .86, 0, 1)
            tri = .5 + .5 * np.cos(3 * ang)          # 1 at the front point and both back corners
            lift = t * (.115 - .092 * tri)           # sides fold up, points stay low
            pull = 1 - t * .42 * (1 - tri)
            return x * pull, y * pull, z + lift
        P.append(lathe(body, 'hat', [(1.06, .056), (1.3, .056), (1.6, .062), (1.92, .066), (1.93, .072), (1.6, .07), (1.3, .066), (1.06, .066)], seg=60, shape=brim))
        P.append(lathe(body, 'gold', [(1.91, .064), (1.95, .069), (1.92, .076)], seg=60, shape=brim))
    elif kind == 'bicorne':
        P.append(lathe(body, 'hat', [(1.08, .05), (1.06, .1), (.94, .14), (.55, .16), (.01, .165)]))
        def fold(ang, x, y, z, rad, h):
            t = np.clip((rad - 1.05) / 1.0, 0, 1)
            side = np.abs(np.sin(ang))
            return x * (1 + t * .04), y * (1 - t * .5), z + t * (.125 * (1 - side ** 3) + .008)
        P.append(lathe(body, 'hat', [(1.05, .055), (1.35, .06), (1.7, .068), (2.05, .075), (2.05, .083), (1.6, .078), (1.05, .07)], seg=60, shape=fold))
    elif kind in ('stovepipe', 'tophat'):
        top = .245 if kind == 'stovepipe' else .2
        P.append(lathe(body, 'hat', [(1.06, .06), (1.05, .1), (1.02, top * .7), (1.05, top), (1.0, top + .006), (.5, top + .008), (.01, top + .008)]))
        curl = lambda ang, x, y, z, rad, h: (x, y, z + np.clip(rad - 1.2, 0, 1) * .05 * np.abs(np.sin(ang)))
        P.append(lathe(body, 'hat', [(1.05, .062), (1.3, .06), (1.55, .064), (1.56, .07), (1.3, .067), (1.05, .07)], shape=curl))
        P.append(lathe(body, 'hat2', [(1.062, .066), (1.066, .075), (1.058, .1), (1.05, .1)]))
    elif kind in ('homburg', 'fedora', 'bowler'):
        if kind == 'bowler':
            crown = [(1.06, .055), (1.08, .1), (1.02, .145), (.8, .178), (.45, .195), (.01, .2)]
            dent = None
        else:
            crown = [(1.06, .055), (1.04, .1), (1.0, .15), (.9, .178), (.55, .176), (.01, .168)]
            dent = lambda ang, x, y, z, rad, h: (x * (1 - .16 * (h > .14) * np.clip(np.cos(ang), 0, 1)), y, z - .018 * (h > .15) * np.exp(-(x / .035) ** 2))
        P.append(lathe(body, 'hat', crown, shape=dent))
        droop = lambda ang, x, y, z, rad, h: (x, y, z + np.clip(rad - 1.1, 0, 1) * (.05 * np.sin(ang) ** 2 - .012))
        P.append(lathe(body, 'hat', [(1.05, .058), (1.3, .056), (1.6, .058), (1.62, .064), (1.3, .063), (1.05, .066)], shape=droop))
        P.append(lathe(body, 'hat2', [(1.066, .062), (1.075, .07), (1.062, .09), (1.05, .092)]))
    elif kind == 'cloche':  # a woman's bell of soft felt, drawn down over the brow and lower still at the nape
        nape = lambda ang, x, y, z, rad, h: (x, y, z - .016 * (1 - np.cos(ang)) * np.clip(1.4 - h / .1, 0, 1))
        dent = lambda ang, x, y, z, rad, h: (x * (1 + .012 * np.sin(ang * 3 + h * 40)), y * (1 + .01 * np.cos(ang * 2)), nape(ang, x, y, z, rad, h)[2])
        P.append(lathe(body, 'hat', [(1.15, .026), (1.14, .05), (1.13, .085), (1.07, .122), (.9, .152), (.6, .172), (.28, .18), (.01, .181)], seg=36, shape=dent))
        P.append(lathe(body, 'hat', [(1.13, .034), (1.24, .024), (1.33, .012), (1.345, .015), (1.25, .031), (1.15, .043)], seg=36, shape=nape))
        P.append(lathe(body, 'hat2', [(1.15, .041), (1.186, .046), (1.182, .069), (1.14, .074)], seg=36, shape=nape))
    elif kind == 'slouch':  # wide brimmed field hat
        P.append(lathe(body, 'hat', [(1.06, .055), (1.05, .1), (.98, .145), (.82, .165), (.4, .158), (.01, .155)]))
        wave = lambda ang, x, y, z, rad, h: (x, y, z + np.clip(rad - 1.1, 0, 1) * (.03 * np.sin(ang) ** 2 - .02 + .012 * np.sin(ang * 3)))
        P.append(lathe(body, 'hat', [(1.05, .058), (1.4, .054), (1.8, .056), (1.81, .062), (1.4, .061), (1.05, .066)], shape=wave))
        P.append(lathe(body, 'gold', [(1.066, .062), (1.085, .067), (1.066, .073)]))
    elif kind in ('peaked-cap', 'crush-cap', 'kepi', 'forage'):
        if kind == 'crush-cap':  # an old campaign cap without its wire: the crown sags at the sides
            rise = lambda ang, x, y, z, rad, h: (x, y, z + (h > .09) * (rad > .9) * (.013 * np.cos(ang) - .014 * np.sin(ang) ** 2 + .003 * np.sin(ang * 5 + 1)))
            crown = [(1.08, .036), (1.09, .07), (1.22, .092), (1.38, .102), (1.4, .108), (1.3, .121), (1.0, .137), (.5, .145), (.01, .146)]
        elif kind == 'peaked-cap':
            rise = lambda ang, x, y, z, rad, h: (x, y, z + (h > .1) * (rad > .9) * .017 * np.cos(ang))
            crown = [(1.08, .036), (1.09, .072), (1.2, .092), (1.4, .108), (1.42, .115), (1.34, .124), (1.0, .136), (.5, .143), (.01, .144)]
        elif kind == 'kepi':
            rise = lambda ang, x, y, z, rad, h: (x, y - (h > .1) * .012, z - (h > .11) * min(rad, 1) * .018 * np.cos(ang))
            crown = [(1.06, .05), (1.06, .09), (1.0, .14), (.93, .152), (.5, .154), (.01, .153)]
        else:
            rise = lambda ang, x, y, z, rad, h: (x, y - (h > .1) * .04, z - (h > .11) * min(rad, 1) * .035 * np.cos(ang))
            crown = [(1.06, .05), (1.05, .1), (1.0, .16), (.95, .172), (.5, .172), (.01, .17)]
        low = -.013 if kind in ('peaked-cap', 'crush-cap') else 0
        P.append(lathe(body, 'hat', crown, shape=rise))
        P.append(lathe(body, 'hat2', [(1.088, .05), (1.105, .053), (1.105, .083), (1.088, .087)], dz=low))
        def visor(ang, x, y, z, rad, h):
            f = np.clip((np.cos(ang) - .25) / .75, 0, 1) ** .6
            t = np.clip((rad - 1.05) / .5, 0, 1)
            k = 1 + (rad - 1.05) * f - (rad - 1.05)
            return x / rad * (1.05 + t * .5 * f), y / rad * (1.05 + t * .55 * f), z - t * f * .03
        P.append(lathe(body, 'leather', [(1.07, .056), (1.3, .056), (1.55, .056), (1.55, .051), (1.07, .05)], shape=visor, dz=low))
        def badge(ang, x, y, z, rad, h):
            return x * .16, -np.abs(y) * 0 - body.skull[1] * 1.13 + np.cos(ang) * 0 + 0 * z - .004 * (rad < .5), z + np.cos(ang) * .013 * rad
        P.append(lathe(body, 'gold', [(1.0, .072), (.01, .072)], seg=14, shape=badge, dz=low))
        if kind == 'crush-cap':  # gold oak leaves on the visor
            P.append(lathe(body, 'gold', [(1.24, .0572), (1.32, .0578), (1.4, .0572)], shape=lambda ang, x, y, z, rad, h: visor(ang, x, y, z + .0006 * np.sin(ang * 60), rad, h), dz=low))
    elif kind == 'fez':
        P.append(lathe(body, 'hat', [(1.06, .056), (1.04, .1), (.93, .17), (.87, .184), (.5, .187), (.01, .187)]))
        P.append(lathe(body, 'hat2', [(.09, .186), (.1, .194), (.01, .197)], seg=12))
        hang = lambda ang, x, y, z, rad, h: (x * .1 + body.skull[0] * .93, y * .1 + body.skull[1] * .2, z)
        P.append(lathe(body, 'hat2', [(.3, .19), (.42, .16), (.6, .1), (.5, .075), (.01, .074)], seg=10, shape=hang))
    elif kind == 'papakha':
        P.append(lathe(body, 'fur', [(1.08, .034), (1.18, .038), (1.25, .058), (1.27, .09), (1.25, .12), (1.19, .146), (1.04, .165), (.74, .17), (.4, .164), (.01, .16)], seg=72, shape=shaggy))
    elif kind == 'ushanka':  # a cloth crown, and fur turned up all round it: high before the brow, the ear flaps tied over the top
        P.append(lathe(body, 'hat', [(1.08, .04), (1.13, .06), (1.17, .1), (1.13, .128), (.98, .145), (.7, .153), (.35, .156), (.01, .157)], seg=48))
        def turned(ang, x, y, z, rad, h):
            front, side = np.clip((np.cos(ang) - .45) / .3, 0, 1), np.clip((np.abs(np.sin(ang)) - .72) / .2, 0, 1)
            x, y, z = shaggy(ang, x, y, z, rad, h)
            return x, y, z + (h > .06) * (h - .06) * (.34 * front + .5 * side - .25)
        P.append(lathe(body, 'fur', [(1.1, .036), (1.2, .03), (1.28, .042), (1.32, .066), (1.32, .09), (1.28, .108), (1.2, .116), (1.12, .108)], seg=72, shape=turned))
        P.append(lathe(body, 'hat', [(.13, .154), (.16, .16), (.1, .167), (.01, .168)], seg=12))
    elif kind == 'flatcap':
        fwd = lambda ang, x, y, z, rad, h: (x, y - (h > .08) * .02, z - (h > .08) * min(rad, 1) * .02 * np.cos(ang))
        P.append(lathe(body, 'hat', [(1.08, .036), (1.12, .058), (1.26, .082), (1.3, .1), (1.2, .122), (.9, .14), (.45, .149), (.01, .15)], shape=fwd))
        def bill(ang, x, y, z, rad, h):
            f = np.clip((np.cos(ang) - .2) / .8, 0, 1) ** .7
            t = np.clip((rad - 1.05) / .4, 0, 1)
            return x / rad * (1.05 + t * .3 * f), y / rad * (1.05 + t * .42 * f), z - t * f * .012
        P.append(lathe(body, 'hat', [(1.05, .05), (1.25, .05), (1.45, .049), (1.45, .043), (1.05, .04)], shape=bill))
    elif kind == 'beret':
        lean = lambda ang, x, y, z, rad, h: (x + (h > .08) * .025, y, z - (h > .08) * x * .35)
        P.append(lathe(body, 'hat', [(1.06, .05), (1.08, .075), (1.3, .1), (1.28, .125), (.8, .145), (.01, .148)], shape=lean))
        P.append(lathe(body, 'leather', [(1.066, .046), (1.08, .05), (1.08, .064), (1.066, .068)]))
    elif kind == 'm1':
        lip = lambda ang, x, y, z, rad, h: (x, y, z + (h < .05) * (.012 * np.cos(ang)))
        P.append(lathe(body, 'helmet', [(1.12, .036), (1.26, .03), (1.27, .035), (1.17, .055), (1.13, .088), (.97, .126), (.6, .15), (.01, .157)], shape=lip))
        P.append(strap(body))
    elif kind == 'brodie':
        P.append(lathe(body, 'helmet', [(1.15, .058), (1.5, .046), (1.86, .034), (1.87, .039), (1.5, .056), (1.2, .075), (1.1, .115), (.85, .15), (.45, .168), (.01, .172)]))
        P.append(strap(body))
    elif kind == 'stahlhelm':
        def flare(ang, x, y, z, rad, h):
            back = np.clip(-np.cos(ang) * .8 + .35, 0, 1)
            return x, y * (1 + .08 * (h < .05) * np.cos(ang)), z - (h < .06) * back * .062
        P.append(lathe(body, 'helmet', [(1.12, .044), (1.3, .036), (1.31, .041), (1.17, .062), (1.13, .092), (.97, .128), (.6, .151), (.01, .158)], shape=flare))
        P.append(strap(body))
    elif kind == 'adrian':
        P.append(lathe(body, 'helmet', [(1.1, .058), (1.4, .044), (1.41, .05), (1.14, .068), (1.11, .1), (.94, .138), (.5, .16), (.01, .166)]))
        P.append(crest(body, 'helmet', .012, .165))
        P.append(strap(body))
    elif kind == 'pickelhaube':
        P.append(lathe(body, 'leather', [(1.1, .045), (1.34, .035), (1.35, .041), (1.14, .06), (1.13, .1), (.98, .143), (.55, .168), (.01, .174)]))
        P.append(lathe(body, 'gold', [(.3, .166), (.28, .178), (.1, .188), (.075, .22), (.03, .262), (.005, .28)]))
        P.append(lathe(body, 'gold', [(1.345, .034), (1.37, .038), (1.35, .043)]))
        P.append(strap(body))
    elif kind == 'shako':
        P.append(lathe(body, 'hat', [(1.07, .05), (1.06, .1), (1.09, .17), (1.17, .225), (1.15, .235), (.6, .232), (.01, .23)]))
        P.append(lathe(body, 'gold', [(1.075, .05), (1.095, .055), (1.09, .068), (1.07, .072)]))
        visor = lambda ang, x, y, z, rad, h: (x / rad * (1.05 + max(rad - 1.05, 0) * np.clip(np.cos(ang) * 1.4 - .3, 0, 1)), y / rad * (1.05 + max(rad - 1.05, 0) * np.clip(np.cos(ang) * 1.4 - .3, 0, 1)), z - max(rad - 1.05, 0) * .05)
        P.append(lathe(body, 'leather', [(1.05, .056), (1.5, .056), (1.5, .051), (1.05, .05)], shape=visor))
        plume = lambda ang, x, y, z, rad, h: (x * .16, y * .13 - body.skull[1] * 1.12, z)
        P.append(lathe(body, 'plume', [(.5, .2), (1.0, .23), (1.05, .3), (.8, .34), (.01, .35)], seg=10, shape=plume))
        plate = lambda ang, x, y, z, rad, h: (x * .34, np.full_like(x, -body.skull[1] * 1.12), z + np.cos(ang) * .03 * rad)
        P.append(lathe(body, 'gold', [(1.0, .125), (.01, .125)], seg=14, shape=plate))
    elif kind == 'gat':
        P.append(lathe(body, 'hat', [(.92, .085), (.86, .15), (.8, .215), (.78, .22), (.4, .222), (.01, .222)]))
        P.append(lathe(body, 'hat', [(.9, .086), (1.5, .08), (2.05, .074), (2.05, .078), (1.5, .085), (.9, .091)]))
        P.append(lathe(body, 'hat', [(1.04, .045), (1.05, .06), (1.03, .075), (.92, .09)]))
    elif kind == 'plumed':
        P.append(lathe(body, 'hat', [(1.08, .05), (1.07, .1), (.97, .16), (.8, .185), (.4, .185), (.01, .18)]))
        P.append(crest(body, 'plume', .034, .25))
        P.append(lathe(body, 'gold', [(1.08, .05), (1.1, .056), (1.09, .07), (1.07, .074)]))
    elif kind == 'bonnet':  # the deep bonnet of the 1850s and 60s: it frames the face and is tied under the chin
        P.append(hood(body, 'hat', [(-.100, .112, .122, .1), (-.103, .117, .128, .104), (-.06, .102, .112, .1), (-.01, .097, .104, .095), (.04, .094, .1, .088), (.085, .08, .086, .074), (.108, .055, .058, .05), (.116, .02, .02, .02), (.117, .001, .001, .001)], 74, .03, arc=.55))
        P.append(hood(body, 'hat2', [(-.012, .1, .1075, .098), (-.004, .1035, .111, .101), (.016, .1025, .11, .1), (.024, .098, .105, .096)], 74, .03, arc=.55))
        P.append(strap(body, 'hat2', .011))
        P.append(knot(body, 'hat2', body.head[2] - .02, body.skull_y - .083, .017, .09))
        # the curtain that keeps the sun off the neck
        a, rows, w = np.linspace(-1.75, 1.75, 45), [], []
        for z, k in ((.082, .74), (.06, .9), (.03, .955), (.0, .985), (-.03, 1.01), (-.065, 1.06), (-.1, 1.13)):
            out = k * (1 + .035 * np.sin(a * 13 + .5 * np.sin(a * 3)) * min(1, max(0, (.03 - z) / .1)))
            rows.append(np.column_stack([np.sin(a) * .101 * out, body.skull_y + np.cos(a) * .108 * out, body.eye + z + .02 * np.abs(a / 1.75) ** 2 * (z < 0)]))
            w += [{'Bip01 Head': .8, 'Bip01 Neck': .2} if z < -.05 else {'Bip01 Head': 1.0}] * len(a)
        P.append(grid(Piece('hat'), rows, w, closed=False, uvscale=(3, 1.6)))
    elif kind == 'mobcap':  # white linen gathered into a band, with a ruffle round the face
        P.append(hood(body, 'hat', [(-.062, .101, .109, .13), (-.040, .091, .099, .126), (-.03, .09, .098, .124), (-.012, .099, .105, .132), (.012, .104, .106, .14), (.036, .1, .097, .138), (.058, .084, .08, .118), (.075, .054, .052, .08), (.084, .02, .02, .03), (.086, .001, .001, .001)], 31, .045, wave=.05, seg=126, gather=.016))
        P.append(hood(body, 'hat2', [(-.048, .091, .099, .126), (-.044, .0975, .1055, .132), (-.026, .0985, .1065, .133), (-.019, .093, .101, .128)], 31, .045))
    elif kind == 'headwrap':  # a bright cloth wound round the hair and knotted over the brow
        P.append(hood(body, 'hat', [(-.045, .086, .092, .128), (-.036, .092, .098, .134), (-.006, .101, .108, .14), (.03, .108, .114, .138), (.07, .1, .104, .118), (.1, .07, .07, .08), (.114, .001, .001, .001)], 31, .045, seg=48))
        P.append(hood(body, 'hat2', [(-.044, .088, .094, .13), (-.034, .097, .103, .138), (-.016, .1, .106, .14), (-.006, .097, .103, .137)], 26, .045))
        P.append(box(Piece('hat2'), (0, body.skull_y - body.skull[1] - .012, body.eye + .083), (.026, .014, .015), {'Bip01 Head': 1.0}))
    elif kind == 'veil':
        pass
    elif kind == 'hardhood':
        P.append(lathe(body, 'hat', [(1.4, .045), (1.24, .05), (1.22, .1), (.95, .165), (.45, .195), (.01, .2)], tilt=-.06, dy=.004))
    elif kind == 'padded-cap':  # quilted winter cap: the fur flap turned up in front, the ear flaps hanging
        quilt = lambda ang, x, y, z, rad, h: (x * (1 + .012 * np.abs(np.cos(ang * 4)) * (rad > .5)), y * (1 + .012 * np.abs(np.cos(ang * 4)) * (rad > .5)), z)
        P.append(lathe(body, 'hat', [(1.08, .04), (1.15, .058), (1.19, .08), (1.2, .1), (1.16, .121), (1.06, .139), (.9, .152), (.68, .161), (.4, .166), (.14, .168), (.01, .17)], seg=64, shape=quilt))

        def flap(ang, x, y, z, rad, h):  # stands before the brow and dies away over the ears
            on = np.clip((np.cos(ang) + .28) / .5, 0, 1)
            on = on * on * (3 - 2 * on)
            thick = .92 / rad + (1 - .92 / rad) * on
            return x * thick, y * thick, .062 + (z - .062) * (.25 + .75 * on) + .006 * np.cos(ang * 2)
        P.append(lathe(body, 'fur', [(1.13, .046), (1.22, .043), (1.28, .053), (1.31, .072), (1.31, .092), (1.28, .108), (1.21, .114), (1.14, .108)], seg=64, shape=flap))

        def ears(ang, x, y, z, rad, h):  # down over the ears and the neck, open at the face
            shut = np.clip((.38 - np.cos(ang)) / .3, 0, 1)
            shut = shut * shut * (3 - 2 * shut)
            in_ = 1 - .05 * shut * np.clip((.02 - z) / .1, 0, 1)
            return x * in_, y * in_, np.where(h < .06, .06 + (h - .06) * shut, z)
        P.append(lathe(body, 'hat', [(1.12, .078), (1.24, .05), (1.28, .0), (1.27, -.045), (1.24, -.078), (1.2, -.09), (1.15, -.08), (1.16, -.03), (1.1, .05)], seg=64, shape=ears))
    elif kind == 'space-helmet':  # a round shell with a gilded visor, on a neck ring
        P.append(lathe(body, 'hat', [(1.5, -.15), (1.78, -.1), (1.98, -.02), (2.0, .05), (1.82, .13), (1.35, .195), (.7, .226), (.01, .233)], dy=.006))
        glass = lambda ang, x, y, z, rad, h: (np.sin(((ang + math.pi) % (2 * math.pi) - math.pi) * .44) * body.skull[0] * rad, -np.cos(((ang + math.pi) % (2 * math.pi) - math.pi) * .44) * body.skull[1] * rad, z)
        P.append(lathe(body, 'visor', [(1.8, -.09), (1.93, -.075), (2.06, -.02), (2.08, .05), (1.95, .115), (1.74, .145)], shape=glass, dy=.004))
        P.append(lathe(body, 'metal', [(1.45, -.175), (1.72, -.17), (1.74, -.14), (1.5, -.13)], dy=.008))
        for side in (-1, 1):
            P.append(box(Piece('metal'), (side * body.skull[0] * 1.98, body.skull_y + .02, body.eye + .02), (.014, .03, .03), {'Bip01 Head': 1.0}))
    return P


def strap(body, material='leather', half=.006):
    x = body.skull[0] * 1.06
    y0 = body.skull_y - .02
    chin = body.head[2] + .0
    pts = []
    for t in np.linspace(-1, 1, 21):
        a = t * math.pi / 2
        pts.append((math.sin(a) * x, y0 - .055 * math.cos(a), body.eye + .045 - (body.eye - chin + .068) * math.cos(a) ** .6))
    pts = np.array(pts)
    rows = [np.stack([p + (0, -half, 0), p + (0, half, .002)]) for p in pts]
    return grid(Piece(material), rows, [{'Bip01 Head': 1.0}] * (2 * len(pts)), closed=False)


def crest(body, material, width, top):
    """A comb or plume running front to back over the crown."""
    rows, w = [], []
    for t in np.linspace(-.9, .95, 18):
        a = t * math.pi / 2
        y = body.skull_y + math.sin(a) * body.skull[1] * 1.12
        base = body.eye + .06 + .1 * math.cos(a)
        tip = body.eye + .06 + (top - .06) * math.cos(a) ** .75
        rows.append(np.array([(-width, y, base), (-width * .8, y, (base + tip) / 2), (0, y, tip), (width * .8, y, (base + tip) / 2), (width, y, base)]))
        w += [{'Bip01 Head': 1.0}] * 5
    return grid(Piece(material), rows, w, closed=False, uvscale=(2, 2))


# ─── Things worn and carried ───────────────────────────────────────────────
def tube(piece, path, radius, weights, sides=6):
    """A round bar along a path of points."""
    path = np.asarray(path, float)
    d = np.gradient(path, axis=0)
    d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
    up = np.array([0, 0, 1.0]) if abs(d[0][2]) < .9 else np.array([0, 1.0, 0])
    rows = []
    a = np.linspace(0, 2 * math.pi, sides, endpoint=False)
    r = np.broadcast_to(np.asarray(radius, float), (len(path),))
    for p, t, k in zip(path, d, r):
        u = np.cross(t, up)
        u /= max(np.linalg.norm(u), 1e-9)
        v = np.cross(u, t)
        rows.append(p + np.cos(a)[:, None] * u * k + np.sin(a)[:, None] * v * k)
    if isinstance(weights, dict):
        weights = [weights] * len(path)
    return grid(piece, rows, [w for w in weights for _ in range(sides)], uvscale=(1, 1))


def box(piece, centre, half, weights, axes=None):
    """A box with softened corners. axes: 3x3 rows giving its own right, back and up."""
    axes = np.eye(3) if axes is None else np.asarray(axes)
    n = 12
    a = np.linspace(0, 2 * math.pi, n, endpoint=False) + math.pi / n
    c, s = np.cos(a), np.sin(a)
    sq = lambda t: np.sign(t) * np.minimum(np.abs(t) * 1.35, 1)
    rows = []
    for h, k in ((-1, .02), (-1, .92), (-.94, 1), (.94, 1), (1, .92), (1, .02)):
        q = np.stack([sq(c) * half[0] * k, sq(s) * half[1] * k, np.full(n, h * half[2])], 1)
        rows.append(np.asarray(centre) + q @ axes)
    return grid(piece, rows, [weights] * (n * len(rows)), uvscale=(1, 1))


def glasses(body, style='round', material=None):
    j = body.j
    e = (j['Bip01 LEye'] + j['Bip01 REye']) / 2
    half = abs(j['Bip01 LEye'][0] - j['Bip01 REye'][0]) / 2
    rx, rz = {'round': (.0205, .0205), 'oval': (.0235, .0165), 'square': (.026, .0185), 'pince-nez': (.019, .018)}[style]
    y = e[1] - .024
    w = {'Bip01 Head': 1.0}
    p = Piece(material or ('gold' if style in ('round', 'pince-nez') else 'leather'))
    a = np.linspace(0, 2 * math.pi, 23)
    for s in (-1, 1):
        k = 1 if style != 'square' else (1.12 - .12 * np.abs(np.sin(2 * a)) * -1)
        tube(p, np.stack([s * (half + .001) + np.cos(a) * rx * k, y + np.abs(np.cos(a) * s + 1) * .0025, e[2] - .002 + np.sin(a) * rz * k], 1), .0012, w, 5)
        if style != 'pince-nez':
            x = body.skull[0] + .001
            tube(p, [(s * (half + rx), y + .004, e[2] + .004), (s * x, y + .024, e[2] + .006), (s * (x + .003), body.skull_y + .012, e[2] + .004)], .0012, w, 5)
    tube(p, [(-(half - rx), y, e[2] + .002), (0, y - .004, e[2] + .006), (half - rx, y, e[2] + .002)], .0012, w, 5)
    return p


def eyepatch(body):
    e = body.j['Bip01 LEye']
    p = Piece('leather')
    a = np.linspace(0, 2 * math.pi, 14, endpoint=False)
    rows = [np.stack([e[0] + .002 + np.cos(a) * .021 * k, e[1] - .021 - (1 - k) * .004 + np.maximum(np.cos(a), 0) * .009 * k, e[2] + np.sin(a) * .019 * k], 1) for k in (1, .7, .02)]
    return grid(p, rows, [{'Bip01 Head': 1.0}] * 42, uvscale=(1, 1))


def held(kind, body):
    """Weapons and tools lie along the forearm in the rest pose, so a hanging arm carries them upright.
    clips.py knows the same line when it raises, levels or shoulders them."""
    side = 'L' if kind == 'bow' else 'R'
    a, h = body.j[f'Bip01 {side} Forearm'], body.j[f'Bip01 {side} Hand']
    d = (h - a) / np.linalg.norm(h - a)          # towards the ground when the arm hangs
    front = np.array([0, -1.0, 0])
    grip = h + d * .085 + np.cross(d, front) * (.02 if side == 'R' else -.02)
    w = {f'Bip01 {side} Hand': 1.0}
    out = []

    def bar(name, points, radius, sides=6):
        out.append(tube(Piece(name), [grip - d * t + front * f for t, f in points], radius, w, sides))
    if kind in ('musket', 'rifle', 'carbine'):
        top = {'musket': .86, 'rifle': .74, 'carbine': .56}[kind]
        side_ax = np.cross(d, front)
        box(out.append(Piece('wood')) or out[-1], grip + d * .31 + front * -.02, (.021, .052, .14), w, [side_ax, front, d])
        bar('wood', [(-.3, -.008), (-.12, .0), (.1, .012), (top * .72, .014)], [.024, .021, .022, .015])
        bar('metal', [(.02, .028), (top, .028)], .0085)
        if kind != 'carbine':
            bar('metal', [(top - .03, .044), (top + .02, .044), (top + .3, .04), (top + .33, .039)], [.007, .009, .006, .001], 4)
    elif kind == 'smg':
        bar('metal', [(-.2, 0), (.1, 0), (.3, 0)], [.02, .022, .012])
        bar('wood', [(-.42, -.02), (-.2, 0)], [.028, .02])
        bar('metal', [(.09, 0), (.09, .16)], .015)
    elif kind in ('spear', 'staff', 'lance'):
        top = {'spear': 1.35, 'lance': 1.9, 'staff': .72}[kind]
        bar('wood', [(-.62, 0), (top, 0)], .0135)
        if kind != 'staff':
            bar('metal', [(top - .02, 0), (top + .05, 0), (top + .12, 0), (top + .27, 0)], [.014, .017, .028, .001], 4)
    elif kind in ('sword', 'saber'):
        curve = .09 if kind == 'saber' else .0
        bar('metal', [(-.06 - t * .82, curve * t * t - .0) for t in np.linspace(0, 1, 8)], [.014, .014, .013, .013, .012, .011, .009, .001], 4)
        bar('gold', [(-.045, -.055), (-.055, 0), (-.045, .055)], .008)
        bar('leather', [(-.05, 0), (.07, 0)], .013)
    elif kind == 'bow':
        t = np.linspace(-1, 1, 17)
        bar('wood', [(k * .58, .02 + .16 * (1 - k * k) - .06 * (abs(k) > .85)) for k in t], .010 + .006 * (1 - np.abs(t)))
        bar('linen', [(-.57, -.02), (0, .0), (.57, -.02)], .002, 4)
    elif kind == 'book':
        side_ax = np.cross(d, front)
        box(out.append(Piece('leather')) or out[-1], grip + front * .03, (.02, .09, .12), w, [side_ax, front, d])
    return out
