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
