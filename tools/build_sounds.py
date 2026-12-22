"""สร้างเสียงในเกมจากเสียงอัดจริงของชุด C-Dogs SDL (เครดิตรายไฟล์ใน assets/sfx/CREDITS.md)
ใช้: python3 tools/build_sounds.py <โฟลเดอร์ cdogs-sdl>   ต้องมี ffmpeg, numpy, scipy"""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SRC, SR = sys.argv[1], 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sfx')
rng = np.random.default_rng(67)
def L(f, a=0, b=None):
    p = SRC + '/' + (f if '/' in f and f.split('/')[0] in ('music', 'missions', 'dogfights') else 'sounds/' + f)
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
    x = x - x.mean()
    return norm(x[int(a * SR):int(b * SR) if b else None])
def norm(x, p=1.0): return x * p / (np.abs(x).max() + 1e-9)
def pitch(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)  # r<1 = ต่ำลงและยาวขึ้น
def filt(x, f, kind='low', order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def mix(*parts):  # (เสียง, ความดัง, เริ่มวินาที)
    n = max(len(x) + int(t * SR) for x, _, t in parts); o = np.zeros(n)
    for x, g, t in parts: i = int(t * SR); o[i:i + len(x)] += x * g
    return o
def verb(x, sec, wet, tone=2500, pre=0.02):
    n = int(sec * SR); ir = filt(rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n), tone)
    ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir)
    return mix((x, 1, 0), (w * np.sqrt((x ** 2).mean() / ((w ** 2).mean() + 1e-12)) * wet, 1, pre))
def drive(x, g): return np.tanh(norm(x) * g) / np.tanh(g)
def fade(x, a=0.002, b=0.05):
    x = x.copy(); i, j = int(a * SR), min(len(x), int(b * SR))
    x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j) ** 2; return x
def save(name, x, peak=0.89, br='80k'):
    x = fade(np.asarray(x)) if x.ndim == 1 else x; x = norm(x, peak); ch = 1 if x.ndim == 1 else 2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-b:a', br, f'{OUT}/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
def loop(x, cross):  # ต่อหัวท้ายให้วนสนิท
    n = int(cross * SR); k = np.linspace(0, 1, n); k = k[:, None] if x.ndim == 2 else k
    y = x[:-n].copy(); y[:n] = x[:n] * np.sqrt(k) + x[-n:] * np.sqrt(1 - k); return y

os.makedirs(OUT, exist_ok=True)
boom0 = L('explosion/0.ogg'); sub = filt(boom0, 110)
# ---------- ปืน: เสียงยิงจริง + แรงกระแทกย่านต่ำ + เสียงสะท้อนกลางแจ้ง ----------
def gun(x, body, tail, wet, g=2.2): return drive(verb(mix((x, 1, 0), (norm(sub[:int(body * SR)]), 0.5, 0)), tail, wet), g)
for i, r in enumerate((1, 0.94, 1.05)):
    save(f'pistol{i+1}', gun(pitch(mix((L('pistol.wav'), 1, 0), (L('powergun.ogg', 0, .4), .55, 0)), r), .16, .7, .3))
    save(f'smg{i+1}', gun(pitch(L('mg.ogg'), r), .1, .45, .22, 1.8))
    save(f'shotgun{i+1}', drive(mix((gun(pitch(mix((L('shotgun.ogg'), 1, 0), (L('dogfights/dwango5_map01.cdogscpn/sounds/sshotgun.ogg'), .8, 0)), r * .95), .4, 1.2, .35), 1, 0), (L('shotgun_r.ogg'), .3, .5)), 1.6))
    save(f'crossbow{i+1}', verb(mix((pitch(L('missions/Sand.cdogscpn/sounds/inkvine.ogg'), 1.3 * r), .8, 0), (pitch(L('hits/hard/0.ogg'), .8 * r), .8, 0)), .4, .2))
save('bazooka', drive(verb(mix((L('rocket_launch.wav'), 1, 0), (pitch(L('launch.ogg'), .6), .9, 0), (sub[:20000], .5, 0)), 1, .3), 1.8))
save('mortar', drive(verb(mix((pitch(L('launch.ogg'), .5), 1, 0), (L('hits/hard/3.ogg'), .7, 0), (sub[:16000], .8, 0)), .9, .3), 2))
save('empty', L('ammo_none.ogg')); save('reload', mix((L('pistol_switch.ogg'), .8, 0), (L('mg_switch.ogg'), 1, .12)))
save('swap', L('pistol_switch.ogg'))
save('saw', loop(drive(L('chainsaw.ogg'), 1.8), .2)); save('sawstart', L('chainsaw_switch.ogg'))
fl = L('flamer.ogg', .04, .6); fl = mix(*[(np.concatenate([fade(pitch(fl, r), .12, .12)]), 1, i * .38) for i, r in enumerate((1, .9, 1.08, .95, 1.03))])
save('flame', loop(mix((fl, 1, 0), (filt(fl, 300), 1.2, 0))[int(.15 * SR):int(1.75 * SR)], .25))
# ---------- ระเบิด ฟ้าผ่า กระแทก ----------
for i, (n, r) in enumerate((('explosion/0.ogg', .9), ('explosion/4.ogg', .8), ('explosion/8.ogg', .85))):
    save(f'boom{i+1}', drive(verb(mix((pitch(L(n), r), 1, 0), (L(f'boom/{i*3}.ogg'), .8, 0), (pitch(sub, .7), .9, 0)), 1.6, .35), 2.4))
save('thunder', drive(verb(mix((filt(pitch(boom0, .35), 900), 1, .1), (filt(pitch(L('explosion/5.ogg'), .22), 260), 1.2, .5), (filt(L('boom/2.ogg'), 700, 'high'), .25, 0)), 4, .8, 700), 1.8)[:int(6 * SR)])
for i, r in enumerate((.62, .55, .68)):
    save(f'tung{i+1}', drive(verb(mix((pitch(L('footsteps/wood/2.ogg'), r), 1, 0), (pitch(L('hits/hard/2.ogg'), r), 1, 0), (sub[:22000], .7, 0)), .8, .3), 2))
save('slam', drive(verb(mix((filt(pitch(boom0, .5), 500), 1, 0), (pitch(L('package_pickup.ogg'), .5), .5, 0)), 1.5, .4, 900), 2))
save('drum', drive(verb(mix((filt(pitch(L('hits/fist_flesh/0.ogg'), .3), 160), 1, 0), (pitch(sub[:14000], .8), .7, 0)), 1.6, .5, 500), 1.6))
heart = filt(pitch(L('hits/fist_flesh/3.ogg'), .3), 95); save('heart', mix((norm(heart), 1, 0), (norm(heart), .7, .22)))
# ---------- เนื้อ เลือด กระดูก ----------
for i in range(4):
    r = 1.1 - i * .09
    save(f'hit{i+1}', mix((pitch(L(f'hits/flesh/{i*2}.ogg'), r), 1, 0), (L(f'hits/knife_flesh/{i*2}.ogg'), .4, .01)))
    save(f'gore{i+1}', drive(verb(mix((pitch(L('missions/Sand.cdogscpn/sounds/splat.ogg'), r * .9), 1, 0), (pitch(L('missions/Sand.cdogscpn/sounds/wurmtooth_flesh.ogg'), r), .9, .03), (pitch(L(f'footsteps/bones/{i}.ogg'), .8), .5, .05), (pitch(L(f'hits/fist_flesh/{i*4}.ogg'), .7), .8, 0)), .4, .15), 1.8))
    save(f'wood{i+1}', mix((L(f'hits/hard/{i*2}.ogg'), 1, 0), (L(f'footsteps/bones/{i+4}.ogg'), .8, .04)))
save('glass', L('glass_break.ogg'))
# ---------- เสียงผี: คนและสัตว์จริง ลดเสียงต่ำ ใส่ความก้อง ----------
for i in range(4):
    save(f'zombie{i+1}', verb(pitch(L(f'chars/die/zombie/{i+1}.ogg'), .8), 1, .3)); save(f'moan{i+1}', verb(pitch(L(f'chars/alert/zombie/{i}.ogg'), .68), 1.6, .5))
for i in range(3):
    save(f'scream{i+1}', drive(verb(pitch(L(f'chars/die/woman/{i+2}.ogg'), (.8, .85, .82)[i]), 1.4, .45), 1.4))
    save(f'ogre{i+1}', drive(verb(pitch(L(f'chars/die/ogre/{i}.ogg'), .65), 1.2, .35), 1.8))
save('laugh1', verb(pitch(L('hahaha.ogg'), .68), 1.6, .5)); save('laugh2', verb(pitch(L('hahaha.ogg'), .8), 1.6, .5))
save('roar', drive(verb(mix((pitch(L('chars/alert/ogre/0.ogg'), .42), 1, 0), (pitch(L('hits/dog_growl/3.ogg'), .45), .9, .05), (pitch(L('chars/die/zombie/3.ogg'), .4), .7, .1), (pitch(sub, .6), .6, 0)), 2.4, .5, 1500), 2.2))
save('growl', drive(verb(pitch(L('hits/dog_growl/2.ogg'), .6), 1, .3), 1.6))
for i in range(3): save(f'hurt{i+1}', mix((L(f'hits/fist_flesh/{i*5}.ogg'), .8, 0), (L(f'chars/die/man/{i+3}.ogg'), .8, .03)))
save('die', drive(verb(mix((pitch(L('chars/die/man/5.ogg'), .75), 1, 0), (pitch(L('missions/Sand.cdogscpn/sounds/splat.ogg'), .7), .9, .3), (pitch(sub, .6), .6, .3)), 2, .5), 1.6))
# ---------- เบ็ดเตล็ด ----------
save('dash', L('missions/custom/techdemo/funwithguns.cdogscpn/sounds/swoosh_echo.ogg')); save('spit', L('fireball.wav')); save('throw', L('knife_switch.ogg'))
save('coin', filt(L('bullet_pickup.ogg'), 900, 'high')); save('heal', L('bottle_pop.ogg')); save('buy', L('shells_pickup.ogg')); save('ui', L('door_close.ogg'))
save('switch', verb(pitch(L('switch.ogg'), .6), 1.5, .5)); save('candle', pitch(L('missions/custom/techdemo/funwithguns.cdogscpn/sounds/puff.ogg'), 1))
w = L('whistle.ogg'); w = np.concatenate([w[:-3000], w[3000:], w[3000:]]); save('train', drive(verb(mix(*[(pitch(w, r), .6, 0) for r in (.26, .31, .39)], (filt(pitch(boom0, .3), 300), 1.2, .2)), 2, .5), 1.6)[:int(5 * SR)])
for k, n in (('gravel', 4), ('water', 4), ('tile', 4)):
    for i in range(n): save(f'step_{k}{i+1}', L(f'footsteps/{k}/{i}.ogg'), .6, '64k')
# ---------- บรรยากาศวนลูป: ลม + เสียงโหยหวนไกล ๆ ----------
def ambience(name, extra, wind=.5, sec=26):
    n = int((sec + 3) * SR); g = L('gas_leak.ogg', .2, 1.8); bed = np.zeros((n, 2))
    for c in range(2):  # ลม: เสียงแก๊สจริงยืดต่ำลงแล้วซ้อนกัน
        t = 0
        while t < sec + 3:
            x = fade(pitch(g, rng.uniform(.12, .2)), 2, 2); x = filt(x, rng.uniform(300, 700)); i = int(t * SR); m = min(len(x), n - i)
            bed[i:i + m, c] += norm(x)[:m] * wind * rng.uniform(.5, 1); t += 2.2
    for f, r, vol, count, wet in extra:
        for _ in range(count):
            x = norm(verb(filt(pitch(L(f), r * rng.uniform(.9, 1.1)), 1400), 3.5, 1.6, 900)); i = int(rng.uniform(0, sec - 2) * SR); m = min(len(x), n - i); p = rng.uniform(.15, .85)
            bed[i:i + m, 0] += x[:m] * vol * np.sqrt(1 - p); bed[i:i + m, 1] += x[:m] * vol * np.sqrt(p)
    save('amb_' + name, loop(bed, 3), .7, '96k')
drone = ('explosion/3.ogg', .12, .5, 4, 1)
ambience('village', [drone, ('chars/alert/zombie/2.ogg', .4, .22, 3, 1), ('door.ogg', .35, .2, 3, 1), ('hits/dog_growl/4.ogg', .4, .15, 2, 1)])
ambience('graveyard', [drone, ('chars/die/woman/4.ogg', .4, .22, 3, 1), ('chars/alert/zombie/0.ogg', .35, .25, 3, 1), ('footsteps/bones/3.ogg', .5, .2, 3, 1)], .65)
ambience('hospital', [drone, ('door_close.ogg', .3, .4, 4, 1), ('chars/alert/zombie/4.ogg', .5, .2, 3, 1), ('footsteps/metal/2.ogg', .4, .3, 5, 1), ('chars/die/woman/2.ogg', .45, .1, 1, 1)], .3)
ambience('carnival', [drone, ('hahaha.ogg', .5, .22, 4, 1), ('footsteps/metal/4.ogg', .3, .25, 4, 1), ('chars/die/woman/3.ogg', .45, .12, 2, 1), ('door.ogg', .4, .25, 4, 1)], .4)
ambience('swamp', [drone, ('footsteps/water/1.ogg', .5, .3, 9, 1), ('footsteps/water/3.ogg', .35, .3, 5, 1), ('chars/die/woman/4.ogg', .35, .15, 2, 1), ('hits/dog_growl/5.ogg', .35, .18, 3, 1)], .4)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC + '/music/end/The 9th Circle V2.ogg', '-t', '90', '-af', 'afade=out:st=84:d=6,volume=0.7', '-b:a', '96k', OUT + '/menu.mp3'], check=True)
