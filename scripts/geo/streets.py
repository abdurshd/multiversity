"""Collect the streets, water, parks and trees within 1.6 km of each place from Overture Maps (OpenStreetMap data) into /tmp/geo/s_<place>.json."""
import concurrent.futures as cf, io, json, math, os, re, struct, sys, time
import pyarrow.parquet as pq, requests
from shapely import wkb
from shapely.geometry import box

HOST = 'https://overturemaps-us-west-2.s3.amazonaws.com/'; RELEASE = 'release/2026-12-16.0/'; REACH = 1600
THEMES = {'road': 'theme=transportation/type=segment/', 'water': 'theme=base/type=water/', 'use': 'theme=base/type=land_use/', 'land': 'theme=base/type=land/'}
places = json.load(open('scripts/geo/places.json'))
web = requests.Session(); web.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=48, max_retries=4))


def part(key, first, last): return web.get(HOST + key, headers={'Range': f'bytes={first}-{last}'}).content


class Remote(io.RawIOBase):
    """A parquet file read piece by piece over HTTP."""
    def __init__(self, key, size, foot): self.key, self.size, self.at, self.foot = key, size, 0, (size - foot - 8, part(key, size - foot - 8, size - 1))
    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.at
    def seek(self, to, whence=0): self.at = to + (0, self.at, self.size)[whence]; return self.at
    def read(self, n=-1):
        n = self.size - self.at if n < 0 else n; start, tail = self.foot
        got = tail[self.at - start:self.at - start + n] if self.at >= start else part(self.key, self.at, self.at + n - 1)
        self.at += len(got); return got


def index(kind):
    """Which part of which file covers which part of the Earth."""
    store = f'/tmp/geo/idx_{kind}.json'
    if os.path.exists(store): return json.load(open(store))
    files, more = [], ''
    while True:
        text = web.get(HOST, params={'list-type': '2', 'prefix': RELEASE + THEMES[kind], **({'continuation-token': more} if more else {})}).text
        files += [(k, int(s)) for k, s in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>', text)]
        token = re.search(r'<NextContinuationToken>([^<]+)', text)
        if not token: break
        more = token[1]
    def groups(file):
        key, size = file; foot = struct.unpack('<I', part(key, size - 8, size - 1)[:4])[0]
        facts = pq.read_metadata(io.BytesIO(b'PAR1' + part(key, size - 8 - foot, size - 1)))
        names = [facts.schema.column(i).path for i in range(facts.num_columns)]; column = {c: names.index('bbox.' + c) for c in ('xmin', 'xmax', 'ymin', 'ymax')}
        found = []
        for g in range(facts.num_row_groups):
            stats = {c: facts.row_group(g).column(i).statistics for c, i in column.items()}
            found.append((key, size, foot, g, stats['xmin'].min, stats['xmax'].max, stats['ymin'].min, stats['ymax'].max))
        return found
    with cf.ThreadPoolExecutor(24) as pool: rows = [row for group in pool.map(groups, files) for row in group]
    json.dump(rows, open(store, 'w')); return rows


def collect(name, kind, rows):
    lat, lon = places[name]; tall = REACH / 111132; wide = REACH / (111320 * math.cos(math.radians(lat))); frame = (lon - wide, lat - tall, lon + wide, lat + tall)
    files, out = {}, []
    for key, size, foot, g, x0, x1, y0, y1 in rows:
        if x0 <= frame[2] and x1 >= frame[0] and y0 <= frame[3] and y1 >= frame[1]: files.setdefault((key, size, foot), []).append(g)
    metres = lambda line: [round(v, 1) for x, y in line for v in ((x - lon) * 111320 * math.cos(math.radians(lat)), (y - lat) * 111132)]
    for (key, size, foot), groups in files.items():
        file = pq.ParquetFile(Remote(key, size, foot), pre_buffer=False)
        for g in groups:
            # Boxes first: most parts hold nothing near the place.
            boxes = file.read_row_group(g, columns=['bbox']).to_pylist()
            keep = [i for i, r in enumerate(boxes) if r['bbox']['xmin'] <= frame[2] and r['bbox']['xmax'] >= frame[0] and r['bbox']['ymin'] <= frame[3] and r['bbox']['ymax'] >= frame[1]]
            if not keep: continue
            for r in file.read_row_group(g, columns=['geometry', 'class', 'subtype']).take(keep).to_pylist():
                if kind == 'road' and r['subtype'] != 'road': continue
                shape = wkb.loads(r['geometry'])
                if not shape.is_valid: shape = shape.buffer(0)
                shape = shape.intersection(box(*frame))
                for piece in getattr(shape, 'geoms', [shape]):
                    if piece.is_empty: continue
                    line = piece.exterior.coords if piece.geom_type == 'Polygon' else piece.coords
                    holes = [metres(h.coords) for h in piece.interiors] if piece.geom_type == 'Polygon' else []
                    out.append([kind, r['class'], piece.geom_type[:2], metres(line), holes])
    return out


if __name__ == '__main__':
    began = time.time(); chart = {kind: index(kind) for kind in THEMES}; print({k: len(v) for k, v in chart.items()}, round(time.time() - began), flush=True)
    def one(name):
        out = f'/tmp/geo/s_{name}.json'
        if os.path.exists(out): return name, 'cached'
        found = [row for kind in THEMES for row in collect(name, kind, chart[kind])]
        json.dump(found, open(out, 'w'), separators=(',', ':')); return name, len(found)
    with cf.ThreadPoolExecutor(8) as pool:
        for job in cf.as_completed([pool.submit(one, n) for n in sys.argv[1:] or places]):
            try: print(*job.result(), round(time.time() - began), flush=True)
            except Exception as problem: print('FAIL', repr(problem)[:200], flush=True)
