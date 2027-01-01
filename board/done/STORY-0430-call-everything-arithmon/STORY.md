# STORY-0430: call-everything-arithmon

## Description

The user wants the game to be clearly its own thing: everything the player reads says "Arithmon", not "Tuxemon". Only the credits still name Tuxemon, and they must, clearly.

## The words

Upper and lower case follow the original text. Singular and plural are the same: one arithmon, two arithmon.

| Before | After |
|---|---|
| Tuxemon, tuxemon, TUXEMON | Arithmon, arithmon, ARITHMON |
| Tuxeball, Tuxball | Arithball |
| Tuxepedia, Encyclopaedia Tuxemon | Arithpedia, Encyclopaedia Arithmon |
| Tuxemart | Arithmart |
| Tuxecenter | Arithcenter |
| TuxeVault | ArithVault |
| Tuxcoin | Arithcoin |
| TuxTube | ArithTube |
| a tuxemon, a Tuxeball … | **an** arithmon, **an** Arithball … |

- The monster Tux, its move Tux Attack and its description keep their names, as all monsters do.
- The title screen's second line becomes "Spyder and the Cathedral".

## What does not change

- Credits: `CREDITS.md`, `README.md`, `LICENSE`, the credits page, the line below the game, and credits in code comments.
- Names that only code sees: slugs, text keys, file names, variables, event names. Saves hold them, and **an old save must load as before**.
- Everything else in the texts. This is a rename, not a rewrite: no other wording, story or game rule changes.
- `upstream/` and `baseline/`, which record what Tuxemon does.

## What to build

- One function with the word list above, used by every script that writes game data from upstream (so that running one again doesn't bring the old words back) and by the inventory, so that a renamed text still counts as the same as upstream's.
- All texts, labels and item names changed.
- A test that fails when a text the player can read has one of the old words, with the short list of exceptions in it.
- Pictures with the old name in them: list them. Change none without asking the user.

## Acceptance Criteria

- [x] A finder who did not make the changes looks again after each round, until a round finds nothing.
- [x] Every changed text was read, in its place in the conversation, by someone who did not change it, and sounds right.
- [x] Nothing is cut off or overlaps on the screens where a word got longer: dialog, choices, battle, bag, shop, phone, monster info, storage, missions, title.
- [x] A save made before the change loads, with the same bag and team.
- [x] The inventory shows no new difference.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test && npm run build` passes.
