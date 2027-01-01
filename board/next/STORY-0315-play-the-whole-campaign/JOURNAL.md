# Journal

## 2026-12-31: two children play to the end

Two test players, one careful (A) and one hasty (B, loses first, quits in the middle of scenes), played from a new game to Billie's last words in the Walled Garden. A script pressed the keys, on the dev server in a headless browser.

**Result: neither was stuck for good, crashed the game, or lost a save, monster or story item.** Every save and load they compared was the same. Drivers and saves are git-ignored, in `trees/storyrun/qa/local/story/` (A) and `trees/storyb/qa/local/story/` (B).

### Where a first grader can't know where to go

Upstream says no more than we do. Hints wait for the user's decision.

- After the cure nobody names Omnichannel's headquarters, the sea or the Dragon's Cave.
- The data center needs the surfboard. Nobody says so, or that Mom gives it after Arachne in Scoop.
- After Beaverbrook the kernel quest starts only by the clinic of Cotton Town. B had to talk to Ada there; A reports it starts on leaving.
- The garden's doorman wants a Gold Pass. Nobody says it is in a box in the data center (1,14).
- Greenwash is entered through the greenhouse, and Aardant opens the hospital. There are only vague hints.
- After a loss the party has 0 HP, and leaving the clinic brings the player back without a word. Only the nurse helps.
- Without a clinic visited since Scoop, every loss wakes the player inside Scoop.

### Looked into, nothing to mend

- Drokoro doesn't answer from (12,5): upstream's event starts at column 13.
- Cureall is refused at full health although it also cures conditions: upstream's `cureall.yaml` asks for less than full HP.
- ITEM was grey once in battle for A (`c41`). It didn't come back in four repeats, and the menu works it out anew each time it opens. Cause not found.

### Not shown by these runs

- Most trainer battles were decided by script, Dark Power was refilled, and encounters were mostly off. So this says nothing about difficulty.
- Not each of the five first monsters was tried, and some optional fights and side areas were left out.
- No baseline `event/campaign-main-path` was recorded.

### Left to do

- The main path with each of the five first monsters.
- The side areas and optional fights that both players left out.
- Battles for real are STORY-0429, hints STORY-0428, backgrounds STORY-0426.
