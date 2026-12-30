---
feature: The three trainers of Route 2, Roddick, Marion and Graf
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route2.tmx
  - mods/tuxemon/db/npc/spyder_route2_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route2
  tile: the tile right of the trainer to talk; right of a tile in sight, or below the last one, for the sight
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40]] to win, [[rockitten, 5]] for the sight
  money: 500
---

# Roddick, Marion and Graf

## Summary

Three trainers who fight when the player talks to them or steps into their sight. All three follow the same rules.
Roddick as a character is also in `baseline/npc/spyder_route2_roddick`.

"Output `marion win`" is what `capture.py marion win` prints, and so on.

## Behavior

- **B1** Places, words and looks (outputs `win`; *-standing.png, *-before-1.png, *-after-1.png):

  | Trainer | Tile, facing | Sprite | Before the battle | After a win |
  |---|---|---|---|---|
  | Roddick | (5,3) down | tennisplayer_fiery | "When I was ambushed on the dunny by SPIGHTER I was pretty creeped out." | "Hey, you didn't seem creeped out at all!" |
  | Marion | (22,9) down | picnicker | "So many tasty ants around! ... For my Aardorn, I mean." | "I don't eat ants." |
  | Graf | (29,3) down | tennisplayer_green | "I'm an ace - in battling and tennis!" | "I got served." |

- **B2** Parties, with the HP and techniques seen:

  | Trainer | Party, in order | Money | XP to one monster |
  |---|---|---|---|
  | Roddick | spighter 8 (120 HP: fluff_up, sting, splinter, blossom) | $80 | 320 |
  | Marion | aardorn 7 (99), aardorn 7 (87): gnaw, evasion, lick_lash | $140 | 245, 245 |
  | Graf | cardiling 7 (71: wing_tip, arcane_eye, tinder), cataspike 5 (87), cataspike 5 (85): bullet, frighten, buzz | $170 | 245, 125, 125 |

- **B3** Sight. The battle starts on each of these tiles, from the side or from below (outputs `sight`, 17 runs):

  | Trainer | Tiles in sight |
  |---|---|
  | Roddick | (5,4) to (5,8) |
  | Marion | (22,10) to (22,13) |
  | Graf | (29,4) to (29,8) |

- **B4** The player stops and is turned to face up. The trainer walks down to the tile above the player, facing down. The words
  come after 1, 32, 33, 49 and 65 frames for a distance of 1 to 5 tiles.
- **B5** By A the trainer turns to the player and stays in place. The words and the battle are the same.
- **B6** After a win the trainer says the line of B1. A gives that line again, without a battle, and walking through the
  sight does nothing (output `win`, "again" and "walks through").
- **B7** After a loss the trainer says nothing, and the battle can be had again, as often as the player likes, by sight or by A,
  with the same party: `baseline/event/whiteout`, B11 and B12.
- **B8** With the whole party at 0 HP no trainer sees the player (`baseline/event/whiteout`, B10).

## Notes

- The inventory lists each party twice, as the event by A and the event by sight both add it. A battle has it once.

## Assets

- upstream/mods/tuxemon/sprites/: tennisplayer_fiery.png, picnicker.png, tennisplayer_green.png
- upstream/mods/tuxemon/gfx/sprites/player/: tennisplayer.png, picnicker.png (in battle)

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_route2_roddick/capture.py"
for n in roddick marion graf; do $R $n win; done
for y in 4 5 6 7 8; do $R roddick sight 6 $y l; $R graf sight 30 $y l; done
for y in 10 11 12 13; do $R marion sight 23 $y l; done
$R roddick sight 5 9 u; $R marion sight 22 14 u; $R graf sight 29 9 u
```
