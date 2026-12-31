# STORY-0288: routea

## Description

The way to the mansion: nine trainers, Vince who only fights the third time, three items and Billie's fourth fight.

Covers: map:spyder_routea
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0246, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_routea`

- Our map is a placeholder: 1505 tiles differ from upstream's 20x40 map, and 0 of 58 events match. STORY-0238 replaces it.
- Doors to: flower_city, mansion, mansion_top.
- Trainers: `spyder_billie` (billie_choice:20 cardiwing:17 eyesore:17 viviphyta:17); `spyder_routea_vince` (sapsnap:18); `spyder_routea_doris` (shybulb:12 trapsnap:14; there are two places that start the fight, so the inventory counts the team twice); `spyder_routea_dagger` (cardiwing:16); `spyder_routea_koan` (shybulb:12 budaye:12); `spyder_routea_lexi` (vamporm:14 katapill:14); `spyder_routea_lotu` (narcileaf:14 tarpeur:14); `spyder_routea_connie` (sharpfin:14 bigfin:14); `spyder_routea_joe` (katapill:16); `spyder_routea_rosy` (shammer:16).
- Wild monsters from: `db/encounter/spyder_routea.yaml`.
- Sets: `routea_cureall`, `routea_super`, `routea_tea`, `routeabillie`, `vincefirst`, `vincesecond`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_routea.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_routea.json`, `public/assets/events/spyder_routea.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_routea`: `routea_cureall:yes`, `routea_super:yes`, `routea_tea:yes`, `routeabillie:yes`

## Baselines to capture

- `baseline/map/spyder_routea`
- `baseline/battle/spyder_billie-routea`
- `baseline/npc/spyder_routea_vince`
- `baseline/battle/spyder_routea_doris` (all eight who fight by sight)

## Out of scope

- The mansion.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Vince talks twice and fights the third time.
- [x] Both holes in the roof and both tiles of the front door lead to the right floor of the mansion. The roof can be reached only from the top floor, as upstream.
- [x] After a battle on Route A the route's music plays again.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

This differs from upstream on purpose (`baseline/map/spyder_routea`, faults):

- **Route A gets its own route music back after a battle**, like Route 4. Upstream's battle music goes on until the player leaves the map.
