---
feature: Wild encounters while walking in grass, by day and by night
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/random_encounter.py
  - tuxemon/encounter.py
  - tuxemon/event/conditions/char_moved.py
  - tuxemon/time_handler.py
  - mods/tuxemon/db/encounter/spyder_route1.yaml
  - mods/tuxemon/maps/spyder_route1.tmx
setup:
  map: spyder_route1
  tile: [11, 4]
  variables: {}
  party: [[rockitten, 5]]
---

# Wild encounters

## Summary

Each step that ends on a grass tile rolls once. With `random_encounter spyder_route1,11` the chance is 11
in 100. The rates in the table do not change that chance; they only set the share of each species.

## Behavior

`walk`, `hold`, `shares`, `edge` and `battle` are the modes of `capture.py`. In `walk` and `hold` each
roll is upstream's own; the capture only stops the battle from opening, so that the walk goes on.

- **B1** One roll for each step that ends on grass: 8,000 steps gave 8,000 rolls, with single key presses
  and with the key held down (`walk`, `hold`).
- **B2** A step off the grass does not roll, and neither does standing still (`edge`).
- **B3** By day 427 of 4,000 steps met a monster, 10.7% (108, 103, 115, 101 for seeds 1 to 4). By night 443
  of 4,000, 11.1% (107, 99, 117, 120 for seeds 11 to 14). Without walking: 11,084 of 100,000 rolls by day
  (seed 9) and 10,859 of 100,000 by night (seed 10). Formula: 11%.
- **B4** Day, Route 1: Aardorn, Cataspike and Pairagrin, a third each, at levels 2, 3 and 4, a third each.
  100,000 rolls: 3,717, 3,703, 3,664 by species and 3,691, 3,777, 3,616 by level.
- **B5** Night, Route 1: the same three species, a third each, at levels 3, 4 and 5, a third each.
  100,000 rolls: 3,589, 3,619, 3,651 by species and 3,705, 3,554, 3,600 by level.
- **B6** `daytime` is `true` from 06:00 to 17:59 (`shares` at hours 5, 6, 17 and 18).
- **B7** A hit opens a battle with that species at that level, with full HP (`battle`; battle_day.png,
  battle_night.png).
- **B8** From source, not observed: without a second argument the chance is 1 in 100
  (random_encounter.py:80). One tile group on Route 4 is written so.
- **B9** From source, not observed: a zone with no row for the present time never starts a battle
  (encounter.py:138). A party with no monster that can fight does not either (random_encounter.py:66).

## Formula

`uniform(0, 100) <= chance`, then a row by weight `encounter_rate` from the rows whose conditions hold, then
a whole level from `level_range`, both ends included (encounter.py:130-155, `LevelScaler`). The config
factor `encounter_rate_modifier` is 1.0.

## Seen here, but owned by other stories

- Walking against something solid while on grass rolls once for each key press, though the player does
  not move. Holding the key does not roll again (`edge`, at 20,11 and 37,17). What counts as a step is
  STORY-0400.
- The backdrop at night is a dark forest (battle_night.png). That is STORY-0240.

## Assets

- `mods/tuxemon/db/encounter/spyder_*.yaml`; ours are written by `scripts/campaign/generate-monsters.ts`.

## Reproduce

```bash
R="baseline/tools/run baseline/mechanic/random-encounters/capture.py"
$R walk 12 1 1000   # also seeds 2 and 4, and 22 with 11, 12 and 14
$R hold 12 3 1000   # also 22 13
$R shares 12 9 100000; $R shares 22 10 100000
$R edge 12 1; $R battle 12 3; $R battle 22 3
```
