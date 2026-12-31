---
feature: Dojo, second floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo2.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo2
  tile: [11, 10]
  facing: down
  variables: driver default (`POST_INTRO`), with `wanintro:yes`, `tuintro:yes`
  party: [[rockitten, 10]]
---

# Dojo, second floor: the elements

## Summary

Five monks and Master Wan, who stands before the stairs. Each monk shows how to use an element. All five must be beaten before Wan fights, and Wan before anybody gets further.

"Output `press`" is what `capture.py press` prints, and so on. The fights are in `baseline/battle/spyder_dojo_wan`.

## Behavior

- **B1** Look: map.png. Toph (4,8), Sokka (6,4), Yangchen (12,4), Kataro (17,4), Iroh (19,8), Wan (13,9) facing left. All stand still.
- **B2** Walkability: 146 tiles, every step walked, no mismatch, no one-way step. The same with `wanintro:yes` (folder `wanintro`). Beating Wan changes one thing: Wan's tile (13,9) is free (`baseline/battle/spyder_dojo_wan` B6).
- **B3** Doors (output `press`): (9,9) going left → spyder_dojo1 (11,5), facing left. (14,9) going right → spyder_dojo3 (10,9), facing right. The way to (14,9) leads over (13,9), so Wan bars it.
- **B4** The first time that the player comes onto (10,9), where the stairs end: the controls are locked, two seconds pass, Wan walks to (11,9) and says "On this level, you must prove your mastery of the elements that make up everything in the universe." / "Each monk in this room specializes in monsters of a particular element," / "but each has found a way to develop their strengths and to mitigate their weaknesses." / "Talk to me once you have defeated them all." (intro-1.png).
  Then the player is free and Wan goes back to (13,9). `wanintro` is `yes`, and the tile does nothing any more (output `intro`).
- **B5** Wan, spoken to with **no** monk beaten: the last three pages of B4 (output `talk`). With one to four beaten Wan says nothing: `baseline/battle/spyder_dojo_wan` B5.
- **B6** Music `music_dojo_theme`, environment `interior`. No wild monsters.

## Every event of the map

| Event                                                             | Fact                              |
| ----------------------------------------------------------------- | --------------------------------- |
| Teleport to Lower Floor, Teleport to Upper Floor                  | B3                                |
| Encounter                                                         | B4                                |
| Create Toph, Sokka, Kataro, Yangchen, Iroh, Wan                   | B1                                |
| Talk Wan1                                                         | B5                                |
| Talk and Post Talk Iroh, Yangchen, Kataro, Sokka, Toph; Talk Wan2 | `baseline/battle/spyder_dojo_wan` |
| Environment, Play Music                                           | B6                                |

## Looks like a fault upstream

- **Upstream has a text of Wan that explains what the elements do**, and no event says it: "Every monster is composed of one or two elements," / "and every technique that they can perform is composed of one or two elements." / "A monster's element determines which elements it resists, and which elements it is weak against." / "It takes half damage from techniques of the element it is resistant to," / "and double from techniques of the element it is weak against." (from source, not observed: base.po `spyder_dojo_wan2`). It looks forgotten between `wan1` and `wan3`. Recommendation: leave it out, as upstream does.

## Assets

- `mods/tuxemon/maps/spyder_dojo2.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_dojo2 --verify"
$W; $W --var wanintro=yes --out baseline/map/spyder_dojo2/wanintro
R="baseline/tools/run baseline/map/spyder_dojo2/capture.py"
$R map; $R press; $R intro; $R talk
```
