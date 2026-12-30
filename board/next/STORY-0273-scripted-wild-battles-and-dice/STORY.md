# STORY-0273: scripted-wild-battles-and-dice

## Description

Drokoro, volcoli, the kernel and Scoop's runaway animals are wild monsters an event starts. A gardener gives a random present once a day. The actions for this do not exist.

Covers: action:wild_encounter, action:random_integer, action:set_random_variable, condition:cooldown_days
Depends on: STORY-0237, STORY-0249
Touches: src/game/event/actions/randomEncounter.ts, src/game/session.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/wild_encounter.py
- tuxemon/event/actions/random_integer.py
- tuxemon/event/actions/set_random_variable.py
- tuxemon/event/conditions/cooldown_days.py

## Our files

- `src/game/event/actions/randomEncounter.ts`
- `src/game/session.ts`

## What to build

- `wild_encounter drokoro,50,3,,cave` with experience and money factors, colour, held item and background.
- The event goes on after the battle, whether won, caught, lost or fled, as upstream does.

## Baselines to capture

- `baseline/mechanic/scripted-wild-battle`

## Out of scope

- The maps that use them.

## Acceptance Criteria

- [ ] Tests for each action with fixed dice and a fixed clock.
- [ ] Catching, beating and running from a scripted monster each leave the variables as upstream does.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
