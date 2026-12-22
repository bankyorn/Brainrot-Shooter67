"""ย่อภาพต้นฉบับใน art_raw/ ให้พอดีขนาดที่ใช้ในเกม แล้วบันทึกเป็น assets/*.webp"""
import glob, json, os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# ตำแหน่งตาในภาพต้นฉบับ 1024 px
EYES = {'enemy_pob': [(603, 208), (657, 213)], 'enemy_dancer': [(505, 300), (548, 290)], 'boss_maenak': [(558, 197), (591, 194)],
  'enemy_crawler': [(703, 338)], 'boss_surgeon': [(600, 252), (652, 250)], 'enemy_clown': [(517, 292), (585, 291)], 'enemy_doll': [(531, 355), (604, 351)],
  'boss_ringmaster': [(528, 224), (568, 225)], 'enemy_prai': [(549, 240), (598, 240)], 'enemy_krahang': [(611, 267), (648, 268)], 'boss_naga': [(694, 303), (763, 283)]}
out = {}
for f in sorted(glob.glob(ROOT + '/art_raw/*')):
    n = os.path.splitext(os.path.basename(f))[0]
    m = Image.open(f)
    q = 84
    if n.endswith('_key'): m = m.convert('RGB'); q = 80
    elif n.endswith(('_tile', '_water')): m = m.convert('RGB').resize((768, 768), Image.LANCZOS); q = 80
    else:
        m = m.convert('RGBA')
        a = np.asarray(m.getchannel('A')) > 60
        # ตัดเศษจุดเล็ก ๆ ที่อยู่ห่างตัวออกจากกรอบ
        xs, ys = np.where(a.sum(0) > 3)[0], np.where(a.sum(1) > 3)[0]
        x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
        m = m.crop((x0, y0, x1, y1))
        if n in EYES: out[n] = [[round((x - x0) / (x1 - x0), 3), round((y - y0) / (y1 - y0), 3)] for x, y in EYES[n]]
        big = 1000 if 'portrait' in n else 620 if n.startswith(('boss', 'carnival', 'graveyard', 'hospital', 'swamp')) else 440
        m.thumbnail((big, big), Image.LANCZOS)
    m.save(f'{ROOT}/assets/{n}.webp', quality=q, method=6)
print(json.dumps(out))
