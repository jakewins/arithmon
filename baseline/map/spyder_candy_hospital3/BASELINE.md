---
feature: The hospital's third floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_hospital3.tmx
setup:
  map: spyder_candy_hospital3
  tile: [5, 17]
  variables: driver default (`POST_INTRO`), billie_choice budaye
  items: aardant 1, but not for `map` and the first half of `screen`
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The hospital's third floor

## Summary

12x20 tiles in two halves with a glass wall between them. The door in it, the screen, opens with the aardant. The cure stands on a table behind it.

## Behavior

- **B1** Look: map.png, and with the door open open-5.png. Music `music_cathedral_theme`, background `interior`.
- **B2** Walkability: 60 tiles below the wall, 142 above, every step walked, no mismatch. With the aardant (5,14) and (6,14) join them; the other tiles of row 14 can't be reached. `hospitalcure:yes` changes nothing. `walkability.json` has no aardant; the open door was walked with keys (output `screen`).
- **B3** Doors: (5,19) and (6,19) down lead to `spyder_candy_hospital2` (17,2) and (18,2). From source, not observed.
- **B4** The nurse Audie, (10,18) left: "The screen is set up to detect and reject humans and tuxemon." / "It has been encoded with the DNA of all known tuxemon!" (text from source).
- **B5** The screen: `baseline/event/hospital-screen`. The table at (5,6), (6,6): `baseline/event/the-cure`, `baseline/battle/spyder_billie-hospital`. It answers from all six tiles around it (output `press item`).

## Every event of the map

| Event                                                 | Fact                                                                |
| ----------------------------------------------------- | ------------------------------------------------------------------- |
| Stop! (2), Stop! 2 (2), Create Screen1, Remove Screen | `baseline/event/hospital-screen`                                    |
| The cure!                                             | `baseline/event/the-cure`, `baseline/battle/spyder_billie-hospital` |
| Create Nurse, Talk Nurse                              | B4                                                                  |
| 2nd floor1, 2nd floor2                                | B3                                                                  |
| Environment, Music                                    | B1                                                                  |

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_hospital3 --verify --start 5,13 --start 5,18
R="baseline/tools/run baseline/map/spyder_candy_hospital3/capture.py"
$R map; $R press item; $R screen; for s in up down side leave block; do $R cure won $s; done; $R cure lost up
```
