---
feature: Free healing at the open air café
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_leather_town
  tile: [6, 14]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5], [nut, 5]], hurt to 3 and 0 HP
---

# The open air café

## Summary

Eula heals the team for free at her stall, and from then on a beaten player wakes beside it. "Output `yes`" is what
`capture.py yes` prints, and so on.

## Behavior

- **B1** Eula stands at (6,10) behind the counter, facing down (yes-before.png). A works only from (6,12), facing up, over the
  counter (output `sides`).
- **B2** "Welcome back. Shall I chuck your tuxemon in the healing unit?", also the first time (yes-ask-1.png), then YES and NO,
  with the mark on YES.
- **B3** YES: every monster has full HP and no status at once, a fainted one too. "Okay! Just give me a second and I'll heal your
  Tuxemon!"; Eula turns up, after a second `coinecho` rings and she turns down; "Well, it looks like your Tuxemon are all
  better now!" / "Have a wonderful day!" (yes-1.png to yes-3.png). The player cannot walk meanwhile.
- **B4** No money is taken.
- **B5** YES stores spyder_leather_town (4,14) as the place to wake up. NO does not (outputs `yes`, `no`, "faint point").
- **B6** NO: no further word, nothing changes. She can be asked again.
- **B7** After a defeat the player wakes at (4,14), the open grass south west of the stall, with a healed team and all the money, and can walk
  on (wakes.png, output `loss`). The rest is as in `baseline/event/whiteout`.

## Every branch

Make Barmaid B1; Talk Barmaid (1st) B2, B6; Heal Tuxemon B3 to B5.

## Looks like a fault upstream

- Eula says "Welcome back" to a player she has never seen (B2). The event is named "1st" and uses the later line of the café in
  Cotton Town.

## Notes

- The café in Cotton Town is almost the same: `baseline/event/heal-at-the-cafe`.

## Reproduce

```bash
for s in yes no loss sides; do baseline/tools/run baseline/event/open-air-cafe/capture.py $s; done
```
