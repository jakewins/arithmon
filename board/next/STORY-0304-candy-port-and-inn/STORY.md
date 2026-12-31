# STORY-0304: candy-port-and-inn

## Description

The port with the captain's landing, an inn where a bee sting ends in a monster or medicine, and an empty hill.

Covers: map:spyder_candy_port, map:spyder_candy_inn1, map:spyder_candy_inn2, map:spyder_diamond_hill
Depends on: STORY-0238, STORY-0241, STORY-0244, STORY-0247, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_candy_port`

- Our map is a placeholder: 1157 tiles differ from upstream's 40x20 map, and 0 of 18 events match. STORY-0238 replaces it.
- Doors to: candy_inn1, candy_town, diamond_hill, flower_city, leather_town, paper_town, routec, timber_town.
- Sets: `rivergoto`, `seizedtimber`.
- Reads from elsewhere: `captainreturns`, `seencandy`.

`spyder_candy_inn1`

- Our map is a placeholder: 302 tiles differ from upstream's 15x16 map, and 0 of 13 events match. STORY-0238 replaces it.
- Doors to: candy_inn2, candy_port.

`spyder_candy_inn2`

- Our map is a placeholder: 267 tiles differ from upstream's 15x16 map, and 0 of 20 events match. STORY-0238 replaces it.
- Doors to: candy_inn1.
- Sets: `allergicbee`, `beeevent`, `beereaction`, `likehoney`, `sowhat`.

`spyder_diamond_hill`

- Our map is a placeholder: 1824 tiles differ from upstream's 20x60 map, and 1 of 4 events match. STORY-0238 replaces it.
- Doors to: candy_port.

## Doors in the water

STORY-0307 shut the doors in the water that lead here. When this story is built, take `spyder_candy_port` and `spyder_diamond_hill` out of `SHUT_BY_WATER` in `src/game/world/water.ts`, and swim through each of them both ways.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_candy_port.yaml
- maps/spyder_candy_inn1.yaml
- maps/spyder_candy_inn2.yaml
- maps/spyder_diamond_hill.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_candy_port.json`, `public/assets/events/spyder_candy_port.yaml`
- `public/assets/maps/spyder_candy_inn1.json`, `public/assets/events/spyder_candy_inn1.yaml`
- `public/assets/maps/spyder_candy_inn2.json`, `public/assets/events/spyder_candy_inn2.yaml`
- `public/assets/maps/spyder_diamond_hill.json`, `public/assets/events/spyder_diamond_hill.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_candy_port`: `captainreturns:yes`
- `spyder_candy_inn2`: `beeevent`, `beeevent:start`

## Baselines to capture

- `baseline/map/spyder_candy_port`
- `baseline/map/spyder_candy_inn1`
- `baseline/map/spyder_candy_inn2`
- `baseline/map/spyder_diamond_hill`
- `baseline/event/bee-sting`

## Out of scope

- Boat trips (0290).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Not allergic, mildly allergic and badly allergic give upstream's three outcomes, once.
- [ ] The port's monk and the inn's guests remember the answers.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
