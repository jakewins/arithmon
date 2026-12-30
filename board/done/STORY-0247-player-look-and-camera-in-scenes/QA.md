# QA: player look, camera and pictures in scenes

**Verdict: PASS** (second review; the first gave NEEDS FIX)

- Baselines: `baseline/mechanic/flashback`, `baseline/ui/bubbles`, `baseline/event/spyder_intro` (upstream c6b44db1, the same as `scripts/upstream.commit`)
- Our commit: first review 58ee19a on `main` 92cc7ec; second review c8e3c0f on `main` 0ad9a5c, with the small fixes named below
- QA by: a reviewer agent, who did not write the change

The second review ran again what the fixes touch. Rows that name no review are from the first one. One fact, B19 of the flashback, matches only with STORY-0237 merged: it is deferred to that story.

## Flashback

| Fact                                | Result                    | Evidence                                                                                                                                       |
| ----------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| B1 package asks, NO first           | pass                      | real keys, all six looks: text, choice, one press down for YES                                                                                 |
| B2 daycare (0,3), right, invisible  | pass                      | `0,3 right`, look `invisible`                                                                                                                  |
| B3 tint on the whole screen         | pass                      | `qa/flashbacks.png`; the empty margin is tinted too                                                                                            |
| B4 Granny and Billie walk in        | pass, accepted difference | Billie goes along row 6, open from x=4 to 13 in the walk grid; ends at (4,6) left                                                              |
| B5 13 pages                         | deferred                  | texts in order. Page breaks and place: STORY-0244                                                                                              |
| B6 Billie leaves                    | pass, accepted difference | (4,7), (4,8), (3,8), gone                                                                                                                      |
| B7 Granny walks                     | pass, accepted difference | (3,5), (2,5), (2,4), (2,3) up                                                                                                                  |
| B8 four last pages                  | deferred                  | texts are there. Page breaks and place: STORY-0244                                                                                             |
| B9 back at (7,9) right              | pass                      | right look and no tint on arrival                                                                                                              |
| B10 variables, can walk             | pass                      | `billie_grandma` done, `flashback` off, walks with the right animation                                                                         |
| B11 TV: (6,8) left, Billie (4,8) up | pass                      | `tv-01`                                                                                                                                        |
| B12 nine pages                      | deferred                  | texts in order. Page breaks and place: STORY-0244                                                                                              |
| B13 after the TV                    | pass                      | (6,8) left, old look, no tint; walked down and left                                                                                            |
| B19 TV after the package            | deferred                  | STORY-0237. With 0b6cebe merged: visible and no tint in all ten samples. On this branch alone the player is hidden until the end, then visible |
| B14 `camera_position 24,14`         | pass                      | 45 pixels differ, all in the moving sign of the shop                                                                                           |
| B15 stops at the edge               | pass                      | no shift; 228 pixels differ, all in the moving flowers                                                                                         |
| B16 tile outside the map refused    | pass                      | second review: error in the log, the camera stays with the player                                                                              |
| B17 follows again                   | pass                      | it follows. The picture is 8 px down, as everywhere in our game: STORY-0400 has it                                                             |
| B18 `screen_transition 1`           | pass                      | 2.05 s                                                                                                                                         |

## Bubbles

| Fact                                            | Result                    | Evidence                                                                                                              |
| ----------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| B1 12 pictures of 16x16                         | pass                      | sizes read from the game; the files are byte for byte upstream's                                                      |
| B2 centered above the head                      | pass                      | `qa/side-by-side-npc-bubble.png`: bubble and npc have no differing pixel after the 8 px camera shift                  |
| B3 tinted                                       | pass                      | `qa/bubbles-and-camera.png`                                                                                           |
| B4 invisible player keeps it                    | pass                      | bubble still on the screen                                                                                            |
| B5 on the tile that the position rounds down to | pass                      | second review. Upstream run in four directions: ahead going left and up, waits going right and down. Ours is the same |
| B6 removed                                      | pass                      | 0 bubbles left                                                                                                        |
| B7 stays on the next map                        | pass                      | second review: town to bedroom, one bubble above the player                                                           |
| B8 stays after `remove_npc`                     | pass, accepted difference | it goes away; the baseline calls the upstream case a fault                                                            |

## Advert

| Fact                                                 | Result   | Evidence                                                                                                                      |
| ---------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| B1 order                                             | pass     | `qa/advert.png`, real keys from New Game                                                                                      |
| B2 `gradient_blue`                                   | pass     | drawn in code now: at most 3 of 255 per color away from upstream's file                                                       |
| B3, B4 pictures and places                           | pass     | CEO, five monsters and three wide pictures: 0 pixels differ above the text box (rows 0-94, monsters 0-106)                    |
| B5 text                                              | pass     | texts in order; page breaks are STORY-0244                                                                                    |
| B6 text box clear of the pictures                    | deferred | STORY-0244                                                                                                                    |
| B7 map change to the Scoop (4,8), last picture stays | pass     | second review: sampled each frame, the picture stays through the fade and the load, and goes on the first frames of the Scoop |

## More that was checked

- **Opening:** New Game with real keys to both flashbacks, pause menu Save, reload and Load Game, for all six looks. The look was right on each map, after each scene and after the load. The name typed was kept.
- **Reload in a scene:** package at pages 0, 1, 7, 13, 15 and at the end; TV at 0, 1, 5 (with a forced save) and at the end. The package scene starts again and plays to its end; the TV scene is gone, or starts again after the forced save.
- **Lost battle:** a real wild battle on Route 1 after the TV scene, lost with key presses, with and without a faint point. Also a battle forced in the middle of the TV scene. Without a faint point that scene goes on to its end, and the player is visible.
- **Old saves:** 24 saves, loaded through the title screen: `main` and c874b0f, three looks, before, in and after the flashbacks. They hold the looks `invisible` and `default`. All 24 load with the chosen look; monsters, money and items in the state readout match the save.
- **Backgrounds:** the CEO's picture 4 s late, failing, 404 and hanging. The event goes on within 1.02 s. A late picture appears below the text, and does not replace a later background or come back after `change_bg`. The advert also ends without the CEO, `gradient_blue` or `spyder_tumble`.
- **Sound:** `music_home`, `music_cathedral_theme` and `music_town_theme` start on their maps in the whole opening and through both flashbacks; `getAudioState` says that they sound.
- **Scripts:** `paper-rival-test` and `paper-daycare-test` pass in full. Format, lint, types and 558 tests pass on 58ee19a.
- **`bedroom-intro-test`:** failed 3 of 3 on this branch and 2 of 3 on `main`, always "expected (4,8), got (4,4)". The cause is the script: `init()` sets the new `mapKey`, and until `create()` the state still gives the old sprite's tile. A 40 ms sampler shows `spyder_paper_scoop` with (4,4), then (4,8). The script now waits until the scene runs: 8 passes in a row under the same load.

## Second review

- **`PictureScene`:** never stayed on top. Cut short by a reload; all files 2.5 s late; all files failing; `spyder_morph` missing; 40 quick presses of Space, Enter, Escape, M and Down. Each time it was gone in the Scoop, the player was visible and no menu had opened. The music changed with the map.
- **Found and fixed by the reviewer:** a map change that no `change_bg` follows left the old picture on record, so the next door showed it again for about 0.4 s. No campaign scene does this: the advert is the only one, and the Scoop clears it. `shownPicture` now ignores a picture that the restart destroyed; test in `shown-picture.test.ts`.
- **Also by the reviewer:** a new session clears the player's bubble (no player could see this: the title needs a page load), and one long comment was wrapped.
- **Hidden player:** the 24 old saves load with the chosen look, those saved as `invisible` or `default` too. A map change while hidden brings the player back.
- **`wait`:** the campaign files have only `wait 0.5`, `1` and `1.0`, so no event relied on the old `wait 0`, and none lacks the number.
- **Lost battle:** a real one on Route 1 after the TV scene, lost with keys, and one forced in the scene; both with and without a faint point. Visible and walking each time.
- **Scripts:** `paper-rival-test` and `bedroom-intro-test` pass. `paper-daycare-test` failed once at its front exit under a load of 94 (it read the old map's tile while the next one loaded) and passed in full when run again.

## Walkability

Not run: the story changes no map.

## Deliberate differences

None of Dark Power or math in these scenes. The coordinator accepted the other routes of Billie and Granny.

## With other stories on top

- STORY-0237 (0b6cebe): no conflict, types and 610 tests pass. Advert, reloads in both flashbacks and B19 pass in the merged game.
- STORY-0400 (caba8e3): two conflicts in `OverworldScene.ts`. Types and tests were checked, the merged game was not played.

## Not checked

- Sound by ear, and sound effects one by one.
- Saves from the live site itself. Ours come from the same versions, run here.
- The forced battle in the scene was started by the debug call: the campaign has none there.
- Draw order around the bubble next to high objects.
- The author of the bubble pictures on OpenGameArt: the site refused the reviewer's request, so this rests on the builder's reading.
- A request for a file of the next map that never ends: the loader has no time limit, so the picture would stay until a reload.
