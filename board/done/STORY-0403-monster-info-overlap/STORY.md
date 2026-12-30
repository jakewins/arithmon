# STORY-0403: monster-info-overlap

## Description

Reported by the user from the trash can scene in Paper Town. Confirmed on all five monsters there:

- The ID line runs into the top of the name.
- Nut's three-line description runs into "Evolution". Other long descriptions will too.
- The description and "Evolution" sit on the left border of the lower panel, and long lines touch the right one.

Depends on: 0242 (it changes names, types and evolutions)
Touches: src/game/scenes/MonsterInfoScene.ts

## Upstream sources

- `upstream/tuxemon/states/journal_info.py`

## Baselines to capture

- `baseline/ui/monster-info`, at scale 5: the five monsters above, and those with the longest name, longest description, two types and most evolutions.

## Acceptance Criteria

- [x] For all campaign monsters, no two texts overlap and none crosses a border. Checked in the running game by measuring the text, and by eye on the worst ten.
- [x] The layout matches upstream as far as our larger font allows. Differences are named.
- [x] The keys that close the screen work as before.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against the baseline above.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
