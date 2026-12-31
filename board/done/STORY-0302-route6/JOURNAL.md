# Journal

## 2026-12-31: built

Changed only in `scripts/campaign/left-out-events.yaml` (entry `spyder_route6`), and imported from there: the town's tune, Rigel's and Gunner's second text again, Billie's win noted at once. No engine code changed, so `engine-audit.yaml` stays.

### Result per fact of the baselines

"Played" is in the running game. "By script" is a battle that was ended by a script.

| Fact              | Result                                                                                                                                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Map B1            | Our own tune, `music_18_nighttide_waltz`, also after each battle, by day and by night. Background grass and night_grass                                                                                                                |
| Map B2            | `qa/walkability.ts --live 24`: no differences, 53 agree, 9 not checked. Draw order: no faults                                                                                                                                          |
| Map B3            | Played: ten doors out on foot and four in from the other side, on upstream's tile. (14..19,0) of Candy Town can't be walked back through, as upstream. The four water doors: see "With the surfboard"                                  |
| Map B4            | Played from the tunnel to Candy Town and back, in two parts: Billie, Maxwell, Orion and Mungo, then Blair, Richard and Gunner. By script                                                                                               |
| Map B5, B7        | From the walkability check: no traps. (30,18) to (30,17) is shut until Gunner is beaten, and a game loaded there can leave by the door                                                                                                 |
| Map B6            | With the surfboard, see below                                                                                                                                                                                                          |
| Map B8            | 8 battles in 186 steps by day, 9 in 183 by night, all monsters and levels inside upstream's ranges. Too few to check the shares; the table is upstream's                                                                               |
| Map B10           | `qa/interactables.ts`: 46 work, 0 fail, 7 not checked (a trainer's line of sight is on the tile)                                                                                                                                       |
| Billie B1         | Played from (3,8) to (3,15), all eight tiles. From the west edge to (3,11..15), from (4,3) down to (4,8) for (3,8..10), the player then faces up                                                                                       |
| Billie B2         | Party, levels, genders and techniques agree, and the words                                                                                                                                                                             |
| Billie B3         | Eight real wins. 1400 money, last words, walks to (16,4) and goes. `route6billie` is `yes` at once, **not as upstream**. Neither her tiles nor the others start her again. A save in her walk loads without her                        |
| Billie B4         | Three real losses, `route6billie` not set. The next step on her tiles brings her again                                                                                                                                                 |
| Trainers B1 to B4 | Each lost by script (wakes at the last place, no money lost) and beaten for real once, Gunner once from each side. Words, parties and money agree. Eight say their second text again, Frances and Ping only checked by `interactables` |
| Trainers B5       | Techniques agree, but for Noctula's order: ours knows Rot, Goad, Font and Take Cover (known from the tunnel, STORY-0301)                                                                                                               |
| Log B1            | A does nothing. **We have no hatchet as an item**, so upstream's was handed to the tool code by script: "Your mighty hatchet slices the log in two.", the way is free, and it stays gone after a load and on the next visit            |
| Log B2            | Gunner goes to (28,17), the way is free from both sides, nobody there on the next visit                                                                                                                                                |
| Log B3            | Rigel stays after the win. With `route6rigel:yes` set by script, Rigel is not there                                                                                                                                                    |

States for walkability: the check exits 0 also with `route6billie:yes`, with `route6rigel:yes` (Rigel not expected) and with `spyder_log:remove_entity` (log not expected). After Gunner is beaten it was not run, because the check has no battle results. In the game (30,17) opens after the win, and so do (13,13) and (28,16) in their states.

### With the surfboard

Played in a throwaway tree of `wip/surf` and `wip/tunnel` with this story's events. The tunnel's water doors land on (0,9) and (0,10), and back on (19,29) and (19,30). Billie meets the swimmer at (3,9) and (3,10), once from each, once with a real win. After a loss from the water the player wakes in Scoop's office, walks, and no longer swims. The two water doors to Candy Town stay shut, as STORY-0307 decided. The swimming baseline: no differences, 54 agree, 8 not checked.

### Chances

400 battles each, player's monsters of one level. Percent won, strong techniques / any technique.

| Fight                              | Helpers | 30               | 35        | 40        | 45        |
| ---------------------------------- | ------- | ---------------- | --------- | --------- | --------- |
| **Billie**                         | 2       | 21 / 4           | 71 / 31   | 91 / 64   | 98 / 92   |
|                                    | 5       | 84 / 61          | 100 / 100 | 100 / 100 | 100 / 100 |
| Maxwell                            | 2       | 99 / 99          | 100 / 100 | 100 / 100 | 100 / 100 |
|                                    | 5       | 100 / 100        | 100 / 100 | 100 / 100 | 100 / 100 |
| Orion                              | 2       | 81 / 54          | 99 / 93   | 100 / 99  | 100 / 100 |
| Mungo                              | 2       | 100 / 100        | 100 / 100 | 100 / 100 | 100 / 100 |
| Blair                              | 2       | 61 / 22          | 97 / 79   | 100 / 96  | 100 / 100 |
| Richard                            | 2       | 82 / 69          | 100 / 88  | 100 / 97  | 100 / 100 |
| Gunner                             | 2       | 100 / 100        | 100 / 100 | 100 / 100 | 100 / 100 |
|                                    | 5       | 100 / 100        | 100 / 100 | 100 / 100 | 100 / 100 |
| Orion to Richard                   | 5       | 100 / 99 or more | 100 / 100 | 100 / 100 | 100 / 100 |
| **All seven in one go**            | 2       | 0 / 0            | 1 / 0     | 17 / 2    | 51 / 22   |
|                                    | 5       | 1 / 0            | 18 / 12   | 100 / 72  | 100 / 99  |
| The six after Billie               | 2       | 1 / 0            | 19 / 1    | 51 / 13   | 79 / 60   |
|                                    | 5       | 13 / 2           | 71 / 54   | 100 / 98  | 100 / 100 |
| Losses on the way through, average | 2       | 10.7 / 30.3      | 2.0 / 5.7 | 1.0 / 2.5 | 0.5 / 1.0 |
|                                    | 5       | 1.8 / 2.7        | 0.8 / 1.0 | 0.0 / 0.3 | 0.0 / 0.0 |

"In one go" is without healing. "Losses" is for a team that is healed after each loss; who is beaten stays beaten.

### How far back

Shortest way to Billie's tiles, counted on the maps, trainers on the way beaten, no grass that must be crossed.

| Healed last in                                            | Steps back                            |
| --------------------------------------------------------- | ------------------------------------- |
| Scoop's office                                            | 127                                   |
| Timber Town's café                                        | 142                                   |
| Timber Town's clinic                                      | 152                                   |
| Flower City's clinic (came by boat, healed nowhere since) | 25 to the captain, the boat, then 136 |

The nurse in the tunnel is 7 steps from Billie and 54 from the tile before Gunner. After each win a child can go back to her.

### Candy Town today

Open on foot since the maps were imported. A child finds the town with its music, the guard before Greenwash, the café, shop, houses, hospital and Greenwash by the greenhouse. The enforcer does not come and nobody takes a monster, also with a wholly infected party (played with Spyder Bite on all). The PC opens, the soldier's flashback runs and brings the player back, and the café's door opens. Every tile that can be reached from Route 6 has a way back to the tunnel, 20 maps (counted on the maps, without characters). So the door stays open.

For STORY-0303: Garvan and Trafford in the hospital give one monster back each, once, and use it up also when nothing is in the box. A child who talks to them today gets nothing back from them after the seizure, only with the cure, which opens the box.
