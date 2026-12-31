---
feature: Boost Ranged
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/boost_ranged.yaml
  - tuxemon/core/effects/buff.py
  - tuxemon/monster/monster.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 40], [budaye, 20]]
  items: {boost_ranged: 3, potion: 1}
  scale: 5
---

# Boost Ranged

## Summary

An item for battles. The game says that it worked and takes it away, but nothing gets stronger.

Output `x` is what `capture.py x` prints.

## Behavior

- **B1** The bag's text is "For the rest of the combat, increase Ranged by 20%." (bag.png).
- **B2** In a battle it can be used on each monster of the party, also one that already had it or is on the bench (output "used on").
- **B3** The text is "Red used Boost Ranged!" and "It worked!". It is the player's turn: the enemy attacks after it (output "log").
- **B4** Each use takes one from the bag (output "items").
- **B5** **Nothing changes.** Rockitten's Ranged is 194 before and after, and its Fire Ball does 429 on average before and after one,
  two and three uses (output "before", "used on"). "In battle" falls from 194 to 97 because the enemy's Static Field left Rockitten exhausted (output "log").
- **B6** The 20% (38) are written on the item itself (output "the item's own"). From source, not observed: they count
  only for an item that the monster holds (monster.py:575), and this one cannot be held (output "holdable False").
- **B7** In the world: "Boost Ranged cannot be used here!", and it is not used up (output `world`).
- **B8** From source, not observed: the campaign has one, on the ground of Route 4 at (2,3) (`baseline/map/spyder_route4` B6). No shop sells it.

## Looks like a fault upstream

B5: the text promises 20%, and the item does nothing.

## Ours by design

By decision, the item does what its text says (B5): the monster that got it has 20% more Ranged, rounded down, until the battle ends. It keeps
this when it goes back and comes in again, no other monster has it, and it is not saved. A second one adds nothing.

## Assets

`upstream/mods/tuxemon/gfx/items/boost_ranged.png`

## Reproduce

```bash
baseline/tools/run baseline/item/boost_ranged/capture.py
baseline/tools/run baseline/item/boost_ranged/capture.py world
```
