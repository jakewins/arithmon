---
feature: Rockitten, its data by level
kind: monster
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/monster/rockitten.yaml
  - mods/tuxemon/db/shape/shapes.yaml
  - tuxemon/monster/moves.py
setup:
  map: spyder_route1
  tile: [14, 6]
  variables: {}
  party: [[rockitten, 5]]
---

# Rockitten

## Summary

What a Rockitten is and knows at each level. All facts come from live monsters of the running game.

## Behavior

"Output" is what `capture.py` prints.

- **B1** Name "Rockitten", number 1, species "Cute Boulder", type earth, body shape hunter (output "fixed").
- **B2** Description: "It uses its tiny rock ears for snuggling." (output "fixed").
- **B3** Catch rate 100 (output "fixed").
- **B4** Base values: hp 5, melee 8, ranged 4, armour 4, dodge 8, speed 7 (output "shape"). A stat is about base x (level + 7).
- **B5** A new one knows the last four techniques it can have learned (output "level"):

  | Level | Techniques |
  |---|---|
  | 1 | ram, boulder |
  | 5 | ram, boulder, mudslide |
  | 13 | boulder, mudslide, assault, thunderball |
  | 23 | the same as at 13 |
  | 34 | thunderball, glower, ice_claw, surge |

- **B6** At level 23 it does not evolve. At level 24 it can become a Rockat. (output "level")
- **B7** In battle the wild one faces the player and the player's is seen from behind (battle.png).

## Seen here, but owned by other stories

- Each one's stats vary: about -10% to +25% around B4, by chance and by taste. Ours are exact (STORY-0246).
- Each one has a sex, two tastes, and its own height and weight near 55 cm and 9 kg (info.png, STORY-0246).
- `struggle` is in its data but not among its techniques (STORY-0268).

## Assets

- `mods/tuxemon/gfx/sprites/battle/rockitten-sheet.png`, ours `public/assets/sprites/battle/rockitten-sheet.png`

## Reproduce

`baseline/tools/run baseline/monster/rockitten/capture.py`
