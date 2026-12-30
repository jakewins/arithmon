# STORY-0550 Journal

## 2026-12-30: Implemented

**The cause:** a known skill waited about 7 problems, however many he knew. So with every new skill, the known ones together took more turns, and a missed skill had to wait behind them. The weak skills (box 0 and 1) have shared a fixed part since STORY-0547.

**The rule:** the known skills now share their part in the same way. With more than 17 known skills, each waits `known / 17` times longer. That is one new constant, `KNOWN_LIMIT`, next to `WEAK_LIMIT`. `MAX_WAIT` is now the cap on the whole wait, and is 70. It takes the place of `1400 / skills` (STORY-0531): the longest wait no longer depends on the number of skills.

Nothing else changed: not the pass mark, the box weights, the fading, the rule for new skills or the saves.

### Results

9,000 simulated players for each number in the first five rows, 180 for the longest wait, 1,200 for the rest. Before (`MAX_WAIT` 40) → now.

| | 29 skills | 30 (the game) | 33 | 36 | Limit |
| --- | --- | --- | --- | --- | --- |
| A missed easy skill is back after more than 10 problems | 2.3 → 0.2% | 2.8 → 0.2% | 4.6 → 0.3% | **7.4 → 0.5%** | 5% |
| ... after more than 30 | 0 → 0 | 0.01 → 0% | 0.07 → 0.01% | 0.49 → 0.02% | 0.5% |
| ... median and 90% of the players | 6, 8 → 4, 5 | 6, 8 → 4, 5 | 6, 8 → 4, 5 | 7, 9 → 4, 5 | - |
| Kindergarten in the next 60, at 85% right | 6.1 → 6.0% | 6.2 → 6.1% | 6.1 → 6.0% | 6.1 → 6.0% | 13% |
| All Kindergarten again within 150 | 99.8 → 99.1% | 99.7 → 99.6% | 98.6 → 99.3% | 95.4 → 99.1% | 95% |
| 97% right: longest wait | 105 → 108 | 102 → 102 | 113 → 105 | 125 → 110 | 170 |
| Grade 1 is hard: right | 51.6 → 51.6% | 51.6 → 51.6% | 51.6 → 51.6% | 51.6 → 51.6% | 48% |
| Its wrong answers in a row (median, 90%) | 7, 9 → 7, 9 | 7, 9 → 7, 9 | 7, 9 → 7, 9 | 7, 9 → 7, 9 | 9 |
| Weaker still (80, 35 and 25%): the same | 8, 10 → 8, 10 | 8, 10 → 8, 11 | 8, 11 → 8, 11 | 8, 10 → 8, 10 | - |
| Strong OA, weak NBT: right | 62.4 → 62.1% | 62.6 → 62.1% | 62.7 → 62.3% | 63.1 → 62.6% | 55% |
| Strong NBT, weak OA: right | 52.9 → 52.8% | 52.9 → 52.7% | 53.4 → 53.2% | 53.6 → 53.4% | - |

The rule of STORY-0531, now on `main`, beside this one (9,000 players for each number, 180 for the longest wait):

| | 30: `1400 / skills` | 30: this rule | 36: `1400 / skills` | 36: this rule | Limit |
| --- | --- | --- | --- | --- | --- |
| Missed easy skill back after more than 10 | 2.9% | 0.2% | **7.9%** | 0.5% | 5% |
| ... after more than 30 | 0.01% | 0% | **0.58%** | 0.02% | 0.5% |
| Kindergarten in the next 60 | 6.1% | 6.1% | 6.2% | 5.9% | 13% |
| All Kindergarten again within 150 | 98.4% | 99.5% | 96.6% | 99.1% | 95% |
| 97% right: longest wait | 114 | 101 | 123 | 110 | 170 |
| Last new skill, new game, 85% right | 103 | 96 | 123 | 112 | - |

31, 32, 34 and 35 skills lie between these. The planned skills came in the order of `SEQUENCE.md`; 15 runs with 30 to 35 skills in other orders gave the same.

New skills, median problem of the last one (300 to 450 players):

| | 30 skills | 33 | 36 |
| --- | --- | --- | --- |
| New game, 97% right | 68 → 66 | 74 → 72 | 80 → 77 |
| New game, 85% | 103 → 97 | 114 → 106 | 123 → 111 |
| New game, 65% | 345 → 339 | 407 → 412 | 474 → 454 |
| All up to grade 1 passed, 85% | 34 → 31 | 47 → 40 | 57 → 48 |
| All up to grade 1 passed, 65% | 131 → 114 | 210 → 165 | 268 → 218 |

All skills up to grade 1 are seen after 73 problems at 80% right, as before (limit 80).

**The price:** a player with one weak branch is right about 0.3 to 0.5 points less often. His weak skills come a little more often, because the known ones no longer crowd them out.

### Not chosen

- Only a lower `MAX_WAIT` (35, 30): 6 and 10% still come back late with 36 skills.
- A missed skill that he knew waits less, without a new part for the known ones: players who find grade 1 hard get longer runs of wrong answers (8 and not 7), or 4% are still late.
- `KNOWN_LIMIT` 15: as good for the missed skills, but the player with one weak branch loses 1 to 1.5 points. With 20, up to 1.4% are late.

### Tests

- "seldom asks the easy skills" and "soon asks a faded skill again" now run with the game's skills and with all 36. "Back after more than 30" was none and is now at most 0.5%.
- The tests keep the seed of STORY-0531. With 200 good players (500 before), `skilltree.test.ts` passes with 40 of 40 other seeds. With 100 it fails with 2 of 40.
- With `1400 / skills` it fails with 12 of 12 seeds.
- "soon asks" takes 0.1 to 0.2 seconds on a busy machine, once the players are made (about 1 second for each set of skills).

### Not checked

No child has played with it, and the simulation has the same chance of a right answer for each problem of a kind. The game itself was not opened: nothing on the screen changed.
