# STORY-0544: math-keys-entered-twice

## Description

If two keys arrive within one frame on the math screen, the first can be handled twice: typing "29" gives "229". A child's right answer is then marked wrong. The review of STORY-0500 found this with scripted typing; a slow device may do the same.

## Files likely touched

- `src/game/scenes/MathProblemScene.ts`

## Acceptance Criteria

- [ ] The cause is known and stated in the journal, not only hidden.
- [ ] Each key press counts once in every widget, whatever the frame rate and typing speed. Holding a key behaves as before.
- [ ] Other scenes that read keys the same way are checked, and any with the same fault are listed.
- [ ] A check that fails on the old code passes on the new.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
