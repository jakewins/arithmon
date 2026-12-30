# QA: Scripted wild battles, dice and the daily present

**Verdict: PASS**

- Baseline: baseline/mechanic/scripted-wild-battle
- Our commit: STORY-0273 (c021dd72), on `main` 0fbce7fa (STORY-0535)
- QA by: the reviewer agent, who did not write the change

Headless Chromium. Texts, menus and running with real keys. Balls were thrown through the debug bridge with fixed dice, the enemy
set to 1 HP, and other Scoop animals moved away, to keep the runs short.

| Fact       | Result                                                                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B1, B2     | played: Drokoro, Volcoli, Kernel, three Lapinous, three Cochinis, Landrace. Right monster, level, factor, wild. Blasdoor cannot start, as upstream                                                                                         |
| B3, B4     | 7500 for level 50, 2700 for Lapinou and Cochini, 4800 for Sludgehog                                                                                                                                                                        |
| B5, B10    | the values are not read                                                                                                                                                                                                                    |
| B6         | every monster of B1 won, caught, ran and lost, except the first Lapinou caught and run in this review (the builder played them): variable set, character gone, the player walks. After a loss: awake in the cafe, no text after the battle |
| Full party | Drokoro, Volcoli, Kernel, Sludgehog, a Cochini and a Lapinou went to the kennel                                                                                                                                                            |
| With hangs | Volcoli, Landrace and Lapinou lost, Drokoro ran, a Cochini won: the same                                                                                                                                                                   |
| B7         | `battle_last_result` as upstream. The three `battle_last_monster_*` variables stay unset: in upstream only `combat/utils.py` writes them, and no map, script, text or code reads them                                                      |
| B8         | differs as decided. A fainted team goes on its journey before it can talk, so this was seen in the test only                                                                                                                               |
| B9         | Billie's scene follows after each end and finishes                                                                                                                                                                                         |
| B11, B12   | not built: no campaign event uses them                                                                                                                                                                                                     |
| B13, B14   | by the tests                                                                                                                                                                                                                               |
| B15 to B17 | differ as decided, see below                                                                                                                                                                                                               |

## The gardener

The clock of the page was moved. She gives one present at 23:59, none again, one at 0:01, none again. Clock back one day or a week and
forward: none twice. Clock five years ahead: she gives, then waits until the next midnight of the right clock. Midnight during her text: one
present, and none more that day. Saved after each of 0 to 11 key presses and loaded: one present in all. The day number is upstream's
`toordinal` and steps at midnight in five time zones, with summer time.

The rule about a wait that is a week too long is three lines, touches nobody whose clock is right, and at worst gives one present too many or
a wait of eight days. Kept.

## Nothing changes for the player yet

- A flood fill over the collision data from Cotton Town, Leather Town and Paper Town, with the people in the way, reaches 44 maps and none of the five.
  Held shut by: the statues and the brute in Cotton Town (Benden, Drokoro), and the two signs in Flower City (a win over Tru in Nimrod).
  The captain's boat does not go to Timber Town or Candy Port, because no event sets `seentimber` or `seencandy`.
- Saves from Cotton Town and Leather Town load, and the player walks.
- Random battles, with keys held, hangs, at 12:00 and 23:00: Route 1, Route 2 and the park gave 63 battles in 660 steps, one in 10.5.
  The data says 11%, one in 9.1. Monsters fit the hour. route2-encounters-test and citypark-test pass.

## Changed in the review

Two comments that were longer than 200 characters. No code.

## Not checked

- Balls thrown through the bag, except by the builder. The egg in Candy House 3.
- What upstream does with two Lapinous on one tile.
