---
feature: Dojo, third floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo3.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo3
  tile: [11, 10]
  facing: down
  variables: driver default (`POST_INTRO`), with `wanintro:yes`, `tuintro:yes`
  party: [[rockitten, 10]]
---

# Dojo, third floor: the stats

## Summary

Built like the second floor: five monks, each with monsters that have one very high stat, and Master Tu before the stairs. Each monk gives a technique machine.

"Output `press`" is what `capture.py press` prints, and so on. The fights are in `baseline/battle/spyder_dojo_wan`.

## Behavior

- **B1** Look: map.png. Ares (4,8), Orion (6,4), Hephastus (12,4), Hermes (17,4), Saturn (19,8), Tu (13,9) facing left. All stand still.
- **B2** Walkability: 146 tiles, every step walked, no mismatch, no one-way step. The same with `tuintro:yes` (folder `tuintro`). Beating Tu frees (13,9).
- **B3** Doors (output `press`): (9,9) going left → spyder_dojo2 (13,9), facing left. (14,9) going right → spyder_dojo4 (10,9), facing right. Tu bars the way to (14,9).
- **B4** The first time that the player comes onto (10,9), as on the second floor (B4 there), Tu walks to (11,9): "On this level you must prove your mastery of the six vital statistics of tuxemon:" / "HP, Melee, Ranged, Armor, Dodge and Speed." / "Each monk in this room specializes in monsters with one very high stat." / "To overcome this, you will have to make clever use of your own creatures' stats." / "Talk to me once you have defeated them all." (intro-1.png). `tuintro` is `yes` (output `intro`).
- **B5** Tu, spoken to with **no** monk beaten: the last three pages of B4 (output `talk`). With one to four beaten Tu says nothing: `baseline/battle/spyder_dojo_wan` B5.
- **B6** Music `music_dojo_theme`, environment `interior`. No wild monsters.

## Every event of the map

| Event                                                               | Fact                              |
| ------------------------------------------------------------------- | --------------------------------- |
| Teleport to Lower Floor, Teleport to Upper Floor                    | B3                                |
| Encounter                                                           | B4                                |
| Create Ares, Orion, Hermes, Hephastus, Saturn, Tu                   | B1                                |
| Talk Tu1                                                            | B5                                |
| Talk and Post Talk Saturn, Hephastus, Hermes, Orion, Ares; Talk Tu2 | `baseline/battle/spyder_dojo_wan` |
| Environment, Play Music                                             | B6                                |

## Assets

- `mods/tuxemon/maps/spyder_dojo3.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_dojo3 --verify"
$W; $W --var tuintro=yes --out baseline/map/spyder_dojo3/tuintro
R="baseline/tools/run baseline/map/spyder_dojo3/capture.py"
$R map; $R press; $R intro; $R talk
```
