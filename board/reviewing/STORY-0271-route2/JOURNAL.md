# STORY-0271: journal

## 2026-12-30: built

Marion and Graf were already in `baseline/battle/spyder_route2_roddick`. Two upstream cases were missing from Billie's baseline
and are now B10 and B11 there, from `capture_edges.py`. Wild monsters were never recorded by play, only from the data file.

### Changed

- `spyder_route2.yaml`: the nine Create, Talk and Post Talk events of the three trainers stand on upstream's tiles.
- `route2billie` is set right after the battle, see "Deliberate differences".
- `save.ts`, `correctRoute2Billie`: old saves can be wrong about Billie. See "Old saves".
- `qa/route2-billie-test.ts` walks onto the tile with a key, and checks Billie's place and that the win counts at once.

The argument order of `battle_outcome` was already upstream's.

### Evidence

Real keys in headless Chromium, `qa/local/r2.ts`, `load.ts` and `whole.ts`, and the five `qa/route2-*-test.ts`, which pass.

| Fact                                            | Result                                                                                  |
| ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| Map B1, picture at 12:00 and 23:00              | same. Colours differ by at most 1 of 255 under the rocks.                               |
| B2, B3, walkability                             | `qa/walkability.ts` with `--live 24`: 0 differences, no traps, all doors can be reached |
| B4, six doors, both ways                        | same tile, facing and music                                                             |
| B5, ledge                                       | down at x 20, 21, 22, never up                                                          |
| B6, signs                                       | same text from all 11 sides                                                             |
| B7, places of the trainers                      | same                                                                                    |
| B8, B9, `route2billie`                          | opens and closes no tile                                                                |
| B10, B11, music and background                  | same, grass by day and night_grass at night                                             |
| B12, Cotton Town to City Park without a trainer | walked                                                                                  |
| Billie B1, B2                                   | same way from all five steps, 1.7 to 1.9 s (upstream 1.9 s)                             |
| Billie B3                                       | same pictures from both tiles, compared by eye                                          |
| Billie B4, B5                                   | same three monsters with budaye, dollfin and memnomnom. Genders wait for STORY-0246     |
| Billie B6                                       | $150, 405 XP                                                                            |
| Billie B7, B8                                   | words, walks off, HP stays, does not come again                                         |
| Billie B9, loss                                 | wakes at the stored place, healed. Comes again with the same three                      |
| Billie B10, B11                                 | differ on purpose, see below                                                            |
| Roddick, Marion, Graf by A                      | party, words, money 80, 140, 170, XP 320, 490, 495. Afterwards only the line            |
| Their sight                                     | each tile from left, right and below. Nothing one tile past the end                     |
| After a loss                                    | each can be fought again. None sees a player whose party has 0 HP                       |

### Old saves

Real saves, made by playing the game of 2026-05-22 (c874b0f2), of this morning (ad884c7a) and `main` at 565bf592: Cotton Town,
Route 2 before Billie, after a win, after a loss, Roddick beaten, Marion lost to. All 18 load, the player can walk, beaten
trainers stay beaten, and the others can still be fought. Billie comes exactly for those who have not won,
not tried with one save: the May one lost to Marion, as it starts in Marion's sight. Two faults were found:

- The older games set `route2billie` after a loss too, so Billie never came again. A loss as last result now clears it.
- Whoever left while Billie walked away had won for nothing. A win on Route 2 now sets it.

Old saves keep only the last result against Billie and no map. A win there may be the first fight in Paper Town, so it
sets nothing.

### Deliberate differences

- The win counts when the battle ends. Upstream sets it last, so a player who leaves early must win again (B11). The inventory
  therefore says "same lines, other order" for "Billie encounter".
- A wild monster on Billie's tile is fought first, then Billie comes. Upstream opens Billie's words on top of it (B10). A player who
  loses to the wild monster wakes as after any loss.

### Simulation

Percent of battles won from full HP, with Dark Power full in each turn. First the strongest move, then a random move. Mean of
the five starters, 400 battles each, so 5 points either way. "Two more" are Route 1 monsters, one level lower.

| Party                | Level | Billie | Roddick | Marion  | Graf   |
| -------------------- | ----- | ------ | ------- | ------- | ------ |
| Starter alone        | 5     | 24, 11 | 39, 11  | 24, 22  | 10, 2  |
|                      | 6     | 32, 18 | 45, 16  | 39, 26  | 26, 4  |
|                      | 7     | 38, 26 | 50, 20  | 43, 30  | 54, 4  |
|                      | 8     | 49, 32 | 62, 31  | 56, 37  | 50, 10 |
| Starter and two more | 5     | 71, 35 | 69, 35  | 75, 43  | 43, 4  |
|                      | 6     | 86, 54 | 83, 55  | 92, 63  | 66, 18 |
|                      | 7     | 94, 69 | 95, 76  | 97, 78  | 84, 37 |
|                      | 8     | 98, 87 | 100, 91 | 100, 96 | 90, 58 |

One wild monster, starter alone, levels 5, 6, 7, 8: 78, 85, 91, 95 by day and 64, 75, 85, 86 at night with the strongest move.

### Not checked

- The page `menu.png` of Billie's battle was not compared.
- Wild monsters: the table equals upstream's file, and the encounters test passes. The shares were not counted in play.
- Saves of April 2026, when Route 2 had another map, were not made.
- The map type `route` is still unset, as on the other maps.
- A key held through a door must be pressed again in ours; upstream walks on. Seen at the doors
  between Cotton Town and Route 2 only.

## 2026-12-30: review, needs fix

A load can bring Billie back for a player who won on Route 2 and lost there later: `todos/open/01`. The rest passed, see QA.md.
The key held through a door is now STORY-0414.

## 2026-12-30: a win on Route 2 counts for good

- `correctRoute2Billie` sets `route2billie` if any result says `won` on `spyder_route2`. Only without such a win may a
  loss there, or a loss without a map, remove it.
- A win without a map, then a loss on Route 2: nothing changes, so `yes` stays. The win may have been on Route 2, and in
  doubt no win is taken away.
- Saves that keep only the last result, a loss, cannot tell who won on Route 2 before it. Billie comes again there.
- Tests: win then loss, win then draw, loss then win, only a loss, no record, a win without a map then a loss, and more.
  Seven changes to the rule, one for each part, each made at least one of them fail.
- The reviewer's real save (won, left early, lost) loaded on the Load screen: Billie does not come, and the player walks
  on from (1,8). The same with the variable taken out of the save. With only the loss in it, Billie comes.
- All five `qa/route2-*` tests pass.
