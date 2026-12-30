---
feature: The hacker at the south gate of Cotton Town
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route1
  tile: [26, 1], or x 25 and 27
  variables: driver default
  party: driver default
---

# The hacker at the south gate

## Summary

The first time in Cotton Town the hacker comes and asks the player to the café. "Output `scene 26`" is what `capture.py scene 26` prints.

## Behavior

- **B1** It starts on (25,37), (26,37) or (27,37), whichever way the player came. From Route 1 every way crosses one of them.
- **B2** The player is stopped and locked. The hacker (`spyder_cottontown_hacker`) appears at (25,30) and walks down to (25,36). The player turns up. The hacker
  ends at (25,36) for all three tiles, so from 26 and 27 the player does not look at the hacker (hacker-1.png).
- **B3** Pages, one press each (hacker-1.png to hacker-7.png):
  1. "Hey, cool tuxemon! Can I see the receipt?"
  2. "..."
  3. "Just kidding, I had a feeling you hadn't picked it up using, ah, official channels."
  4. "For years, the Five Pillars have controlled the strongest tuxemon."
  5. "Do you think it'd be cool to poke them in the eye?"
  6. "..."
  7. "Good! I have a project for you. Meet me in the Cafe!"
- **B4** The hacker walks up to (25,29) and is gone. `spokencottonhacker` is `yes` and the player is free, looking up.
- **B5** No choice, no sound, no other music: the town's goes on.
- **B6** On the tile again: nothing. The scene comes once.

## Every branch

Event "Talk hackerintro": B1 to B6. There is no other.

## Notes

- The hacker's walk down takes just over 2 seconds; the first page is shown on arrival.

## Assets

- Sprite of `spyder_cottontown_hacker`.

## Reproduce

```bash
for x in 25 26 27; do baseline/tools/run baseline/event/hacker-intro/capture.py scene $x; done
```
