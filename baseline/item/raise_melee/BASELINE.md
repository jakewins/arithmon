---
feature: Raise Melee
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/raise_melee.yaml
  - tuxemon/core/effects/change_stat.py
  - tuxemon/event/actions/modify_monster_stats.py
  - tuxemon/formula.py
  - tuxemon/monster/stats.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 20], [budaye, 7]]
  items: {raise_melee: 6}
  scale: 5
---

# Raise Melee

## Summary

In the world it raises a monster's Melee by 5% for good, until the monster evolves.

Output `x` is what `capture.py x` prints; "output" is the run without a word.

## Behavior

- **B1** It adds 5% of the Melee that the monster has now, rounded down: 227 gets 11 and is 238, then 11 more is 249, then 12 more is
  261 (output "added"). Budaye's 95 gets 4 and is 99.
- **B2** The text is "It worked!", one is used up, and the player is back on the map (used.png; output "told").
- **B3** Nothing else changes, also not the health (output).
- **B4** The number that was added stays the same at later levels: 34 at level 20 and at level 25 (output "level up").
- **B5** It is added before the tastes count. With a salty taste (Melee x 1.1), 5% of 331 is 16, and Melee goes from 331 to
  349 (output "salty after"). From source, not observed: monster/stats.py, `calculate`.
- **B6** A save keeps it (output "out of a save").
- **B7** An evolution loses it: Melee is 271 before and 259 after, with nothing added (output `evolve`).
- **B8** From source, not observed: any monster can get it, any number of times, also a fainted one. The player finds one, in the Cotton
  Tunnel (maps/spyder_cotton_tunnel.yaml), and no shop sells it.

## Looks like a fault upstream

B7: the item's text says "Increase Melee by 5%." and nothing warns the player.

## Ours by design

By decision, the raise stays after an evolution (B7), as the number that the item added. The campaign has only one of these items.

## Assets

`upstream/mods/tuxemon/gfx/items/raise_melee.png`

## Reproduce

```bash
baseline/tools/run baseline/item/raise_melee/capture.py
baseline/tools/run baseline/item/raise_melee/capture.py evolve
```
