---
feature: Which sound effect plays, and when
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/audio.py
  - tuxemon/states/combat_state.py
  - tuxemon/states/combat_animations.py
  - tuxemon/states/control_state.py
  - tuxemon/menu/menu.py
  - tuxemon/menu/input_handler.py
  - mods/tuxemon/maps/spyder_cotton_cafe.tmx
  - mods/tuxemon/db/sounds
setup:
  map: one per scenario, see capture.py
  variables: {visitedcottoncafe: "yes", introdcottoncafe2: null} for the cafe
  party: one per scenario, see capture.py
---

# Sound effects

## Summary

Techniques, monster calls, moves of a menu cursor and healing each play a named sound.

The driver has no sound. It records the name, the time and the level. How they sound was not checked.

## Behavior

"Output" is what `capture.py <scenario>` prints.

- **B1** Healing at the Cotton Town cafe plays `coinecho` once, about 2 s after "Okay! Just give me a second and
  I'll heal your Tuxemon!" and just before "Well, it looks like your Tuxemon are all better now!"
  (output cafe).
- **B2** A technique that hits plays its own sound as "X used Y!" shows: Ram and Assault `sfx_kick`, Boulder
  `sfx_crumble1`, Mudslide `sfx_sand`, Stick `sfx_shpring`, Gust and Whirlwind `sfx_tornado`, Peck
  `sfx_bounce`, Fire Ball `sfx_flames1` (output wild, trainer, status, capture).
- **B3** A technique that misses is silent (output trainer, "It missed...").
- **B4** A wild battle opens with the call of the wild monster, with "A wild Pairagrin appeared!". The player's
  monster calls 3 s later, as it comes out (output wild).
- **B5** A trainer battle opens in silence. 3 s later both monsters call at the same time (output trainer).
- **B6** Each species has its own call and faint call. Rockitten: `sound_cat_meow3`. Pairagrin: `sound_woosh_1`
  and `sound_woosh_1_faint`. Budaye: `sound_cat_purr_twit5` and `sound_cat_purr_twit5_faint`. Ignibus:
  `sound_spell_fire_07` and `sound_spell_fire_07_faint` (output wild, trainer).
- **B7** The faint call plays with "X fainted!" (output wild, trainer).
- **B8** A trainer's next monster calls with "Billie sent out Ignibus!" (output trainer).
- **B9** A swap plays `sfx_pulse` and the call of the monster that leaves, with "Go Budaye!". The new monster
  calls 0.7 s later (output swap).
- **B10** Damage from poison or burns, and nodding off, play `sfx_pulse` with their text (output status).
- **B11** A thrown tuxeball is silent. If the monster breaks free, it calls. If it is caught, there is no sound
  (output capture).
- **B12** `sound_menu_select` plays when the cursor moves in the battle, bag, party, world and yes/no menus.
  Confirming plays it too in the battle, bag and party menus, but not in the world and yes/no menus
  (output wild, capture, swap, menus, cafe).
- **B13** Opening or closing the world menu, and turning a dialog page, is silent (output menus).
- **B14** Sounds of battle play at 1.0. Event and menu sounds play at the player's sound volume, 0.2 by default
  (output wild, cafe).
- **B15** Options, in the world menu, has MUTE MUSIC, MUSIC VOLUME and SOUND VOLUME (options.png; output menus).
  The volumes go from 0 to 100 in steps of 10, and start at 50 and 20. Mute stops only the music and its
  label becomes "Unmute Music". From source, not observed: tuxemon/states/control_state.py:109-186.

In battle upstream ignores the player's volume settings, and it leaves the sound volume at 1.0 afterwards.
From source, not observed: tuxemon/states/combat_state.py:1194-1204.

## Assets

`mods/tuxemon/db/sounds/*.yaml` maps each name to a file below `mods/tuxemon/sounds/`. A technique or status
names its sound under `sound:`, a monster under `sounds:`. Our copies are in `public/assets/audio/sounds/`;
`CREDITS.md` lists them.

## Reproduce

```bash
for s in cafe menus wild trainer swap capture status; do
  baseline/tools/run baseline/mechanic/sound-effects/capture.py $s
done
```
