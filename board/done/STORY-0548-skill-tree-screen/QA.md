# QA: Skill tree screen

**Verdict: PASS**

- Baseline: none. The screen is ours, asked for by the user. The facts come from STORY.md.
- Our commit: ca21492 on `main`, with the `waitOf` change and the two fixes of this review on top
- QA by: the reviewer agent, who did not write the screen. The `waitOf` change was this agent's own idea in the review of STORY-0547. The two fixes are this agent's work too, and nobody else has reviewed them.

Real keys in headless Chromium, except where noted. On the final code: 12 of the saves, all keys, the text lines, the pictures and `qa/title-screen-test.ts`. Before the fixes: the other 24 saves and the simulated games.

| Fact | Result | Evidence |
|---|---|---|
| The states are true | pass, with one exception below | 1,600 moments in 160 simulated games: the same as my own record of the answers, and "Ahead" exactly for the skills that the picker never asks in 400 problems |
| Old saves | pass | 36 saves (14, 17 and 19 skills) through the real Load screen: each state and the count as I read them from the record |
| It changes nothing | pass | the same 36: session, local storage and current problem are the same text before and after |
| SKILLS opens it, back returns to SKILLS | pass | Enter, Space, Z; Escape, X, B, Backspace; taps of 0 to 200 ms |
| Keys held, mashed, in a hang | pass | held keys count once; 7 hangs of 0 to 500 ms; 14 rounds of mashing; he can walk after |
| The menu with 11 lines | pass | with stand-ins for the lines that are missing; looked at |
| The states can be told apart | pass | new game, halfway and all complete, 256 by 144 and 1280 by 720; halfway also 1920 by 1080, 667 by 375 and 390 by 844. Shape and colour differ, and the box at the bottom names the state |
| Texts | pass, after a fix | for all 20 skills in three states there is a clear row of pixels between all lines, and the last line is inside the window |
| Names and examples | pass, after a fix | compared with problems of each skill |
| 35 skills | pass, with a remark | looked at; see below |

## "Complete" can claim too much

A skill that was added after a save was made, and that comes before a skill he already had, starts as passed (`restore`). The screen says "Complete", though he was never asked. In the 36 saves these were 1.OA.B.3, 1.OA.C.5 and 1.NBT.A.1, at most three at a time. The game asks each after about 30 to 55 problems (median), and a wrong answer turns it to "Complete, refreshing". The record does not say which skills were assumed, so the screen cannot know.

## Fixed in this review

- The tail of a "y" touched the line below. Lines are 9 px apart now, not 8. Four lines still fit.
- An 8 looks like a 9 in this font, so "7 + 1 = 8" looked wrong. No example has an 8 now, and a test checks it.
- "Add and subtract to 20" and "Facts to 20 by heart" had the same example.

## Remarks

- With 35 skills the arrow that says "more below" covers a corner of a box. With the 20 of today nothing scrolls. When it does, the up and down arrows could stand on the header and on the border of the window.
- If Escape comes right after Enter, while the screen still opens, it can get lost. The screen then stays open, and the next Escape closes it.

## Not checked

- A real phone, and touch. On a narrow upright phone the whole game is small, not only this screen.
- A person who has never seen it. I judged the pictures myself.
- 35 skills with real names and examples: I made them up.
