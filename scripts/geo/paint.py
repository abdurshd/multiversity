"""Paint the streets, squares, parks, water and trees around each place over its satellite picture: public/geo/near/<place>.webp (3.2 km across), and list trees in public/geo/<place>.trees."""
import collections, json, math, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
from shapely.geometry import LineString, Point, Polygon

places = json.load(open('scripts/geo/places.json')); os.makedirs('public/geo/near', exist_ok=True)
HALF, SIDE, BIG = 1600, 2048, 4096; SCALE = BIG / HALF / 2
SAME = {'white-house': 'washington', 'fords-theatre': 'washington', 'bendler': 'berlin-palace', 'chancellery': 'berlin-palace'}
WIDTH = {'motorway': 17, 'trunk': 15, 'primary': 14, 'secondary': 11, 'tertiary': 9.5, 'residential': 7, 'unclassified': 7, 'living_street': 6, 'pedestrian': 7, 'service': 4, 'track': 3, 'footway': 2, 'path': 1.6, 'steps': 2.4, 'cycleway': 2.4, 'bridleway': 2}
LAWN = {'park', 'grass', 'garden', 'cemetery', 'recreation_ground', 'golf_course', 'village_green', 'grave_yard', 'grassland', 'meadow', 'national_park', 'zoo', 'memorial', 'pitch', 'fairway', 'green'}
WOOD = {'forest', 'wood', 'orchard'}; SCRUB = {'scrub', 'shrub', 'shrubbery', 'heath'}; SQUARE = {'pedestrian', 'plaza'}
seeds = np.random.default_rng(7)


def spots(flat): return [((flat[i] + HALF) * SCALE, (HALF - flat[i + 1]) * SCALE) for i in range(0, len(flat), 2)]


def grain(cells, soft):
    small = Image.fromarray(seeds.integers(0, 255, (cells, cells), np.uint8)); return small.resize((BIG, BIG), Image.BICUBIC).filter(ImageFilter.GaussianBlur(soft)) if soft else small.resize((BIG, BIG), Image.BICUBIC)


def base(name):
    lat, lon = places[name]; source = SAME.get(name, name); picture = Image.open(f'/tmp/geo/out/{source}.jpg').convert('RGB'); size = picture.width
    slat, slon = places[source]; east = (lon - slon) * 111320 * math.cos(math.radians(lat)); north = (lat - slat) * 111132
    x, y, r = size / 2 + east / 16000 * size, size / 2 - north / 16000 * size, HALF / 16000 * size
    picture = picture.resize((BIG, BIG), Image.BICUBIC, box=(x - r, y - r, x + r, y + r)).filter(ImageFilter.GaussianBlur(9))
    return ImageEnhance.Contrast(ImageEnhance.Color(picture).enhance(.74)).enhance(.86)


def paint(name):
    rows = json.load(open(f'/tmp/geo/s_{name}.json')); picture = base(name)
    kinds = collections.defaultdict(list)
    for kind, label, shape, line, holes in rows: kinds[kind, 'Pt' if len(line) == 2 else shape].append((label, line, holes))

    def cover(shapes, colour, strength, soft=1.5, mottle=None):
        """Lay one colour over some areas."""
        if not shapes: return
        mask = Image.new('L', (BIG, BIG)); pen = ImageDraw.Draw(mask)
        for _, line, holes in sorted(shapes, key=lambda s: -len(s[1])):
            pen.polygon(spots(line), fill=round(255 * strength))
            for hole in holes: pen.polygon(spots(hole), fill=0) if len(hole) > 5 else None
        layer = Image.new('RGB', (BIG, BIG), colour)
        if mottle: layer = ImageChops.multiply(layer, Image.merge('RGB', [mottle] * 3))
        picture.paste(layer, (0, 0), mask.filter(ImageFilter.GaussianBlur(soft)))

    areas = kinds['use', 'Po'] + kinds['land', 'Po']; canopy = grain(700, 0).point(lambda v: 150 + v * 105 // 255); lawn = grain(160, 2).point(lambda v: 205 + v * 50 // 255)
    cover([a for a in areas if a[0] in LAWN], (118, 134, 82), .62, 1.5, lawn)
    cover([a for a in areas if a[0] in SCRUB], (98, 110, 70), .5, 2, canopy)
    cover([a for a in areas if a[0] in WOOD], (74, 94, 54), .85, 2, canopy)
    cover([a for a in areas if a[0] in SQUARE], (196, 186, 168), .85)
    cover([a for a in areas if a[0] in ('sand', 'beach')], (214, 198, 160), .7, 3)
    cover(kinds['water', 'Po'], (58, 86, 98), .93, 1.5)

    curbs = Image.new('L', (BIG, BIG)); tar = Image.new('L', (BIG, BIG)); walks = Image.new('L', (BIG, BIG)); streams = Image.new('L', (BIG, BIG))
    a, b, c, d = map(ImageDraw.Draw, (curbs, tar, walks, streams))
    for label, line, _ in kinds['water', 'Li']:
        if label in ('river', 'canal', 'stream'): d.line(spots(line), fill=230, width=round({'river': 14, 'canal': 9}.get(label, 3) * SCALE), joint='curve')
    for label, line, _ in kinds['road', 'Li']:
        wide = WIDTH.get(label, 4) * SCALE; way = spots(line)
        if label in ('footway', 'path', 'steps', 'cycleway', 'bridleway', 'track', 'pedestrian'): c.line(way, fill=205, width=max(2, round(wide)), joint='curve'); continue
        if label != 'service': a.line(way, fill=215, width=round(wide + 5 * SCALE), joint='curve')
        for x, y in way: b.ellipse((x - wide / 2, y - wide / 2, x + wide / 2, y + wide / 2), fill=235)
        b.line(way, fill=235, width=max(2, round(wide)), joint='curve')
    for mask, colour in ((streams, (60, 88, 98)), (curbs, (184, 176, 162)), (walks, (200, 189, 168)), (tar, (108, 106, 104))): picture.paste(colour, (0, 0), mask.filter(ImageFilter.GaussianBlur(.8)))

    # A soft darkness where walls meet the ground.
    foot = Image.new('L', (BIG, BIG)); pen = ImageDraw.Draw(foot)
    for outline, _, _ in json.load(open(f'/tmp/geo/b_{name}.json')): pen.polygon(spots([v for p in outline for v in p]), fill=150)
    picture.paste((62, 56, 50), (0, 0), foot.filter(ImageFilter.GaussianBlur(5)))

    trees = [line for label, line, _ in kinds['land', 'Pt'] if label == 'tree']
    for label, line, _ in kinds['land', 'Li']:
        if label != 'tree_row': continue
        row = LineString(list(zip(line[::2], line[1::2]))); trees += [list(row.interpolate(at).coords[0]) for at in np.arange(0, row.length, 8)]
    woods = [Polygon(list(zip(line[::2], line[1::2]))) for label, line, _ in areas if label in WOOD or label in ('park', 'cemetery', 'garden')]
    dense = [label in WOOD for label, _, _ in areas if label in WOOD or label in ('park', 'cemetery', 'garden')]
    for wood, thick in zip(woods, dense):
        if len(trees) > 9000 and not thick: continue
        x0, y0, x1, y1 = wood.bounds; tries = min(2500, round((x1 - x0) * (y1 - y0) / (110 if thick else 420)))
        for x, y in seeds.uniform((x0, y0), (x1, y1), (tries, 2)):
            if wood.is_valid and wood.contains(Point(x, y)): trees.append([x, y])
    shade = Image.new('L', (BIG, BIG)); leaf = Image.new('L', (BIG, BIG)); lit = Image.new('L', (BIG, BIG)); s, l, h = map(ImageDraw.Draw, (shade, leaf, lit))
    for x, y in (spots(t)[0] for t in trees):
        r = seeds.uniform(2.6, 4.4) * SCALE; s.ellipse((x - r + 4, y - r - 4, x + r + 4, y + r - 4), fill=130); l.ellipse((x - r, y - r, x + r, y + r), fill=225); h.ellipse((x - r * .7, y - r * .2, x + r * .2, y + r * .7), fill=110)
    for mask, colour in ((shade, (40, 42, 36)), (leaf, (74, 92, 52)), (lit, (128, 142, 84))): picture.paste(colour, (0, 0), mask.filter(ImageFilter.GaussianBlur(1.6)))
    picture = ImageChops.multiply(picture, Image.merge('RGB', [grain(1400, 0).point(lambda v: 222 + v * 33 // 255)] * 3)).resize((SIDE, SIDE), Image.LANCZOS)
    out = f'public/geo/near/{name}.webp'; picture.save(out, quality=52, method=6)
    near = sorted((t for t in trees if 45 < math.hypot(*t) < 1300), key=lambda t: math.hypot(*t))[:2200]
    if near: np.asarray(near).round().astype('<i2').tofile(f'public/geo/{name}.trees')
    return os.path.getsize(out) // 1024, len(near)


if __name__ == '__main__':
    for name in sys.argv[1:] or places: print(name, *paint(name), flush=True)
