# STORY-0420: save-that-cannot-load

## Description

ENTER on a save that cannot be loaded did nothing, without a word. The game now says so in words that a child
in first grade understands, and never changes such a save by itself.

## Acceptance Criteria

- [x] A slot that cannot be loaded says "Can't open", also on the save screen, with the player's name if it can be read.
- [x] ENTER on it says what is wrong and what to do. The slot, the other slots and the running game do not change.
- [x] The slot tells the truth for each way in which loading fails: damaged text, no party, a newer version, an unknown
      map, no monster that the game knows, damaged numbers of a monster.
- [x] Mashing ENTER on the save screen does not save over it. OVERWRITE and DELETE are still there.
- [x] The title shows Load with only a damaged save, and New Game works. A damaged autosave says the same.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS.
