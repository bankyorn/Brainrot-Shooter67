# Brainrot Shooter 67

### ▶ [Play now](https://bankyorn.github.io/Brainrot-Shooter67/)

**[English](#english) | [ภาษาไทย](#ภาษาไทย)**

![Map select](docs/menu.webp)

| Scavenge / โหมดหาของ | Waves / โหมดเวฟ | Wave shop / ร้านระหว่างเวฟ |
|---|---|---|
| ![Scavenge](docs/scavenge.webp) | ![Waves](docs/waves.webp) | ![Shop](docs/shop.webp) |

## English

A dark, bloody top-down ghost shooter that runs in the browser, starring Tung Tung Tung Sahur and other brainrot characters against Thai ghosts.

- Two modes. **Scavenge:** search rooms, open chests, find keys and fuses, beat the boss and get out. **Waves:** survive 10 waves in an open arena, shop between waves, then go on to the next stage or keep going in Endless.
- 5 stages that unlock one by one, separately for each mode, with random layouts
- 9 heroes with 3 skills each. Buy heroes with coins and upgrade them with souls
- 8 guns and 12 melee weapons in 4 rarities, and finishers on weakened ghosts
- Melee weapons are bought in the shop for good. Carry one at a time, and upgrade it in Waves
- 13 ghost types, 15 bosses and 3 hunters
- Desktop and touch controls, with a Thai / English switch in the menu

### Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly will not work; the game needs a web server. There is nothing to install or build.

### Controls

| | Desktop | Mobile |
|---|---|---|
| Move | WASD / arrow keys | Drag the left side |
| Aim and fire | Mouse | Drag the right side, or hold the fist button |
| Dash | Space | Dash button |
| Skill 1 / 2 / ultimate | Q / E / F | Tap a skill button, or drag it to aim and release |
| Search / swap weapon | Hold G | Hold the Search button |
| Finisher | C | Skull button |
| Switch weapon | 1-3 | Tap the weapon |
| Drop weapon | X | Hold the weapon |
| Reload | R | Automatic |
| Upgrade | Tab | Soul button |
| Big map | M | Tap the map |
| Pause | Esc | Pause button |

### Stages

| Stage | Hazard | Final boss |
|---|---|---|
| 1. Haunted Village | None, a good place to start | Ghost King 67 |
| 2. Dead Hospital | Blackouts | The Mad Surgeon |
| 3. Temple Graveyard | Candles are your light, and shots put them out | Mae Nak the Long-Armed |
| 4. Midnight Carnival | A ghost train that hits everyone | The Ringmaster |
| 5. Blood Lotus Swamp | Water slows you down | Blood Naga |

### Project files

| Path | Contents |
|---|---|
| `src/config.js` | Balance: heroes, weapons, ghosts, maps, prices |
| `src/` | Game code (plain JavaScript and Canvas) |
| `assets/` | Images, fonts and sounds used by the game |
| `tools/stamp.py` | Run after editing `src/` or `style.css`, so browsers load the new files |
| `art_raw/`, `tools/` | Original art and build scripts from Beta V1 |
| [`PLAN.en.md`](PLAN.en.md) | Game plan |

Sounds are real recordings under CC0 and CC-BY licenses. See [`assets/sfx/CREDITS.md`](assets/sfx/CREDITS.md).

## ภาษาไทย

เกมยิงผีมุมมองด้านบน โทนมืด เลือดสาด เล่นในเบราว์เซอร์ นำโดย Tung Tung Tung Sahur และผองเพื่อน brainrot ปะทะผีไทย

- 2 โหมด **โหมดหาของ:** ค้นห้อง เปิดกล่อง หากุญแจกับฟิวส์ ล้มบอสแล้วหนีออกไป **โหมดเวฟ:** เอาตัวรอด 10 เวฟในลานเปิด ซื้อของระหว่างเวฟ แล้วไปด่านต่อไปหรือสู้ต่อแบบ Endless
- 5 ด่าน ปลดล็อกทีละด่านแยกกันในแต่ละโหมด ผังสุ่มใหม่ทุกครั้ง
- 9 ตัวละคร ตัวละ 3 สกิล ซื้อด้วยเหรียญ อัพพลังด้วยวิญญาณ
- ปืน 8 แบบ อาวุธประชิด 12 แบบ 4 ระดับความหายาก และท่าปิดฉากกับผีที่ใกล้ตาย
- อาวุธประชิดซื้อถาวรจากร้านค้า พกได้ทีละชิ้น และอัประดับได้ในโหมดเวฟ
- ผี 13 ชนิด บอส 15 ตัว และผู้ล่า 3 ตัว
- เล่นได้ทั้งคอมและมือถือ สลับภาษาไทย / อังกฤษได้ในเมนู

### วิธีเปิด

```bash
python3 -m http.server 8000
```

แล้วเปิด http://localhost:8000 (เปิด `index.html` ตรง ๆ ไม่ได้ ต้องผ่านเว็บเซิร์ฟเวอร์) ไม่ต้องติดตั้งหรือ build อะไรเพิ่ม

### ควบคุม

| | คอมพิวเตอร์ | มือถือ |
|---|---|---|
| เดิน | WASD / ลูกศร | ลากซีกซ้ายของจอ |
| เล็งและยิง | เมาส์ | ลากซีกขวา หรือกดปุ่มหมัดค้าง |
| พุ่งหลบ | Space | ปุ่มพุ่ง |
| สกิล 1 / 2 / ท่าไม้ตาย | Q / E / F | แตะปุ่มสกิล หรือลากเพื่อเล็งแล้วปล่อย |
| ค้น / สลับอาวุธ | G ค้าง | กดปุ่มค้นค้าง |
| ท่าปิดฉาก | C | ปุ่มหัวกะโหลก |
| เปลี่ยนอาวุธ | 1-3 | แตะรูปอาวุธ |
| ทิ้งอาวุธ | X | กดรูปอาวุธค้าง |
| รีโหลด | R | อัตโนมัติ |
| อัพพลัง | Tab | ปุ่มวิญญาณ |
| แผนที่ใหญ่ | M | แตะแผนที่ |
| หยุดเกม | Esc | ปุ่มหยุด |

### ด่าน

| ด่าน | อันตราย | บอสสุดท้าย |
|---|---|---|
| 1. หมู่บ้านผีดุ | ไม่มี เหมาะกับการเริ่มเล่น | ราชาผี 67 |
| 2. โรงพยาบาลร้าง | ไฟดับเป็นช่วง ๆ | หมอผ่าตัดคลั่ง |
| 3. ป่าช้าวัดร้าง | เทียนให้แสง ยิงโดนแล้วดับ | แม่นาคแขนยาว |
| 4. งานวัดสยอง | รถไฟผีชนทุกคน | หัวหน้าคณะสยอง |
| 5. บึงบัวเลือด | เดินในน้ำช้าลง | พญานาคเลือด |

### ไฟล์ในโปรเจกต์

| ที่อยู่ | เนื้อหา |
|---|---|
| `src/config.js` | ปรับความยาก: ตัวละคร อาวุธ ผี แมป ราคา |
| `src/` | โค้ดเกม (JavaScript และ Canvas ล้วน) |
| `assets/` | ภาพ ฟอนต์ และเสียงที่เกมใช้ |
| `tools/stamp.py` | รันทุกครั้งหลังแก้ `src/` หรือ `style.css` เพื่อให้เบราว์เซอร์โหลดไฟล์ใหม่ |
| `art_raw/`, `tools/` | ภาพต้นฉบับและสคริปต์ของ Beta V1 |
| [`PLAN.md`](PLAN.md) | แผนเกม |

เสียงเป็นไฟล์อัดจริง สัญญาอนุญาต CC0 และ CC-BY ดูรายชื่อผู้สร้างที่ [`assets/sfx/CREDITS.md`](assets/sfx/CREDITS.md)
