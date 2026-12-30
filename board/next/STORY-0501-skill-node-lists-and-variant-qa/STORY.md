# STORY-0501: Node lists by domain, problem variants and a screenshot tool

## Description

The backlog adds 28 nodes. Each one now needs three edits in `skilltree.ts` (import, id union, `register` call), so stories done in parallel would all conflict there. Reviewers also need a quick way to see every kind of problem a skill can make.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Add one list per grade and domain in `src/game/data/skills/`: `nodes-k.ts`, `nodes-1-oa.ts`, `nodes-1-nbt.ts`, `nodes-2-oa.ts`, `nodes-2-nbt.ts`, `nodes-2-md.ts`. Each exports its id union and its `SkillNode` array. `skilltree.ts` joins the unions and registers every list. The grade 2 lists start empty. Keep ids and prerequisites as they are.
2. Add a required `variant: string` to `PerseusProblem`, for example `"add"` or `"take_from_start_unknown"`. It names the kind of problem within the skill, without the widget. Set it in all 14 generators.
3. Add one bulk test, `src/__tests__/skill-generators.test.ts`. For every registered node it samples 1,000 problems and checks that the marked answer grades as right, and that each radio or dropdown problem has exactly one right choice and no repeats. New nodes are then covered without more work.
4. Add `qa/math-variants.ts <standard> [...]`. It samples the generator (2,000 problems), keeps the longest question for each variant and widget pair, shows each with `showProblem`, and saves `qa/screenshots/math-<standard>-<variant>-<widget>.png`, plus one with the last hint open and one after a wrong answer. It exits with an error if any visible text goes outside the panel (x 8 to 248, y 6 to 138) or two visible texts overlap. This script is meant to stay, so it belongs in `qa/`.

## Depends on

Stories 0500.

## Files likely touched

- `src/game/skilltree.ts`
- `src/game/data/problems.ts`
- `src/game/data/skills/nodes-*.ts` (new)
- `src/game/data/skills/*.ts` (all 14, one field each)
- `qa/math-variants.ts` (new)
- `src/__tests__/skilltree.test.ts`
- `src/__tests__/skill-generators.test.ts` (new)

## Out of scope

Fixing what the tool finds. See STORY-0503 to STORY-0507.

## Acceptance criteria

- [ ] A test checks that every prerequisite id is registered, that there are no cycles, and that every node can be reached from the starting nodes.
- [ ] The 14 existing nodes keep their ids and prerequisites.
- [ ] `npx tsx qa/math-variants.ts 1.OA.C.6` saves an image for each variant and widget. It is expected to report the layout faults that STORY-0503 to STORY-0505 fix; list them in the journal.
- [ ] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [ ] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
