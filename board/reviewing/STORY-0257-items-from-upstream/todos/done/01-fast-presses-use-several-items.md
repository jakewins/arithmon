# Two fast presses in a slow moment use up several items

Blocking. New in this story: on `main` the bag looked at its keys once per frame.

On the screen that asks who gets the potion, if the page hangs for a moment, two presses of SPACE use four
potions, and three presses use all nine. Phaser goes through all key events of the frame again for each new
one (see STORY-0544), and `useOn` in `src/game/scenes/BagScene.ts` runs each time, as the scene closes only later.

Real keys, 9 potions, party of three rockitten at 1 HP, page held up from inside the browser:

| Hang   | Keys                            | Potions left                       | Should be     |
| ------ | ------------------------------- | ---------------------------------- | ------------- |
| none   | SPACE, SPACE, 120 ms apart      | 8                                  | 8             |
| 150 ms | SPACE, SPACE, 40 ms apart       | 5                                  | 8             |
| 300 ms | SPACE, SPACE, 120 ms apart      | 5                                  | 8             |
| 500 ms | SPACE three times, 150 ms apart | 0                                  | 8             |
| 300 ms | DOWN, SPACE                     | 8, but the third monster is healed | 8, the second |

In the list, two DOWN in one frame move four rows. In a battle that can throw the wrong ball. Two SPACE on a
ball threw only one.

- [x] Each press counts once in the bag, at any frame rate. `MathProblemScene.ts` does it with `handledKeys`.
- [x] After an item is used or thrown, the closing bag takes no more presses, also with two different keys.
- [x] A check that fails on the code of ba51639. `qa/local/v_hang.ts` and `qa/local/v_keys.ts` are here to start from.
