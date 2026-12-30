---
feature: Route 3, the desert between Leather Town and the Wayfarer Inn
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route3.tmx
  - mods/tuxemon/db/encounter/spyder_route3.yaml
  - mods/tuxemon/db/encounter/spyder_route3_desert.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route3
  tile: [7, 38]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40], [nut, 40]]
---

# Route 3

## Summary

A desert map of 40x40 between Leather Town and the inn, with ten trainers, a boulder on the only steps to the north, and a
second, small part in the north west, behind the inn, that leads to Route 4.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** Look: map.png by day, map-night.png at night. The 14 people and the boulder are the same at both times, and stand still
  (outputs `day`, `night`).
- **B2** The steps the player may take are in walkability.json; 2394 were tried with a key (reach.json). `shaftscheme:yes` and
  `spyder_boulder:remove_entity` change no tile: exported both ways, the same. Boulder and rookie are characters.
- **B3** The map has two parts. The strip (0..2,2..3) with the way to Route 4 can't be reached on foot from the rest, only through
  the inn (worked out from walkability.json).
- **B4** Doors (outputs `press`, `west`). Each needs the player to face it:

  | Door         | Facing | Leads to             | Arrives                     |
  | ------------ | ------ | -------------------- | --------------------------- |
  | (5..9,39)    | down   | spyder_leather_town  | (5..9,0), facing down       |
  | (4,4)        | up     | spyder_wayfarer_inn1 | (11,10), facing up          |
  | (2,2)        | right  | spyder_wayfarer_inn1 | (12,2), facing right        |
  | (2,3)        | right  | spyder_wayfarer_inn1 | (11,2), facing right        |
  | (0,2), (0,3) | left   | spyder_route4        | (19,2), (19,3), facing left |

  The three doors of the inn also make the inn (11,9) the place to wake up after a loss. The others store nothing.

- **B5** (11,2) and (12,2) in the inn are where Victor sees the player. While he is not beaten, going back into the inn from the
  west starts his talk at once (output `press`, the doors "not taken").

### Who must be fought

- **B6** Worked out from walkability.json, with every character in place and the tiles where a trainer sees the player closed:

  | Trainer           | Party                                               | Why                                                      |
  | ----------------- | --------------------------------------------------- | -------------------------------------------------------- |
  | Novak             | Elofly 13                                           | sees (12,30) and (12,31), the only way                   |
  | Twig              | Aardorn 11, Foofle 11                               | sees (24,15) and (25,15), the only way                   |
  | Weaver            | Pythwire 12, Squabbit 12                            | sees (17,9), the only way                                |
  | Zoolander         | Eruptibus 14, Rockat 14, Forturtle 16, Grinflare 16 | has the sledgehammer for the boulder                     |
  | the rookie, "???" | Cardiling 16                                        | behind the inn; sees (1,3), and stands on the other tile |

  Connor, Curie, Roxby, Surat and Wanda can be left out. All ten: `baseline/battle/spyder_route3_zoolander`.

- **B7** The rest of the way: with the boulder in place the inn can't be reached from Leather Town. See
  `baseline/event/route3-boulder`, and `baseline/event/shaft-plan` for what happens before the inn.

### Signs and miners

- **B8** Outputs `press`, `talk`; sign-inn-1, miner1-1, miner2-1, miner3-1:

  | Who             | Tile, facing  | A from                      | Text                                                    |
  | --------------- | ------------- | --------------------------- | ------------------------------------------------------- |
  | Sign            | (9,3)         | (9,2), (8,3), (10,3), (9,4) | "Welcome to the Wayfarer Inn!"                          |
  | Miner 1, blue   | (27,36) left  | (26,36), (28,36)            | "Big machinery is coming!"                              |
  | Miner 2, red    | (37,15) left  | (36,15), (38,15)            | "I love drilling machines!"                             |
  | Miner 3, yellow | (35,10) right | (35,9), (34,10), (36,10)    | "Enormous machines used for surface mining? Draglines!" |

  A was pressed from 806 tiles in four directions. Nothing else answers, apart from the trainers and the boulder: not the cars,
  pillars, crystals, jars or statues.

### Ledges

- **B9** 34 steps go over a ledge, two tiles at once and one way only. They are listed in reach.json (`carried_further`).

### Wild monsters

- **B10** Two tables. Grass: 14 small zones, `spyder_route3`, a chance of 11 in 100 a step. Sand: seven big ones,
  `spyder_route3_desert`, 3 in 100 a step. The sand zones cover nearly all the sand, by day and by night, also the green parts
  inside their rectangles (output `grass`, "zones": left, top, width, height).
- **B11** 40,000 rolls of upstream's own tables (outputs `grass 12`, `grass 22`). Each level is as likely as the others:

  | Where, when  | Monsters                                                                                |
  | ------------ | --------------------------------------------------------------------------------------- |
  | grass, day   | Cardiling, Elofly, Shybulb 30% each, 7 to 10; Squabbit 10%, 8 to 11                     |
  | grass, night | the same shares, all 9 to 12                                                            |
  | sand, day    | Pawsand 43%, 7 to 10; Tumblequill 43%, 8 to 11; Seirein 14%, 7 to 10                    |
  | sand, night  | Baoby 23%, 7 to 10; Imbrickcile, Selket, Seirein 23% each, 9 to 12; Pawsand 8%, 9 to 12 |

  Three battles were opened: wild-grass-day.png, wild-desert-day.png, wild-desert-night.png.

- **B12** Music `music_the_wild_places`. The backdrop is `sand` by day and `night_sand` at night, in the grass too.

## Every event of the map

| Event                                                                                               | Fact                                      |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Teleport to Leather Town (5), Wayfarer Inn (3), Route 4 (2)                                         | B4                                        |
| Sign: Wayfarer Inn; Create and Talk for Miner 1 to 3                                                | B8                                        |
| Create Boulder, Talk Boulder                                                                        | `baseline/event/route3-boulder`           |
| Shaft Plot Revealed (2)                                                                             | `baseline/event/shaft-plan`               |
| Everything of Zoolander, Rookie, Enforcer (Weaver), Novak, Curie, Connor, Wanda, Twig, Surat, Roxby | `baseline/battle/spyder_route3_zoolander` |
| encounter 3 (21)                                                                                    | B10, B11                                  |
| Route Music, Environment Day, Environment Night                                                     | B12                                       |

## Notes

- The text `spyder_route3_sign` is in the language file, but no map uses it (searched, not seen).
- reach.json lists 82 tiles as `cut_off_by_npcs`: nearly all are the north, behind the boulder.
- Mom at home changes her words once Zoolander is beaten: `baseline/event/mom-later-lines`, B2.

## Assets

- `mods/tuxemon/maps/spyder_route3.tmx`

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_route3/capture.py"
for part in day night press west talk "grass 12" "grass 22"; do $R $part; done
$R wild 12 1 grass; $R wild 12 1 desert; $R wild 22 1 desert
baseline/tools/run baseline/tools/walkability.py spyder_route3 --verify
```
