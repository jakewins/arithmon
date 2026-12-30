# STORY-0291: dojo-first-floor

## Description

Four mentors teach morphs, stats, tastes and techniques. For money they undo a morph, change a taste or bring back a technique.

Covers: map:spyder_dojo1, action:dojo_method, action:change_taste
Depends on: STORY-0238, STORY-0241, STORY-0244, STORY-0246, STORY-0258, STORY-0259, STORY-0260, STORY-0261, STORY-0400
Touches: src/game/event/actions/stubs.ts

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_dojo1`

- Our map is a placeholder: 348 tiles differ from upstream's 24x12 map, and 0 of 48 events match. STORY-0238 replaces it.
- Doors to: dojo2, flower_city.
- Sets: `dojo_notech`, `dojo_stage`, `fufirsttime`, `potion_xiang`, `student1_yn`, `student2_yn`, `tasteful_zhu`, `which_taste`, `xiang_potion_choice`, `xiang_yn`, `xiangfirsttime`, `yinfirsttime`, `zhu_taste_choice`, `zhu_taste_done`, `zhu_yn`, `zhufirsttime`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_dojo1.yaml
- tuxemon/event/actions/dojo_method.py
- tuxemon/event/actions/change_taste.py
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_dojo1.json`, `public/assets/events/spyder_dojo1.yaml`
- `src/game/event/actions/stubs.ts`

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_dojo1`
- `baseline/event/dojo-undo-morph`
- `baseline/event/dojo-taste`
- `baseline/event/dojo-relearn`

## Out of scope

- The fights upstairs.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Each service with enough money, too little, no fitting monster, and backing out. Money and party match upstream every time.
- [ ] The four boards can be read. The thin walls in front of them hold.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
