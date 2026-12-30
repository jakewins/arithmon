# STORY-0273: scripted-wild-battles-and-dice

## Description

Drokoro, volcoli, the kernel and Scoop's runaway animals are wild monsters an event starts. A gardener is meant to give a random present once a day. The actions for this do not exist.

In upstream the gardener never gives anything: `cooldown_days` starts the wait whenever it is tested, which is at every
frame, so the wait has always begun before the player talks (`baseline/mechanic/scripted-wild-battle`, B15 to B17).
Ours gives it: see "Decided by the coordinator".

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

- `wild_encounter drokoro,50,3,,cave` with experience and money factors, colour and held item. Upstream reads
  the background (`cave`) but does not use it: the battle has the background of the map (B10). The money factor changes
  nothing either (B5).
- The event goes on after the battle, whether won, caught, lost or fled, as upstream does. So Drokoro and Volcoli are
  gone for good after running away (B6).

## Baselines to capture

- `baseline/mechanic/scripted-wild-battle`

## Decided by the coordinator

Where upstream has a fault or leaves a choice, we do this:

- **The gardener gives the present, as upstream's own data intends.** The wait starts when the gift is given, not when
  `cooldown_days` is tested. So the egg that needs `luckgiveegg:9` can come too. (`baseline/mechanic/scripted-wild-battle` B15 to B17 and its fault)
- **Running from or losing to Drokoro and Volcoli removes them**, as upstream. (`baseline/mechanic/scripted-wild-battle` B6)
- **With a fainted team no battle starts and Drokoro stays**: his variable is not set. Upstream removes him without a
  fight. (`baseline/mechanic/scripted-wild-battle` B8)
- **Kernel can't be fought again after he is done** (`kernelquest:done`). Upstream allows it. (`baseline/mechanic/scripted-wild-battle`, faults)

## Out of scope

- The maps that use them.

## Acceptance Criteria

- [x] Tests for each action with fixed dice and a fixed clock.
- [ ] Catching, beating and running from a scripted monster each leave the variables as upstream does.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
