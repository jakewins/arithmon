# STORY-0297: timber-town

## Description

A harbour town with a clinic, a shop, a cafe where two florists were overheard, a trade, the captain's landing, and doors to Scoop, the tunnel, Route E and the Walled Garden.

Covers: map:spyder_timber_town, map:spyder_timber_center, map:spyder_timber_scoop, map:spyder_timber_cafe, map:spyder_timber_house
Depends on: STORY-0238, STORY-0241, STORY-0243, STORY-0244, STORY-0247, STORY-0248, STORY-0261, STORY-0262, STORY-0264, STORY-0265, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_timber_town`

- Our map is a placeholder: 2416 tiles differ from upstream's 40x40 map, and 0 of 44 events match. STORY-0238 replaces it.
- Doors to: candy_port, flower_city, leather_town, paper_town, route5, routee, scoop1, timber_cafe, timber_center, timber_house, timber_scoop, timber_walledgarden1, tunnel.
- Sets: `rivergoto`, `seentimber`, `timberdantewarn`, `timbermom`.
- Reads from elsewhere: `captainreturns`, `seencandy`, `walledmidas`.

`spyder_timber_center`

- Our map is a placeholder: 183 tiles differ from upstream's 13x11 map, and 0 of 3 events match. STORY-0238 replaces it.
- Doors to: timber_town.

`spyder_timber_scoop`

- Our map is a placeholder: 82 tiles differ from upstream's 13x11 map, and 0 of 5 events match. STORY-0238 replaces it.
- Doors to: timber_town.
- Shops: `spyder_timber_scoop`.

`spyder_timber_cafe`

- Our map is a placeholder: 214 tiles differ from upstream's 12x12 map, and 0 of 14 events match. STORY-0238 replaces it.
- Doors to: timber_town.
- Sets: `chooses`, `flashback`, `florists_cafe`.
- Reads from elsewhere: `kernelquest`.
- Cutscenes: Flashback.

`spyder_timber_house`

- We do not have this map. Upstream's is 10x8 with 5 events.
- Doors to: timber_town.
- Sets: `chillimp`, `fire_timber_hastraded`, `fire_timber_willtrade`.

## Old saves

STORY-0294 moves old saves on Route 5 and in Timber Town with its centre, Scoop, cafe and house to Flower City's clinic, unless the player has beaten Tru or came by boat (`leaveNimrod` in `rescue.ts`).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_timber_town.tmx
- maps/spyder_timber_cafe.yaml
- maps/spyder_timber_house.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_timber_town.json`, `public/assets/events/spyder_timber_town.yaml`
- `public/assets/maps/spyder_timber_center.json`, `public/assets/events/spyder_timber_center.yaml`
- `public/assets/maps/spyder_timber_scoop.json`, `public/assets/events/spyder_timber_scoop.yaml`
- `public/assets/maps/spyder_timber_cafe.json`, `public/assets/events/spyder_timber_cafe.yaml`
- `public/assets/maps/spyder_timber_house.json`, `public/assets/events/spyder_timber_house.yaml` (after STORY-0238)

## What to build

- Upstream reads `walledmidas`, but no event sets it. Record what upstream's garden door does after Midas.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_timber_town`: `captainreturns:yes`, `timbermom:yes`, `walledmidas:yes`
- `spyder_timber_cafe`: `florists_cafe:yes`

## Baselines to capture

- `baseline/map/spyder_timber_town`
- `baseline/map/spyder_timber_center`
- `baseline/map/spyder_timber_scoop`
- `baseline/map/spyder_timber_cafe`
- `baseline/map/spyder_timber_house`
- `baseline/event/dante-warns`
- `baseline/event/florists-flashback`

## Out of scope

- Inside Scoop and the garden.

## Decisions needed from the coordinator

From the baselines.

1. **The garden after Midas**: no event sets `walledmidas`, so the doorman and the door stay as they are, and Midas never stands outside (`baseline/map/spyder_timber_town` B13, B14). Upstream has the words for a public garden. Recommendation: keep what upstream's player sees, and leave the events in the data, where they never run.
2. **A player who holds UP walks into Scoop before Dante can warn them**, and the scene is cut off (`baseline/event/dante-warns` B5). A child does this easily, and then has neither the warning nor the app before the one place that is hard to leave. Recommendation: this differs from upstream on purpose: lock the controls from the first moment of the scene until its last page.
3. **Someone who comes from the tunnel, Route E or Scoop doesn't open the captain's trip to Timber Town** (B7 of the town). Whoever comes by Route 5 does, and that is the usual way. Recommendation: keep.
4. **Zed's trade is gone for good after a step back from the list** (`baseline/map/spyder_timber_house`, faults). Recommendation: as ours does it in Flower City (`left-out-events.yaml`): a step back ends the talk, and the trade stays open.
5. **Zed's YES or NO comes before any question** (B5 of the house). A child can't know what they answer; after YES comes the offer, and the list can still be closed. Recommendation: the offer first, then YES or NO; the texts are the same.
6. **NO to Hillary is for good, and NO is under the cursor** (`baseline/event/florists-flashback` B5). The same question as for Dr. Elara in STORY-0293. Recommendation: the same answer as there; the story doesn't need the scene.
7. **Mom speaks to an empty tile** if the player enters the town elsewhere after Arachne (B9 of the town). Recommendation: keep; the surfboard comes all the same.
8. **For the user, words**: nineteen pages of two adults about poisoned flowers, long for a first grader but harmless; Dante's "Are you planning to break into these HQ? Cool!"; Zed's "you wouldn't believe the damage that tuxemon can do". Nothing about drink, death or swearing. Recommendation: keep.

What a builder should know: Flower City, Route E and the Walled Garden can be reached from here only by swimming, so those doors need STORY-0307, or a player put on the water by the test. Without the gold pass (from the datacenter) the doorman closes the only gap to the garden, and takes their place when the map loads. `florists_cafe:yes` can't be exported as a state: it starts the scene. The boat to this town opens on the first step from Route 5 (B7), which brings back `Seen Timber 1` and `2`; the captain's two questions are decided in 0290. The café's heal is free and is also the place to wake.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Dante's warning adds the contacts app and two contacts, once.
- [ ] Mom gives the surfboard after Arachne was beaten, once.
- [ ] The garden's doorman wants the gold pass.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
