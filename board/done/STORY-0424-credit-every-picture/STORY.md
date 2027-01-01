# STORY-0424: credit-every-picture

## Description

The user wants Tuxemon clearly named as the source of the artwork. `CREDITS.md` and two files below `public/assets/` name part of it, have gaps and a doubled line, and nothing checks them. 192 monster battle sheets have no artist or licence in upstream's ATTRIBUTIONS.md.

## What to build

- `CREDITS.md` opens with a plain statement: artwork, maps, story, monsters, music and sounds come from Tuxemon and its contributors, with links, and what we made or changed ourselves.
- Every shipped file below `public/assets/` (and `favicon.png`) is traced to its file in upstream at the pinned commit, by content where it is unchanged. Say which are changed and how, and which are not from upstream.
- Artist and licence wherever upstream's ATTRIBUTIONS.md, or the artwork's own page on wiki.tuxemon.org, names them. **Never guess**: where nobody does, say "from Tuxemon, artist not recorded". Record where each was found.
- Name any file whose licence forbids commercial use or does not allow sharing. Report it; do not delete art.
- A test that fails when a shipped asset has no entry.
- One place for credits: `CREDITS.md`, with the two smaller files merged into it or pointing to it. Keep the part written by `scripts/import-audio.ts` working.

## Acceptance Criteria

- [x] The test passes, and fails when an unlisted picture is added.
- [x] A reviewer who did not write the change checked at least 30 entries against upstream's ATTRIBUTIONS.md or the wiki page, among them 15 of the 192 sheets.
- [x] The number of pictures still without an artist or licence is stated.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
