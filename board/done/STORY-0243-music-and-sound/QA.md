# QA: music and sound

**Verdict: PASS, with music B12 and B13 and sound-effects B15 flagged**

Second review. The first found three faults; they are fixed.

- Baselines: baseline/mechanic/music, baseline/mechanic/sound-effects (upstream c6b44db11)
- Our commit: 691a85d
- QA by: the reviewer agent, who did not write the change. It did change the audio data, see "Data changes".

"Probe" means that the Web Audio calls were recorded in the page: file, start, stop and output level.

## Music

| Fact | Result | Evidence |
|------|--------|----------|
| B1 Bedroom | pass | `music_home` sounds after the first key press |
| B2 Downstairs goes on | pass | Down the stairs with a key: one start of the tune, no stop |
| B3 Paper Town, Route 1, fades, loops | pass | Tunes seen; probe: `loop` set, next tune starts as the old one stops |
| B4 `music_playing` | pass | The maps' events fire only when another tune plays |
| B5 Levels 0.5 and 1.0 | pass | State: gain 0.5 on maps, 1 for battle and win tunes |
| B6 Wild and trainer battle | pass | Route 1 wild, Route 2 Roddick: battle tune at once |
| B7 Win tune | pass | With "fainted", wild and trainer |
| B8 Lose tune | pass | `music_gameover` with the faint |
| B9 After the battle | pass | Win, loss and run on Route 1; win over Roddick on Route 2 |
| B10 Route 4 keeps the battle tune | pass | Entered from Route 3, won: `music_battle_loop` at 0.5 |
| B11 `spyder_routed` | pass | We do not have the map. The action with `lunar_joyride.mp3`, run on Route 4, ends, is silent and gives no error |
| B12 All environments, same tunes | flagged | We use the same three tunes everywhere |
| B13 Capture | flagged | No win tune after a capture, on two maps |

Upstream was run again for B9 (run) and B10 (Route 4, arriving with and without a tune). It does what the baseline says.

## Sound effects

| Fact | Result | Evidence |
|------|--------|----------|
| B1 Healing | pass | Cotton barmaid and Candy barista: `coinecho` before the last text |
| B2 Techniques | pass | Ram `sfx_kick`, Peck `sfx_bounce` |
| B3 Miss is silent | pass | "It missed!" with no sound |
| B4, B5 Calls at the start | pass | Order as upstream. Trainer: both together. Our texts go on after 1 s, not 3 s, as before this story |
| B6, B7 Calls and faint calls | pass | Rockitten, Pairagrin, Budaye, Spighter |
| B8 Trainer's next monster | pass | Route 2 Marion: the second Aardorn calls as it is sent out |
| B9 Swap | pass | `sfx_pulse`, Rockitten's call, then Budaye's |
| B10 Status | pass | Poison and burn ask for `sfx_pulse`. A sleeping Pairagrin: `pulse1.ogg` started once |
| B11 Capture | pass | Broke free: the monster's call. Caught: silent |
| B12 Menu sounds | pass | World and yes/no: cursor only. Party, battle and bag: also confirm |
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
| Mute and volume during a fade | Mute: silent within 100 ms, and the next tune too. Unmute mid-fade: the old tune is heard, then the new one. Volume 0 and 100 mid-fade follow. Map or tune changed while muted: silent, and the new one is heard after unmuting |
| Page in the background | Sound stops, and the new map's tune plays on return. Simulated with `visibilitychange` |
| No, broken or odd saved settings | The defaults |

If an event blocks from the first frame on a map until a battle starts, the map's tune never comes back there: its event
stays on cooldown in `engine.ts`. It happened when the test put the player in Roddick's line of sight. No door
leads into a zone that starts a battle, so a player should not meet it.

## Tunes of the 12 corrected maps

Each was entered by its door with a key press, except Route A. "Before" means that the tune before goes on.

| Map | Tune in upstream and ours |
|---|---|
| route4, route6, routeA, routeC, cotton_house1, cotton_house2, cotton_tunnel | none: before |
| routeB, dryads_grove | `music_mystic_island` |
| flower_city | `music_07_town` |
| timber_town | `music_18_nighttide_waltz` |
| omnichannel1 | `music_omnichannel` |

Upstream's files for the four with another spelling are `spyder_routea`, `spyder_routeb`, `spyder_routec` and
`spyder_dryadsgrove`; their `slug` says the same. Our layouts and doors there are placeholders. 31 maps have no tune yet;
the map stories add them.

## Save and Options

Save writes the tile and the variables, and says "Saved!". Options after Save, and Save after Options, both work. After a
reload, Continue brings back the tile and the sound settings. See `qa/rv-saved.png` and `qa/rv-options.png`.

## Tests and data

- `machine.test.ts`: the new intro event has an empty text. `audio.test.ts` fixes that there are two. 1500 random
  battles with the same seeds on `main` and here gave the same 63,782 event lines, so order and text did not change. An
  empty text adds no wait.
- `catalog.ts`: a tune or sound is `matches` only if a file ships, else `missing`. Not looser. It does not say that the
  right map plays the tune.
- First load: no audio request. JavaScript grows by 35 KB (7.6 KB with gzip). Files: 16.1 MB more.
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
- `glitch`, its reversed copy and `yehehe` do not ship and are silent.

## Not checked

- How anything sounds. Nobody listened.
- Browsers other than Chromium, a real phone, and a real tab in the background.
- Route A by a door: no map of ours leads there. Placed there, the tune before goes on.
