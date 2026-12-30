# QA: load maps from data

**Verdict: PASS** (second review; the first gave NEEDS FIX). One baseline fact, B3, differs as on `main` and waits for the coordinator.

- Baseline: `baseline/mechanic/map-loading` (upstream c6b44db1)
- Our commits: b48e5a1, fa7a057, 8b613a0 on `main` 91eeeac. Rows marked (before) ran on a228acc, on `main` 0cd1b1a, before STORY-0244 landed.
- QA by: a reviewer agent, who did not write the change

The second review ran on 5120997, rebased on `main` 605dffb, and at the end on 1265cc1, which adds math stories only. It checked what the fixes changed. Sections that do not name it are from the first review.

## Second review

- **Old tab after a deploy (todo 01):** the next version had an unknown action behind `lock_controls` in all 73 spyder event files, no JSON for four maps, two tilesets less and half of the character pictures less. The deploy came after the background load, with the browser's cache off: ten maps open and the player walks. Only music was asked from the server.
- **The time until then:** maps and events are there 5.2 s after the first map on a fast line and 26.8 s on a slow one; 6.2 and 32.1 s for a player who goes through a door every 3 s. A deploy 0.7 s after the first map, on a fast line: from the bedroom, Paper Town gives the failure message, because its tileset was removed before it was loaded. From Paper Town, nine of ten maps open and the player walks, and Route 3, removed before it was loaded, gives the message. Nothing locks the player. At 2.2 s all ten opened. The coordinator accepts this window.
- **Background load, processor slowed 4 times:** walking while it loads, 95% of the frames take 43 ms or less, 4 of 335 over 100 ms, the worst 135. After it: 19 ms, none over 100. A slight stutter in the first seconds.
- **A battle on a slow line** opens in 4.4 s on `main` and 4.7 to 5.0 s here. It is slow for its own pictures, also on `main`.
- **Memory:** 20 MB of heap at the start and with all files, 27, 28 and 28 MB after 20, 40 and 60 map changes. Textures stay at 511.
- **No internet half way, a page frozen for 15 s, a reload during the load:** the player walks, and the rest loads.
- **Six failures in a row**, 404 and broken lines in turn, in the package scene (both map changes), the way back from the daycare, a whiteout and an event with an item and a teleport: only "Try again" is offered. Map, place, characters, variables, money, items, monsters, texts and teleports are then the same as without a failure. A battle lost with keys, two failures: the player walks. The advert was not repeated by the reviewer; the builder's check covers it.
- **Quick presses (02):** bursts of 1, 3, 7 and 10 presses, at normal speed and slowed 6 times: all counted. Five quick Space on "Go back" give one step back.
- **`list-maps.ts` (03):** a cut-off file, no layers, no tilesets, an external tileset and bad yaml stop it, name the map and leave `maps.json` alone. Unknown actions and conditions are warned about, a renamed map is listed with `grass`.
- **Merged and played with real keys** (doors, two saves, two loads, a battle): `wip/saves` fd4eb18, `wip/npcs` 8b82ad4, `wip/battle` 0531765 or the commit before it, and all three together.

## Baseline

| Fact | Result | Evidence |
| --- | --- | --- |
| B1 mart door, (6,10) facing up | pass | real keys, also in the production build |
| B2 no control during the fade | pass | keys held and pressed through the door move nobody |
| B3 0.9 s black | **differs, as on `main`** | second review: about 0.1 s here and on `main`. Not from this story and not decided |
| B4 second teleport does nothing | pass | second review, in the game: the first map wins and the event goes on |
| B5 a map that does not exist | pass, ours | a message and a step back; upstream breaks |
| B6 tile outside the map | pass, ours | second review: the player is put on an open tile and walks, as on `main`; upstream stops |
| B7, B9, B10 type, inside, neighbours | pass | read from the map files for all 78 maps; `inside` and battle background are as on `main` |
| B8 lists of types | pass | second review, in the game, on the town, the mart and Route 1 |
| B11 environment | deferred by the story | `set_environment` comes in a later story |

## All maps against `main` (before)

Each of the 78 maps opened in both games: tiles with tileset and layer depth, collision, all possible steps, event definitions, characters and their places, music, camera bounds and log. 77 are the same. `water_end_of_desert`, not in the spyder campaign, now runs the events of its map file.

`qa/walkability.ts` on all 11 baselines: the same number of differences as on `main`, except two that are not from this story. Route 2 had one live door off once and was right in three more runs. The run of the Cotton cafe on `main` crashed, so it has nothing to compare with. After the rebase: Paper Town has no differences, and `qa/draw-order.ts` finds no faults.

## Doors, with real keys (before)

- 16 doors back and forth with the key held, at normal speed and with the processor slowed 4 times. 260 random keys around a door, with Space, Enter, Escape and M.
- Pause menu and Save in the fade in, then reload and load.
- A wild battle lost on Route 1, to a map that was not loaded, fast and slow.
- After the rebase: the advert with its next map normal, slow and failing: `PictureScene` never stays, and the failure message is in front of it. Before it: both flashbacks, the package scene also with slow maps.

## Failures (before)

The builder's `map-faults.ts`, all cases pass: slow, 404, no answer, broken connection, missing picture, reload during a load, no internet, first map of a new game.

## Text boxes (STORY-0244)

A box that is open as the map changes goes away with its map. It is never over "Loading" or the failure message, and none is left on the new map: slow and 404.

## Messages

`qa/failed.png`. The words are short and fit. A plain door offers "Go back". A loaded save and a new game offer "Title screen", which stays in the game if there is no internet. A story event and a lost battle have "Try again" alone, so nothing is lost, also after STORY-0405.

## Times

Slow line, 150 ms and 1.6 Mbit, `main` then this branch: title to map 17.7 and 12.1 s, first door 0.7 and 1.3 s, next doors 0.4 to 0.6 and 0.4 s. Processor slowed 4 times: a door takes 0.5 to 0.75 s with the step, `main` 0.5 to 0.95 s. Frames over 100 ms in four doors: 7 on both, at most 276 and 373 ms.

## New maps

Three upstream maps, converted by a throwaway script, then `list-maps.ts`. `spyder_citypark_house1` opens through its door in Citypark with its character (`qa/upstream-house.png`); two more open by teleport.

## Not checked

- Production build by keys from the mart to Route 1. New Game to the mart, Save, reload and Load Game pass there. The rest of the intro, to its end, passes with `campaign-intro-playthrough.ts` on the development server.
- GitHub Pages itself. The server here copies its cache time, compression and address.
- New code with old files from the browser's cache, up to 10 minutes after a deploy. `main` has the same risk.
- A line of 0.05 Mbit: still loading after 70 s, with no failure message by then.
