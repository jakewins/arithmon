# QA of STORY-0301: PASS

By a reviewer who did not write the change. Greta's loss and the rhincus fossil were played again upstream with `capture.py`.

| Baseline                                    | Result                | Evidence                                                                                                            |
| ------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| map/spyder_tunnel B1, B2                    | pass                  | The whole map beside upstream's picture, by day and night: only people stand elsewhere. Walkability: no differences |
| B3, B4, B6                                  | pass                  | All 16 doors with a held key, by day and by night: right tile and facing, and the player can walk on                |
| B7 to B9                                    | pass                  | `qa/interactables.ts`: 24 work, none fails                                                                          |
| B10                                         | differs on purpose    | `grass` by day, `night_grass` at night, after each door and each load                                               |
| B5, the doors in water                      | not checked           | STORY-0307                                                                                                          |
| map/spyder_tunnel_below B1 to B6, B8 to B10 | pass                  | As above, by day and night, and walkability also with both fossils taken; `qa/interactables.ts`: 13 work            |
| B7, B12                                     | differ on purpose     | The town's tune after every door, battle and load                                                                   |
| B11                                         | pass                  | Counted, see below                                                                                                  |
| event/fossils B1 to B3, B5                  | pass                  | Once from each of the six sides, gone on the next visit                                                             |
| battle/spyder_tunnelb_greta B1 to B5        | pass, bats on purpose | Every sight tile from every side that is open; words, monsters, silent after a win                                  |

- **Real battles**: Meitner and Greta, each won (level 60, $220 and $960) and lost (level 8, at night). After the loss both fight again.
- **Wild monsters**, walked: by day 36 in 294 steps, at night 28 in 328. Together 10.3%, where the rule gives 9.2%. Kinds and levels as upstream's table.
- **Weak party**: a save with 3 HP on each of the three stairs loads there. A loss in the cave at night ends in Timber Town's clinic,
  one step from the nurse, who heals for nothing. No money is lost.
- **Simulated again**, own program: Greta at level 25 with two helpers 86% (table 87); the way by day 47 (13), table 53 (16); at night at level 30,
  any technique, 32 (30), table 26 (26); at night at level 25 with five helpers 62 (49), table 65 (49).
- **Drawing order**: the player above and below Greta, the nurse and Lute, below Beryll and the rhincus fossil, above Meitner: right.

## Old saves

Nobody who may be there is sent back. In Nimrod the rebel can't be avoided on the way to the back door (searched over all tiles), so who came on
foot has a win. The captain sets `captainreturns`. The surfboard comes after Arachne, in Timber Town, so who swims has one of the two as well.
Losing or fleeing changes nothing: a win stays in the save, and nobody can flee from a trainer.

## The fossils

Played with Denzel's Vivipere: USE, choose Vivipere, "VIVIPERE is trying to evolve into VIVIDACTIL. Allow evolution?" The cursor is on NO, and NO keeps the
fossil. YES takes it. Nothing says so, before or after. The two fossils exist once, and the Achievement Maniac's mission needs both, so it can then
never be finished. Upstream is the same. Petrified dung does the same for a Vivipere, but comes with STORY-0310.
