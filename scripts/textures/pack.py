"""Downloads photographed surfaces from Poly Haven (CC0) and packs them for the scenes.

    python3 scripts/textures/pack.py [cache folder]

public/surfaces/<name>.webp         the photo, one tiling square
public/surfaces/<name>-height.webp  its height, in greys, stretched to the full range
public/surfaces/detail-<name>.webp  three grey squares side by side: slope to the right, slope up, brightness
"""
import json
import sys
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'public' / 'surfaces'
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/polyhaven')
SIZE = 1024

SHEETS = {
    'setts': 'cobblestone_floor_08',
    'fans': 'patterned_cobblestone',
    'paving': 'large_floor_tiles_02',
    'slabs': 'concrete_pavement',
    'asphalt': 'asphalt_04',
    'gravel': 'gravel_floor_02',
    'boards': 'wood_floor',
    'herringbone': 'herringbone_parquet',
    'brick': 'red_brick_03',
    'blocks': 'medieval_blocks_03',
    'grass': 'forrest_ground_01',
    'dirt': 'brown_mud_dry',
    'mud': 'brown_mud_03',
    'rock': 'rock_ground',
    'sand': 'sand_01',
    'snow': 'snow_02',
}
# the photo and the relief; wood has its grain running across
DETAILS = {
    'plaster': ('painted_plaster_wall', 'plastered_wall'),
    'wood': ('wood_table_worn', 'wood_table_worn'),
    'stone': ('grey_plaster_02', 'rough_concrete'),
}


def fetch(url: str, name: str) -> Path:
    path = CACHE / name
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'texture-fetch'}), timeout=60) as answer:
            path.write_bytes(answer.read())
    return path


def picture(asset: str, kind: str) -> Image.Image:
    files = json.loads(fetch(f'https://api.polyhaven.com/files/{asset}', f'{asset}.json').read_text())
    entry = files[kind]['1k']
    form = 'png' if kind == 'Displacement' and 'png' in entry else 'jpg'
    image = Image.open(fetch(entry[form]['url'], f'{asset}-{kind}.{form}'))
    return image.resize((SIZE, SIZE), Image.LANCZOS) if image.size != (SIZE, SIZE) else image


def greys(image: Image.Image) -> np.ndarray:
    return np.asarray(image).astype(np.float32) if image.mode.startswith('I') else np.asarray(image.convert('L')).astype(np.float32)


def stretched(field: np.ndarray, spread: float) -> np.ndarray:
    """Centres a field on middle grey, `spread` grey steps per standard deviation."""
    return np.clip(128 + (field - field.mean()) / max(field.std(), 1e-6) * spread, 0, 255).astype(np.uint8)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, asset in SHEETS.items():
        picture(asset, 'Diffuse').convert('RGB').save(OUT / f'{name}.webp', quality=80, method=6)
        height = greys(picture(asset, 'Displacement'))
        low, high = np.percentile(height, [.5, 99.5])
        Image.fromarray(np.clip((height - low) / max(high - low, 1e-6) * 255, 0, 255).astype(np.uint8)).save(OUT / f'{name}-height.webp', quality=78, method=6)
    for name, (photo, relief) in DETAILS.items():
        light = greys(picture(photo, 'Diffuse'))
        slope = np.asarray(picture(relief, 'nor_gl').convert('RGB')).astype(np.float32)
        # broad patches are left to the scene; only the fine structure is kept
        small = Image.fromarray(light).resize((16, 16), Image.BOX)
        tiled = np.tile(np.asarray(small), (3, 3))
        broad = np.asarray(Image.fromarray(tiled).resize((SIZE * 3, SIZE * 3), Image.BICUBIC))[SIZE:SIZE * 2, SIZE:SIZE * 2]
        sheet = np.concatenate([stretched(slope[..., 0], 26), stretched(slope[..., 1], 26), stretched(light - broad * .6, 30)], axis=1)
        Image.fromarray(sheet).save(OUT / f'detail-{name}.webp', quality=66, method=6)
    print(sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB')


if __name__ == '__main__':
    main()
