# STORY-0242: monsters-and-encounters-from-upstream

## Description

Wild monsters are partly made up: Route 1 has three rows where upstream has six with day and night, and nine of 18 campaign tables differ, seven are missing. Of 261 monsters that can be fought, met or evolved into, 15 are missing and 27 differ in moves, types or catch rate. Generate both from upstream.

Covers: monsters:*, encounters:*, action:random_encounter, action:add_monster
Depends on: none
Touches: src/game/data/monsters.ts, src/game/data/encounters.ts, src/game/model/Monster.ts, src/game/event/actions/randomEncounter.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/monster
- db/shape/shapes.yaml
- db/encounter/spyder_*.yaml
- tuxemon/event/actions/random_encounter.py
- tuxemon/event/actions/add_monster.py

## Our files

- `src/game/data/monsters.ts`
- `src/game/data/encounters.ts`
- `src/game/model/Monster.ts`
- `src/game/event/actions/randomEncounter.ts`

## What to build

- A script that writes monster records and encounter tables. Keep our way of naming techniques, or change it once, everywhere.
- Evolution data keeps upstream's cause (level, item, gender, bond and so on). We guess a level for item evolutions today.
- Chance per step follows upstream's second argument (`random_encounter spyder_route1,11`), its formula and the shared step rules.
- Held items on wild monsters are kept as data.
- Leave `struggle`, which upstream gives every monster as a last resort, to STORY-0268.

## Baselines to capture

- `baseline/monster/rockitten`
- `baseline/monster/budaye`
- `baseline/monster/squabbit`
- `baseline/mechanic/random-encounters`

## Out of scope

- Technique data (0267). The evolution screen (0258).

## Acceptance Criteria

- [x] The inventory shows monsters and encounter tables as `matches`.
- [x] A test rolls Route 1 a few thousand times by day and by night and gets upstream's species, levels and shares.
- [x] Walking 500 grass tiles on Route 1 starts about as many battles as upstream's formula predicts.
- [x] Old saves with monsters load.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
