---
feature: A fifth technique
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - tuxemon/event/conditions/check_max_tech.py
  - tuxemon/event/actions/get_pending_moves.py
  - tuxemon/event/actions/remove_tech.py
  - tuxemon/states/monster_moves.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  party: nut 9
---

# A fifth technique

## Summary

A monster can learn a fifth technique. The game then asks which one it forgets, until it knows four.

Output `x` is what `capture.py x` prints.

## Behavior

- **B1** Nut learns Muddle at level 10, on top of four others. The game says on two pages "Tuxemon has too many techniques." and "Which
  technique do you want to delete?" (question.png)
- **B2** Then the page with its five techniques opens, with the cursor on the first (page.png).
- **B3** Up and down go around. B, the menu key, left and right do nothing: there is no way out without a choice (keys).
- **B4** An old one: "Static Field replaced with Muddle." (told-old.png). It is gone (old).
- **B5** The last one, which is the new one: "Decided not to learn Muddle." (told-new.png) (new).
- **B6** No question comes after the choice. Six presses of A in a row drop Bullet, the first in the list (keys).
- **B7** A held key does nothing more than its first press (held).
- **B8** In a battle the question comes at the next battle menu, else on the map (battle).
- **B9** The question comes before that of an evolution (old).
- **B10** With six techniques it comes twice (six).
- **B11** A save keeps all five, and after the load the question comes (save).

## Looks like a fault upstream

- With two such monsters both pages open on top of each other, and both answers count for the last monster. Then it asks again (two).

## Reproduce

```bash
for a in old new keys held battle two six save; do
  baseline/tools/run baseline/ui/learn-technique/capture.py $a
done
```
