# STORY-0247: player-look-and-camera-in-scenes

## Description

Flashbacks hide the player, tint the screen and move the camera. `set_template` changes our session but not the sprite on screen, and does not know `invisible` or `default`. `set_bubble` draws text in place of upstream's bubble picture.

Covers: action:set_template, action:set_bubble, action:camera_position, action:change_bg, action:change_bg_char, action:change_bg_monster, action:screen_transition, action:wait, condition:char_sprite
Depends on: none
Touches: src/game/event/actions/setTemplate.ts, src/game/event/actions/setBubble.ts, src/game/event/actions/changeBg.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/set_template.py
- tuxemon/event/actions/set_bubble.py
- tuxemon/event/actions/camera_position.py
- tuxemon/event/actions/change_bg.py

## Our files

- `src/game/event/actions/setTemplate.ts`
- `src/game/event/actions/setBubble.ts`
- `src/game/event/actions/changeBg.ts`

## What to build

- Change the sprite at once. `invisible` hides the player and `default` brings back the look chosen at the start.
- Without arguments, `set_bubble` and `camera_position` go back to normal.
- Use upstream's bubble pictures.

## Baselines to capture

- `baseline/mechanic/flashback`
- `baseline/ui/bubbles`

## Out of scope

- The flashbacks on later maps.

## Acceptance Criteria

- [x] The first flashback in the rival's house matches upstream from start to end, and the player is visible after it.
- [x] Saving is not possible, or is safe, while the player is hidden.
- [x] The bedroom advert's pictures match upstream's order and size.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Coordinator notes

- Lands after STORY-0241. On top of it, `changeBgChar.ts` must use `getNpc(slug)?.combatSheet`; test with the real picture.
- Accepted difference: Billie and Granny Piper may take another route than upstream if it is as short and on open tiles. Upstream's choice comes from Python's set order. Where they stand at the end must match.
- Deferred: dialog size and place to STORY-0244. Maps narrower than the screen should be centred: STORY-0400 if it covers it, otherwise a new story.
- Accepted difference: a bubble goes away with its character after `remove_npc` (bubbles B8). Upstream leaves it on the screen, and the baseline calls that a fault.
- Deferred: the TV scene after the package scene (flashback B19) matches upstream when STORY-0237 is on `main`.
