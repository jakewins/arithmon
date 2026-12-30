# STORY-0414: keys-held-through-doors

## Description

A player who holds an arrow key through a door stands still on the new map until the key is pressed again. Upstream walks on
at the edges of maps. Found in the review of STORY-0271.

Depends on: none
Touches: src/game/scenes/OverworldScene.ts

## What was seen

Each door with the key held for some seconds after it, in both games:

| From | To | Upstream | Ours |
|---|---|---|---|
| Cotton Town (39,28), right | Route 2 (0,8) | walks on, 82 frames after it arrives | stands |
| Route 2 (10,0), up | City Park (10,39) | walks on after 67 frames | stands |
| City Park (10,39), down | Route 2 (10,0) | walks on after 82 frames | stands |
| Cotton Town café (7,11), down | Cotton Town (31,17) | stands, though (31,18) is free | stands |

The café's event turns the player with `char_face` after the teleport, the others do not. That may be why upstream stands
there: from reading the event, not tested.

Ours probably stands because the scene starts again on the new map, and Phaser takes a key for down only after a new press.

## What to build

- After a door the player walks on with a held key where upstream does, and stands where upstream does.

## Watch out

- On Route 2 the held key then leads straight to Billie, as upstream.
- A key that was let go during the fade must not count as held. Nor may a held key lead back through the door.
- STORY-0404 is about keys in menus, not about walking.

## Acceptance Criteria

- [ ] A baseline records held keys at doors with and without `char_face`, and at stairs.
- [ ] Ours does the same at each of them, also with hangs of 0 to 500 ms and when the key comes up during the fade.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
