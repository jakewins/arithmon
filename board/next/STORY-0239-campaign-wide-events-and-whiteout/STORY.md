# STORY-0239: campaign-wide-events-and-whiteout

## Description

Upstream loads `maps/spyder.yaml` next to every campaign map. We never load it. It checks for evolution, counts steps, sends a beaten player to the last stored place, sets day and night, and runs surfing and quarantine. This story loads the file and makes losing a battle work. Later stories fill in the rest.

Covers: mechanic:campaign-events, mechanic:whiteout, shared:maps/spyder.yaml, action:set_party_status, action:teleport_faint, action:set_teleport_faint, condition:current_state, condition:check_char_parameter, action:info
Depends on: STORY-0237, STORY-0400
Touches: src/game/scenes/OverworldScene.ts, src/game/event/engine.ts, src/game/session.ts, src/game/data/maps.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder.yaml
- tuxemon/event/actions/set_party_status.py
- tuxemon/event/actions/teleport_faint.py
- tuxemon/event/conditions/current_state.py

## Our files

- `src/game/scenes/OverworldScene.ts`
- `src/game/event/engine.ts`
- `src/game/session.ts`
- `src/game/data/maps.ts`

## What to build

- Copy `spyder.yaml` as it is and load it on each map whose `scenario` property is `spyder`.
- `set_party_status` records the party's missing HP in `party_lost_hp`, and nothing else. It counts while the battle menu or the main menu is on top.
- Losing every monster takes the player to the place `set_teleport_faint` stored, with the party healed the way upstream does it: at once, or in a clinic only by the nurse.
- `info` sets `info_level` and the other names upstream sets. The campaign uses only `info_level`.
- `current_state` knows WorldState, MainCombatMenuState, WorldMenuState and TeleporterState, also joined with a colon.

- After a lost trainer battle nothing of the victory happens: no reward, no story mark, no scene. Upstream's events run on during the fade and give them (`baseline/event/whiteout`). That is plainly a fault, so we don't copy it. The trainer can be fought again.

## Baselines to capture

- `baseline/event/whiteout`
- `baseline/mechanic/campaign-wide-events`

## Out of scope

- Day and night (0240), step counting (0246), bills (0262), evolution (0258), quarantine (0281), surfing (0307).

## Acceptance Criteria

- [ ] Deferred from STORY-0241: fact B8 of `baseline/npc/spyder_route2_roddick` passes. After losing to him the player is moved away and he says nothing.
- [ ] A lost battle never leaves the player hidden, locked, or in the middle of a scene, also when no faint point is set. Today `triggerWhiteout()` then only heals.
- [ ] Lose to Billie in Paper Town and to a wild monster on Route 1. Both times the player wakes where upstream puts them and can walk on.
- [ ] The campaign file's events run after a map change and after loading a save.
- [ ] No event from the file logs an unknown name except those owned by later stories. The story journal lists them with their story.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
