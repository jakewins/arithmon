# STORY-0272: citypark

## Description

Three trainers, five boxes, a nurse and long grass. We have the tiles but only six of 70 events, and the player can walk on 602 tiles that upstream blocks.

Covers: map:spyder_citypark
Depends on: STORY-0237, STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_citypark`

- The tiles are upstream's. Of 70 events, 6 match, 0 differ and 64 are missing.
- Events to fix: Box1, Box2, Box3, Box4, Box5, Create Bobette, Create Box1, Create Box2, Create Box3, Create Box4, Create Box5, Create Edith, Create Florist, Create Florist2, Create Frances, Create Granny, Create Maniac, Create Nurse, Environment Day, Environment Night and 17 more (see INVENTORY.md).
- Walkability: 602 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be route, is unset.
- Doors that lead nowhere: citypark_house1.
- Doors to: citypark_house1, leather_town, route2.
- Trainers: `spyder_citypark_frances` (shybulb:8 shybulb:8); `spyder_citypark_bobette` (aardorn:10, once: the inventory adds up her two events, by A and by sight); `spyder_citypark_edith` (squabbit:8 squabbit:8).
- Wild monsters from: `db/encounter/spyder_citypark.yaml`.
- Sets: `citypark_cd1`, `citypark_cd2`, `citypark_potion1`, `citypark_potion2`, `citypark_restoration`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_citypark.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_citypark.json`, `public/assets/events/spyder_citypark.yaml`

## What to build

- Bring all events over from the `.tmx`. The park has 30 grass areas upstream and none works here.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_citypark`: `citypark_cd1:yes`, `citypark_cd2:yes`, `citypark_potion1:yes`, `citypark_potion2:yes`, `citypark_restoration:yes`

## Baselines to capture

- `baseline/map/spyder_citypark`
- `baseline/battle/spyder_citypark_frances`
- `baseline/event/citypark-boxes`

## Out of scope

- The maniac's house (0275).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Each box gives its item once.
- [ ] Wild monsters appear in all 30 grass areas, by day and by night.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
