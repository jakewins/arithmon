# STORY-0276: leather-museum-and-shaft

## Description

The museum asks for a donation of $50. A first NO lets the player in free, but from then on a ticket costs $100 at every
visit, and NO leads out (`baseline/event/museum-ticket`, B4 to B6). There are twelve plaques. Shaft's two offices are for reading
and talking.

In upstream, YES with too little money stops the whole game (`baseline/event/museum-ticket`, faults), as in
`baseline/event/gallery-fee`. What is meant is to lead the player out.

Covers: map:spyder_leather_museum, map:spyder_leather_shaft1, map:spyder_leather_shaft2
Depends on: STORY-0238, STORY-0241, STORY-0244, STORY-0245, STORY-0260, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_leather_museum`

- Our map is a placeholder: 402 tiles differ from upstream's 30x11 map, and 0 of 34 events match. STORY-0238 replaces it.
- Doors to: leather_town.
- Sets: `notpaidmuseum`, `paymuseum`.

`spyder_leather_shaft1`

- Our map is a placeholder: 311 tiles differ from upstream's 15x15 map, and 0 of 8 events match. STORY-0238 replaces it.
- Doors to: leather_town.

`spyder_leather_shaft2`

- Our map is a placeholder: 200 tiles differ from upstream's 10x10 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: leather_town.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_leather_museum.yaml
- maps/spyder_leather_shaft1.tmx
- maps/spyder_leather_shaft2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_leather_museum.json`, `public/assets/events/spyder_leather_museum.yaml`
- `public/assets/maps/spyder_leather_shaft1.json`, `public/assets/events/spyder_leather_shaft1.yaml`
- `public/assets/maps/spyder_leather_shaft2.json`, `public/assets/events/spyder_leather_shaft2.yaml`

## Variable states to check for walkability

No variable opens or closes a tile here: `spyder_leather_museum` was exported with `notpaidmuseum:yes` and without, and the
tiles are the same. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_leather_museum`
- `baseline/map/spyder_leather_shaft1`
- `baseline/map/spyder_leather_shaft2`
- `baseline/event/museum-ticket`

## Decided by the coordinator

Where the baselines list a fault of upstream, we do this instead:

- **With too little money the game goes on and does what upstream's data means**: YES leads the player out of the door. With less
  than $50 it also sets `notpaidmuseum:yes`, so the price is $100 from then on. (`baseline/event/museum-ticket`, faults)
- **The first NO still lets the player in free**, as upstream. (`baseline/event/museum-ticket` B4)
- **The wall below the machine in Shaft 1 is closed.** The walkability check gets an exception for these 16 tiles, by name, and no
  others: (0,9), (1,9), (2,9), (3,9), (4,9), (5,9), (6,9), (7,9), (0,10), (1,10), (2,10), (3,10), (4,10), (5,10), (6,10), (7,10). (`baseline/map/spyder_leather_shaft1`, its fault)
- **Davie wanders**, as upstream means it (0.6). (`baseline/map/spyder_leather_museum`, faults)

## Open: the wall in Shaft 1

The wall is **not** closed. It is the only way into the west half: Beryll (8,8) and Rutherford (8,4) stand in the two openings. With the 16
tiles closed, 29 floor tiles and Cole cannot be reached, and a save in there is shut in. Moving Beryll does not help, because Cole (4,8)
stands in a corridor of one tile. So the tiles stay open, as upstream and as before, until the coordinator decides again.

## Out of scope

- The gym.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Pay at once, and refuse then pay. Each matches upstream. With too little money the game goes on (upstream stops).
- [x] All plaques can be read, with upstream's words.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
