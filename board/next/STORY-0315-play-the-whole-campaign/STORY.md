# STORY-0315: play-the-whole-campaign

## Description

Every part has passed on its own. Play the campaign from a new game to the radio announcement, the kernel and Midas, in the order of WALKTHROUGH.md, without the debug bridge's shortcuts for story variables.

Covers: mechanic:campaign-events
Depends on: STORY-0251, STORY-0252, STORY-0253, STORY-0254, STORY-0255, STORY-0256, STORY-0263, STORY-0266, STORY-0271, STORY-0272, STORY-0274, STORY-0278, STORY-0280, STORY-0284, STORY-0285, STORY-0286, STORY-0288, STORY-0289, STORY-0290, STORY-0292, STORY-0294, STORY-0296, STORY-0297, STORY-0300, STORY-0301, STORY-0302, STORY-0303, STORY-0306, STORY-0309, STORY-0310, STORY-0312, STORY-0313, STORY-0314
Touches: none

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- all of the campaign's maps

## Our files

- see the sources of the stories this depends on

## What to build

- A script that walks the main path, wins its battles quickly, and checks each gate's variable before and after.
- Save and reload at the end of each stage.

## Baselines to capture

- `baseline/event/campaign-main-path`

## Out of scope

- Side trips, which their own stories have tested.

## Acceptance Criteria

- [ ] The script reaches the end on a new game with each of the five first monsters.
- [ ] No error or unknown name is logged on the way.
- [ ] `npx tsx scripts/campaign/coverage.ts` reports no problem, and the inventory has no `missing` left without a reason in a journal.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
