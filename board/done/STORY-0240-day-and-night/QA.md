# QA: Day and night

**Verdict: PASS**

- Baseline: baseline/mechanic/day-and-night, baseline/ui/battle-backgrounds
- Our commit: STORY-0240 (317455d9), rebased on `main` 970b2adf (STORY-0411)
- QA by: the reviewer agent, who did not write the change

Headless Chromium. The changes of the hour, the saves, the unit tests and the scripts route2-environment, route2-encounters,
title-screen and pc-storage ran on the final base. All other scripts ran on 565bf592, and the map and battle pictures and
the speed on 317455d9 or the commit before it.

| Fact | Result | Evidence |
|---|---|---|
| day-and-night B1, B2, hours | pass | our clock against upstream's `time_handler.py`: the same at 96,968 moments in each of nine time zones, with summer time and leap years |
| B3 tint | pass | qa/night-on-the-map.png; dialogs and menus lie over it |
| B4 changes at 20:00 and 4:00 | pass | table below |
| B5 outside and inside | pass | eight maps outside, two inside; not all 73 again |
| B6 doors | pass | eight map changes with the hour passing at 80 to 1200 ms |
| B7 variables | pass | written on arrival, also after a load |
| B8 to B11 flashbacks | by the test only | our choice: they keep their colour at night |
| battle-backgrounds B1 | pass, two differences | ours in qa/battle-backgrounds.png, compared with the baseline. `interior` shows grass and `night_grass` has the islands of the day, because upstream names no source for its pictures |
| battle-backgrounds B2 music | not checked | |
| battle-backgrounds B3, B4 | pass | qa/route2-environment-test.ts at night |
| battle-backgrounds B5, B6 | pass | no tint on a battle; it keeps its picture when the night falls |
| battle-backgrounds B7 | pass | the cafe keeps night_grass |

## The hour changes while he plays

| When | What happens |
|---|---|
| standing, in a dialog | the tint comes or goes at once |
| behind the pause menu | when the menu closes |
| in a battle | the battle keeps its picture |
| during a map change | right on the new map |
| the computer slept, the tab was frozen | right when the game goes on |

## What the night changes in the game

- No event on any upstream `spyder` map opens or closes by the hour. The maps ask for the time only to choose a battle background.
- Wild monsters change at 18:00 and 6:00, not with the tint. From 18:00 they are stronger, as upstream:

  | Map | 6:00 to 17:59 | 18:00 to 5:59 |
  |---|---|---|
  | Route 1 | level 2 to 4 | 3 to 5 |
  | Route 2 | 3 to 7 | 3 to 8 |
  | City Park | 5 to 11 | 8 to 14, other monsters |
  | Route 3 | 7 to 11 | 9 to 12 |
  | Cotton Tunnel | 25 to 35 | 30 to 40, other monsters |

- Small difference: upstream reads `daytime` as it was on the arrival on the map, ours reads the clock. Who stands on a
  route at 18:00 meets the night's monsters at once here, and there after the next map change.
- For later stories: Flower City's pet shop and Timber Town's scoop sell the diurnal ball by day and the nocturnal one by
  night, and some evolutions ask for `daytime` or `season`.

## Saves and speed

A save with and one without the time variables load the same at ten hours, with the tint of that hour. With the CPU slowed
4 times on a busy machine, day and night took the same: 4 to 8 ms a frame.
