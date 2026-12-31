---
feature: The café of Timber Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_cafe.tmx
  - mods/tuxemon/maps/spyder_timber_cafe.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_cafe
  tile: [8, 10]
  variables: driver default (`POST_INTRO`); `kernelquest:yes` for `pc kernel`
  party: [[rockitten, 60], [nut, 30]], for heal and loss [[rockitten, 5], [nut, 5]]
---

# The café of Timber Town

## Summary

A barmaid who heals for free, a computer, a magician who talks about the phone, and Hillary, who tells of two florists.

"Output `heal yes`" is what `capture.py heal yes` prints. Outputs `map`, `press` and `talk` are those of `baseline/map/spyder_timber_center/capture.py cafe ...`.

## Behavior

- **B1** The room looks like map.png, music `music_home`. 81 tiles (walkability.json, every step walked). Nobody moves.
- **B2** The exit (8,11), going down, leads to spyder_timber_town (11,19), facing down. The door there arrives at (8,11), facing up.
- **B3** The barmaid (1,4), from (1,6) facing up over the counter: "Welcome back. Shall I chuck your tuxemon in the healing unit?", also on the first visit, then YES or NO with the mark on YES (output `heal`).
  - YES: full health and no status at once, for no money, as often as one likes. "Okay! Just give me a second and I'll heal your Tuxemon!"; they turn up, `coinecho` after a second, they turn down; "Well, it looks like your Tuxemon are all better now!" / "Have a wonderful day!" Then this café, (1,10), is the place to wake after a defeat.
  - NO: no word, and nothing changes.
- **B4** After a defeat the player wakes at (1,10) with full health and the same money (output `loss`).
- **B5** The computer (10,3) answers only from (9,3), facing right: DROP OFF TUXEMON, MULTIPLAYER, LOG OFF (output `pc`). With `kernelquest:yes` only "Kernel panic - not syncing: Fatal Machine check" (output `pc kernel`).
- **B6** Grady (5,7), the magician, always the same, also to someone without a phone: "Hey, that's a nice phone you've got there ... Your mum made it for you? Heaps cool!" / "Then you've gotta install my newest social media app. It's called Contacts App." / "It keeps track of all the people you meet and tells you what they're up to." They give nothing.
- **B7** Hillary (10,4), facing up: `baseline/event/florists-flashback`.

## Every event of the map

| Event                                                                        | Fact   |
| ---------------------------------------------------------------------------- | ------ |
| Create Florist, Flashback, Talk Florist 1, Talk Florist No, Talk Florist Yes | B7     |
| Create Owner, Talk Barmaid, Heal Tuxemon                                     | B3, B4 |
| Create Magician, Talk Magician                                               | B6     |
| Use Computer, Use Computer Kernel                                            | B5     |
| Go Outside, Route Music                                                      | B2, B1 |

## Notes

- `florists_cafe:yes` starts the scene and ends as `done`, so that state has no walkability of its own. No tile depends on it.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_timber_cafe --verify
C="baseline/tools/run baseline/map/spyder_timber_center/capture.py cafe"
$C map; $C press; $C talk spyder_timbercafe_grady
R="baseline/tools/run baseline/map/spyder_timber_cafe/capture.py"
$R heal yes; $R heal no; $R loss; $R pc; $R pc kernel
```
