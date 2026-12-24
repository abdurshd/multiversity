# Real places

Bakes `public/geo/<place>.land` (terrain and ground colour) and `<place>.city` (street plan) for
every place in `places.json`. Run from the repo root, scratch files go to `/tmp/geo`:

    python3 scripts/geo/index_tiles.py    # index of the Overture building tiles
    python3 scripts/geo/buildings.py      # building outlines around each place
    python3 scripts/geo/ground.py         # AWS terrain tiles and Sentinel-2 colours
    python3 scripts/geo/pack.py           # writes public/geo

Needs `requests pyarrow shapely numpy pillow rasterio`.

Credits that must stay visible in the app: OpenStreetMap contributors (ODbL) and Overture Maps for
buildings, Copernicus Sentinel-2 for colours, Mapzen/AWS terrain tiles for heights.

## The globe ("Real place")

- `region.py` makes the 160 km picture around each place (`public/geo/wide/`), after `ground.py`.
- `streets.py` collects streets, water, parks and trees; `paint.py` draws them over the satellite picture (`public/geo/near/`, `*.trees`).
- `pack.py` also writes `landmarks.json`: the buildings at the very centre, which the story scenes replace with their own.
- `public/geo/earth.webp` is NASA's Blue Marble (2002, public domain).

## The battle maps

`atlas.py` paints `public/atlas/<picture>.webp` for every picture in `src/components/theater/plates.json`,
from the AWS terrain tiles (land and sea floor) and Natural Earth coasts, lakes, rivers and land cover
(public domain). Unzip `NE1_HR_LC`, `ne_10m_land`, `ne_10m_lakes` and `ne_10m_rivers_lake_centerlines` from
`https://naturalearth.s3.amazonaws.com/` into `/tmp/geo/ne/<name>/` first. Needs `opencv-python-headless` too.
Change a picture's centre or span in `plates.json` and paint it again: `python3 scripts/geo/atlas.py nile`.
