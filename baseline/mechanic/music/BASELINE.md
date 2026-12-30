---
feature: Which tune plays, and when it changes
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/audio.py
  - tuxemon/event/actions/play_music.py
  - tuxemon/event/conditions/music_playing.py
  - tuxemon/event/actions/start_battle.py
  - tuxemon/states/combat_state.py
  - tuxemon/states/transition_fade.py
  - mods/tuxemon/db/music
  - mods/tuxemon/db/environment
setup:
  map: one per scenario, see capture.py
  variables: {}
  party: [[rockitten, 5]]
---

# Music

## Summary

Each map asks for its tune in an event that runs when another tune plays. A battle has its own tune, a win
and a loss have theirs, and after the battle the map asks for its tune again.

The driver has no sound. It records the calls to the audio device with the game time. How the tunes sound
was not checked.

## Behavior

"Output" is what `capture.py <scenario>` prints.

- **B1** The bedroom plays `music_home` (output walk).
- **B2** Downstairs asks for `music_home` too, and the tune goes on: no fade, no new start (output walk).
- **B3** Paper Town plays `music_town_theme` and Route 1 `music_the_wild_places`. At the change the old tune
  fades out for 1000 ms, then the new one fades in for 1000 ms. It loops without end (output walk).
- **B4** `music_playing` is true for the current tune and false for another one (output walk).
- **B5** Map tunes play at the player's music volume, 0.5 by default. The battle tune, win tune and lose tune
  play at 1.0 (output walk, wild, lose).
- **B6** A wild battle and a trainer battle start `music_battle_loop` at once. The map tune stops without a
  fade, the battle tune fades in for 1000 ms (output wild, trainer).
- **B7** When the last enemy faints, `music_win_battle_boss` starts, before the "has won" text. It loops until
  the battle closes (output wild, trainer).
- **B8** When the player's last monster faints, `music_gameover` starts (output lose).
- **B9** When the battle closes the tune fades out for 1000 ms. Then the tune before the last change starts
  again. After running away that is the map tune (output run). After a win or a loss it is
  `music_battle_loop`, and on the next frame the map's event changes it to the map tune (output wild, lose).
- **B10** On a map with no tune of its own, such as Route 4, `music_battle_loop` therefore goes on after a won
  battle, at 0.5. It looks like an upstream bug (output no_tune).
- **B11** `spyder_routed` asks for `lunar_joyride.mp3`. That is a file name, and `db/music` knows the tune as
  `music_lunar_joyride`. Upstream logs "Entry 'lunar_joyride.mp3' not found in table 'music'" and the
  map is silent (output routed).
- **B12** All 40 battle environments name the same three tunes. From source, not observed:
  mods/tuxemon/db/environment/*.yaml, `battle_music`.
- **B13** A captured monster ends the battle without the win tune. From source, not observed:
  tuxemon/states/combat_state.py, only `handle_monster_defeat` starts it.

## Assets

`mods/tuxemon/db/music/*.yaml` maps each name to a file below `mods/tuxemon/music/`. Our copies are in
`public/assets/audio/music/`; `CREDITS.md` lists them.

## Reproduce

```bash
for s in walk wild run lose trainer no_tune routed; do
  baseline/tools/run baseline/mechanic/music/capture.py $s
done
```
