# STORY-0261: choose-a-monster-and-trade

## Description

The campaign has eight monster trades, and the dojo and the shady guest ask the player to pick one. `get_player_monster` always takes the first in the party. `trading` does not exist.

Covers: screen:monster-picker, screen:trading, action:get_player_monster, action:remove_monster, action:trading, condition:has_monster
Depends on: STORY-0242
Touches: src/game/scenes/PartyScreen.ts, src/game/event/actions/getPlayerMonster.ts, src/game/event/actions/removeMonster.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/get_player_monster.py
- tuxemon/event/actions/trading.py
- tuxemon/event/actions/remove_monster.py
- tuxemon/states/transition_trading.py

## Our files

- `src/game/scenes/PartyScreen.ts`
- `src/game/event/actions/getPlayerMonster.ts`
- `src/game/event/actions/removeMonster.ts`

## What to build

- Open the party as a picker, with upstream's filters (`budaye,slug,budaye` and `dojo_stage,evolution_stage,stage1`).
- Upstream's answer when the player backs out.
- `trading` swaps the monster, keeps the level by upstream's rule and marks it as traded.

## Baselines to capture

- `baseline/ui/monster-picker`
- `baseline/mechanic/trading`

## Out of scope

- The traders on the maps.

## Acceptance Criteria

- [ ] Trade a budaye when the party holds two of them, and keep the other.
- [ ] Backing out leaves the party and the story variables as upstream does.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
