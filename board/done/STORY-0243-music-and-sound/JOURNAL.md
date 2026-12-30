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
  (Route 4 is one) the battle tune goes on. We follow upstream. Our Route 4 had a tune of its own at this point; the
  third entry corrects that. See B10 in `baseline/mechanic/music`.
- Different on purpose: the player's volume and mute also apply in battle. Upstream ignores them there.
- Eight upstream files have no clear credit and are not shipped, so their sounds are silent. The largest gaps are
  `sfx_pulse` and `sfx_tornado`. To ship one, add its credit to `CREDITS` in the script and run it.
- `inventory.ts` ran and its result looked right: 12 of 13 tunes and `coinecho` match. INVENTORY.md and
  inventory.json are left for the coordinator, as `board/TEAM.md` says, so that criterion is not ticked.

## 2026-12-30: reviewed, needs fix

See `QA.md` and the three todos. The licences are settled, and the reviewer changed the data for it: Yubatake's tunes
are CC BY 4.0, and the menu sound is replaced. That file is also out of this branch's history, so do not merge an older
copy of the branch.

## 2026-12-30: the three todos

1. **Tunes of our maps.** `Play Music` is gone from Route 4, Route 6, Cotton houses 1 and 2 and the Cotton tunnel.
   Flower City, Timber Town and Omnichannel 1 ask for upstream's tune. Four more maps had the same fault and are
   corrected too. The todo missed them, probably because their names are spelled differently: Routes A and C (upstream
   has no tune), Route B and Dryad's Grove (`music_mystic_island`). Seen in the browser: after a won battle on Route 4
   `music_battle_loop` goes on at 0.5, the maps with a tune start it, and the maps without one keep the tune before.
   A comparison of all event files now finds no map of ours with a tune that upstream does not play there.
2. **Sleep.** `status_gated` asks for `sfx_pulse`. Seen in the browser and in a unit test. The five sounds of Kelvin
   Shadewing's pack 1 ship, with credits. Still silent: `glitch`, its reversed version, and `yehehe`.
3. **Mute during a fade.** A tune that fades out follows the volume and mute too. Measured at the output, muted 150 ms
   into a fade: 0.18 before, 0 at 120 ms after. Without mute the fade is heard for the whole 720 ms measured.

Left as they are:

- 31 of our maps do not have upstream's tune yet, such as the Candy Cafe, the healing centers, the dojos, the mansion and
  Nimrod. The coordinator decided that the stories of those maps add it.
- If an event blocks from a map's first frame until a battle starts, the map's tune never comes back there, because its
  event stays on cooldown in `engine.ts`. The reviewer found it by placing the player in a trainer's line of sight. No
  door leads into such a place, so a player should not meet it.

## 2026-12-30: second review, passed

The three todos are fixed and all facts were checked again or carried over from the first review, see `QA.md`. The
inventory is regenerated: 12 of 13 tunes and `coinecho` match.

Found on the way, not from this story: the Cotton Town door to the Cotton tunnel (2,35) throws the player back at once.
They arrive at (35,3) still facing up, and that is the way out. For STORY-0310.
