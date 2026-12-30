# STORY-0549 Journal

## 2026-12-30: Implemented

A new skill comes only if the skill asked just before is passed. A new skill needs two right answers to be passed, so the next one can never be new too. The rule has no constant and saves nothing: `lastSeen` and `passed` say it all.

There is always something to ask, because the skill that holds back the new ones is open itself.

### Results

120 simulated players for each number, 85% right. "In a row" is the longest run of new skills of all players, "in 10" the most new skills in 10 problems (median), and "last" the problem where the last new skill came (median).

| Skills | Save                | In a row | In 10 | Last      |
| ------ | ------------------- | -------- | ----- | --------- |
| 22     | New game            | 4 → 1    | 7 → 5 | 64 → 66   |
| 22     | Middle of grade 1   | 5 → 1    | 5 → 5 | 38 → 38   |
| 22     | All 19 older passed | 3 → 1    | 3 → 3 | 3 → 5     |
| 35     | New game            | 5 → 1    | 7 → 5 | 116 → 119 |
| 35     | Middle of grade 1   | 6 → 1    | 6 → 5 | 91 → 85   |
| 35     | All 19 older passed | 5 → 1    | 5 → 5 | 61 → 64   |

With 65% right the last new skill comes at about the same time too (147 → 171 in a new game, 107 → 106 in the middle of grade 1).

The limits of STORY-0547, 200 players:

|                              | 22 skills    | 35 skills    | Limit |
| ---------------------------- | ------------ | ------------ | ----- |
| Grade 1 is hard: right       | 51.9 → 52.0% | 51.5 → 51.8% | 48%   |
| Its wrong answers in a row   | 7 → 7        | 7 → 7        | 9     |
| Weak in tens and ones: right | 61.8 → 61.8% | 62.3 → 62.5% | 55%   |
| 97% right: longest wait      | 107 → 105    | 154 → 153    | 170   |

All skills up to grade 1 are seen after 74 problems at 80% right (limit 80, about 72 before).

57,960 simulated records of `main` load with nothing closed or changed.

**Test changed:** "prioritizes nodes not seen recently" expected a second new skill right after the first. It now expects it as soon as the first is passed. The new tests fail with the old rule.
