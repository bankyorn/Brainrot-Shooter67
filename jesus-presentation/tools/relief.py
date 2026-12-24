"""Cut-out photo + depth model -> geo.npz, the height field used by light_passes.py and pack.py.

usage: python relief.py photo.png cutout.webp model.onnx out_dir
photo and cutout must be the same crop. The model is Depth Anything V2 Small (Apache-2.0), ONNX build with dynamic size:
https://github.com/fabio-sim/Depth-Anything-ONNX/releases/tag/v2.0.0
"""
import pathlib, shutil, sys
import numpy as np, onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd

photo, cut, model, out = sys.argv[1:5]; out = pathlib.Path(out)
alpha = np.asarray(Image.open(cut).convert('RGBA'))[..., 3] / 255; H, W = alpha.shape; solid = alpha > .5
w, h = 14 * round(W / 14 * .6), 14 * round(H / 14 * .6)
a = (np.asarray(Image.open(photo).convert('RGB').resize((w, h), Image.LANCZOS), np.float32) / 255 - [.485, .456, .406]) / [.229, .224, .225]
s = ort.InferenceSession(model)
d = s.run(None, {s.get_inputs()[0].name: a.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
d = np.asarray(Image.fromarray(d).resize((W, H), Image.BICUBIC))
# the background bleeds into the outline: take the depth from just inside it, then curl the edge away
i = nd.distance_transform_edt(~nd.binary_erosion(solid, iterations=9), return_distances=False, return_indices=True)
d = nd.gaussian_filter(d[i[0], i[1]], 1.2); lo, hi = np.percentile(d[solid], [1, 99])
k = np.clip(1 - nd.distance_transform_edt(solid) / 46, 0, 1)
np.savez(out / 'geo.npz', z=((d - lo) / (hi - lo) * .50 - (1 - np.sqrt(1 - k * k)) * .075).astype(np.float32), a=alpha.astype(np.float32))
shutil.copy(cut, out / 'photo.webp')
