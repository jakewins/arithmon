---
feature: The Walled Garden, first room
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_walledgarden1.tmx
setup:
  map: spyder_timber_walledgarden1
  tile: [8, 10]
  variables: driver default (`POST_INTRO`), kernelquest done, datacenterbillie yes; the item `gold_pass`
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The Walled Garden, first room

## Summary

A rich club behind the doorman of Timber Town, 16x12 tiles, with six trainers of level 45 to 55. One of two, Ford or Vanderbilt, must be fought to go on.

## Behavior

- **B1** Look: map.png. Music `music_cathedral_theme`, background `interior`.
- **B2** Walkability: 110 tiles, every step walked, no mismatch, no one-way step.
- **B3** Doors. (7,2) back from the second room was walked (`baseline/event/billies-last-words`), the others are from source, not observed (`spyder_timber_walledgarden1.tmx`):

  | Exit           | Going | Leads to                                                                               |
  | -------------- | ----- | -------------------------------------------------------------------------------------- |
  | (7,11), (8,11) | down  | `spyder_timber_town` (31,8), (32,8)                                                    |
  | (7,2), (8,2)   | up    | `spyder_timber_walledgarden2` (7,19), (8,19)                                           |
  | (2,2), (13,2)  | up    | `spyder_timber_walledgarden2` (2,19), (13,19): two small bedrooms with nothing in them |

- **B4** Trainers, by sight, once. They stay, and say their last words when spoken to (outputs `win`, `press beaten`):

  | Trainer    | Stands      | Sight                | Monsters                                                                                                                                                                                     | Money | Before / after                                                                                                           |
  | ---------- | ----------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------ |
  | Ford       | (5,6) down  | (5..6,8), (5..6,4)   | Drashimi (starfall, ice_claw, chill_mist, frostbite), Mingdyn (gold_digger, energy_claws, arcane_eye, supernova), Firomenis (sunburst, magma, arcane_eye, battery_acid), all 50              | 1500  | "Did you hear about the big earthquake in ocean?" / "There was a tsunami alert!"                                         |
  | Vanderbilt | (10,6) down | (9..10,8), (9..10,4) | Angesnow (fiery, sudden_glow, icicle_spear, snowstorm), Cowpignon (radiance, phantasmal_force, splinter, mind_explosion), Narcileaf (sleeping_powder, fester, blossom, flower_armor), all 50 | 1500  | "People have justifications for hurting others, but they are rarely good justifications." / "What's your justification?" |
  | Girard     | (2,9) up    | (4,9..11)            | Tigrock (fume, strike, energy_field, shuriken), Anu (meltdown, breath, dreamwalk, undertaker), Komoduel (chameleon, wall_fire, fire_shield, energy_claws), all 50                            | 1500  | "Why not go back to them and tell them you changed your mind?" / "Who popped up in your mind?"                           |
  | Astor      | (13,9) up   | (11,9..11)           | Araignee (perfect_cut, meltdown, insanity, needle), Spighter (whirlwind, phantasmal_force, poison_courtship, stonehenge), Selket (take_cover, quicksand, fester, avalanche), all 50          | 1500  | "What should you do if you find a spider on your bed?" / "Capture and sell!"                                             |
  | Carnegie   | (1,3) right | (4,3..4)             | Tetrchimp 45, Apeoro 55 (both bubble_trap, sleep_bomb, shrapnel, wall_of_steel)                                                                                                              | 1000  | "I often wish I was born in a time before social media." / "Let me update my status!"                                    |
  | Fugger     | (14,3) left | (11,3..4)            | Polyrock (pit, meltdown, all_in, one_two), Sampsage (undertaker, lineage, time_crisis, slice), Sampsack (time_crisis, arcane_eye, all_in, insanity), all 50                                  | 1500  | "My new movie was not as good as I thought it would be." / "Too many fight scenes."                                      |

- **B5** To the second room the player passes Ford or Vanderbilt, as they like. Carnegie and Fugger stand before the two bedrooms only, Girard and Astor before nothing (output `ways`). After the fight with Ford the way is free (output `through 0`).
- **B6** No wild monsters, and nothing else answers to A.

## Every event of the map

| Event                                          | Fact                                                                                 |
| ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| Play Music (init), Music, Environment          | B1. The init event asks for `music_home` first (`baseline/mechanic/event-order` B25) |
| Go Outside (two), Room1, Room2 (two), Room3    | B3                                                                                   |
| Create, Talk and Post Talk of the six trainers | B4, B5                                                                               |

## Assets

- `mods/tuxemon/maps/spyder_timber_walledgarden1.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_timber_walledgarden1 --verify
R="baseline/tools/run baseline/map/spyder_timber_walledgarden1/capture.py"
for m in map ways "press beaten" "through 0"; do $R $m; done
for t in ford vanderbilt girard astor carnegie fugger; do $R win spyder_walled_$t; done
```
