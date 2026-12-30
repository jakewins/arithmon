---
feature: A wild battle on Route 1
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/encounter/spyder_route1.yaml
  - tuxemon/states/combat_state.py
  - mods/config_combat.yaml
setup:
  map: spyder_route1
  tile: [20, 10]
  party: [[rockitten, 5]]
  seed: 3
---

# A wild battle on Route 1

## Summary

A level 5 Rockitten beats a level 4 Pairagrin with Ram, in two turns. Frames are at 60 a second.

## Behavior

Evidence is the "log" and other lines of the output, unless a screenshot is named.

- **B1** The battle opens with "A wild Pairagrin appeared!". The menu comes 356 frames later.
- **B2** The menu shows FIGHT, TUXEMON, ITEM and RUN, next to "What will Rockitten do?". TUXEMON is grey with one
  tuxemon in the party, and ITEM is grey with an empty bag (menu.png).
- **B3** FIGHT lists the techniques by name. Below, the box shows accuracy, range, power and recharge (fight.png).
- **B4** Each action gives one text: "Rockitten used Ram!", "Pairagrin used Assault!". No text tells the damage.
- **B5** Actions are 180 frames apart, 3 seconds. The health bar moves while the text is there (text-1.png).
- **B6** The rest: "Pairagrin fainted!", 121 frames later "Rockitten gains 48xp", 148 frames later "Red has won!".
- **B7** Experience is 48: a level 4 monster has 64, 64 // 4 = 16, and the table's factor is 3 (output "foe").
- **B8** Rockitten (melee 114) takes 33 with Ram from Pairagrin (armour 62); Pairagrin (melee 103) takes 42 with
  Assault from Rockitten (armour 45).
- **B9** The slower monster acts first: Rockitten 90, Pairagrin 92. See `battle/battle-flow`.
- **B10** Afterwards the player is on the same tile, with the health that is left and the same money. A wild battle
  that is won sets no `battle_last_result` (output "end" and "variables").

## Ours by design

Do not report these: techniques cost Dark Power, which stays spent between battles; RECHARGE in the menu;
and the math problems that fill it. FIGHT shows that cost, and has no recharge in turns.

## Assets

Backdrop, platforms and boxes: `gfx/ui/combat`.

## Reproduce

`baseline/tools/run baseline/battle/wild-route1/capture.py`
