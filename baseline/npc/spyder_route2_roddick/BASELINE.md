---
feature: Roddick, a trainer on Route 2
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route2.tmx
  - mods/tuxemon/db/npc/spyder_route2_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route2
  tile: [6, 3] to talk, [5, 9] to walk into view
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 25]], and [[rockitten, 2]] to lose
  name: Red
---

# Roddick (`spyder_route2_roddick`)

## Summary

A trainer at the north-west of Route 2. Speaks before the fight and after losing it.

## Behavior

"Output" is what `capture.py` prints.

- **B1** Roddick stands at (5,3) facing down when the map loads (output "roddick").
- **B2** The sprite is `tennisplayer_fiery`: red hair and a red and white headband (standing.png; the name is
  from source, spyder_route2_npcs.yaml:29).
- **B3** The player talks from (6,3), facing left. Roddick turns right and says "When I was ambushed on the dunny
  by SPIGHTER I was pretty creeped out." (output "before the fight"; talk_before-1.png).
- **B4** When that dialog closes, a battle starts against one Spighter of level 8 (output "combat").
- **B5** When the player steps from (5,9) up to (5,8), Roddick walks down to (5,7) and says the line of B3. The
  player faces up. The battle of B4 follows (output of "sight"; sight_before-1.png).
- **B6** After the player wins, Roddick says "Hey, you didn't seem creeped out at all!" The player is on the same
  tile as before the battle (output "after the fight"; talk_after-1.png).
- **B7** Talking again after a win gives only the line of B6. No battle starts and the player can move
  (output "again" and "free").
- **B8** After the player loses, Roddick says nothing. The player arrives at the place that
  `set_teleport_faint` stored (output of "lose").

## Assets

- upstream/mods/tuxemon/sprites/tennisplayer_fiery.png: public/assets/sprites/tennisplayer_fiery.png
- upstream/mods/tuxemon/gfx/sprites/player/tennisplayer.png (the picture in battle):
  public/assets/sprites/trainers/tennisplayer.png

## Reproduce

`baseline/tools/run baseline/npc/spyder_route2_roddick/capture.py`, then again with `sight` and with `lose`.
