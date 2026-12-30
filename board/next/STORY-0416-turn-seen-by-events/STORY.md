# STORY-0416: turn-seen-by-events

## Description

A player who stands on a tile, looks another way and then holds up or left turns and leaves the tile at once. No event sees the player
on that tile, facing that way. Upstream's events see it, before the player moves. So a door or a question can be passed.
Found while building STORY-0276 and confirmed in its review.

Depends on: none
Touches: src/game/scenes/OverworldScene.ts, src/game/world/walker.ts

## What was seen

Real keys, in both games. The player came to rest on the tile, and then held up for about a second.

| Tile | Rests facing | Upstream | Ours |
|---|---|---|---|
| Leather museum (1,9), the ticket line | down (upstream and ours), right (ours only) | the question, in the first frame, still on (1,9) | walks past it, to (1,5) |
| Cotton Town (30,34), the door of the Scoop | right, coming from (29,34) | goes in | walks onto (30,33), the door in the picture, and stays outside |
| Cotton Town (20,26), the door of the clinic | right, coming from (19,26) | not played | walks onto (20,25) and stays outside |

A short tap of the key turns the player without a step, and then our events see it. So does coming onto the tile in the right direction.

## Why

Read, not tested: `moveByKeys` turns the player and starts the step after the events of the frame. In the next frame `advanceStep` comes
first, and `tileX` and `tileY` round down. On the way up or left that is already the next tile. On the way right or down the old
tile stays until the step ends, so there the events do see it.

## Where it matters

Events with `char_at` and `char_facing player,up` or `left`, without a button, on tiles from which that step is open (computed from
all our maps; where that step is shut the player stays on the tile, and all is well):

- Questions: `spyder_leather_museum` (0..2,9), `spyder_cotton_artshop` (0..2,9).
- Doors, all up: `spyder_cotton_town` (30,34) and (20,26), `spyder_flower_city` (19,9) and (10,27), `spyder_timber_town` (31..32,7),
  `spyder_timber_walledgarden1` (2,2), (7..8,2), (13,2), `spyder_dryadsgrove` (36,35), `spyder_routec` (12,23), `spyder_tunnel` (6,15),
  `spyder_candy_hospital2` (17..18,1), `spyder_greenwash` (1..2,3), `spyder_greenwash_level2` (4..5,3), `spyder_mansion` (1..2,1) and (15..16,3),
  `spyder_mansion_basement` (6..7,19), `spyder_nimrod_bottom` (16..17,18).

## What to build

- An event sees the player on the old tile, facing the new way, once before the step begins, in each of the four directions.

## Watch out

- The way of walking must stay as in upstream: no added frame between the steps of a held key.
- `baseline/mechanic/event-order` has upstream's order of keys, steps and events.
- The step must not start if the event takes control in that frame.

## Acceptance Criteria

- [ ] A test holds each of the four directions on a tile with such an event, and the event starts before the player leaves the tile.
- [ ] Each row of the table above does as upstream, with real keys, also with hangs of 0 to 500 ms.
- [ ] `qa/walkability.ts --live` finds no new differences on three maps.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
