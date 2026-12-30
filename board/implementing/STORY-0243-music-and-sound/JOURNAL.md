# STORY-0243 journal

## 2026-12-30: built

`src/game/audio.ts` owns the tune, the sounds and the settings. `scripts/import-audio.ts` copies the files from
upstream and writes `src/game/data/audio.ts` and the audio part of `CREDITS.md`.

Evidence. Scripts ran headless on port 8089 with real key presses; the unit tests are in `audio.test.ts`.

| Criterion | Seen |
|---|---|
| Tunes | Bedroom `music_home`, Paper Town `music_town_theme`, Route 1 `music_the_wild_places`, battle `music_battle_loop`. Each time `session.musicPlaying` had the same name, the audio context ran and the tune's source had started. After a win, a loss and running away, Route 1's tune came back. |
| Sounds | Healing with the Cotton Town barmaid played `coinecho`. Ram played `sfx_kick`. A miss is silent (unit test). |
| Mute | Mute, music volume 30 and sound volume 30 were the same after a reload. |
| Sound not allowed yet | Before a key press: nothing loaded, no error, no warning. After one key press the waiting tune started. |
| Missing or broken file | One warning from us and the game goes on. For a file that does not arrive the browser writes its own error line, which we cannot stop. |
| Credits | A unit test fails if a file is not in the table of `CREDITS.md`. |

Not checked: how anything sounds, if a loop has a gap, browsers other than Chromium, a trainer battle and a swap
in the browser (their sounds come from the same events), and Route 4 after a battle.

Notes:

- `spyder_routed`: upstream finds no tune called `lunar_joyride.mp3`, logs an error and is silent. We are silent
  too. The file is not shipped.
- The story wants the map's tune back after a battle. Upstream does that only on maps with a tune. On the others
  (Route 4 is one) the battle tune goes on. We follow upstream. See B10 in `baseline/mechanic/music`.
- Different on purpose: the player's volume and mute also apply in battle. Upstream ignores them there.
- Eight upstream files have no clear credit and are not shipped, so their sounds are silent. The largest gaps are
  `sfx_pulse` and `sfx_tornado`. To ship one, add its credit to `CREDITS` in the script and run it.
- `inventory.ts` ran and its result looked right: 12 of 13 tunes and `coinecho` match. INVENTORY.md and
  inventory.json are left for the coordinator, as `board/TEAM.md` says, so that criterion is not ticked.

## 2026-12-30: reviewed, needs fix

See `QA.md` and the three todos. The licences are settled, and the reviewer changed the data for it: Yubatake's tunes
are CC BY 4.0, and the menu sound is replaced. That file is also out of this branch's history, so do not merge an older
copy of the branch.
