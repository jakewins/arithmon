# STORY-0522 Journal

## 2026-12-30: Implemented

- `makeThreeNumberProblem` in `word-problems.ts`, next to `makeWordProblem`. It shares the things, verbs, names and `count()`.
- Three kinds of stories, a third each: three colors ("4 red, 3 blue and 5 green gems"), three children who each have some, and a group that grows twice.
- A third of the problems have a pair that makes ten, in any two places. Then the hints ask "Do any two make 10?" and add that pair first.
- Left out the frog that eats bugs: in STORY-0511 nobody eats. In the story with colors, 1 only stands in the middle, because "1 red, 3 blue and 1 green shells" is not good English.

### Evidence

- `word-problems.test.ts` goes through every story, thing and verb: solved from the text, true hints, right nouns, at most five lines. `1-oa-a2.test.ts`: numbers, totals up to 20, share of tens and stories.
- 20,000 problems of each of 1.OA.C.5, 1.OA.B.3 and 1.OA.A.2 solved from the shown text: no wrong answer, no false hint.
- Radio: the right answer is the smallest to the largest of four in 20, 22, 25 and 33%.
- Read 87 stories. All make sense. The first numbers were too often big, 1, small ("14, 1 and 3"), so now all ways to split a total are equally likely.
- `qa/math-variants.ts`: 0 faults of 127 for all 17 skills. `qa/math-keys.ts`: PASS. Looked at `qa/screenshots/math-1.OA.A.2-` `three_groups`, `three_children` and `add_to_twice`, `-numeric-input` and `-radio`, all also with `-hint` and `-wrong`, and at both sets of hints.
- The test for "new skills as soon as before" has a limit of 80 problems again for all skills together: what the old box weights give with 17 skills (simulated; the game needs 71).

### Old saves, with all three new skills

57,960 skill records from the tree of `main` (0-160 problems, 30-100% right) and the five saves of STORY-0520 through Continue: no open skill closed, no record or counter changed.

Share of the next 60 problems at 85% right, before and after (2,000 simulated players for each save):

| Save | Kindergarten | Count on (C.5) | Any order (B.3) | Three numbers (A.2) | Other grade 1 |
| --- | --- | --- | --- | --- | --- |
| Start, 5 problems done | 38% to 32% | 8% | 8% | 2% | 62% to 50% |
| Middle of grade 1, 33 done | 32% to 27% | 4% | 4% | 6% | 68% to 58% |
| Nearly done, 151 done | 36% to 30% | 5% | 5% | 8% | 64% to 53% |

Counting on is 13% of the next 20 problems at the start, and 1-2% for the two later saves. The longest run of Kindergarten or counting problems stays the same (4.5, 3.0 and 2.7; before 4.4, 3.2 and 2.6).

## 2026-12-30: Review passed

- Read 115 generated stories. All make sense, with right plurals, three different children, one answer, and at most four lines.
- Own solver on the shown text, 20,000 problems: every answer is right, all hints lead to it, and a third have a pair that makes ten.
- The limit of 80 problems is honest: the box weights from before STORY-0545 give 80 with 17 skills, the game 71.5. With 14 skills it was 50. So a player with 80% right meets 1.OA.C.6 after 30 problems, not 22, and 1.OA.A.1 after 60, not 48.
- Own simulation of the next 60 problems of a save from `main`. Kindergarten at 85% right: 38% to 32% after 6 problems, 34% to 28% after 35, 36% to 29% after 150. At 60% right: 57% to 49%, 42% to 36%, 36% to 30%.
- With `wip/saves` (STORY-0405) in a scratch merge: no conflict, all tests pass, and the twelve saves load through the new Load screen. Two slots with different progress do not mix.
