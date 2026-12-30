# Journal

## 2026-12-30: built, ready for review

**What changed**

- `GameSkill` is a `SkillNode` with a `name` and an `example`. The node lists use it, so a skill without them does not compile.
- `SkillTree.getProgress` gives the state and `listMissing` gives what a skill waits for. `isUnlocked`, which picks the problems, uses `listMissing` too.
- `ui/skillMap.ts` works out the places. The column is the longest path from the first skill. A line that other lines already make is left out, such as from K.NBT.A.1 to 1.NBT.B.2. The order with the fewest crossings wins: 0 with 20 skills, 7 with all 35.
- `SkillTreeScene` starts at the first skill that he works on. The thick lines come from the skills that the chosen one needs.
- SKILLS is between LOAD and OPTIONS, so NU PHONE stays the fourth line.

**Different from the story**

- The state reads "Complete, refreshing". "Complete, being refreshed" ran into "Find the missing number".
- `SKILLTREE.md` has 35 skills in scope, not 36: 20 in the game and 15 planned.
- A skill that he was asked before a new skill came in front of it is "working on", because the game still asks it.

**Evidence** (own server, real keys, `qa/local/0548-*.ts`)

- Eleven saves (none, five with 19 skills, five with 14): each opens and Escape returns to SKILLS. The open skills match the list that the game made then, apart from skills or prerequisites added since.
- The session and the local storage are the same text before and after each visit and after the whole tour, also with no skill records.
- With 20 and with 35 skills, in a new game, halfway and all missed: the arrows reach every box, the cursor stays on the screen, and all texts fit their lines. Unit tests measure the texts with the widths of the font.
- Held arrow, Enter and Escape count once. Mashed Enter does nothing. Hangs of 150, 300 and 500 ms lose no key and close only one screen.
- The pause menu with 11 lines (STORY-0411 merged in a scratch copy, stand-ins for NU PHONE and MISSIONS) has room for all.
- The four states differ in a grey picture as well. `qa/title-screen-test.ts` passes.

## 2026-12-30: simpler wait of a weak skill (follow-up to STORY-0547)

The review of STORY-0547 found that `waitOf` can count all weak skills, also those above the skill. Simulated 250 games of 500 problems, before and after:

| Skills | Player                | Right before | Right after |
| ------ | --------------------- | ------------ | ----------- |
| 20     | grade 1 is hard       | 51.1%        | 51.9%       |
| 20     | weak in tens and ones | 57.4%        | 59.0%       |
| 20     | weak in add and take  | 44.7%        | 46.9%       |
| 35     | grade 1 is hard       | 51.1%        | 51.4%       |
| 35     | weak in tens and ones | 59.5%        | 62.4%       |
| 35     | weak in add and take  | 51.3%        | 53.6%       |

The longest wait of a very good player (88 and 153) and the time until all skills up to grade 1 were seen (69 and 70 problems) stay the same or get better. No limit in the tests breaks.

## 2026-12-30: Review passed

See `QA.md`. Two small fixes: a clear row between the text lines, and examples without an 8.

**`waitOf`:** own simulation, 300 games of 600 problems, the last 400 counted:

| Weak skills (35% right, the rest 90%) | 20 before | 20 after | 35 before | 35 after |
| --- | --- | --- | --- | --- |
| Tens and ones in grade 1 and 2 | 56.3% | 57.4% | 57.7% | 61.4% |
| The same, also in Kindergarten | 53.6% | 55.7% | 55.6% | 59.9% |
| Add and subtract in grade 1 and 2 | 52.6% | 55.7% | 58.4% | 62.9% |
| The same, also in Kindergarten | 45.8% | 48.8% | 53.2% | 57.3% |

The lower numbers for add and subtract in the entry above are from the player of the last row, who is weak in the first skills too, so in 13 of the 20. That entry also counts the first 200 problems. With the same player and count I get 44.6% to 47.0%, and 51.0% to 53.8% with 35 skills: the same as the entry. Only the player differs.

Struggling players, the share of Kindergarten problems and the longest waits stay the same within luck.
