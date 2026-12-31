# STORY-0552: double-tap-on-hint

## Description

A double tap on HINT, or on H, skipped the first hint. It now opens one hint, by the rule that RECHARGE has
since STORY-0551.

## Acceptance Criteria

- [x] A second tap within 0.3 s of the first opens no other hint and closes none: with H, the mouse and a finger, also in
      slow frames. More quick taps do nothing either.
- [x] A later tap opens the next hint.
- [x] ENTER closes a hint at once, and H right after it opens the next one.
- [x] `qa/menu-keys.ts` checks this.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS.
