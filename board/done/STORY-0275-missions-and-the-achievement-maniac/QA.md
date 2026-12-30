# QA: STORY-0275 Missions and the Achievement Maniac

**Verdict: PASS**

By a reviewer who did not write the change, on 2026-12-30, with real keys in headless Chromium. Story variables and the maniac's place were set by hand.

## As shipped

| Check | Result |
|---|---|
| Pause menu with and without phone and Tuxepedia: lines, places, cursor down and round, cursor after PLAYER and OPTIONS | the same as `main` (84f13e42). No MISSIONS |
| The maniac, before and after a NO | silent, as on `main` |
| 4 saves from `main` in his house, 4 from Cotton Town | load and go on, no mission, no MISSIONS |

A save on `main` can't have his YES: no event there ever asked.

## Opened: the two events put back for the test, and taken out again

| Baseline | Result |
|---|---|
| event/achievement-maniac B1 to B4 | same: NO, B then NO, YES, three more talks. YES plays no sound and he says nothing |
| B5, the book in the bag | same text, and "Book of Wishes cannot be used here!" |
| the same, mashed 90 times, with hangs, and held for 12 s | one book, one mission. Holding stops at a text |
| ui/missions B1, B3 to B8, B10 | same, also beside the pictures list, one and delete-no |
| Delete: NO, B, YES | only YES deletes. All menus close and the player walks. Talk brings the mission back, no second book |
| 60 taps and 2.5 s held on MISSIONS | the mission is not deleted, as NO is chosen first |
| Windows of 256x144, 520x300, 1280x720 and 400x800, menu with all 11 lines | all fits |
| Save, load | mission and book stay |
| `main` loads the new save | goes on, without MISSIONS. If it saves, the mission is lost there, and talking to the maniac brings it back |

## map/spyder_citypark_house1

| Check | Result |
|---|---|
| B1 | same room |
| B5 | starts at (3,5), 22 tiles in a minute (upstream 26) |
| B6 | A from 50 tiles in four directions, without him: no text |
| `qa/walkability.ts --live 24` | no differences |

## Not checked

- Two missions (ui/missions B2, B5): the campaign has one.
- A finished mission in a game that is really played: STORY-0303.
