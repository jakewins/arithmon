---
feature: The mining division of Shaft in Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_shaft1.tmx
setup:
  map: spyder_leather_town (17,4), below the door
  variables: driver default (`POST_INTRO`)
  money: 500
---

# The mining division of Shaft in Leather Town

## Summary

A hall of 15x15 with a drilling machine and five miners who talk. No fights, no items, no variables.

## Behavior

- **B1** Look: map.png. 130 tiles can be reached; every step between them was walked (418; walkability.json, reach.json).
- **B2** Door: Leather Town (17,3), going up, leads to (12,14), facing up. Going down from (12,14) or (13,14) leads to (17,4), facing
  down (output `room`).
- **B3** No music of its own: `music_town_theme` goes on.
- **B4** Five people. They stand still, turn to the player when asked and say the same every time (output `talk`):

  | Who        | At            | Pages                                                                                                                                                                                                                 |
  | ---------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Cole       | (4,8), up     | "It is important to protect indigenous people, land... but we cannot criminalize the miners" / "who are looking for a living to survive. What matters is that the miners are protected!"                              |
  | Rutherford | (8,4), up     | "Shaft leader is a thinker and doer. She is not a talker. She has met twice with the miners. It shows quality." / "It shows her plans for Fondent. Our leader has been consistent when it comes to climate change."   |
  | Beryll     | (8,8), up     | "In Fondent alone there are about a dozen locations where illegal or artisan mining is going on" / "but Shaft is viewed as evil."                                                                                     |
  | Surat      | (12,6), right | "To streamline the mining sector, someone started to give certificates to those qualified to mine." / "The entity? Omnichannel! And Shaft is the scapegoat."                                                          |
  | Roxby      | (4,13), right | "Some islands in the archipelago are completely taken over by mining. It is not possible to differentiate" / "between an indigenous community and a mining area. There is not even water to drink. Shaft is against!" |

- **B5** The sign on (10,10..11), the end of the wall, says "Journey to the Center of the Earth!". It can be read from the left, the right and below.
- **B6** The machine, the computer and the crates say nothing (A from all 130 tiles, output `room`).

## Every event of the map

| Event                     | Does |
| ------------------------- | ---- |
| Create NPCs, Guy1 to Guy5 | B4   |
| Sign                      | B5   |
| Outside                   | B2   |

## Looks like a fault upstream

- **The player can walk on the wall** below the machine: (0..7,9) and (0..7,10) are drawn as a wall and are open. Only (0..7,11) is closed.
  It is also the only way into the west half: Beryll and Rutherford stand in its two openings (computed from walkability.json).

## Notes

- Strength of trainers: there are none here. Beryll, Surat and Roxby share their names with trainers of other maps.

## Reproduce

```bash
for part in room talk; do baseline/tools/run baseline/map/spyder_leather_shaft1/capture.py $part; done
baseline/tools/run baseline/tools/walkability.py spyder_leather_shaft1 --verify
```
