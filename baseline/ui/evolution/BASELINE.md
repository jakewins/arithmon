---
feature: Evolution
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - mods/config_monster.yaml
  - tuxemon/event/conditions/check_evolution.py
  - tuxemon/event/actions/evolution.py
  - tuxemon/states/evolution.py
  - tuxemon/states/transition_evolution.py
  - tuxemon/monster/evolution.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  party: rockitten 23, nut 8
---

# Evolution

## Summary

A monster that wins a level and meets the cause of an evolution makes the game ask, on the map, if it may evolve. NO leaves it as it
is until the next level. YES changes it at once, and a scene of eight seconds shows it.

Output `x` is what `capture.py x` prints.

## Behavior

### The question

- **B1** It comes on the map, at once after the battle or the item (battle). It is a page of its own (question.png): "ROCKITTEN is trying to
  evolve into ROCKAT.", six stats as "ARMOUR: 150 -> 150 (0)", "Allow evolution?", YES, NO.
- **B2** The cursor starts at YES. Up and down go around, with the cursor's sound. B and the menu key do nothing (keys).
- **B3** A key held since before the page opened does nothing. A new press counts (held).
- **B4** NO: nothing changes. The same monster is asked again at its next level (no).
- **B5** With two monsters the second question follows the first change (two).

### The change

- **B6** YES changes the monster at once, before the pictures (yes).
- **B7** On black: the old kind stands for 1 s (change-30.png), turns white until 3 s (change-170.png), flickers with the new one each 0.25 s
  until 6 s (change-200.png), and the new one comes out of the white until 8 s (change-390.png).
- **B8** Then "Rockitten evolves into Rockat!" with `sound_confirm` (evolved.png). The music stands still until the end (yes).
- **B9** A key during the change goes to its end (skip).

### What the monster keeps (keep)

- **B10** Its own name, level, experience, tastes, steps, techniques and status. Without a name of its own it has that of
  the new kind.
  Its individual values are drawn again, and training points and Raise Melee are lost (`baseline/mechanic/training-points`).
- **B11** Its health as a number, at most the new maximum: 154 of 170. A fainted monster stays fainted.
- **B12** Its bond, but at least 20 for a first evolution and 40 for a second.
- **B13** The new kind counts as caught in the Tuxepedia.
- **B14** Techniques of the new kind come only at later levels.

### Saving

- **B15** That a monster wants to evolve is not saved. After a load nothing is asked until its next level (save).

## Looks like a fault upstream

- The origin of the monster (caught, gifted, ...) becomes "unknown", so also its factor on the experience (keep).
- The question takes the first path in the list whose other causes hold, also one that needs an item: `baseline/item/lucky_bamboo`,
  `baseline/mechanic/bond`.
- After a load, a monster that had not been answered must win a level again.

## Assets

- `mods/tuxemon/gfx/sprites/battle/rockitten-sheet.png`
- `mods/tuxemon/gfx/sprites/battle/rockat-sheet.png`

## Reproduce

```bash
for a in yes no keys held skip two keep battle save; do
  baseline/tools/run baseline/ui/evolution/capture.py $a
done
```
