---
feature: Potion and the other items that heal
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/potion.yaml
  - tuxemon/core/effects/heal.py
  - tuxemon/core/effects/restore.py
  - tuxemon/core/conditions/has_status.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 100], [budaye, 20]]
  items: {potion: 9, super_potion: 9, mega_potion: 9, imperial_potion: 9, cureall: 9, restoration: 9}
  scale: 5
---

# Potion and the other healing items

## Summary

Potions give a fixed number of HP, never above the maximum. Restoration removes a status. Cureall does both.

## Behavior

"Output" is what `capture.py` prints, "battle output" is from the run with `battle`.

- **B1** From 1 HP of 550 (output, first six lines):

  | Item | HP after |
  |---|---|
  | Potion | 51 (+50) |
  | Super Potion | 101 (+100) |
  | Mega Potion | 201 (+200) |
  | Imperial Potion | 501 (+500) |
  | Cureall | 550 (full) |
  | Restoration | 1 (none) |

- **B2** Healing stops at the maximum: 545 of 550 goes to 550 (output).
- **B3** At full HP all six are refused and none is used up, also if the monster has a status (output).
- **B4** With 0 HP a potion is refused (output). The other five have the same condition. From source, not
  observed: db/item/{super_potion,mega_potion,imperial_potion,cureall,restoration}.yaml.
- **B5** Restoration and Cureall remove a status, bad (poison) or good (focused, tried with Restoration).
  Potion leaves it (output).
- **B6** Restoration on a hurt monster without a status is allowed, does nothing and is used up; the text is
  "It worked!" (output). This looks like a bug: its data asks for a status, but the test in
  conditions/has_status.py:47 is always true.
- **B7** A potion on a monster with festering heals nothing and is used up. In the world the text is "It
  failed!" (output), in a battle "The healing fails. The wound festers." (battle output "festering").
- **B8** Each use takes one from the bag (output "used up").
- **B9** In a battle the text is "Red used Potion!" and "It worked!". The use is the player's turn: the enemy
  attacks after it (battle output "log"; battle_after.png).
- **B10** In a battle a monster on the bench can be healed: 1 HP to 51 (battle output "on the bench").
- **B11** Prices are 50, 100, 400, 1000, 1500 and 700, in the order of the table. From source, not observed:
  `cost` in db/item/*.yaml.

## Assets

Under upstream/mods/tuxemon/: gfx/items/{potion,super_potion,mega_potion,imperial_potion,cureall,restoration}.png.

## Reproduce

```bash
baseline/tools/run baseline/item/potion/capture.py
baseline/tools/run baseline/item/potion/capture.py battle
```
