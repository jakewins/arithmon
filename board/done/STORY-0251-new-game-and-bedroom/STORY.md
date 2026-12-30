# STORY-0251: new-game-and-bedroom

## Description

A new game: choose the campaign, a gender and a look, then wake in the bedroom, skip or watch Beaverbrook's advert, and go downstairs. The data matches upstream. Nobody has checked that it plays the same.

Covers: map:spyder_bedroom, shared:maps/start_tuxemon.yaml, screen:character-creation, action:set_char_attribute, action:set_variable, condition:variable_set
Depends on: STORY-0237, STORY-0243, STORY-0244, STORY-0247, STORY-0248, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_bedroom`

- The tiles are upstream's. Of 8 events, 8 match, 0 differ and 0 are missing.
- Doors to: downstairs, paper_scoop.
- Sets: `question_intro`, `spyder_intro`.
- Reads from elsewhere: `kernelquest`.
- Cutscenes: Spyder Intro.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/start_tuxemon.yaml
- maps/spyder_bedroom.tmx
- maps/spyder_bedroom.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_bedroom.json`, `public/assets/events/spyder_bedroom.yaml`

## Variable states to check for walkability

- None. While `spyder_intro` is not set the player cannot walk: the question covers the bedroom and both answers lead to the scoop (`baseline/map/spyder_bedroom` B15). The default state is enough.

## Baselines to capture

- `baseline/map/spyder_bedroom`
- `baseline/event/new-game`
- `baseline/event/bedroom-advert`

## Out of scope

- The xero and water campaigns.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Each gender and look gives upstream's sprite on the map. In battle: moved to STORY-0408.
- [x] Both answers to the skip question lead to the right next step, and the advert plays once.
- [x] Only the spyder campaign can be started.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
