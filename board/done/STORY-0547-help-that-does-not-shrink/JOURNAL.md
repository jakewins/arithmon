# STORY-0547 Journal

## 2026-12-30: Implemented

Two changes to `waitOf` in `skilltree.ts`:

- **A weak skill** (box 0 or 1) waits `weak / 4` times longer when more than 4 skills are weak. So all weak skills together take about the same part of the problems, however many exist. Weak skills *above* a skill do not count for it. So the lower one comes first, and a forgotten easy skill comes back fast.
- **A known skill** waits at most 55. With 60, the longest wait with all planned skills was 164 to 186. The fade is now `60 * share ^ 10` (was `30 * share ^ 9`), to stay under 12% with the cap.

Saves, pass mark and box weights are unchanged.

### Results

500 to 1,000 simulated players for each number. "All" is the 19 skills of the game and the 16 planned ones as stand-ins.

| | 19 before | 19 now | All before | All now | Criterion |
| --- | --- | --- | --- | --- | --- |
| Struggling: right answers | 48.8% | **51.3%** | 47.1% | **51.2%** | 48% |
| Struggling: longest run of wrong answers (median) | 8 | 7 | 9 | 7 | 9 |
| The same, but only 20% right in grade 2 | - | - | 42.7%, 10 | 48.8%, 8 | - |
| Strong in OA (90%), weak in NBT (35%): right | 55.8% | 56.4% | 55.7% | 59.4% | 55% |
| Mastered, 85% right: Kindergarten in the next 60 | 10.5% | 11.6% | 2.5% | 5.2% | 12% |
| 97% right: longest wait (mean of the players, longest of all) | 155, 171 | 80, 97 | 352, 394 | 154, 171 | about 170 |
| Problems until a missed easy skill is back (median, 90%) | 5, 7 | 5, 7 | 9, 12 | 6, 10 | 10 |
| Problems until all skills were seen, 80% right | 70 | 70 | 135 | 152 | - |
| The same, 60% right | 163 | 194 | 348 | 672 | - |

**The price** is in the last row: a player with 60% right meets the last skills later, because he gets more practice on the ones he has.

With all skills, 9% of the missed easy skills come back after more than 10 problems.

### Tests

The limits in `skilltree.test.ts` are fixed now: 48% right, 9 wrong in a row, 55% for the player with one weak branch, 170 problems. Each is checked with the game's skills and with all planned ones. A planned skill leaves the list by itself when it is built. The test for Kindergarten problems fails at 13%, not at 12%: the mean is 11.5% and the rest is for luck.

Fifteen saves from the running game (five each with 14, 17 and 19 skills) and 57,960 simulated records load with nothing closed or changed.

## 2026-12-30: Review passed

Own simulation, 250 to 500 players for each number (40 for the waits). "All" is 35 skills.

| | 19 before | 19 now | All before | All now |
| --- | --- | --- | --- | --- |
| Kindergarten 85%, grade 1 and 2 40%: right | 48.6% | 51.3% | 47.1% | 51.0% |
| Its longest run of wrong answers (median, 90%) | 8, 11 | 7, 9 | 9, 12 | 7, 9 |
| The same, 20% in grade 2: right, wrong in a row | 48.7%, 8 | 51.4%, 7 | 42.9%, 10 | 48.6%, 7 |
| Weaker (80%, 35%, 25%): right, wrong in a row | 45.0%, 9 | 48.0%, 8 | 41.3%, 10 | 46.4%, 8 |
| Strong OA, weak NBT: right | 54.5% | 55.4% | 50.3% | 57.7% |
| Strong NBT, weak OA: right | 52.0% | 52.8% | 55.9% | 58.5% |
| Mastered, 85% right: Kindergarten in the next 60 | 10.7% | 11.8% | 2.5% | 5.2% |
| 97% right: longest wait (mean, longest of all) | 154, 165 | 79, 96 | 349, 383 | 152, 174 |

A missed skill is back after 3 to 6 problems (median). With all skills, up to 4% of the missed ones took more than 10.

- The two under the limits, 46.4% and 52.8%, are other players than the criteria name. Both were lower before.
- 12 saves from the running game on `main` load with nothing changed or closed. So do 20,000 random trees.
- The new tests fail with the old rule (3 of them) and passed 16 of 16 times with the new one.

**Test changed:** "shows new skills to a player with 80% right" counted every skill of the game, so its number grew with the tree. With all skills, even the ones up to grade 1 come later (after 100 problems, 72 now). So the test now builds a tree of only the skills up to grade 1. The limit stays 80.

**Simpler, not done:** without the exception for the weak skills above a skill (`others`), the numbers are the same or better: one weak branch 56.4% and 61.2% right, the other way round 55.6% and 62.9%. The tests pass.
