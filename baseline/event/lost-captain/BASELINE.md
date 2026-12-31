---
feature: The lost captain, and the only way through the mansion
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_mansion.tmx
  - mods/tuxemon/maps/spyder_mansion_basement.tmx
  - mods/tuxemon/maps/spyder_mansion_top.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_mansion
  tile: [10, 16]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 70], [nut, 70], [budaye, 70]], for `lost` [[rockitten, 5]]
---

# The lost captain

## Summary

The captain fell into the cellar. The player falls through the same hole, finds them, and takes the cellar stairs up; there the captain meets their friends, and all three leave. That opens the hall to the stairs. The captain is what the boat trips later wait for.

"Output `story`" is what `capture.py story` prints, and so on. The wild monsters were off for these runs.

## Behavior

- **B1** **The order, from the front door to the Dojo Pass and out again** (output `story`, every step with real keys, each fight avoided that can be avoided):
  1. Hall. Lucy (Elofly 15, Budaye 15) can't be passed.
  2. The hole (15,3) or (16,3) (hole.png) → the cellar (13,3) (cellar-arrival.png). There is no way back up.
  3. The captain at (3,4). No fight before that.
  4. Catholi (Foofle 20, Rosarin 24) can't be passed. Then the stairs → the west corridor.
  5. The captain comes home (B4).
  6. Stairs to the top floor. Jackson (Viviteel 26), then Ricardo (Lapinou 22, Squabbit 22) can't be passed. Then Lenny gives the Dojo Pass.
  7. Back down, and through the opening where the friends stood. Gillette (Djinnbo 22, Ghosteeth 22) can't be passed on the way to the front door.

- **B2** The captain, from above, right or below: "Ahoy there! Thank you for finding me!" / "I wandered off during last night's drinking session and fell down here." / "Hey, can you find the exit? Just shout out when you do." (captain-1.png, captain-2.png). `foundcaptain` is `yes`. They stay where they are and say the same again.
- **B3** With `foundcaptain` unset, the corridor does nothing (output `before 1`), and the friends stay in the way: friends.png, from the hall side (output `friends`). Someone who takes the stairs without having spoken to the captain can go up to the top floor, but not out of the mansion: they have to go back to the captain (from walkability.json).
- **B4** With `foundcaptain:yes`, on stepping onto (1,13) or (2,13) of the ground floor, once: `captainreturns` is `yes`. The captain appears at (2,16) and walks up the corridor to (2,9), round the player if they stand on (2,13). They turn right, Buddy B turns left, and Buddy A says "There you are old friend! Let's get you back to the river." (return-1.png).
  All three are gone, the screen goes dark for a moment, and the player is free on the same tile (outputs `return 1`, `return 2`).
- **B5** From then on the captain is not in the cellar, and the friends are not in the hall (`baseline/map/spyder_mansion/map-back.png`).
- **B6** After a loss to Catholi `foundcaptain` stays `yes` (output `lost`), and the friends are still in the hall (`baseline/map/spyder_mansion`, output `map found`). The player has to go through the hole again, but need not speak to the captain again.

## Notes

- `captainreturns` also opens the captain's boat trips: conditions in spyder_flower_city, spyder_paper_town, spyder_timber_town, spyder_leather_town, spyder_candy_port and spyder_downstairs (from source, not observed here).
- Josephine is in `baseline/map/spyder_mansion_basement` B6 (josephine-2.png here).
- The captain drinks: "last night's drinking session", and the friends are called "Drinking Buddy A" and "Drinking Buddy B". The names are not on the screen in any of these texts.

## Reproduce

```bash
R="baseline/tools/run baseline/event/lost-captain/capture.py"
$R story; $R friends; $R return 1; $R return 2; $R before 1; $R lost; $R josephine yes; $R josephine no
```
