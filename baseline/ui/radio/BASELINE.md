---
feature: Radio
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/phone_radio.py
  - mods/radio_data.yaml
  - mods/radio_map_lists.yaml
setup:
  map: spyder_paper_rival_bedroom, spyder_leather_house1, or spyder_cotton_town (app)
  scale: 5
---

# Radio

## Summary

A radio in a room opens a tuner. What it looks like and says is in `baseline/map/spyder_paper_rival_bedroom` B6 to B12 and
`baseline/map/spyder_leather_house1` B7. Here are the keys and the app. Output `x` is what `capture.py x` prints.

## Behavior

- **B1** Letters of 5 pixels for the station and "Play Radio", 4 for the hint and "Signal Strength" (tuner.png).
- **B2** The cursor is the arrow. Up and down go around the two lines with the cursor sound (keys).
- **B3** Confirm on Tuner does nothing. Left and right on Play Radio do nothing (keys).
- **B4** Coming back to 94.7 opens the text by itself once. It did not open when the tuner opened there (keys). It does not open again until Play
  Radio met static. From source, not observed: `current_station_slug`.
- **B5** Cancel leaves the radio, and the player is free (keys, bedroom 12).
- **B6** RADIO APP on the phone lists "Scrambled Frequency", which says "The signal fades into static..." (app.png, app). Nothing in the campaign
  gives this app: `baseline/ui/phone` B11.

## Looks like a fault upstream

- "88.0 MHz" is drawn over the word "Tuner" (tuner.png).

## Assets

None of its own, and no sounds.

## Reproduce

```bash
R="baseline/tools/run baseline/ui/radio/capture.py"
for hour in 5 9 12 17 22; do $R bedroom $hour; done; $R leather 9; $R leather 12; $R keys; $R app
```
