---
feature: Lucky Bamboo and the other items for an evolution
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/lucky_bamboo.yaml
  - mods/tuxemon/db/item/pyramidion.yaml
  - mods/tuxemon/db/item/peace_lily.yaml
  - tuxemon/item/effects/evolve.py
  - tuxemon/monster/evolution.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  party: rockitten 30, budaye 5, memnomnom 5
  items: lucky_bamboo 2
---

# Lucky Bamboo and the other items for an evolution

## Summary

Used from the bag on a monster that needs it, the item brings up the question of `baseline/ui/evolution`, at any level.

## Behavior

- **B1** In the bag (bag.png): USE, then the party, where only monsters with a path for this item can be chosen (targets.png). Budaye at
  level 5 can, Rockitten cannot.
- **B2** If nobody can take it: "Lucky Bamboo cannot be used on any of your Tuxemon right now." (none.png)
- **B3** After the choice the question comes at once, without "It worked!" (question.png). YES gives Bamboon.
- **B4** The item is gone as soon as it is used, also after a NO (use ... no).
- **B5** Pyramidion on Memnomnom draws one of two kinds: Mauai 107, Pyraminx 93 of 200 (shares). Peace Lily on Budaye: always Frondly.

## Looks like a fault upstream

- The draw of B5 only decides that the monster waits. The question then takes the first path in the list, whatever the item was: Peace Lily
  gives Bamboon and not Frondly, Pyramidion gives Miaownolith (Memnomnom) and Knightsand (Pawsand, meant is Rooksand).
- A NO uses up the item (B4).

## Assets

- `mods/tuxemon/gfx/items/lucky_bamboo.png`

## Reproduce

```bash
B=baseline/item/lucky_bamboo/capture.py
for a in bag "bag none" "use lucky_bamboo budaye 5 yes" "use lucky_bamboo budaye 5 no" "use peace_lily budaye 5 yes" \
  "use pyramidion memnomnom 5 yes" "use pyramidion pawsand 5 yes" "shares pyramidion memnomnom" "shares peace_lily budaye"; do
  baseline/tools/run $B $a
done
```
