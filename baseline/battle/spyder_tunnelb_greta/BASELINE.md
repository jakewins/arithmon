---
feature: The trainers of the tunnel
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_tunnel.tmx
  - mods/tuxemon/maps/spyder_tunnel_below.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_tunnel, or spyder_tunnel_below for Meitner, Lute and Beryll
  tile: differs for each trainer, see capture.py
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 80], [nut, 80]], for a loss [[rockitten, 5]]
---

# Greta and the other trainers of the tunnel

## Summary

Six trainers with monsters of level 16 to 22, weaker than those in Scoop. Meitner and Greta can't be avoided on foot.

## Behavior

| Trainer | Stands             | Sight                      | Monsters                                     | Money | Before / after                                                                                                     |
| ------- | ------------------ | -------------------------- | -------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| Tommy   | (14,4), wanders    | none, by A                 | Zunna 22                                     | 220   | "Have you seen my sandwich?" / "My hunger put me off of my game!"                                                  |
| Iris    | (10,15), wanders   | none, by A                 | 3 Tourbidi 18                                | 540   | "Oi! You interrupted our dance!" / "Be gone. Tourbidi, places please!"                                             |
| Greta   | (13,35) down       | (13,36), (13,37), and by A | 6 Foofle 16                                  | 960   | "When an Agnidon cornered my precious Foofle, all these friends turned up!" / "Oh no, I need more!"                |
| Meitner | (15,19) up, below  | (15,15) to (15,18)         | Masknake 22                                  | 220   | "Masknake is great fun. Just give it a poke and its tail puts on a light show!" / "I think you poked it too hard." |
| Lute    | (2,36) up, below   | (2,35)                     | Noctula 16, Noctalo 18, Pipis 16, Strella 20 | 700   | "Bats make the best pets!" / "... but not necessarily the best fighters."                                          |
| Beryll  | (9,31) down, below | (9,32), (9,33)             | Rockat 20, Ignibus 20, Grintot 20            | 600   | "I love collecting rocks and stones." / "Ah, I spilled my stone collection!"                                       |

- **B1** A trainer with sight walks up to the player, then speaks and fights: Greta to (13,36) for a player at (13,37), Beryll to (9,32) for one at (9,33), Meitner to (15,16) for one at (15,15).
- **B2** After a win they stay, say the second text when spoken to, don't fight again, and their sight does nothing (outputs `win …`).
- **B3** After a loss they fight again (outputs `lose greta`, `lose meitner`).
- **B4** Lute and Beryll stand on the way to the shammer fossil only.
- **B5** Techniques: Zunna perfect_cut, roll, muddle, sleep_bomb. Tourbidi sleeping_powder, walls, midnight_mantle, web. Foofle refresh, lust, ice_claw, crystal. Masknake lava, firestorm, magma, thunderclap. Noctula and Noctalo goad, font, take_cover, font. Pipis and Strella splinter, overfeed, peck, take_cover. Rockat boulder, mudslide, assault, thunderball. Ignibus boulder, one_two, fire_claw, tinder. Grintot sand_spray, electroplate, stonehenge, avalanche.

## Every event

Create, Talk and Post Talk of the six: the table and B1 to B3.

## Looks like a fault upstream

None. The bats know `font` twice; that comes from the monster's list, not from this map.

## Notes

- Iris and Tommy were spoken to where they had wandered to.

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_tunnelb_greta/capture.py"
for a in tommy iris greta meitner lute beryll; do $R win $a; done
$R lose greta; $R lose meitner
```
