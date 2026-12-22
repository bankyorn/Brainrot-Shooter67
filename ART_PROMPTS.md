# Prompt สำหรับเจนรูป: Brainrot Shooter 67

**[English](ART_PROMPTS.en.md)** | ภาษาไทย

คัดลอก prompt ในกล่องไปวางใน AI เจนรูปได้เลย แต่ละกล่องมีสไตล์และพื้นหลังครบแล้ว
**ไม่ต้องเจนครบทีเดียว แค่ชุดที่ 1 (5 รูป) ก็เริ่มทำเกมได้**

## วิธีเจนให้ใช้ในเกมได้

1. **เจน `player_tungtung.png` ก่อน** พอได้รูปที่ชอบ ให้แนบเป็นรูปอ้างอิงตอนเจนรูปอื่น แล้วเติมว่า `match the art style of the reference image` เพื่อให้สไตล์เข้ากันทั้งเกม
2. **1 รูปต่อ 1 ตัว** ไม่ต้องทำท่าเดินหลายเฟรม การเดิน เด้ง และโดนยิงจะทำด้วยโค้ด
3. **หันขวาเสมอ** เกมจะกลับด้านให้เองเมื่อหันซ้าย
4. **ตัวละครต้องมือเปล่า** ปืนเป็นรูปแยก เพื่อให้หมุนตามเมาส์ได้
5. **พื้นหลังสีชมพูม่วงล้วน (#FF00FF)** เพื่อให้ลบออกง่าย ถ้าเครื่องมือทำ PNG พื้นหลังโปร่งใสจริงได้ ใช้แบบนั้นดีกว่า
6. ขนาดอย่างน้อย **1024 px** เป็น PNG และเห็นครบทั้งตัว ไม่โดนตัดขอบ

กระสุนปกติ ลูกไฟ ระเบิด แสง และปุ่มต่าง ๆ จะวาดด้วยโค้ด ไม่ต้องเจน

## ชุดที่ 1: จำเป็นก่อน (เริ่มทำเกมได้เลย)

### 1. Tung Tung Tung Sahur

ชื่อไฟล์: `player_tungtung.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a living wooden log creature, tall cylindrical light-brown wood body with visible wood grain, big round staring eyes, long wooden nose, wide unsettling grin, thin wooden arms and legs with bare feet, empty hands held slightly forward, no weapon, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 2. ไม้ตีของ Tung Tung

ชื่อไฟล์: `weapon_bat.png` | สัดส่วน: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chunky wooden baseball bat, horizontal, thick end on the right, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 3. ปืนพก

ชื่อไฟล์: `weapon_pistol.png` | สัดส่วน: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chubby toy-like dark grey pistol with an orange stripe, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 4. ผีผ้าขาว

ชื่อไฟล์: `enemy_ghost.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a floating white bedsheet ghost, tattered bottom edge, hollow black eyes, goofy open mouth, short stubby arms reaching forward, pale blue shading, fully opaque, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 5. พื้นหมู่บ้าน (ไม่ต้องลบพื้นหลัง)

ชื่อไฟล์: `tile_ground.png` | สัดส่วน: 1:1

```text
Seamless tileable game ground texture, viewed straight down from directly above, night-time Thai village dirt ground with sparse grass patches and a few small pebbles, muted dark blue-green and brown, low contrast, flat cartoon style, even lighting, no objects, no shadows, no text, edges tile perfectly
```

## ชุดที่ 2: ผีและอาวุธที่เหลือ

### 6. กุมาร

ชื่อไฟล์: `enemy_kuman.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a small mischievous cartoon ghost spirit doll, chibi proportions, traditional Thai topknot hair, fully dressed in a red and gold traditional Thai outfit, pale green skin, glowing yellow eyes, cheeky grin, running pose, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 7. กระสือ

ชื่อไฟล์: `enemy_krasue.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, Krasue, a Thai folklore ghost, a floating cartoon head with long messy black hair, glowing orange eyes and small fangs, stylized glowing red ribbon-like tendrils trailing below the head, cute-spooky, no gore, no blood, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 8. ผีจีน (เจียงซือ)

ชื่อไฟล์: `enemy_jiangshi.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a Jiangshi, Chinese hopping vampire, dark blue Qing dynasty robe and round hat, blank yellow paper talisman on the forehead, pale teal skin, both arms stretched stiffly forward, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 9. เปรต

ชื่อไฟล์: `enemy_pret.png` | สัดส่วน: 2:3

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, Pret, a very tall and thin Thai hungry ghost, long lanky limbs, huge hands, tiny mouth, sunken glowing eyes, dark grey-purple skin, ragged brown loincloth, hunched posture, cartoon, no gore, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 10. บอส: ผีตาโขนยักษ์

ชื่อไฟล์: `boss_phitakhon.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a giant boss monster wearing a colorful Phi Ta Khon festival mask, long curved nose, huge toothy grin, tall woven bamboo hat with horns, patchwork robe of many colorful cloth strips, massive bulky body, menacing pose, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 11. บอสใหญ่: ราชาผี 67

ชื่อไฟล์: `boss_king67.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a gigantic ghost king boss, dark indigo ghostly body, cracked golden crown, royal tattered cape, glowing cyan eyes, huge grin, two oversized floating hands with palms facing up, epic and ridiculous, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 12. ปืนกล

ชื่อไฟล์: `weapon_smg.png` | สัดส่วน: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chunky toy-like submachine gun, green and black, big curved magazine, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 13. ลูกซอง

ชื่อไฟล์: `weapon_shotgun.png` | สัดส่วน: 3:2

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chunky toy-like double-barrel shotgun, wooden stock, wide barrels, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 14. บาซูก้ารองเท้าแตะ

ชื่อไฟล์: `weapon_slipper_bazooka.png` | สัดส่วน: 3:2

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a silly shoulder bazooka made from a metal tube wrapped with tape, a blue rubber flip-flop sandal loaded in the muzzle as the rocket, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 15. กระสุนรองเท้าแตะ

ชื่อไฟล์: `projectile_slipper.png` | สัดส่วน: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a flying blue rubber flip-flop sandal, toe pointing right, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## ชุดที่ 3: ฉากและไอเท็ม

### 16. บ้าน

ชื่อไฟล์: `prop_house.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a small old wooden Thai village house with a rusty corrugated roof, warm light in the window, night colors, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 17. ต้นไม้

ชื่อไฟล์: `prop_tree.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a spooky old banyan tree, dark green round canopy, twisted trunk with colorful cloth ribbons tied around it, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 18. รั้ว

ชื่อไฟล์: `prop_fence.png` | สัดส่วน: 3:2

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, one short straight horizontal section of an old bamboo fence, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 19. โอ่งน้ำ

ชื่อไฟล์: `prop_jar.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a large brown Thai clay water jar with a dragon pattern, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 20. เหรียญ

ชื่อไฟล์: `item_coin.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a shiny thick gold coin with a simple star in the middle, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 21. หัวใจเติมเลือด

ชื่อไฟล์: `item_heart.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a glossy bright red heart, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 22. กล่องกระสุน

ชื่อไฟล์: `item_ammo.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a small green ammo box with golden bullets sticking out, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## ชุดที่ 4: ตัวละครปลดล็อกและหน้าเมนู

### 23. Tralalero Tralala

ชื่อไฟล์: `player_tralalero.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a cartoon blue-grey shark with a white belly standing on three legs, wearing big bright blue sneakers with no brand logo, goofy toothy smile, small fins held forward, no weapon, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 24. Bombardiro Crocodilo

ชื่อไฟล์: `player_bombardiro.png` | สัดส่วน: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a hybrid of a green crocodile and a World War II bomber plane, crocodile head as the nose, olive green metal fuselage body, short wings with propellers, stubby crocodile legs, no military insignia, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 25. ภาพหน้าเมนู (ไม่ต้องลบพื้นหลัง)

ชื่อไฟล์: `menu_background.png` | สัดส่วน: 16:9

```text
2D cartoon game key art, thick outlines, cel shading, a living wooden log creature with big staring eyes and a long wooden nose, holding a wooden baseball bat over its shoulder, standing heroically in a night-time Thai village, surrounded by funny white sheet ghosts and glowing eyes in the dark, big full moon, purple and teal fog, dramatic lighting, empty space in the upper third for a title, no text, no logo, no watermark
```

## ถ้ารูปออกมาไม่ตรง

| ปัญหา | เติมท้าย prompt |
|---|---|
| หันหน้าตรงหรือหันซ้าย | `the character faces the right side of the image` |
| มีปืนหรือไม้ติดมือ | `both hands are completely empty` |
| มีหลายตัวในรูป | `only one character, not a character sheet` |
| โดนตัดขอบ | `zoomed out, entire body visible from head to feet` |
| พื้นหลังมีลาย | `background is one single flat color, no gradient` |

## ส่งรูปกลับมา

แนบรูปในแชตได้เลย ส่งทีละชุดก็ได้ ตั้งชื่อไฟล์ตามที่ระบุ หรือบอกว่ารูปไหนคือตัวอะไร
