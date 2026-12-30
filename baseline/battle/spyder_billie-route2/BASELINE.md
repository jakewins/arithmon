---
feature: Billie's second battle, on Route 2
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route2.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route2
  tile: [2, 8]
  variables: driver default (`POST_INTRO`), `billie_choice` budaye
  party: [[rockitten, 40]] to win, [[rockitten, 5]] for the walks
  money: 500
---

# Billie on Route 2

## Summary

On the last tiles before Cotton Town Billie walks up from the south, says one line and fights with three monsters. After a
win Billie leaves for good. After a loss Billie comes again.

"Output `win`" is what `capture.py win` prints, and so on.

## Behavior

- **B1** It starts when the player steps on (1,8) or (1,9), while `route2billie` is not `yes`. The player stops there and is locked.
- **B2** Billie appears at (3,15) and always takes the same way, whatever the tile and the direction of the player:
  (3,15) up to (3,11), left to (1,11), up to (1,10). It takes 113 frames, just under 2 seconds. Seen for all five ways onto
  the tiles (outputs `walk`):

  | Player steps from | To | Billie ends at |
  |---|---|---|
  | (0,8), coming from Cotton Town | (1,8) | (1,10), with an empty tile between them |
  | (2,8) | (1,8) | (1,10), with an empty tile between them |
  | (0,9), coming from Cotton Town | (1,9) | (1,10), next to the player |
  | (2,9) | (1,9) | (1,10), next to the player |
  | (1,10) | (1,9) | (1,10), next to the player |

- **B3** Then the player looks down and Billie up (before-1-8.png, before-1-9.png). Billie says "Hey cheapskate! Still got your
  stolen tuxemon?"
- **B4** The battle: "Billie wants to battle!", then three monsters in this order (menu.png, output `win`):

  | Monster | Level | Gender | HP seen | Techniques |
  |---|---|---|---|---|
  | `billie_choice` | 6 | male | budaye 67 | budaye: stick, clamp_on |
  | eyenemy | 6 | female | 81 | bullet, spit_poison, amnesia |
  | cardiling | 3 | female | 41 | wing_tip, arcane_eye |

- **B5** The first follows `billie_choice`: seen with budaye, dollfin and memnomnom (outputs `choice`).
- **B6** A win gives $150, and 180, 180 and 45 XP to a single monster.
- **B7** After a win Billie says "This was a fluke. My tuxemon were expensive, and that means that they're high quality."
  (after-1.png), walks back to (3,15) and is gone. The player can walk, with the HP of the battle: nobody heals.
- **B8** Then `route2billie` is `yes`. Stepping on the tile again does nothing (output `win`, "again").
- **B9** After a loss the player wakes at the stored place, `route2billie` stays unset, and the whole scene comes again at the next
  step on the tiles, with the same three monsters: `baseline/event/whiteout`, B11 to B13.
- **B10** (1,8) is also grass. If a wild monster comes at the same step, Billie walks up during the flash, and Billie's words open
  on top of the wild battle (output `grass`). Not played further.
- **B11** `route2billie` is set last, when Billie is gone. A player who leaves for Cotton Town while Billie walks away has won, but the
  variable is not set (output `leave`), so by B1 the scene comes again.

## Notes

- For a port: the way from (3,15) to (1,10) is open upstream. walkability.json has (3,15) up, (3,11) to (1,11), and (1,11) up.
  If our Billie finds no way, one of those tiles is blocked in ours, or the search counts something as an obstacle.
- The controls are freed before the talk, but the text and then the battle hold the player.

## Assets

- upstream/mods/tuxemon/sprites/fashionista.png: public/assets/sprites/fashionista.png

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_billie-route2/capture.py"
$R walk 0 8 r; $R walk 2 8 l; $R walk 0 9 r; $R walk 2 9 l; $R walk 1 10 u
$R win; $R choice dollfin; $R choice memnomnom
E="baseline/tools/run baseline/battle/spyder_billie-route2/capture_edges.py"
$E grass; $E leave
```
