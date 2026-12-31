# STORY-0298: scoop-lower-floors

## Description

Five trainers on the ground floor, runaway animals, and an office with a way out. Both maps came in with STORY-0238.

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

## Decided

- **Lanth stays on the way out** (`baseline/map/spyder_scoop1` B5), as upstream: there are always two ways out, and Dante warns before.

## Decisions needed from the coordinator

From the baselines. 1 and 2 are built as recommended, 3 and 4 are unchanged.

1. **A player who faces Lanth from the door gets no word** (B5), and the door seems broken: DOWN does nothing. Recommendation: keep the place, but let A from (0,3) start Lanth's own words and fight, as from (0,5). It is the same fight, no new one.
2. **Back at the question "Are you sure you want to leave Scoop HQ?" only asks again** (`baseline/event/leaving-scoop` B4). Recommendation: Back is NO here, as our choice menus do it elsewhere.
3. **The office stays the place to wake after leaving Scoop** (B8 there): a child beaten on Route 5 wakes up in it, healed, two steps from the door to the town. Recommendation: keep; it is harmless and the way out is free.
4. **For the user, words**: a disease among the monsters, "Extreme Restraints" and "manacles so powerful that even a dragon could not escape them", "the most humane way to keep tuxemon", "Typical activist troublemaker". No death and no swearing, but animals in chains. Milder, if wanted: "manacles" becomes "a cage", the rest stays. Recommendation: keep; it is what the story is about, and Scoop is in the wrong.

What a builder should know: Paine and Rubid can't be avoided on the way to the stairs, Lanth, Turner and Berys can. The floor is made of belts that carry the player on, so a test must follow them. `baseline/map/spyder_scoop1/capture.py through` prints the shortest way with real keys. Lanth's talk event asks for nothing but the talk, and still upstream gives no word from (0,3); the reason wasn't looked for. The three animals here have the same variables as three of those on the top floor.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] The animals wander, and are gone once caught or beaten upstairs.
- [x] Yes and no to leaving both do what upstream does.
- [x] Being beaten upstairs brings the player to `spyder_scoop2`.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
