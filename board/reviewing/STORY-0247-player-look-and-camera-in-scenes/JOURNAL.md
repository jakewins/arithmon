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

The first criterion is not ticked because of these:

1. Dialogs are always at the bottom and larger, so they cover the characters in the daycare, and the feet of the pictures in the advert (STORY-0244).
2. A map narrower than the screen is at the left edge, not in the center (camera, STORY-0400).
3. Billie walks up first and then left along row 6. Upstream goes along row 7 to x=8, then up. The routes are equally long and all tiles are open. Billie's way out and Granny's walk differ in the same way. Upstream's choice comes from the order of a Python set. The new pathfinder in `wip/movement` also goes up first.

By choice: the last advert picture fades out with the map change, and a bubble goes away on a map change.

### Before landing

The CEO's picture comes with STORY-0241. Until then the advert starts with the background only. `changeBgChar.ts` uses `getNpcSprite(slug).spritesheet`; on top of STORY-0241 it must use `getNpc(slug)?.combatSheet`.
