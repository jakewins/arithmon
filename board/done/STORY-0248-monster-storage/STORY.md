# STORY-0248: monster-storage

## Description

The PC in the bedroom says one line. Upstream's PC stores monsters and items, and a seventh monster goes there by itself. Later maps create and hide extra boxes for quarantined monsters.

Covers: screen:monster-storage, action:access_pc, action:create_kennel, action:set_kennel_visible, condition:kennel, condition:has_kennel
Depends on: none
Touches: src/game/session.ts, src/game/save.ts, src/game/scenes/StorageScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/states/pc.py
- tuxemon/states/pc_kennel.py
- tuxemon/states/pc_locker.py
- tuxemon/boxes.py
- tuxemon/event/conditions/kennel.py
- tuxemon/event/conditions/has_kennel.py
- maps/spyder.yaml (the quarantine box)

## Our files

- `src/game/session.ts`
- `src/game/save.ts`
- `src/game/scenes/StorageScene.ts` (new)

## What to build

- A storage screen with boxes for monsters and items: put in, take out, move, release.
- A caught or given monster goes to the box "Kennel" (shown as SHELTER) when the party has six. For the 31st monster the full box is renamed and a new one is made (`baseline/mechanic/full-party`, B8).
- `create_kennel`, `set_kennel_visible` and `kennel` with exist, visible and hidden.

## Baselines to capture

- `baseline/ui/pc`
- `baseline/ui/monster-storage`
- `baseline/ui/item-storage`
- `baseline/mechanic/full-party`

## Out of scope

- Quarantine rules (0281). Sending monsters to other players.

## Acceptance Criteria

- [x] Catch a seventh monster, find it in the bedroom PC, put another away and pick it up (upstream has no swap), save and reload.
- [x] The last monster able to fight cannot be put away.
- [x] A box that is not visible is not listed, and its monsters are still saved.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
