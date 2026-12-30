---
feature: Route 4, the wood between Route 3 and Flower City
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route4.tmx
  - mods/tuxemon/db/encounter/spyder_route4.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route4
  tile: [18, 3]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40], [nut, 40]]
---

# Route 4

## Summary

A map of 20x40. The way from Route 3 winds south between hedges and north again on the west side, to Flower City. Six trainers, a nurse, two items, and Billie at the end.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** Look: map.png by day, map-night.png at night. The same nine characters at both times. Roger and Rincewind walk about, the others stand still (outputs `day`, `night`).
- **B2** Walkability: 411 tiles, walkability.json and reach.json. Every step was walked (`walkability.py --verify`, no mismatch).
- **B3** Doors (output `press`):

  | From                       | To                                      |
  | -------------------------- | --------------------------------------- |
  | (19,2), (19,3) going right | Route 3 (0,2), (0,3), facing right      |
  | (0,4), (0,5) going left    | Flower City (39,4), (39,5), facing left |

- **B4** **Four fights can't be avoided on the way west**, in this order: Rosamund, Marshall, Beck, Billie. Wulf can be passed, on the other side of the path, and Roger and Rincewind only fight when spoken to.
  (From walkability.json with each trainer's line of sight closed.) Teams: `baseline/battle/spyder_route4_rosamund`, `baseline/battle/spyder_billie-route4`.
- **B5** The nurse at (14,2), near the way in, from left, below or right: "Hey, you look tired. Let me help you feel better!", "All better! I'm glad I could help. You were looking a bit rough there for a
  second." (nurse-1.png). All monsters at full HP, free, as often as one likes, and no sound (output `talk`). She does not become the place to wake up.
- **B6** Two parcels, each once, also after another map (output `talk`): "Super Potion" at (17,33), only from (16,33) (super-1.png), `route4_super:yes`; "Boost Ranged" at (2,3), from above, right or below
  (boost-1.png), `route4_boost:yes`. The text is only the name, in the middle of the screen, without a sound.
- **B7** Nothing else answers to A: tried from 404 tiles in four directions (output `press`). There is no sign.

### Wild monsters

- **B8** 21 zones of high grass (output `grass`, "zones": left, top, width, height), a chance of 11 in 100 a step, except (8,14), which names no chance and so has the default.
- **B9** 40,000 rolls of upstream's own table (outputs `grass 12`, `grass 22`). Each level is as likely as the others:

  | When  | Monsters                                                           |
  | ----- | ------------------------------------------------------------------ |
  | day   | Katapill, Elofly, Caper 30% each, 11 to 14; Trapsnap 10%, 12 to 15 |
  | night | the same shares, all 13 to 16                                      |

  Pictures: wild-day.png, wild-night.png.

- **B10** The backdrop is `grass`, at night `night_grass`. **The map asks for no music**: the tune of the map before goes on, `music_the_wild_places` from Route 3, `music_07_town` from Flower City (seen at both doors).

## Every event of the map

| Event                                                                           | Fact                                     |
| ------------------------------------------------------------------------------- | ---------------------------------------- |
| Teleport to Route 3 (2), Teleport to Flower City (2)                            | B3                                       |
| encounter 3 (21)                                                                | B8, B9                                   |
| Create and Talk Nurse                                                           | B5                                       |
| Create Super Potion, Super Potion, Create Boost Ranged, Boost Ranged            | B6                                       |
| Environment Day, Environment Night                                              | B10                                      |
| Billie                                                                          | `baseline/battle/spyder_billie-route4`   |
| Create, Talk and Post Talk for Marshall, Roger, Wulf, Rincewind, Rosamund, Beck | `baseline/battle/spyder_route4_rosamund` |

## Looks like a fault upstream

- **After a battle the battle music goes on** until the player leaves the map, because the map asks for no music (B10; output `wild`, "music": `music_battle_loop` after the battle, also when `music_the_wild_places` played before).

## Notes

- The variables `route4_boost`, `route4_super` and `route4billie` close no tile except those of the two parcels.

## Assets

- `mods/tuxemon/maps/spyder_route4.tmx`

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_route4/capture.py"
for part in day night press talk "grass 12" "grass 22" "wild 12 1" "wild 22 1"; do $R $part; done
baseline/tools/run baseline/tools/walkability.py spyder_route4 --verify
```
