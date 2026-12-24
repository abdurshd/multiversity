"""Paints the battle maps: real heights, coasts, rivers and land cover, lit from the north-west.

Reads src/components/theater/plates.json, writes public/atlas/<picture>.webp. Every picture shows
1400 x 800 units of the 1000 x 600 map, so wide and tall screens never see an edge.
"""
import io, json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np, rasterio, requests
from PIL import Image
from rasterio.features import rasterize
from rasterio.warp import reproject, Resampling
from rasterio.transform import Affine

NE = '/tmp/geo/ne/'; W, H = 2100, 1200; UNITS = 1400
web = requests.Session(); web.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=24, max_retries=4))
merc = lambda lat: math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / (2 * math.pi)
unmerc = lambda y: math.degrees(2 * math.atan(math.exp(y * 2 * math.pi)) - math.pi / 2)


def tile(z, x, y):
    f = f'/tmp/geo/t/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        os.makedirs('/tmp/geo/t', exist_ok=True)
        r = web.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=40); r.raise_for_status()
        open(f, 'wb').write(r.content)
    a = np.asarray(Image.open(f).convert('RGB'), np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def shapes(name, box):
    """Shapes from a Natural Earth file that touch the box, with their dbf rank."""
    import shapely
    raw = open(f'{NE}{name}/{name}.shp', 'rb').read(); at = 100; out = []
    dbf = open(f'{NE}{name}/{name}.dbf', 'rb').read()
    count, head, size = int.from_bytes(dbf[4:8], 'little'), int.from_bytes(dbf[8:10], 'little'), int.from_bytes(dbf[10:12], 'little')
    fields, p, off = {}, 32, 1
    while dbf[p] != 13:
        fields[dbf[p:p + 11].split(b'\0')[0].decode().lower()] = (off, dbf[p + 16]); off += dbf[p + 16]; p += 32
    i = 0
    while at < len(raw):
        n = int.from_bytes(raw[at + 4:at + 8], 'big') * 2; r = raw[at + 8:at + 8 + n]; at += 8 + n; i += 1
        if int.from_bytes(r[:4], 'little') == 0: continue
        b = np.frombuffer(r[4:36], '<f8')
        if b[2] < box[0] or b[0] > box[2] or b[3] < box[1] or b[1] > box[3]: continue
        parts, points = np.frombuffer(r[36:44], '<i4'); starts = list(np.frombuffer(r[44:44 + 4 * parts], '<i4')) + [points]
        xy = np.frombuffer(r[44 + 4 * parts:44 + 4 * parts + 16 * points], '<f8').reshape(-1, 2)
        o, l = fields['scalerank']; rank = float(dbf[head + (i - 1) * size + o:head + (i - 1) * size + o + l].strip() or 9)
        out.append(([xy[a:b] for a, b in zip(starts, starts[1:])], rank))
    return out


def ramp(v, stops):
    xs = [s[0] for s in stops]; cs = np.array([[int(s[1][i:i + 2], 16) for i in (1, 3, 5)] for s in stops], np.float32)
    return np.stack([np.interp(v, xs, cs[:, k]) for k in range(3)], -1).astype(np.float32)


blur = lambda a, s: cv2.resize(cv2.GaussianBlur(cv2.resize(a, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), (0, 0), max(s / 4, .3)), (a.shape[1], a.shape[0]))


def paint(key, lon, lat, span, moist):
    scale = W / (span / 360 * UNITS / 1000)                       # pixels per whole world
    left, top = (lon / 360 + .5) * scale - W / 2, (.5 - merc(lat)) * scale - H / 2
    z = min(11, math.ceil(math.log2(scale / 256))); f = scale / 256 / 2 ** z; t = 256 * f
    x0, x1, y0, y1 = int(left // t), int((left + W) // t), int(top // t), int((top + H) // t)
    jobs = [(z, x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(16) as pool: got = list(pool.map(lambda j: tile(*j), jobs))
    big = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for (_, x, y), a in zip(jobs, got): big[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
    high = cv2.warpAffine(big, np.float32([[f, 0, x0 * t - left], [0, f, y0 * t - top]]), (W, H), flags=cv2.INTER_AREA if f < .7 else cv2.INTER_CUBIC)

    to = lambda xy: np.stack([(xy[:, 0] / 360 + .5) * scale - left, (.5 - np.array([merc(max(-85, min(85, v))) for v in xy[:, 1]])) * scale - top], -1)
    box = ((left / scale - .5) * 360 - 1, unmerc(.5 - (top + H) / scale) - 1, ((left + W) / scale - .5) * 360 + 1, unmerc(.5 - top / scale) + 1)
    S = 2
    def fill(name, limit=99):
        m = np.zeros((H * S, W * S), np.uint8)
        for parts, rank in shapes(name, box):
            if rank <= limit: cv2.fillPoly(m, [np.int32(np.clip(to(p) * S, -30000, 30000)) for p in parts], 255, cv2.LINE_AA)
        return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    land = fill('ne_10m_land'); lake = fill('ne_10m_lakes', 6)
    # where the survey heights know the coast better than the outline does
    land = np.clip(land * np.clip((high + 6) / 4, 0, 1), 0, 1) if key not in ('corridor', 'prussia', 'nile') else land
    land = np.clip((blur(land, 1.5) - .5) * 3 + .5, 0, 1); land *= 1 - lake

    with rasterio.open(NE + 'NE1_HR_LC/NE1_HR_LC.tif') as src:
        c0, r0 = int((box[0] + 180) * 60), int((90 - box[3]) * 60); c1, r1 = int((box[2] + 180) * 60), int((90 - box[1]) * 60)
        cover = np.moveaxis(src.read(window=((r0, r1), (c0, c1))), 0, -1)
    xs = ((np.arange(W) + left) / scale - .5) * 360; ys = np.array([unmerc(.5 - (top + r) / scale) for r in range(H)])
    mx, my = np.meshgrid(np.float32((xs + 180) * 60 - c0 - .5), np.float32((90 - ys) * 60 - r0 - .5))
    cover = blur(cv2.remap(cover, mx, my, cv2.INTER_CUBIC).astype(np.float32), 7)

    rng = np.random.default_rng(len(key) * 97)
    noise = lambda size: cv2.resize(rng.random((max(2, H // size), max(2, W // size)), np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
    mottle = noise(90) * .5 + noise(34) * .35 + noise(11) * .3 + noise(4) * .2

    metres = 40075016 * math.cos(math.radians(lat)) / scale
    relief = np.maximum(high, 0) * land
    lift = min(14, 900 * 1.0 / max(140, np.percentile(relief[land > .5], 96) - np.percentile(relief[land > .5], 4)) * span / 9 + 2.2)
    soft = cv2.GaussianBlur(relief, (0, 0), .9)
    def light(a, sun, up):
        gy, gx = np.gradient(a * lift / metres); n = np.sqrt(gx * gx + gy * gy + 1)
        d = np.array([math.cos(up) * math.cos(sun), math.cos(up) * math.sin(sun), math.sin(up)], np.float32)
        return np.clip((-gx * d[0] - gy * d[1] + d[2]) / n, 0, 1) / d[2]
    shade = light(soft, math.radians(225), math.radians(42)) * .62 + light(blur(relief, 7), math.radians(225), math.radians(42)) * .38
    # long shadows, walked away from the light
    line = soft * lift / metres; shadow = np.zeros_like(line)
    for step in range(1, 26):
        moved = cv2.warpAffine(line, np.float32([[1, 0, step * 1.5], [0, 1, step * 1.5]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
        shadow = np.maximum(shadow, np.clip(moved - step * 1.5 * 1.414 * .62 - line, 0, 5) / 5)
    shadow = cv2.GaussianBlur(shadow, (0, 0), 1.4)
    hollow = np.clip((blur(relief, 26) - relief) * lift / metres / 26, -1, 1)

    grey = cover.mean(-1, keepdims=True); ground = grey + (cover - grey) * 1.75
    green = np.clip((cover[..., 1] - cover[..., 0]) / 22 + .25 + moist * .38, 0, 1)[..., None]
    lush = ramp(relief + mottle * 260, [(0, '#8fa65a'), (250, '#7d9a4e'), (700, '#6a8746'), (1300, '#737d4b'), (2100, '#8d8262'), (2900, '#b3aa98'), (3400, '#f3f1ec')])
    dry = ramp(relief + mottle * 260, [(0, '#d9bd82'), (300, '#cfae72'), (900, '#bd9660'), (1700, '#a98357'), (2600, '#a58c70'), (3500, '#cdc3b4'), (4100, '#f5f2ee')])
    ground = (ground * .42 + (lush * green + dry * (1 - green)) * .58) * (1 + mottle[..., None] * .16)
    # woods, as a deep stipple where the land cover is greenest
    speck = cv2.GaussianBlur(rng.random((H, W), np.float32), (0, 0), 1.5); speck = np.clip((speck - .5) * 9 + .5, 0, 1)
    wood = np.clip((green[..., 0] - .55 - moist * .36) * 2.2 + mottle * 1.7, 0, 1) * np.clip(1 - relief / 2400, 0, 1)
    ground *= 1 - (wood * (.12 + speck * .3))[..., None] * np.float32([1.1, .8, 1.05])
    lit = np.clip(shade, .25, 1.7) ** 1.12 * (1 - shadow * .5) * (1 - np.clip(hollow, 0, .6) * .5 + np.clip(-hollow, 0, .5) * .25)
    warm = np.stack([lit ** .94, lit, lit ** 1.1 * .97 + .03], -1)
    ground *= warm

    deep = np.where(high < 0, high, 0) - (1 - blur(land, 40)) * 25
    sea = ramp(blur(deep, 3), [(-4500, '#0c2f49'), (-1500, '#114361'), (-200, '#1b6280'), (-60, '#2a7c92'), (-18, '#469aa3'), (0, '#79bbb2')])
    floor = light(blur(np.minimum(high, 0), 3), math.radians(225), math.radians(48)); sea *= (.72 + .28 * np.clip(floor, .3, 1.5))[..., None]
    sea *= (1 + noise(5) * .035 + mottle * .07)[..., None]
    out_ = cv2.distanceTransform(np.uint8(land < .5), cv2.DIST_L2, 5)
    surf = np.exp(-((out_ - 2.5) / 1.7) ** 2) * .62 + np.exp(-((out_ - 10 - mottle * 5) / 1.5) ** 2) * .26 + np.exp(-((out_ - 20 - mottle * 9) / 1.6) ** 2) * .13
    sea += (np.float32([235, 246, 238]) - sea) * (surf * (1 - lake))[..., None]
    pond = np.float32([72, 141, 158]) * (1 + mottle * .1)[..., None]; sea = sea * (1 - lake[..., None]) + pond * lake[..., None]

    # rivers carve a bank, then shine
    bank, flow = np.zeros((H * S, W * S), np.uint8), np.zeros((H * S, W * S), np.uint8)
    for parts, rank in shapes('ne_10m_rivers_lake_centerlines', box):
        wide = max(1.6, 6.6 - rank * .52) * S * .62
        for p in parts:
            q = np.int32(to(p) * S * 16)
            cv2.polylines(bank, [q], False, 255, int(round(wide + 3.2 * S / 2)), cv2.LINE_AA, 4); cv2.polylines(flow, [q], False, 255, max(1, int(round(wide))), cv2.LINE_AA, 4)
    bank, flow = [cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255 for m in (bank, flow)]
    ground *= 1 - .36 * bank; ground += (np.float32([84, 152, 170]) - ground) * flow * .94

    edge = cv2.warpAffine(land, np.float32([[1, 0, 5], [0, 1, 6]]), (W, H), borderValue=0); sea *= (1 - .3 * blur(edge, 3) * (1 - land))[..., None]
    beach = np.exp(-(cv2.distanceTransform(np.uint8(land >= .5), cv2.DIST_L2, 5) / 3.2) ** 2)[..., None] * (1 - lake[..., None])
    ground += (np.float32([232, 214, 170]) - ground) * beach * .5
    pic = sea * (1 - land[..., None]) + ground * land[..., None]
    yy, xx = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]; pic *= (1.05 - .3 * np.clip(xx ** 2 * .75 + yy ** 2 * .75, 0, 1) ** 1.6)[..., None].astype(np.float32)
    img = Image.fromarray(np.uint8(np.clip(pic, 0, 255))); img.save(f'public/atlas/{key}.webp', quality=80, method=5)
    print(key, 'zoom', z, 'lift %.1f' % lift, os.path.getsize(f'public/atlas/{key}.webp') // 1024, 'kB', flush=True)


for key, p in json.load(open('src/components/theater/plates.json'))['pictures'].items():
    if len(sys.argv) < 2 or key in sys.argv[1:]: paint(key, *p['centre'], p['span'], p.get('moist', 0))
