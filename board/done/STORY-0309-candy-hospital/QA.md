# QA: STORY-0309

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the story, against the baselines that it names.

## Real battles from the seizure to the cure

A party of three (33, 31, 30, two more later), nothing cut short: losses to Dippel, Dempsey, Looten and Rhizome, each back to the clinic with all monsters and the money.
Wins over Looten, Zekar, Felu, Rakez, Luzia and Billie. Played in the old Greenwash, and Looten and the front door again in the new one.
From the lift to the table the player was set down behind Rhizome.

| Facts                  | Verdict | Seen                                                                                          |
| ---------------------- | ------- | --------------------------------------------------------------------------------------------- |
| candy_center           | pass    | Picture, tune, nurse, lift                                                                    |
| candy_hospital1, 2     | pass    | Tune, picture of the lifts. Prizes: Felu 600, Zekar 640, Rakez 600, Luzia 720                 |
| candy_hospital3        | pass    | Tune, table, Billie                                                                           |
| hospital-screen        | pass    | The builder's runs, read                                                                      |
| the-cure               | pass    | Late comers: out of the shelter, out of the daycare and one ill afterwards are immune at once |
| spyder_billie-hospital | pass    | A real win (1600) and a real loss: immune, the ward open                                      |

Omnichannel's enforcer and Nigel follow the cure: both states played.

One A at (1,17) and (9,17) brings the texts of all who stand there, upstream too. `qa/interactables.ts` calls that a fault: it knows two events of one character, not two characters on a tile.

## Chances in percent (120 battles, best move / any move)

| Trainer | Helpers | 30       | 35        | 40        |
| ------- | ------- | -------- | --------- | --------- |
| Zekar   | 2       | 79 / 43  | 98 / 88   | 100 / 99  |
| Zekar   | 5       | 99 / 100 | 100 / 100 | 100 / 100 |
| Luzia   | 2       | 73 / 28  | 100 / 74  | 100 / 96  |
| Luzia   | 5       | 100 / 93 | 100 / 100 | 100 / 100 |
| Billie  | 2       | 15 / 1   | 47 / 13   | 75 / 40   |
| Billie  | 5       | 86 / 18  | 99 / 92   | 100 / 99  |

## The child with the Nudiflot alone

Nobody is stuck: the café's door, Route 6 and the greenhouse are open, and Trafford gives one monster back without a battle (along row 19 of the second floor). Garvan costs Felu.
Battles until Looten is beaten, simulated, three wild ones after each loss (best move / any move):

| Caught in the greenhouse | 0 (Route 6) | 1       | 2       | 3       | 5       |
| ------------------------ | ----------- | ------- | ------- | ------- | ------- |
| Battles                  | 64 / 96     | 29 / 53 | 14 / 26 | 15 / 23 | 13 / 17 |
