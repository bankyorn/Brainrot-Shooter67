"""Cut the generated contact sheets into sprites and key out the magenta.
Usage: python3 tools/slice_assets.py sheet1.png ... sheet5.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

NAMES = [
    ["player_tungtung", "weapon_bat", "weapon_pistol", "enemy_ghost", "tile_ground"],
    ["enemy_kuman", "enemy_krasue", "enemy_jiangshi", "enemy_pret", "boss_phitakhon"],
    ["boss_king67", "weapon_smg", "weapon_shotgun", "weapon_slipper_bazooka", "projectile_slipper"],
    ["prop_house", "prop_tree", "prop_fence", "prop_jar", "item_coin"],
    ["item_heart", "item_ammo", "player_tralalero", "player_bombardiro", "menu_background"],
]
OPAQUE = {"tile_ground", "menu_background"}
# Weapons were drawn tilted; rotate (degrees clockwise) so barrels point right.
TILT = {"weapon_bat": 38, "weapon_smg": 6, "weapon_shotgun": 14,
        "weapon_slipper_bazooka": 14, "projectile_slipper": 20, "weapon_pistol": 3}

def key(a):
    r, g, b = (a[..., i].astype(float) for i in range(3))
    # how much magenta is mixed in: min(r,b) above g
    m = np.clip(np.minimum(r, b) - g, 0, 255) / 255
    alpha = np.clip((0.7 - m) / 0.5, 0, 1)
    # only pixels near the real background may become transparent
    near = nd.binary_dilation(m > 0.4, iterations=4)
    alpha = np.where(near, alpha, 1)
    spill = np.where(near, np.clip(np.minimum(r, b) - g, 0, None), 0)
    out = np.dstack([r - spill, g, b - spill, alpha * 255])
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"), "RGBA")

for path, names in zip(sys.argv[1:], NAMES):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im)
    lab, _ = nd.label(nd.binary_opening((a < 225).any(axis=2), iterations=2))
    boxes = [s for s in nd.find_objects(lab)
             if (s[0].stop - s[0].start) > a.shape[0] * .2 and (s[1].stop - s[1].start) > a.shape[1] * .1]
    boxes.sort(key=lambda s: s[1].start)
    assert len(boxes) == 5, (path, im.size, len(boxes))
    for s, name in zip(boxes, names):
        c = a[s][3:-3, 3:-3]
        if name in OPAQUE:
            out = Image.fromarray(c)
            if name == "tile_ground":  # mirror so that it repeats without seams
                w, h = out.size
                t = Image.new("RGB", (w * 2, h * 2))
                f = out.transpose(Image.FLIP_LEFT_RIGHT)
                for x, i in ((0, out), (w, f)):
                    t.paste(i, (x, 0)); t.paste(i.transpose(Image.FLIP_TOP_BOTTOM), (x, h))
                out = t
        else:
            out = key(c)
            if name in TILT:
                out = out.rotate(-TILT[name], Image.BICUBIC, expand=True)
            out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
        out.save(f"assets/{name}.png", optimize=True)
        print(name, out.size)
