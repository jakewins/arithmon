---
feature: Route A
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routea.tmx
  - mods/tuxemon/db/encounter/spyder_routea.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_routea
  tile: [7, 38]
  facing: up
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]]
---

# Route A

## Summary

The park between Flower City and the mansion. Its path winds round the hedge on the east side. **Three fights can't be avoided: Koan, Billie, Rosy**. Everyone else can be passed.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** Look: map.png by day, map-night.png at night. The same twelve people and three parcels at both times, all standing still (outputs `day`, `night`).
- **B2** Walkability: 318 tiles, walkability.json and reach.json. Every step was walked (`walkability.py --verify`, no mismatch). They are two parts that don't touch: the park with 244 tiles, and the roof terrace of the mansion with 59.
  The other 15 are the tiles that people and parcels stand on.
- **B3** Doors (output `press`):

  | From                                    | To                                             |
  | --------------------------------------- | ---------------------------------------------- |
  | (7,39), (8,39) going down               | spyder_flower_city (27,0), (28,0), facing down |
  | (6,12), (7,12) going up, the front door | spyder_mansion (10,17), facing up              |
  | (5,6) going up, the left hole           | spyder_mansion_top (7,18), facing up           |
  | (8,6) going up, the right hole          | spyder_mansion_top (10,18), facing up          |

- **B4** **The terrace with the two holes can be reached only from the top floor of the mansion**, and the holes are the only way off it. The Super Potion at (10,6) lies there.
- **B5** The ledge (14..17,36) can only be jumped down, from (14..17,35) to (14..17,37). It leads back to the entrance, so nobody is caught. There is no place on the map from which the player can't get back.
- **B6** The fights that can't be avoided, in this order (from walkability.json with each line of sight closed):

  | Who    | Where                               | Team                                                                                                            |
  | ------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------- |
  | Koan   | (3..5,37), just inside the entrance | Shybulb 12, Budaye 12                                                                                           |
  | Billie | (16..17,18), on the east side       | Budaye 20 (or what Billie took), Cardiwing 17, Eyesore 17, Viviphyta 17: `baseline/battle/spyder_billie-routea` |
  | Rosy   | (11,18..19), before the mansion     | Shammer 16                                                                                                      |

  Lexi must be fought for the Cureall, Connie for the Tea. Doris, Dagger, Lotu and Joe guard nothing. All eight who fight by sight: `baseline/battle/spyder_routea_doris`. Vince fights the third time he is spoken to: `baseline/npc/spyder_routea_vince`.

- **B7** The nurse at (5,27) can be reached with only Koan beaten, from above, right and below: "Hey, you look tired. Let me help you feel better!", the screen goes dark for a moment, "All healed up! Now, let's get you back on your feet and get you moving
  again." (nurse-1.png). All monsters at full HP, free, as often as one likes, no sound (output `talk`). She does not become the place to wake up. **She is the last help before Billie and Rosy.**
- **B8** John at (6,15): "It's funny" / "I come to the park to get away from people" / "but I always end up running into someone I know!" Jarod at (17,12): "It's so quiet here." / "It's a nice break from the noise of the city." The same each time (output `talk`).
- **B9** Three parcels, each once, also after another map. The text is only the name, in the middle of the screen, without a sound (output `talk`):

  | Parcel              | From                | Variable             |
  | ------------------- | ------------------- | -------------------- |
  | Super Potion (10,6) | above, right, below | `routea_super:yes`   |
  | Tea (14,24)         | below               | `routea_tea:yes`     |
  | Cureall (4,30)      | left                | `routea_cureall:yes` |

- **B10** Nothing else answers to A: tried from 305 tiles in four directions (output `press`). There is no sign.

### Wild monsters

- **B11** Seven zones of high grass (output `grass`, "zones": left, top, width, height), a chance of 11 in 100 a step.
- **B12** 40,000 rolls of upstream's own table (outputs `grass 12`, `grass 22`). Each level is as likely as the others:

  | When  | Monsters                                                           |
  | ----- | ------------------------------------------------------------------ |
  | day   | Shybulb 41%, Katapill 41%, Anoleaf 18%, all 12 to 15               |
  | night | Katapill 47%, Vamporm 20%, Anoleaf 20%, Wolffsky 13%, all 14 to 18 |

  Pictures: wild-day.png, wild-night.png.

- **B13** The backdrop is `grass`, at night `night_grass`. **The map asks for no music**: the tune of Flower City or the mansion goes on.

## Every event of the map

| Event                                                                             | Fact                                   |
| --------------------------------------------------------------------------------- | -------------------------------------- |
| Teleport to Flower City (2), Teleport to Mansion (2), Teleport to Top (2)         | B3                                     |
| encounter 3 (7)                                                                   | B11, B12                               |
| Create and Talk Nurse                                                             | B7                                     |
| Create and Talk Maniac, Firefighter                                               | B8                                     |
| Create and Talk for Super Potion, Tea, Cureall                                    | B9                                     |
| Environment Day, Environment Night                                                | B13                                    |
| Billie                                                                            | `baseline/battle/spyder_billie-routea` |
| Create, Talk and Post Talk for Doris, Dagger, Koan, Lexi, Lotu, Connie, Joe, Rosy | `baseline/battle/spyder_routea_doris`  |
| Create Vince, Talk Vince1 to 4                                                    | `baseline/npc/spyder_routea_vince`     |

## Looks like a fault upstream

- **After a battle the battle music goes on** until the player leaves the map, because the map asks for no music (output `wild`: `music_battle_loop` after the battle). The same as on Route 4.

## Notes

- The variables `routea_cureall`, `routea_super` and `routea_tea` free the tile of their parcel. `routeabillie` changes no tile.

## Assets

- `mods/tuxemon/mods/tuxemon/maps/spyder_routea.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_routea --verify
R="baseline/tools/run baseline/map/spyder_routea/capture.py"
$R day; $R night; $R press; $R talk; $R grass 12; $R grass 22; $R wild 12 1; $R wild 22 1
```
