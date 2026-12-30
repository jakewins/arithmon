# QA: tile-locked movement

**Verdict: PASS**

- Baselines: `baseline/map/spyder_paper_town`, with B8, B9, B11, B13 and B15 flagged there as not observed; the walking exports of 10 more maps (upstream c6b44db1, the same as `scripts/upstream.commit`)
- Our commit: b739672, rebased on `main` 1fa42ce, which has STORY-0247 and STORY-0237. Rows marked (before) ran on caba8e3, before both rebases, and were not run again. The camera, the east side and the live check of Citypark ran between the two.
- QA by: a reviewer agent, who did not write the change

## What was checked

| Fact | Result | Evidence |
| --- | --- | --- |
| Steps against upstream, by a second reader of the map files, written for this review | pass (before) | It gives the same steps as upstream's engine on all 11 exports. Our game, driven by key events through the whole update loop on every tile and side: Paper Town 1804 steps, Route 1 1427, Route 2 1976, Cotton Town 3544, Brideswood 1786. 0 extra, 0 missing, 0 wrong landings. Route 1 also at 30 and 144 fps |
| `qa/walkability.ts --live 24` | pass | Exit 0 on Paper Town, Route 1, Route 2 and Brideswood. Cotton Town and Citypark: 0 walking differences; the rest are characters, missing maps and landing tiles of other stories |
| East side of Paper Town | pass | A held right key from 14 places, and a zigzag at the rocks: the player never gets past (33,6-7) |
| Six signs, from all four sides | pass | 24 of 24: stops beside it, right text |
| Keys against upstream, frame by frame | pass (before) | 23 key patterns: at 60 fps the end tile, the facing and the frame of each arrival are the same. At 30 and 144 fps only taps near a limit differ, by one frame |
| No stuck key | pass | Door, fade, dialog, battle, pause menu, window that loses focus |
| Encounters | pass (before) | The same number of rolls as upstream in 7 patterns: one for each step, none for a turn, one when a push ends |
| Scripted walks | pass | The scripts for the campaign intro, bedroom, scoop, bins, blockers, rival, daycare, omnichannel, Brideswood and the east road of Cotton Town pass. Route 2 trainers from each of their tiles, also with a character in the way: 25 of 25 start the battle. Billie leaves after the battle on Route 2 and the player can walk on (the test ended the battle). 35,952 made-up walks with characters in the way: none that the game has hangs (before) |
| Doors | pass | 206 with a map to go to, 195 walked through with real keys: 186 again after the rebases, the others before. No player in a wall. One bounce, see below. The other 10 are scripted trips without a tile, river trips that start on arrival, the museum's refusal and the exit of omnichannel1, which its own script covers |
| Old saves | pass (before) | 84 from `main` and c874b0f through the title screen. Valid places stay, but a save on a door tile goes through the door. All can walk on, except two on the pier, see "Limits". A part ran again after the rebases |
| Camera | pass | 7 of 7 pictures of Paper Town without a shift, at most 0.41% of pixels differ |
| Drawing while walking | pass (before) | 30, 60 and 144 fps: never backwards, the player stays on the same pixel of the screen, the camera is on whole pixels |
| Flashbacks of STORY-0247 with this change | pass | Package and TV: the walks end, the player is hidden and comes back |

## The checker

Eleven planted faults, all found: a step too many, a step too few, a trap, a shut door, a step behind a door, a leak and a snag in mid-step, a stop between tiles, a ledge that does not carry, a wrong landing tile, and a fault only at 30 fps. The looser rule, that no path goes on through a door, hides nothing: a target can only be lost through a step that differs, and each of those is reported.

## Differences that stay

- With up held, the player goes back and forth between Cotton Town (2,35) and the tunnel (35,3). Upstream does the same, and so did our old game.
- A save in Brideswood, or on the strips that lead only there, loads in Paper Town at (33,6). A player sees this once.
- Bjorn stands still until STORY-0245.

## Limits, and what was not checked

- A save on the pier of Paper Town (3-5,16-19) loads on (4,16), shut in behind the "Under repairs" sign. The old game does not let a player get there: not in a search of the 545 tiles it lets a player reach in the town, and not in 14,000 frames of random keys. These saves were made with the debug bridge.
- A walk to a goal that is itself a ledge never ends. No event has one.
- A hidden tab without a lost focus: the key stays down until it is pressed again. Browsers send both.
- route2-billie and route2-trainers stop at a battle that does not end within 30 s. Both stop at the same place on `main` 0ad9a5c, and STORY-0237 reports the same.
- Real devices at 30 and 144 Hz: the frame rates were simulated.

## Small fixes by the reviewer

- Conflicts of the rebases on STORY-0247 and STORY-0237. `pathfind` keeps `movesPlayer`, which holds the arrow keys while an event walks the player. A hidden player is no longer animated, because the hidden look has no picture.
- The unused `OurTiles` in `scripts/campaign/walk.ts` is gone.
- Stale lines in the `qa` and `puppeteer` skills.
