# STORY-0314: walled-garden

## Description

The last part of the campaign: thirteen rich trainers at level 45 to 55 in two gardens, Midas, and Billie's last words.

Covers: map:spyder_timber_walledgarden1, map:spyder_timber_walledgarden2
Depends on: STORY-0237, STORY-0238, STORY-0241, STORY-0242, STORY-0249, STORY-0297, STORY-0313, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_timber_walledgarden1`

- We do not have this map. Upstream's is 16x12 with 29 events.
- Doors to: timber_town, timber_walledgarden2.
- Trainers: `spyder_walled_fugger` (polyrock:50 sampsage:50 sampsack:50); `spyder_walled_carnegie` (tetrchimp:45 apeoro:55); `spyder_walled_ford` (drashimi:50 mingdyn:50 firomenis:50 drashimi:50 mingdyn:50 firomenis:50); `spyder_walled_girard` (tigrock:50 anu:50 komoduel:50); `spyder_walled_vanderbilt` (angesnow:50 cowpignon:50 narcileaf:50 angesnow:50 cowpignon:50 narcileaf:50); `spyder_walled_astor` (araignee:50 spighter:50 selket:50).

`spyder_timber_walledgarden2`

- We do not have this map. Upstream's is 16x20 with 26 events.
- Doors to: timber_walledgarden1.
- Trainers: `spyder_walled_osman` (miaownolith:50 pyraminx:50); `spyder_walled_alexander` (embazook:50 eruptibus:50); `spyder_walled_musa` (grintrock:50 grinflare:50); `spyder_walled_augustus` (statursus:50 spycozeus:50); `spyder_walled_rufus` (bamboon:50 frondly:50); `spyder_walled_crassus` (bigfin:50 sharpfin:50); `spyder_walled_midas` (apeoro:55 brewdin:55 narcileaf:50).
- Sets: `walledbillie`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_timber_walledgarden1.tmx
- maps/spyder_timber_walledgarden2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_timber_walledgarden1.json`, `public/assets/events/spyder_timber_walledgarden1.yaml` (after STORY-0238)
- `public/assets/maps/spyder_timber_walledgarden2.json`, `public/assets/events/spyder_timber_walledgarden2.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_timber_walledgarden2`: `walledbillie:yes`
- `spyder_timber_walledgarden2`, before and after beating: `spyder_walled_midas`

## Baselines to capture

- `baseline/map/spyder_timber_walledgarden1`
- `baseline/map/spyder_timber_walledgarden2`
- `baseline/battle/spyder_walled_midas`
- `baseline/event/billies-last-words`

## Left for this story

- The two doors of Timber Town to the garden, (31,7) and (32,7), are held back in `scripts/campaign/left-out-events.yaml`. Delete both entries, run
  `npx tsx scripts/import-maps.ts spyder_timber_town` and walk through each door both ways.
- `CUT_OFF_MAPS` sends saves in the garden to the town, also with the surfboard. Take the two garden maps out of it.

## Out of scope

- Anything after it. Upstream's story stops here.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Midas comes only after Musa and Augustus were beaten.
- [ ] All six ways between the two gardens and the town land right.
- [ ] The event of type `init` runs once on entry.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
