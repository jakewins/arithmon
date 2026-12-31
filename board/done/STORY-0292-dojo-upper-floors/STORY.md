# STORY-0292: dojo-upper-floors

## Description

Two floors of five masters and a boss, then Thri, who gives a sampsack or a sampsage, and Billie's fifth fight.

Covers: map:spyder_dojo2, map:spyder_dojo3, map:spyder_dojo4
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0249, STORY-0250, STORY-0259, STORY-0277, STORY-0282, STORY-0291, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_dojo2`

- Our map is a placeholder: 346 tiles differ from upstream's 24x12 map, and 0 of 23 events match. STORY-0238 replaces it.
- Doors to: dojo1, dojo3.
- Trainers: `spyder_dojo_iroh` (cardiwing:20 djinnbo:20 flounce:20 volconey:20 prophetoise:20); `spyder_dojo_yangchen` (duggot:20 drashimi:20 coppi:20 vigueur:20); `spyder_dojo_kataro` (hydrone:20 nudikill:20); `spyder_dojo_sokka` (hydrone:20 pythwire:20 embazook:20 pigabyte:20); `spyder_dojo_toph` (rockat:20 rhincus:20 galnec:20 sludgehog:20 eruptibus:20 vividactil:20); `spyder_dojo_wan` (galnec:20 embazook:20 vigueur:20 hydrone:20 djinnbo:20).
- Sets: `wanintro`.

`spyder_dojo3`

- Our map is a placeholder: 346 tiles differ from upstream's 24x12 map, and 0 of 23 events match. STORY-0238 replaces it.
- Doors to: dojo2, dojo4.
- Trainers: `spyder_dojo_saturn` (hampotamos:30 baobaraffe:30 shnark:30 sludgehog:30); `spyder_dojo_hephastus` (mystikapi:30 lightmare:30 cocrune:30 embra:30); `spyder_dojo_hermes` (capiti:30 graffiki:30 volcoli:30 eaglace:30); `spyder_dojo_orion` (skwib:30 miaownolith:30 grimachin:30 drashimi:30); `spyder_dojo_ares` (urcine:30 flambear:30 boltnu:30 tourbidi:30); `spyder_dojo_tu` (urcine:30 skwib:30 mystikapi:30 graffiki:30 sludgehog:30).
- Sets: `tuintro`.

`spyder_dojo4`

- Our map is a placeholder: 333 tiles differ from upstream's 24x12 map, and 0 of 13 events match. STORY-0238 replaces it.
- Doors to: dojo3.
- Trainers: `spyder_dojo_thri` (sampsage:35 sampsack:35); `spyder_billie` (billie_choice:34 eyesore:30 cardiwing:30 viviphyta:30).
- Sets: `billie_choice`, `dojobillie`, `dojothrichoice`, `dojothrimonster`, `thriquestion`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_dojo2.tmx
- maps/spyder_dojo3.tmx
- maps/spyder_dojo4.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_dojo2.json`, `public/assets/events/spyder_dojo2.yaml`
- `public/assets/maps/spyder_dojo3.json`, `public/assets/events/spyder_dojo3.yaml`
- `public/assets/maps/spyder_dojo4.json`, `public/assets/events/spyder_dojo4.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_dojo2`: `wanintro:yes`
- `spyder_dojo2`, before and after beating: `spyder_dojo_wan`
- `spyder_dojo3`: `tuintro:yes`
- `spyder_dojo3`, before and after beating: `spyder_dojo_tu`
- `spyder_dojo4`: `dojobillie:yes`, `dojothrimonster:yes`

## Baselines to capture

- `baseline/map/spyder_dojo2`
- `baseline/map/spyder_dojo3`
- `baseline/map/spyder_dojo4`
- `baseline/battle/spyder_dojo_wan`
- `baseline/battle/spyder_dojo_thri`
- `baseline/event/thris-gift`

## Out of scope

- Training after the gift.

## Decisions needed from the coordinator

From the baselines. Upstream does the first part of each; the recommendation is mine.

1. **After a loss to Wan or Tu the player wakes up and can't move any more** (`baseline/battle/spyder_dojo_wan`, faults). Recommendation: after a loss the event ends, the controls are free, the master stays.
2. **B at Thri's question loses the gift for good, and Nimrod with it**: the game can't be finished (`baseline/event/thris-gift`, faults). Recommendation: the question stays until it is answered.
3. **After a loss to Thri the question comes in the centre**, and the answer gives the monster without a win (`baseline/battle/spyder_dojo_thri`, faults). Recommendation: nothing asked, nothing given after a loss.
4. **Each loss on the third floor gives the technique machine again** (`spyder_dojo_wan`, faults). Recommendation: only after a win, once, as the acceptance criteria say.
5. **Yangchen's monsters don't get the Fire techniques that Yangchen speaks of** (`spyder_dojo_wan`, faults). Recommendation: give them.
6. **Wan and Tu say nothing with one to four monks beaten** (`spyder_dojo_wan` B5). Recommendation: the text that they say with none beaten.
7. **The dojo has to be won to go on: 14 fights with 57 monsters**, at level 20 (six fights), 30 (six), 35 (Thri) and 30 to 34 (Billie, right after Thri, without healing between). The last trainers before it have level 22 to 26, and the wild monsters of the mansion 13 to 18. Recommendation: keep it, as battles match upstream, and tell the user, because a child will train here for a long time.

`before and after beating` in the list of states above can't be set by a variable. Beating Wan or Tu frees one tile, (13,9).

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] A boss fights only when all five masters are beaten, then leaves the stairs.
- [x] Masters have the extra techniques the event gives them.
- [x] Technique machines from floor 3 are given once.
- [x] After Billie's fight her monsters are marked as seen in the journal.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side. (Run in the review of STORY-0402.)
