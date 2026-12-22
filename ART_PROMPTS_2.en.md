# Image Prompts, Part 2: New Maps and Characters

English | **[ภาษาไทย](ART_PROMPTS_2.md)**

A proposal for new content, with prompts for generating the images. Scary but beautiful, to match the black and blood-red UI.
Copy the text in each box. **You don't have to generate everything at once**; one set at a time is fine.

## Proposal summary

### 4 new maps

Each map has its own ground, props, local ghosts, boss and hazard, so they don't feel repetitive.

| Map | Mood | Hazard | New ghosts | Boss |
|---|---|---|---|---|
| **Temple Graveyard** | An old temple in a graveyard, thick fog, hundreds of candles still burning with nobody there | Candles give pools of light; shoot one out and that spot goes completely dark | Phi Pob, Ghost Dancer | Mae Nak the Long-Armed |
| **Dead Hospital** | A ward abandoned for 30 years, its neon lights still flickering | The whole map blacks out at intervals, leaving only your flashlight and the ghosts' eyes | Faceless Nurse, Crawling Patient | The Mad Surgeon |
| **Midnight Carnival** | A temple fair where the lights are on and the music still plays, but nobody went home | A ghost train crosses the map at intervals and hits both you and the ghosts | Ghost Clown, Cursed Marionette | The Ringmaster |
| **Blood Lotus Swamp** | Red water under a blood moon; a lotus blooms every time someone drowns | Water slows you down, and the Prai can rise from it anywhere | Drowned Prai, Krahang | Blood Naga |

### 5 new characters

| Character | Type | Skill |
|---|---|---|
| **Ballerina Cappuccina** | Fast, low HP | **Danse Macabre** spins and slashes in all directions for 2 seconds |
| **Brr Brr Patapim** | Slow, high HP | **Root Trap** roots pin every ghost on screen for 3 seconds |
| **Lirilì Larilà** | Slow, balanced | **Time Stop** stops time for 3 seconds |
| **Cappuccino Assassino** | Fast, high damage | **Shadow Step** vanishes; the next hit deals 5x damage |
| **Chimpanzini Bananini** | Medium | **Banana Barrage** throws exploding banana peels all around |

### 4 new weapons

| Weapon | Strength |
|---|---|
| **Chainsaw** | Close range, continuous cutting, the bloodiest of all |
| **Flamethrower** | Burns in a line; burning ghosts run wild |
| **Cursed Crossbow** | Bolts pierce several ghosts |
| **Som Tam Mortar** | Lobs a mortar that blasts a crater in the ground |

## Suggested order

| Set | Images | Count |
|---|---|---|
| A: Large art of the original characters | 1-3 | 3 |
| B: Temple Graveyard map | 4-14 | 11 |
| C: Dead Hospital map | 15-25 | 11 |
| D: Midnight Carnival map | 26-36 | 11 |
| E: Blood Lotus Swamp map | 37-47 | 11 |
| F: 5 new characters | 48-57 | 10 |
| G: New weapons | 60-63 | 4 |
| **Total** | | **61** |

**Start with sets A and B.** That gives a full-size character select screen and one complete new map. If you like it, move on to the next map.

## How to generate

1. **Send single full-size files** (1024 px or larger), not combined sheets. Last time the sheets left each character only about 200 px. The large art in set A needs to be especially sharp
2. Attach the original Tung Tung image as a style example and add `match the outline and shading style of the reference image`
3. Characters and ghosts always **face right**. Heroes are empty-handed, and one pose is enough
4. Solid magenta #FF00FF background, which I will remove. If your tool can make a transparent PNG, that is better
5. If the tool refuses because the prompt looks violent, delete `blood` or `dark red` from that part. Blood in the game is added in code anyway

## Set A: Large art of the original characters

Shown in the middle of the character select screen, large and fierce like the UI reference image.

### 1. Tung Tung Tung Sahur (large)

File name: `player_tungtung_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a living wooden log creature with a tall cylindrical wood body, big staring eyes, long wooden nose and unsettling grin, holding a wooden baseball bat over the shoulder, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

### 2. Tralalero Tralala (large)

File name: `player_tralalero_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a muscular cartoon shark with a white belly and razor sharp grin, bright blue unbranded sneakers tied by the laces around the neck, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

### 3. Bombardiro Crocodilo (large)

File name: `player_bombardiro_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a crocodile fused with an olive green World War II bomber plane, propeller engines on both shoulders, fierce open jaws, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set B: Temple Graveyard map

An old temple in a graveyard, thick fog, hundreds of candles still burning with nobody there
**Hazard:** Candles give pools of light; shoot one out and that spot goes completely dark

### 4. Temple Graveyard key art

File name: `graveyard_key.png` | Aspect ratio: 16:9 | Keep the background

```text
2D cartoon horror game environment key art, an abandoned Thai temple graveyard at midnight, crumbling stupas, hundreds of burning candles, dead trees, blood moon, thick outlines, cel shading, moody volumetric fog, deep blacks with blood red accents, beautiful and terrifying, wide composition, empty darker area on the left third, no characters in the foreground, no text, no logo, no watermark
```

### 5. Ground

File name: `graveyard_tile.png` | Aspect ratio: 1:1 | Keep the background

```text
Seamless tileable game ground texture, viewed straight down from directly above, damp black soil with dead leaves, cracked old stone slabs and thin patches of dead grass, dark horror mood, painterly cartoon style, medium-low contrast, even lighting, pattern evenly distributed with no focal point, no objects, no shadows, no text, all four edges tile perfectly
```

### 6. Old chedi (stupa)

File name: `graveyard_chedi.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an old crumbling Thai stupa (chedi), cracked bricks, moss, tattered saffron cloth wrapped around it, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 7. Abandoned prayer pavilion

File name: `graveyard_sala.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an abandoned open Thai wooden temple pavilion with a broken tiled roof and dark interior, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 8. Grave

File name: `graveyard_grave.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a weathered leaning gravestone beside a freshly dug open grave with a pile of dirt, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 9. Coffin

File name: `graveyard_coffin.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an old open wooden coffin with faded gold Thai pattern, glowing faint red light from inside, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 10. Candle cluster

File name: `graveyard_candles.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a cluster of melting white and red candles with small flames and lots of dripping wax on a stone, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 11. Dead tree

File name: `graveyard_deadtree.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a twisted leafless dead tree with claw-like branches and torn cloth strips hanging from it, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 12. Ghost: Phi Pob (invisible; appears to bite, then vanishes)

File name: `enemy_pob.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a Phi Pob, Thai folklore ghoul, hunched gaunt old villager with wild grey hair, glowing red eyes, sharp teeth, long claws, ragged dark sarong and shirt, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 13. Ghost: Ghost Dancer (her dance speeds up other ghosts, so kill her first)

File name: `enemy_dancer.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, an elegant ghostly adult Thai classical dancer, tall golden headdress, cracked porcelain white face, black tears, tattered red and gold costume, long curved golden fingernails, dancing pose, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 14. Boss: Mae Nak the Long-Armed (sweeps the map with her arms and drags the player in)

File name: `boss_maenak.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, Mae Nak, a legendary Thai ghost woman, long flowing black hair, pale face, traditional dark red Thai dress, impossibly long stretched arms with claw hands, floating, tragic and terrifying, gigantic imposing boss, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set C: Dead Hospital map

A ward abandoned for 30 years, its neon lights still flickering
**Hazard:** The whole map blacks out at intervals, leaving only your flashlight and the ghosts' eyes

### 15. Dead Hospital key art

File name: `hospital_key.png` | Aspect ratio: 16:9 | Keep the background

```text
2D cartoon horror game environment key art, a long abandoned hospital corridor, flickering lights, overturned beds, torn curtains, dark red handprints on the wall, thick outlines, cel shading, moody volumetric fog, deep blacks with blood red accents, beautiful and terrifying, wide composition, empty darker area on the left third, no characters in the foreground, no text, no logo, no watermark
```

### 16. Ground

File name: `hospital_tile.png` | Aspect ratio: 1:1 | Keep the background

```text
Seamless tileable game ground texture, viewed straight down from directly above, cracked dirty white and teal hospital floor tiles with grime, rust stains and faded dark red smears, dark horror mood, painterly cartoon style, medium-low contrast, even lighting, pattern evenly distributed with no focal point, no objects, no shadows, no text, all four edges tile perfectly
```

### 17. Patient bed

File name: `hospital_bed.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a rusty hospital bed with a stained torn mattress and leather straps, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 18. Bed curtain

File name: `hospital_curtain.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a hospital privacy curtain on a metal frame, torn dirty green fabric with a dark red handprint, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 19. Operating table

File name: `hospital_operating.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an old operating table under a big round surgical lamp, rusty tools on a tray, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 20. Wheelchair

File name: `hospital_wheelchair.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an old rusty empty wheelchair with a torn leather seat, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 21. Medicine cabinet

File name: `hospital_cabinet.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a broken glass medicine cabinet filled with glowing murky green jars, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 22. Broken wall

File name: `hospital_wall.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a short straight section of broken hospital wall with cracked tiles and exposed pipes, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 23. Ghost: Faceless Nurse (moves only when your flashlight is not on her)

File name: `enemy_nurse.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a faceless ghost nurse, smooth blank bandaged face, old-fashioned dirty white uniform and cap, twisted posture, holding a giant syringe, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 24. Ghost: Crawling Patient (low, fast and hard to hit)

File name: `enemy_crawler.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a skinny adult zombie patient crawling on all fours like a spider, torn hospital gown, head wrapped in bandages with one glowing eye, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 25. Boss: The Mad Surgeon (throws fans of scalpels and revives dead ghosts)

File name: `boss_surgeon.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a giant mad surgeon monster, stained green surgical gown, round glowing goggles, surgical mask with stitched grin, extra mechanical arms holding bone saw, scalpel and syringe, gigantic imposing boss, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set D: Midnight Carnival map

A temple fair where the lights are on and the music still plays, but nobody went home
**Hazard:** A ghost train crosses the map at intervals and hits both you and the ghosts

### 26. Midnight Carnival key art

File name: `carnival_key.png` | Aspect ratio: 16:9 | Keep the background

```text
2D cartoon horror game environment key art, an abandoned Thai temple fair at night, rusty ferris wheel with glowing bulbs, striped tents, empty carousel, red mist, thick outlines, cel shading, moody volumetric fog, deep blacks with blood red accents, beautiful and terrifying, wide composition, empty darker area on the left third, no characters in the foreground, no text, no logo, no watermark
```

### 27. Ground

File name: `carnival_tile.png` | Aspect ratio: 1:1 | Keep the background

```text
Seamless tileable game ground texture, viewed straight down from directly above, trampled muddy dirt with scattered old tickets, straw, confetti and dark red puddles, dark horror mood, painterly cartoon style, medium-low contrast, even lighting, pattern evenly distributed with no focal point, no objects, no shadows, no text, all four edges tile perfectly
```

### 28. Ferris wheel

File name: `carnival_ferris.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a small rusty haunted ferris wheel with broken cabins and a few glowing red and yellow light bulbs, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 29. Carousel

File name: `carnival_carousel.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a decayed carousel with creepy cracked wooden horses and faded gold ornaments, some bulbs still glowing, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 30. Shooting gallery booth

File name: `carnival_booth.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a haunted Thai temple fair shooting game booth, torn red and white striped canopy, creepy dolls hanging as prizes, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 31. Tent

File name: `carnival_tent.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a torn red and white striped circus tent with a pitch black entrance, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 32. Vendor cart

File name: `carnival_cotton.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an abandoned street food cart with a broken umbrella and a dim hanging light bulb, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 33. Fairground light pole

File name: `carnival_lights.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a wooden pole with strings of warm glowing colored light bulbs, some broken, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 34. Ghost: Ghost Clown (explodes on death)

File name: `enemy_clown.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a sinister fat ghost clown, cracked white face paint, wide sharp grin, torn dark red and black costume, holding a lit round bomb, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 35. Ghost: Cursed Marionette (splits into 2 smaller ones when shot)

File name: `enemy_doll.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a possessed antique porcelain marionette puppet with cracked face, button eyes, visible wooden ball joints, broken strings, tattered dark dress, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 36. Boss: The Ringmaster (makes 3 decoys; the real one has a shadow)

File name: `boss_ringmaster.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a towering demonic circus ringmaster, tall crooked top hat, long red tailcoat, skeletal grin, glowing red eyes, holding a burning whip, gigantic imposing boss, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set E: Blood Lotus Swamp map

Red water under a blood moon; a lotus blooms every time someone drowns
**Hazard:** Water slows you down, and the Prai can rise from it anywhere

### 37. Blood Lotus Swamp key art

File name: `swamp_key.png` | Aspect ratio: 16:9 | Keep the background

```text
2D cartoon horror game environment key art, a blood red lotus swamp under a huge red moon, sunken boats, stilt huts, glowing spirit house, mist over the water, thick outlines, cel shading, moody volumetric fog, deep blacks with blood red accents, beautiful and terrifying, wide composition, empty darker area on the left third, no characters in the foreground, no text, no logo, no watermark
```

### 38. Ground

File name: `swamp_tile.png` | Aspect ratio: 1:1 | Keep the background

```text
Seamless tileable game ground texture, viewed straight down from directly above, dark wet mud with twisted roots, moss and small reflective shallow puddles, dark horror mood, painterly cartoon style, medium-low contrast, even lighting, pattern evenly distributed with no focal point, no objects, no shadows, no text, all four edges tile perfectly
```

### 39. Water surface

File name: `swamp_water.png` | Aspect ratio: 1:1 | Keep the background

```text
Seamless tileable game ground texture, viewed straight down from directly above, dark blood-red swamp water surface with subtle ripples and tiny floating leaves, dark horror mood, painterly cartoon style, medium-low contrast, even lighting, pattern evenly distributed with no focal point, no objects, no shadows, no text, all four edges tile perfectly
```

### 40. Red lotus patch

File name: `swamp_lotus.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a cluster of large dark lily pads with glowing blood red lotus flowers, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 41. Sunken boat

File name: `swamp_boat.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a half-sunken old Thai wooden boat with holes and a lit lantern on the bow, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 42. Spirit house shrine

File name: `swamp_shrine.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, an old Thai spirit house on a post, covered in moss, red thread, garlands and small candles, faint red glow inside, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 43. Mangrove tree

File name: `swamp_mangrove.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a large creepy mangrove tree with tall tangled roots like spider legs, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 44. Stilt house

File name: `swamp_stilt.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), single object, centered with empty margin on all sides, a collapsing wooden stilt hut leaning to one side with a single red-lit window, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 45. Ghost: Drowned Prai (rises from the water under your feet and holds you)

File name: `enemy_prai.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a drowned adult water ghost woman, very long wet black hair covering most of the face, pale blue-green skin, soaked torn white long dress, water weeds, reaching forward, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 46. Ghost: Krahang (swoops in a straight line)

File name: `enemy_krahang.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a Krahang, Thai folklore male flying ghost, using two large round woven rice baskets as wings, riding a long wooden pestle, loincloth, glowing yellow eyes, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 47. Boss: Blood Naga (dives, bursts up beneath you, and spits waves of blood)

File name: `boss_naga.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, menacing pose, a colossal crimson Naga serpent from Thai mythology, ornate golden crest, dark red scales, glowing eyes, open jaws with long fangs, coiled body rising up, gigantic imposing boss, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Set F: 5 new characters

2 images each: the small in-game sprite and the large character select art. Pick only the ones you like.

### 48. Ballerina Cappuccina (in-game)

File name: `player_ballerina.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, empty hands, no weapon, slightly worn and stained with dark red paint splatters, a graceful ballerina with a cappuccino coffee cup for a head, latte foam on top, simple cute face on the cup, elegant dark red tutu, ballet shoes, adult proportions, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 49. Ballerina Cappuccina (large)

File name: `player_ballerina_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a graceful ballerina with a cappuccino coffee cup for a head, latte foam on top, simple cute face on the cup, elegant dark red tutu, ballet shoes, adult proportions, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

### 50. Brr Brr Patapim (in-game)

File name: `player_patapim.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, empty hands, no weapon, slightly worn and stained with dark red paint splatters, a strange forest creature, half tree and half proboscis monkey, long drooping nose, body of roots and leaves, long wooden arms, huge human-like bare feet, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 51. Brr Brr Patapim (large)

File name: `player_patapim_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a strange forest creature, half tree and half proboscis monkey, long drooping nose, body of roots and leaves, long wooden arms, huge human-like bare feet, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

### 52. Lirilì Larilà (in-game)

File name: `player_lirili.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, empty hands, no weapon, slightly worn and stained with dark red paint splatters, an elephant with a green cactus body covered in spines, long trunk, wearing brown sandals, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 53. Lirilì Larilà (large)

File name: `player_lirili_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, an elephant with a green cactus body covered in spines, long trunk, wearing brown sandals, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

### 54. Cappuccino Assassino (in-game)

File name: `player_assassino.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, empty hands, no weapon, slightly worn and stained with dark red paint splatters, a ninja assassin whose head is a cappuccino coffee cup, narrow glowing eyes, black ninja outfit with a dark red scarf, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 55. Cappuccino Assassino (large)

File name: `player_assassino_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a ninja assassin whose head is a cappuccino coffee cup, narrow glowing eyes, black ninja outfit with a dark red scarf, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```

### 56. Chimpanzini Bananini (in-game)

File name: `player_bananini.png` | Aspect ratio: 1:1

```text
2D cartoon horror game sprite, thick clean dark outline, cel shading with deep shadows, dark moody desaturated colors with blood red accents, creepy and beautiful, high three-quarter top-down camera angle (about 45 degrees from above), full body, facing right, single character, centered with empty margin on all sides, empty hands, no weapon, slightly worn and stained with dark red paint splatters, a chimpanzee whose body is a peeled banana, yellow banana peel hanging like a coat, mischievous grin, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 57. Chimpanzini Bananini (large)

File name: `player_bananini_portrait.png` | Aspect ratio: 3:4

```text
Dramatic character portrait for a dark game character select screen, a chimpanzee whose body is a peeled banana, yellow banana peel hanging like a coat, mischievous grin, waist-up, facing slightly right, looking at the viewer, highly detailed cartoon horror rendering, dark outline, strong blood-red rim light from behind, deep black shadows, dark red paint splatters, isolated on a solid flat pure magenta #FF00FF background, no text, no logo, no watermark, no magenta or pink on the subject
```


## Set G: New weapons

Keep the guns perfectly horizontal, not tilted, because they rotate with the mouse

### 60. Chainsaw

File name: `weapon_chainsaw.png` | Aspect ratio: 3:2

```text
2D cartoon horror game weapon sprite, thick clean dark outline, cel shading, pure side view, perfectly horizontal, pointing right, single object, centered, no hands, no character, a rusty heavy chainsaw with a long toothed blade, dark red stains, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 61. Flamethrower

File name: `weapon_flamethrower.png` | Aspect ratio: 3:2

```text
2D cartoon horror game weapon sprite, thick clean dark outline, cel shading, pure side view, perfectly horizontal, pointing right, single object, centered, no hands, no character, a homemade flamethrower built from a gas cylinder and pipes, small pilot flame at the nozzle, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 62. Cursed Crossbow

File name: `weapon_crossbow.png` | Aspect ratio: 3:2

```text
2D cartoon horror game weapon sprite, thick clean dark outline, cel shading, pure side view, perfectly horizontal, pointing right, single object, centered, no hands, no character, an ornate wooden crossbow with glowing red Thai style magical engravings and red threads, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

### 63. Som Tam Mortar

File name: `weapon_mortar.png` | Aspect ratio: 3:2

```text
2D cartoon horror game weapon sprite, thick clean dark outline, cel shading, pure side view, perfectly horizontal, pointing right, single object, centered, no hands, no character, a silly hand cannon made from a clay som tam mortar tied to a metal pipe with rope, a wooden pestle loaded as ammunition, isolated on a solid flat pure magenta #FF00FF background, no shadow, no ground, no text, no logo, no watermark, no magenta or pink on the subject
```

## Sending images back

Attach them in chat one set at a time. Name the files as shown, or say which image is which. To change any map or character in this proposal, say so before generating.
