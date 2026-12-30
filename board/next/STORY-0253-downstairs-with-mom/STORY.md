# STORY-0253: downstairs-with-mom

## Description

The first room the player can walk around in, and the first where they can walk into the wall. Mom has six texts: one for the first talk, and five that follow the campaign (`baseline/event/mom-later-lines`).

Covers: map:spyder_downstairs
Depends on: STORY-0237, STORY-0241, STORY-0243, STORY-0245, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_downstairs`

- The tiles are upstream's. Of 12 events, 12 match, 0 differ and 0 are missing.
- Walkability: 10 tiles can be walked on that upstream blocks, 0 the reverse. STORY-0400 should fix this.
- Doors to: bedroom, paper_town.
- Sets: `spokenmom`.
- Reads from elsewhere: `captainreturns`, `omnichannelradioannounce`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_downstairs.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_downstairs.json`, `public/assets/events/spyder_downstairs.yaml`

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_downstairs`
- `baseline/npc/spyder_papertown_mom`
- `baseline/event/mom-later-lines`

## Out of scope

- Mom's scenes outside the house.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Set the variables for each of Mom's later lines and check she says upstream's words.
- [ ] The stairs, the front door, the sign and the TV work from every side upstream allows, and from no other (`baseline/map/spyder_downstairs` B4, B5, B7).
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
