# STORY-0549: New skills one by one

## Description

A save where all older skills are passed gets every new skill of a release at once: three in the first three problems with 22 skills, and five or more in a row when all planned skills are there. A new skill should come with known ones in between.

## Acceptance criteria

- [x] Two new skills never follow each other, in a new game and in old saves, with the skills of the game and with all planned ones.
- [x] New skills still come soon, and a player who gets many wrong still sees them.
- [x] The limits of STORY-0547 hold.
- [x] The saves do not change.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.

Touches: src/game/skilltree.ts
