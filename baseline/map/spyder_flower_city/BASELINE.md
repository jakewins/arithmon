---
feature: Flower City map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_city.tmx
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_flower_city
  tile: [34, 20]
  variables: driver default (`POST_INTRO`)
  party: [[nut, 40]]
---

# Flower City

## Summary

A town of 40x40 tiles between Route 4 (east), Route 5 (west) and Route A (north). A river runs through the south. Two
characters stand in front of doors: a monk at the dojo and a guard at the Nimrod building.

"Output `gates`" is what `capture.py gates` prints, and so on.

## Behavior

- **B1** The map looks like map.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key (reach.json, `verified`).
- **B3** Doors, going up unless noted (output `doors`):

  | Door | Leads to | Arrives at |
  |---|---|---|
  | (16,15) | spyder_flower_center | (6,10) |
  | (25,23) | spyder_flower_scoop | (5,10) |
  | (10,27) | spyder_flower_petshop | (9,8) |
  | (15,21) | spyder_flower_house1 | (6,7) |
  | (23,17) | spyder_flower_house2 | (2,7) |
  | (39,4), going right | spyder_route4 | (0,4) |
  | (27,0) | spyder_routea | (7,39) |
  | (0,9), going left | spyder_route5 | (39,9) |

- **B4** The exits in the river, (0,32) to (0,34) and (25,39) to (27,39), are not open on foot: a player at (1,33) or (26,38)
  stays there (output `doors`).
- **B5** Without `dojo_pass` a monk stands at (34,18), in front of the dojo door (34,17). He says "I'm sorry, only experienced
  trainers are allowed past this point." (output `gates`, dojo-monk.png).
- **B6** With `dojo_pass` he stands at (33,18), says "Welcome master.", and the door leads to spyder_dojo1 (11,11) (output `pass`).
- **B7** A guard at (19,10) stands in front of the Nimrod door (19,9). He says "Access restricted. Only those who've completed the
  combat evaluation at the Dojo are cleared for entry.", then "Orders from above — no exceptions." (output `gates`).
- **B8** The guard is there until `dojothrimonster:yes`. From source, not observed: event `Create Enforcer`.
- **B9** Two barriers at (6,16) and (7,16) close the field in the west. From (6,17), A shows "The sign reads, 'Caution: Testing in
  progress. Please use the building entrance for secure access.'" (output `gates`, closed-road-1.png).
- **B10** Without the pass, 13 characters are on the map: mieke (20,31), teach (25,31), lissa (15,30), fez (22,28), cady (28,34),
  sandy (27,24), the monk, the two barriers, the guard, fisher (5,32), and rockitten and conileaf, who walk about in the pen
  (output `look`).
- **B11** Mieke trades Budaye for Conileaf. After YES she says "Well, great! Here you go.", then the player picks the monster. Only
  Budaye can be picked. A level 20 Budaye becomes a level 20 Conileaf, and `mieke_hastraded` is `yes` (output `trade`,
  trade-1.png, trade-pick.png).
- **B12** The music is `music_07_town`.

## Not covered

Fez, Cady and Sandy (the same events as Mieke with other monsters), the river captain, and the town at night.

## Reproduce

`baseline/tools/run baseline/map/spyder_flower_city/capture.py look|gates|pass|doors|trade`
