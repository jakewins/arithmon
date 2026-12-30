# STORY-0273: journal

## 2026-12-30: built

- `wild_encounter`, `random_integer`, `set_random_variable` and `cooldown_days` exist. `random_encounter` and `wild_encounter`
  open the battle with the same function (`event/wildBattle.ts`). No file of the battle itself is changed.
- `cooldown_days` only asks. When an event has run, the engine tells its conditions, and then the wait starts: in the same frame in
  which the present is drawn. So a save holds both or neither.
- After a lost battle the event of a `wild_encounter` goes on without its texts, and then the journey starts.
- 19 of the 20 left-out events are back: Drokoro (2), Volcoli, Scoop 4 (7), Eliane (2), six of the wrong answers, and Kernel's with one
  more condition. The maps were converted again, and only those five changed. The player cannot reach any of the five yet: the
  statues in Cotton Town and the brute at the tunnel stand in the way, and Timber Town is not open.

### Results per baseline fact

Played in the browser with `qa/local/wild` (not in git), and in `scripted-wild-battle.test.ts`.

| Fact     | Result                                                                                                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1       | Same for Drokoro, Volcoli, Kernel, the first Lapinou and Landrace. The Cochinis were not played. Blasdoor cannot start, as upstream                                                         |
| B2       | Same: wild, with FIGHT, TUXEMON, ITEM and RUN. Balls and running work                                                                                                                       |
| B3, B4   | Same: 7500 for the three of level 50, 2700 for Lapinou, no money. 4800 for Sludgehog, not in the baseline                                                                                   |
| B5       | Same: the money factor is not read                                                                                                                                                          |
| B6       | Same for every end that was played, see below                                                                                                                                               |
| B7       | `battle_last_result` is as upstream. `battle_last_monster_name`, `_level` and `_type` are not set: nothing in the campaign or in our code reads them. So the second criterion is not ticked |
| B8       | Differs as decided: no battle, no variable, the monster stays                                                                                                                               |
| B9       | Same after winning and running                                                                                                                                                              |
| B10      | Same: the background is not read                                                                                                                                                            |
| B11, B12 | Not built: no event of the campaign gives a color or an item, and our battles start without a flash                                                                                         |
| B13, B14 | Same                                                                                                                                                                                        |
| B15      | Same as "forced": the texts, one of four items, the number, and the egg with 9                                                                                                              |
| B16      | Same: from midnight on                                                                                                                                                                      |
| B17      | Differs as decided: she gives one present a day                                                                                                                                             |

|          | won | caught | ran | lost | team fainted before |
| -------- | --- | ------ | --- | ---- | ------------------- |
| Drokoro  | yes | yes    | yes | yes  | yes                 |
| Volcoli  | yes |        | yes |      |                     |
| Kernel   | yes |        | yes | yes  |                     |
| Lapinou  | yes | yes    | yes | yes  | yes                 |
| Landrace | yes | yes    | yes | yes  |                     |

A caught Drokoro goes to the kennel when the party is full. After each, the variable and the character were as decided and the player could walk. Drokoro (won, ran) and Lapinou (lost) also with a
picture that hangs for 150 to 500 ms again and again.

### The present

- Page closed in her first text: no present and no wait after the load, and she gives it then.
- Saved after the present and loaded: nothing twice.
- The clock goes back a day and forward again: nothing twice.
- An old save has no `elianeflower`, so she gives at once. The bag has no limit, and the egg is an item too, so a full party does not matter.
- A clock that was wrong by more than a week when she gave: she waits until the next midnight, not for years. This is ours. So a clock
  that goes back more than a week and then forward again can give a second present for one day.

### Deliberate differences

- Those of "Decided by the coordinator", and B7, B11 and B12 above.
- With a fainted team the event ends for all of these monsters, not for Drokoro only.
- `PC7 No` stays out. Upstream gives it the right answer, and it would start a battle again without end.

### Seen, and not changed

- Data Center: after a right answer at any of the seven computers, "Correct!" comes again without end, and the player is stuck. Played at computer 7. The events
  have no condition that ends them. It was so before this story. For STORY-0313.
- Scoop 4: two Lapinous are made on one tile. If the player talks to both at once, one battle takes both away. For STORY-0300.
- `remove_collision` is still missing (STORY-0279). Until then the tiles of Drokoro, (12..17,2) and (13..16,3..4), and of Volcoli,
  (6..7,18..19), stay closed after they are gone. So the way behind Drokoro does not open.
- The number for the egg is drawn again with each present, as upstream. A 9 is lost if the player does not go to the house before the next.

### Not checked

- The Cochinis, the second and third Lapinou by themselves, and Volcoli caught or lost.
- What upstream does with two Lapinous on one tile, and with Kernel after a lost battle. Ours plays Billie's scene first and then takes the player away.

## 2026-12-30: review, PASS

Reviewed by an agent who did not write the change, on `main` 0fbce7fa. See QA.md. Two comments made shorter. The second criterion is ticked although
`battle_last_monster_name`, `_level` and `_type` stay unset: the coordinator accepted it, and nothing in upstream reads them.
The findings about the computers of the Data Center are now in STORY-0313, and those about the two Lapinous in STORY-0300.
`remove_collision` belongs to STORY-0279, which is built in another branch.
