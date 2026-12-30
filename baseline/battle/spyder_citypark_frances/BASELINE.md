---
feature: The three trainers of the City Park, Frances, Bobette and Edith
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_citypark.tmx
  - mods/tuxemon/db/npc/spyder_citypark_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
  - tuxemon/event/actions/pathfind_to_char.py
setup:
  map: spyder_citypark
  tile: an open tile beside the trainer
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40]] to win, [[rockitten, 5]] otherwise
  money: 500
---

# Frances, Bobette and Edith

## Summary

Frances and Edith fight only when the player talks to them. Bobette also fights when the player steps onto one of three tiles.

"Output `edith win`" is what `capture.py edith win` prints, and so on.

## Behavior

- **B1** Places, words and looks (outputs `win`; *-standing.png, *-before-1.png, *-after-1.png):

  | Trainer | Tile, facing | Sprite | Before the battle | After a win |
  |---|---|---|---|---|
  | Frances | (28,24) left | florist_black | "I have the finest gardens in all the land. That's why these Shybulb keep turning up." | "You must come and visit some time." |
  | Bobette | (16,17) left | catgirl_green | "I love cats. An Aardorn is basically a cat, right?" | "A cat would have won …" |
  | Edith | (35,17) left | picnicker | "Hey, did you say I'm like my tuxemon? I'll fight you for that!" | "Hmm, you may have a point." |

- **B2** Parties, with the HP and techniques seen (*-menu.png):

  | Trainer | Party, in order | Money | XP to one monster |
  |---|---|---|---|
  | Frances | shybulb 8 (75 HP), shybulb 8 (63): pseudopod, take_cover, ants, solar_synthesis | $160 | 320, 320 |
  | Bobette | aardorn 10 (117): gnaw, evasion, lick_lash, assault | $100 | 500 |
  | Edith | squabbit 8 (105), squabbit 8 (93): thunderball, shadow_boxing, quicksand, fledgling | $160 | 320, 320 |

- **B3** A works from each open side: Frances all four, Edith right, above and below, Bobette right, above and below. The trainer
  turns to the player and stays in place (outputs `side`).
- **B4** Walking past Frances or Edith does nothing. Neither has an event for it (from the map's list of events).
- **B5** Bobette sees the player on (13,17), (14,17) and (15,17), whether the player comes from above or from below (outputs
  `sight`). The controls lock, she walks to the tile right of the player, and speaks after 1, 32 and 33 frames for a
  distance of 1, 2 and 3 tiles. The player is not turned (bobette-sight-13.png).
- **B6** After a win each says the line of B1. A gives it again without a battle, also after leaving the map, and Bobette no
  longer minds the three tiles (outputs `win`, "again", "after another map", "from").
- **B7** After a loss the trainer says nothing and no money is lost. The player wakes at the last stored place, here
  spyder_cotton_cafe (1,10). Back in the park the trainer has the same words and the same party, by A or by sight
  (outputs `loss`). The rest is as in `baseline/event/whiteout`.

## Looks like a fault upstream

- **On (15,17), next to her, Bobette turns down instead of to the player**, and the two look past each other while she speaks
  (bobette-sight-15.png). On the two other tiles she faces the player. `pathfind_to_char` turns her to "no direction" when she
  has no way to go, and that is down (from source: pathfind_to_char.py:73-83).

## Notes

- The inventory lists two Aardorn for Bobette, because it adds up her two events, by A and by sight. Each gives her one, and one
  is what she had in every battle, also in the second one after a loss (outputs `bobette win`, `sight`, `loss`).

## Assets

- upstream/mods/tuxemon/sprites/: florist_black.png, catgirl_green.png, picnicker.png
- upstream/mods/tuxemon/gfx/sprites/player/: florist_black.png, catgirl_green.png, picnicker.png

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_citypark_frances/capture.py"
for n in frances bobette edith; do $R $n win; $R $n loss; for i in 0 1 2; do $R $n side $i; done; done
$R frances side 3
for x in 13 14 15; do $R bobette sight $x 18 u; $R bobette sight $x 16 d; done
```
