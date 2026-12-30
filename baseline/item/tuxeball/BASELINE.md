---
feature: Tuxeball and the seven other balls of the campaign
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/tuxeball.yaml
  - mods/capture_devices.yaml
  - mods/config_capture.yaml
  - tuxemon/core/effects/capture.py
  - tuxemon/formula.py
  - tuxemon/states/combat_state.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 30]]
  items: {tuxeball: 40}
  scale: 5
---

# Tuxeball

## Summary

The player throws a ball at a wild monster. It shakes up to four times. Low HP, a bad status and a better
ball raise the chance.

## Behavior

"catch output", "full output" and so on are what `capture.py` prints with that argument.

- **B1** A ball needs no target: it is thrown when chosen in the bag. The text is "Red used Tuxeball!" and
  "Attempting capture..." (catch output "log"; throw.png, shake.png).
- **B2** A throw that fails uses up the ball, and the enemy attacks (catch output "8 failed throws").
- **B3** The text depends on the shake at which it fails. 1: "Capture failed immediately.", 2: "The capture
  failed." (catch output "failures"). 3: "Not this time! The capture failed.", 4: "So close! But the capture
  failed." From source, not observed: base.po:2092-2102.
- **B4** On success the text is "Gotcha!" and "Budaye has joined the team!". The battle ends there: no
  experience, no money, no text about winning, and `battle_last_result` is not set (catch output "log",
  "party", "battle_last_result"; after.png).
- **B5** The monster joins at the end of the party with the HP it had (catch output "party").
- **B6** With six monsters the text is "Budaye has been put in the kennel!" and it goes there (full output).
- **B7** Against a trainer the bag does not list the balls (trainer output; trainer.png).
- **B8** Nor against a wild monster of the species group `threat` (threat output, with agnsher).
- **B9** Share of 4000 throws that catch, by upstream's own code (rates output, seed 1). By day unless noted:

  | Ball | Monster | HP | Status | Caught |
  |---|---|---|---|---|
  | Tuxeball | budaye | full | none | 0.338 |
  | Tuxeball | budaye | 1/4 | none | 0.829 |
  | Noble | budaye | full | none | 0.409 |
  | Noble | budaye | 1/4 | none | 0.969 |
  | Lavish | budaye | full | none | 0.497 |
  | Grand | budaye | full | none | 0.581 |
  | Majestic | budaye | full | none | 0.672 |
  | Lavish, Grand, Majestic | budaye | 1/4 | none | 1.000 |
  | Candy | budaye | full | none | 0.337 |
  | Diurnal, day | budaye | full | none | 0.103 |
  | Diurnal, night | budaye | full | none | 0.067 |
  | Nocturnal, day | budaye | full | none | 0.063 |
  | Nocturnal, night | budaye | full | none | 0.094 |
  | Tuxeball | nut | full | none | 0.493 |
  | Tuxeball | nut | 1 HP | none | 0.982 |
  | Tuxeball | budaye | full | poison | 0.414 |
  | Tuxeball | budaye | full | noddingoff | 0.396 |
  | Tuxeball | budaye | full | focused (good) | 0.338 |

- **B10** Diurnal and Nocturnal are worse than a Tuxeball even at their own time of day. The bonus of 1.5 for a
  match is always multiplied by the malus of 0.2 (formula.py:521-526), so the factors are 0.3 and 0.2.
- **B11** Catching with a Candy Tuxeball stops the game with "property 'level' of 'Monster' object has no
  setter" (candy output). Its description says "Captures Tuxemon and increases its level (+1) upon capture."

## Assets

Under upstream/mods/tuxemon/: gfx/items/tuxeball*.png. public/assets/ui has our copy of tuxeball.png.

## Reproduce

```bash
for part in catch full trainer "threat agnsher" candy "rates 12" "rates 23"; do
  baseline/tools/run baseline/item/tuxeball/capture.py $part
done
```
