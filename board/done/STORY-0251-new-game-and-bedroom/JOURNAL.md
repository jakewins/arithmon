# Journal

## 2026-12-30: built, on main 2f65cff

Most checks ran on 0429a2f. After the rebase over STORY-0249: new game, YES in the advert, B8 of the bedroom,
bedroom-intro-test, title-screen-test, lost-battles-test (wild) and the unit tests, again.

Played in the running game with real keys, unless it says otherwise. The scripts are in `qa/local/bedroom/`
(gitignored).

What changed:

- New Game asks for the gender at once. `start_tuxemon.yaml` sets the campaign, and the events that led to Xero and
  Waves of Chaos are gone. A save in either of them still loads.
- A new game has no items. Ours gave 3 potions and 5 tuxeballs.
- The title plays `music_main_theme`, through the questions. The tune was not in our game yet: `CREDITS.md`.
- The background of the questions covers the bedroom until the scoop. Ours showed the room.
- ENTER turns pages, talks and uses things, as SPACE and Z do.
- A name cannot begin with a space.

### `baseline/event/new-game`

| Fact           | Result                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| B1             | The tune is the same. The rest of the title screen is STORY-0250                                                                      |
| B2, B3         | Same, without the campaign. 0.6% to 0.9% of the pixels differ from the four pictures, in the letters                                  |
| B4             | Same, for both questions                                                                                                              |
| B5             | Same, for all six looks                                                                                                               |
| B6, on the map | Same. All six looks, four directions: no pixel differs from the map-\*.png                                                            |
| B6, in battle  | **Open.** Our battles do not show the player at all. That belongs to the battle screen (STORY-0408), whose story does not name it yet |
| B7             | Same. 0.9% of the pixels differ from bedroom.png                                                                                      |
| B8             | Same: 500 money, no monsters, no items, Red                                                                                           |
| B9             | Left out, as the baseline says                                                                                                        |
| B10            | Not copied: we store the gender. RANDOM offers the neutral names, as upstream                                                         |

### `baseline/event/bedroom-advert`

| Fact     | Result                                                                                                |
| -------- | ----------------------------------------------------------------------------------------------------- |
| B1 to B3 | Same. 0.3% of the pixels differ from menu.png                                                         |
| B4, B8   | Same. The scoop is 16 pixels further left (STORY-0407)                                                |
| B5       | Same 18 pages. At most 3.4% of the pixels differ from `baseline/event/spyder_intro`, advert-01 to -18 |
| B6       | Same, tried on pages 1 and 9                                                                          |
| B7       | Same tunes. Moving in a choice menu makes `sound_menu_select`, as `baseline/ui/choice-menu` has it    |
| B9       | Same (STORY-0252, scoop-queue B22)                                                                    |

### `baseline/map/spyder_bedroom`

| Fact            | Result                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| B1              | The same picture, but at the top left: STORY-0407                                                                                                |
| B2              | `qa/walkability.ts --live 24` exits 0. 46 live keys agree, 3 were not checked                                                                    |
| B3 to B5        | Same, both ways on the stairs. The way from the scoop is in STORY-0252                                                                           |
| Objects         | SPACE and ENTER on each reachable tile in four directions (key events sent by script): only the bed and the computer react, from the same places |
| B6, B7, B9      | Same: dark after 1 s, back after 2 s, text after 2.5 s, healed after the text. The bed's cure of a status was not tried                          |
| B8              | Same. After a lost wild battle on Route 1 the player wakes at (6,5), facing down, healed                                                         |
| B10 to B12, B14 | **Open, STORY-0248.** The computer shows one line of text, and opens and closes once                                                             |
| B13             | Same                                                                                                                                             |
| B15             | Same                                                                                                                                             |

### ENTER

With hangs of 150, 300 and 500 ms in each frame, and another key right after it: it turns one page, opens and
closes the page of a ball once, closes the pause menu, and leaves the name entry. Nothing behind reacts. The choice
that follows stays open until the next press.

### Saves

New Game after a save, up to the scoop: the stored saves do not change. The Waves of Chaos save was made by editing
the file of a real one.

### Deliberate differences

- No question about the campaign.
- No name starts with a space. Upstream takes one, and nobody can see a name of only spaces.
- The gender is stored.

### Open criteria

- Looks in battle, see B6 (STORY-0408).
- Inventory: run again for the bedroom, all matches. In `start_tuxemon.yaml`, Scenario differs and Xero and Water are
  missing on purpose. The output is not committed, as board/TEAM.md says.

## 2026-12-30: review

PASS, see QA.md. Rebased on `main` 00a0dc3. One conflict on the way, the imports in `OverworldScene.ts`. No code was changed.

- The player's look in battle is now a criterion of STORY-0408.
- Closing the question of the capture lesson lost the five tuxeballs, which counts for more without items at the start.
  Corrected on `main` in 00a0dc3.
