# QA: keys held through doors

**Verdict: PASS**, with one fix of the reviewer

- Baseline: `baseline/mechanic/keys-through-doors`. Five of its cases were run again upstream and print what it says.
- QA by the reviewer, who did not write the change. Nobody else has reviewed the fix below and the change of `qa/harness.ts`.
- Keys are real ones in headless Chromium. They repeat after 400 ms, 30 times a second, as those of a real keyboard.

| Fact                              | Result             | Evidence                                                                                                                                                                                                           |
| --------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B1, B2 walks on                   | pass               | one tile of each of 151 doors of 44 maps up to Flower City, held. With hangs of 300 ms: all but the five where a scene starts one step before the door. The door to the Dragons Cave stays shut, as its event says |
| B3 stands or a scene starts       | pass               | same runs. Scenes that start are in front of the player, as upstream                                                                                                                                               |
| B4, B8                            | not checked        | only by the builder                                                                                                                                                                                                |
| B5                                | differs on purpose | nobody goes back through the door in 3.6 seconds, at any door                                                                                                                                                      |
| B6 let go in the fade             | pass               | at the same doors but the five, let go in the fade out, and after the arrival: stands. With hangs of 400 ms: 78 doors, only in the fade out                                                                        |
| Nobody is stuck                   | pass               | after each door the player can take a step                                                                                                                                                                         |
| B7 another key in the fade        | not checked        | only by the builder                                                                                                                                                                                                |
| Answers                           | pass               | up held at the lines asks once, also after YES. The next press acts                                                                                                                                                |
| Map loads slowly, or not at first | pass               | held: walks on. Let go in the meantime: stands                                                                                                                                                                     |
| Battle, menu                      | pass               | let go in there: nobody walks after it                                                                                                                                                                             |
| The window loses the focus        | failed, fixed      | see below                                                                                                                                                                                                          |

## Walking against `main`

The same random keys on both versions on a fixed clock, frame by frame: position to the pixel, all characters. Repeats start after 250 to 500 ms, 25 to 35 a second.
Frames of 7, 17 and 33 ms, and hangs of 50 to 500 ms.

229 runs with 140,485 frames: 227 are the same. The other two are the museum's line, which asks now, and a door that opens one frame sooner.
What came up: 4,818 steps, 1,092 of them running and 15 over a ledge, 390 corners, 498 turns without a step, 812 steps that began in a hang, 5,412 frames with two arrows,
2,387 frames held up by a character and 68 by one that walks.

## Fixed in the review

- **The player walked on after the window had lost the focus**, until the next press. Phaser lets go of the keys, but forgets that in all scenes as soon as one has stopped,
  for example the menu. `main` did it too. With this story the walk would have gone on through doors.
- `qa/harness.ts` repeats held keys. All scripts that walk pass with it.
- `qa/indoor-camera-follow.ts` walked onto the line of the gallery, and to where Billie comes. The script was wrong, not the game.
