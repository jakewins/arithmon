# STORY-0402: every-screen-and-object-checked

## Description

Reported by the user: some screens have overlapping content, and some signs do nothing. They asked for QA of every such screen and every interactive object.

The inventory lists 182 signs and objects and 20 screens, but it calls a sign `matches` when its data is the same as upstream's. Billie's sign in Paper Town (28,5) was `matches` and still failed: the player walks onto its tile and the button does nothing. Someone has to press the button in the running game.

Depends on: 0400
Touches: qa/, scripts/campaign/coverage.ts, src/game/debug.ts

## What to build

- `qa/interactables.ts <map>`: finds each sign, object, NPC and item on the map from upstream's events, so that one missing in ours is reported. Walk up with real keys from every side that upstream allows, press the button, and compare the text or result with upstream's. Also list signs that are drawn on the map but have no event, and check that upstream has none either.
- It handles story variables: an object that works only in some states is tried in each of them.
- `qa/screens.ts <screen>`: opens a screen with the worst real data (longest name, longest text, two types, most evolutions, full lists) and fails if two texts overlap, text crosses a border or leaves the screen. Use the checker from `qa/math-variants.ts` (STORY-0501) if it has landed. It also saves a picture beside upstream's.
- `coverage.ts` fails if a screen, or a map with signs, has no story, whatever its data status. `matches` for a sign is renamed to say that only the data matches.
- Run both on everything we have today. Add what fails to the story that owns it.

## Out of scope

- Fixing what the checks find.

## Acceptance Criteria

- [ ] Every sign and object on our real map copies is tried and listed as works, fails or not checked. The same for every screen we have.
- [ ] The object check reports Billie's sign on the code before STORY-0400, and passes on it after.
- [ ] The screen check reports the monster info overlaps on the code before STORY-0403.
- [ ] Every one of the 182 signs and 20 screens has a story that names its check.
- [ ] The `qa` skill tells reviewers to run both.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
