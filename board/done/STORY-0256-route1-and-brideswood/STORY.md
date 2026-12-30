# STORY-0256: route1-and-brideswood

## Description

The first wild monsters. On Route 1, six events are missing and nine differ. Our Bjorn fights the player with a party and lines somebody made up. Upstream's Bjorn wanders and tells the player to hold SHIFT to run. He does not fight, and he does not run off: `char_run` is in his event but has no effect. In Brideswood 1152 tiles can be walked on that upstream blocks.

Covers: map:spyder_route1, map:spyder_brideswood, action:play_map_animation
Depends on: STORY-0237, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0245, STORY-0249, STORY-0400
Touches: src/game/event/actions/stubs.ts, src/game/data/npcParties.ts

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_brideswood`

- The tiles are upstream's. Of 7 events, 7 match, 0 differ and 0 are missing.
- Walkability: 1152 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be route, is unset.
- Doors to: paper_town, route1, route2.

`spyder_route1`

- The tiles are upstream's. Of 25 events, 10 match, 9 differ and 6 are missing. 3 of ours are not upstream's.
- Events to fix: Create Beachcomber, Encounters, Encounters East, Encounters West, Environment Day, Environment Night, Route 1 Sign, Talk Beachcomber, Teleport to Route1, Teleport to Sea 1, Teleport to Sea 2.
- Walkability: 398 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be route, is unset.
- The door at 14,19 to paper_town should land on 14,0, ours land on 13,1 and 14,1.
- The door at 13,19 to paper_town should land on 13,0, ours land on 13,1 and 14,1.
- Doors that lead nowhere: routec.
- Doors to: brideswood, cotton_town, paper_town, routec.
- Wild monsters from: `db/encounter/spyder_route1.yaml`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_route1.tmx
- maps/spyder_brideswood.tmx
- tuxemon/event/actions/play_map_animation.py
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_brideswood.json`, `public/assets/events/spyder_brideswood.yaml`
- `public/assets/maps/spyder_route1.json`, `public/assets/events/spyder_route1.yaml`
- `src/game/event/actions/stubs.ts`
- `src/game/data/npcParties.ts`

## What to build

- The two exits to Paper Town land on y=1 where upstream uses y=0 (`spyder_route1.yaml`, lines 27 and 36).
- Replace the events of `spyder_route1` with the importer from STORY-0238 if it has landed, or by hand from the `.tmx`.
- Shake the grass under the player's feet (`play_map_animation grass,0.1,noloop,player`).

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_brideswood`
- `baseline/map/spyder_route1`
- `baseline/npc/spyder_route1_bjorn`
- `baseline/mechanic/grass`

## Out of scope

- The sea route (0308).

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game. Not each event was triggered: see the journal.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Bjorn starts at (13,11) and wanders, gives his running tip in upstream's words, and goes on at walking pace. A player who comes down a ledge onto him gets free by turning away (`baseline/npc/spyder_route1_bjorn` B11 to B13). He never fights, and his entry in `npcParties.ts` is gone.
- [x] Doors to the sea and to Cotton Town land on upstream's tiles. Only a swimmer gets to the sea.
- [x] The grass moves when walked through and only there.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above. The facts that nobody checked are in the journal.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
