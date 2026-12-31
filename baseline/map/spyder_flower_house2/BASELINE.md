---
feature: The house of Bruce and Pip in Flower City
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_house2.tmx
  - mods/tuxemon/maps/spyder_flower_house2.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_flower_house2
  tile: [2, 6]
  variables: driver default (`POST_INTRO`)
---

# House 2

## Summary

Bruce, and Pip, an old soldier who leaves after the scene at Nimrod. "Output `talk`" is what `capture.py talk` prints.

## Behavior

- **B1** The house looks like map.png, music `music_cathedral_theme`. 48 tiles (walkability.json, each step tried).
- **B2** The door outside is (23,17), arriving at (2,7). **The way out is somewhere else**: (6,7) or (7,7), to spyder_flower_city (23,18), facing down. (2,7) leads nowhere.
- **B3** Bruce (1,2), facing up: "Radio FUD wakes me up every morning." / "Not sure I care for their politics, but at least they call it how they see it!"
- **B4** Pip (4,5), facing down, eight pages, the same each time: "I worked for Nimrod during the war." / "Not that I got a medal. Or a parade." / "They don't hand those out to mercenaries." / "I worked in the shadows,
  ensuring the real heroes had access to cutting-edge tools." / "I've seen it in action; it executes complex maneuvers with precision, almost dancing through chaos." / "Yet, beneath its elegance lies a darker side—the potential for destruction
  is real." / "This technology is both a marvel and a menace, blurring the line between art and weaponry." / "Keep an eye out, and if you encounter Dr. Elara, let me know."
- **B5** With `xeon_creation:done`, set in the Nimrod building: "You met Dr. Elara? Damn it..." / "Xeon isn't just a machine; it's a threat that could haunt us all." / "I need to visit some old friends." `soldier_on_mission` is `on`. Pip stays and
  repeats it until the player leaves. From the next visit on Pip is gone (output `talk`, "after coming back"). His tile is free then (soldier-gone/).
- **B6** Nothing else answers to A.

## Every event of the map

| Event                                          | Fact   |
| ---------------------------------------------- | ------ |
| Create and Talk Scientist                      | B3     |
| Create Soldier, Talk Soldier 1, Talk Soldier 2 | B4, B5 |
| Teleport to Flower City, Route Music           | B2, B1 |

## Looks like a fault upstream

- The player comes in at the left end of the bottom wall, but the mat of the door is at (6..7,7) (B2).

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_flower_house2/capture.py"
$R room; $R talk
baseline/tools/run baseline/tools/walkability.py spyder_flower_house2 --verify --var soldier_on_mission=on --out baseline/map/spyder_flower_house2/soldier-gone
```
