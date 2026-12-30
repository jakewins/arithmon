# STORY-0502: Keep skills unlocked, place old saves, and match the source links

## Description

A node is open only while every prerequisite is at box 2 or higher, and one wrong answer puts a prerequisite back to box 0. So a slip on an easy problem closes everything after it. In a simulation of the full planned tree, open skills closed 11 to 17 times per 100 problems. Grade 2 can still be reached under the current rule, but a child who gets half the answers right did not see every skill within 3,000 problems (median of 60 runs); with the rule below it took about 760. At 80% right the gain is small (240 against 220).

Saves have a second problem. `loadGame()` merges saved states onto the registered ones, so new nodes safely get box 0. But when a new node becomes a prerequisite of an old one, the old skill closes for existing players: a finished grade 1 save loses 3 of its 14 skills on load until the new ones are passed.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Record that a node was passed once it first reaches box 2, for example `passed?: boolean` on `SkillState`. The box still drops to 0 after a wrong answer, so practice frequency does not change.
2. A node is open when all its prerequisites are passed, or when it has been asked before (`lastSeen > 0`).
3. On load, fill the gaps. A saved node at box 2 or higher counts as passed. A node that is missing from the save, and comes before a node the player has already been asked, starts passed at box 2 with `lastSeen` set to the current encounter. Other missing nodes start at box 0. Keep the save version at 1: old saves must still load.
4. Match the links between existing nodes to the source: K.OA.A.4 after K.OA.A.3; K.NBT.A.1 after K.OA.A.3 only; 1.OA.B.4 after K.OA.A.2; 1.OA.C.6 after 1.OA.B.4 and K.OA.A.4; 1.OA.D.8 after 1.OA.D.7. The reasons are in `board/math/SKILLTREE.md`.

## Depends on

Stories 0501.

## Files likely touched

- `src/game/skilltree.ts`
- `src/game/session.ts`
- `src/game/save.ts`
- `src/game/data/skills/nodes-k.ts`
- `src/game/data/skills/nodes-1-oa.ts`
- `src/__tests__/skilltree.test.ts`
- `src/__tests__/save.test.ts`

## Out of scope

How often each box is asked, and the pass mark of two right answers in a row.

## Acceptance criteria

- [ ] Test: after a prerequisite is passed and then missed, the node that depends on it stays open.
- [ ] Test: a version 1 save with all 14 current nodes at box 3, loaded into a tree with an extra node placed before 1.OA.C.6, keeps all 14 open, and the extra node starts passed.
- [ ] Test: a new game opens only the nodes with no prerequisites, and `clearSave()` still resets everything.
- [ ] Test: a simulated player who is always right reaches every registered node.
- [ ] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [ ] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
