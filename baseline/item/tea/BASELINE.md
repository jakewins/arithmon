---
feature: Tea, Mystery Tea and Imperial Tea
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/tea.yaml
  - mods/tuxemon/db/item/mystery_tea.yaml
  - mods/tuxemon/db/item/imperial_tea.yaml
  - tuxemon/core/effects/gain_xp.py
  - tuxemon/event/actions/give_experience.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 5], [nut, 8], [budaye, 20]]
  items: {tea: 5, mystery_tea: 3, imperial_tea: 3, potion: 1}
  scale: 5
---

# Tea, Mystery Tea and Imperial Tea

## Summary

In the world a tea gives a monster experience: 125, 500 or 3,000.

"Output" is what `capture.py` prints.

## Behavior

- **B1** The bag's texts are "Adds 125 to a monster's XP.", "Adds 500 to a monster's XP." and "Adds 3,000 to a monster's XP.". From
  source, not observed: l18n/en_US/LC_MESSAGES/base.po.
- **B2** Without a new level nothing is said: the player is back on the map, Budaye has 8,125 instead of 8,000, and one tea is used
  up (output).
- **B3** With a new level the summary of the battles opens on the map: name, levels, six stats, OK (level-up.png). There is no "It worked!"
  (output "screens").
- **B4** As after a battle, what is over the new level is lost: Rockitten had 125, gets 125 and has 216, level 6. Budaye gets 3,000 on
  top of 8,125 and has 10,648, level 22 (output).
- **B5** A level gives no health: 75 of 75 becomes 75 of 80 (output).
- **B6** After the summary comes the question which technique to forget, if the monster knows five, and then the question of the
  evolution: Nut from level 8 to 10 gets both (output).
- **B7** A fainted monster can drink it, and stays fainted (output "allowed when fainted").
- **B8** In a battle no tea is in the bag (output of `capture.py battle`: only the potion).
- **B9** From source, not observed: the campaign has Tea on Route A, in the mansion's basement and from Eliane in Candy Town, one Mystery Tea from Lucy in
  the mansion and one Imperial Tea in the Cotton Tunnel. No shop sells them.

## Assets

`upstream/mods/tuxemon/gfx/items/{tea,mystery_tea,imperial_tea}.png`

## Reproduce

```bash
baseline/tools/run baseline/item/tea/capture.py
baseline/tools/run baseline/item/tea/capture.py battle
```
