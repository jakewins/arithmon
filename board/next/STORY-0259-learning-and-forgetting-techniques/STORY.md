# STORY-0259: learning-and-forgetting-techniques

## Description

Upstream's monsters know at most four techniques. When a fifth is due, the campaign file asks which one to drop. Technique machines teach outside of levels. `get_pending_moves` and `add_tech` do not exist here.

Covers: action:get_pending_moves, action:remove_tech, action:add_tech, condition:check_max_tech
Depends on: STORY-0239, STORY-0242, STORY-0257
Touches: src/game/model/Monster.ts, src/game/scenes/BagScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder.yaml (Check Max Moves)
- tuxemon/event/actions/get_pending_moves.py
- tuxemon/event/actions/add_tech.py
- tuxemon/states/monster_moves.py
- db/item/tm_*.yaml

## Our files

- `src/game/model/Monster.ts`
- `src/game/scenes/BagScene.ts`

## What to build

- The campaign file is loaded since STORY-0239, but `WAITING_EVENTS` in `src/game/event/campaignEvents.ts` holds back this story's events. Take its lines out.
- The question which technique to drop, after a battle.
- Technique machines check who may learn, by the item's conditions.
- `add_tech iid_slot_0,peregrine` gives a trainer's monster a technique, by the names `get_party_monster` stores (STORY-0277).

## Baselines to capture

- `baseline/ui/learn-technique`
- `baseline/item/tm_avalanche`

## Out of scope

- What the techniques do (0267 to 0270).

## Acceptance Criteria

- [ ] Deferred from STORY-0257: the inventory shows every item whose effect this story builds as `matches`.
- [ ] A monster due a fifth technique asks, and either answer sticks after a save.
- [ ] `tm_avalanche` works on the monsters upstream allows and is refused for the others.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
