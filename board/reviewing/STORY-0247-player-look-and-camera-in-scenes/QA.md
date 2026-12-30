# QA: player look, camera and pictures in scenes

**Verdict: NEEDS FIX**

- Baselines: `baseline/mechanic/flashback`, `baseline/ui/bubbles`, `baseline/event/spyder_intro` (upstream c6b44db1, the same as `scripts/upstream.commit`)
- Our commit: 58ee19a, on `main` 92cc7ec
- QA by: a reviewer agent, who did not write the change

The player always came back visible, with the right look, camera and controls. What fails is the credits (todo 01), one camera fact (02), three bubble facts and one advert fact that nobody accepted (03), and the audit (04). The baseline also misses one case, where we differ until STORY-0237 lands (05).

## Flashback

| Fact | Result | Evidence |
|------|--------|----------|
| B1 package asks, NO first | pass | real keys, all six looks: text, choice, one press down for YES |
| B2 daycare (0,3), right, invisible | pass | `0,3 right`, look `invisible` |
| B3 tint on the whole screen | pass | `qa/flashbacks.png`; the empty margin is tinted too |
| B4 Granny and Billie walk in | pass, accepted difference | Billie goes along row 6, open from x=4 to 13 in the walk grid; ends at (4,6) left |
| B5 13 pages | deferred | texts in order. Page breaks and place: STORY-0244 |
| B6 Billie leaves | pass, accepted difference | (4,7), (4,8), (3,8), gone |
| B7 Granny walks | pass, accepted difference | (3,5), (2,5), (2,4), (2,3) up |
| B8 four last pages | deferred | texts are there. Page breaks and place: STORY-0244 |
| B9 back at (7,9) right | pass | right look and no tint on arrival |
| B10 variables, can walk | pass | `billie_grandma` done, `flashback` off, walks with the right animation |
| B11 TV: (6,8) left, Billie (4,8) up | pass | `tv-01` |
| B12 nine pages | deferred | texts in order. Page breaks and place: STORY-0244 |
| B13 after the TV | pass | (6,8) left, old look, no tint; walked down and left |
| Not in the baseline: TV after the package | **fail** | upstream shows the player and no tint. We hide the player until the end: todo 05 |
| B14 `camera_position 24,14` | pass | 45 pixels differ, all in the moving sign of the shop |
| B15 stops at the edge | pass | no shift; 228 pixels differ, all in the moving flowers |
| B16 tile outside the map refused | **fail** | todo 02 |
| B17 follows again | pass | it follows. The picture is 8 px down, as everywhere in our game: STORY-0400 has it |
| B18 `screen_transition 1` | pass | 2.05 s |

## Bubbles

| Fact | Result | Evidence |
|------|--------|----------|
| B1 12 pictures of 16x16 | pass | sizes read from the game; the files are byte for byte upstream's |
| B2 centered above the head | pass | `qa/side-by-side-npc-bubble.png`: bubble and npc have no differing pixel after the 8 px camera shift |
| B3 tinted | pass | `qa/bubbles-and-camera.png` |
| B4 invisible player keeps it | pass | bubble still on the screen |
| B5 ahead during a step | **fail** | todo 03 |
| B6 removed | pass | 0 bubbles left |
| B7 stays on the next map | **fail** | todo 03 |
| B8 stays after `remove_npc` | **fail** | todo 03; the baseline calls it an upstream fault |

## Advert

| Fact | Result | Evidence |
|------|--------|----------|
| B1 order | pass | `qa/advert.png`, real keys from New Game |
| B2 `gradient_blue` | pass | 0 pixels differ |
| B3, B4 pictures and places | pass | CEO, five monsters and three wide pictures: 0 pixels differ above the text box (rows 0-94, monsters 0-106) |
| B5 text | pass | texts in order; page breaks are STORY-0244 |
| B6 text box clear of the pictures | deferred | STORY-0244 |
| B7 map change to the Scoop (4,8), last picture stays | **fail** | the map and tile are right. The picture goes: todo 03 |

## More that was checked

- **Opening:** New Game with real keys to both flashbacks, pause menu Save, reload and Load Game, for all six looks. The look was right on each map, after each scene and after the load. The name typed was kept.
- **Reload in a scene:** package at pages 0, 1, 7, 13, 15 and at the end; TV at 0, 1, 5 (with a forced save) and at the end. The package scene starts again and plays to its end; the TV scene is gone, or starts again after the forced save.
- **Lost battle:** a real wild battle on Route 1 after the TV scene, lost with key presses, with and without a faint point. Also a battle forced in the middle of the TV scene. Without a faint point that scene goes on to its end, and the player is visible.
- **Old saves:** 24 saves, loaded through the title screen: `main` and c874b0f, three looks, before, in and after the flashbacks. They hold the looks `invisible` and `default`. All 24 load with the chosen look; monsters, money and items in the state readout match the save.
- **Backgrounds:** the CEO's picture 4 s late, failing, 404 and hanging. The event goes on within 1.02 s. A late picture appears below the text, and does not replace a later background or come back after `change_bg`. The advert also ends without the CEO, `gradient_blue` or `spyder_tumble`.
- **Sound:** `music_home`, `music_cathedral_theme` and `music_town_theme` start on their maps in the whole opening and through both flashbacks; `getAudioState` says that they sound.
- **Scripts:** `paper-rival-test` and `paper-daycare-test` pass in full. Format, lint, types and 558 tests pass on 58ee19a.
- **`bedroom-intro-test`:** failed 3 of 3 on this branch and 2 of 3 on `main`, always "expected (4,8), got (4,4)". The cause is the script: `init()` sets the new `mapKey`, and until `create()` the state still gives the old sprite's tile. A 40 ms sampler shows `spyder_paper_scoop` with (4,4), then (4,8). The script now waits until the scene runs: 8 passes in a row under the same load.

## Walkability

Not run: the story changes no map.

## Deliberate differences

None of Dark Power or math in these scenes. The coordinator accepted the other routes of Billie and Granny.

## With STORY-0237 on top

`wip/events` (13b5e5f) and this branch merge without a text conflict. In the merged game the opening with one look, the TV reloads at pages 0, 1 and 5, map changes and losses in the scene end well. The TV scene after the package then matches upstream. One test fails there, `create-npc.test.ts`, line 109 (`engine.blocking`): it fails in the same way with `wip/events` on `main` alone.

## Not checked

- Sound by ear, and sound effects one by one.
- Saves from the live site itself. Ours come from the same versions, run here.
- The forced battle in the scene was started by the debug call: the campaign has none there.
- Draw order around the bubble next to high objects.
- The author of the bubble pictures on OpenGameArt: the site refused the request.
