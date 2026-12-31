# STORY-0290: captains-boat

## Description

Once the captain is back he sails between Paper Town, Leather Town, Flower City, Timber Town and Candy Port. Each town has its own copy of the events, and the list of places grows with `seentimber` and `seencandy`.

Covers: mechanic:campaign-events
Depends on: STORY-0254, STORY-0274, STORY-0286, STORY-0289
Touches: none

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_paper_town.tmx
- maps/spyder_leather_town.tmx
- maps/spyder_flower_city.tmx
- maps/spyder_timber_town.tmx
- maps/spyder_candy_port.yaml

## Our files

- see the sources of the stories this depends on

## What to build

- When the user has decided about the drinking (from STORY-0289): bring back `Trigger Flashback` and `Flashback` in the Scoop of Flower City, or keep them out for good.
  Two people in the mansion speak of their "drinking buddy", which is the same question. The words and a milder proposal are in the journal of STORY-0289.
- Follow `rivergoto` through all five maps. Each destination event sets it to nothing before it leaves.

## Baselines to capture

- `baseline/event/captains-boat`

## Out of scope

- The sea route on foot (0308).

## Decisions needed from the coordinator

From the baselines.

1. **The captain asks twice** in Paper Town, Leather Town, Flower City and Timber Town, for a player who saw Candy Town but not Timber Town; in Timber Town also for one with neither note (`baseline/event/captains-boat`, faults). Ours is already changed for Leather Town and Flower City. Recommendation: the same change for Paper Town and Timber Town: exactly one list for each state. In Timber Town, with neither note, the list of three.
2. **The town where the player stands is on the list**, and a choice of it only makes the screen dark (B5). Recommendation: keep upstream's list. It does no harm.
3. **In Candy Port the player lands five tiles from the captain**, looking at the water, with the captain out of the picture (B4). Recommendation: keep.

What a builder should know: mashed confirm keys take the first line and end in Paper Town (B6); nothing is lost by it, as the captain is there too. The player comes to Timber Town or Candy Port by boat only after they were in Timber Town or Candy Town on foot. The two events that open Timber Town are left out until 0297, those of Candy Town until its own story, so set `seentimber` and `seencandy` by hand for the test.

## Acceptance Criteria

- [ ] Test every pair of towns with each of the three lists. The player lands on the pier and can walk away.
- [ ] Leaving the menu without an answer does nothing.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
