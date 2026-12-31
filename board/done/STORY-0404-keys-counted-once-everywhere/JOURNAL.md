# Journal

## 2026-12-31: Implemented

Measured on `main` first, with real keys, at normal speed and with hangs of 150 to 500 ms.

### What was wrong

Other stories had fixed much of this one: most scenes read keys through `src/game/ui/keys.ts`, the name entry repeats no letters, and ENTER closes the monster page. Three faults were left:

1. **A held key answered the problem.** The key that chose RECHARGE answered radio, comparison and number line. The others were safe.
2. **A key chose from a menu that was not drawn yet.** In a hang, ENTER twice on a used slot overwrote the save, twice on FIGHT attacked, and three times in the bag used the potion.
3. **Windows opened late.** They take no keys for 0.2 seconds, as upstream. But they counted by Phaser's time, which runs behind when frames get slow all at once. With frames of 60 ms a question took 0.9 seconds, with 150 ms 2 seconds, and all taps in that time were lost.

### The intro that stayed at the question after MALE

A lost key, by fault 3. The script of that review sent one tap 0.4 seconds after the question came, and never again. With slow frames this happened in 11 of 11 games. The game never hung: more taps always went on (0 of 132 new games stuck: 58 mashed, 44 with hangs). A child would have pressed again. Now the question is open after 0.16 to 0.24 seconds.

### What changed

- `onKeyPress`: the repeats of a key that was down before the screen opened do not count.
- `ignoreKeysUntilDrawn(scene)`: a key counts only if it was pressed after the new menu was drawn. New screens and windows call it by themselves. `CombatScene.setMenuMode` and two places in the bag call it for menus within one scene.
- Windows, questions and dialogs open by the real time.

A tap in a hang on a menu that nobody has seen is lost on purpose. Several taps on a menu that is there all count.

### Before and after

Hangs of 150, 300 and 500 ms, and all frames slow (150 ms).

"Seen": each tap counts once, a held key counts once. "Unseen": ENTER before the menu is drawn chooses nothing, and the next ENTER works.

| Screen | Seen, before | Seen, after | Unseen, before | Unseen, after |
| --- | --- | --- | --- | --- |
| Radio, comparison, number line after RECHARGE (key held) | **answered by itself** | good |  |  |
| Other widgets after RECHARGE (key held) | good | good |  |  |
| Name entry | good | good | not measured | not measured |
| Pause menu | good | good | **opened an entry** | good |
| Title | not measured | good (new games) | **chose** | good |
| Save: list, and question on a used slot | good | good | **saved, overwrote** | good |
| Load | good | good | **loaded** | good |
| Party | good | good | **opened its menu** | good |
| Bag: USE, and on whom | good | good | **used the potion** | good |
| Battle: menu, techniques, bag | good | good | **chose, attacked** | good |
| Questions of events, choice of a monster | good; **open late in slow frames** | good | **chose** | good |
| Level-up | good | good | **closed** | good |
| Options | good at normal speed | good | **changed the sound** | good |
| Shop: list, number | good | good | good | good |
| Missions | good at normal speed | good | good | good |
| PC (its menu) | good | good | not measured | not measured |
| Tuxepedia, monster page (ENTER closes it) | good | good | not measured | not measured |
| Skills, player card, phone | good at normal speed | good | not measured | not measured |

### Checks

- `qa/menu-keys.ts` (35 seconds) is new. On the old code it fails at the first question, the three widgets and the pause menu, and then stops. The other screens failed on the old code with a throwaway script.
- The name entry has no check that fails on `main`: its fault was gone before. The new check would find it again.
- On the merged code with STORY-0267 and 0268, at normal speed and with hangs of 300 and 500 ms: a grey technique, a held swap and an item in lockdown are refused with their text, no turn is lost, and the next key counts once.
- `math-keys`, `title-screen-test`, `levelup-popup`, `shop-purchase-test`, `monster-info-viewer-test`, `pc-storage-test`, `combat-recharge-math` and a whole battle pass. 23 more new games: no tap lost, none stuck.

### Good to know

- **At normal speed quick taps still count, as upstream**: two taps on FIGHT 0.16 seconds apart attack, and three in the bag use the potion. Each menu was on the screen by then.
- `keys.test.ts` changed on purpose: a second press in the frame that opens a screen no longer goes to that screen.
- Merge: `CombatScene` has one new line at the start of `setMenuMode`, and the bag one in `openTargets` and one before `openConfirm`. A new menu within a scene needs `ignoreKeysUntilDrawn(this)` when it opens.
- Walking and the keys of the map did not change, except that TALK ignores a press from before a question was drawn.

### Not checked

Touch, real phones, other browsers than Chromium, a real slow computer (all hangs were made by a script), and the screen for a map that does not load. In the PC, disband and release were not tried with early keys: their windows are the ones checked in the events and in the shop.


## 2026-12-31: Reviewed, moved to done

By a reviewer who did not build it. See `QA.md`. Two small faults of one kind were left, and are fixed:

- **Save, DELETE:** ENTER pressed before the list was drawn again saved the game in the slot just emptied. `qa/menu-keys.ts` checks it.
- **Evolution (STORY-0258), YES:** ENTER pressed before the change was drawn skipped all of it.

Both had no `ignoreKeysUntilDrawn(this)`, so it is easy to forget.

### Proposal: one rule in place of the calls

In `onMenuKey`, call `ignoreKeysUntilDrawn(scene)` before `handle(key)` for confirm and back, and keep one time for the whole game, not one for each scene. What comes after a choice is always something that the player has not seen. The calls in the bag, the save screen and the evolution then go away. Windows and `CombatScene.setMenuMode` keep theirs: they also open without a key.

Tried in the 13 flows with menus on top of each other: all good but one, where ENTER opens the phone's bank again and changes nothing. The price: of two ENTERs within one slow frame only the first counts. Two cases in `keys.test.ts` must change for that.

### Left as it is

- After a window closes, an unseen ENTER can open it again from the list below: shop (number), phone (bank), Tuxepedia (page), the list of techniques to forget. Nothing is bought, moved or forgotten.
- **A double tap on RECHARGE answers a radio or comparison problem** with the first choice, also on `main`. The problem listens after about 40 ms. Upstream has no such screen. A wait of 0.2 seconds, as windows have, would stop most of it.
