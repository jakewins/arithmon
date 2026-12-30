# STORY-0289: bazaar-mansion

## Description

Three floors, eleven trainers, hidden items, the lost captain in the cellar and the magician with the dojo pass.

Covers: map:spyder_mansion, map:spyder_mansion_basement, map:spyder_mansion_top
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_mansion`

- Our map is a placeholder: 647 tiles differ from upstream's 18x18 map, and 0 of 37 events match. STORY-0238 replaces it.
- Doors to: mansion_basement, mansion_top, routea.
- Trainers: `spyder_mansion_gillette` (djinnbo:22 ghosteeth:22); `spyder_mansion_lucy` (elofly:15 budaye:15); `spyder_mansion_lyle` (foofle:20 shybulb:20).
- Sets: `captainreturns`, `tealucy`.
- Reads from elsewhere: `foundcaptain`.

`spyder_mansion_basement`

- Our map is a placeholder: 788 tiles differ from upstream's 24x22 map, and 0 of 33 events match. STORY-0238 replaces it.
- Doors to: mansion.
- Trainers: `spyder_basement_coralli` (tumbleworm:22 elofly:22); `spyder_basement_bobby` (capiti:26); `spyder_basement_roger` (polyrock:22); `spyder_basement_catholi` (foofle:20 rosarin:24).
- Wild monsters from: `db/encounter/spyder_mansion.yaml`.
- Sets: `foundcaptain`, `healed_josephine`, `mansion_grandtux`, `mansion_tea`, `mansion_tmiceshield`, `offer_josephine`.
- Reads from elsewhere: `captainreturns`.

`spyder_mansion_top`

- Our map is a placeholder: 673 tiles differ from upstream's 23x19 map, and 0 of 32 events match. STORY-0238 replaces it.
- Doors to: mansion, routea.
- Trainers: `spyder_top_mickey` (gectile:25 cardiwing:25); `spyder_top_russell` (av8r:22 mrmoswitch:22 k9:22); `spyder_top_ricardo` (lapinou:22 squabbit:22); `spyder_top_jackson` (viviteel:26).
- Wild monsters from: `db/encounter/spyder_mansion.yaml`.
- Sets: `dojomagician`, `mansion_berry`, `mansion_potion`, `mansion_tmubuntu`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_mansion.tmx
- maps/spyder_mansion_basement.tmx
- maps/spyder_mansion_top.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_mansion.json`, `public/assets/events/spyder_mansion.yaml`
- `public/assets/maps/spyder_mansion_basement.json`, `public/assets/events/spyder_mansion_basement.yaml`
- `public/assets/maps/spyder_mansion_top.json`, `public/assets/events/spyder_mansion_top.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_mansion`: `captainreturns:yes`, `foundcaptain:yes`
- `spyder_mansion_basement`: `captainreturns:yes`, `mansion_grandtux:yes`, `mansion_tea:yes`, `mansion_tmiceshield:yes`
- `spyder_mansion_top`: `mansion_berry:yes`, `mansion_potion:yes`, `mansion_tmubuntu:yes`

## Baselines to capture

- `baseline/map/spyder_mansion`
- `baseline/map/spyder_mansion_basement`
- `baseline/map/spyder_mansion_top`
- `baseline/event/lost-captain`
- `baseline/battle/spyder_top_jackson`

## Out of scope

- The boat (0290).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Talk to the captain, walk past his friends, and `captainreturns:yes` is set.
- [ ] The thin walls in the cellar hold from both sides.
- [ ] A run step in a dungeon zone has the chance of 9 rolls (5.3% at 0.6 a roll), a walked step that of 16 (9.2%), as in `baseline/mechanic/random-encounters` B10 to B13. `chancePerStep` in `src/game/data/encounters.ts` always assumes a walk, and STORY-0400 brings running. It holds for all six zones: this mansion's two, cotton_tunnel, dragons_cave, datacenter and omnichannel1.
- [ ] Josephine heals once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
