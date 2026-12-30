---
feature: Wild encounters while walking in grass, by day and by night
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/random_encounter.py
  - tuxemon/encounter.py
  - tuxemon/event/conditions/char_moved.py
  - tuxemon/event/conditions/check_char_parameter.py
  - tuxemon/client.py
  - tuxemon/time_handler.py
  - mods/tuxemon/db/encounter/spyder_route1.yaml
  - mods/tuxemon/maps/spyder_route1.tmx
  - mods/tuxemon/maps/spyder_mansion_top.tmx
setup:
  map: spyder_route1
  tile: [11, 4]
  variables: {}
  party: [[rockitten, 5]]
---

# Wild encounters

## Summary

There are two kinds of zone, told apart by the conditions of the event. Grass (`is char_moved player`) rolls
once for each step. Dungeons (`is check_char_parameter player,moving,1`) roll on every update while the
player moves, 16 times in a walked step, so their 0.6 in 100 is about 9 in 100 for a step.

In grass, each step that ends on a grass tile rolls once. With `random_encounter spyder_route1,11` the chance is 11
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

### Zones that roll while the player moves

Cotton_tunnel, datacenter, dragonscave, mansion_basement, mansion_top, omnichannel1 to 4 and tunnel_below,
and swimming (spyder.yaml), use `is check_char_parameter player,moving,1`. The `zone` mode holds a key in
upstream's own main loop, with the map's other events removed so that no trainer or door ends the walk.
"Steps met" are the steps with at least one hit, because a real battle ends the step's rolls.

| map | hour, seed | pace | screen fps | steps | rolls in a step | steps met | share |
|---|---|---|---|---|---|---|---|
| mansion_top | 12, 1 | walk | 60 | 4,000 | 16 | 383 | 9.6% |
| mansion_top | 22, 7 | walk | 60 | 4,000 | 16 | 381 | 9.5% |
| mansion_basement | 12, 2 | walk | 60 | 4,000 | 16 | 352 | 8.8% |
| dragonscave | 12, 6 | walk | 60 | 4,000 | 16 | 373 | 9.3% |
| mansion_top | 12, 3 | walk | 30 | 2,000 | 16 | 186 | 9.3% |
| mansion_top | 12, 4 | walk | 144 | 2,000 | 16 | 180 | 9.0% |
| mansion_top | 12, 5 | run | 60 | 4,000 | 9 | 205 | 5.1% |
| mansion_top | 12, 8 | run | 144 | 2,000 | 9 | 112 | 5.6% |

- **B10** 16 rolls in a walked step. The four walks at 60 fps met a monster in 1,489 of 16,000 steps, 9.3%;
  the formula gives 1 - 0.994^16 = 9.2%. When the player turns round, one step counts 1 and the next 31,
  because of when `tile_pos` changes; the total is the same.
- **B11** The frame rate of the screen changes nothing. The main loop updates in fixed steps of 1/60 s
  (client.py:113, `fps` in the config), however often it draws.
- **B12** Running does change it: a run step is shorter, 9 rolls, about 5% (formula 5.3%).
- **B13** The chance does not depend on the tile: the whole map is the zone.

## Formula

`uniform(0, 100) <= chance`, then a row by weight `encounter_rate` from the rows whose conditions hold, then
a whole level from `level_range`, both ends included (encounter.py:130-155, `LevelScaler`). The config
factor `encounter_rate_modifier` is 1.0.

For a zone that rolls while the player moves, the chance in a step is `1 - (1 - chance/100)^n`. Walking has
n = 60 updates/s / 3.75 tiles/s = 16; running has 60 / 7.35, rounded up to 9.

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
$R zone 12 1 4000 spyder_mansion_top walk 60   # and the other rows of the table
$R edge 12 1; $R battle 12 3; $R battle 22 3
```
