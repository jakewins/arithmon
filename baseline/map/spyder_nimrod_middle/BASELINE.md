---
feature: Nimrod, middle floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_middle.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_middle
  tile: [2, 3]
  facing: down
  variables: driver default (`POST_INTRO`), with `dojothrimonster:yes`; for the folder `zircon_argon` also `zircon_argon:done`, `zircon_vs_argon:done`
  party: [[rockitten, 60]]
---

# Nimrod, middle floor

## Summary

Two parts that aren't joined: a corridor below, between the two stairs, and the testing room above, which the player enters from the top floor and leaves through a hole in the floor. Seven stand in the testing room; three of them can't be avoided.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png. Honor (15,4) facing left, Thatcher (3,9) down, Argon (13,9) right, Antimony (4,11) down, the Chrome Robo (9,11) down, Archer (3,13) right, Xeon (10,15) up. All stand still.
- **B2** Walkability: 251 tiles in two parts, every step walked, no mismatch, no one-way step. The corridor has 35, the testing room 209; the other seven are under the characters. The same after Argon and Zircon are done (folder `zircon_argon`).
- **B3** After a win over the Chrome Robo and over Xeon, both are gone for good, and (9,11) and (10,15) are free. Everybody else stays.
- **B4** Doors (output `press`):

  | From                     | Going   | To                                        |
  | ------------------------ | ------- | ----------------------------------------- |
  | (16,18), (16,19) stairs  | right   | spyder_nimrod_bottom (16,19), facing down |
  | (0,18), (1,18) stairs    | up      | spyder_nimrod_top (0,17), facing down     |
  | (5,15) hole in the floor | any way | spyder_nimrod_bottom (2,15), facing down  |

- **B5** The testing room is entered at (1,3), from the hole of the top floor. **There is no way back**: its only way out is the hole at (5,15), which leads into Tru's office.
- **B6** Who must be met from (1,3) to (5,15), one after the other: **Argon** (the only gap in the glass is at (14,9), beside Argon), then **Xeon or the Chrome Robo and after it the other**, whose sights fill the two columns 9 and 10. Honor, Thatcher, Antimony and Archer can be avoided.
- **B7** Music `music_10_empire`, environment `interior`. No wild monsters, nobody heals.

## Every event of the map

| Event                                                                                                                   | Fact                                 |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Teleport to Nimrod Bottom (2), to Nimrod Top                                                                            | B4                                   |
| Create Thatcher, Honour, Antimony, Chrome Robo, Xeon, Argon, Archer                                                     | B1, B3                               |
| Talk (and Post Talk) Thatcher, Honour, Antimony, Argon, Archer; Talk Chrome Robo (2), Talk Xeon (2)                     | `baseline/battle/spyder_nimrod_xeon` |
| Zircon Back, Flashback Trigger Yes, Flashback Trigger No, Default Template, Post Flashback, Argon Win, Zircon Win, Draw | `baseline/event/argon-versus-zircon` |
| Environment, Play Music                                                                                                 | B7                                   |

## Assets

- `mods/tuxemon/maps/spyder_nimrod_middle.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_nimrod_middle --verify"
$W; $W --var zircon_argon=done --var zircon_vs_argon=done --out baseline/map/spyder_nimrod_middle/zircon_argon
R="baseline/tools/run baseline/map/spyder_nimrod_middle/capture.py"
$R map; $R press
```
