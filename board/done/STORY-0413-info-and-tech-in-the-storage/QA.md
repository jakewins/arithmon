# QA: INFO and TECH in the storage

**Verdict: PASS for monster-storage B12**

- Baselines: baseline/ui/monster-storage B12, and for the pages baseline/ui/monster-info and baseline/ui/monster-moves. Read and compared, not captured again.
- Our commit: the checks ran on ef7a59d2. After the rebase to f12eab56 on `main` b80d4e23: a box of 5 and `qa/pc-storage-test.ts`.
- QA by: the reviewer of STORY-0248, who did not write the change

| What | Result | Evidence |
|---|---|---|
| B12: confirm on the name opens INFO and TECH | pass | qa/side-by-side.png |
| The right monster on both pages | pass | Boxes of 1, 5 and 30, each entry, 328 pages: id, name, level, HP or techniques. Also two of the same kind with different levels, and fainted ones |
| Left and right in the order the monsters came, around at the ends | pass | Same runs; upstream's source gives both pages the box as it is stored |
| Cancel returns to the same name and scroll place | pass | Same runs, with hangs of 0, 150, 300 and 500 ms |
| Nothing changes | pass | Party and boxes the same in every field after each run |
| Random keys over INFO, TECH, MOVE, PICK and RELEASE | pass | 123 plans, hangs of 0 to 500 ms, held keys. INFO opened 29 times, TECH 18, 13 moved, 13 released, each with a YES chosen on a visible question. All counts add up and every monster left is the same in every field |
| Longest names, level 100 | pass | 320x568, 390x844, 844x390, 1920x1080: no overlap, nothing cut off |

The look of the two pages was reviewed in STORY-0411. Its gaps (gender, tastes, bond, own size, ball and origin) are the same here.

Not checked: browsers other than Chromium, a real phone, more than four techniques. The table on DISBAND in the journal was not played.
