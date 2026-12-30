# STORY-0295: routed-and-dryadsgrove

## Description

A side trip: an empty road, then a forest with 62 patches of grass, five strong trainers, a trade for Ruff and a wild volcoli.

Covers: map:spyder_routed, map:spyder_dryadsgrove
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0246, STORY-0249, STORY-0261, STORY-0273, STORY-0279, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_routed`

- We do not have this map. Upstream's is 40x40 with 10 events.
- Doors to: dryadsgrove, flower_city, leather_town.

`spyder_dryadsgrove`

- Our map is a placeholder: 2583 tiles differ from upstream's 40x40 map, and 0 of 102 events match. STORY-0238 replaces it.
- Doors to: cotton_town, cotton_tunnel, routec, routed.
- Trainers: `spyder_dryadsgrove_aquemini` (vivitrans:50 nudimind:50 noctalo:50 vivitrans:50 nudimind:50 noctalo:50); `spyder_dryadsgrove_ignatia` (vivicinder:50 masknake:50 criniotherme:50 vivicinder:50 masknake:50 criniotherme:50); `spyder_dryadsgrove_petra` (vivitron:50 sumchon:50 exapode:50 vivitron:50 sumchon:50 exapode:50); `spyder_dryadsgrove_sylvia` (viviphyta:50 dandylion:50 narcileaf:50); `spyder_dryadsgrove_ferris` (viviteel:50 allagon:50 araignee:50 viviteel:50 allagon:50 araignee:50).
- Wild monsters from: `db/encounter/spyder_dryadsgrove.yaml`.
- Sets: `dryadsgrovevolcoli`, `returnruff`, `ruff`, `ruff_back`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_routed.tmx
- maps/spyder_dryadsgrove.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_routed.json`, `public/assets/events/spyder_routed.yaml` (after STORY-0238)
- `public/assets/maps/spyder_dryadsgrove.json`, `public/assets/events/spyder_dryadsgrove.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_dryadsgrove`: `dryadsgrovevolcoli:yes`
- `spyder_dryadsgrove`, before and after beating: `spyder_dryadsgrove_aquemini`, `spyder_dryadsgrove_ignatia`, `spyder_dryadsgrove_petra`, `spyder_dryadsgrove_sylvia`, `spyder_dryadsgrove_ferris`

## Baselines to capture

- `baseline/map/spyder_routed`
- `baseline/map/spyder_dryadsgrove`
- `baseline/event/ruff`
- `baseline/event/wild-volcoli`

## Out of scope

- Catching everything that lives here.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Ruff's owner takes back the right monster and gives upstream's reward.
- [ ] Volcoli's tile opens after the fight, however it ended.
- [ ] Doors to Cotton Town, the sea, Flower City and Leather Town all land right.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
