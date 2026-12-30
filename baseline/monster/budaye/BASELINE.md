---
feature: Budaye, its data by level
kind: monster
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/monster/budaye.yaml
  - mods/tuxemon/db/shape/shapes.yaml
  - tuxemon/monster/moves.py
setup:
  map: spyder_route1
  tile: [14, 6]
  variables: {}
  party: [[budaye, 5]]
---

# Budaye

## Summary

What a Budaye is and knows at each level. All facts come from live monsters of the running game.

## Behavior

"Output" is what `capture.py` prints.

- **B1** Name "Budaye", number 27, species "Mutual", type wood, body shape sprite (output "fixed").
- **B2** Description: "It can convince any group to cooperate for the common good with some encouraging mewls and waves." (output "fixed").
- **B3** Catch rate 100 (output "fixed").
- **B4** Base values: hp 4, melee 6, ranged 6, armour 6, dodge 6, speed 8 (output "shape"). A stat is about base x (level + 7).
- **B5** A new one knows the last four techniques it can have learned (output "level"):

  | Level | Techniques |
  |---|---|
  | 1 | stick, clamp_on |
  | 5 | stick, clamp_on |
  | 10 | stick, clamp_on, mending, tail_lash |
  | 20 | clamp_on, mending, tail_lash, mobbing |
  | 30 | mobbing, stabilo, overgrowth, all_in |

- **B6** No level makes it evolve (tried up to 30). A `wood_booster` or `lucky_bamboo` makes it a Bamboon, a
  `water_booster` or `peace_lily` a Frondly. (output "level")
- **B7** In battle the wild one faces the player and the player's is seen from behind (battle.png).

## Seen here, but owned by other stories

- Each one's stats vary: about -10% to +25% around B4, by chance and by taste. Ours are exact (STORY-0246).
- Each one has a sex, two tastes, and its own height and weight near 80 cm and 20 kg (info.png, STORY-0246).
- `struggle` is in its data but not among its techniques (STORY-0268).

## Assets

- `mods/tuxemon/gfx/sprites/battle/budaye-sheet.png`, ours `public/assets/sprites/battle/budaye-sheet.png`

## Reproduce

`baseline/tools/run baseline/monster/budaye/capture.py`
