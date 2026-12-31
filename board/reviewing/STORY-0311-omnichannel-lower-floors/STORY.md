# STORY-0311: omnichannel-lower-floors

## Description

William, the enforcer who threw the player out, five more trainers, the nurse with the spyder pass, and a PC that lowers the screens.

Covers: map:spyder_omnichannel1, map:spyder_omnichannel2
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0257, STORY-0279, STORY-0309, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_omnichannel1`

- The tiles are upstream's. Of 19 events, 1 match, 14 differ and 4 are missing. 3 of ours are not upstream's.
- Events to fix: Battle Enforcer, Create Maniac, Create Nurse, Create Screen, Create Spyder Rookie, Create William, Environment, Pass1, Play Music, Remove Screen, Spot Enforcer, Talk Maniac, Talk Nurse, Talk Spyder Rookie, Talk William, Teleport to Omnichannel 2, Threats.
- Walkability: 6 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be dungeon, is unset.
- The door at 1,9 to omnichannel2 should land on 1,12, ours land on .
- The door at 2,9 to omnichannel2 should land on 2,12, ours land on .
- Doors to: cotton_town, omnichannel2.
- Trainers: `spyder_omnichannel_william` (elowind:36 cardiwing:36); `spyder_omnichannel_enforcer` (rabbitosaur:35).
- Wild monsters from: `db/encounter/spyder_omnichannel.yaml`.
- Sets: `nurse_spyder`.
- Reads from elsewhere: `hospitalcure`, `omnichannel1wall`.

`spyder_omnichannel2`

- We do not have this map. Upstream's is 14x21 with 18 events.
- Doors to: omnichannel1, omnichannel3.
- Trainers: `spyder_omnichannel_schwartz` (grinflare:35 strella:35); `spyder_omnichannel_bettger` (grintrock:35 rabbitosaur:35); `spyder_omnichannel_tohei` (sludgehog:40); `spyder_omnichannel_crane` (cochini:35 sharpfin:35); `spyder_omnichannel_dempsey` (squabbit:20 squabbit:20).
- Wild monsters from: `db/encounter/spyder_omnichannel.yaml`.
- Sets: `omnichannel1wall`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_omnichannel1.tmx
- maps/spyder_omnichannel2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_omnichannel1.json`, `public/assets/events/spyder_omnichannel1.yaml`
- `public/assets/maps/spyder_omnichannel2.json`, `public/assets/events/spyder_omnichannel2.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_omnichannel1`: `hospitalcure:yes`, `omnichannel1wall:yes`
- `spyder_omnichannel1`, before and after beating: `spyder_omnichannel_william`, `spyder_omnichannel_enforcer`
- `spyder_omnichannel2`, before and after beating: `spyder_omnichannel_bettger`, `spyder_omnichannel_schwartz`, `spyder_omnichannel_tohei`, `spyder_omnichannel_crane`, `spyder_omnichannel_dempsey`

## Baselines to capture

- `baseline/map/spyder_omnichannel1`
- `baseline/map/spyder_omnichannel2`
- `baseline/event/omnichannel-screens`
- `baseline/battle/spyder_omnichannel_enforcer`

## Out of scope

- The floors above.

## Decided

By the coordinator, 2026-12-31, from the baselines.

- **The hall** gets upstream's texts and nothing more: Ethan ("Maniac"), Talbot ("Rookie"), William, who says nothing after the fight until they are gone, and "Screen active!" (`baseline/map/spyder_omnichannel1` B4, B5, B8).
- **As upstream**: the way up to the lift without the pass, Dempsey's first words that are Schwartz's last ones, both doors up that lead to (1,12), and no place to wake in the tower.
- **Words** stay, also the nurse's "risk my skin". The user needn't be asked.

What a builder should know: the Enforcer (Rabbitosaur 35), Schwartz (two at 35) and Tohei (Sludgehog 40) can't be avoided on the way to the pass; William, Bettger, Crane and Dempsey can. After the PC a wild Dark Robo or Xeon-2 of level 30 comes about every 10 steps, on all floors, for good. No one-way doors, no trap found: from each place where a trainer stops, the PC and both stairs can be reached.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Before the cure the player is thrown out to the right tile in Cotton Town.
- [x] The PC lowers the screens on both floors for good.
- [x] The nurse gives the pass once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
