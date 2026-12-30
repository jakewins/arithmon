# STORY-0400: tile-locked-movement

## Description

The player walks over tree tops and fences, gets stuck in them, and snags near doors. Our player moves
freely with arcade physics, and collision is a mix of physics bodies, a check of directional tiles and a
separate path grid. Upstream moves from tile to tile, and one rule decides each step. Do the same: one rule
for the keys, `walkTo`, `walkStep`, characters and pathfinding.

## Upstream sources

Below `upstream/tuxemon/`.

- `movement.py`: `Pathfinder.is_tile_traversable_from`, `is_tile_enterable`, `is_tile_traversable`
- `map/map.py`: `get_explicit_tile_exits`
- `map/loader.py`: `load_collision_data`, `load_surface_data`, `process_line`
- `map/collision_manager.py`: `get_collision_map`
- `map/region.py`: what the tile properties mean
- `entity/path/controller.py`, `entity/entity.py`: steps, speed, stop, tiles that carry a character on
- `event/eventmiddleware.py`: `MovementMiddleware`, the keys
- `event/conditions/char_at.py`, `char_moved.py`: when triggers fire

## What to build

- `src/game/world/collision.ts`: the rule as a pure function, built from the map file.
  - Tile properties `enter_from`, `exit_from`, `endure`, `key`; the top tile with any of them wins.
  - Water and other surfaces with the value 0 are closed, unless a tile property says otherwise.
  - A collision box of the map wins over the tile properties under it.
  - An open `collision-line` is a thin wall between two rows or columns of tiles.
  - Map edges and other characters block.
- `src/game/world/rescue.ts`: brings back players whose old save is on a roof, a cliff or in a shut-off area.
- `src/game/world/walker.ts`: steps at upstream's speeds, shared by the player and the characters.
- Remove the physics bodies, the path grid and the code that opens tiles next to directional ones.
- `qa/walkability.ts` drives the new movement code.
- The camera is 8 px too high when it isn't clamped. Center it on the player's tile.
- The default tile of `setupGame` is inside the mart. Use (20,13).

## Out of scope

- Importing real maps for the stand-ins (STORY-0238), surfing (STORY-0307), `remove_collision`
  (STORY-0279), wandering and `char_run` (STORY-0245).

## Acceptance Criteria

- [x] `qa/walkability.ts --live 24` finds no differences on spyder_paper_town and spyder_route1.
- [x] The verified upstream export of spyder_route1 is in baseline/map/spyder_route1.
- [x] The same check was run on at least 8 more maps that are real copies, and the results are listed.
- [x] Collision boxes win over tile properties under them, shown on a map where the two overlap.
- [x] Thin walls block from both sides and nowhere else, shown on at least one upstream map that has them.
- [x] A planted bug of each class (allow, block, trap, unreachable door) is found by the check.
- [x] A held key walks on without a stop at upstream's speeds, 3.75 tiles a second and 7.35 with Shift
      (a little less in practice, see the journal); a key released or changed
      in mid-step lets the step finish first; a blocked step only turns the player.
- [x] `walkStep` returns when the way is blocked.
- [x] The scripts in `qa/` that walk, use doors, or play cutscenes or encounters pass, or failed before too.
- [x] The camera matches the upstream screenshots of Paper Town where it isn't clamped.
- [x] `setupGame` with no arguments puts the player on a tile they can leave.
- [x] For the six signs of Paper Town, (16,12), (12,6), (12,1), (16,4), (12,12) and (28,5), the player stops
      beside the sign from every side upstream allows, and the button shows its text.
- [x] `char_moved` is true once for each finished step, and once when a push against something solid ends.
      It is not true after a teleport.
- [x] From the town side of spyder_paper_town, the player can't get to the east exit (39,6-7) on foot.
- [x] `qa/walkability.ts --live 24` finds no walking differences on spyder_brideswood, and its verified
      export is in baseline/map/spyder_brideswood.
- [x] Every kind of cliff, ledge, rock, fence and water tile on our real maps is tested from all four sides
      against upstream, and none of these maps has a trap.
- [x] A save made by the old game on a solid tile, or where no exit can be reached, loads on the nearest tile
      from which one can. Good positions stay, also where only the story closes the way.
- [x] A door that leads to a solid or shut-off tile of a stand-in map does not trap the player.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
