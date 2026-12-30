# QA: Title, pause menu and options

**Verdict: NEEDS FIX.** The four baselines pass. LOAD in the pause menu breaks the coordinator's extra rule that mashing
never loses unsaved play: `todos/open/load-from-the-menu-asks-first.md`.

- Baseline: baseline/ui/title, baseline/ui/pause-menu, baseline/ui/options, baseline/ui/save-and-load (the title part)
- Our commit: STORY-0250, rebased on `main` 8d8db2c (STORY-0239)
- QA by: the reviewer agent, who did not write the change

Real keys in headless Chromium, except the random mashing, which steps the game by hand. The title, the sound, the
pictures and the checked-in scripts ran before the rebase on 0239. The menu lines, the world, the doors, the mashing and
the unit tests ran after it.

| Fact | Result | Evidence |
|---|---|---|
| title B1, B2 intro | pass, no park (our choice) | seven keys and a click open the title, and the key chooses nothing there |
| title B3, B8, B10 to B15 | our choice | no Battle, Minigame or Exit |
| title B5 | pass | the sound was not listened to |
| title B6 return after 15 s | pass | 15.1 s without a key |
| title B7 | our choice | only spyder, STORY-0251 |
| pause-menu B1 to B4 | pass, lines missing | PLAYER, NU PHONE and MISSIONS come with 0411, 0265 and 0275 |
| pause-menu B5 to B9 | pass | qa/menu-full.png; each line opened and closed five ways |
| pause-menu B10 EXIT | our choice | asks first, on NO: qa/exit.png |
| pause-menu B11, B12 | pass | artshop characters stand still; no menu in a dialog or under a lock |
| pause-menu B13 | not checked | |
| pause-menu B15 ten lines | pass | three lines put in by hand, one of 15 W: nothing cut off |
| options B1, B2, B6 to B9 | our choice | sound only |
| options B3 to B5 | pass | |
| options B10 | not checked | |
| save-and-load B20, B22 | pass | |
| save-and-load B21, B23 | not checked | the autosave line was not on screen in this review |

## Does mashing lose unsaved play?

| Where | Confirm keys only | With up and down | Every key, also left, right and back |
|---|---|---|---|
| EXIT | no: 60 fast presses, held, each 230 ms, three keys, hangs | no | one run of three, by DOWN and then confirm |
| LOAD | **yes, two presses** | no in three runs | no in three runs |
| the other lines | no | no | no |

## Sound

Mute and both volumes change what goes out, measured at the output. They stay after a reload and a load, and are in
`arithmon_audio`, not in the slot. Mute leaves the sounds on. A volume at 0 or a mute can happen by accident; OPTIONS is
in the menu and on the title, and one line undoes it.

## Sizes

Seven windows from 300x200 to 1920x1080, also 375x667 and 667x375. In 11 of 12 states no text leaves the screen or covers
another. The twelfth is the EXIT question with a line of 15 W in the menu, which no real entry has.
