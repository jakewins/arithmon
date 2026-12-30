---
feature: Revive
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/revive.yaml
  - tuxemon/core/effects/heal.py
  - tuxemon/core/effects/restore.py
  - tuxemon/economy/economy.py
  - mods/tuxemon/db/economy/spyder_scoops.yaml
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 20], [budaye, 20]]
  items: { revive: 3, potion: 3 }
  scale: 5
---

# Revive

## Summary

Brings a fainted monster back with 20 HP, whatever its maximum.

## Behavior

"Output" is what `capture.py` prints, "battle output" is from the run with `battle`.

- **B1** If no monster has fainted, the bag says "Revive cannot be used on any of your Tuxemon right now." and
  keeps the item (output "nobody has fainted").
- **B2** With Budaye fainted, only Budaye can be chosen (output "targets"; target.png).
- **B3** Budaye goes from 0 to 20 of 111 HP and has no status. One Revive is used up. The text is "It worked!"
  (output "used"; used.png).
- **B4** In a battle, Revive is in the list only while a monster of the party has fainted (battle output "bag",
  "bag when nobody has fainted").
- **B5** In a battle it gives the same 20 HP, with "Red used Revive!" and "It worked!", and the enemy attacks
  after it (battle output "revived", "log").
- **B6** The item's own price is 1500. From source, not observed: db/item/revive.yaml.
- **B7** Cotton Town's scoop sells a Revive for 100. The same shopkeeper buys it back for 20 (output of
  `sell spyder_shopkeeper`: money 500, 400, 420).
- **B8** The other merchant in the same room, `spyder_wayfarer1_norm`, does not stock it and pays half of
  1500: 750 (output of `sell spyder_wayfarer1_norm`: money 500, 400, 1150; sell.png).
  So each Revive makes a profit of 650. The rule is `_resolve_resale_base` in tuxemon/economy/economy.py: a
  shop pays its own `cost` for what it stocks, and `resale_multiplier` times the item's price for the rest.

## Assets

upstream/mods/tuxemon/gfx/items/revive.png.

## Reproduce

```bash
baseline/tools/run baseline/item/revive/capture.py
baseline/tools/run baseline/item/revive/capture.py battle
baseline/tools/run baseline/item/revive/capture.py sell spyder_shopkeeper
baseline/tools/run baseline/item/revive/capture.py sell spyder_wayfarer1_norm
```
