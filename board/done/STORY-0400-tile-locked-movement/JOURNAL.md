# STORY-0400 Journal

## 2026-12-30: built

One rule, `canStep` in `src/game/world/collision.ts`, now decides each step of the keys, `walkTo`, `walkStep`,
characters and pathfinding. The physics bodies, the path grid and the `pathfinding` package are gone.

### Walking differences from upstream, before and after

| Map | Allowed too much | Blocked too much | In mid-step or off center | Traps |
| --- | --- | --- | --- | --- |
| spyder_paper_town | 254 to 0 | 9 to 0 | 13 leaks and 114 snags to 0 | 0 to 0 |
| spyder_route1 | 978 to 0 | 59 to 0 | 66 leaks to 0 | 3 to 0 |
| spyder_brideswood | 3464 (coordinator's count) to 0 | 0 | 0 | 0 |

All 22 maps that are real copies have 0 walking differences, traps and unreachable doors, by the probe at
60 and 30 fps and by about 45 to 80 live key presses each: bedroom, downstairs, brideswood, citypark,
cotton_town, artshop, cafe, house1, house2, cotton_scoop, cotton_tunnel, healing_center, omnichannel1,
paper_daycare, paper_manor, rival_bedroom, rival_downstairs, rival_office, paper_scoop, paper_town, route1, route2.
The check still exits with 1 on 11 of them, for characters and doors that other stories cover.

- Collision boxes win: with the opposite order, seven maps get 184 to 1772 differences.
- Thin walls: 0 differences on throwaway copies of dojo2, mansion_basement and greenwash_greenhouse. Our own maps
  there are stand-ins without the walls, so the game does not show them until STORY-0238.
- The 22 maps hold 129 kinds of ledge, cliff, rock, fence and water tile. The 11 in `movement.test.ts` hold all.

### Planted bugs, each found and removed

One step too many at (12,14), one too few at (12,13), a trap at (20,14), the manor door closed. Also a leak in
mid-step, a stop between tiles and a ledge that does not carry. My first "too few" bug was at (4,5), which no
player can get to: the check counts that tile but does not fail on it. The unit test covers those tiles.

### Changes to `qa/walkability.ts`

- It drives the new step code. "Off center" became "a key that goes down in the middle of a step".
- Stricter: snags, long steps such as ledges, and stops between tiles now count as failures. Live mode checks the
  tile where the player stops, and turns in mid-step.
- Looser in one place: upstream paths no longer lead through doors either. Without that it reported doors as lost
  on maps where every step was the same.
- An NPC on the landing tile of a ledge gives "not checked". A door waits until the new map reports the player.

### Saves

Brideswood, the east strips of Paper Town and Route 1, and the south-east of Route 2 lead only to each other on
foot. So "can reach a door" is not enough there. A loaded save does not count doors to Brideswood, and one in
Brideswood goes to Paper Town. **Remove `CUT_OFF_MAP` when a player can get there (STORY-0279, STORY-0307).**
17 saves written by the old game load in a good place. The same rescue runs after a door, because nine doors lead
to a solid or missing tile, mostly on stand-in maps. The old physics pushed the player back onto the map.

### Measured upstream

- `char_moved`: once a step; once when a push against something solid ends; never after a teleport.
- Speed: both games drop what is left of a frame at each tile, so 3.49 and 6.67 tiles a second were measured here.
- Paper Town screenshots match in 7 of 7 places, at most 0.4% of pixels differ.

### Running and encounters

A run step in a dungeon has the chance of 9 rolls, a walked step that of 16 (`chancePerStep`). Counted in the
running game with real keys: 83 battles in 1,458 run steps (5.7%, expected 5.3%) and 42 in 446 walked steps
(9.4%, expected 9.2%) in cotton_tunnel; 60 in 603 run steps (10.0%, expected 11%) in the grass of Route 1.
The criterion about this in STORY-0289 is removed.

### Teleport of the debug bridge

`teleport()` returned at once when the old map was also an OverworldScene, so a script could read the state
before the new map was there. indoor-camera-follow failed once because of it. It now waits for the new scene.

### Other scripts

35 of the 38 scripts of `qa/` pass on the final code. route2-billie and route2-trainers fail with the same error on
the old code: a battle does not end within 30 s. math-variants only runs with skills as arguments.
campaign-intro-playthrough and paper-town-bins failed before and pass now.

### Left as it is

- Bjorn stands on (13,12), not upstream's (13,11): there he shuts in a player who comes down the ledge.
  STORY-0245 must put him back when he can wander.
- `create_npc ... wander`, `char_run`, `remove_collision` and surfing.

## 2026-12-30: reviewed, passed

Rebased on `main` 1fa42ce, which has STORY-0247 and STORY-0237. QA.md has the evidence. For later stories:

- `rescueTile` does not count characters. No known save is shut in by one, but a new blocker could do it.
- A walk whose goal is a ledge tile never ends, because the ledge carries the character on. Check this when a story lets a trainer walk up to a player on a ledge (Citypark has 43 ledge tiles).
- STORY-0279 and STORY-0307 do not mention `CUT_OFF_MAP` yet. While it is there, each save in Brideswood goes back to Paper Town.
