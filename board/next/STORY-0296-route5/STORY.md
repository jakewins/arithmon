# STORY-0296: route5

## Description

Goliath, level 35, blocks the way out of Flower City. Behind him are five more trainers and a nurse.

Covers: map:spyder_route5
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_route5`

- Our map is a placeholder: 2061 tiles differ from upstream's 40x20 map, and 1 of 48 events match. STORY-0238 replaces it.
- Doors to: flower_city, timber_town.
- Trainers: `spyder_route5_sara` (capiti:20 capiti:20); `spyder_route5_goliath` (spighter:35); `spyder_route5_edith` (aardart:20 aardart:20); `spyder_route5_hunter` (elowind:18 elofly:16 elofly:16); `spyder_route5_cleo` (memnomnom:20 memnomnom:20 memnomnom:20 memnomnom:20); `spyder_route5_tryphaena` (miaownolith:24 criniotherme:22 miaownolith:24 criniotherme:22).
- Wild monsters from: `db/encounter/spyder_route5.yaml`.

## Old saves

STORY-0294 moves old saves on Route 5 and in Timber Town with its centre, Scoop, cafe and house to Flower City's clinic, unless the player has beaten Tru or came by boat (`leaveNimrod` in `rescue.ts`).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_route5.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_route5.json`, `public/assets/events/spyder_route5.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_route5`, before and after beating: `spyder_route5_goliath`

## Baselines to capture

- `baseline/map/spyder_route5`
- `baseline/battle/spyder_route5_goliath`

## Out of scope

- Timber Town.

## Decisions needed from the coordinator

From the baselines.

1. **For the user, the picture**: Route 5 is a graveyard, dozens of gravestones between grass and flowers (`baseline/map/spyder_route5` B1, map.png). No text speaks of the dead; Lexia calls it a park. Recommendation: keep upstream's map, and show the picture to the user.
2. **Goliath is a wall at level 35**, right after Tru's 20 to 25, with one monster only, and the free nurse is behind (`baseline/battle/spyder_route5_goliath` B3, B5). Recommendation: keep. One can turn back at the door and heal in the city, and a loss costs nothing.
3. **Words**: "Well, might makes right" (Tryphaena) and a joke about eating ants (Edith). Recommendation: keep.

What a builder should know: the list of trainers above names some teams twice, because there is one event for the sight and one for speaking. Each has them once (B1 of the battle). The state after Goliath can't be exported by a variable; the win frees one tile, (35,5). Upstream's game crashes when a monster that gave Lifeleech faints first, as Dracune did here; ours has a rule for it, so test that once with Dracune. Hunter wanders over the whole map, so a check by coordinates has to look for them.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Goliath leaves after he was beaten and the way stays open.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
