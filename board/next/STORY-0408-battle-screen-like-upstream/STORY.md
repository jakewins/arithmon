# STORY-0408: battle-screen-like-upstream

## Description

STORY-0249 brought the rules, the order, the texts and their reading times of a battle in line with upstream. The picture is still our own. This story is the second half: what the battle and the level-up screen look like.

Covers: screen:combat, screen:level-up
Depends on: STORY-0249
Touches: src/game/scenes/CombatScene.ts, src/game/scenes/LevelUpPopupScene.ts, src/game/ui/textStyle.ts

## Upstream sources

- `upstream/mods/tuxemon/` : `gfx/ui/combat`, combat_layouts.yaml
- `upstream/tuxemon/states/combat_animations.py`, `combat_menus.py`, `level_up.py`

## Seen so far

Compare `baseline/battle/wild-route1`, `baseline/battle/battle-flow/swap_menu.png` and `baseline/mechanic/experience/levels.png` with ours at the same moment.

- Health bars: upstream has a frame and a red rest. Ours is thinner and shorter, and turns yellow and red.
- No experience bar. The panel has the label XP and an empty strip.
- A wild monster has no party icons upstream. Ours shows six places. A trainer's icons go from right to left.
- A fainted monster and its panel leave the screen upstream. Ours stay.
- The player is not in the picture. Upstream shows them from behind, in the look chosen at the start: `baseline/event/new-game` B6, battle-*.png (moved here from STORY-0251).
- Box borders, fonts and the text animation (upstream types 50 letters a second).
- The level-up box is wider and white, with centred lines, and does not darken the battle.
- TUXEMON opens the full party screen upstream (swap_party.png). Ours is a list in the small box: with more than four monsters it runs off the screen. Long names run off the right edge too (`npx tsx qa/screens.ts battle`, step `line-2`).
- With four techniques the last name touches the lower edge of the list, and RECHARGE comes after it.

Dark Power, its marks and RECHARGE stay as they are.

## Baselines to capture

- `baseline/ui/battle-screen`
- `baseline/event/new-game` B6 is there already.

## Acceptance Criteria

- [ ] Side by side with upstream at the same moment: opening, menu, techniques, hit, faint, experience, level-up, swap and the end. What still differs is written down with a reason.
- [ ] Each of the six looks gives upstream's picture of the player in battle: `baseline/event/new-game` B6. Moved here from STORY-0251.
- [ ] With the longest names and six monsters, no text overlaps or is cut off.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against `baseline/ui/battle-screen`.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/screens.ts <screen>` reports no fault on the screens of this story, and someone looked at its pictures. A new screen is added to it.
