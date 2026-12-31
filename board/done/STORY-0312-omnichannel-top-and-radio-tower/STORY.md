# STORY-0312: omnichannel-top-and-radio-tower

## Description

Three trainers, two unused takes of the intro film, the lift, and the last battle against Beaverbrook with Dante and Billie. A radio announcement ends the main story.

Covers: map:spyder_omnichannel3, map:spyder_omnichannel4, map:spyder_radiotower
Depends on: STORY-0244, STORY-0247, STORY-0249, STORY-0311, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_omnichannel3`

- We do not have this map. Upstream's is 14x21 with 15 events.
- Doors to: omnichannel2, omnichannel4.
- Trainers: `spyder_omnichannel_strauss` (budaye:36 frondly:40); `spyder_omnichannel_carnegie` (elofly:38 elostorm:38); `spyder_omnichannel_byrne` (rockat:36 jemuar:40).
- Wild monsters from: `db/encounter/spyder_omnichannel.yaml`.
- Reads from elsewhere: `omnichannel1wall`.

`spyder_omnichannel4`

- We do not have this map. Upstream's is 14x21 with 16 events.
- Doors to: omnichannel3, radiotower.
- Wild monsters from: `db/encounter/spyder_omnichannel.yaml`.
- Sets: `cut_scenes1`, `cut_scenes2`.
- Reads from elsewhere: `omnichannel1wall`.
- Cutscenes: Watch 2, Watch 1.

`spyder_radiotower`

- We do not have this map. Upstream's is 14x21 with 13 events.
- Doors to: omnichannel4.
- Trainers: `spyder_omnichannel_beaverbrook` (mk01_alpha:55 mk01_beta:55).
- Sets: `kernelquest`, `omnichannelradioannounce`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_omnichannel3.tmx
- maps/spyder_omnichannel4.tmx
- maps/spyder_radiotower.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_omnichannel3.json`, `public/assets/events/spyder_omnichannel3.yaml` (after STORY-0238)
- `public/assets/maps/spyder_omnichannel4.json`, `public/assets/events/spyder_omnichannel4.yaml` (after STORY-0238)
- `public/assets/maps/spyder_radiotower.json`, `public/assets/events/spyder_radiotower.yaml` (after STORY-0238)

## What to build

- Look up how upstream's Dante and Billie take part in the last battle, or whether they only talk.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_omnichannel3`, before and after beating: `spyder_omnichannel_carnegie`, `spyder_omnichannel_byrne`, `spyder_omnichannel_strauss`
- `spyder_radiotower`: `omnichannelradioannounce:yes`

## Baselines to capture

- `baseline/map/spyder_omnichannel3`
- `baseline/map/spyder_omnichannel4`
- `baseline/map/spyder_radiotower`
- `baseline/battle/spyder_omnichannel_beaverbrook`
- `baseline/event/radio-announcement`

## Out of scope

- Credits. Upstream has none here.

## Decided

By the coordinator, 2026-12-31, from the baselines.

- **The announcement runs to its end when Beaverbrook is gone**, and sets `omnichannelradioannounce:yes`. This happens when the player leaves the tower between the battle and the announcement. Upstream crashes there (`baseline/event/radio-announcement` B5). Our `pathfind` passes over a missing character already, so this needs a test, and by reading no other change.
- **After a loss nothing that follows the battle comes**: no thanks, no goodbye, no flight, and `kernelquest` is not set, so that the PCs keep working for the next try. Upstream plays it all as after a win (`baseline/battle/spyder_omnichannel_beaverbrook` B7). Our engine ends the event of a lost battle with a trainer (`stopLostBattles` in `src/game/event/engine.ts`), so by reading this holds already; test it here.

## Decisions needed from the coordinator

From the baselines.

1. **The scene before each new try.** A child who loses wakes in the clinic or cafe used last, walks up the four floors again (beaten trainers stay beaten, wild machines of level 30 come) and sees the whole scene again: 15 pages and three walks. The pages can all be passed: a press fills the page, the next one turns it. The walks, 8 seconds together, can't. In upstream that makes 22 seconds with two taps a second, 11 with very quick ones, and about 36 for a child who lets each page be written. It could start at the battle after the first loss, with a second event that asks `battle_outcome player,lost,spyder_omnichannel_beaverbrook`, but then Dante and Billie must stand in their places at once, and it would be our own invention. Recommendation: keep the scene in full, as upstream. The way up costs more time than the scene.
2. **Dante and Billie only talk.** They say they come along, stand below Zoolander and Donald, and the player fights alone. Recommendation: keep, as upstream.
3. **The lift stands open without the pass**, the player walks into it, and nothing happens. Only A at the plate says "It requires the Spyder Pass!". Recommendation: keep. If the child gets stuck here in play, show that text on walking in.
4. **No credits.** After the announcement the player stands free in the studio, the same music goes on, and nobody says that this was the end. Recommendation: keep; see STORY-0314 for the last scenes of all.
5. **For the user, words:**

| Key                               | Speaker                                 | Avoidable | Now                                                                                                                        | Milder proposal                                                       |
| --------------------------------- | --------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `spyder_omnichannel_donald1`      | Donald, spoken to after the battle      | yes       | "Back again? I should have fed you into the meat grinder back at Scoop HQ."                                                | "Back again? I should have thrown you out for good back at Scoop HQ." |
| `spyder_omnichannel_beaverbrook1` | Beaverbrook                             | no        | "Just out of the birthing pit ... the perfect monsters!"                                                                   | keep                                                                  |
| `spyder_postintro01`              | Beaverbrook on the second PC of floor 4 | yes       | "... cute, marketable creatures designed to separate kids from their parents' money." "... it's all just a big cash grab." | keep                                                                  |

What a builder should know: on floors 3 and 4 nobody has to fight. The last battle, MK01 Alpha 55 and MK01 Beta 55, can't be avoided and starts one step from the lift. No one-way doors. Nothing here can be missed for good but the talks with Zoolander and Donald, who are there only between the battle and the announcement.

## Decided by the coordinator

All recommendations above are accepted. In short:

- The scene before each new try stays in full; all pages can be tapped away.
- Dante and Billie only talk, the lift stands open without the pass, no credits: as upstream.
- After a loss to Beaverbrook nothing after the battle comes, and `kernelquest` isn't set. The announcement runs to its end without Beaverbrook.
- Words: Donald's "meat grinder" goes to the user, with the milder line. Until he answers, upstream's words stay.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Losing the last battle lets the player try again, as `battle_outcome_count` upstream allows.
- [x] Winning sets `kernelquest:yes`, and the announcement plays once.
- [x] Mom's last lines at home change.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
