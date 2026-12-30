---
feature: Taste and gender
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/taste/taste.yaml
  - tuxemon/taste.py
  - tuxemon/monster/stats.py
  - tuxemon/monster/monster.py
  - tuxemon/event/actions/set_monster_attribute.py
  - tuxemon/event/actions/change_taste.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  party: rockitten 5
---

# Taste and gender

## Summary

Every monster has one warm and one cold taste. The warm one raises one value by a tenth, the cold one lowers one
value by a tenth. Gender is a sign after the name. It changes nothing in a battle, and
decides what one monster of the campaign, Vivipere, becomes.

Output `x` is what `capture.py x` prints.

## Behavior

### Taste

- **B1** The value after taste is the value times the number below, rounded (stats). The numbers are for a
  Rockitten without its random part:

  | Taste | Kind | Value | Times | Level 5 | Level 50 |
  | --- | --- | --- | --- | --- | --- |
  | Peppy | warm | speed | 1.1 | 84 to 92 | 399 to 439 |
  | Salty | warm | melee | 1.1 | 96 to 106 | 456 to 502 |
  | Hearty | warm | armour | 1.1 | 48 to 53 | 228 to 251 |
  | Zesty | warm | ranged | 1.1 | 48 to 53 | 228 to 251 |
  | Refined | warm | dodge | 1.1 | 96 to 106 | 456 to 502 |
  | Savory | warm | HP | 1.05 | 60 to 63 | 285 to 299 |
  | Mild | cold | speed | 0.9 | 84 to 76 | 399 to 359 |
  | Sweet | cold | melee | 0.9 | 96 to 86 | 456 to 410 |
  | Soft | cold | armour | 0.9 | 48 to 43 | 228 to 205 |
  | Flakey | cold | ranged | 0.9 | 48 to 43 | 228 to 205 |
  | Dry | cold | dodge | 0.9 | 96 to 86 | 456 to 410 |
  | Bland | cold | HP | 0.95 | 60 to 57 | 285 to 271 |

- **B2** Two tastes for the same value nearly cancel out: Salty and Sweet make 96 into 95, and 456 into 451 (stats).
- **B3** Before taste, a value is the shape's number times (level + 7), plus a random part from 0 to 15 that the
  monster keeps for life (rolls: 0 to 15; stats without it: 8 x 12 = 96 for melee).
- **B4** Both tastes are drawn when a monster is made. Savory and Bland are rarer than the others, 0.4 against 1. In
  6000 monsters each common taste came about 1100 times, those two about 450 times (rolls).
- **B5** The event action `change_taste ...,random` always takes another taste than the present one and sets the values
  at once. The health stays (tasteful). Who offers it is STORY-0291.
- **B6** The player sees both tastes and the changed values on the monster's page: `baseline/ui/monster-info`, B11.

### Gender

- **B7** 289 kinds of monster are male or female, half and half (rolls: 2955 and 3045 of 6000). 116 have no gender, 3
  are always male and 3 always female (counted in the data).
- **B8** The sign stands after the name in the party and in battles, and in the corner of the monster's page.
  Without a gender there is no sign (gender-party.png, billie.png).
- **B9** Billie's first monster is male in every run, by `set_monster_attribute add_monster,gender,male` (billie 0 to
  3). The player's own monster was female, male, female and male in the same four runs.

- **B10** Vivipere, from the pet shop in Flower City, should become Viviteel at level 24 if female and Vivisource if male.
  The female does. The male becomes Vividactil (bond/capture.py: evolve vivipere).

### `set_monster_attribute`

- **B11** Its first word is a variable that holds the monster. `add_monster` writes the last monster it made into the
  variable `add_monster`, also one given to a trainer. The campaign sets `gender`, `name` and `acquisition`
  (`baseline/mechanic/bond/capture.py start`).
- **B12** The name is taken as it is: "RUFF". An unknown gender is ignored. A kind without a gender can be made male
  this way (bond start). An unknown variable does nothing (bond start).

## Looks like a fault upstream

- **A male Vivipere becomes the wrong monster**, as in B10: the question after a level-up takes the first evolution in the
  list that would need an item. The same fault as Dollfin's in `baseline/mechanic/bond`.

## Not usable or not wanted for `spyder`

- Taste decides one evolution, Claymorior with Hearty at level 32. No map, shop or trainer of the campaign has a
  Claymorior (searched).
- Balls for one gender (1.5 times as good, 0.2 for the others) are in the data. No map or shop of the campaign gives
  one (searched). Breeding in the daycare was not looked at.

## Notes

- Values are shown as "Armor" in the game and are called `armour` in the data.

## Reproduce

```bash
for a in stats rolls "billie 0" "billie 1" "billie 2" "billie 3" tasteful gender; do
  baseline/tools/run baseline/mechanic/taste/capture.py $a
done
```
