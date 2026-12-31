---
feature: Wood Berry and Metal Berry
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/wood_berry.yaml
  - mods/tuxemon/db/item/metal_berry.yaml
  - tuxemon/core/effects/switch_type.py
  - tuxemon/ai/decision_strategy.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 40], [budaye, 40], [nut, 40]]
  items: {wood_berry: 3, metal_berry: 3}
  scale: 5
---

# Wood Berry and Metal Berry

## Summary

In a battle a berry gives a monster one new type, in place of its own, until the battle ends.

Output `x` is what `capture.py x` prints.

## Behavior

- **B1** The bag's texts are "It changes monster type to Wood." and "It changes monster type to Metal." (output `use`, "log").
- **B2** Rockitten is earth. After the Wood Berry it is wood only (output `use`, "after").
- **B3** The text is "Red used Wood Berry!" and "It worked!". It is the player's turn, and one is used up (output `use`).
- **B4** A monster that has the type cannot get the berry: Budaye is wood, and Rockitten is too after the first one
  (output `use`, "allowed", "allowed again").
- **B5** The other berry then takes the place of the first: metal only (output `use`, "metal on top").
- **B6** The new type stays when the monster goes back and comes in again (output `switch`).
- **B7** After the battle it has its own type again, also in the next battle (output `end`).
- **B8** In the world: "Wood Berry cannot be used here!", and it is not used up (output `world`).
- **B9** Kataro in the dojo has a Wood Berry and never uses it: 16 turns, both monsters hurt, still one berry and the same types
  (output `kataro`). From source, not observed: a trainer uses only what `mods/ai_items.yaml` names, and that is the potion.
- **B10** From source, not observed: the player finds one Metal Berry, on the top floor of the mansion (maps/spyder_mansion_top.tmx), and no
  Wood Berry. No shop sells them.

## Assets

`upstream/mods/tuxemon/gfx/items/{wood,metal}_berry.png`

## Reproduce

```bash
for a in use switch end kataro world; do baseline/tools/run baseline/item/wood_berry/capture.py $a; done
```
