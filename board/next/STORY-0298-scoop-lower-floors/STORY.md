# STORY-0298: scoop-lower-floors

## Description

Five trainers on the ground floor, runaway animals, and an office with a way out. Neither map exists here.

Covers: map:spyder_scoop1, map:spyder_scoop2
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0245, STORY-0249, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_scoop1`

- We do not have this map. Upstream's is 21x15 with 27 events.
- Doors to: scoop2, timber_town.
- Trainers: `spyder_scoop_lanth` (mrmoswitch:35 picc:35 mrmoswitch:35 picc:35); `spyder_scoop_paine` (possessun:35 cairfrey:30 possessun:35 cairfrey:30); `spyder_scoop_rubid` (birdling:35 hatchling:30 birdling:35 hatchling:30); `spyder_scoop_berys` (propellercat:40 embazook:35 propellercat:40 embazook:35); `spyder_scoop_turner` (flacono:30 squabbit:30 flacono:30 squabbit:30).
- Reads from elsewhere: `scoopcochinia`, `scooplandrace`, `scooplapinoua`.

`spyder_scoop2`

- We do not have this map. Upstream's is 8x5 with 10 events.
- Doors to: scoop1, scoop3, timber_town.
- Sets: `leavescoophq`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_scoop1.tmx
- maps/spyder_scoop2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_scoop1.json`, `public/assets/events/spyder_scoop1.yaml` (after STORY-0238)
- `public/assets/maps/spyder_scoop2.json`, `public/assets/events/spyder_scoop2.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_scoop1`: `scoopcochinia:yes`, `scooplandrace:yes`, `scooplapinoua:yes`
- `spyder_scoop2`: `leavescoophq:no`, `leavescoophq:yes`

## Baselines to capture

- `baseline/map/spyder_scoop1`
- `baseline/map/spyder_scoop2`
- `baseline/battle/spyder_scoop_berys`
- `baseline/event/leaving-scoop`

## Out of scope

- The floors above.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] The animals wander, and are gone once caught or beaten upstairs.
- [ ] Yes and no to leaving both do what upstream does.
- [ ] Being beaten upstairs brings the player to `spyder_scoop2`.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
