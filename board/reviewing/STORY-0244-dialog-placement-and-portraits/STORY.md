# STORY-0244: dialog-placement-and-portraits

## Description

Upstream's `translated_dialog` can show a speaker's portrait and can sit at the top, centre or a corner. The two flashback speakers in the rival's house take turns at the bottom left and bottom right. Ours has one box at the bottom and ignores those arguments.

Covers: action:translated_dialog, action:translated_dialog_choice, screen:dialog, screen:choice-menu
Depends on: none
Touches: src/game/event/ui/dialogBox.ts, src/game/event/actions/translatedDialog.ts, src/game/event/actions/translatedDialogChoice.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/translated_dialog.py
- tuxemon/states/dialog_state.py
- tuxemon/states/choice_state.py

## Our files

- `src/game/event/ui/dialogBox.ts`
- `src/game/event/actions/translatedDialog.ts`
- `src/game/event/actions/translatedDialogChoice.ts`

## What to build

- Arguments in upstream's order: key, avatar, place, horizontal and vertical text placing, style.
- The same places for `char_talk` and choice menus where upstream allows them.
- Fix the 12 campaign lines whose text differs from or is missing in our `en_US.po`. INVENTORY.md lists them under Totals.

## Deliberate differences from upstream

- **No text is lost.** Upstream cuts off what does not fit in the box (B14 in `baseline/ui/dialog-box`). Ours goes on to another page, in `translated_dialog` and `char_talk`. Pages break between lines. A page that fits looks as upstream's. The coordinator decided this.

## Baselines to capture

- `baseline/ui/dialog-box`
- `baseline/ui/choice-menu`

## Out of scope

- Other languages.

## Acceptance Criteria

- [ ] Deferred from STORY-0247: in the daycare flashback and the bedroom advert the dialog box has upstream's size and place, and covers no character or picture that upstream shows.
- [x] `spyder_timber_cafe_flashback1,,bottomright` and a dialog with a portrait match upstream in place, size and text breaks.
- [x] Long text pages as upstream does, and `\n` in a line starts a new page or line as upstream does.
- [x] The inventory reports no missing and no differing campaign lines.
- [x] No campaign line loses text, with the longest names. Text that needs more than four lines goes on to another page.
- [x] Nothing that should be above an open dialog is below it, and the dialog goes away with its scene.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
