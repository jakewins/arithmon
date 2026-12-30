# STORY-0271: route2

## Description

Billie's second fight, then Roddick, Marion and Graf. 50 of 59 events match. 169 tiles can be walked on that upstream blocks.

Covers: map:spyder_route2
Depends on: STORY-0237, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0245, STORY-0246, STORY-0249, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_route2`

- The tiles are upstream's. Of 59 events, 50 match, 9 differ and 0 are missing.
- Events to fix: Create Graf, Create Marion, Create Roddick, Post Talk graf, Post Talk marion, Post Talk roddick, Talk graf, Talk marion, Talk roddick.
- Walkability: 169 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be route, is unset.
- Doors to: brideswood, citypark, cotton_town.
- Trainers: `spyder_billie` (billie_choice:6 eyenemy:6 cardiling:3); `spyder_route2_roddick` (spighter:8); `spyder_route2_marion` (aardorn:7 aardorn:7); `spyder_route2_graf` (cardiling:7 cataspike:5 cataspike:5). The inventory prints the last three twice, because two events add them.
- Wild monsters from: `db/encounter/spyder_route2.yaml`.
- Sets: `route2billie`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_route2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_route2.json`, `public/assets/events/spyder_route2.yaml`

## What to build

- Our events ask `battle_outcome` in the old argument order. Use upstream's.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_route2`: `route2billie:yes`

## Baselines to capture

- `baseline/map/spyder_route2`
- `baseline/battle/spyder_billie-route2`
- `baseline/battle/spyder_route2_roddick` (also Marion and Graf)

## Out of scope

- City Park.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Billie stops the player until the player wins, with the party that fits the first choice. After a loss Billie comes again.
- [ ] Nobody can walk round a trainer where upstream does not let them.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
