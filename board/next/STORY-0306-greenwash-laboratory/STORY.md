# STORY-0306: greenwash-laboratory

## Description

Five trainers, a scientist who revives fossils, holes in the floor, and three flashbacks played on the top floor.

Covers: map:spyder_greenwash_level2, map:spyder_greenwash_level3
Depends on: STORY-0244, STORY-0247, STORY-0257, STORY-0275, STORY-0305, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_greenwash_level2`

- Our map is a placeholder: 768 tiles differ from upstream's 16x32 map, and 0 of 39 events match. STORY-0238 replaces it.
- Doors to: greenwash, greenwash_level3.
- Trainers: `spyder_greenwash_aissa` (cateye:22); `spyder_greenwash_dippel` (criniotherme:22 tikorch:22); `spyder_greenwash_moreau` (sclairus:26); `spyder_greenwash_dempsey` (masknake:25); `spyder_greenwash_heidenstam` (foofle:10).
- Sets: `both_fossils`, `dempsey_flashback`, `got_both_fossils`, `got_rhincus`, `got_shammer`, `intro_fossilisator`, `rhincus_choice`, `shammer_choice`, `unveildefossilator`.

`spyder_greenwash_level3`

- Our map is a placeholder: 337 tiles differ from upstream's 16x14 map, and 0 of 9 events match. STORY-0238 replaces it.
- Doors to: candy_cafe, greenwash_level2.
- Sets: `dempsey_flashback`, `flashback`, `incident_greenwash`, `unveildefossilator`.
- Cutscenes: FlashBack Incident, Flashback Dempsey, Flashback Fossilator.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_greenwash_level2.tmx
- maps/spyder_greenwash_level3.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_greenwash_level2.json`, `public/assets/events/spyder_greenwash_level2.yaml`
- `public/assets/maps/spyder_greenwash_level3.json`, `public/assets/events/spyder_greenwash_level3.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_greenwash_level2`: `unveildefossilator:yes`
- `spyder_greenwash_level3`: `incident_greenwash:yes`, `unveildefossilator:yes`

## Baselines to capture

- `baseline/map/spyder_greenwash_level2`
- `baseline/map/spyder_greenwash_level3`
- `baseline/event/revive-fossils`
- `baseline/event/greenwash-flashbacks`

## Out of scope

- The mission's screen (0275).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Revive one fossil, the other, and both at once. Items and monsters add up each time.
- [ ] All three flashbacks return the player to where they started, visible, the one from Candy Cafe too.
- [ ] Falling through each hole lands on upstream's tile.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
