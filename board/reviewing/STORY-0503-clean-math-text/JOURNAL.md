# STORY-0503 Journal

## 2026-12-30: Implemented

### Changes

- `toDisplayText()` in `problems.ts`, used for the question, choices, hints and feedback. Grading compares the raw choice.
- `?` is the only sign for an unknown. 1.OA.D.8 also used `_`, which looks like the empty answer box.
- 1.OA.B.4 dropdown: "To find 12 - 10, think:", then "10 + ___ = 12." on its own line. "Think:" in the typed form also starts a new line. Without this, the equations break in the middle.
- The dropdown box and list grow with the longest choice ("greater than" needs 96 px; the box had 88).
- Feedback too wide for the panel now says "Answer: greater than". STORY-0504 replaces it.

Taken from later stories, because the coordinator asked for no broken grammar and no false statement in any skill:

- "1 ten", "1 one" (0509) and "1 apple", "There is 1 red ball" (0511).
- "30 is between 30 and 30" is now "30 is 3 tens." (0507)

### Before and after

| Before | After |
| --- | --- |
| `3 + 2 = {?}` | `3 + 2 = ?` |
| `17 - 14 = {?} Think: 14 + {?} = 17` | `17 - 14 = ?` / `Think: 14 + ? = 17` |
| `11 = 10 + \ ?` | `11 = 10 + ?` |
| `$3$ tens $5$ ones` | `3 tens 5 ones` |
| `96 is  than 42.` | `96 is ___ 42.` |
| `68 is equal than 68.` | `68 is equal to 68.` |
| `12 - 10 is the same as 10 + .` (false) | `To find 12 - 10, think:` / `10 + ___ = 12.` |
| `Compare: 95 ○ 98` | `Compare: 95 ? 98` |

### Evidence

- **Shown text:** `problems.test.ts` reads only the shown text of 1,000 problems a skill. `_shownProblem.ts` works out the answer from it, checks every statement in the hints, looks for markup and grammar faults, and compares each character with the font's own table.
- **On screen:** `qa/local/0503-onscreen.ts` read the text objects of the running game for 300 problems a skill (4,200, with 4,728 hints, open lists and feedback). It answered half with its own answer and half wrong. 121 wordings, 0 faults.
- **Source, larger:** 20,000 problems a skill, 0 faults. The same check on the old generators finds faults in 7 skills.
- **`qa/math-variants.ts`** now opens the dropdown list, tries every choice and reports text wider than its box or cut off by it. With the box at 88 px again, and with only the list items at 80 px, it fails on "greater than" and "less than".
- All 14 skills: 12 of 69 pairs have layout faults (14 before). 11 are hints under the panel (0504), one is 1.OA.A.1 `put_together` radio feedback on the last choice (0504, 0505).
- Looked at the images of all pairs of K.NBT.A.1, K.OA.A.3, K.OA.A.4, 1.OA.A.1, 1.OA.B.4, 1.OA.D.7, 1.NBT.B.2 and 1.NBT.B.3, plus ten other wordings (`math-w503-*`).
- `qa/combat-recharge-math.ts` passes. `qa/math-keys.ts` timed out in its slow-frames part while the machine was overloaded (load 80 on 40 cores); with a 60 s limit in place of 8 s, all 27 cases pass.

### Left open

- "The text fits and reads well": hints still leave the panel (0504).
- Hard words stay in hints: "regroup", "Try making a ten first" for 17 + 1 (0509). "Ben eats 10" balls (0511).
