# STORY-0501 Journal

## 2026-12-30: Implemented

### Structure

- `src/game/data/skills/nodes-*.ts`: one list per grade and domain, each with its id union. `skilltree.ts` joins them in `SKILL_NODES` and registers them. To add a skill, edit only its own node list (plus its generator and test).
- `PerseusProblem.variant` is required. Names:

| Skill | Variants |
| --- | --- |
| K.OA.A.5, K.OA.A.2, 1.OA.C.6 | `add`, `subtract` |
| K.OA.A.3 | `find_pair` |
| K.OA.A.4 | `make_ten` |
| K.NBT.A.1 | `decompose`, `compose`, `tens_ones`, `which_shows` |
| 1.OA.A.1 | `add_to`, `take_from`, `put_together`, `compare` |
| 1.OA.B.4 | `missing_addend` |
| 1.OA.D.7 | `true_equation`, `false_equation` |
| 1.OA.D.8 | `add_missing_first`, `add_missing_second`, `add_missing_sum`, `sub_missing_min`, `sub_missing_sub`, `sub_missing_diff` |
| 1.NBT.B.2 | `tens_ones`, `compose`, `which_shows` |
| 1.NBT.B.3 | `compare_tens`, `compare_ones`, `compare_equal`, `place_number` |
| 1.NBT.C.4 | `add_tens`, `add_ones` |
| 1.NBT.C.5 | `ten_more`, `ten_less` |

- `qa/harness.ts` now uses the game's `PerseusProblem` type in place of its own copy.

### Evidence

- **Nothing else changed:** `qa/local/0501-seeded.ts` ran on the old and the new code with the same seeds. Without `variant`, 5,000 problems from each of the 14 skills are identical (question, widget, answer, hints, problem id), and so are all node ids and prerequisites. A played game of 3,000 problems gives the same skills, results and final boxes, with nodes registered in the old order.
- The real order does change: 1.OA.A.1 now comes before the 1.NBT nodes. Order only feeds the random choice between skills with equal priority.
- **Bulk test:** `skill-generators.test.ts`, 14,000 problems in about 0.1 s. It fails for a repeated choice, no right choice and a NaN answer, each planted and removed.
- **Tree test:** fails for a planted cycle and for a planted unknown prerequisite. A node in a cycle can never open, so one test covers cycles and reachability.
- **Answers from the text:** the tests for the 14 skills already did this with 200 to 500 problems. They now sample 1,000. Three gaps filled: 1.OA.A.1 "How many more" problems were never checked, 1.OA.D.7 had no range check, and the 1.NBT.B.3 number line was not compared with the question.
- For the 1.OA.B.4 dropdown, the test accepts a - b, though the sentence is false (STORY-0503). 1.OA.D.7 sides may reach 22 until STORY-0510.
- **`qa/math-variants.ts` finds faults:** K.OA.A.4 passes. With HINT moved 8 px up it reports an overlap and exits 1. With the question moved 40 px right it reports text outside the panel and exits 1. A move of 24 px still fits and passes.

### Layout faults found

`qa/math-variants.ts` on all 14 skills: 69 variant and widget pairs, 171 images, 29 s. 14 pairs have faults. All are left for later stories.

| Skill | Variant, widget | Fault | Story |
| --- | --- | --- | --- |
| K.NBT.A.1 | `tens_ones`, dual input | hint 1 to y 145 | 0504 |
| K.NBT.A.1 | `which_shows`, radio | feedback x 5 to 251 | 0503, 0504 |
| 1.NBT.B.2 | `tens_ones`, dual input | hint 1 to y 153 | 0504 |
| 1.NBT.B.2 | `compose`, numeric input | hint 1 to y 142 | 0504 |
| 1.NBT.B.2 | `which_shows`, radio | feedback x -31 to 287 | 0503, 0504 |
| 1.OA.A.1 | `put_together`, numeric input | hint 1 to y 146 | 0504 |
| 1.OA.A.1 | `put_together`, radio | feedback on top of the last choice | 0504, 0505 |
| 1.OA.D.7 | `false_equation`, dropdown | hint 2 to y 139 | 0504 |
| 1.OA.D.8 | all six, numeric input | hint 1 to y 145 | 0504 |

**1.OA.C.6 has no layout fault**, though the story expected some. The tool saves its 14 images and exits 0. What is wrong there is not layout: raw `{?}` in one of its three wordings (STORY-0503) and hints that do not open on radio and number line (STORY-0504).

The tool also notes where hints do not show: every radio, comparison and number line problem.

Seen in the images, not reported by the tool: raw `$` and `\ ?`, the missing gap in dropdown sentences, "68 is equal than 68" (all STORY-0503), and the last line of some hints touching the panel border at y 138.

### Limits of the tool

- It shows the longest question of each pair, so another wording of the same variant does not get an image. `{?}` in 1.OA.C.6 is an example.
- It does not open the dropdown list, and does not check a hint and the feedback at the same time.

### Criteria

- Left open: "The text fits and reads well". Images of all 69 pairs exist and I looked at them, but the faults above remain.
- Ticked with a difference: the 1.OA.C.6 run saves its images, but finds no layout fault to list.

## 2026-12-30: Review: PASS

Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

- **Same output as `main`:** own script, 10,000 problems per skill over four seeds, compared by hash, including the number of random draws. Only `variant` differs. Ids and prerequisites are the same.
- **Saves:** three saves made on `main` (after 7, 67 and 467 problems) loaded through Continue on the title screen. Skill states, problem count and open skills are the same, and all open skills are asked.
- **One list to edit:** a new skill added only to `nodes-2-oa.ts` passes `tsc` and all tests, and the bulk test covers it. A planted double id, cycle, unknown prerequisite and wrong marked answer each fail.
- **Answers:** own solver that reads only the shown text, 5,000 problems per skill: every marked answer and `variant` is right. The per-skill tests also work out answers from the text, not from the generator. Bulk test: 0.1 s.
- **`qa/math-variants.ts`:** 14 of 69 pairs have faults, as listed above. Looked at 90 of its images: the verdicts are right for what it checks. The same detector on 513 other problems (longest hint, longest choice, random) finds no new pair.

### What the tool does not see

Seen in planted faults or in images. The story does not ask for these, but later stories use the tool as proof.

- **Hint and feedback together.** After one hint and a wrong answer, they overlap in 23 of the 33 pairs that show hints. STORY-0504 closes the hint panel on any key or click, but no criterion checks it.
- **Text wider than its box.** "greater than", which STORY-0503 brings in, is wider than the 88 px dropdown box, and the tool passes it.
- **Choices cut off by the button,** when longer than about 26 characters.
- Text behind or over a rectangle, text in the color of the panel, and labels that touch with no gap ("90100" on the 0-100 line, STORY-0507).

"The text fits and reads well" stays open for STORY-0503 to 0507.
