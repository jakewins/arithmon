---
feature: Dojo, top floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo4
  tile: [11, 9]
  facing: down
  variables: driver default (`POST_INTRO`), with `tuintro:yes`, `billie_choice:budaye`
  party: [[rockitten, 10]]
---

# Dojo, top floor

## Summary

Riddler Thri, alone. After the gift Billie comes, and can't be avoided. What happens here opens the front door of Nimrod.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png. Thri at (11,3), facing down, standing still.
- **B2** Walkability: 146 tiles, every step walked, no mismatch, no one-way step. The same with `dojobillie:yes` and with `dojothrimonster:yes` (folders of those names).
- **B3** Door (output `press`): (9,9) going left → spyder_dojo3 (13,9), facing left. It is the only one.
- **B4** Thri can be spoken to from the left, right and below: `baseline/battle/spyder_dojo_thri`, `baseline/event/thris-gift`.
- **B5** Billie comes when the player steps onto any of (5..18,6) with `dojothrimonster:yes` and `dojobillie` not set. That is the whole width of the room, between Thri and the stairs: **Billie can't be avoided** (`baseline/battle/spyder_dojo_thri` B5).
- **B6** As soon as the player is on this floor, `billie_choice` changes to the form after: Budaye → Bamboon, Dollfin → Bigfin, Grintot → Grintrock, Ignibus → Eruptibus, Memnomnom → Miaownolith. Any other stays (seen with Budaye in output `map`, the others in the teams of `baseline/battle/spyder_dojo_thri`).
- **B7** Music `music_dojo_theme`, environment `interior`. No wild monsters.

## Every event of the map

| Event                                               | Fact                                                   |
| --------------------------------------------------- | ------------------------------------------------------ |
| Teleport to Lower Floor                             | B3                                                     |
| Create Thri                                         | B1                                                     |
| Talk Thri                                           | `baseline/battle/spyder_dojo_thri`, `event/thris-gift` |
| Talk Thri Sampsack, Talk Thri Sampsage              | `baseline/event/thris-gift`                            |
| Billie encounter                                    | B5, `baseline/battle/spyder_dojo_thri`                 |
| Billie Budaye, Dollfin, Grintot, Ignibus, Memnomnom | B6                                                     |
| Environment, Play Music                             | B7                                                     |

## Assets

- `mods/tuxemon/maps/spyder_dojo4.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_dojo4 --verify"
$W; for v in dojobillie dojothrimonster; do $W --var $v=yes --out baseline/map/spyder_dojo4/$v; done
R="baseline/tools/run baseline/map/spyder_dojo4/capture.py"
$R map; $R press
```
