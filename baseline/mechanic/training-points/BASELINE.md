---
feature: Training points
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/combat/reward_system.py
  - tuxemon/monster/stats.py
  - tuxemon/monster/monster.py
  - tuxemon/entity/daycare.py
  - mods/config_monster.yaml
setup:
  party: [[rockitten, 30]]
---

# Training points

## Summary

A monster that beats a better one gets a little better itself: one point in each stat where the loser's was higher. A point is worth 1 at
level 100, and less before. No page shows the points, and another kind starts at 0.

In the numbers below the individual values are 0 and there are no tastes, if nothing else is told. The order is armour, dodge, health,
melee, ranged, speed.

## Behavior

### Who gets them

- **B1** Rockitten 30 (148, 296, 185, 296, 148, 259) beats Budaye 30 (222, 222, 148, 222, 222, 296): one point each in armour, ranged and
  speed (`gain`). How much higher does not matter.
- **B2** Each monster that fell counts: two Budaye give 2, 2 and 2, and a Cardiling 5, lower in all, gives none (`sides`).
- **B3** Everyone who hurt the loser and still stands gets them, each by its own stats, not a share: of two hitters Rockitten 20 gets 4 and
  Nut 20 gets 5 from Grintot 25 (`share`).
- **B4** One that only watched gets none, and so does one that hit and fell (`share`).
- **B5** No points for catching a monster (`caught`) or running away (`run`), also after a hit.
- **B6** The monsters of trainers and wild ones start at 0 and get none, also when they win (`sides`).
- **B7** The daycare gives experience and no points: 1250 experience, and the same points (`daycare`). A monster that is born there starts at
  0 (from source, not observed: entity/daycare.py, `produce_newborn`).

### What they are worth

- **B8** The stat is `base * (level + 7) + individual value + int(points * (level / 100)) + what items added`, and then the tastes. With 10, 20,
  30, 40, 50, 60 points Rockitten 50 has 233, 466, 300, 476, 253, 429. With 23 from Raise Melee and the tastes salty and flakey it has 233, 466,
  300, 549, 228, 429 (`lasting`).
- **B9** What a number of points is worth (`limits`):

  | Level | 1   | 2   | 7   | 50  | 100 | 149 | 150 |
  | ----- | --- | --- | --- | --- | --- | --- | --- |
  | 1     | 0   | 0   | 0   | 0   | 1   | 1   | 1   |
  | 7     | 0   | 0   | 0   | 3   | 7   | 10  | 10  |
  | 29    | 0   | 0   | 2   | 14  | 28  | 43  | 43  |
  | 50    | 0   | 1   | 3   | 25  | 50  | 74  | 75  |
  | 57    | 0   | 1   | 3   | 28  | 56  | 84  | 85  |
  | 58    | 0   | 1   | 4   | 28  | 57  | 86  | 87  |
  | 99    | 0   | 1   | 6   | 49  | 99  | 147 | 148 |
  | 100   | 1   | 2   | 7   | 50  | 100 | 149 | 150 |

- **B10** At most 150 in one stat and 300 in all. At 298 and against a foe that is higher in all, only the first two in the order get one:
  armour and dodge (`limits`).
- **B11** They come before the experience of the same win, and the stats change at once. With 4 in each at level 20, 1 experience before level 21,
  and a win against Budaye 25, the page of the new level goes from 109, 216, 135, 216, 109, 190 to 113, 224, 140, 224, 113, 197 (`level`).
- **B12** The health does not rise with them: 135 of 135 becomes 135 of 140 (`level`), 165 stays 165 (`gain`).

### What keeps them

- **B13** Kept: Raise Melee and another taste (`lasting`), a new level (`level`), a stay in the daycare (`daycare`), a save (`save`).
- **B14** Lost: an evolution (`evolve`), a morph that the dojo undoes (`dojo`), a trade, as another monster comes (`trade`).
- **B15** A save without points loads with 0. With more than 300 in all, each is made smaller by the same share: six times 200 or 100 becomes six
  times 50 (`save`).
- **B16** No page shows them, also not the monster's own (page.png). In the source only the rewards, the stats and the save read them.

## Looks like a fault upstream

- B14: an evolution makes the stats lower by what the points were worth. Its page shows the lower numbers, but not why.
- An evolution also draws new individual values (`evolve`: 12, 9, 15, 11, 6, 4 become 11, 1, 6, 1, 2, 13). The first capture of
  `baseline/ui/evolution` said that they stay. That was the capture's own fault: both monsters were drawn from the same seed.

## Assets

None.

## Reproduce

```bash
for a in gain sides share caught run level limits lasting evolve dojo trade daycare save page; do
  baseline/tools/run baseline/mechanic/training-points/capture.py $a
done
```
