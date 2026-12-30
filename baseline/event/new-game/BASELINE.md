---
feature: A new game, from the title screen to the bedroom
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/launcher.py
  - mods/tuxemon/mod.yaml
  - mods/tuxemon/maps/start_tuxemon.yaml
  - tuxemon/entity/appearance.py
setup:
  map: the title screen (`Game(title=True)`)
  scale: 5
---

# A new game

## Summary

NEW GAME asks three questions, each in a choice menu: the campaign, a gender and a look. Then the player is in
the bedroom. The name is asked later, in the scoop.

## Behavior

"Output" is what `capture.py` prints. The look of a choice menu is in `baseline/ui/choice-menu`.

- **B1** The title shows "Press Any Key" and plays `music_main_theme` (title.png). A key opens a menu: New Game,
  Battle, Minigame, Options, Exit (title-menu.png; output menus). More on both: STORY-0250.
- **B2** New Game goes at once to the first question, on `gradient_blue` and nothing else (campaign.png). The
  tune of the title goes on through all three questions (output menus).

| Question | Options, in order | Background |
|---|---|---|
| Campaign | TUXEMON: SPYDER AND THE CATHEDRAL, TUXEMON: XERO, TUXEMON: WAVES OF CHAOS | `gradient_blue` |
| Gender | MALE, FEMALE, NON-BINARY | the same with `choice_gender` on it (gender.png) |
| Look, after MALE | BLACK MALE, WHITE MALE | as before (look-male.png) |
| Look, after FEMALE | BLACK FEMALE, WHITE FEMALE | as before (look-female.png) |
| Look, after NON-BINARY | NONBINARY, WHATEVER | as before (look-non-binary.png) |

- **B3** No question has a text. Each menu is in the middle of the screen, in front of the picture, with the first
  option chosen (the PNGs above).
- **B4** The cancel key closes a menu, and the same question opens again at once. There is no way back to the
  question before (output menus, "after cancel").
- **B5** The answers are in `scenario_choice`, `gender_choice` and `race_choice`, with the values in the output:
  `spyder_campaign`; `gender_male`, `gender_female`, `gender_nonbinary`; and the looks of B6.
- **B6** The looks (output look; the four pictures in each map file face down, left, right and up):

  | Look | `race_choice` | On the map | In battle | Pictures |
  |---|---|---|---|---|
  | BLACK MALE | `black_male` | `adventurerblack` | `adventurerblack` | map-black-male.png, battle-black-male.png |
  | WHITE MALE | `white_male` | `adventurer` | `adventurer` | map-white-male.png, battle-white-male.png |
  | BLACK FEMALE | `black_female` | `brownheroine_brown` | `heroineblack` | map-black-female.png, battle-black-female.png |
  | WHITE FEMALE | `white_female` | `heroine` | `heroine` | map-white-female.png, battle-white-female.png |
  | NONBINARY | `gender_enby` | `enbyasian` | `enbyasian` | map-nonbinary.png, battle-nonbinary.png |
  | WHATEVER | `gender_whatever` | `penguin` | `penguin` | map-whatever.png, battle-whatever.png |

- **B7** After the look the map changes to `spyder_bedroom`, (4,4), facing down, with `music_home`. The room is
  not seen: `gradient_blue` still covers it, with the question of `baseline/event/bedroom-advert` in front
  (bedroom.png; output menus). It goes away only in the scoop.
- **B8** The player starts with 500 money, no monsters, no items and the name Red (output menus).
- **B9** Xero starts in `player_house_bedroom` (4,4) and Waves of Chaos in `water_end_of_desert` (11,32) (output
  xero, water). We leave both out.

## Faults upstream

Not to be copied:

- **B10** The gender is never stored on the player. `set_char_attribute player,gender,male` does nothing, because
  it skips an attribute that has no value yet: after each choice the driver shows `gender None`
  (tuxemon/event/actions/common.py:54). `gender_choice` is right. The one effect in the opening is that RANDOM
  at the name offers neutral names to each player (`baseline/ui/name-entry`).
- Each event of `start_tuxemon.yaml` starts twice in the same frame, because the file is loaded both as the map's
  and as the scenario's (output menus, "events"). The player sees nothing of it.

## Assets

- mods/tuxemon/gfx/ui/background/choice_gender.png. Ours: public/assets/ui/background/choice_gender.png
- mods/tuxemon/sprites/<look>_*.png and gfx/sprites/player/<look>.png. Ours: public/assets/sprites/

## Reproduce

```bash
C="baseline/tools/run baseline/event/new-game/capture.py"
$C menus; $C xero; $C water
$C look male "black male"; $C look male "white male"
$C look female "black female"; $C look female "white female"
$C look non-binary nonbinary; $C look non-binary whatever
```
