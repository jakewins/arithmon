# STORY-0246: bond-gender-and-step-counting

## Description

Upstream's monsters have a gender and a bond with their trainer. Rival parties, trades and Ruff set them with `set_monster_attribute`, which only logs here. The friendship scroll from Paper Town is meant to count 1000 steps and then raise the bond, but our step tracker is a stub. Upstream's own counter is broken: steps left and up count backwards, entering a map counts, and it stops after a load (`baseline/mechanic/bond`). Build what is meant.

A bond also rises by 3 for a beaten opponent and, with the scroll, falls by 10 when the monster faints. Fuzzlet and Dollfin evolve by bond, Vivipere by gender.

Covers: mechanic:taste-and-gender, action:set_monster_attribute, action:modify_monster_bond, action:add_step_tracker, action:remove_step_tracker, condition:step_tracker
Depends on: STORY-0239, STORY-0242
Touches: src/game/model/Monster.ts, src/game/session.ts, src/game/save.ts, src/game/event/actions/stubs.ts, src/game/scenes/MonsterInfoScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder.yaml (steps_bonding)
- tuxemon/event/actions/set_monster_attribute.py
- tuxemon/event/actions/modify_monster_bond.py
- tuxemon/event/actions/add_step_tracker.py
- tuxemon/monster/bond.py
- tuxemon/combat/reward_system.py
- ../config_monster.yaml
- db/taste

## Our files

- `src/game/model/Monster.ts`
- `src/game/session.ts`
- `src/game/save.ts`
- `src/game/event/actions/stubs.ts`
- `src/game/scenes/MonsterInfoScene.ts`

## What to build

- The campaign file is loaded since STORY-0239, but `WAITING_EVENTS` in `src/game/event/campaignEvents.ts` holds back this story's events. Take its lines out.
- Give each monster a gender by upstream's weights, a bond value and a warm and cold taste, and save them.
- Show gender, tastes and bond on the monster's page where upstream does.
- Show gender in the party, and the bond bars on the party page of the player's card (`baseline/ui/party`,
  `player-card` B10).
- Show the distance walked on the player's card, and that of each monster on its party page, the one that walked most
  first (`player-card` B5, B9).
- Give each monster its own height and weight, save them, and show them on its page (`baseline/ui/monster-info`, B9).
- Count steps by tile, in every direction, and save the count.
- Apply taste to stats by upstream's rule.

## Baselines to capture

- `baseline/mechanic/bond`
- `baseline/mechanic/taste`
- `baseline/ui/monster-info`

## Out of scope

- Changing a taste at the dojo (0291).

## Acceptance Criteria

- [ ] With the scroll, 1000 steps raise the party's bond once, and counting starts again.
- [ ] Billie's first monster is male, as the event asks. On Route 2 the first is male and the other two female (`baseline/battle/spyder_billie-route2`, B4).
- [ ] Tests compare a monster's stats with and without a taste to upstream's numbers.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
