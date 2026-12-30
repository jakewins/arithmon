# QA: music and sound

**Verdict: NEEDS FIX** (three todos)

- Baselines: baseline/mechanic/music, baseline/mechanic/sound-effects (upstream c6b44db11)
- Our commit: the one below this file's commit, "Play upstream's music and sounds"
- QA by: the reviewer agent, who did not write the change. It did change the audio data, see "Data changes".

"Probe" means that the Web Audio calls were recorded in the page: file, start, stop and output level.

## Music

| Fact | Result | Evidence |
|------|--------|----------|
| B1 Bedroom | pass | `music_home` sounds after the first key press |
| B2 Downstairs goes on | not checked | Not tried in the browser |
| B3 Paper Town, Route 1, fades, loops | pass | Tunes seen; probe: `loop` set, next tune starts as the old one stops |
| B4 `music_playing` | pass | The maps' events fire only when another tune plays |
| B5 Levels 0.5 and 1.0 | pass | State: gain 0.5 on maps, 1 for battle and win tunes |
| B6 Wild and trainer battle | pass | Route 1 wild, Route 2 Roddick: battle tune at once |
| B7 Win tune | pass | With "fainted", wild and trainer |
| B8 Lose tune | pass | `music_gameover` with the faint |
| B9 After the battle | pass | Win, loss and run on Route 1; win over Roddick on Route 2 |
| B10 Route 4 keeps the battle tune | fail | Ours returns to `music_the_wild_places`. Todo 01. On a map without a tune of ours, Candy Cafe, the battle tune goes on at 0.5, as upstream |
| B11 `spyder_routed` | not checked | Not tried |
| B12 All environments, same tunes | flagged | We use the same three tunes everywhere |
| B13 Capture | flagged | No win tune after a capture, on two maps |

Upstream was run again for B9 (run) and B10 (Route 4, arriving with and without a tune). It does what the baseline says.

## Sound effects

| Fact | Result | Evidence |
|------|--------|----------|
| B1 Healing | pass | Cotton barmaid and Candy barista: `coinecho` before the last text |
| B2 Techniques | pass | Ram `sfx_kick`, Peck `sfx_bounce`; `sfx_tornado` has no file |
| B3 Miss is silent | pass | "It missed!" with no sound |
| B4, B5 Calls at the start | pass | Order as upstream. Trainer: both together. Our texts go on after 1 s, not 3 s, as before this story |
| B6, B7 Calls and faint calls | pass | Rockitten, Pairagrin, Budaye, Spighter |
| B8 Trainer's next monster | not checked | Roddick has one monster |
| B9 Swap | pass | `sfx_pulse` (no file), Rockitten's call, then Budaye's |
| B10 Status | fail | Poison and burn ask for `sfx_pulse`, sleep does not. Todo 02 |
| B11 Capture | pass | Broke free: the monster's call. Caught: silent |
| B12 Menu sounds | pass | World and yes/no: cursor only. Party and battle: also confirm. The bag was not tried |
| B13 Silent menus | pass | Opening the world menu, turning a page |
| B14 Levels | pass | `battle` and `normal` as upstream |
| B15 Options | flagged | Mute and volumes work and are kept after a reload |

## Trying to break it

| Case | Result |
|---|---|
| Before the first key press | Tune chosen, no audio context, no request, no error |
| Every file gives 404 | A battle starts and ends. Our one warning a file. A later tune loads |
| Files take 6 s | Three maps and a battle go on. Only the current tune starts. Late sounds are dropped |
| 18 map changes 150 to 900 ms apart, with battles cut short | Never two tunes at once in 23 starts |
| Mute during a fade | fail: the old tune is heard for about 0.8 s. Todo 03 |
| Page in the background | Sound stops, and the new map's tune plays on return. Simulated with `visibilitychange` |
| No, broken or odd saved settings | The defaults |

If an event blocks from the first frame on a map until a battle starts, the map's tune never comes back there: its event
stays on cooldown in `engine.ts`. It happened when the test put the player in Roddick's line of sight. No door
leads into a zone that starts a battle, so a player should not meet it.

## Tests and data

- `machine.test.ts`: the new intro event has an empty text. `audio.test.ts` fixes that there are two. 1500 random
  battles with the same seeds on `main` and here gave the same 63,782 event lines, so order and text did not change. An
  empty text adds no wait.
- `catalog.ts`: a tune or sound is `matches` only if a file ships, else `missing`. Not looser. It does not say that the
  right map plays the tune.
- First load: no audio request. JavaScript grows by 35 KB (7.6 KB with gzip). Files: 16.0 MB more.
- Files against upstream's originals: the same length to 0.1 ms, also as Chromium decodes them. No file is silent. No
  gap was added where tunes loop; the silence at the ends is in the originals. `taking_poison` peaks at +2.8 dB
  (original +0.7), so it clips only when the player sets the music volume above about 70.

## Data changes by the reviewer

- Yubatake's seven tunes: CC BY 4.0, not 3.0. Source: the two Bandcamp albums, which list each tune.
- Removed `50561_broumbroum_sf3-sfx-menu-select.ogg`. Freesound says CC BY 3.0 but not where the sound is from.
- `sound_menu_select` plays `terminal_03.ogg` (CC0, rubberduck).

## Side by side

Not done for the Options menu. It has upstream's three settings in our own menu style. See `qa/rv-menu.png`.

## Deliberate differences

- Another menu sound, see above.
- The volume and mute settings apply in battle too.
- Eight upstream files do not ship and are silent.

## Not checked

- How anything sounds. Nobody listened.
- Browsers other than Chromium, a real phone, and a real tab in the background.
- Music B2 and B11, sound-effects B8, and the bag's sounds.
