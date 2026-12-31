---
feature: Greenwash's second floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash_level2.tmx
setup:
  map: spyder_greenwash_level2
  tile: [1, 5]
  variables: driver default (`POST_INTRO`)
  background: grass, as it comes along from Candy Town
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# Greenwash's second floor

## Summary

16x32 tiles: five trainers, Selby, who brings fossils to life, two computers with a recorded conversation each, and a hole in the floor, the only way to Looten.

## Behavior

- **B1** Look: map.png. No music and no background of its own.
- **B2** Walkability: 271 tiles, every step walked, no mismatch.
- **B3** Doors, each played (output `doors`):

  | From                         | To                                                  |
  | ---------------------------- | --------------------------------------------------- |
  | (1,4), (2,4) up, stairs down | `spyder_greenwash` (1,4), (2,4), down               |
  | (4,4), (5,4) up, stairs up   | `spyder_greenwash_level3` (1,4), (2,4), down        |
  | (1..5,26) down, the hole     | `spyder_greenwash` (1..5,27), down, the same column |

  The fall has no text and does no harm. The trigger is row 27, the rows below it are never walked on.

- **B4** Trainers, by sight only; once, stay, repeat their last words (outputs `win`):

  | Trainer    | Stands      | Sees             | Team                        | Money | Before / after                                                                    |
  | ---------- | ----------- | ---------------- | --------------------------- | ----- | --------------------------------------------------------------------------------- |
  | Dippel     | (8,8) left  | (5,7), (5,8)     | Criniotherme 22, Tikorch 22 | 440   | "Maybe we went too far …" / "Or not far enough!"                                  |
  | Aissa      | (8,3) down  | (8,6), (9,6)     | Cateye 22                   | 220   | "Stay out - Greenwash has this all under control." / "We're all going to die!"    |
  | Dempsey    | (2,16) up   | (2,12), (2,13)   | Masknake 25                 | 250   | "This is fine." / "This is fine."                                                 |
  | Heidenstam | (5,22) left | (1,22), (2,22)   | Foofle 10                   | 100   | "This has been one heck of a work experience placement." / "Gee, thanks a bunch." |
  | Moreau     | (8,30) down | (13,25), (14,25) | Sclairus 26                 | 260   | "You shouldn't be here!" / "The fusion experiment blew up!"                       |

- **B5** To the hole Dippel, Dempsey and Heidenstam can't be avoided; to Selby only Dippel; to the two computers Dippel and Aissa. Moreau guards nothing (output `ways`). The stairs up are free.
- **B6** Selby, (10,18): `baseline/event/revive-fossils`. The computers (9,1) and (13,1), from below: `baseline/event/greenwash-flashbacks`.
- **B7** A loss wakes the player at the place stored last.

## Every event of the map

| Event                                                                     | Fact                                  |
| ------------------------------------------------------------------------- | ------------------------------------- |
| Teleport to Level 2 (2), Teleport to Level 3 (2), Fall to Lower Floor (5) | B3                                    |
| Create, Talk and Post Talk: Aissa, Moreau, Dippel, Dempsey, Heidenstam    | B4                                    |
| Create Fossilisator, the seven Talk Fossilisator and Talk Got events      | `baseline/event/revive-fossils`       |
| Flashback, Trigger and Default: Fossilator, Dempsey                       | `baseline/event/greenwash-flashbacks` |

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_greenwash_level2 --verify
R="baseline/tools/run baseline/map/spyder_greenwash_level2/capture.py"
$R map; $R ways; $R doors; $R press beaten
for t in aissa dippel moreau dempsey heidenstam; do $R win spyder_greenwash_$t; done
```
