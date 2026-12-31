# STORY-0312: omnichannel-top-and-radio-tower

## Description

Three trainers, two unused takes of the intro film, the lift, and the last battle against Beaverbrook with Dante and Billie. A radio announcement ends the main story.

Covers: map:spyder_omnichannel3, map:spyder_omnichannel4, map:spyder_radiotower
Depends on: STORY-0244, STORY-0247, STORY-0249, STORY-0311, STORY-0400
Touches: none

## From STORY-0311

The lift on the fourth floor is shut until this story: remove `spyder_omnichannel4` from `scripts/campaign/left-out-events.yaml` and import the map again.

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

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Losing the last battle lets the player try again, as `battle_outcome_count` upstream allows.
- [ ] Winning sets `kernelquest:yes`, and the announcement plays once.
- [ ] Mom's last lines at home change.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
