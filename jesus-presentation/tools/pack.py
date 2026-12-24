"""Pack finished pictures into assets/*.js so the show also opens from a file:// address.

usage: python pack.py bust WORK | wood cross.png | tomb PLATES | thorns photo.png
WORK holds geo.npz (from relief.py) and p/{ring,key,left,top}.png (from light_passes.py).
"""
import base64, io, json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(1)

def uri(a, q=88, mode='RGB'):
    b = io.BytesIO()
    im = a if isinstance(a, Image.Image) else Image.fromarray(np.clip(a + rng.triangular(-.5, 0, .5, a.shape), 0, 255).round().astype(np.uint8))
    im.convert(mode).save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def write(name, d):
    p = HERE / 'assets' / f'{name}.js'; p.write_text(f'(window.ART=window.ART||{{}}).{name}={json.dumps(d)};\n'); print(name, p.stat().st_size // 1024, 'KB')

def bust(work):
    w = pathlib.Path(work); g = np.load(w / 'geo.npz'); z = g['z']; H, W = z.shape; lo, hi = float(z.min()), float(z.max())
    rel = np.asarray(Image.fromarray((z - lo) / (hi - lo)).resize((W // 2, H // 2), Image.BICUBIC)) * 255
    atlas = np.zeros((H, W), np.float32)
    for n, (r, c) in {'ring': (0, 0), 'key': (0, 1), 'left': (1, 0), 'top': (1, 1)}.items():
        a = np.asarray(Image.open(w / 'p' / f'{n}.png').convert('RGBA'), np.float32)
        i = nd.distance_transform_edt(a[..., 3] < 250, return_distances=False, return_indices=True)  # carry the light past the edge
        atlas[r * H // 2:(r + 1) * H // 2, c * W // 2:(c + 1) * W // 2] = nd.gaussian_filter(a[..., 0][i[0], i[1]], .8)
    write('bust', dict(aspect=W / H, depth=[lo, hi], color=uri(Image.open(w / 'photo.webp'), 90, 'RGBA'), light=uri(atlas, 90, 'L'), relief=uri(rel, 92, 'L')))

def wood(p): write('wood', dict(color=uri(Image.open(p), 88, 'RGBA')))

def thorns(p):
    a = np.asarray(Image.open(p).convert('RGB').resize((770, 1100), Image.LANCZOS), np.float32) / 255
    a = np.clip((a - .028) / .972, 0, 1); m = np.clip(np.minimum(np.arange(770), 769 - np.arange(770)) / 110, 0, 1)
    write('thorns', dict(aspect=.7, color=uri(a * (m * m * (3 - 2 * m))[None, :, None] * 255, 90)))

def tomb(d, cut=.42):
    d = pathlib.Path(d)
    def grade(p, W=1600, H=900, x0=0.):
        l = (np.asarray(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), np.float32) / 255) ** 2.2
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); yy *= 900 / H; xx = xx / W * (1600 * (1 - x0)) + 1600 * x0; k = H / 900
        w = np.clip((l[..., :1] - l[..., 2:]) * 5, 0, 1); glow = np.exp(-((xx - 985) / 130) ** 2 - ((yy - 575) / 190) ** 2)[..., None]
        l = l * (1 + 1.0 * glow * w) * (1 - w + w * np.array([1.04, .93, .74]))  # the lamp inside, more golden
        g = np.clip(l - .45, 0, None); l = l + sum(nd.gaussian_filter(g, (s * k, s * k, 0), mode='constant') * a for s, a in ((8, .25), (36, .35), (130, .55))) * np.array([1.05, .80, .50])
        shade = .16 + .84 / (1 + np.exp(-(xx - 760) / 105)); top = np.clip(yy / 420, 0, 1) ** .7 * .75 + .25
        return (l * (shade * top)[..., None]).clip(0, 1) ** (1 / 2.2) * 255
    f = sorted(d.glob('f*.png')); w, h = Image.open(f[0]).size if f else (0, 0)
    write('tomb', dict(cut=cut, leak=uri(grade(d / 'leak.png'), 86), shut=uri(grade(d / 'closed.png'), 88), open=uri(grade(d / 'open.png'), 90), frames=[uri(grade(p, w, h, cut), 80) for p in f]))

globals()[sys.argv[1]](sys.argv[2])
