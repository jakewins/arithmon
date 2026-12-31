# Journal: STORY-0310

## 2026-12-31: built

- **Both doors to the cave are open**, from Route C and from the Cotton Tunnel. `SHUT` in `src/game/world/water.ts` is gone.
- **The tunnel is upstream's**: it was an old file by hand, and is now imported.
- **Four events of the cave differ from upstream's** (`left-out-events.yaml`): both talks with Benden end with `dragonscavebenden:yes`, a variable of ours; Benden leads the player to (17,11) once that is set, with the keys locked; Ray waits for `dragonscavebenden2:yes`, and Ray leaves after the last words. A test in `scripted-wild-battle.test.ts` holds this, and fails with upstream's events.
- **"Mallory: "** stands before Mallory's first words, in our `en_US.po`.
- **A tune** in both maps, `music_18_nighttide_waltz`, as in the other tunnels. Upstream has none.
- **Old saves** in the tunnel without the surfboard go on in Cotton Town, (5,36): until Drokoro is met, somebody shuts the tunnel's door in the town. Saves in the cave without the board go to Leather Town, as before.
- **New baselines** `drokorogone/` for both maps: every step walked upstream with Drokoro gone (1078 and 1002 steps).

### Played, `baseline/map/spyder_dragonscave`

| Fact   | Result                                                                                                                                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1     | Background `cave`. Upstream's pictures were compared by eye for the hall of Drokoro only                                                                                                                                                                                                    |
| B2     | No difference, before Benden and with Drokoro gone, by computation and by keys                                                                                                                                                                                                              |
| B3     | Every door both ways, on upstream's tiles                                                                                                                                                                                                                                                   |
| B4     | By day 9 in 153 steps, at night 14 in 116, upstream's four kinds and levels. None after Benden is from the data                                                                                                                                                                             |
| B5     | Team and words of all six, from every sight tile and every side; the last words from every side, right after the win and on the next visit. Real wins against Tomas, Daenny, Griffin and Benden pay 350, 370, 350 and 740, Mal, Lucille 400 each. Lessa and Cailin were not fought for real |
| B6     | As upstream, with Mallory's name                                                                                                                                                                                                                                                            |
| B7, B8 | Deliberately different, see below                                                                                                                                                                                                                                                           |
| B9     | Once. Benden is at (4,15) on the next visit and silent                                                                                                                                                                                                                                      |
| B10    | All four from every side. Gone on the next visit. Ray often pays nothing, see below                                                                                                                                                                                                         |
| B11    | Deliberately different: Mal fights again after a loss                                                                                                                                                                                                                                       |
| B12    | Heals all, free                                                                                                                                                                                                                                                                             |
| B13    | See below                                                                                                                                                                                                                                                                                   |
| B14    | A loss leads to the last stored place                                                                                                                                                                                                                                                       |

### Benden, Ray and on to Mal, without leaving the map

Free after a win, a loss and a draw against Ray (the draw by Undertaker, which takes both), and after a save and a load: during Benden's first words, while Benden walks, while the player is led, during Mallory's words, between Benden's words and Ray, during Ray's first words, during the last words, after them. A save made by today's game with the player on (17,11), (18,10) or (18,11) and both beaten is free as well.

- Loaded while the player is led along the corridor, Benden can't pass and stays at (4,15). The words come all the same.
- Since the review the keys are locked while Benden leads, so nobody can stop early or leave meanwhile.

### Tru, Drokoro and the tunnel

| Fact             | Result                                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Tru B1 to B5     | Beaten 0, 1 and 2 times before: silent, fights, not there. Again after a loss. Techniques agree. A real win pays 1200 |
| Drokoro B1       | (12,4), from (13,5), (12,3), (17,4) and (11,2), and by `qa/interactables.ts` from every side                          |
| Drokoro B2 to B5 | Caught with a ball, beaten in a real battle, run from, lost: gone each time, and the way open                         |
| Tunnel B1, B2    | `cave`; no difference in both states                                                                                  |
| Tunnel B3        | Every door both ways. Shut: the words, and back to (3,14)                                                             |
| Tunnel B4        | By day 12 in 145 steps, at night 14 in 113, upstream's kinds and levels                                               |
| Tunnel B5        | Six boxes, once each                                                                                                  |
| Tunnel B6        | "You captured it" after a catch, "It... escaped!" else. Benden goes for good                                          |
| Tunnel B7        | Carlos from all four sides, 700 in a real win, the last words from all sides                                          |
| Tunnel B8, B9    | All five                                                                                                              |

**Why Tru paid 800 in one run upstream**: each monster pays 400 for every one that hurt it and still stands. In that run the attacker that beat Arthrobolt had fainted in the same turn, so it paid nothing. Our rule is the same. For the same reason Ray pays nothing when Ghosteeth uses Undertaker and takes itself out before anybody hurt it: 4 of 5 real battles.

`qa/interactables.ts`: 39 and 32 work, 0 fail. Drawing order: no faults.

### Simulated

The share of battles won, in percent: always the strongest technique / any technique. 200 battles each. A starter and helpers two levels lower.

| Battle                               | Helpers | Level 35    | 40        | 45        | 50        |
| ------------------------------------ | ------- | ----------- | --------- | --------- | --------- |
| Benden                               | 2       | 100 / 80    | 100 / 96  | 100 / 100 | 100 / 100 |
| Benden                               | 5       | 100 / 97    | 100 / 100 | 100 / 100 | 100 / 100 |
| Ray                                  | 2       | 98 / 98     | 100 / 99  | 100 / 100 | 100 / 100 |
| Ray                                  | 5       | 100 / 100   | 100 / 100 | 100 / 100 | 100 / 100 |
| Tru                                  | 2       | 42 / 14     | 65 / 40   | 86 / 71   | 97 / 89   |
| Tru                                  | 5       | 94 / 81     | 99 / 99   | 100 / 100 | 100 / 100 |
| Drokoro                              | 2       | 89 / 55     | 96 / 90   | 100 / 98  | 100 / 100 |
| Drokoro                              | 5       | 100 / 98    | 100 / 100 | 100 / 100 | 100 / 100 |
| Carlos                               | 2       | 74 / 43     | 86 / 68   | 97 / 97   | 100 / 99  |
| Carlos                               | 5       | 95 / 88     | 100 / 100 | 100 / 100 | 100 / 100 |
| Door to Benden, 4 fights, no healing | 2       | 27 / 7      | 57 / 19   | 86 / 59   | 99 / 81   |
| Door to Benden, 4 fights, no healing | 5       | 82 / 31     | 100 / 89  | 100 / 100 | 100 / 100 |
| Ray to Tru, 4 fights, no healing     | 2       | 2 / 0       | 8 / 1     | 16 / 27   | 37 / 42   |
| Ray to Tru, 4 fights, no healing     | 5       | 17 / 5      | 95 / 65   | 100 / 98  | 100 / 100 |
| Losses on the whole way              | 2       | 10.1 / 21.8 | 3.6 / 7.5 | 2.4 / 2.9 | 1.4 / 1.9 |
| Losses on the whole way              | 5       | 2.5 / 3.3   | 1.0 / 1.8 | 0.3 / 0.7 | 0.0 / 0.2 |

Again on the merged code: the whole way in one go, every door, two of the loads, the draw and the catch, both walkability checks by keys and the interactables.

The simulation leaves out the wild monsters. From Ray on, the nurse is close and free, so nobody has to fight those four in one go.

### A weak party, and coming too early

- The way back to Route C stays free wherever a rider stands (computed for each sight tile). Behind Benden no wild monster comes, and the nurse heals.
- A loss leads to the last clinic. Shortest way back to the cave's door, partly swimming: 62 steps from the middle of Paper Town, 81 from Candy Town, 115 from the clinic in Cotton Town. The riders stay beaten. From the door to Benden 53 steps, from Benden to Drokoro 44, through the tunnel 83.
- **Too early**: Nigel stands before the cave's door until `hospitalcure:yes`. The tunnel can be entered before, from the grove; the way to the cave is shut there with words, and the boxes can be taken.
- **Afterwards**: Omnichannel asks for the cure only. Nothing there waits for the cave.

## 2026-12-31: reviewed, see QA.md

- **Benden's scene waits for the last page of Benden's words**, by `dragonscavebenden:yes`. Before, it began with the win: who read for longer than about 5 seconds was dragged along with the words still open, and was healed only after Mallory's.
- **The keys are locked in that scene.** Before, a player who saved and loaded while Benden walked could run past Ray, beat Mal and be shut in behind Benden and Ray. The lock alone is not enough: put over open words, it stops the game. So both changes belong together.
- **No way is shut any more**: the rule `isShutDoor`, its calls, "This way is not open yet." and the step back are gone. A test in `maps.test.ts` holds that each door leads to a map that we have.
