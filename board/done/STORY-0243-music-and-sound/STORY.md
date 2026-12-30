# STORY-0243: music-and-sound

## Description

The game is silent. `play_music` remembers a name and `play_sound` writes to the log. The campaign has 13 tunes for maps, more for battles, and sounds for techniques, menus and monsters.

Covers: action:play_music, action:play_sound, condition:music_playing, music:*, sounds:*
Depends on: none
Touches: src/game/event/actions/playMusic.ts, src/game/event/actions/playSound.ts, src/game/scenes/PauseMenuScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/music
- db/sounds
- db/environment (battle, win and lose music)
- tuxemon/event/actions/play_music.py

## Our files

- `src/game/event/actions/playMusic.ts`
- `src/game/event/actions/playSound.ts`
- `src/game/scenes/PauseMenuScene.ts`

## What to build

- Loop the map's tune, fade between tunes, and go back to it after a battle.
- Load a tune when it is first needed. Offer small files, since the whole folder is far too big for a web page.
- Browsers allow sound only after a key press or click. Start the waiting tune then.
- Volume and mute in the pause menu, kept between visits.
- `spyder_routed` asks for `lunar_joyride.mp3`, which is not in `db/music`. Find out what upstream plays there and note it.

## Baselines to capture

- `baseline/mechanic/music`
- `baseline/mechanic/sound-effects`

## Out of scope

- Radio stations (0265).

## Acceptance Criteria

- [x] Bedroom, Paper Town, Route 1 and a battle each play upstream's tune. `music_playing` stays true for the current one.
- [x] Healing at the cafe plays `coinecho`, and a technique plays its own sound.
- [x] Mute survives a reload. No error is logged when sound is not allowed yet.
- [x] `CREDITS.md` names the source of each file shipped.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
