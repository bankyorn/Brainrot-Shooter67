"""Pack a photo that already sits on black. The stage adds its light on top, so no cut-out is needed.

usage: python make_glow.py photo.png NAME out_dir [height]
"""
import base64, io, sys
import numpy as np
from PIL import Image

src, name, out = sys.argv[1:4]
H = int(sys.argv[4]) if len(sys.argv) > 4 else 1200
im = Image.open(src).convert('RGB')
im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
a = np.asarray(im, np.float32) / 255
a = np.clip((a - .02) / .98, 0, 1)
x = np.linspace(0, 1, a.shape[1]); y = np.linspace(0, 1, H)
edge = np.clip(np.minimum(x, 1 - x) / .12, 0, 1)[None] * np.clip((1 - y) / .12, 0, 1)[:, None]
a *= (edge * edge * (3 - 2 * edge))[..., None]
b = io.BytesIO(); Image.fromarray((a * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=88, method=6)
with open(f'{out}/{name}.js', 'w') as f:
    f.write(f'(window.ART=window.ART||{{}}).{name}={{aspect:{im.width / H:.5f},\ncolor:"data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}"}};\n')
print(name, im.size, 'KB', len(b.getvalue()) // 1024)
