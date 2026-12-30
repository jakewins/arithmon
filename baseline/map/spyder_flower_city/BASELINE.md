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

  | Door                | Leads to              | Arrives at |
  | ------------------- | --------------------- | ---------- |
  | (16,15)             | spyder_flower_center  | (6,10)     |
  | (25,23)             | spyder_flower_scoop   | (5,10)     |
  | (10,27)             | spyder_flower_petshop | (9,8)      |
  | (15,21)             | spyder_flower_house1  | (6,7)      |
  | (23,17)             | spyder_flower_house2  | (2,7)      |
  | (39,4), going right | spyder_route4         | (0,4)      |
  | (27,0)              | spyder_routea         | (7,39)     |
  | (0,9), going left   | spyder_route5         | (39,9)     |

- **B4** The exits in the river, (0,32) to (0,34) and (25,39) to (27,39), are not open on foot: a player at (1,33) or (26,38)
  stays there (output `doors`).
- **B5** Without `dojo_pass` a monk stands at (34,18), in front of the dojo door (34,17). He says "I'm sorry, only experienced
  trainers are allowed past this point." (output `gates`, dojo-monk.png).
- **B6** With `dojo_pass` he stands at (33,18), says "Welcome master.", and the door leads to spyder_dojo1 (11,11) (output `pass`).
- **B7** A guard at (19,10) stands in front of the Nimrod door (19,9). He says "Access restricted. Only those who've completed the
  combat evaluation at the Dojo are cleared for entry.", then "Orders from above — no exceptions." (output `gates`).
- **B8** The guard is there until `dojothrimonster:yes` (output `later`).
- **B9** Two barriers at (6,16) and (7,16) close the field in the west. From (6,17), A shows "The sign reads, 'Caution: Testing in
  progress. Please use the building entrance for secure access.'" (output `gates`, closed-road-1.png).
- **B10** Without the pass, 13 characters are on the map: mieke (20,31), teach (25,31), lissa (15,30), fez (22,28), cady (28,34),
  sandy (27,24), the monk, the two barriers, the guard, fisher (5,32), and rockitten and conileaf, who walk about in the pen
  (output `look`).
- **B11** Mieke trades Budaye for Conileaf. After YES she says "Well, great! Here you go.", then the player picks the monster. Only
  Budaye can be picked. A level 20 Budaye becomes a level 20 Conileaf, and `mieke_hastraded` is `yes` (output `trade`,
  trade-1.png, trade-pick.png).
- **B12** The music is `music_07_town`, also at night. The backdrop of battles is `grass`, at night `night_grass`. The same characters by day and by night (map-night.png, output `night`).

### What opens when

- **B13** The town falls into parts that are joined only step by step (from walkability.json with the characters in the way):

  | State                                                                         | What the player can reach                                                                                                                             |
  | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
  | at first                                                                      | Route 4, Route A, the clinic, the Scoop, the pet shop and both houses. Not the dojo, Nimrod or Route 5                                                |
  | with `dojo_pass`, which lies on the roof of the mansion at the end of Route A | the dojo too                                                                                                                                          |
  | `dojothrimonster:yes`                                                         | Nimrod's front door (19,9), arriving at (8,19) (output `later`)                                                                                       |
  | Tru of Nimrod beaten                                                          | the barriers at (6,16) and (7,16) are gone, so Route 5 and Nimrod's gate (11,3..5), arriving at (0,17), can be reached from the town (output `later`) |

  Before that the north west with the way to Route 5 is reached only through Nimrod. So **Route A and the mansion must be done to go on**.

- **B14** Coming back over Route 5 while the barriers stand, the player is in the north west part: only Route 5 and Nimrod's gate lead out of it.
- **B15** The pet shop has a back door, (8,25) going right, into (1,6) of the shop. From the shop the player comes out at (7,25), in the pen with Rockitten and Conileaf. The pen is open, one can walk out of it.

### People and signs

- **B16** (outputs `people`, `signs`)

  | Who, what             | From                                  | Text                                                                                                                                                                                                                                 |
  | --------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Teach (25,31)         | all sides                             | "Oh where has my other student gotten to?"                                                                                                                                                                                           |
  | Lissa (15,30)         | left, right, above                    | "There used to be a riverboat captain here who could take you up and down the river." / "But I haven't seen him for a few days."                                                                                                     |
  | Fisher (5,32)         | left, right, above                    | without the rod "Get yourself a Fishing Rod so you can enjoy the water as I do."; with it "It's a slow pleasure, but there's nothing nicer than fishing by the water." / "Just select your Rod from the Bag while facing the river." |
  | Rockitten, Conileaf   | beside them                           | "Rockitten", "Conileaf" (see `baseline/npc/spyder_flower_rockitten`)                                                                                                                                                                 |
  | sign (36,3)           | below                                 | "Welcome to Flower City: Uniforms that guard you while you sleep!" / "North: Route A / South: - / West: Route 5 / East: Route 4"                                                                                                     |
  | sign (2,6)            | above, right, below                   | "From Flower to Route 5"                                                                                                                                                                                                             |
  | sign (35,17), (36,17) | (35,18), (36,18) below, (37,17) right | "Dojo of the Elements: Master Tuxemon Battle"                                                                                                                                                                                        |
  | sign (22,23)          | above, left, below                    | "Buy things here"                                                                                                                                                                                                                    |
  | door (32,3)           | below                                 | "The door is locked!"                                                                                                                                                                                                                |

  Nothing else answers to A: tried from 775 tiles in four directions (output `press`).

- **B17** The four trades: `baseline/event/flower-city-trades`.
- **B18** On (38,4) or (38,5) the town is added to the map of places seen (output `press`, event "Seen Flower").

### The captain

- **B19** With `captainreturns:yes`, set in the mansion, Lissa is gone and the captain stands at (17,31), facing up (map-captain.png). From (17,30): "Ahoy there! Where would you like to go?" (captain-1.png), then PAPER, LEATHER,
  FLOWER (captain-menu.png), TIMBER with `seentimber`, CANDY PORT with `seencandy` (output `captain`). Cancel closes the list.
- **B20** The journeys are free (outputs `sail`):

  | Choice     | Arrives at                               |
  | ---------- | ---------------------------------------- |
  | PAPER      | spyder_paper_town (4,13), up             |
  | LEATHER    | spyder_leather_town (17,19), right       |
  | FLOWER     | (17,30), up: where the player is already |
  | TIMBER     | spyder_timber_town (8,21), up            |
  | CANDY PORT | spyder_candy_port (37,13), down          |

## Every event of the map

| Event                                                                                             | Fact                                |
| ------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Teleport to Route 4 (2), Side Route A (2), Route 5, Centre, Scoop, Flower House 1 and 2, Pet Shop | B3                                  |
| Teleport to Pet Shop 1                                                                            | B15                                 |
| Teleport to Dojo; Create and Talk Monk, no pass and pass                                          | B5, B6                              |
| Teleport to Nimrod (2); Create and Talk Enforcer; Sign 1, Sign 2, Sign Alert                      | B7 to B9, B13                       |
| Teleport to Timber Town (3), Teleport to Routed (3)                                               | B4                                  |
| Create and Talk for Mieke, Fez, Cady, Sandy (16)                                                  | `baseline/event/flower-city-trades` |
| Create and Talk for Teach, Florist, Fisher; the signs (4); Door locked                            | B16                                 |
| Create and Talk Rockitten, Conileaf                                                               | B10, B16                            |
| Create Captain, Talk Captain (3), Destination (5)                                                 | B19, B20                            |
| Seen Flower                                                                                       | B18                                 |
| Environment Day, Environment Night, Play Music                                                    | B12                                 |

## Looks like a fault upstream

- With `seencandy` but not `seentimber` the captain asks twice, one list after the other (output `captain`). The same as in Leather Town.
- The sign says there is nothing in the south, but Route D is there.

## Notes

- The exits in the river need swimming: not tried here.

## Reproduce

`baseline/tools/run baseline/map/spyder_flower_city/capture.py look|night|gates|pass|doors|trade|press|signs|people|captain|later`, and
`capture.py sail paper|leather|flower|timber|candy port`
