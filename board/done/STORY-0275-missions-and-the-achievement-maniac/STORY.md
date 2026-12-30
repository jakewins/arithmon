# STORY-0275: missions-and-the-achievement-maniac

## Description

A maniac in a house by the park gives a mission: get both fossils, get Shammer and trade a dog tuxemon to the Cat Girl. Upstream has one campaign mission and a screen for it.

In upstream a player never gets the mission or sees MISSIONS in the pause menu: `set_mission` only looks at missions
that are already in the player's list, and nothing puts one there (`baseline/ui/pause-menu`, B14 and B15). So the
screen can be recorded only with a mission put in by hand, and what our game does is in "Decided by the coordinator".

Covers: screen:missions, action:set_mission, map:spyder_citypark_house1
Depends on: STORY-0238, STORY-0241, STORY-0250, STORY-0257, STORY-0400
Touches: src/game/scenes/PauseMenuScene.ts, src/game/scenes/MissionScene.ts, src/game/session.ts

What upstream has is recorded in `baseline/ui/missions`. The trade counts only after both of the others (B7), although the
data asks for one of them. He gives no reward: the book comes at the start, and at the end he says the same as before
(`baseline/event/achievement-maniac`, B2 and B4).

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_citypark_house1`

- We do not have this map. Upstream's is 10x8 with 5 events.
- Doors to: citypark.
- Sets: `maniac_achievements`, `maniac_help`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/mission/spyder.yaml
- maps/spyder_citypark_house1.tmx
- tuxemon/event/actions/set_mission.py
- tuxemon/states/mission.py
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_citypark_house1.json`, `public/assets/events/spyder_citypark_house1.yaml` (after STORY-0238)
- `src/game/scenes/PauseMenuScene.ts`
- `src/game/scenes/MissionScene.ts` (new)
- `src/game/session.ts`

## What to build

- Mission data, progress from story variables, and the screen in the pause menu.

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_citypark_house1`
- `baseline/ui/missions`
- `baseline/event/achievement-maniac`

## Decided by the coordinator

Where upstream has a fault or leaves a choice, we do this:

- **The player gets the mission at the YES**, together with the book. (`baseline/event/achievement-maniac` B2, B6)
- **The trade needs both fossils and Shammer**, as upstream plays, not as its data says. (`baseline/ui/missions` B7, B8)
- **At 100% MISSIONS leaves the menu**, as upstream. No reward and no message is added. (`baseline/ui/missions` B10;
  `baseline/event/achievement-maniac` B4)

- **He does not ask yet.** The mission can't be finished before trading (0261), Candy Town with its boat (0303) and the laboratory (0306) are there.
  `Talk Maniac1` and `Transfer Missions` stay in `left-out-events.yaml` until STORY-0303, the last of them. Until then he says nothing.
- **A deleted mission comes back** when the player talks to him again. Upstream's is gone for good.

## Out of scope

- Fossils (0306) and the trade (0303), which come much later.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] With the debug bridge, set each step's variables and watch the mission move on as upstream's does.
- [x] The book (`book_wishes`) is given once, when the player says YES.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
