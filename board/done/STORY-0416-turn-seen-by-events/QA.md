# QA: events see the player turn before the step

**Verdict: PASS**

- Baseline: `baseline/mechanic/event-order` B41 to B43. `capture.py turn`, `doors town 0` and `doors museum 0` were run again and print what it says.
- QA by the reviewer, who did not write the change.

| Fact                                     | Result | Evidence                                                                                          |
| ---------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| B41, B42                                 | pass   | the tests of `event-loop.test.ts`, four directions                                                |
| B43, Scoop and clinic from both sides    | pass   | real keys with repeats, hangs of 0, 100, 300 and 500 ms: 16 of 16 go in                           |
| B43, lines of the gallery and the museum | pass   | from in front and from the side, hangs of 0 and 300 ms, 18 cases: each asks once                  |
| Sight                                    | pass   | 14 maps with such events: 4,464 cases, on both versions the same event on the same tile and frame |
| Walking as before                        | pass   | see STORY-0414                                                                                    |

## Not checked

- The five doors of B43 in Flower City and the art shop with hangs. The doors beyond Flower City. Both only by the builder.
