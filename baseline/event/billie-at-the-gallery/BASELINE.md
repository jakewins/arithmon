---
feature: Billie in the art shop
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_artshop.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_artshop
  tile: [3, 7] or [4, 5]
  variables: driver default
  party: driver default
---

# Billie in the art shop

## Summary

The first time the player goes to the left wall, Billie comes for one remark. "Output `3 7 u`" starts on (3,7) and steps up.

## Behavior

- **B1** It starts on (3,4), (3,5) and (3,6), while `artshop_billie` is not `yes`. Tried on (3,6) and (3,5).
- **B2** The player is locked. `spyder_billie` appears at (16,6) and walks to the tile right of the player, (4,6) or (4,5), looking left. That takes about 5 seconds. The player does not turn.
- **B3** "I see you're trying to broaden your horizons. That's cute. Just try not to touch anything." (billie-1.png)
- **B4** Billie walks around the player to the door at (2,10) and is gone. The player is free, and `artshop_billie` is `yes`.
- **B5** No choice, no battle, no other music. It never comes again.

## Every branch

Event "Billie Visit": B1 to B5.

## Notes

- Luvinia wanders in this corner and may stand in the way. That was not seen.

## Assets

- Sprite of `spyder_billie`.

## Reproduce

```bash
for s in "3 7 u" "4 5 l"; do baseline/tools/run baseline/event/billie-at-the-gallery/capture.py $s; done
```
