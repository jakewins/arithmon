# STORY-0535 Journal

## 2026-12-30: Implemented

`2-oa-a1.ts`, "Stories to 100". All 11 situations of 1.OA.A.1, each in 6 to 13% of the problems, 70% typed and 30% picked.

- **Numbers:** 2 to 100, and the total is 21 or more. Half of the stories have an easy number (a few ones, or only tens).
- **Harder wording:** `compare_bigger_fewer` and `compare_smaller_more` are new in `word-problems.ts`. 40% of the stories with the bigger or smaller number unknown use them.
- **Difference:** the child with more comes first in half of the stories.
- **Who and what:** 16 names and 17 things that make sense in big numbers: shells, gems, marbles, stickers, cards, beads, blocks, coins, stamps, buttons, birds on a beach, ants on a log, bees in a garden, fish in a lake, sheep on a hill, kids in a park, people on a train. Balloons, cookies, apples, flowers, frogs and ducks stay in grade 1.
- **1.OA.A.1 and 1.OA.A.2 are unchanged:** 36,000 stories from the old and the new builder with the same random numbers are the same.

Wrong choices: the other sign (45 - 18 = 27), a ten that is lost or not opened (53), the smaller digit taken from the bigger one, or a number from the story.

### Hints

"There were some birds on a beach. 18 of them flew away. Now there are 45. How many birds were there at first?"

1. Some take away 18 leaves 45. ? - 18 = 45
2. Put the 18 back: 45 + 18.
3. Add the tens: 40 + 10. Add the ones: 5 + 8.
4. 13 is 1 ten and 3 ones. 50 + 13 = 63. The answer is 63.

To take away, the tens go first, and the hint says how the ones are split: "62 - 10 = 52. Now take away 6 more: first 2, then 4." If the answer is under 10: "They are close. Count up from 81 to 89."

The story proposed "What do you know? What do you need to find?" as the first hint. The first hint now says the story in short with its equation, because that helps more.

### When he first sees it

Median problem, and 10 to 90% of 300 players:

| Start | 97% right | 85% right | 65% right |
| --- | --- | --- | --- |
| New game | 55 (50-62) | **80 (64-105)** | 219 (132-347) |
| "Tens and ones" just passed | 30 (25-36) | 42 (31-65) | 127 (62-239) |
| All up to grade 1 passed | 3 (1-9) | 3 (1-10) | 5 (1-9) |
| All 25 older skills passed | 1 | 1 | 1 |

### Evidence

- `2-oa-a1.test.ts`: the shares, the wordings, the order, the numbers, the wrong sign, and the answer only in the last hint. `word-problems.test.ts` now goes through every thing and both new wordings, with 1 and 100: five lines at most. `problems.test.ts` solves 1,000 from the shown text and checks the hints, now also "take away 6 more: first 2, then 4". Ten planted faults each made a test fail.
- A problem with a few ones and only tens (2 + 50) had an empty hint. It is fixed, and a test looks for it.
- Radio, 60,000 problems: the right answer is the smallest to the largest of four in 25, 25, 25 and 25%.
- `qa/math-variants.ts`: 0 of 26 have faults, and 0 of 22 for 1.OA.A.1. `qa/math-keys.ts` in three parts: PASS.
- Looked at pictures of the 13 kinds, typed and picked, at 256 by 144 with every hint and a wrong answer, and at the skill screen. At 1024 by 600 the names are `qa/screenshots/math-2.OA.A.1-<kind>-<widget>`.
- The limits of `skilltree.test.ts` (STORY-0547 and 0549) hold with 26 skills.

**Small:** with few real mistakes in range, some choices are only near the answer.

## 2026-12-30: Review passed

- Own solver, 80,000 stories: it reads the text of each of the 11 kinds and both harder wordings, and always gets the marked answer. The right choice is each of the four sizes in 24 to 25%.
- Read 221 stories, 17 or so of each kind. All make sense, with one right answer, right plurals and no pronoun for a child. In the harder wording the first hint says who has more ("Omar has more.").
- Hints: each step follows, the split is explained ("Now take away 6 more: first 5, then 1."), and "The answer is" comes only in the last one. The first hint, the story in short with its equation, is clearer than the story again.
- At 256 by 144 with the longest names and numbers, all hints and both widgets: 274 pictures, 0 faults. The longest hint line wraps and fits.
- A whole battle with only these stories. 12 old saves through the real Load screen: nothing lost.
- With 26 skills he first meets it at problem 81 (63-101) at 85% right, and never right after another new skill.
- Limits of STORY-0547 with 26 skills, own simulation: a struggler has 51.7% right (longest wrong run 7), one weak branch 59 to 60%, Kindergarten 6.2% at 85% right, longest wait 119 problems (130 at most). The two known exceptions are as before: the weakest profile 47.0%, a weak OA branch with Kindergarten 52.9%.

**Changed in the review:** Joy instead of Nia. "Nia has 12 more than Mia" is hard to read for a first grader.
