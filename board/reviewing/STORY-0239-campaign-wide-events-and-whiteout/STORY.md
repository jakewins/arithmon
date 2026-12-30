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

## Already there

STORY-0249 built the rule of the file's event "Teleport Faint" in `src/game/event/whiteout.ts`, with
`src/__tests__/whiteout.test.ts` and `qa/lost-battles-test.ts`. When the file is loaded, let its event take over and remove
the rule, or the whiteout comes twice. Keep these points:

- `OverworldScene.update` tests the rule before the events run. If the file's event starts beside the others, a lost event
  without a lock runs its next action first: Roddick talks, and Billie on Route 2 counts as beaten.
- That order also keeps rewards from a lost battle. It cannot under a lock, where the event goes on: Beaverbrook in the radio
  tower. No event ported so far gives anything there, and a test in `whiteout.test.ts` fails if a new one does. This story
  decides how such an event stops. Billie's first fight must still go on after a loss.
- The party is healed at once, health and statuses, also in a clinic. Upstream leaves that to the nurse in a clinic.
- Without a stored place the player wakes in `spyder_bedroom` at (3,4), the place that the first fight stores.
- There is no whiteout in a clinic, as in the file.

## Baselines to capture

- `baseline/event/whiteout`
- `baseline/mechanic/campaign-wide-events`

## Out of scope

- Day and night (0240), step counting (0246), bills (0262), evolution (0258), quarantine (0281), surfing (0307).

## Acceptance Criteria

- [x] Deferred from STORY-0241: fact B8 of `baseline/npc/spyder_route2_roddick` passes. After losing to him the player is moved away and he says nothing.
- [x] A lost battle never leaves the player hidden, locked, or in the middle of a scene, also when no faint point is set.
- [x] Lose to Billie in Paper Town and to a wild monster on Route 1. Both times the player wakes where upstream puts them and can walk on.
- [x] The campaign file's events run after a map change and after loading a save.
- [x] No event from the file logs an unknown name except those owned by later stories. The story journal lists them with their story.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
