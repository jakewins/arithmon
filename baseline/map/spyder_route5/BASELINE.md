---
feature: Route 5
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route5.tmx
  - mods/tuxemon/db/encounter/spyder_route5.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route5
  tile: [37, 9]
  facing: left
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# Route 5

## Summary

A graveyard inside a fence, between Flower City and Timber Town: rows of gravestones, high grass and a brick road. The people call it a park. Goliath stands at the gate; behind Goliath a nurse heals for free.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png, at night night.png. Standing still: Lexia (26,5) down, Sara (23,8) right, Edith (19,14) down, Cleo (20,5) down, Tryphaena (18,5) down, the nurse (31,2) down, Goliath (35,5) down until beaten. Hunter starts at (6,8) and wanders over the whole route, through grass and road.
- **B2** Walkability: 543 tiles in one part, every step walked, no mismatch, no one-way step. After Goliath is beaten (35,5) is free too, and nothing else changes (`baseline/battle/spyder_route5_goliath`, output `goliath`).
- **B3** Doors (output `press`):

  | From   | Going | To                                     |
  | ------ | ----- | -------------------------------------- |
  | (39,9) | right | spyder_flower_city (0,9), facing right |
  | (4,19) | down  | spyder_timber_town (4,0), facing down  |

- **B4** The nurse, from (30,2), (32,2) or (31,3): "Hey, you look tired. Let me help you feel better!" / "You're all patched up now, just take a load off and rest for a bit." Two monsters with 1 health are full after it, for no money, as often as one likes (output `nurse`). The brick road leads to the tile below the nurse, without grass and without a fight after Goliath.
- **B5** Lexia: "This park is much more salubrious with the Nimrod construction keeping the Flower City riff-raff out." (route5_lexia-1.png). The same each time.
- **B6** Who must be met (worked out from walkability.json): **only Goliath**, in both directions. On the brick road also Edith at (19,15), if the player goes the lower way; the upper way passes Cleo and Tryphaena. Three steps through the grass behind Edith avoid all of them. Hunter fights only when spoken to.
- **B7** Wild monsters come in the high grass only, about one for each 9 steps in it (output `grass`, 167 in 1,498 steps):

  | Time  | Monster | Share | Levels   |
  | ----- | ------- | ----- | -------- |
  | Day   | Foofle  | 43%   | 19 to 23 |
  | Day   | Vamporm | 43%   | 16 to 20 |
  | Day   | Dracune | 14%   | 18 to 22 |
  | Night | Anoleaf | 75%   | 18 to 22 |
  | Night | Gectile | 25%   | 22 to 26 |

- **B8** Music `music_the_wild_places`, by day and night, and again after a battle. Environment `grass`, at night `night_grass` with a dark battle picture (wild.png).

## Every event of the map

| Event                                                                             | Fact                                    |
| --------------------------------------------------------------------------------- | --------------------------------------- |
| Teleport to Timber Town, to Flower City                                           | B3                                      |
| encounter 3 (17)                                                                  | B7                                      |
| Create Granny, Sara, Edith, Hunter, Cleo, Tryphaena, Nurse, Goliath               | B1                                      |
| Talk Granny; Talk Nurse                                                           | B5; B4                                  |
| Stop! - Goliath; Talk (2 each) and Post Talk Sara, Edith, Cleo, Tryphaena, Hunter | `baseline/battle/spyder_route5_goliath` |
| Play Music, Environment Day, Environment Night                                    | B8                                      |

Hunter has one Talk event; the others have one for speaking and one for the sight.

## Looks like a fault upstream

- **The game crashed after Dracune was beaten** while Rockitten still had its Lifeleech (output `wild` by day, twice of two): `RecursionError`. The giver has fainted, so the status is cleared, and clearing it calls the same effect again (`tuxemon/core/effects/lifeleech.py`, last lines, and `tuxemon/monster/status.py` `clear_status`). Our code frees the monster instead (`src/game/combat/statusHandler.ts`; read, not run).

## Assets

- `mods/tuxemon/maps/spyder_route5.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_route5 --verify
R="baseline/tools/run baseline/map/spyder_route5/capture.py"
$R map; $R night; $R press; $R talk spyder_route5_lexia; $R nurse
$R grass 13,8 rl; $R grass 13,8 rl night; $R wild 13,8 rl; $R wild 13,8 rl night
```
