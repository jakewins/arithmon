# Order of the math stories

Stories 0500 to 0545, less the ones removed below. Number order is always a safe order. The standards and the audit are in [SKILLTREE.md](SKILLTREE.md).

**No new kindergarten skills.** The user decided on 2026-12-30 that the level where the game starts is enough: the player is in first grade. The five kindergarten skills that the game began with stay. Stories 0512 and 0514 to 0519 were removed; git has them.

**37 skills in the end.** 35 standards, and two more: the stories with two steps (0536) are a skill of their own, because they are too steep for the first story within 100. Plus and minus to 1000 is two skills, an easier one (0537) and a harder one (0538).

## Rules for working in parallel

- **0500 to 0506 are the foundation.** Every later story needs them. They share the scene and all the generators, so little of this part can run in parallel.
- After that, work in **lanes**. Stories in one lane add to the same node list (`nodes-k.ts`, `nodes-1-oa.ts` and so on), so do one at a time, in number order. Different lanes can run at the same time once their dependencies are done.
- **Shared** stories change the problem format or the scene. Do not run two of them together, unless a step below pairs them.
- Two lane stories also touch a file outside their lane: 0532 (`comparison.ts`) and 0540 (`number-line.ts`, `problems.ts`).

## Steps

With up to four agents. The stories in a step share no likely files, by the lists in the stories. Start a story as soon as its dependencies have landed; there is no need to wait for a whole step.

| Step | Stories |
| --- | --- |
| 1 | 0500 |
| 2 | 0501 |
| 3 | 0502, 0503 |
| 4 | 0504, 0506, 0545 |
| 5 | 0505, 0507 |
| 6 | 0508, 0509, 0510, 0513 |
| 7 | 0511, 0525, 0526 |
| 8 | 0527 |
| 9 | 0528 |
| 11 | 0523 |
| 12 | 0520, 0524, 0529 |
| 13 | 0521, 0530, 0535 |
| 14 | 0522, 0531 |
| 15 | 0532 |
| 16 | 0533 |
| 17 | 0534 |
| 18 | 0536, 0537, 0540 |
| 19 | 0538, 0541 |
| 20 | 0539, 0542 |
| 21 | 0543 |

## Stories

"0500-0506" means the whole foundation.

| Story | Title | Standard | Lane | Depends on |
| --- | --- | --- | --- | --- |
| 0500 | Split MathProblemScene by widget | - | Shared | none |
| 0501 | Node lists by domain, problem variants and a screenshot tool | - | Shared | 0500 |
| 0502 | Keep skills unlocked, place old saves, and match the source links | - | Shared | 0501 |
| 0503 | Clean math text, and a false 1.OA.B.4 sentence | - | Shared | 0501 |
| 0504 | A hint panel and feedback that fit | - | Shared | 0503 |
| 0505 | Two-column grid for short choices | - | Shared | 0504 |
| 0506 | Wrong choices that match real mistakes | - | Shared | 0503 |
| 0507 | Number lines that can be answered | 1.NBT.C.4, 1.NBT.C.5, 1.NBT.B.3 | Shared | 0504, 0506 |
| 0508 | Kindergarten number ranges and zeros | K.OA.A.5, K.OA.A.2, K.OA.A.4 | K | 0500-0506 |
| 0509 | Grade 1 hints and small wording faults | 1.OA.C.6, 1.NBT.B.2, 1.NBT.C.4 | 1.NBT | 0500-0506, 0507 |
| 0510 | Minus in true-or-false, and unknowns on both sides | 1.OA.D.7, 1.OA.D.8 | 1.OA | 0500-0506 |
| 0511 | Word problem builder, and all unknowns within 20 | 1.OA.A.1 | 1.OA | 0500-0506 |
| 0513 | Pictures above the answer | - | Shared | 0500-0506 |
| 0520 | Count on and count back | 1.OA.C.5 | 1.OA | 0500-0506, 0507 |
| 0521 | Add in any order | 1.OA.B.3 | 1.OA | 0500-0506 |
| 0522 | Stories with three numbers | 1.OA.A.2 | 1.OA | 0500-0506, 0511 |
| 0523 | Count to 120 | 1.NBT.A.1 | 1.NBT | 0500-0506 |
| 0524 | Take away tens | 1.NBT.C.6 | 1.NBT | 0500-0506 |
| 0525 | Three answer boxes | - | Shared | 0500-0506, 0513 |
| 0526 | Know the facts to 20 | 2.OA.B.2 | 2.OA | 0500-0506 |
| 0527 | Odd and even | 2.OA.C.3 | 2.OA | 0500-0506, 0513, 0510 |
| 0528 | Add equal rows | 2.OA.C.4 | 2.OA | 0500-0506, 0513 |
| 0529 | Count to 1000 and skip-count | 2.NBT.A.2 | 2.NBT | 0500-0506, 0523 |
| 0530 | Hundreds, tens and ones | 2.NBT.A.1 | 2.NBT | 0500-0506, 0525, 0529 |
| 0531 | Numbers in words and parts | 2.NBT.A.3 | 2.NBT | 0500-0506, 0530 |
| 0532 | Compare numbers to 1000 | 2.NBT.A.4 | 2.NBT | 0500-0506, 0530 |
| 0533 | 10 or 100 more or less | 2.NBT.B.8 | 2.NBT | 0500-0506, 0530 |
| 0534 | Add and subtract within 100 | 2.NBT.B.5 | 2.NBT | 0500-0506, 0524, 0526 |
| 0535 | One-step stories within 100 | 2.OA.A.1 | 2.OA | 0500-0506, 0511, 0524 |
| 0536 | Two-step stories within 100 | part of 2.OA.A.1, a skill of its own | 2.OA | 0500-0506, 0522, 0534, 0535 |
| 0537 | Plus and minus to 1000, without a new ten | 2.NBT.B.7 | 2.NBT | 0500-0506, 0530, 0534 |
| 0538 | Plus and minus to 1000, with new tens and hundreds | part of 2.NBT.B.7, a skill of its own | 2.NBT | 0500-0506, 0537 |
| 0539 | Add up to four numbers | 2.NBT.B.6 | 2.NBT | 0500-0506, 0538 |
| 0540 | Jumps on the number line | 2.MD.B.6 | 2.MD | 0500-0506, 0507, 0513, 0534 |
| 0541 | Stories about length | 2.MD.B.5 | 2.MD | 0500-0506, 0535, 0540 |
| 0542 | Stories about money | 2.MD.C.8 | 2.MD | 0500-0506, 0529, 0535 |
| 0543 | Which way works? | 2.NBT.B.9 | 2.NBT | 0500-0506, 0521, 0534 |
| 0545 | Enough easy problems for players who struggle | - | Shared | 0502 |
| 0546 | Fewer easy problems once mastered | - | Shared | 0545, 0522 |
| 0547 | Help that does not shrink | - | Shared | 0546; before any grade 2 skill |
| 0550 | The choice of skills holds for all 36 | - | Shared | 0536, 0547, 0549 |
