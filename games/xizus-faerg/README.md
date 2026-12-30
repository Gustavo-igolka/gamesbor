# Xizus vs Faerg — Mega Expansion

This folder contains the modular JavaScript runtime for `games/xizus-vs-faerg-td.html`.

## Module layout

- `core.js` — balance data, tower catalogue, progression, shared state, maps and mode selection.
- `ui.js` — screens, shop, upgrades, inventory and difficulty initialization.
- `systems.js` — input, canvas sizing, tower placement, selling and developer controls.
- `combat.js` — wave generation, enemy movement, tower attacks, status effects and projectile updates.
- `render.js` — particles, projectiles, enemies, towers and canvas rendering.

The HTML loads these as classic scripts in the order above. They intentionally share the same page-level state.

## Expansion content

- Tower catalogue expanded from 11 to 22 entries, with explicit families such as Direct, Fire, Ice, Explosive, Poison, Energy, Support, Spawners and Economy.
- Added poison damage-over-time, cryo mines and five-target chain attacks.
- Added runner enemies and jammer enemies. Runners are fast and fragile; jammers temporarily disrupt nearby offensive towers.
- Added three selectable maps: Frontier, Switchback and Spiral.
- Added Standard, Rush and Boss Rush operation modes.
- Expanded the in-game guide with tower-family explanations and the Xizus Industries / Faerg Systems conflict premise.

## Notes

- The existing four-slot loadout remains unchanged; the larger catalogue is selected through the Inventory screen.
- Existing difficulty settings and meta-progression are preserved.
- No production browser playtest has been run as part of this repository edit. Verify all three maps, each mode, tower placement, poison ticks, jammer range, save progression and mobile layout in a browser before merging.
