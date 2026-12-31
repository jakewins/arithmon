# STORY-0289: bazaar-mansion

## Description

Three floors, eleven trainers, hidden items, the lost captain in the cellar and the magician with the dojo pass.

Covers: map:spyder_mansion, map:spyder_mansion_basement, map:spyder_mansion_top
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_mansion`

- Our map is a placeholder: 647 tiles differ from upstream's 18x18 map, and 0 of 37 events match. STORY-0238 replaces it.
- Doors to: mansion_basement, mansion_top, routea.
- Trainers: `spyder_mansion_gillette` (djinnbo:22 ghosteeth:22); `spyder_mansion_lucy` (elofly:15 budaye:15); `spyder_mansion_lyle` (foofle:20 shybulb:20).
- Sets: `captainreturns`, `tealucy`.
- Reads from elsewhere: `foundcaptain`.

`spyder_mansion_basement`

- Our map is a placeholder: 788 tiles differ from upstream's 24x22 map, and 0 of 33 events match. STORY-0238 replaces it.
- Doors to: mansion.
- Trainers: `spyder_basement_coralli` (tumbleworm:22 elofly:22); `spyder_basement_bobby` (capiti:26); `spyder_basement_roger` (polyrock:22); `spyder_basement_catholi` (foofle:20 rosarin:24).
- Wild monsters from: `db/encounter/spyder_mansion.yaml`.
- Sets: `foundcaptain`, `healed_josephine`, `mansion_grandtux`, `mansion_tea`, `mansion_tmiceshield`, `offer_josephine`.
- Reads from elsewhere: `captainreturns`.

`spyder_mansion_top`

- Our map is a placeholder: 673 tiles differ from upstream's 23x19 map, and 0 of 32 events match. STORY-0238 replaces it.
- Doors to: mansion, routea.
- Trainers: `spyder_top_mickey` (gectile:25 cardiwing:25); `spyder_top_russell` (av8r:22 mrmoswitch:22 k9:22); `spyder_top_ricardo` (lapinou:22 squabbit:22); `spyder_top_jackson` (viviteel:26).
- Wild monsters from: `db/encounter/spyder_mansion.yaml`.
- Sets: `dojomagician`, `mansion_berry`, `mansion_potion`, `mansion_tmubuntu`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_mansion.tmx
- maps/spyder_mansion_basement.tmx
- maps/spyder_mansion_top.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_mansion.json`, `public/assets/events/spyder_mansion.yaml`
- `public/assets/maps/spyder_mansion_basement.json`, `public/assets/events/spyder_mansion_basement.yaml`
- `public/assets/maps/spyder_mansion_top.json`, `public/assets/events/spyder_mansion_top.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_mansion`: `captainreturns:yes`, `foundcaptain:yes`
- `spyder_mansion_basement`: `captainreturns:yes`, `mansion_grandtux:yes`, `mansion_tea:yes`, `mansion_tmiceshield:yes`
- `spyder_mansion_top`: `mansion_berry:yes`, `mansion_potion:yes`, `mansion_tmubuntu:yes`

## What to build

- When the user has decided about the drinking: bring back `Trigger Flashback` and `Flashback` in the Scoop of Flower City, or keep them out (STORY-0286).
  Two people in the mansion speak of their "drinking buddy", which is the same question.

## Baselines to capture

- `baseline/map/spyder_mansion`
- `baseline/map/spyder_mansion_basement`
- `baseline/map/spyder_mansion_top`
- `baseline/event/lost-captain`
- `baseline/battle/spyder_top_jackson`

## Out of scope

- The boat (0290).

## Decisions needed from the coordinator

From the baselines. Upstream does the first part of each; the recommendation is mine.

1. **TM: Ubuntu can be lost for good** (`baseline/map/spyder_mansion_top` B8). Mickey stands in the only opening to it and returns there. Recommendation: after the fight, Mickey stands one tile aside for good.
2. **The hole is one way, and the way out is past Catholi (Foofle 20, Rosarin 24)**, with a wild monster every ten steps on every tile and no healing before that fight (`spyder_mansion_basement` B4, B6, B9). Nobody is caught for ever: a loss wakes the player at the last centre, and the captain stays found.
   Recommendation: keep it, as battles match upstream. The nurse before Lucy is free.
3. **The captain and the friends speak of drinking**: "last night's drinking session" (`baseline/event/lost-captain` B2). Recommendation: decide it together with the captain's flashback in the Flower Scoop, which waits for the user. A mild wording would be "during last night's singing", which fits what Buddy B says.
4. Catholi says "The scalpel can cut to save a life or to end it." Recommendation: show it to the user; keep it if they don't mind.

The walkability of the parcels is recorded together, in the folders `all-done` (cellar) and `all-taken` (top floor): each parcel only frees its own tile.

The order that the story asks for, with every fight that can't be avoided, is in `baseline/event/lost-captain` B1.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Talk to the captain, walk past his friends, and `captainreturns:yes` is set.
- [x] The thin walls in the cellar hold from both sides.
- [x] Josephine heals once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
