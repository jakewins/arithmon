# STORY-0404: keys-counted-once-everywhere

## Description

STORY-0544 fixed the math screen, where keys that arrive within one slow frame were handled more than once. It found three related faults:

- **Name entry (`rename_player`) repeats letters.** "Sam" typed in one frame gives "SSaSaSamSam". Same cause: Phaser goes through its whole key queue again for each new event.
- **A held key answers a math problem.** If the key that chose RECHARGE is still down when the problem opens, its repeats answer it. A radio problem is answered at once, usually wrong, which puts the skill back to the start.
- **Menus lose quick taps.** Scenes that look at keys once per frame miss a tap that starts and ends within one frame. Seen in the pause menu. From reading the code, the same goes for title, shop, bag, party, journal, monster info, level-up, combat and the choice menus.

Checked in STORY-0237 with a page that hangs for 150 to 500 ms: dialogs and event choices do not count a press twice, on `main` or after it. Two fast presses within the hang count as one.

From the reviews of STORY-0244 and STORY-0235: a press while the map fades out can still start an event, and the new map then drops it half done. Checked with an event of variable, text, variable: only the first variable was set. Upstream does the same, so this is no fault to fix here without a decision. It can only happen in the 0.3 s of the fade: a slow load does not make it longer.

Depends on: 0544, 0237, 0243, 0244, 0257 (they change several of these files)
Touches: src/game/event/actions/renamePlayer.ts, src/game/scenes/*.ts, src/game/scenes/math/*.ts, src/game/event/ui/

## What to build

- One small shared way to read keys, used by the scenes and menus above, that counts each press once and loses none.
- Keep today's behaviour for held keys, and for a key still held when a screen opens: it must not also press something on the new screen.

## Out of scope

- Walking (0400). Remapping keys.

## Acceptance Criteria

- [x] At normal and at slow frame rates, each press counts exactly once in name entry and in every menu listed. A check in the running game covers each one, and fails on the old code. (Shop, name entry, Tuxepedia, party pages and monster info counted right on `main` already, so nothing fails there: see the journal.)
- [x] A key still held from choosing RECHARGE does not answer the problem, for every widget. It works again after it is released and pressed.
- [x] ENTER closes the monster info page, as upstream's confirm key does (`baseline/ui/monster-info`, B7). Today only SPACE, ESC, X, B and BACKSPACE do.
- [x] Opening and closing screens quickly never triggers a choice the player did not make, above all in shops, saving and battles.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
