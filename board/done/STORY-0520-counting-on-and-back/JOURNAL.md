# STORY-0520 Journal

## 2026-12-30: Implemented

- `1-oa-c5.ts`: count on, count back, and a plus or minus fact on the 0-20 number line. The marker of the line starts at the first number of the fact, so each step is one count.
- Starts are 5-20, so that it feels like grade 1. Steps of 2 and 3 come twice as often as a step of 1.
- 1.OA.C.6 now also needs 1.OA.C.5.
- `SkillTree.restore`: a skill that was open in the save, but not asked yet, stays open. Before, a new skill in front of it closed it again. The new skill then starts passed (box 2), as it already did in front of a skill that was asked.
- `countLines` in `_shownProblem.ts` counts lines as the game does. The old one in the test of STORY-0511 allowed one letter too many. The stories of 1.OA.A.1 still have at most five lines.
- The test for "new skills as soon as before" had a limit of 57 problems for 14 skills. It is now the same limit for each skill (57 / 14).

### Evidence

- `1-oa-c5.test.ts`: steps, starts, shares of the four variants, and the numbers that the hints count out. `problems.test.ts` solves 1,000 problems from the shown text.
- Radio: the right answer is the smallest to the largest of four in 22, 23, 25 and 29%.
- Five saves made by the game as on `main`, loaded with Continue: 5 problems done; 1.OA.B.4 asked; 1.OA.C.6 open but not asked; the middle of grade 1; nearly done. All 14 records, the counter and every open skill are the same.
- `qa/math-variants.ts 1.OA.C.5`: 0 faults of 6. Looked at `qa/screenshots/math-1.OA.C.5-` `count_on-numeric-input`, `count_on-radio`, `count_back-numeric-input`, `count_back-radio`, `add_fact-number-line` and `subtract_fact-number-line`, each also with `-hint` and `-wrong`, and at all eight sets of hints. After that only "2 steps to the right" became "2 steps right".
- How the mix of problems changes is in the journal of STORY-0522, for all three new skills.

## 2026-12-30: Review passed

- Own solver on the shown text, 20,000 problems: every answer is right, and the hints done step by step give it. Starts are 5-20, steps 1-3.
- Number line with the marker at the start: 60 starts and steps by click, by keys, by dragging, and by keys with slow frames. All 240 answers were right, with at most 3 presses.
- `restore`: 20,000 random skill trees, saved in one version and loaded in a later one, some of them several times. No open skill closed, no record changed, no closed skill opened, and every new skill was asked. One case still closes: a skill that nothing came before, that was never asked, and that now has only new skills in front. No skill in the game is like that; only K.OA.A.5 has nothing in front.
- Twelve saves made by the running game on `main`, with 1-400 problems at 60-100% right, three of them with a skill open but not asked. Loaded in the running game with all three new skills: nothing closed or changed. Each new skill that was open after loading was asked within 42 problems.
- `qa/math-variants.ts`: 0 faults of 24 for the three new skills. `qa/math-keys.ts`: PASS. Looked at all pictures.
