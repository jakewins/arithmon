# STORY-0314: journal

## 2026-12-31: built

Both maps came with STORY-0238. New: the doors in Timber Town are open, the last two scenes play, and old saves have one rule. **Lands together with STORY-0312 and STORY-0313**, which gives the gold pass.

- **Midas** comes when the last words of both Augustus and Musa are read (`walledmusa`, `walledaugustus`, variables of ours). In upstream he starts under the closing battle and crashes.
- **Billie** comes when Midas has walked out. The player waits while Midas walks.
- **The win over Midas sets `walledmidas:yes`**, before his words. So he then stands outside and greets all, and the doorman has upstream's extra line.
- Both start only in the hall. Upstream starts them for a player in a bedroom too, where no way leads.
- **Old saves** (`leaveWalledGarden`): in the garden, or in the yard behind the doorman, without the gold pass or without the board, a save goes on at (31,24) in the town. `isInGarden` and the two lines in
  `CUT_OFF_MAPS` are gone.

### Result for each fact

| Baseline                         | Same           | Differs on purpose                                                     | Not checked |
| -------------------------------- | -------------- | ---------------------------------------------------------------------- | ----------- |
| map/spyder_timber_walledgarden1  | B1 to B6       |                                                                        |             |
| map/spyder_timber_walledgarden2  | B1 to B7       |                                                                        |             |
| battle/spyder_walled_midas       | B1, B3, B5, B6 | B2, B4: no crash, he waits for the last words, and Billie for his exit |             |
| event/billies-last-words         | B1, B2         | B3: no text is left standing                                           |             |
| map/spyder_timber_town, B11, B12 | both           | B14: `walledmidas` is set now                                          |             |

- **Doors**: all six ways, there and back, by keys. Upstream's tile and facing, `music_cathedral_theme` in both rooms.
- **Trainers**: each tile of each sight, stepped on from each side: the recorded party and words, then free. All 13 won and 12 lost in real battles, Midas lost by a test that ended the battle. Prizes as
  recorded, Midas 1600. Fugger paid 1000 once instead of 1500: a monster that the player never hurt pays nothing, as upstream. After a loss the player wakes in the stored clinic with the money.
- **Last scenes**: Augustus last and Musa last, each with a real win over Midas. Lost to Midas, then entered again: he comes at once. Loaded after each end: nothing starts again.
  An evolution between Midas and Billie doesn't disturb them. In both bedrooms nobody comes.
- **Saves**: nine places with and without pass and board; in the garden with both, the place stays.
- **Without the pass** nobody gets in: the doorman stands in the only gap, also for a swimmer (the 40 tiles behind them, by the baseline's steps with the board), and an old save is sent out.
- **Two events on one step**: no tile has two trainers. No wild monsters here.
- **Nothing is given** in the garden, so a full bag or party changes nothing.
- `qa/walkability.ts --live 12`: no differences on both maps and Timber Town, and with `walledbillie:yes` and with only `walledmidas:yes`. Those two states are copies of the first export with the variables set, so the tool ends with 2 there.
  `qa/interactables.ts`: 18, 13 and 29 work, 0 fail. `qa/draw-order.ts`: no faults on the three maps.

- **Merged with wip/radiotower (7ca79e5e)**, by keys in one go, battles ended by the test: from the clinic's bank with the board to the doorman, who refuses; over the water to Route E, past Calliope, Aiolos and the
  five of Route B to the box with the gold pass; back, saved and loaded; past the doorman, all 13 and Billie, out to Midas. The start was set: Beaverbrook beaten, sent off by the clinic. All tests pass there.

### Simulated

One of the five first monsters at the level, helpers two levels lower (Cardiling, Aardorn; for five also Pigabyte, Polyrock, Cairfrey), evolved by level. No items. 400 runs each, full health at the start, in percent
(strongest technique / any one). The hardest single fights are Crassus, whom nobody can avoid, Astor, whom one can, and Midas.

| Level | Helpers | Crassus   | Astor     | Midas     | Musa, then Midas | Osman, Musa, Midas |
| ----- | ------- | --------- | --------- | --------- | ---------------- | ------------------ |
| 45    | 2       | 34 / 14   | 43 / 14   | 53 / 16   | 19 / 1           | 5 / 0              |
|       | 5       | 100 / 85  | 100 / 92  | 100 / 99  | 96 / 56          | 90 / 34            |
| 50    | 2       | 66 / 36   | 48 / 26   | 70 / 31   | 40 / 3           | 18 / 0             |
|       | 5       | 100 / 97  | 100 / 99  | 100 / 100 | 100 / 82         | 99 / 68            |
| 55    | 2       | 94 / 70   | 75 / 57   | 95 / 62   | 66 / 12          | 40 / 6             |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 97         | 100 / 93           |
| 60    | 2       | 98 / 89   | 92 / 73   | 98 / 78   | 80 / 33          | 64 / 20            |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 99         | 100 / 99           |

After a loss to Midas only Midas is left, with a healed party. So the column of Midas alone counts from the second try on.

### What a child gets

$1600 from Midas, $16100 from all 13. No item and no monster. Midas says that the garden is now open to all, Billie that the player scrubs up well. Nothing says that this is the end.
Outside, Midas greets everybody. The game says nowhere that they are there: the player sees them on the way out.

### Open

- **"Hoi polloi", "Villein", "pleb"** in Midas's words wait for the user.
- **The way to the garden is not clear.** Billie says "an exclusive club" in the data centre and no place. The gold pass says "It looks like someone has lost this.", and in the bag "Enjoy the Cathedral's
  deluxe services." Only the doorman connects the two, on a bank that one has to swim to. Proposal, a text of ours: in the bag "For the Walled Garden in Timber Town, across the water."
