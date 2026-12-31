---
feature: The Walled Garden, second room
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_walledgarden2.tmx
setup:
  map: spyder_timber_walledgarden2
  tile: [7, 18]
  variables: driver default (`POST_INTRO`), kernelquest done, datacenterbillie yes; the item `gold_pass`
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The Walled Garden, second room

## Summary

A hall of 16x20 tiles with a long table, six trainers with two monsters of level 50 each, and two small bedrooms beside the entrance. Midas comes when Musa and Augustus, at the table, are beaten.

## Behavior

- **B1** Look: map.png. Music `music_cathedral_theme`, background `interior`.
- **B2** Walkability: 110 tiles, every step walked, no mismatch, no one-way step. The bedrooms join the hall only through the first room.
- **B3** Doors, going down, to `spyder_timber_walledgarden1`: (7,19) to (7,3) (output `billie`); (8,19) to (8,3), (2,19) to (2,3), (13,19) to (13,3): from source, not observed (`spyder_timber_walledgarden2.tmx`).
- **B4** Trainers, by sight, once. They stay, and say their last words when spoken to (outputs `win`, `press beaten`):

  | Trainer   | Stands       | Sight      | Monsters, all 50                                                                                                    | Money | Before / after                                                                                          |
  | --------- | ------------ | ---------- | ------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------- |
  | Rufus     | (8,15) down  | (7..8,17)  | Bamboon (one_two, all_in, woodsmash, give_all), Frondly (lantern, divinity_beam, woodsmash, flower_bloom)           | 1000  | "Do you really want to play this game with me?" / "You have won."                                       |
  | Crassus   | (7,11) left  | (7..8,13)  | Bigfin (refresh, font, starfall, water_blast), Sharpfin (web, water_blast, chill_mist, all_in)                      | 1000  | "I'm going to buy an island." / "But which one?"                                                        |
  | Alexander | (4,10) down  | (6,11..12) | Embazook (tinder, static_field, kindling_flame, flamethrower), Eruptibus (tinder, berserk, hibernate, energy_field) | 1000  | "Do you mind waiting an extra hour so I can read more of my book?" / "Lasted less than thirty seconds." |
  | Osman     | (11,10) down | (9,11..12) | Miaownolith (petrify, fluff_up, overgrowth, oedipus), Pyraminx (rot, blade, bullet, shadow_blast)                   | 1000  | "Do you want to buy Tuxcoin?" / "I wish I have bought Tuxcoin ten years ago."                           |
  | Augustus  | (7,8) down   | (4,8)      | Statursus (flamethrower, give_all, supernova, electrical_storm), Spycozeus (amnesia, negation, breath, dreamwalk)   | 1000  | "I wrote nine academic papers!" / "But I'm unable to win a match!"                                      |
  | Musa      | (8,8) down   | (11,8)     | Grintrock (avalanche, surge, stampede, hammerhead), Grinflare (avalanche, fire_claw, give_all, flamethrower)        | 1000  | "Why do you keep asking such obvious questions?" / "Let's skip it."                                     |

- **B5** Rufus and Crassus can't be avoided. Alexander stands before Augustus, Osman before Musa (output `ways`). So whoever wants Midas fights all six.
- **B6** Midas: `baseline/battle/spyder_walled_midas`. Billie: `baseline/event/billies-last-words`.
- **B7** Later only the six are there (output `after`). No wild monsters, and nothing else answers to A.

## Every event of the map

| Event                                          | Fact                                  |
| ---------------------------------------------- | ------------------------------------- |
| Environment, Music                             | B1                                    |
| Go Outside (two), Room2, Room3                 | B3                                    |
| Create, Talk and Post Talk of the six trainers | B4, B5                                |
| Talk midas                                     | `baseline/battle/spyder_walled_midas` |
| Talk Billie                                    | `baseline/event/billies-last-words`   |

## Assets

- `mods/tuxemon/maps/spyder_timber_walledgarden2.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_timber_walledgarden2 --verify
R="baseline/tools/run baseline/map/spyder_timber_walledgarden2/capture.py"
for m in map ways "press beaten" after; do $R $m; done
for t in rufus crassus alexander osman augustus musa; do $R win spyder_walled_$t; done
```
