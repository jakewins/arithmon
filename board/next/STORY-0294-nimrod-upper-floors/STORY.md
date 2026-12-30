# STORY-0294: nimrod-upper-floors

## Description

Seven trainers and robots on the middle floor, where Argon and Zircon meet and fight each other, then four more at the top.

Covers: map:spyder_nimrod_middle, map:spyder_nimrod_top
Depends on: STORY-0277, STORY-0293, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_nimrod_middle`

- Our map is a placeholder: 484 tiles differ from upstream's 18x20 map, and 0 of 38 events match. STORY-0238 replaces it.
- Doors to: nimrod_bottom, nimrod_room, nimrod_top.
- Trainers: `spyder_nimrod_thatcher` (squabbit:20 viviteel:25); `spyder_nimrod_honour` (embazook:20 sharpfin:20 embazook:20 sharpfin:20); `spyder_nimrod_antimony` (komodraw:30 komodraw:30); `spyder_nimrod_chromerobo` (chrome_robo:20 chrome_robo:20); `spyder_nimrod_argon` (chrome_robo:25 chrome_robo:25 or chrome_robo:25); `spyder_nimrod_archer` (sharpfin:20 av8r:20 grimachin:20 sharpfin:20 av8r:20 grimachin:20); `spyder_nimrod_xeon` (xeon:20); `spyder_nimrod_zircon` (dark_robo:25).
- Sets: `zircon_argon`, `zircon_vs_argon`.
- Reads from elsewhere: `battle_last_result`, `battle_last_winner`.

`spyder_nimrod_top`

- Our map is a placeholder: 506 tiles differ from upstream's 18x20 map, and 0 of 23 events match. STORY-0238 replaces it.
- Doors to: nimrod_middle.
- Trainers: `spyder_nimrod_maverick` (av8r:25 av8r:25); `spyder_nimrod_justice` (ghosteeth:16 ghosteeth:16 ghosteeth:16 ghosteeth:16); `spyder_nimrod_zircon` (dark_robo:25 dark_robo:25); `spyder_nimrod_mace` (embazook:20 av8r:20 komodraw:25 embazook:20 av8r:20 komodraw:25).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_nimrod_middle.tmx
- maps/spyder_nimrod_top.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_nimrod_middle.json`, `public/assets/events/spyder_nimrod_middle.yaml`
- `public/assets/maps/spyder_nimrod_top.json`, `public/assets/events/spyder_nimrod_top.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_nimrod_middle`: `zircon_argon`, `zircon_argon:done`, `zircon_argon:yes`
- `spyder_nimrod_middle`, before and after beating: `spyder_nimrod_chromerobo`, `spyder_nimrod_xeon`

## Baselines to capture

- `baseline/map/spyder_nimrod_middle`
- `baseline/map/spyder_nimrod_top`
- `baseline/event/argon-versus-zircon`
- `baseline/battle/spyder_nimrod_xeon`

## Out of scope

- Anything outside the building.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Argon winning, Zircon winning and a draw each show their lines once.
- [ ] Watching the flashback, or refusing it, both let the story go on.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
