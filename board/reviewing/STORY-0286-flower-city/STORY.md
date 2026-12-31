# STORY-0286: flower-city

## Description

A city with four monster trades, a clinic, a shop where the captain's friends remember him, two houses and doors to the dojo and Nimrod.

Covers: map:spyder_flower_city, map:spyder_flower_center, map:spyder_flower_scoop, map:spyder_flower_house1, map:spyder_flower_house2
Depends on: STORY-0238, STORY-0241, STORY-0243, STORY-0244, STORY-0245, STORY-0247, STORY-0261, STORY-0262, STORY-0264, STORY-0265, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_flower_city`

- Our map is a placeholder: 2295 tiles differ from upstream's 40x40 map, and 0 of 74 events match. STORY-0238 replaces it.
- Doors to: candy_port, dojo1, flower_center, flower_house1, flower_house2, flower_petshop, flower_scoop, leather_town, nimrod_bottom, paper_town, route4, route5, routea, routed, timber_town.
- Sets: `budaye`, `cady_hastraded`, `cady_willtrade`, `fez_hastraded`, `fez_willtrade`, `grintot`, `ignibus`, `mieke_hastraded`, `mieke_willtrade`, `rivergoto`, `sandy_hastraded`, `sandy_willtrade`, `tweesher`.
- Reads from elsewhere: `captainreturns`, `dojothrimonster`, `seencandy`, `seentimber`.

`spyder_flower_center`

- Our map is a placeholder: 183 tiles differ from upstream's 13x11 map, and 0 of 3 events match. STORY-0238 replaces it.
- Doors to: flower_city.

`spyder_flower_scoop`

- Our map is a placeholder: 85 tiles differ from upstream's 13x11 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: flower_city.
- Shops: `spyder_flower_scoop`.
- Sets: `flashback`, `ocaptain`.
- Cutscenes: Flashback.

`spyder_flower_house1`

- Our map is a placeholder: 136 tiles differ from upstream's 10x8 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: flower_city.

`spyder_flower_house2`

- Our map is a placeholder: 70 tiles differ from upstream's 10x8 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: flower_city.
- Sets: `soldier_on_mission`.
- Reads from elsewhere: `xeon_creation`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_flower_city.tmx
- maps/spyder_flower_scoop.yaml
- maps/spyder_flower_house2.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_flower_city.json`, `public/assets/events/spyder_flower_city.yaml`
- `public/assets/maps/spyder_flower_center.json`, `public/assets/events/spyder_flower_center.yaml`
- `public/assets/maps/spyder_flower_scoop.json`, `public/assets/events/spyder_flower_scoop.yaml`
- `public/assets/maps/spyder_flower_house1.json`, `public/assets/events/spyder_flower_house1.yaml`
- `public/assets/maps/spyder_flower_house2.json`, `public/assets/events/spyder_flower_house2.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_flower_city`: `captainreturns:yes`, `dojothrimonster:yes`
- `spyder_flower_scoop`: `ocaptain:yes`
- `spyder_flower_house2`: `soldier_on_mission:on`

## Baselines to capture

- `baseline/map/spyder_flower_city`
- `baseline/map/spyder_flower_center`
- `baseline/map/spyder_flower_scoop`
- `baseline/map/spyder_flower_house1`
- `baseline/map/spyder_flower_house2`
- `baseline/event/flower-city-trades`
- `baseline/event/captain-flashback`

## Out of scope

- The pet shop (0287).

## Acceptance Criteria

- [x] Deferred from STORY-0241: facts B1, B3, B4 and B5 of `baseline/npc/spyder_flower_rockitten` pass on the real Flower City map.
- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Each trade works with the right monster, is refused without it, and happens once.
- [x] The monk wants the dojo pass and Nimrod's guard wants `dojothrimonster:yes`.
- [x] Rockitten and Conileaf wander inside their boxes.
- [x] Backing out of the list of monsters leaves the trade open, and the player can ask again.
- [x] The captain asks once, also with `seencandy` and without `seentimber`.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

These differ from upstream on purpose (`baseline/event/flower-city-trades`, `baseline/map/spyder_flower_city`, faults):

- **Backing out of the list leaves the trade open.** Upstream counts the trade as done, and it is lost for good.
- **Sandy says "Well, great! Here you go."** like the other three. Upstream shows the name of a missing text.
- **The captain asks once**, as in Leather Town. Upstream asks twice with `seencandy` and without `seentimber`.

These stay as upstream:

- After a trade the four stay silent.

Open, the coordinator is asking the user:

- The captain's story in the Scoop is about a drunken man (`baseline/event/captain-flashback`). Until there is an answer, it is left out (`scripts/campaign/left-out-events.yaml`), with its words unchanged.
