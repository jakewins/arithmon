# STORY-0258: evolution-screen-and-morph-items

## Description

Monsters change at once, without a screen, and we guess a level for monsters that need an item. All five first monsters need one: budaye becomes a bamboon with a lucky bamboo or wood booster.

Covers: action:evolution, condition:check_evolution, screen:evolution, condition:check_party_parameter
Depends on: STORY-0239, STORY-0242, STORY-0257
Touches: src/game/scenes/EvolutionScene.ts, src/game/scenes/BagScene.ts, src/game/model/Monster.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder.yaml (Evolution all)
- tuxemon/event/actions/evolution.py
- tuxemon/states/evolution.py
- tuxemon/states/transition_evolution.py
- db/item (category morph)

## Our files

- `src/game/scenes/EvolutionScene.ts` (new)
- `src/game/scenes/BagScene.ts`
- `src/game/model/Monster.ts`

## What to build

- The campaign file is loaded since STORY-0239, but `WAITING_EVENTS` in `src/game/event/campaignEvents.ts` holds back this story's events. Take its lines out.
- Offer an evolution when upstream does, with its question and animation, and let the player refuse.
- All causes the campaign's monsters use: level, item, gender, bond, tastes, stats, steps, technique and party.
- Morph items in the bag start it.

## Baselines to capture

- `baseline/ui/evolution`
- `baseline/monster/rockitten-to-rockat`
- `baseline/item/lucky_bamboo`

## Out of scope

- Undoing an evolution at the dojo (0291).

## Acceptance Criteria

- [x] Deferred from STORY-0257: the inventory shows every item whose effect this story builds as `matches`.
- [x] A rockitten reaching level 24 is asked, can refuse, and is asked again as upstream does.
- [x] A budaye at level 30 without an item does not evolve. With a lucky bamboo it becomes a bamboon.
- [x] Health, techniques, name and bond carry over by upstream's rules.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
