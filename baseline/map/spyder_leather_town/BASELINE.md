---
feature: Leather Town map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_town.tmx
  - mods/tuxemon/db/npc/spyder_leather_town_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_leather_town
  tile: [37, 32]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 20]]
---

# Leather Town

## Summary

A town of 40x40 tiles between the City Park and Route 3, with a river. It has a shop, a clinic, a museum, a gym, the two
offices of the Shaft company, two open houses, three locked ones and a café in the open air. No trainer fights in the streets.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** The map looks like map.png, at night like map-night.png, and with `captainreturns:yes` like map-captain.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key (reach.json, `verified`). All 851
  tiles that can be reached on foot are joined. `captainreturns:yes` changes no tile (captainreturns/).
- **B3** The music is `music_town_theme`. The backdrop is `grass` by day and `night_grass` at night.
- **B4** Walking onto (38,32) or (38,33) puts the town on the list of places seen, once (output `day`, "trackers").

### Coming with a hurt or beaten team

- **B5** Coming in from the City Park heals nobody, says nothing and stores no place to wake up.
- **B6** Two places heal. From the City Park exit (39,32), in steps on foot (worked out from walkability.json):

  | Place | Where | Steps | Price | Recorded in |
  |---|---|---|---|---|
  | Clinic | the red roof with a white cross, door (23,9), beside the blue shop (clinic-outside.png) | 39 | $1 for each missing HP, or a bill | `baseline/map/spyder_leather_center` |
  | Eula's café | the blue and white stall, A from (6,12) facing up | 53 | free | `baseline/event/open-air-cafe` |

- **B7** Nothing in town leads the player to the clinic: it has no sign, and no one speaks of it. The sign for the café stands
  at (9,24), 12 tiles south of the stall.
- **B8** A player who loses before having used either of them wakes at the place stored before, for example in Cotton Town.
  After entering the clinic the player wakes there, still beaten. After Eula has healed, the player wakes at (4,14), healed.

### Exits

- **B9** Each needs the player to face the edge or the door, and keeps the facing (output `doors`):

  | Exit | Facing | Leads to | Arrives at |
  |---|---|---|---|
  | (39,32), (39,33) | right | spyder_citypark | (0,12), (0,13) |
  | (5,0) to (9,0) | up | spyder_route3 | (5,39) to (9,39) |
  | (15,9) | up | spyder_leather_scoop | (5,10) |
  | (23,9) | up | spyder_leather_center | (6,10) |
  | (25,14) | up | spyder_leather_museum | (1,10) |
  | (24,20) | up | spyder_leather_gym | (1,10) |
  | (17,3) | up | spyder_leather_shaft1 | (12,14) |
  | (24,3) | up | spyder_leather_shaft2 | (4,9) |
  | (19,34) | up | spyder_leather_house1 | (4,7) |
  | (30,27) | up | spyder_leather_house2 | (2,7) |
  | (0,4), (0,5), (0,32), (0,33) | left | spyder_routed | (39,4), (39,5), (39,32), (39,33) |

- **B10** The four exits to Route D are on the river. No step on foot leads there. With `swimming:yes` a swimmer gets to all
  four (output `swim`). The surfboard comes later, from Timber Town.
- **B11** Three doors are locked: (13,34), (24,27) and (27,34). A from below: "The door is locked!" (locked1-1.png)

### People and signs

- **B12** Filbur (18,15), an old man, stands still and turns to the player. A from all four sides: "How is your adventure so
  far?" / "..." / "Wow, so talkative! You are really coming out of your shell." (filbur-1.png to filbur-3.png)
- **B13** Eula stands at (6,10) behind her counter: `baseline/event/open-air-cafe`. Sarah stands at (10,2):
  `baseline/event/sarah-flashback`.
- **B14** Signs (outputs `signs`, `day`; pictures sign-*-1.png, the first page of each notebook note*-1.png):

  | Sign | A from | Text |
  |---|---|---|
  | (36,30) | all four sides | "Welcome to Leather Town: Proof that beauty and mining can co-exist!" / "North: Route 3 / South: - / West: - / East: City Park" |
  | (9,24) | all four sides | "Open Air Cafe and Marketplace" |
  | (18,11) | all four sides | "Leather Town Business District" |
  | (12,9) | (12,8), (11,9), (12,10) | "Buy things here" |
  | (5,1) | (6,1), (5,2) | "From Leather to Route 3" |
  | (14,3) | (14,4) | "Shaft Headquarters: Mining Division" |
  | (21,3) | (21,4) | "Shaft Headquarters: Public Relations Division" |

- **B15** The two containers beside the museum hold four notebooks. Each can be read again and again. Nothing is given or
  stored. The words are in base.po under the key; the pages came in its order (output `signs`):

  | Tile | A from | Key | Pages | Writer |
  |---|---|---|---|---|
  | (30,14) | (31,14), (30,15) | `spyder_leather_note1` | 5 | Dr Henry, Former Nimrod Researcher |
  | (30,13) | (31,13) | `spyder_leather_note2` | 6 | Dr Sophia, Conservation Biologist |
  | (30,12) | (31,12) | `spyder_leather_note3` | 10 | Dr John, Historian |
  | (30,11) | (30,10), (29,11), (31,11) | `spyder_leather_note4` | 7 | Dr Maria, Tuxemon Biologist |

- **B16** Nothing else answers A (834 tiles, four directions).

### The captain

- **B17** Only with `captainreturns:yes`, which is set in the mansion, the captain stands on the landing at (15,19), facing
  right. A works only from (16,19): "Ahoy there! Where would you like to go?", then the places (captain-1.png,
  captain-menu-0.png, captain-menu-2.png; output `captain`):

  | Variables | Places |
  |---|---|
  | none | PAPER, LEATHER, FLOWER |
  | `seentimber:yes` | the same and TIMBER |
  | `seentimber:yes`, `seencandy:yes` | the same and CANDY PORT |

- **B18** B closes the menu, nothing changes. A choice goes there at once, free and without a word (output `sail`):

  | Place | Arrives at | Facing |
  |---|---|---|
  | PAPER | spyder_paper_town (4,13) | up |
  | LEATHER | this town again, (17,19) | right |
  | FLOWER | spyder_flower_city (17,30) | up |
  | TIMBER | spyder_timber_town (8,21) | up |
  | CANDY PORT | spyder_candy_port (37,13) | down |

## Every event of the map

The tmx has 56.

| Event | Fact |
|---|---|
| Teleport to City Park (2), Route 3 (5), Leather Mart, Leather Museum, Leather House 1, Leather House 2, Leather Centre, Shaft1, Shaft2, Gym | B9 |
| Teleport to Routed 1 to 4 | B9, B10 |
| Sign: Route 3, Open Air, Leather Town, Shaft 1, Leather CBD, Shaft 2, Leather Scoop (7) | B14 |
| Make Scout, Scout Talk | B12 |
| Make Barmaid, Talk Barmaid (1st), Heal Tuxemon | `baseline/event/open-air-cafe` |
| Create Sarah, Talk Sarah, Flashback, Talk Sarah Yes, Talk Sarah No | `baseline/event/sarah-flashback` |
| Create Captain; Talk Captain - Flower, Timber, Candy; Destination - Flower, Leather, Paper, Timber, Candy (9) | B17, B18 |
| Play Music, Environment Day, Environment Night | B3 |
| Seen Leather | B4 |
| Door locked (3) | B11 |
| Notes1 to Notes4 | B15 |

## Looks like a fault upstream

- With `seencandy:yes` but not `seentimber:yes` the captain asks twice, once from each of two events (seen with the variables set
  by hand). Whether a player can get into that state was not looked at.

## Notes

- Route D asks for the music `lunar_joyride.mp3`, which upstream does not have, so it is silent there (output `swim`, "errors").
- Swimming in general: STORY-0307. Museum and Shaft: STORY-0276. Gym: STORY-0278.
- `cut_off_by_npcs` in reach.json lists the tiles of the characters, and (2,2).

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_leather_town/capture.py"
for part in day night signs captain "doors 0 6" "doors 6 12" "doors 12 16"; do $R $part; done
for place in 0 1 2 3 4; do $R sail $place; done
for y in 4 5 32 33; do $R swim $y; done
W="baseline/tools/run baseline/tools/walkability.py spyder_leather_town --verify"
$W; $W --var captainreturns=yes --out baseline/map/spyder_leather_town/captainreturns
```
