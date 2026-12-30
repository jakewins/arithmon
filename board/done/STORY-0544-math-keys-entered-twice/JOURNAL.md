# STORY-0544 Journal

## 2026-12-30: Implemented

### Cause

Phaser keeps key events in one queue until the end of the frame (`KeyboardManager.postUpdate`). But each new event makes every scene go through the whole queue again (`KeyboardPlugin.update`). Phaser skips an event only if it is the same as the last one it handled. After "2 down, 2 up", the last one is "2 up", so when "9 down" comes in the same frame, "2 down" is sent again: "229". Releasing the 9 sends both again: "22929".

Typing speed alone does not cause it. It needs three key events in one frame, so a slow frame is enough. With 150 ms frames and real key input 10 ms apart, all six widgets gave wrong answers.

### Fix

`MathProblemScene` has the only key listener for all six widgets. It now remembers the event objects it has handled (`WeakSet`) and ignores one that comes again. Repeats from a held key are separate events, so they still count.

### Evidence

`qa/math-keys.ts` (kept) sends the same keys to every widget in three ways and compares the submitted answers: all in one frame, one event per frame, and real keys with 150 ms frames.

- Old code: 18 of 27 wrong. All 9 cases with one event per frame are right, held key included.
- New code: 27 of 27 right, two runs.
- Phaser drops a repeat with the same timestamp as the one before. That is as before and needs repeats under 0.1 ms apart. Two presses with one timestamp both count.

It is a browser script and not a unit test because the fault is in Phaser's own delivery, and Phaser does not export its keyboard modules. `scripts/land` does not run it.

### Other scenes

Same fault, not fixed here:

- `rename_player` (`src/game/event/actions/renamePlayer.ts`), the name entry: "Sam" typed in one frame gives "SSaSaSamSam" (`qa/local/0544-rename.ts`).

Same kind of listener, no visible fault: `OverworldScene` and `CutsceneScene`. Space and Z only set a flag. Escape, P, C and V pause the scene or set `inCombat`, which stops a second start. Tried Escape, P, V and Space with a second key in one frame: one start each. C started nothing in that test, because the map has no encounters, so C is from reading the code.

All other scenes and choice menus poll `addKey` keys once per frame, so a repeat cannot count twice. They have the opposite fault: a tap that starts and ends inside one frame is lost. Seen in `PauseMenuScene` (`qa/local/0544-other-scenes.ts`). From reading, the same goes for Title, Shop, Bag, Party, Journal, MonsterInfo, LevelUpPopup, Combat, `translated_dialog_choice` and `choice_monster`.

## 2026-12-30: Review: PASS

Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

- **Cause confirmed** in Phaser 4.0.0: `KeyboardManager` pushes each event to `queue` and calls every scene at once, `KeyboardPlugin.update` goes through the whole queue, the only guard compares with the last event, and `queue` is cleared at `POST_STEP`.
- **No press lost.** The fix compares event objects, so a second press or a repeat is always new. The listener and its set are made again for each problem.
- **Own typing test**, `typing.ts`: 60 random key plans over the six widgets, sent three ways, with doubled keys, held keys, two keys down together, Backspace, Tab and early Enter. The expected answers come from a separate model of each widget.

| Sent | Old code, wrong | New code, wrong |
| --- | --- | --- |
| real keys, normal frames | 2 of 60 | 0 of 60 |
| real keys, 140 ms frames | 53 of 60 | 0 of 60 |
| all in one frame | 54 of 60 | 0 of 60 |

- **Recharge in combat**, `combat.ts`, real keys from the menu to the answer: 20 of 20 right on the new code, and Dark Power is full or empty as it should be. On the old code slow frames gave answers such as 9333 for 3.
- `qa/math-keys.ts`: passes on the new code, 18 of 27 wrong on the old.

Found, also on the old code, not fixed here: if the key that picks RECHARGE is held down, its repeats answer a radio problem at once, mostly wrong. STORY-0404 has this rule for other screens but does not name the math screen.
