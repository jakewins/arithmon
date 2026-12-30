# STORY-0401: draw-order-like-upstream

## Description

Reported by the user: walking up to Granny Piper in the Paper Town daycare from below, the player's head ends up under her feet. This keeps coming back in different places.

Every character, the player included, is drawn at the same depth, 5. Whoever was created last is in front, and NPCs are created after the player. Map layers have a related fault: we put a layer over the characters only if it is called "Above Player", while upstream goes by position in the list.

Depends on: 0400 (it reworks how characters move in `OverworldScene.ts`)
Touches: src/game/scenes/OverworldScene.ts, src/game/event/actions/createNpc.ts, src/game/event/actions/setBubble.ts, src/game/debug.ts, qa/

## Upstream sources

- `upstream/tuxemon/map/view.py`: `_get_npc_surfaces`, `_position_surfaces`
- `upstream/tuxemon/map/tuxemon.py`: `SPRITE_LAYER_INDEX = 2`, `tall_sprites`
- pyscroll `orthographic.py`, `_draw_surfaces`: the sort order

From source, not yet observed. Capture before you build:

- Characters are drawn over map layers 1 to 3 and under layer 4 and up, whatever the names.
- Characters on one layer are sorted by x, then y. In one column, the one further down is in front. Sorting by x first may look wrong for wide objects side by side.
- `tall_sprites=2` seems to let map tiles cover only the tile a character's feet are on, so a head may show over a tree top or roof on the tile above.

## What to build

- One function that gives the draw depth of anything in the overworld, used for the player, NPCs, objects and bubbles, and updated while they move, scripted moves included.
- Pick the map layers that cover characters by position, as upstream does.
- If upstream's order by x first looks wrong somewhere on screen, sort by the feet (y) and write it down as a deliberate difference.
- A draw-order check in `qa/`: with the player above, below and beside each NPC and object on a map, and halfway through a step, the one further down is in front. It must read the running game, and must fail on the old code.

## Maps where our layer rule differs from upstream

- spyder_candy_hospital1 | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_candy_hospital2 | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_datacenter | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_dragonscave | upstream above: ['Tile Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_flower_petshop | upstream above: ['Tile Layer 4', 'Tile Layer 5'] | ours above: []
- spyder_greenwash | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_greenwash_greenhouse | upstream above: ['Tile Layer 4', 'Tile Layer 5'] | ours above: []
- spyder_leather_museum | upstream above: ['Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_leather_town | upstream above: ['Above Player', 'Above Player 2'] | ours above: ['Above Player']
- spyder_mansion_top | upstream above: ['Tile Layer 4', 'Tile Layer 5'] | ours above: []
- spyder_omnichannel4 | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_paper_scoop | upstream above: ['Tile Layer 4', 'Above player'] | ours above: ['Above player']
- spyder_paper_town | upstream above: ['Tile Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_radiotower | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_route1 | upstream above: ['Tile Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_route2 | upstream above: ['Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_route3 | upstream above: ['Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_route5 | upstream above: ['Tile Layer 8'] | ours above: []
- spyder_routec | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_scoop3 | upstream above: ['Tile Layer 4'] | ours above: []
- spyder_scoop4 | upstream above: ['Tile Layer 4', 'Above Player'] | ours above: ['Above Player']
- spyder_timber_town | upstream above: ['Tile Layer 5', 'Tile Layer 4'] | ours above: []
- spyder_tunnel_below | upstream above: ['Wall'] | ours above: []
- spyder_wayfarer_inn2 | upstream above: ['Tile Layer 4', 'Above Player'] | ours above: ['Above Player']

Some of our maps are still stand-ins until STORY-0238, so check the rule on the real copies.

## Baselines to capture

- `baseline/mechanic/draw-order`: the player above, below, left and right of an NPC, passing one mid-step, next to a large object, and under a tree top, a roof and a doorway.

## Out of scope

- Importing maps (0238). Order inside battles and menus.

## Acceptance Criteria

- [x] In the daycare, the player below Granny Piper is drawn in front of her, and above her is drawn behind her. Side-by-side images match upstream.
- [x] It holds for NPCs created before and after the player, after a map change, after a loaded save, and while either one moves.
- [x] Tree tops, roofs and door frames cover the player as upstream does on Paper Town and Route 1.
- [x] The draw-order check passes on every real map copy we have, and fails on the old code.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against the baseline above.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
