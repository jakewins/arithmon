# STORY-0545 Journal

## 2026-12-30: Implemented

`BOX_WEIGHT` is now [2, 1, 6, 7, 7] (was [1, 2, 4, 8, 16]). A missed skill waits longer than one just answered right, and known skills come back sooner. A skill that was never asked keeps weight 1, so new skills still come first.

### Why not [1, 2, 4, 6, 8]

The review of 0502 suggested it. It helps, but misses both criteria: Kindergarten problems stay below the old share (21% against 22%, and 29% against 34% with 42 skills), and at 80% right new skills come later. Lowering only the last boxes always trades one for the other. A short wait in box 1 brings the second right answer sooner, which opens skills sooner and pays for the rest.

### Simulation

`qa/local/0545-sim.ts`, means of 700 games. "K" is the share of Kindergarten problems in the first 500, "run" the longest run without one (median), "10th" and "all" the problem that shows the 10th and the last skill. The standard error of K is 0.1 to 0.35 points.

| Skills | Player | Weights | K | Run | 10th | All |
| --- | --- | --- | --- | --- | --- | --- |
| 14 | K 85%, grade 1 40% | before 0502 | 22.4% | 27 | 41 | 132 |
| | | 0502 | 15.6% | 36 | 56 | 169 |
| | | 1, 2, 4, 6, 8 | 20.9% | 21 | 59 | 184 |
| | | 2, 1, 5, 8, 8 | 23.6% | 15 | 59 | 195 |
| | | **2, 1, 6, 7, 7** | 25.2% | 14 | 59 | 192 |
| 14 | 80% | before 0502 | 36.6% | 13 | 29 | 50 |
| | | 0502 | 36.6% | 13 | 32 | 57 |
| | | 1, 2, 4, 6, 8 | 37.0% | 10 | 32 | 60 |
| | | 2, 1, 5, 8, 8 | 36.9% | 11 | 29 | 52 |
| | | **2, 1, 6, 7, 7** | 36.8% | 11 | 28 | 51 |
| 14 | 50% | before 0502 | 45.5% | 9 | 95 | - |
| | | 0502 | 40.8% | 10 | 83 | 165 |
| | | **2, 1, 6, 7, 7** | 41.8% | 9 | 81 | 169 |
| 42 | K 85%, gr. 1 40%, gr. 2 20% | before 0502 | 33.7% | 19 | 24 | - |
| | | 0502 | 22.1% | 37 | 24 | - |
| | | 1, 2, 4, 6, 8 | 28.9% | 20 | 24 | - |
| | | 2, 1, 5, 8, 8 | 33.0% | 15 | 22 | - |
| | | **2, 1, 6, 7, 7** | 34.9% | 14 | 22 | - |
| 42 | 80% | before 0502 | 33.6% | 16 | 26 | 250 |
| | | 0502 | 32.2% | 17 | 25 | 218 |
| | | 1, 2, 4, 6, 8 | 34.3% | 14 | 25 | 242 |
| | | 2, 1, 5, 8, 8 | 33.4% | 15 | 24 | 213 |
| | | **2, 1, 6, 7, 7** | 33.7% | 15 | 23 | 213 |
| 42 | 50% | before 0502 | 70.4% | 6 | 75 | - |
| | | 0502 | 52.2% | 10 | 58 | 782 |
| | | **2, 1, 6, 7, 7** | 55.0% | 9 | 55 | 868 |

"-": some games did not show every skill within the limit (700 problems with 14 skills, 2,500 with 42).

- 26 sets of weights were tried. The simulation has its own copy of the rule; a run with the real `SkillTree` gives the same: 25% and 14 to 15, 42%, 37%.
- After the first 60 problems, no skill is asked twice in a row in any of the 900 games.
- At 95% right all 14 skills show after 32 problems (40 with 0502 alone).

### What it costs

- The struggling player sees the last of the 14 skills after 192 problems (169 with 0502).
- With 50% right in every skill, Kindergarten problems stay below the share before 0502. There, skills are equally hard, so the share says little.
- Well-known skills come back about twice as often as before, instead of ever more rarely.

### Tests

`skilltree.test.ts` plays 150 games with the game's own skills: the struggling player gets over 22.5% Kindergarten problems with runs under 27, and at 80% right the last skill shows before problem 57. The first fails with the old weights, both with [1, 2, 4, 6, 8]. "prioritizes nodes not seen recently" failed until never-asked skills kept weight 1.

## 2026-12-30: Review: PASS

Reviewed by an agent who did not write the change. Own simulation, 300 games of 500 problems, and the game's own class. Scripts: `qa/local/math-review/`.

| Skills, player | Weights | Kindergarten | Longest run without | Last skill seen | Back after a miss: median, 90% |
| --- | --- | --- | --- | --- | --- |
| 14, 85/40 | 1, 2, 4, 6, 8 | 20.8% | 21 | 170 | 6, 7 |
| | **2, 1, 6, 7, 7** | 25.1% | 15 | 166 | 9, 11 |
| 14, 80% | 1, 2, 4, 6, 8 | 37.0% | 10 | 59 | 3, 4 |
| | **2, 1, 6, 7, 7** | 36.9% | 11 | 47 | 6, 8 |
| 14, 50% | 1, 2, 4, 6, 8 | 42.3% | 9 | 169 | 6, 8 |
| | **2, 1, 6, 7, 7** | 42.0% | 9 | 151 | 9, 12 |
| 42, 85/40/20 | 1, 2, 4, 6, 8 | 29.0% | 19 | - | 11, 15 |
| | **2, 1, 6, 7, 7** | 35.0% | 14 | - | 16, 22 |
| 42, 80% | 1, 2, 4, 6, 8 | 34.6% | 14 | 243 | 9, 11 |
| | **2, 1, 6, 7, 7** | 33.8% | 15 | 208 | 17, 20 |

- **After a miss** the skill comes back after 6 to 9 problems, at most 18. That is soon enough. With 42 skills it takes about 16, at most 37: look at it again when grade 2 is in.
- **Twice in a row:** 3 to 4 times a game, 8 at 50% right, nearly all in the first 20 problems, when few skills are open. The same as with the old weights. One correction: at 50% right it can still happen after problem 60 (10 times in 400 games).
- **80% right:** no more easy problems than before (59% from skills at box 2 or higher, with all weights), and new skills come sooner. There is no sign of more boredom.
- **Test:** 60 runs, no failure. The means are 17, 48 and 6 standard errors from their limits.
