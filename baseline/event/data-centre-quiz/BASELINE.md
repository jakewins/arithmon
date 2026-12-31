---
feature: The questions in the data centre
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_datacenter.tmx
  - mods/tuxemon/db/monster
setup:
  map: spyder_datacenter
  tile: [2, 18]
  variables: driver default (`POST_INTRO`), kernelquest, bumpintomom, kernelquestbegin and routebbillie yes
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The questions in the data centre

Pictures and script: `baseline/map/spyder_datacenter`.

## Summary

Seven computers ask one question each, with three monsters to choose from. A right answer opens a screen, and then holds the player for good. A wrong one does nothing.

## Behavior

- **B1** A at the computer from below. The question comes alone. When it is closed, the three names come in a box without it (pc10.png), the first one marked.

  | Computer    | Question                         | Answers, the right one marked         | Screen     | Why (from source, not observed: `db/monster`)                     |
  | ----------- | -------------------------------- | ------------------------------------- | ---------- | ----------------------------------------------------------------- |
  | 4, (4,8)    | "Which is the lightest monster?" | **Snokari**, Woodoor, Furnursus       | 5, (2,7)   | `weight` 45, 46, 47                                               |
  | 5, (11,8)   | "10010000"                       | **Shammer**, Drokoro, Rhincus         | 6, (8,7)   | 144 in binary, its number (`txmn_id`); the others are 145 and 143 |
  | 6, (17,8)   | "1001101"                        | **Shybulb**, Ruption, Narcileaf       | 7, (14,7)  | 77; the others 76 and 78                                          |
  | 7, (7,13)   | "Which is the tallest monster?"  | Pythock, **Snarlon**, Pigabyte        | 3, (5,12)  | `height` 154, 160, 155                                            |
  | 8, (14,13)  | "Which is the smallest monster?" | **Ignibus**, Squink, Possessun        | 4, (17,12) | `height` 68, 70, 69                                               |
  | 9, (11,18)  | "Which is the heaviest monster?" | Apeoro, **Jemuar**, Mauai             | 1, (8,17)  | `weight` 145, 150, 139                                            |
  | 10, (17,18) | "11000001"                       | **Baobaraffe**, Statursus, Exclawvate | 2, (14,17) | 193; the others 191 and 195                                       |

- **B2** A right answer: the screen is gone, `datascreenN:yes`, and "Correct!" (stuck10.png). Then "Correct!" again, without end. In 20 seconds of taps with a direction held, 120 texts came, the player was never free and never moved (output `escape`). Seen at all seven (outputs `quiz`).
- **B3** A wrong answer, or B: nothing, no text and no battle. The computer can be asked again at once (tried at 7, 8 and 9, B only at 9).
- **B4** At computer 7 the right answer brings "Correct!", "Wrong!", "Correct!" and a wild Blasdoor 40, and holds the player as well.

## Every event

| Event                             | Fact                                                    |
| --------------------------------- | ------------------------------------------------------- |
| PC4 to PC10                       | B1, B3                                                  |
| PC4 Yes to PC10 Yes               | B2                                                      |
| PC4 No to PC10 No, without PC7 No | never run: they ask one variable for two values at once |
| PC7 No                            | B4                                                      |
| Create Screen1 to Create Screen7  | B1, B2                                                  |

## Looks like a fault upstream

- **B2: the Kernel's quest can't be finished.** No condition ends the Yes events. `not variable_set datascreenN:yes` would.
- The six No events never run, and PC7 No runs on the right answer. As they are written, a wrong answer was meant to say "Wrong!", bring a Blasdoor 40 and open the screen all the same.

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_datacenter/capture.py"
for m in "quiz 4 snokari" "quiz 5 shammer" "quiz 6 shybulb" "quiz 7 pythock pigabyte snarlon" "quiz 8 squink possessun ignibus" "quiz 9 apeoro mauai cancel jemuar" "quiz 10 baobaraffe" "escape 10 baobaraffe"; do $R $m; done
```
