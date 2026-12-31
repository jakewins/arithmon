# STORY-0418: captains-flashback

## Description

In the Scoop of Flower City the shop assistant tells how the captain left a party for the mansion. Upstream's scene is about drinking. The user decides if it stays, gets milder or goes.
**Do not start before that.** Nothing else in the campaign needs the scene.

Covers: events `Trigger Flashback` and `Flashback` of map:spyder_flower_scoop
Depends on: STORY-0290
Touches: none

## What is there

- The words, and a milder proposal for each: `board/done/STORY-0289-*/JOURNAL.md`, "Lines about drinking". It also covers the captain and a friend in the mansion, who speak of drinking today.
- Both events are in `scripts/campaign/left-out-events.yaml`.

## What to build

- If the scene comes, with either text: delete the two entries, run `npx tsx scripts/import-maps.ts spyder_flower_scoop`, and capture `baseline/event/captains-flashback` first.
- If it goes for good: say so in the `because` of the two entries, and take out the `story`.
- With milder words: change them in `public/assets/l10n/en_US.po`, also those of the mansion, and note the difference from upstream.

## Acceptance Criteria

- [ ] What the user decided is done, in the Scoop and in the mansion.
- [ ] If the scene is there: it plays to its end, with mashed keys too, a save in the middle keeps the player free, and NO does nothing else than upstream's.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
