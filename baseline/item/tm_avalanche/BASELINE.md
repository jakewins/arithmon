---
feature: Technique machines
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/tm_avalanche.yaml
  - mods/tuxemon/db/item/tm_blossom.yaml
  - tuxemon/core/effects/learn_tm.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  party: rockitten 5, budaye 5
  items: tm_avalanche 2
---

# Technique machines

## Summary

A machine teaches one technique to a monster whose kind has one of its tags. It is gone after one use.

## Behavior

- **B1** In the bag as "TM: Avalanche" (bag.png). After USE only monsters that can learn it can be chosen: Rockitten can, Budaye cannot
  (targets.png).
- **B2** Avalanche is for kinds with the tag calamity, ice or rock, Blossom for plant, healing or bug (who).
- **B3** "It worked!" (used.png). The monster knows the technique, and one machine is gone (use).
- **B4** A monster that knows it already cannot be chosen. If nobody can: "TM: Avalanche cannot be used on any of your Tuxemon right now."
- **B5** A monster with four techniques learns it as the fifth. "It worked!", the machine is gone, then the question of
  `baseline/ui/learn-technique`. It stays gone if the player decides not to learn it (use rockitten 30).

## Assets

- `mods/tuxemon/gfx/items/tm_earth.png`

## Reproduce

```bash
B=baseline/item/tm_avalanche/capture.py
for a in bag "use tm_avalanche rockitten 5" "use tm_avalanche rockitten 30" "use tm_blossom budaye 5" "who tm_avalanche tm_blossom"; do
  baseline/tools/run $B $a
done
```
