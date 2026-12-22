# Brainrot Shooter 67

**[English](#english) | [ภาษาไทย](#ภาษาไทย)**

![Map select / หน้าเลือกแมป](docs/menu.webp)

| Midnight Carnival / งานวัดสยอง | Dead Hospital / โรงพยาบาลร้าง | Temple Graveyard / ป่าช้าวัดร้าง |
|---|---|---|
| ![Carnival](docs/carnival.webp) | ![Hospital](docs/hospital.webp) | ![Graveyard](docs/graveyard.webp) |

## English

A dark, bloody top-down ghost shooter that runs in the browser, starring Tung Tung Tung Sahur and other brainrot characters against Thai ghosts.

- 5 maps, each with its own ghosts, boss and hazard
- 8 heroes with unique skills, and 8 weapons
- 13 ghost types and 6 bosses
- 10 waves per map, plus Endless mode
- Coins carry over between runs and unlock heroes and weapons for good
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
| Aim and fire | Mouse | Drag the right side |
| Dash | Space | Dash button |
| Skill | E / right click | Skill button |
| Switch weapon | 1-8 / mouse wheel | Tap the weapon |
| Reload | R | Automatic |
| Pause | Esc | Pause button |

### Maps

| Map | Hazard | Boss |
|---|---|---|
| Haunted Village | None, a good place to start | Giant Phi Ta Khon, Ghost King 67 |
| Temple Graveyard | Candles are your light, and shots put them out | Mae Nak the Long-Armed |
| Dead Hospital | Blackouts | The Mad Surgeon |
| Midnight Carnival | A ghost train that hits everyone | The Ringmaster |
| Blood Lotus Swamp | Water slows you down | Blood Naga |

### Project files

| Path | Contents |
|---|---|
| `src/config.js` | Balance: heroes, weapons, ghosts, maps, prices |
| `src/` | Game code (plain JavaScript and Canvas) |
| `assets/` | Images, fonts and sounds used by the game |
| `art_raw/`, `tools/` | Original art, and the scripts that build `assets/` |
| [`PLAN.en.md`](PLAN.en.md) | Game plan |
| [`ART_PROMPTS.en.md`](ART_PROMPTS.en.md), [`ART_PROMPTS_2.en.md`](ART_PROMPTS_2.en.md) | Image prompts |

Sounds are real recordings under CC0 and CC-BY licenses. See [`assets/sfx/CREDITS.md`](assets/sfx/CREDITS.md).

## ภาษาไทย

เกมยิงผีมุมมองด้านบน โทนมืด เลือดสาด เล่นในเบราว์เซอร์ นำโดย Tung Tung Tung Sahur และผองเพื่อน brainrot ปะทะผีไทย

- 5 แมป แต่ละแมปมีผี บอส และอันตรายของตัวเอง
- 8 ตัวละครที่มีสกิลต่างกัน และ 8 อาวุธ
- ผี 13 ชนิด และบอส 6 ตัว
- แมปละ 10 wave และมีโหมด Endless
- เหรียญสะสมข้ามรอบ ใช้ปลดล็อกตัวละครและอาวุธถาวร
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
| เล็งและยิง | เมาส์ | ลากซีกขวาของจอ |
| พุ่งหลบ | Space | ปุ่มพุ่ง |
| สกิล | E / คลิกขวา | ปุ่มสกิล |
| เปลี่ยนปืน | 1-8 / ล้อเมาส์ | แตะรูปปืน |
| รีโหลด | R | อัตโนมัติ |
| หยุดเกม | Esc | ปุ่มหยุด |

### แมป

| แมป | อันตราย | บอส |
|---|---|---|
| หมู่บ้านผีดุ | ไม่มี เหมาะกับการเริ่มเล่น | ผีตาโขนยักษ์, ราชาผี 67 |
| ป่าช้าวัดร้าง | เทียนให้แสง ยิงโดนแล้วดับ | แม่นาคแขนยาว |
| โรงพยาบาลร้าง | ไฟดับเป็นช่วง ๆ | หมอผ่าตัดคลั่ง |
| งานวัดสยอง | รถไฟผีชนทุกคน | หัวหน้าคณะสยอง |
| บึงบัวเลือด | เดินในน้ำช้าลง | พญานาคเลือด |

### ไฟล์ในโปรเจกต์

| ที่อยู่ | เนื้อหา |
|---|---|
| `src/config.js` | ปรับความยาก: ตัวละคร อาวุธ ผี แมป ราคา |
| `src/` | โค้ดเกม (JavaScript และ Canvas ล้วน) |
| `assets/` | ภาพ ฟอนต์ และเสียงที่เกมใช้ |
| `art_raw/`, `tools/` | ภาพต้นฉบับ และสคริปต์สร้างไฟล์ใน `assets/` |
| [`PLAN.md`](PLAN.md) | แผนเกม |
| [`ART_PROMPTS.md`](ART_PROMPTS.md), [`ART_PROMPTS_2.md`](ART_PROMPTS_2.md) | prompt รูป |

เสียงเป็นไฟล์อัดจริง สัญญาอนุญาต CC0 และ CC-BY ดูรายชื่อผู้สร้างที่ [`assets/sfx/CREDITS.md`](assets/sfx/CREDITS.md)
