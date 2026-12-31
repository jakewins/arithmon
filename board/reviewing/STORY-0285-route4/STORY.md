# STORY-0285: route4

## Description

Six trainers, a nurse, two items on the ground, and Billie's third fight.

Covers: map:spyder_route4
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0246, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_route4`

- Our map is a placeholder: 1487 tiles differ from upstream's 20x40 map, and 0 of 56 events match. STORY-0238 replaces it.
- Doors to: flower_city, route3.
- Trainers: `spyder_route4_marshall` (puparmor:16 puparmor:16); `spyder_route4_roger` (rabbitosaur:16); `spyder_route4_wulf` (cowpignon:14 cowpignon:14 shybulb:14); `spyder_route4_rincewind` (k9:16 k9:16); `spyder_route4_rosamund` (foofle:18); `spyder_route4_beck` (katapill:14 tumbleworm:12 spighter:12); `spyder_billie` (billie_choice:18 cardiwing:16 eyesore:16).
- The inventory prints four of these teams twice, because upstream has one event for A and one for sight. The teams above are right (`baseline/battle/spyder_route4_rosamund`).
- Wild monsters from: `db/encounter/spyder_route4.yaml`.
- Sets: `route4_boost`, `route4_super`, `route4billie`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_route4.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_route4.json`, `public/assets/events/spyder_route4.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_route4`: `route4_boost:yes`, `route4_super:yes`, `route4billie:yes`

## Baselines to capture

- `baseline/map/spyder_route4`
- `baseline/battle/spyder_billie-route4`
- `baseline/battle/spyder_route4_rosamund`

## Out of scope

- Flower City.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Billie stops the player once, on any of the four tiles at 2,6.
- [x] After a battle on Route 4 the route's music plays again.
- [x] Billie and the player look at each other before the battle, and Marshall and Beck look at the player from every tile of their line of sight.
- [x] The super potion and the boost can be picked up once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

These differ from upstream on purpose (`baseline/map/spyder_route4`, `baseline/battle/spyder_billie-route4`, `baseline/battle/spyder_route4_rosamund`, faults):

- **Route 4 gets its own route music back after a battle.** Upstream's battle music goes on until the player leaves the map.
- **Billie turns the player**, as upstream means to but doesn't, because of a wrong name.
- **Marshall and Beck look at the player** who stands next to them. Upstream's look down.
