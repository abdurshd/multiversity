"""Bake the 160 km of country around each place from Sentinel-2 overviews, coloured to match its close picture from ground.py."""
import concurrent.futures as cf, json, os, re, sys
import mgrs, numpy as np, rasterio, requests
from PIL import Image
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject, transform

SRC = '/tmp/geo/out'; OUT = '/tmp/geo/region'; os.makedirs(OUT, exist_ok=True)
HALF = 80000; NEAR = 8000; PX = 1024
HOST = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com'
MONTHS = ('2024/7', '2024/8', '2024/6', '2023/7', '2023/8', '2024/9', '2024/5', '2024/1', '2023/12')
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
places = json.load(open('scripts/geo/places.json')); grid_of = mgrs.MGRS(); web = requests.Session()


def listing(prefix):
    return web.get(f'{HOST}/?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/{prefix}/', timeout=40).text


def scenes(square):
    """The clearest few pictures of one 100 km square."""
    root = f'{int(square[:-3])}/{square[-3]}/{square[-2:]}'; found = []
    for month in MONTHS:
        for path, name in re.findall(r'<Prefix>(sentinel-s2-l2a-cogs/\d+/\w/\w\w/\d+/\d+/([^/]+)/)</Prefix>', listing(f'{root}/{month}')):
            try: facts = web.get(f'{HOST}/{path}{name}.json', timeout=40).json()['properties']
            except (requests.RequestException, ValueError, KeyError): continue
            found.append((facts.get('eo:cloud_cover', 99) + facts.get('s2:nodata_pixel_percentage', 0) * .4, path))
        if sum(cloud < 6 for cloud, _ in found) >= 3: break
    return [path for _, path in sorted(found)[:3]]


def region(name):
    out = f'{OUT}/{name}.jpg'
    if os.path.exists(out): return name, 'cached'
    lat, lon = places[name]
    crs = f'+proj=laea +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m'; frame = from_bounds(-HALF, -HALF, HALF, HALF, PX, PX)
    steps = np.linspace(-HALF, HALF, 9); x, y = np.meshgrid(steps, steps)
    lons, lats = transform(crs, 'EPSG:4326', x.ravel(), y.ravel())
    squares = [grid_of.toMGRS(a, b, MGRSPrecision=0) for a, b in zip(lats, lons)]
    squares = sorted(set(squares), key=lambda s: (s != grid_of.toMGRS(lat, lon, MGRSPrecision=0), -squares.count(s)))
    picture = np.zeros((PX, PX, 3), np.float32); have = np.zeros((PX, PX), bool)
    for square in squares:
        for path in scenes(square):
            layer = np.zeros((3, PX, PX), np.uint8)
            try:
                with rasterio.open(f'{HOST}/{path}TCI.tif', overview_level=3) as src:
                    for b in range(3): reproject(rasterio.band(src, b + 1), layer[b], dst_transform=frame, dst_crs=crs, resampling=Resampling.bilinear)
            except rasterio.errors.RasterioError: continue
            new = layer.transpose(1, 2, 0).astype(np.float32); seen = new.max(2) > 0; both = seen & have
            if both.sum() > 400: new *= np.clip(np.median(picture[both], 0) / np.maximum(np.median(new[both], 0), 1), .6, 1.6)
            fresh = seen & ~have; picture[fresh] = new[fresh]; have |= fresh
            if have.mean() > .997: break
        if have.mean() > .997: break
    close = np.asarray(Image.open(f'{SRC}/{name}.jpg').convert('RGB').resize((102, 102), Image.BOX)).astype(np.float32)
    middle = picture[461:563, 461:563]
    for b in range(3):
        gain = np.clip(close[..., b].std() / max(middle[..., b].std(), 1), .8, 1.9)
        picture[..., b] = (picture[..., b] - middle[..., b].mean()) * gain + close[..., b].mean()
    picture[~have] = np.median(picture[have], 0) if have.any() else 0
    Image.fromarray(np.clip(picture, 0, 250).astype(np.uint8)).save(out, quality=85)
    return name, f'{have.mean():.3f}'


if __name__ == '__main__':
    with cf.ThreadPoolExecutor(8) as pool:
        for job in cf.as_completed([pool.submit(region, n) for n in sys.argv[1:] or places if os.path.exists(f'{SRC}/{n}.jpg')]):
            try: print(*job.result(), flush=True)
            except Exception as problem: print('FAIL', repr(problem)[:200], flush=True)
