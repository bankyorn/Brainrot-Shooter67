# Image Prompts: Brainrot Shooter 67

English | **[ภาษาไทย](ART_PROMPTS.md)**

Copy the prompt in each box into any AI image generator. Every box already includes the style and background.
**You don't have to generate everything at once. Set 1 (5 images) is enough to start building the game.**

## How to get images the game can use

1. **Generate `player_tungtung.png` first.** Once you have one you like, attach it as a reference for the other images and add `match the art style of the reference image` so the whole game shares one style
2. **One character per image.** No walk-cycle frames needed; walking, bouncing and hit reactions are done in code
3. **Always facing right.** The game flips the image when the character turns left
4. **Characters must be empty-handed.** Guns are separate images so they can rotate with the mouse
5. **Solid magenta background (#FF00FF)** so it is easy to remove. If your tool can export a truly transparent PNG, that is better
6. At least **1024 px**, PNG, with the whole body visible and nothing cropped

Normal bullets, fireballs, explosions, lights and buttons are drawn in code, so they need no images.

## Set 1: Essentials (enough to start the game)

### 1. Tung Tung Tung Sahur

File name: `player_tungtung.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a living wooden log creature, tall cylindrical light-brown wood body with visible wood grain, big round staring eyes, long wooden nose, wide unsettling grin, thin wooden arms and legs with bare feet, empty hands held slightly forward, no weapon, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 2. Tung Tung's bat

File name: `weapon_bat.png` | Aspect ratio: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chunky wooden baseball bat, horizontal, thick end on the right, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 3. Pistol

File name: `weapon_pistol.png` | Aspect ratio: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chubby toy-like dark grey pistol with an orange stripe, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 4. Sheet Ghost

File name: `enemy_ghost.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a floating white bedsheet ghost, tattered bottom edge, hollow black eyes, goofy open mouth, short stubby arms reaching forward, pale blue shading, fully opaque, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 5. Village ground (keep the background)

File name: `tile_ground.png` | Aspect ratio: 1:1

```text
Seamless tileable game ground texture, viewed straight down from directly above, night-time Thai village dirt ground with sparse grass patches and a few small pebbles, muted dark blue-green and brown, low contrast, flat cartoon style, even lighting, no objects, no shadows, no text, edges tile perfectly
```

## Set 2: Remaining ghosts and weapons

### 6. Kuman

File name: `enemy_kuman.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a small mischievous cartoon ghost spirit doll, chibi proportions, traditional Thai topknot hair, fully dressed in a red and gold traditional Thai outfit, pale green skin, glowing yellow eyes, cheeky grin, running pose, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 7. Krasue

File name: `enemy_krasue.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, Krasue, a Thai folklore ghost, a floating cartoon head with long messy black hair, glowing orange eyes and small fangs, stylized glowing red ribbon-like tendrils trailing below the head, cute-spooky, no gore, no blood, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 8. Chinese hopping ghost (Jiangshi)

File name: `enemy_jiangshi.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a Jiangshi, Chinese hopping vampire, dark blue Qing dynasty robe and round hat, blank yellow paper talisman on the forehead, pale teal skin, both arms stretched stiffly forward, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 9. Pret

File name: `enemy_pret.png` | Aspect ratio: 2:3

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, Pret, a very tall and thin Thai hungry ghost, long lanky limbs, huge hands, tiny mouth, sunken glowing eyes, dark grey-purple skin, ragged brown loincloth, hunched posture, cartoon, no gore, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 10. Boss: Giant Phi Ta Khon

File name: `boss_phitakhon.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a giant boss monster wearing a colorful Phi Ta Khon festival mask, long curved nose, huge toothy grin, tall woven bamboo hat with horns, patchwork robe of many colorful cloth strips, massive bulky body, menacing pose, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 11. Final boss: Ghost King 67

File name: `boss_king67.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a gigantic ghost king boss, dark indigo ghostly body, cracked golden crown, royal tattered cape, glowing cyan eyes, huge grin, two oversized floating hands with palms facing up, epic and ridiculous, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 12. SMG

File name: `weapon_smg.png` | Aspect ratio: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chunky toy-like submachine gun, green and black, big curved magazine, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 13. Shotgun

File name: `weapon_shotgun.png` | Aspect ratio: 3:2

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a chunky toy-like double-barrel shotgun, wooden stock, wide barrels, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 14. Slipper Bazooka

File name: `weapon_slipper_bazooka.png` | Aspect ratio: 3:2

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a silly shoulder bazooka made from a metal tube wrapped with tape, a blue rubber flip-flop sandal loaded in the muzzle as the rocket, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 15. Slipper projectile

File name: `projectile_slipper.png` | Aspect ratio: 1:1

```text
2D cartoon game weapon sprite, thick clean dark outline, flat cel shading, bold colors, pure side view, pointing right, single object, centered, no hands, no character, a flying blue rubber flip-flop sandal, toe pointing right, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set 3: Scenery and items

### 16. House

File name: `prop_house.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a small old wooden Thai village house with a rusty corrugated roof, warm light in the window, night colors, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 17. Tree

File name: `prop_tree.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a spooky old banyan tree, dark green round canopy, twisted trunk with colorful cloth ribbons tied around it, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 18. Fence

File name: `prop_fence.png` | Aspect ratio: 3:2

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, one short straight horizontal section of an old bamboo fence, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 19. Water jar

File name: `prop_jar.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a large brown Thai clay water jar with a dragon pattern, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 20. Coin

File name: `item_coin.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a shiny thick gold coin with a simple star in the middle, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 21. Healing heart

File name: `item_heart.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a glossy bright red heart, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 22. Ammo box

File name: `item_ammo.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a small green ammo box with golden bullets sticking out, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set 4: Unlockable characters and menu

### 23. Tralalero Tralala

File name: `player_tralalero.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a cartoon blue-grey shark with a white belly standing on three legs, wearing big bright blue sneakers with no brand logo, goofy toothy smile, small fins held forward, no weapon, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 24. Bombardiro Crocodilo

File name: `player_bombardiro.png` | Aspect ratio: 1:1

```text
2D cartoon game sprite, thick clean dark outline, flat cel shading, bold saturated colors, funny and slightly spooky, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, a hybrid of a green crocodile and a World War II bomber plane, crocodile head as the nose, olive green metal fuselage body, short wings with propellers, stubby crocodile legs, no military insignia, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 25. Menu background (keep the background)

File name: `menu_background.png` | Aspect ratio: 16:9

```text
2D cartoon game key art, thick outlines, cel shading, a living wooden log creature with big staring eyes and a long wooden nose, holding a wooden baseball bat over its shoulder, standing heroically in a night-time Thai village, surrounded by funny white sheet ghosts and glowing eyes in the dark, big full moon, purple and teal fog, dramatic lighting, empty space in the upper third for a title, no text, no logo, no watermark
```

## If an image comes out wrong

| Problem | Add to the end of the prompt |
|---|---|
| Faces forward or left | `the character faces the right side of the image` |
| Holding a gun or bat | `both hands are completely empty` |
| Several characters in one image | `only one character, not a character sheet` |
| Cropped at the edge | `zoomed out, entire body visible from head to feet` |
| Background has a pattern | `background is one single flat color, no gradient` |

## Sending images back

Attach the images in chat, one set at a time if you like. Name the files as shown, or say which image is which.
