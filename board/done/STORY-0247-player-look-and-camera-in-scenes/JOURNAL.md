# STORY-0247 Journal

## 2026-12-30: Built

### What changed

- `set_template` changes the sprite and its walk animation at once. `invisible` hides the player, `default` gives the look chosen at the start. The code is in `src/game/event/playerLook.ts`.
- On each map, a hidden player or a look without a picture goes back to the chosen look. The live game saves the look `default` after a flashback; this repairs such saves.
- `set_bubble` shows upstream's 12 pictures, also for the player.
- `change_bg`, `change_bg_char` and `change_bg_monster` use the real `gradient_blue` background and upstream's positions. `change_bg_char` shows the battle picture.
- `screen_transition 1` takes 2 seconds, as upstream.
- `set_layer` covers the whole screen when the camera has moved. Its record goes away with the map, so `check_world` does not see an old tint.
- No change was needed in `camera_position`, `wait` and `char_sprite`.

### Evidence

Scripts are in `qa/local/scenes/`, images in `qa/screenshots/0247/` of the `trees/scenes` worktree. Both are ignored by git.

- **Flashbacks:** `flash.ts grandma` and `flash.ts tv` record each visible change. Look, tint, texts, places and end state are as in the baseline, except for the differences below. `cmp.png` has both games.
- **Cut short:** `rest.ts cutshort` hides the player, tints, moves the camera and shows a picture. Then it ends the scene, changes the map, calls the code of a lost battle, or saves and reloads. It also loads a save with the look `default`. The player was visible, could walk with the right animation, and the camera followed: 4 of 4 looks, 5 of 5 cases.
- **Advert:** order as upstream. Compared above the text box, all three wide pictures, the CEO and the five monsters are at upstream's position with 0 pixels differing.
- **Bubbles and camera:** `rest.ts bubbles camera`. `camera_position 24,14` gives the same picture as upstream.
- `bedroom-intro-test` and `character-creation-test` pass. `paper-rival-test` and `paper-daycare-test` stop at the 80 second limit after the same cases with and without this change.
- `src/__tests__/player-look.test.ts`. Format, lint, types and 523 tests pass.

### Differences from upstream that remain

These remained at the first review:

1. Dialogs are always at the bottom and larger, so they cover the characters in the daycare, and the feet of the pictures in the advert (STORY-0244).
2. A map narrower than the screen is at the left edge, not in the center (camera, STORY-0400).
3. Billie walks up first and then left along row 6. Upstream goes along row 7 to x=8, then up. The routes are equally long and all tiles are open. Billie's way out and Granny's walk differ in the same way. Upstream's choice comes from the order of a Python set. The new pathfinder in `wip/movement` also goes up first.

By choice: the last advert picture fades out with the map change, and a bubble goes away on a map change. (Changed below.)

## 2026-12-30: On top of STORY-0241

- `change_bg_char` shows the battle picture from the registry (`combatSheet`). It is loaded with the map, or by the action if an outside event asks for it. A picture that comes late still appears, unless another background replaced it.
- We leave out 153 battle pictures, because upstream does not say who made them. Upstream always has one, so it has no rule for this. These characters show their map picture at twice its size. The campaign uses the action only for the CEO, who has a battle picture.
- An unknown character gives an error in the log and the background only. Upstream stops with an error.
- `drawLook` uses `createWalkAnims` of STORY-0241. `create_npc` and the characters' data are unchanged.
- The tests of `change_bg_char` now name the battle picture's texture, and their scene stub has `image`.

Evidence: the advert, both flashbacks, bubbles, camera, the four looks in five cases, and old saves were run again, with the same results. The CEO's real picture has 0 pixels differing from upstream above the text box. The pause menu's new Save, called while the player is hidden, loads with the chosen look; the menu does not open with Escape, M or Enter while a scene locks the controls. New image: `after-0241.png`.

`bedroom-intro-test` fails in some runs, also on `main` (5 of 8 here, 2 of 5 there): it reads the player's tile while the next map still loads. Its other steps pass.

The first criterion is now ticked, with the differences that the coordinator accepted or moved to other stories (see the notes in STORY.md). Billie and Granny end each walk on upstream's tile.

## 2026-12-30: Review, needs fix

- `QA.md` has the evidence. The scenes are safe to play: in no case was the player hidden, stuck or loaded wrongly.
- Todos: credits for the 14 pictures (01), `camera_position` outside the map (02), four differences that nobody accepted (03), the audit (04), a case that the baseline misses (05).
- Changed by the reviewer, at the coordinator's request: `qa/bedroom-intro-test.ts` waits until the Scoop runs. 8 passes in a row.
- With `wip/events` (13b5e5f) merged on top there is no text conflict. `create-npc.test.ts` fails there, and also without this branch.

## 2026-12-30: The five todos of the review

1. **Credits.** The page of the bubble pack was opened: BilouMaster, CC BY 4.0. Compared pixel by pixel, ten bubbles are cut from its balloon sheet. `money` and `tuxeball` are not in the pack, so CREDITS.md makes no claim about them. `gradient_blue.png` and `invisible.png` are gone: code draws the gradient (at most 3 of 255 per color away from upstream's file), and `set_template` hides the sprite.
2. **`camera_position`** refuses a tile outside the map with an error in the log, and the camera stays with the player. Checked with 99,99, -1,3, 40,5 and 5,20; the last tile 39,19 works.
3. **Differences.**
   - Bubbles B5: as upstream. The baseline was wrong here: the bubble is ahead of the character going left and up only. Going right and down it waits until the step ends. Ours was checked in the four directions.
   - Bubbles B7: as upstream. The player's bubble also moves with them on the new map, so it is no fault. It is not saved.
   - Bubbles B8: accepted, see STORY.md.
   - Advert B7: as upstream. `PictureScene` holds the picture while the map changes below it. A sample of each frame shows the picture unchanged through the fade and the load of the next map, then the Scoop. The picture always goes after the first events of the new map, so a scene cut short cannot leave the player behind it.
4. **Audit.** Entries for `change_bg`, `change_bg_char`, `change_bg_monster`, `camera_position`, `screen_transition`, `wait` and `char_sprite`. `wait 0` now waits for nothing, as upstream.
5. **TV after the package** is in the baseline (`flashback`, B19). In a scratch copy with STORY-0237 (d3f2027) merged, ours matches: visible and without tint from the first page to the last. Without STORY-0237 the player stays hidden until the end of the scene. To do when it is on `main`: rebase and check both orders again.

The flashbacks, the four looks in five cases, the bubbles, the camera, the advert and the character creation were run again on this branch. All but the character creation were also run on the scratch copy with STORY-0237.

Merging with STORY-0400 (402a3df) gives two small conflicts in `OverworldScene.ts`: the imports, and the line after `eventEngine.update`, where both sides must stay.

## 2026-12-30: Second review, passed

`QA.md` has the evidence. The reviewer closed one hole in `PictureScene`: an old picture could show again at a later door, though in no campaign scene. Flashback B19 waits for STORY-0237.
