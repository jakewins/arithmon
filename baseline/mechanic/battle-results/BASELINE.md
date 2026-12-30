---
feature: What the game remembers about trainer battles
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/entity/battle.py
  - tuxemon/battle.py
  - tuxemon/combat/utils.py
  - tuxemon/event/conditions/battle_outcome.py
  - tuxemon/event/conditions/battle_outcome_count.py
setup:
  map: spyder_paper_town
  tile: [25, 9]
  variables: {}
  party: [[rockitten, 30]]
---

# Battle results

## Summary

The player keeps a list with one entry for each trainer battle. `battle_outcome` asks if a result ever
happened. `battle_outcome_count` asks how many times it happened. A later loss does not undo a win.

The script fights `spyder_route2_graf` three times: win, loss, win. "Output" is what it prints.

## Behavior

- **B1** Before the first battle the list is empty. `is battle_outcome player,won,<npc>` is false (output
  "before").
- **B2** After a win, `won` is true and `lost` is false (output "after a win").
- **B3** After a win and then a loss to the same trainer, `won` and `lost` are both true (output "after a
  loss").
- **B4** `is battle_outcome_count player,won,<npc>,N` is true if there were N wins or more. With one win it
  is true for 0 and 1 and false for 2. After the second win it is true for 2 (output, all blocks).
- **B5** `not battle_outcome_count player,won,<npc>,2` is true until the second win (output).
- **B6** A win against one trainer does not count for another (output, `spyder_route2_marion`).
- **B7** `won`, `lost` and `draw` are the only results. Any other word, such as `fled`, is false and logs an
  error (output "errors").
- **B8** The last battle is also in variables. After a win: `battle_last_result` is `won`,
  `battle_last_winner` is `player`, `battle_last_loser` and `battle_last_trainer` are the trainer. After a
  loss: `lost`, the trainer, `player`, the trainer (output).
- **B9** The save has each battle, oldest first, with fighter, opponent, outcome, location, turns and time
  (output "saved").
- **B10** Running away or forfeiting adds nothing to the list. From source, not observed:
  tuxemon/core/effects/run.py:69-79, tuxemon/core/effects/forfeit.py:42-55. FORFEIT is grey in this battle.
- **B11** Wild battles add nothing to the list. From source, not observed: tuxemon/combat/utils.py:174, 214.

## Assets

None.

## Reproduce

```bash
baseline/tools/run baseline/mechanic/battle-results/capture.py
```
