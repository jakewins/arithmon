# STORY-0276: leather-museum-and-shaft

## Description

The museum charges 50, or 100 after a refusal, and has plaques on every wall. Shaft's two offices are for reading and talking.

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

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_leather_museum`: `notpaidmuseum:yes`

## Baselines to capture

- `baseline/map/spyder_leather_museum`
- `baseline/map/spyder_leather_shaft1`
- `baseline/map/spyder_leather_shaft2`
- `baseline/event/museum-ticket`

## Out of scope

- The gym.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Pay at once, refuse then pay, and try with too little money. Each matches upstream.
- [ ] All plaques can be read, with upstream's words.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
