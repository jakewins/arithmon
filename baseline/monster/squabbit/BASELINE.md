---
feature: Squabbit, its data by level
kind: monster
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/monster/squabbit.yaml
  - mods/tuxemon/db/shape/shapes.yaml
  - tuxemon/monster/moves.py
setup:
  map: spyder_route1
  tile: [14, 6]
  variables: {}
  party: [[squabbit, 5]]
---

# Squabbit

## Summary

What a Squabbit is and knows at each level. All facts come from live monsters of the running game.

## Behavior

"Output" is what `capture.py` prints.

- **B1** Name "Squabbit", number 44, species "Rabbit", type heroic, body shape varmint (output "fixed").
- **B2** Description: "To prove themselves, they will fight tooth and nail over even the smallest thing." (output "fixed").
- **B3** Catch rate 100 (output "fixed").
- **B4** Base values: hp 6, melee 8, ranged 4, armour 6, dodge 6, speed 6 (output "shape"). A stat is about base x (level + 7).
- **B5** A new one knows the last four techniques it can have learned (output "level"):

  | Level | Techniques |
  |---|---|
  | 1 | thunderball, shadow_boxing |
  | 5 | thunderball, shadow_boxing, quicksand |
  | 8 | thunderball, shadow_boxing, quicksand, fledgling |
  | 17 | shadow_boxing, quicksand, fledgling, one_two |
  | 40 | stampede, electrical_storm, snowstorm, energy_beam |

- **B6** At level 17 it does not evolve. At level 18 it can become a Rabbitosaur. (output "level")
- **B7** In battle the wild one faces the player and the player's is seen from behind (battle.png).

## Seen here, but owned by other stories

- Each one's stats vary: about -10% to +25% around B4, by chance and by taste. Ours are exact (STORY-0246).
- Each one has a sex, two tastes, and its own height and weight near 60 cm and 10 kg (info.png, STORY-0246).
- `struggle` is in its data but not among its techniques (STORY-0268).

## Assets

- `mods/tuxemon/gfx/sprites/battle/squabbit-sheet.png`, ours `public/assets/sprites/battle/squabbit-sheet.png`

## Reproduce

`baseline/tools/run baseline/monster/squabbit/capture.py`
