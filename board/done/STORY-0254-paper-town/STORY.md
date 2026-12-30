# STORY-0254: paper-town

## Description

The player's town: the road blocks, the bins with five abandoned monsters, the first fight with Billie, the shop, the rival's house, the manor and the sea. All 53 events match upstream's data. 134 tiles can be walked on that upstream blocks. The mart sign is animated upstream and stands still in ours (STORY-0236).

Covers: map:spyder_paper_town, condition:party_size
Depends on: STORY-0236, STORY-0237, STORY-0239, STORY-0241, STORY-0243, STORY-0244, STORY-0245, STORY-0246, STORY-0249, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_paper_town`

- The tiles are upstream's. Of 53 events, 53 match, 0 differ and 0 are missing.
- Walkability: 134 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Data: map type should be town, is unset.
- Doors to: brideswood, candy_port, downstairs, flower_city, leather_town, paper_daycare, paper_manor, paper_rival_downstairs, paper_scoop, route1, routec, timber_town.
- Trainers: `spyder_billie` (billie_choice:5).
- Sets: `agnitechosen`, `dantebin`, `dantefirst`, `firstfightdue`, `firstfightend`, `lambertchosen`, `mymonchoice`, `nutchosen`, `rivergoto`, `rockittenchosen`, `tweesherchosen`.
- Reads from elsewhere: `battle_last_result`, `captainreturns`, `seencandy`, `seentimber`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_paper_town.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_paper_town.json`, `public/assets/events/spyder_paper_town.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_paper_town`: `captainreturns:yes`, `dantebin:yes`, `dantefirst:yes`, `firstfightdue:no`, `firstfightdue:yes`, `firstfightend:yes`

## Baselines to capture

- `baseline/map/spyder_paper_town`
- `baseline/event/dante-and-the-bins`
- `baseline/event/first-monster`
- `baseline/battle/first_fight_billie`
- `baseline/event/town-road-blocks`

## Out of scope

- The captain's boat, which starts in STORY-0290.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game. Not each event was triggered: see the journal.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] With no monster, the block in the north stops the player and leaves them free to walk back. Nobody gets to the one in the west on foot (`baseline/event/town-road-blocks`). Upstream's never ends; ours must not loop.
- [x] Each of the five bins gives its monster, and then all five are silent. Lambert's can be opened before Dante's scene.
- [x] Win and lose against Billie each lead on as upstream does, and Route 1 opens. A draw crashes upstream; ours goes on as after a loss, which is what the event's condition says (`baseline/battle/first_fight_billie` B16).
- [x] The friendship scroll is in the bag after the fight.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above. The facts that nobody checked are in the journal.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
