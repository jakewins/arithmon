# STORY-0305: greenwash-entrance

## Description

Enter by the greenhouse, past six trainers and thin hedges, then five more on the first floor and Looten, who holds the aardant.

Covers: map:spyder_greenwash_greenhouse, map:spyder_greenwash
Depends on: STORY-0238, STORY-0240, STORY-0241, STORY-0242, STORY-0245, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_greenwash_greenhouse`

- Our map is a placeholder: 936 tiles differ from upstream's 32x16 map, and 0 of 41 events match. STORY-0238 replaces it.
- Doors to: candy_town, greenwash.
- Trainers: `spyder_greenwash_gregor` (sclairus:22 cateye:22); `spyder_greenwash_alex` (shybulb:25); `spyder_greenwash_hunt` (cateye:25 propellercat:25 cateye:25 propellercat:25); `spyder_greenwash_lewis` (pharfan:24 pharfan:24); `spyder_greenwash_louis` (cateye:24); `spyder_greenwash_gluck` (narcileaf:25 narcileaf:25).
- Wild monsters from: `db/encounter/spyder_greenwash.yaml`.

`spyder_greenwash`

- Our map is a placeholder: 687 tiles differ from upstream's 16x32 map, and 0 of 24 events match. STORY-0238 replaces it.
- Doors to: candy_town, greenwash_greenhouse, greenwash_level2.
- Trainers: `spyder_greenwash_looten` (bearloch:30 rocktot:30 foxko:30 agnsher:30); `spyder_greenwash_chip` (av8r:22 criniotherme:22 tikorch:22); `spyder_greenwash_clarence` (pigabyte:25 cochini:23); `spyder_greenwash_broer` (coleorus:26); `spyder_greenwash_lewie` (agnite:26); `spyder_greenwash_morehouse` (eyenemy:20 eyesore:20).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_greenwash_greenhouse.tmx
- maps/spyder_greenwash.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_greenwash_greenhouse.json`, `public/assets/events/spyder_greenwash_greenhouse.yaml`
- `public/assets/maps/spyder_greenwash.json`, `public/assets/events/spyder_greenwash.yaml`

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_greenwash_greenhouse`
- `baseline/map/spyder_greenwash`
- `baseline/battle/spyder_greenwash_looten`

## Out of scope

- The floors above.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] The front door is shut until Looten is beaten, then opens both ways and its guard is gone.
- [ ] Looten gives the aardant once.
- [ ] The thin walls in the greenhouse hold.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
