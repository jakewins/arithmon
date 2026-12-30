---
feature: Options, input keys and language
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/control_state.py
  - tuxemon/states/set_key_state.py
  - tuxemon/states/set_language.py
  - tuxemon/config.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  scale: 5
---

# Options

## Summary

A window over the pause menu with 14 lines: seven keys, reset, language, mute, two volumes, units and hemisphere.
From the title it has only the first nine.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

- **B1** From the pause menu: UP KEY, LEFT KEY, RIGHT KEY, DOWN KEY, ACTION KEY, CANCEL KEY, BACK KEY, RESET KEYS TO
  DEFAULT, LANGUAGE: en_US, MUTE MUSIC, MUSIC VOLUME, SOUND VOLUME, UNIT, HEMISPHERE. All fit
  (world.png, world-full.png at the full size of the display; world: boxes).
- **B2** From the title the list ends with LANGUAGE (title.png; title).
- **B3** Up and down go around with the cursor sound. The cursor starts at UP KEY each time. Cancel goes back to the
  menu below, with its cursor on OPTIONS (world: "again").
- **B4** MUTE MUSIC changes only with confirm. The line keeps the words "MUTE MUSIC" until the options are opened
  again; then it is "UNMUTE MUSIC" (world: "again").
- **B5** Left and right change a volume by 10, from 0 to 100. The start values are 50 for music and 20 for sound. The
  screen shows a slider with 0 and 100, and no number (world).
- **B6** Left and right switch UNIT between Metric and Imperial, and HEMISPHERE between Northern and Southern. Each
  change is kept at once; there is no confirm (world).
- **B7** Units change the player's card, the party page and the monster pages (`baseline/ui/player-card`,
  `baseline/ui/monster-info`).
- **B8** LANGUAGE lists the other 13 languages. A choice goes back to the pause menu, or to the title, in the new
  language and with the cursor at the top (language.png, title-german.png, world-german.png).
- **B9** A key line opens "PRESS A KEY TO SET YOUR NEW INPUT KEY" (press-key.png). A letter is taken at once, and the
  options come back. The new letter then works and the old key does not (keys: "i moves the cursor", up).
- **B10** The changes are silent, the volume sliders too.

## Looks like a fault upstream

- RESET KEYS TO DEFAULT writes the default keys, but the game goes on with the changed ones: after it "i" still
  moves up and the up arrow does nothing (keys: "reset", "i now"). From source: only a restart helps.
- A key that already has a use closes the question and changes nothing, and nothing says so. The menu key closes the
  options as well (keys: "the question got").
- A muted game plays again as soon as the volume is moved, by the setting, but still says it is muted
  (world: `music_volume` 0.4 with `muted` true).
- The window for the new key covers the lines behind it, which show above and below (press-key.png).
- In German two lines of the title stay English: Battle and Minigame (title-german.png).

## Not usable or not wanted for `spyder`

Hemisphere changes the season and so only maps that look at it; no use of it in this campaign was looked for here.

## Notes

The driver has no sound device. The volume was read from the settings, not heard.

## Assets

- `mods/tuxemon/gfx/borders/borders.png`
- `mods/tuxemon/gfx/arrow.png`

## Reproduce

```bash
for part in world title keys; do baseline/tools/run baseline/ui/options/capture.py $part; done
```
