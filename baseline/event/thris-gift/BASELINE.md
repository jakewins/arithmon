---
feature: Riddler Thri's gift
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo4
  tile: [11, 5]
  facing: up
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 90], [nut, 90]], with 6 five times Nut
---

# Riddler Thri's gift

## Summary

After the win Thri asks one question, and the answer decides which monster the player gets. **The gift also opens the front door of Nimrod.**

"Output `strength`" is what `capture.py strength` prints, and so on.

## Behavior

- **B1** "You are a true master of battle and have earned a reward." / "Tell me, do you favor strength or strategy?" (after-1.png, after-2.png), then "STRENGTH" or "STRATEGY".
- **B2** STRENGTH: "In that case, take this SAMPSACK. Its power is unrivalled." / "Sampsack" in the middle of the screen (strength-1.png, strength-2.png). A Sampsack of level 35 joins the party.
- **B3** STRATEGY: "In that case, take this SAMPSAGE. Its cunning is unrivalled." / "Sampsage" (strategy-1.png, strategy-2.png). A Sampsage of level 35.
- **B4** With six monsters it goes to the Kennel, without a word about it (output `strategy 6`).
- **B5** `dojothrimonster` is `yes`, `dojothrichoice` is `yes`, `thriquestion` keeps the answer. It is given once.
- **B6** In Flower City a guard stands at the front door of Nimrod until `dojothrimonster` is `yes`: `baseline/map/spyder_flower_city` B7, B13.

## Looks like a fault upstream

- **Going back with B at the question loses the gift, and with it the game**: Thri is beaten, says nothing any more, and `dojothrimonster` is never set (output `back`), so the guard of B6 stays for good and the story can't go on. Recommendation: B does nothing here; the question stays until it is answered.

## Reproduce

```bash
R="baseline/tools/run baseline/event/thris-gift/capture.py"
$R strength; $R strategy; $R strategy 6; $R back
```
