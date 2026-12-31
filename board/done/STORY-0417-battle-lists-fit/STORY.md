# STORY-0417: battle-lists-fit

## Description

`qa/screens.ts battle` found lists that run off the screen in a battle. TUXEMON showed the party in the small box: with more than four monsters some could not be seen, and long names ran off the right edge. The last of four techniques stood on the frame, and so did "Lv100" of the longest names. Split from STORY-0408, which keeps the rest of the picture.

- TUXEMON opens the full party, as upstream. It is the screen that events use to let the player choose a monster.
- The list of techniques is 3 pixels higher.
- The plate of a name gets wider if the name needs it.

Covers: screen:combat
Depends on: STORY-0402
Touches: src/game/scenes/CombatScene.ts, src/game/scenes/PickMonsterScene.ts, src/game/event/actions/getPlayerMonster.ts, qa/

## Upstream sources

- `upstream/tuxemon/states/combat_menus.py` (`open_swap_menu`, `open_item_menu`), `combat_state.py` (`ask_player_for_monster`), `monster_menu.py`
- `baseline/battle/battle-flow` B13 to B15, `baseline/ui/monster-picker` B1

## Ours by design

- In the party, confirm counts only 0.4 seconds after the last confirm, or after an arrow. Else a child who mashes the key swaps a monster and loses a turn. This also holds where an event asks for a monster.
- Upstream's plates do not grow. From source, not observed: it writes "Lv.100", which is wider still.

## Acceptance Criteria

- [x] TUXEMON shows all six monsters with their health. The cursor skips the monster in battle and fainted ones. B goes back without a turn, but not after a faint.
- [x] A monster that is grabbed or stuck cannot be swapped: upstream's text shows over the party, and no turn is lost.
- [x] An item in a battle shows the full party too.
- [x] Four techniques and RECHARGE stand clear of the frame, and "Lv100" with the widest names stands inside the plate on both sides.
- [x] Holding or mashing a key swaps nobody. A swap costs one turn, and none after a faint.
- [x] `npx tsx qa/screens.ts battle` reports no fault with these steps in it, and someone looked at its pictures.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
