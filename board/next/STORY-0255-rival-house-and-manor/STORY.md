# STORY-0255: rival-house-and-manor

## Description

Billie's house has two flashbacks, a radio, a PC and an office. The manor has one resident. The daycare is closed until Timber Town has been seen.

Covers: map:spyder_paper_rival_downstairs, map:spyder_paper_rival_bedroom, map:spyder_paper_rival_office, map:spyder_paper_manor, map:spyder_paper_daycare, action:clear_variable
Depends on: STORY-0237, STORY-0240, STORY-0241, STORY-0243, STORY-0244, STORY-0247, STORY-0248, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_paper_rival_downstairs`

- The tiles are upstream's. Of 10 events, 10 match, 0 differ and 0 are missing.
- Walkability: 6 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Doors to: paper_daycare, paper_rival_bedroom, paper_rival_office, paper_town.
- Sets: `billie_grandma`, `billie_tv`, `flashback`.
- Cutscenes: TV Yes.

`spyder_paper_rival_bedroom`

- The tiles are upstream's. Of 7 events, 7 match, 0 differ and 0 are missing.
- Doors to: paper_rival_downstairs.

`spyder_paper_rival_office`

- The tiles are upstream's. Of 3 events, 3 match, 0 differ and 0 are missing.
- Doors to: paper_rival_downstairs.

`spyder_paper_manor`

- The tiles are upstream's. Of 4 events, 4 match, 0 differ and 0 are missing.
- Doors to: paper_town.

`spyder_paper_daycare`

- The tiles are upstream's. Of 13 events, 13 match, 0 differ and 0 are missing.
- Doors to: paper_rival_downstairs, paper_town.
- Sets: `billie_grandma`, `flashback`, `introducedaycare`, `return_monster`, `spokengrannypiper`.
- Reads from elsewhere: `seentimber`.
- Cutscenes: FlashBack Billie Grandma.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_paper_rival_*.tmx
- maps/spyder_paper_manor.tmx
- maps/spyder_paper_daycare.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_paper_rival_downstairs.json`, `public/assets/events/spyder_paper_rival_downstairs.yaml`
- `public/assets/maps/spyder_paper_rival_bedroom.json`, `public/assets/events/spyder_paper_rival_bedroom.yaml`
- `public/assets/maps/spyder_paper_rival_office.json`, `public/assets/events/spyder_paper_rival_office.yaml`
- `public/assets/maps/spyder_paper_manor.json`, `public/assets/events/spyder_paper_manor.yaml`
- `public/assets/maps/spyder_paper_daycare.json`, `public/assets/events/spyder_paper_daycare.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_paper_rival_downstairs`: `billie_grandma:yes`, `billie_tv:yes`
- `spyder_paper_daycare`: `billie_grandma:yes`

## Baselines to capture

- `baseline/map/spyder_paper_rival_downstairs`
- `baseline/map/spyder_paper_rival_bedroom`
- `baseline/map/spyder_paper_rival_office`
- `baseline/map/spyder_paper_manor`
- `baseline/map/spyder_paper_daycare`
- `baseline/event/billie-grandma-flashback`
- `baseline/event/billie-tv-flashback`

## Out of scope

- What the daycare does with monsters (0299). Radio stations (0265).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Both flashbacks play once, tint the screen, and give the player back at the right place.
- [ ] The daycare door behaves as upstream before `seentimber:yes`, and the inside can be walked after it.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
