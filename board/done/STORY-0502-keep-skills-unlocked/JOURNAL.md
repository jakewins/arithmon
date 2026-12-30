# STORY-0502 Journal

## 2026-12-30: Implemented

### Changes

- `SkillState.passed`: set at box 2, stays after a miss.
- `SkillTree.isUnlocked()`: all prerequisites passed, or the skill was asked before.
- `SkillTree.restore()` takes over the progress from a save. `save.ts` only calls it (3 lines), because STORY-0405 owns that file. It also drops the progress of the game played before, which the old merge kept for skills missing in the save.
- Links between the 14 skills match `board/math/SKILLTREE.md` (compared by script). The pass mark is still two right answers in a row.

### Old saves

`qa/local/0502-saves.ts` played saves with the code of `main` and of c874b0f (May), at 50%, 80% and 100% right, for 0 to 600 problems: 2,520 saves, loaded with the new code.

- No skill that was asked before closed. No box or problem count changed. No crash.
- **A skill that was open but never asked can wait again,** because of the new links. After 7 problems, about half of the saves at 80% right have one (K.OA.A.4 or 1.OA.C.6); after 60 problems, 2 of 360 saves. The player has not seen that skill, and nothing on screen shows it.

In the running game, `qa/local/0502-browser.ts` put six of these saves (7, 60 and 600 problems, both versions) in the browser, with a place and one monster added. It chose Continue, missed 8 problems on real math screens, saved and loaded again: nothing closed and the second load was the same.

### Simulation

Median of 200 runs. "Closed" is the number of skills that close per 100 problems. The old rule is the code of `main`.

| Player | Tree | 5th skill | 10th skill | All skills | First grade 2 | Closed | Kindergarten problems |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 80% right | 14 skills, old | 9 | 26 | 46 | - | 13 | 37% |
| 80% right | 14 skills, new | 13 | 31 | 54 | - | 0 | 37% |
| 50% right | 14 skills, old | 17 | 83 | 190 | - | 12.6 | 45% |
| 50% right | 14 skills, new | 28 | 79 | 159 | - | 0 | 41% |
| 80% right | 42 planned, old | 7 | 25 | 252 | 33 | 13.4 | 34% |
| 80% right | 42 planned, new | 7 | 24 | 209 | 32 | 0 | 32% |
| 50% right | 42 planned, old | 10 | 62 | 2946 | 99 | 10.6 | 70% |
| 50% right | 42 planned, new | 10 | 57 | 770 | 84 | 0 | 52% |

- The numbers agree with the backlog's (3,000 to 760 at 50%, 240 to 220 at 80%).
- With today's 14 skills, skills open a little later at 80% right. The new links make a longer chain: 1.OA.C.6 now waits for 1.OA.B.4 and K.OA.A.4.
- **A player who finds grade 1 hard gets fewer easy problems.** With 85% right in Kindergarten, 40% in grade 1 and 20% in grade 2, over the first 500 problems:

| Tree | Kindergarten problems | Right answers | Longest run without a Kindergarten problem |
| --- | --- | --- | --- |
| 14 skills, old | 22% | 50% | 27 |
| 14 skills, new | 15% | 47% | 35 |
| 42 planned, old | 34% | 53% | 19 |
| 42 planned, new | 22% | 45% | 37 |

The cause is the box rule, which this story must not change: skills that are missed often stay at box 0 and are asked most. Closing skills used to hide part of it.

### Tests

- New tests cover each criterion. Each part was removed in turn (the `passed` mark, the gap filling, the "asked before" rule), and a test failed each time.
- No widget or problem text changed, so there are no new screenshots. That criterion is open for the same reason as in STORY-0503: hints leave the panel until STORY-0504.

## 2026-12-30: Review: NEEDS FIX

One problem: a damaged skill record stops the game from starting (`todos/open/01`). The rest is right. Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

- **Old saves:** 6,240 sets of skill progress made with the code of `main` and of c874b0f: no asked skill closed, no box, `lastSeen` or problem count changed. Three full saves from each version load through Continue in the running game.
- **Skills that wait again:** true, and harmless. No screen shows skills. The starting skill and all asked skills stay open, so there is always a problem. At 80% right, 40% of saves with 5 to 7 problems have one, 2% after 25. It opens again after about 10 problems (median). Every save could still reach all skills.
- **Fewer Kindergarten problems:** true. Own simulation, 85% right in Kindergarten and 40% in grade 1, 500 problems: 22% before, 16% now; longest run without one 27 before, 36 now (medians). The cause is that skills stay open, not the new links. A change to how skills are chosen is a new story.

## 2026-12-30: Fixed: damaged skill records

`restore()` now checks each record and never throws. `box` must be a whole number from 0 to 4 and `lastSeen` a whole number of 0 or more. A record that fails counts as missing, so it starts passed if it comes before a skill the player was asked, and at box 0 if not. Skills the game does not know are dropped. If `skillEncounter` is missing, damaged or smaller than some `lastSeen`, the largest `lastSeen` takes its place.

- `save.test.ts`: 12 kinds of damage. Name, money, stored monster and all other skills load, and the next 28 problems come from all 14 skills. Five wrong values for the whole of `skillStates` load as a new start.
- The reviewer's `saves.ts`: no case throws, and each asks all 14 skills in 300 problems. 6,240 old saves: no asked skill closed, nothing changed.
- The reviewer's `boot.ts` in the running game: saves with a null skill and with no `box` reach the title screen and Continue.

## 2026-12-30: Second review: PASS

Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

- **Damaged saves:** 31 kinds, 16 of them new (box as text, 1.5 or true, huge numbers, negative count, all records null, a `__proto__` key). All load with name, money and stored monster, and all 14 skills are asked within 300 problems. In the running game, nine saves, eight of them damaged, reach the title screen and Continue.
- **By accident:** 8,400 loads of played saves, each with one record damaged. No skill opened that was closed before, and no other asked skill closed. A skill starts passed only if it was passed before. In 103 loads (1%) a skill that was never asked waits again, until the damaged one is passed again.
- **Old saves:** 6,240 from `main` and c874b0f: no asked skill closed, no box, `lastSeen` or count changed. Six full saves load in the running game.
- The picture criterion stays open: this story changes no widget and no text.
