# STORY-0309: candy-hospital

## Description

Two lifts, ten trainers, scientists who free quarantined monsters, a screen that keeps people out, and the cure. Billie's seventh fight follows.

Covers: map:spyder_candy_center, map:spyder_candy_hospital1, map:spyder_candy_hospital2, map:spyder_candy_hospital3
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0244, STORY-0249, STORY-0262, STORY-0281, STORY-0305, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_candy_center`

- Our map is a placeholder: 326 tiles differ from upstream's 20x11 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: candy_hospital1, candy_hospital2, candy_town.
- Sets: `choice_floor`.

`spyder_candy_hospital1`

- Our map is a placeholder: 529 tiles differ from upstream's 20x20 map, and 0 of 36 events match. STORY-0238 replaces it.
- Doors to: candy_center, candy_hospital2.
- Trainers: `spyder_hospital1_aurora` (exclawvate:40); `spyder_hospital1_eleni` (boltnu:30 taupypus:30 snaki:30 galnec:30); `spyder_hospital1_felu` (anu:30 galnec:30); `spyder_hospital1_fring` (anu:30 selket:30 anu:30 selket:30); `spyder_hospital1_walt` (anu:34 taupypus:27 anu:34 taupypus:27); `spyder_hospital1_liane` (boltnu:36 snaki:36).
- Sets: `choice_floor`, `quarantine_garvan`.

`spyder_candy_hospital2`

- Our map is a placeholder: 553 tiles differ from upstream's 20x20 map, and 0 of 32 events match. STORY-0238 replaces it.
- Doors to: candy_center, candy_hospital1, candy_hospital3.
- Trainers: `spyder_hospital1_luzia` (galnec:36 exclawvate:36); `spyder_hospital1_zekar` (selket:32 taupypus:32); `spyder_hospital1_rakez` (pipis:30 strella:30); `spyder_hospital1_rhizome` (flacono:33 fancair:33).
- Sets: `choice_floor`, `quarantine_qua2`.

`spyder_candy_hospital3`

- Our map is a placeholder: 283 tiles differ from upstream's 12x20 map, and 0 of 13 events match. STORY-0238 replaces it.
- Doors to: candy_hospital2.
- Trainers: `spyder_billie` (billie_choice:40 cardinale:40 eyesore:40 viviphyta:40).
- Sets: `hospitalcure`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_candy_center.yaml
- maps/spyder_candy_hospital1.tmx
- maps/spyder_candy_hospital2.tmx
- maps/spyder_candy_hospital3.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_candy_center.json`, `public/assets/events/spyder_candy_center.yaml`
- `public/assets/maps/spyder_candy_hospital1.json`, `public/assets/events/spyder_candy_hospital1.yaml`
- `public/assets/maps/spyder_candy_hospital2.json`, `public/assets/events/spyder_candy_hospital2.yaml`
- `public/assets/maps/spyder_candy_hospital3.json`, `public/assets/events/spyder_candy_hospital3.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_candy_hospital1`: `quarantine_garvan:yes`
- `spyder_candy_hospital2`: `quarantine_qua2:yes`
- `spyder_candy_hospital3`: `hospitalcure:yes`

## Baselines to capture

- `baseline/map/spyder_candy_center`
- `baseline/map/spyder_candy_hospital1`
- `baseline/map/spyder_candy_hospital2`
- `baseline/map/spyder_candy_hospital3`
- `baseline/event/hospital-screen`
- `baseline/event/the-cure`
- `baseline/battle/spyder_billie-hospital`

## Out of scope

- Omnichannel.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] The lifts connect all three floors in every direction.
- [ ] The screen stops the player without the aardant.
- [ ] Each scientist frees one monster. After the cure, no monster is sick or can become sick.
- [ ] `hospitalcure:yes` opens Omnichannel's desk and Nigel's cave.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
