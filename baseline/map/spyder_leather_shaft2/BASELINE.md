---
feature: The public relations office of Shaft in Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_shaft2.tmx
setup:
  map: spyder_leather_town (24,4), below the door
  variables: driver default (`POST_INTRO`)
  money: 500
---

# The public relations office of Shaft in Leather Town

## Summary

An office of 10x10 with a clerk, a visitor and three things to read. No fights, no items, no variables.

## Behavior

- **B1** Look: map.png. 51 tiles can be reached; every step between them was walked (162; walkability.json, reach.json).
- **B2** Door: Leather Town (24,3), going up, leads to (4,9), facing up. Going down from (4,9) or (5,9) leads to (24,4), facing down
  (output `room`).
- **B3** No music of its own: `music_town_theme` goes on.
- **B4** Texts, the same every time (outputs `room`, `talk`):

  | What                                        | At                                        | Pages                                                                                                                                                                                                                                                                                                                                                     |
  | ------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | the clerk, part of the picture              | (7,4), only from (7,5)                    | "Shaft is is one of the largest mining companies in the region," / "especially those that contribute to the communities."                                                                                                                                                                                                                                 |
  | Colin, stands still and turns to the player | (7,7), up                                 | "I don't trust Shaft. My geologist friend joined a team to explore the river basin" / "to determine the impact of deforestation and mining on the river and water quality." / "This will mark the first ever evaluation of carbon and mercury production in mining ponds," / "and their subsequent impact on water flowpaths, ever conducted in Fondent." |
  | the computer                                | (0..1,6), from above and below            | "Shaft promotional video on TuxTube."                                                                                                                                                                                                                                                                                                                     |
  | the papers                                  | (2..3,6), from above, below and the right | "This leaflet from the Shaft aims to gain the trust of the Fondent's people."                                                                                                                                                                                                                                                                             |
  | the left certificate                        | (4,2), from (4,3)                         | "Shaft is proud to join the top businesses in this race toward a net-zero economy" / "because we believe that climate change is not only one of the greatest risks facing Fondent," / "but also one of the greatest opportunities for sustainable innovation."                                                                                            |

- **B5** The second certificate, the copier, the sofa and the plant say nothing.

## Every event of the map

| Event                         | Does       |
| ----------------------------- | ---------- |
| Create NPCs, Skeptic          | Colin (B4) |
| Dude, PC, Papers, Achievement | B4         |
| Go Outside                    | B2         |

## Looks like a fault upstream

- "Shaft is is one of the largest mining companies": a word twice.
- The first certificate has a text, the one beside it has none.

## Notes

- Strength of trainers: there are none here.

## Reproduce

```bash
for part in room talk; do baseline/tools/run baseline/map/spyder_leather_shaft2/capture.py $part; done
baseline/tools/run baseline/tools/walkability.py spyder_leather_shaft2 --verify
```
