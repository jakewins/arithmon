---
feature: Rockitten to Rockat
kind: monster
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/monster/rockitten.yaml
  - mods/tuxemon/db/monster/cataspike.yaml
  - mods/tuxemon/db/monster/nut.yaml
  - tuxemon/monster/evolution.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  party: rockitten 21
---

# Rockitten to Rockat

## Summary

When monsters that evolve by level alone are asked. The page itself: `baseline/ui/evolution`.

## Behavior

- **B1** Rockitten: not at 22 or 23. At 24 it is asked, and after each NO again at 25, 26 and 27 (levels).
- **B2** After a YES the Rockat is not asked at 25 (levels).
- **B3** Cataspike is asked at 9 for Puparmor, Nut at 9 for Bolt (path).
- **B4** A monster far past its level, a Cataspike of 20, is asked at 21 (path).
- **B5** A Puparmor learns Perfect Cut at 10, a Bolt Muddle at 10: a technique of the new kind on top of the old ones (path).

## Reproduce

```bash
B=baseline/monster/rockitten-to-rockat/capture.py
for a in levels "path cataspike 8" "path cataspike 20" "path nut 8"; do baseline/tools/run $B $a; done
```
