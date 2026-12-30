# STORY-0241: characters-from-upstream

## Description

431 characters appear in the campaign. Our registry was typed by hand: 197 of them lack lines or have the wrong picture. `char_talk` stays silent for a character without lines, so 191 trainers say nothing before a fight and 193 nothing after it. Generate the registry from upstream's files.

Covers: npcs:*, action:char_talk
Depends on: none
Touches: src/game/data/npcs.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/npc/spyder_*_npcs.yaml (several characters in each file)
- gfx/sprites/player
- sprites_obj
- tuxemon/event/actions/char_talk.py

## Our files

- `src/game/data/npcs.ts`

## What to build

- A script that writes the registry as data from `db/npc` for every campaign character: walking sprite, battle picture, default lines, name key.
- Copy the sprite sheets we lack, with their entries in `ATTRIBUTION.md`. Objects such as `spyder_boulder` have one frame.
- `char_talk` shows the `place` argument once STORY-0244 allows it.
- A character missing from the registry is an error in the log, not the player's own picture.

## Baselines to capture

- `baseline/npc/spyder_route2_roddick`
- `baseline/npc/spyder_flower_rockitten`

## Out of scope

- Wandering (0245). Characters of other campaigns.

## Acceptance Criteria

- [ ] The inventory shows every campaign character as `matches`.
- [ ] Roddick on Route 2 speaks before and after his fight, with upstream's words.
- [ ] Sprites load when a map needs them. The game's first load does not grow with 431 sheets.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
