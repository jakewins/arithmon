# STORY-0263: cotton-town

## Description

The first real town: the hacker, Mom with the phone, the road blocks, and doors to seven buildings and a tunnel. Fifteen of 48 events differ and three are missing.

Covers: map:spyder_cotton_town
Depends on: STORY-0237, STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0243, STORY-0244, STORY-0245, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_cotton_town`

- The tiles are upstream's. Of 48 events, 30 match, 15 differ and 3 are missing.
- Events to fix: Create Brute, Create Monk, Create Statue Blue, Create Statue Green, Create Statue Grey, Create Statue Orange, Create Statue Red, Create confused, Environment Day, Environment Night, Nu Phone Mom, Talk Brute, Talk less confused later, Talk monk, Talk to confused, Teleport to Cotton House 1, Teleport to Cotton House 2, Teleport to Test Map.
- Walkability: 453 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be town, is unset.
- The door at 27,26 to cotton_house1 should land on 6,7, ours land on 6,6.
- The door at 25,8 to cotton_house2 should land on 6,7, ours lands on 6,6. (The 5,2 that the inventory adds is the back door at 27,5, which is right.)
- The door at 38,19 to test_map should land on 2,2, ours does not open.
- Doors that lead nowhere: dryadsgrove, at 0,7 and 0,8. Both reach it only after Benden of the Dragon's Cave is beaten.
- Doors to: cotton_artshop, cotton_cafe, cotton_house1, cotton_house2, cotton_scoop, cotton_tunnel, dryadsgrove, healing_center, omnichannel1, route1, route2, test_map.
- Trainers: `spyder_confusedperson` (pairagrin:2 capiti:2).
- Sets: `confusedchoice`, `kernelquestbegin`, `spokencottonhacker`, `spokenmomcotton`.
- Reads from elsewhere: `bumpintomom`, `dragonscavedrokoro`, `visitedcottoncafe`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_cotton_town.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_cotton_town.json`, `public/assets/events/spyder_cotton_town.yaml`

## What to build

- Bring the events over from the `.tmx`. The door to `spyder_test_map` at 38,19 leads to a developer map: leave it shut and say so in the journal.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_cotton_town`: `bumpintomom:yes`, `dragonscavedrokoro:yes`, `kernelquestbegin:yes`, `spokencottonhacker:yes`, `spokenmomcotton:yes`, `visitedcottoncafe:yes`

## Baselines to capture

- `baseline/map/spyder_cotton_town`
- `baseline/event/hacker-intro`
- `baseline/event/mom-and-the-phone`
- `baseline/battle/spyder_confusedperson`: upstream starts this battle again by itself after a loss. That fault stays out.
- `baseline/event/road-block-at-cotton`
- `baseline/event/kernel-quest-begins`

## Out of scope

- Inside the buildings. What the phone does (0265).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Route 2 stays shut until the cafe was visited, and opens then.
- [ ] The tunnel and Omnichannel's desk answer as upstream does before and after their variables are set.
- [ ] Mom's `bumpintomom` scene and `kernelquestbegin` run when their variables are set by the debug bridge.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
