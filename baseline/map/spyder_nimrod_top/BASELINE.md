---
feature: Nimrod, top floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_top.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_top
  tile: [1, 18]
  facing: down
  variables: driver default (`POST_INTRO`), with `dojothrimonster:yes`
  party: [[rockitten, 60]]
---

# Nimrod, top floor

## Summary

From the stairs at the bottom left the player goes round to a hole at the top left, which drops them into the testing room. Three of four trainers stand in the way.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png. Jervis (9,15) facing down, Maverick (8,8) right, Justice (14,16) right, Zircon (11,10) down, Mace (15,11) right. All stand still.
- **B2** Walkability: 204 tiles, every step walked, no mismatch, no one-way step.
- **B3** Doors (output `press`): (0,16) and (1,16) going up → spyder_nimrod_middle (1,19), facing down. The hole at (3,5), any way → spyder_nimrod_middle (1,3), facing down; there is no way back up. (0,15) and (1,15) can't be reached.
- **B4** Who must be met from the stairs to the hole: **Justice, Mace and Zircon**. Maverick can be avoided.
- **B5** Jervis (named Berke in the text's name): "Don't hurt me, I just write the contracts! I haven't done anything wrong!" / "..." / "I mean, no one has done anything wrong. This is all legal and above board." (output `talk`).
- **B6** The computer at (11..12,15), with A from (10,15), (11,16) or (12,16): "E-mail from Argon to Lab" / "'I've made some breakthroughs in my research on tuxemon behavior. I'd love to share my findings with you all.'" and "E-mail from Zircon to Lab" / "'I've published a new paper on advanced robotics. Check it out and let me know what you think.'" (texts from base.po).
- **B7** Music `music_10_empire`, environment `interior`. No wild monsters, nobody heals.

## Every event of the map

| Event                                                       | Fact                                 |
| ----------------------------------------------------------- | ------------------------------------ |
| Teleport to Nimrod Middle (2)                               | B3                                   |
| Create Berke, Maverick, Justice, Zircon, Mace               | B1                                   |
| Talk Berke                                                  | B5                                   |
| Talk (2 each) and Post Talk Maverick, Justice, Zircon, Mace | `baseline/battle/spyder_nimrod_xeon` |
| PC Email                                                    | B6                                   |
| Environment, Play Music                                     | B7                                   |

## Assets

- `mods/tuxemon/maps/spyder_nimrod_top.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_nimrod_top --verify
R="baseline/tools/run baseline/map/spyder_nimrod_top/capture.py"
$R map; $R press; $R talk 7,17 spyder_nimrod_jervis
```
