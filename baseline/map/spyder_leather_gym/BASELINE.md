---
feature: The gym of Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_gym.yaml
  - mods/tuxemon/maps/spyder_leather_gym.tmx
setup:
  map: spyder_leather_town (24,21), below the door
  variables: driver default (`POST_INTRO`)
  money: 500
---

# The gym of Leather Town

## Summary

A fitness room of 25x11 with seven people. The player fights nobody here. Chad and Brad fight each other:
`baseline/event/chad-versus-brad`.

## Behavior

- **B1** Look: map.png. 135 tiles can be reached; every step between them was walked (452; walkability.json, reach.json).
- **B2** Door: Leather Town (24,20), going up, leads to (1,10), facing up. Going down from (1,10) or (2,10) leads to (24,21), facing down
  (output `room`).
- **B3** Music: `music_cathedral_theme`; outside `music_town_theme` again.
- **B4** Nobody walks about (output `room`, "in a minute"). They turn to the player when asked and say the same every time:

  | Slug `spyder_leathergym_`   | At                                     | Pages                                                                                          |
  | --------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
  | chadfort                    | (5,5), down                            | "Did you look at the paper on the wall? Neverending fight between Chad and Brad."              |
  | bradfort                    | (15,9), up                             | "Yes, I can see the dark."                                                                     |
  | gigachad                    | (18,6), left                           | "Why are you here? Having a tough time? Don't worry fellow Sigma."                             |
  | virgin                      | (22,5), up                             | "I love knocking on the door, screaming and running away while someone is using the restroom!" |
  | chadine, behind the counter | (5,9), up; A on the counter from (5,7) | "Thanks for joining Chad & Brad Fondent Fitness (C&BFF), we are excited to have you on board!" |
  | chad                        | (9,9), right                           | a fight, see the event                                                                         |
  | brad                        | (12,9), left                           | a fight, see the event                                                                         |

- **B5** The paper on the wall at (6,2), read from (6,3): "Chad 0 vs Brad 0" before any fight (board-1.png).
- **B6** The machines, the punching bags and the tyres say nothing.

## Every event of the map

| Event                                                             | Does                                        |
| ----------------------------------------------------------------- | ------------------------------------------- |
| Create Brad, Bradfort, Chad, Chadfort, Chardine, Gigachad, Virgin | B4                                          |
| Brad, Chardfort, Chadine, Gigachad, Virgin                        | B4                                          |
| Board, Variables                                                  | B5                                          |
| Enviromment, Route Music                                          | the backdrop of the fights (`interior`), B3 |
| Teleport to Leather Town                                          | B2                                          |
| Chad, Bradfort, Points Chad, Points Brad                          | `baseline/event/chad-versus-brad`           |

## Looks like a fault upstream

- The events Create Brad and Create Bradfort each make the other one, and the events Brad and Bradfort belong to the other one too. The player sees
  nothing wrong.

## Reproduce

```bash
for part in room talk; do baseline/tools/run baseline/map/spyder_leather_gym/capture.py $part; done
baseline/tools/run baseline/tools/walkability.py spyder_leather_gym --verify
```
