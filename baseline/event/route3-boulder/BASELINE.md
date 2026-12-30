---
feature: The boulder on Route 3 and the sledgehammer
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route3.tmx
  - mods/tuxemon/db/item/sledgehammer.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route3
  tile: a tile beside the boulder
  items: { sledgehammer: 1 }
---

# The boulder on Route 3

## Summary

A boulder at (32,7) closes the steps to the north, and with them the inn. The sledgehammer from Zoolander breaks it, from the bag,
for good.

"Output `sides`" is what `capture.py sides` prints, and so on.

## Behavior

- **B1** The boulder is a character. Nobody can walk onto it (output `sides`; before-below.png).
- **B2** A, from any of the four sides: "I need to find something in my bag that can help me push this boulder... Ah, if only I had the right
  item..." (text-below-1.png). The same with the hammer in the bag. A alone never breaks it.
- **B3** Breaking it: stand next to it, face it, open the bag, choose Sledgehammer ("Smash apart gray boulders."), USE (bag-below.png). The text
  "The sledgehammer smashes the boulder apart." follows, and the boulder is gone. It works from below, left, right and above (outputs
  `use`).
- **B4** No sound and no animation. The tile is free at once: the player walked from (32,8) up to (32,5) (after-below.png).
- **B5** The hammer stays in the bag. `spyder_boulder` is `remove_entity`, and the boulder stays away after another map (output `use`).
- **B6** Anywhere else: "Sledgehammer cannot be used here!" at once, without the USE menu (refused.png). Tried with nothing in front, two tiles
  away, beside it but facing away, facing a miner, facing a rock of the map, and at the same place after the boulder was gone (outputs
  `elsewhere`, `use`).

## Looks like a fault upstream

- The boulder's text still says "if only I had the right item" when the player has it.

## Notes

- The hammer in general: `baseline/item/sledgehammer`, for STORY-0279, not recorded yet.

## Reproduce

```bash
R="baseline/tools/run baseline/event/route3-boulder/capture.py"
$R sides; for s in below left right above; do $R use $s; done; $R elsewhere
```
