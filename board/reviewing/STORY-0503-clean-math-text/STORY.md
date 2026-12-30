# STORY-0503: Clean math text, and a false 1.OA.B.4 sentence

## Description

The scene removes `**` and `$` from the question, and nothing else. Children see raw markup. Seen in screenshots and in samples of 5,000 problems per skill:

| Shown on screen | Where | Share |
| --- | --- | --- |
| `3 + 2 = {?}` | K.OA.A.5, K.OA.A.2, K.OA.A.4, 1.OA.C.6 | 25-34% |
| `17 - 14 = {?} Think: 14 + {?} = 17` | 1.OA.B.4 | 50% |
| `11 = 10 + \ ?` | K.NBT.A.1 | 49% |
| `$3$ tens $5$ ones` and `$10 + 3$` on answer buttons and in the feedback line | 1.NBT.B.2, K.NBT.A.1 | every radio problem |
| `96 is  than 42.` and `12 - 10 is the same as 10 + .` (the gap is gone) | 1.NBT.B.3, 1.OA.B.4 | every dropdown problem |
| `15 is equal than 15`, `96 is greater 42` | 1.NBT.B.3 | dropdown problems |

The `○` in "Compare: 95 ○ 98" is also missing from the game font, so the browser draws it in another one.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Add one pure `toDisplayText(markup)` and use it for questions, choices, hints and feedback. It turns `[[☃ ...]]` inside a sentence into `___` and removes it when it stands on its own line. It removes `**`, `$`, `{` and `}`. `\$` becomes a real `$`, which 2.MD.C.8 needs.
2. Grading must still compare the raw choice text.
3. Write `?` for the unknown in the generators, without `{?}` or `\ ?`.
4. 1.NBT.B.3 dropdown: use "96 is ___ 42." with the choices "greater than", "less than" and "equal to". Fix the last hint in the same way.
5. 1.OA.B.4 dropdown: reword it. The text "12 - 10 is the same as 10 + ___" with the answer 2 is **false**: 12 - 10 is 2, and 10 + 2 is 12. Both dropdown wordings say this, so a quarter of the skill's problems teach a wrong fact about the equal sign. Use "To find 12 - 10, think: 10 + ___ = 12."
6. Replace `○` with `?`.

## Example problems

Use these to check the change.

| Problem | Answer |
| --- | --- |
| 9 + 1 = ? | 10 |
| 11 = 10 + ? | 1 |
| 96 is ___ 42. | greater than |
| To find 12 - 10, think: 10 + ___ = 12. | 2 |

## Depends on

Stories 0501.

## Files likely touched

- `src/game/scenes/MathProblemScene.ts`
- `src/game/scenes/math/*.ts`
- `src/game/data/problems.ts`
- `src/game/data/skills/k-oa-a5.ts`
- `src/game/data/skills/k-oa-a2.ts`
- `src/game/data/skills/k-oa-a4.ts`
- `src/game/data/skills/k-nbt-a1.ts`
- `src/game/data/skills/1-oa-c6.ts`
- `src/game/data/skills/1-oa-b4.ts`
- `src/game/data/skills/1-nbt-b2.ts`
- `src/game/data/skills/1-nbt-b3.ts`
- `src/__tests__/problems.test.ts` (new)

## Out of scope

Text that does not fit: STORY-0504 and STORY-0505.

## Acceptance criteria

- [x] A test samples 1,000 problems from every registered node and finds none of `$ { } \ *`, no double space and no `☃` in the displayed question, choices or hints. Allow `$` where the source has `\$`.
- [x] With its answer filled in, every 1.OA.B.4 sentence is true. The test parses the shown text and works it out.
- [x] A dropdown in the middle of a sentence shows `___` in its place.
- [x] No displayed character is missing from PressStart2P.
- [x] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [ ] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
