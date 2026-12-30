---
feature: Free healing in the café
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_cafe.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_cafe
  tile: [3, 9]
  variables: visitedcottoncafe yes
  party: [rockitten L5, nut L5], rockitten at 3 HP
---

# Healing in the café

## Summary

After the talk the barmaid heals the party for free, and the café becomes the place to wake after a defeat. "Output `yes`" is what `capture.py yes` prints.

## Behavior

- **B1** She is spoken to from (0,6), facing up, over the counter tile (0,5). Before the talk nothing happens there (output `early`).
- **B2** The first time (first-ask-1.png to first-ask-4.png):
  1. "We call ourselves Team Bazaar. Maybe that's a little pretentious."
  2. "We're a group of rogues and scoundrels who like to get together to drink coffee, discuss philosophy and defy our corporate overlords!"
  3. "We try to look out for each other. For example, unlike the Cathedral we don't charge for you to heal your tuxemon!"
  4. "Would you like me to heal them now?", with YES and NO, the mark on YES
- **B3** Later: "Welcome back. Shall I chuck your tuxemon in the healing unit?", with YES and NO. This comes also when the first answer was NO.
- **B4** YES: the party has full HP and no status at once. "Okay! Just give me a second and I'll heal your Tuxemon!"; she turns up, `coinecho` after a second, she turns down; "Well, it
  looks like your Tuxemon are all better now!", "Have a wonderful day!"
- **B5** No money is taken.
- **B6** YES stores spyder_cotton_cafe (1,10) as the place after a defeat. NO does not.
- **B7** NO: no further word, nothing changes.

## Every branch

Talk Barmaid (1st) B2; Talk Barmaid B3; Heal Tuxemon B4 to B6.

## Assets

- Sound `coinecho`.

## Reproduce

```bash
for s in yes no early; do baseline/tools/run baseline/event/heal-at-the-cafe/capture.py $s; done
```
