# QA: load maps from data

**Verdict: NEEDS FIX**

- Baseline: `baseline/mechanic/map-loading` (upstream c6b44db1)
- Our commits: b48e5a1, fa7a057, 8b613a0 on `main` 91eeeac. Rows marked (before) ran on a228acc, on `main` 0cd1b1a, before STORY-0244 landed.
- QA by: a reviewer agent, who did not write the change

An old tab can lock the player after a deploy (todo 01). The menu of a failed load loses quick presses (02). `list-maps.ts` says too little about faults (03). All else that was tried ends with a player who can walk.

## Baseline

| Fact | Result | Evidence |
| --- | --- | --- |
| B1 mart door, (6,10) facing up | pass | real keys, also in the production build |
| B2 no control during the fade | pass | keys held and pressed through the door move nobody |
| B3 0.9 s black | not checked | the story is about loading; the fade itself is as before |
| B4 second teleport does nothing | not checked | covered by the unit tests only |
| B5 a map that does not exist | pass, ours | a message and a step back; upstream breaks |
| B6 tile outside the map | not checked | |
| B7, B9, B10 type, inside, neighbours | pass | read from the map files for all 78 maps; `inside` and battle background are as on `main` |
| B8 lists of types | not checked | covered by the unit tests only |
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

`qa/failed.png`. The words are short and fit. A plain door offers "Go back"; a story event, a lost battle and a loaded save offer "Title screen", which stays in the game if there is no internet. Nothing is lost today, because each map change saves. That ends with STORY-0405.

## Times

Slow line, 150 ms and 1.6 Mbit, `main` then this branch: title to map 17.7 and 12.1 s, first door 0.7 and 1.3 s, next doors 0.4 to 0.6 and 0.4 s. Processor slowed 4 times: a door takes 0.5 to 0.75 s with the step, `main` 0.5 to 0.95 s. Frames over 100 ms in four doors: 7 on both, at most 276 and 373 ms.

## New maps

Three upstream maps, converted by a throwaway script, then `list-maps.ts`. `spyder_citypark_house1` opens through its door in Citypark with its character (`qa/upstream-house.png`); two more open by teleport.

## Not checked

- Production build by keys from the mart to Route 1. New Game to the mart, Save, reload and Load Game pass there. The rest of the intro, to its end, passes with `campaign-intro-playthrough.ts` on the development server.
- GitHub Pages itself. The server here copies its cache time, compression and address.
- New code with old files from the browser's cache, up to 10 minutes after a deploy. `main` has the same risk.
- A line of 0.05 Mbit: still loading after 70 s, with no failure message by then.
