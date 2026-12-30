# STORY-0274: leather-town

## Description

A 40x40 town with a clinic, a shop, two houses, an open air cafe and the captain's landing. Sarah remembers her talk with Zoolander.

Covers: map:spyder_leather_town, map:spyder_leather_center, map:spyder_leather_scoop, map:spyder_leather_house1, map:spyder_leather_house2
Depends on: STORY-0238, STORY-0239, STORY-0241, STORY-0243, STORY-0244, STORY-0247, STORY-0262, STORY-0264, STORY-0265, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_leather_town`

- Our map is a placeholder: 2490 tiles differ from upstream's 40x40 map, and 1 of 56 events match. STORY-0238 replaces it.
- Doors to: candy_port, citypark, flower_city, leather_center, leather_gym, leather_house1, leather_house2, leather_museum, leather_scoop, leather_shaft1, leather_shaft2, paper_town, route3, routed, timber_town.
- Sets: `chooses`, `flashback`, `rivergoto`, `sarah_flashback`.
- Reads from elsewhere: `captainreturns`, `seencandy`, `seentimber`.
- Cutscenes: Flashback.

`spyder_leather_center`

- Our map is a placeholder: 183 tiles differ from upstream's 13x11 map, and 0 of 3 events match. STORY-0238 replaces it.
- Doors to: leather_town.

`spyder_leather_scoop`

- We do not have this map. Upstream's is 13x11 with 5 events.
- Doors to: leather_town.
- Shops: `spyder_leather_scoop`.

`spyder_leather_house1`

- We do not have this map. Upstream's is 10x8 with 6 events.
- Doors to: leather_town.
- Sets: `grinflaretype`.

`spyder_leather_house2`

- We do not have this map. Upstream's is 10x8 with 8 events.
- Doors to: leather_town.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_leather_town.tmx
- maps/spyder_leather_scoop.tmx
- maps/spyder_leather_center.tmx, maps/spyder_leather_center.yaml, maps/spyder_cathedral.yaml
- maps/spyder_leather_house1.tmx, maps/spyder_leather_house2.tmx
- mods/radio_data.yaml (below `upstream/`), for the radio in house 1
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_leather_town.json`, `public/assets/events/spyder_leather_town.yaml`
- `public/assets/maps/spyder_leather_center.json`, `public/assets/events/spyder_leather_center.yaml`
- `public/assets/maps/spyder_leather_scoop.json`, `public/assets/events/spyder_leather_scoop.yaml` (after STORY-0238)
- `public/assets/maps/spyder_leather_house1.json`, `public/assets/events/spyder_leather_house1.yaml` (after STORY-0238)
- `public/assets/maps/spyder_leather_house2.json`, `public/assets/events/spyder_leather_house2.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_leather_town`: `captainreturns:yes`

## Baselines to capture

- `baseline/map/spyder_leather_town`
- `baseline/map/spyder_leather_center`
- `baseline/map/spyder_leather_scoop`
- `baseline/map/spyder_leather_house1`
- `baseline/map/spyder_leather_house2`
- `baseline/event/sarah-flashback`
- `baseline/event/open-air-cafe`

## Decided by the coordinator

Where the baselines list a fault of upstream, we do this instead:

- **The nurse asks once and heals once**, at every visit, also after waking up in the clinic, as in STORY-0262. She charges as
  upstream does, but never doubles and never locks the player. No negative amount is shown.
  (`baseline/map/spyder_leather_center` B6 to B9 and its faults; `baseline/event/heal-at-the-cathedral` B3;
  `baseline/event/whiteout` B17 to B21)
- **The wall above the shelves and the way behind the counter of the Scoop are closed.** The walkability check gets an exception for
  these 47 tiles, by name, and no others: (0..12,0), (0..12,1), (0..2,2), (4..12,2), (0,3), (1,3), (10,3), (0,4), (1,4), (0,5),
  (1,5), (0,6), (1,6). (`baseline/map/spyder_leather_scoop` B2 and its fault)
- **The brown light of Sarah's memory shows at night too, and her reply to NO comes at once.**
  (`baseline/event/sarah-flashback` B3, B7 and its faults)
- **The radio in house 1 plays `spyder_leatherhouse1_radio` in the afternoon.** (`baseline/map/spyder_leather_house1` B7 and its fault)
- **Eula says "Welcome back" at the first meeting too**, as upstream. (`baseline/event/open-air-cafe` B2)
- **The captain asks once in each state of `seentimber` and `seencandy`.** (`baseline/map/spyder_leather_town` B17 and its fault)

## Out of scope

- Museum and Shaft (0276), gym (0278).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Exits north to Route 3 and east to City Park work on foot. The four exits west to Route D are on the river: no way on foot, only for a swimmer (STORY-0307).
- [ ] The open air cafe heals and becomes the place to wake up in.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
