"""Turn one photo of a sculpture on grey into textures the stage can light and turn.

usage: python make_relief.py photo.png NAME out_dir [height]
Writes NAME.js holding two images: colour with alpha, and surface: normal x, normal y and height
stacked in one grey picture, because colour compression would smear them.
Needs: rembg, pillow, numpy, scipy
"""
import base64, io, sys
import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage as nd
from scipy.sparse import diags, eye, kron
from scipy.sparse.linalg import spsolve

src, name, out = sys.argv[1:4]
H = int(sys.argv[4]) if len(sys.argv) > 4 else 1536
im = Image.open(src).convert('RGB')
im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
W = im.width

# cut-out: keep the largest solid shape and close holes the matting model leaves in dark metal
a = np.asarray(remove(im, session=new_session('isnet-general-use')))[..., 3] / 255.0
solid = nd.binary_closing(np.pad(a > .5, 40), iterations=14)[40:-40, 40:-40]
lab, n = nd.label(solid)
solid = nd.binary_fill_holes(lab == 1 + np.argmax(nd.sum(solid, lab, range(1, n + 1))))
inner = nd.binary_erosion(solid, iterations=6)
alpha = np.where(inner, 1, a * nd.binary_dilation(solid, iterations=3))
alpha = np.clip((nd.gaussian_filter(alpha, .8) - .25) / .6, 0, 1)

# inflate the silhouette into a rounded body (Poisson equation on a small grid)
h = 180; w = round(W * h / H)
m = np.asarray(Image.fromarray((solid * 255).astype(np.uint8)).resize((w, h))) > 127
m[-1] = False
lap = lambda k: diags([1, -2, 1], [-1, 0, 1], (k, k))
L = kron(eye(h), lap(w)) + kron(lap(h), eye(w))
k = m.ravel().astype(float)
z = spsolve((diags(k) @ L + diags(1 - k)).tocsc(), -k).reshape(h, w)
z = nd.gaussian_filter(np.sqrt(np.maximum(z, 0)), .8) * 1.35
z = np.asarray(Image.fromarray(z.astype(np.float32)).resize((W, H), Image.BICUBIC)) * H / h

# fine relief from the photo: crevices are darker than ridges
lum = np.asarray(im.convert('L'), np.float32) / 255
lum = np.where(solid, lum, nd.gaussian_filter(lum * solid, 12) / np.maximum(nd.gaussian_filter(solid.astype(np.float32), 12), .02))
fine = nd.gaussian_filter(lum, 1.6) - nd.gaussian_filter(lum, 16)
broad = nd.gaussian_filter(lum, 7) - nd.gaussian_filter(lum, 60)
relief = z + fine * 24 + broad * 20
gy, gx = np.gradient(relief)
nrm = np.stack([-gx, gy, np.ones_like(gx)], -1)
nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)

half = lambda x: np.asarray(Image.fromarray(x.astype(np.float32)).resize((round(W * 1024 / H), 1024), Image.LANCZOS))
surf = np.vstack([half(nrm[..., 0] * .5 + .5), half(nrm[..., 1] * .5 + .5), half(z / z.max())])
rgb = np.asarray(im, np.float32) / 255
grow = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True)
rgb = np.where(inner[..., None], rgb, rgb[grow[0], grow[1]])      # no grey fringe at the edge


def data(arr, q):
    b = io.BytesIO()
    Image.fromarray((np.clip(arr, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


c, s = data(np.dstack([rgb, alpha]), 88), data(surf, 93)
with open(f'{out}/{name}.js', 'w') as f:
    f.write(f'(window.ART=window.ART||{{}}).{name}={{aspect:{W / H:.5f},depth:{z.max() / H:.4f},\ncolor:"{c}",\nsurface:"{s}"}};\n')
print(name, W, H, 'depth', round(z.max() / H, 3), 'KB', (len(c) + len(s)) // 1024)
