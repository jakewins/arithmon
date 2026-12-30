---
feature: The picture behind a battle
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/environment
  - tuxemon/environment.py
  - tuxemon/event/actions/set_environment.py
  - tuxemon/event/actions/random_encounter.py
  - tuxemon/event/actions/start_battle.py
setup:
  map: spyder_downstairs
  tile: [4, 5]
  party: [rockitten L30]
---

# Battle backgrounds

## Summary

The action `set_environment` says what the next battle looks like: the background and the two islands under the monsters.
Wild battles and trainer battles use it alike. It stays until another map or the clock changes it.

"Output `each cave`" is what `capture.py each cave` prints, and so on.

## Behavior

- **B1** The campaign uses eight. Each has its picture, `<name>.png` (outputs `each`):

  | Environment | Background, below `gfx/ui/combat/` | Islands, below `gfx/ui/island_sheet/` |
  |---|---|---|
  | grass | grass_background.png | grass_island_sheet.png |
  | night_grass | night_grass_background.png | night_grass_island_sheet.png |
  | sand | sand_background.png | sand_island_sheet.png |
  | night_sand | night_sand_background.png | sand_island_sheet.png |
  | ocean | ocean_background.png | water_island_sheet.png |
  | night_ocean | night_ocean_background.png | water_island_sheet.png |
  | cave | cave_background.png | cave_island_sheet.png |
  | interior | battle_interior.png | cobble_island_sheet.png |

- **B2** All eight have the same music: `music_battle_loop` in battle, `music_win_battle_boss` after a win and
  `music_gameover` after a loss (the last two by the data; for grass see `baseline/mechanic/music`, B7 and B8).
- **B3** A battle from the grass of Route 1: at noon and at 18:00 `grass`, at midnight `night_grass` (route1-12.png,
  route1-18.png, route1-0.png). So dusk looks like day.
- **B4** Roddick on Route 2: `grass` at noon, `night_grass` at 23:00 (roddick-12.png, roddick-23.png).
- **B5** The blue tint of the night does not cover the battle. The night pictures are dark by themselves.
- **B6** If 20:00 passes during a battle, its picture stays as it is (night-falls.png). The next battle is a night one
  (output `kept`).
- **B7** A map that sets nothing keeps what the last map set (output `kept`): the café in Cotton Town after the town at
  night is `night_grass`, and Brideswood after a cave is `cave`.

## Which map sets what

Read in the map files; the runs saw Routes 1, 2, 3, B and E, Cotton Town, the tunnel and the Dragon's Cave.

| Environment | Maps |
|---|---|
| grass by day, night_grass by night | Paper, Cotton, Leather, Timber, Candy Town, Flower City, City Park, Dryad's Grove, Routes 1, 2, 4, 5, 6, A, B, E, the tunnel |
| sand, night_sand | Route 3 |
| ocean, night_ocean | Route C, and everywhere while the player swims |
| cave | cotton_tunnel, dragonscave, tunnel_below |
| interior | candy_hospital1 to 3, datacenter, dojo1 to 4, leather_gym, the mansion's three, the Nimrod tower's four, omnichannel1 to 4, radiotower, scoop1 to 4, timber_walledgarden1 and 2, wayfarer_inn1 and 2 |
| nothing, but there are battles | cotton_cafe, greenwash, greenwash_greenhouse, greenwash_level2 |

## Looks like a fault upstream

- **The tunnel (`spyder_tunnel`) has day and night swapped**: `night_grass` at noon, `grass` at 23:00 (output `evening`).
- **Routes B and E have a gap.** Between 18:00 and 20:00 and between 4:00 and 6:00 they set nothing, so the picture of the
  last map stays, even a cave (output `evening`).
- **Without any environment no battle starts.** That is so when a game begins on one of the four maps in the last row, and by
  reading also after loading a save there. Cayden in the café then says at once that picking the fight was a mistake, though
  nobody fought (output `none`).

## Assets

- `gfx/ui/combat/<background>` and `gfx/ui/island_sheet/<islands>` of the table in B1.

## Reproduce

```bash
R="baseline/tools/run baseline/ui/battle-backgrounds/capture.py"
for e in grass night_grass sand night_sand ocean night_ocean cave interior; do $R each $e; done
for h in 0 12 18; do $R clock $h; done
for h in 12 23; do $R trainer $h; done
$R kept; $R evening; $R none
```
