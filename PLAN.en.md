# Brainrot Shooter 67: Game Plan

English | **[ภาษาไทย](PLAN.md)**

A top-down ghost shooter for the web browser, in the style of Zombie Shooter.
You play brainrot characters led by **Tung Tung Tung Sahur**, driving out the ghosts that invade a village before dawn.

Status: **the first version is playable through all 10 waves. See `src/config.js` for the current balance values.**

## 1. Overview

| Topic | Details |
|---|---|
| Genre | Top-down shooter, wave survival |
| Platform | Web browser on desktop and mobile |
| Players | 1 |
| Run length | About 10-15 minutes (10 waves), then Endless mode unlocks |
| Tone | Dark, eerie, cartoon gore. Black and blood-red panel UI, Mali font, two languages (Thai/English) |

**Game loop:** choose a character → clear the wave → collect coins → buy from the shop → next wave → boss → end of run / new record

**Win and lose:** you lose when HP runs out, and win by beating the wave 10 boss

## 2. Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move | WASD / arrow keys | Left stick |
| Aim and fire | Mouse + hold left click | Right stick (drag to auto-fire) |
| Dash | Space | Dash button |
| Special skill | Right click / E | Skill button |
| Switch weapon | 1-4 / mouse wheel | Tap the weapon icon |
| Reload | R | Automatic when empty |
| Pause | Esc / P | Pause button |

## 3. Player characters

| Character | HP | Speed | Special skill | Unlock |
|---|---|---|---|---|
| **Tung Tung Tung Sahur** (a log with a bat) | 100 | Medium | **Tung Tung Tung!** Three bat slams that send shockwaves through nearby ghosts | From the start |
| **Tralalero Tralala** (a shark in sneakers) | 80 | Fast | **Sneaker Rush** Charges straight through the crowd | Clear wave 5 |
| **Bombardiro Crocodilo** (a crocodile bomber) | 140 | Slow | **Air Strike** Drops a long line of bombs | Beat the wave 10 boss |

Everyone can use every weapon. They differ in stats and skill (base cooldown 12 seconds).

## 4. Weapons

| Weapon | Damage | Shots/second | Magazine | Price | Strength |
|---|---|---|---|---|---|
| Pistol | 12 | 4 | 12 | Free | Unlimited reserve ammo |
| SMG | 9 | 11 | 40 | 150 | Rapid fire, crowd control |
| Shotgun | 9 × 7 pellets | 1.3 | 6 | 250 | Strong up close, knocks ghosts back |
| Slipper Bazooka | 90 area damage | 0.8 | 3 | 500 | Blasts groups |

All numbers are starting values, to be tuned after playtesting.

## 5. Ghosts

| Ghost | HP | Speed | Behavior | First seen |
|---|---|---|---|---|
| Sheet Ghost | 25 | Slow | Floats toward the player | wave 1 |
| Kuman | 15 | Fast | Zigzags in groups | wave 2 |
| Krasue | 35 | Medium | Keeps its distance and shoots fireballs | wave 3 |
| Chinese hopping ghost (Jiangshi) | 60 | Hops in rhythm | Stops, then leaps at you | wave 4 |
| Pret | 180 | Very slow | Huge, with a heavy area attack | wave 6 |
| **Boss: Giant Phi Ta Khon** | 1,400 | Medium | Charges and summons minions | wave 5 |
| **Final boss: Ghost King 67** | 2,600 | Changes by phase | 3 phases, with bullet patterns shaped like 6 and 7 | wave 10 |

Every heavy attack has a warning first, so the player has time to dodge.

## 6. Waves and economy

- Ghosts per wave: `8 + 5 × wave`, with at most 60 on screen at once
- Ghost HP rises 8% per wave, and ghosts always spawn off screen
- Ghosts drop coins, with a chance of hearts, ammo or temporary buffs
- **Combo:** keep killing within 3 seconds of each other to multiply your score up to ×5. At 67 combo you enter **"SIX SEVEN!"** mode: double damage for 6.7 seconds
- **Shop between waves:** buy weapons, refill HP/ammo, and upgrade damage, speed, max HP or skill cooldown

## 7. Map and screens

**Map (1 in the first version):** a village at night, about 2400 × 1800, with a camera that follows the player. Houses, trees and fences are obstacles. There is light around the player and from muzzle flashes.

**Screens:** main menu → character select → game (HP, ammo, wave, score, combo, coins, cooldowns) → shop → pause → results

**Shooting feel:** screen shake, ghosts flash when hit, damage numbers, death particles, shell casings (screen shake can be turned off)

## 8. Art and sound

- Uses AI-generated images made for this game, in a thick-outlined cartoon style, stored in `assets/`. Walking and effects are done in code, and any missing image is drawn in code for now
- Gun sounds, ghost sounds and the "tung tung tung" beat are synthesized with Web Audio
- No meme images or audio clips from the internet, to avoid copyright problems. Before selling the game, check the rights to the character names

## 9. Technology

- **HTML5 Canvas 2D + JavaScript (ES Modules)**, with no framework and no build step
- Can go straight onto GitHub Pages. For development, serve it with `python3 -m http.server`
- High scores, unlocks and settings are saved in `localStorage`
- Fixed-timestep game loop at 60 steps per second, limited to 60 ghosts and 450 particles
- Target: 60 FPS on an ordinary computer with 60 ghosts

```text
index.html
style.css
tools/             Scripts that cut images and remove backgrounds
assets/            Character, ghost, weapon and scenery images
src/
  main.js          Startup, main loop, screen switching
  state.js         Shared game state
  config.js        All balance values (characters, weapons, ghosts, waves)
  input.js         Keyboard, mouse, touch sticks
  world.js         Map, camera, collisions
  player.js        Player, weapons, skills
  enemies.js       Ghosts and bosses
  projectiles.js   Bullets and explosions
  waves.js         Ghost spawning, combo, drops
  render.js        Draws characters, scenery, light, effects
  ui.js            HUD, menus, shop
  audio.js         Synthesized sound
  save.js          Save data
```

## 10. Order of work

| Stage | Work | Done when |
|---|---|---|
| **1. Core** | Move, aim, shoot, camera, map, Sheet Ghost, HP, lose/restart | You can play Tung Tung, shoot ghosts until you lose, and restart |
| **2. Full loop** | Waves, 4 weapons, 5 ghosts, coins, shop, skill, dash | Waves 1-9 play through (no bosses yet) |
| **3. Bosses and juice** | 2 bosses, 67 combo, sound, light, effects | Wave 10 can be beaten |
| **4. Extras** | 2 more characters, mobile sticks, Endless, saving | Playable on mobile, and unlocks survive a restart |
| **5. Polish** | Balance, bug fixes, browser testing, GitHub Pages preparation | Every screen is tested, with no console errors |

**Next proposal:** 4 new maps and new characters (done, see section 12)

**Not in the first version:** multiplayer, online leaderboards, accounts, multiple maps

## 11. Open decisions

If nothing is specified, the suggested option is used

1. **Tung Tung's weapon:** suggested: guns as the main weapon, and the bat as the skill
2. **Ghost types:** suggested: a mix of Thai and other Asian ghosts, as in the table
3. **Art:** decided. The user generates the images

## 12. Expansion (done)

- 5 maps, each with its own ghosts, boss, ambience and hazard. Settings are in `MAPS` in `src/config.js`, prop layouts in `src/world.js`, and hazards in `src/gimmick.js`
- 8 new ghosts, 4 new bosses (their attacks are listed under `moves` in the config), 5 new characters and 4 new weapons
- On the new maps, the boss appears at half strength in wave 5 and full strength in wave 10
- All synthesized sound was replaced with real recordings
- Coins carry over between runs (`save.bank`) and unlock characters and weapons for good from the main menu. Prices are at the end of `src/config.js`
- Every character has 3 skills (`src/skills.js`). Waves now hold `14 + 9 × wave` ghosts with up to 90 at once, but ghosts have 55% HP and bosses 85%
