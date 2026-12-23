# Brainrot Shooter 67: Game Plan

English | **[ภาษาไทย](PLAN.md)**

A top-down ghost shooter for the web browser. Status: **Beta V2**. See `src/config.js` for the current balance values.

## Modes

**Scavenge:** each stage has 3 zones. Search rooms for weapons and supplies, then open the boss room: zone 1 needs a key, zone 2 needs 2 fuses, zone 3 needs both. Beating the boss opens the exit. Hunters stalk you in zones 2 and 3.

**Waves:** 10 waves in an open arena, with `14 + 9 × wave` ghosts each and bosses at waves 5 and 10. Start with a knife and a pistol, and spend dropped coins between waves. That money lasts for one run. Clearing wave 10 unlocks the next stage, or you can keep going in Endless. Combos multiply the score up to ×5, and a combo of 67 gives double damage.

Each mode has its own save and stage unlocks. Stages go from easy to hard: Village, Hospital, Graveyard, Carnival, Swamp.

## Progress

- **Coins** buy heroes and melee weapons in the shop
- **Souls** raise HP, damage and speed, and unlock each hero's 3 skills
- **Melee weapons:** bought for good with coins. Carry one. They never drop, and are upgraded only in Waves, for that run
- **Guns:** carry 2, in 4 rarities: Common, Rare, Epic, Legendary. Later stages have better odds

## Code

| File | Purpose |
|---|---|
| `src/config.js` | All balance values |
| `src/gen.js` | Random layouts for both modes |
| `src/stage.js` | Scavenge rules |
| `src/wave.js` | Wave rules and shop |
| `src/enemies.js`, `src/hunters.js` | Ghosts, bosses, hunters |
| `src/tree.js`, `src/skills.js` | Upgrades and skills |
| `src/ui.js`, `src/map.js` | Screens and maps |

## Next

- Stage 6
- Keep testing performance on real phones (Beta V2.1 reduced stutter)
