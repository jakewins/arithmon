---
feature: The Wayfarer Inn, ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_wayfarer_inn1.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_wayfarer_inn1
  tile: [11, 9]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 9], [nut, 5]]
  money: 500
---

# The Wayfarer Inn, ground floor

## Summary

The inn under quarantine, 15x16. The main part has the counter, where the party is healed for nothing, seven people to fight or talk
to, and the stairs. A small part in the north east has the back door to the west. The two parts are joined only by the upper floor.

"Output `room`" is what `capture.py room` prints, and so on.

## Behavior

- **B1** Look: map.png. All ten people stand still (output `room`).
- **B2** The steps are in walkability.json; 216 were tried with a key (reach.json). 74 tiles belong to the main part, ten to the small one.
- **B3** Doors (output `room`). Each needs the player to face it:

  | Door           | Facing | Leads to             | Arrives             |
  | -------------- | ------ | -------------------- | ------------------- |
  | (10..12,10)    | down   | spyder_route3        | (4,5), facing down  |
  | (11,1), (12,1) | up     | spyder_route3        | (2,3), facing left  |
  | (4,2) stairs   | right  | spyder_wayfarer_inn2 | (5,2), facing right |
  | (10,3) stairs  | left   | spyder_wayfarer_inn2 | (9,3), facing left  |

- **B4** The way to Route 4: front door, stairs (4,2), across the upper floor, stairs down to (11,3), back door. Three trainers must be fought on it, because the
  only way leads over a tile where they see the player (worked out from walkability.json):

  | Trainer         | Party                    | Tile                                    |
  | --------------- | ------------------------ | --------------------------------------- |
  | Morningstar     | Cairfrey 12, Cairfrey 12 | (2,3), before the stairs                |
  | Bravo, upstairs | Elofly 12, Flacono 12    | (13,3), before the stairs down          |
  | Victor          | Squabbit 14              | (11,2) and (12,2), before the back door |

  All nine: `baseline/battle/spyder_wayfarer1_victor`.

- **B5** Music `music_cathedral_theme`, on both floors. Backdrop `interior`.
- **B6** The innkeeper, Norm, at (11,6), is asked with A from (11,8), over the counter. Three pages: "Sorry mate, no rooms available.", "The Enforcers say a
  rare disease has broken out among some guests' tuxemon, so we're under quarantine.", "I can heal your tuxemon for you, though?" (norm-3.png), then YES or NO, with
  YES first (heal-choice.png).
- **B7** YES (output `heal`): "Okay! Just give me a second and I'll heal your Tuxemon!", the controls lock, he turns up for one second, with the sound `coinecho`, turns down again, then "Well, it looks like your Tuxemon are all better now!" and "Have a wonderful day!". All HP are full. Conditions such as poison go too (read in the map, not seen). No money is taken.
  The place to wake up is now the inn, (11,9).
- **B8** He does not cure the spyderbite: infected monsters stay infected (output `heal`, "party").
- **B9** NO: nothing is said and nothing changes. He asks again each time, after both answers.
- **B10** The nurse Addy at (8,9) turns to the player: "There are sick tuxemon in this building. Best to leave it to the Enforcers to sort everything out.",
  "If you keep going, I can't make any promises about how they'll respond." (addy-1.png). She does not heal.
- **B11** A from every tile, with the people away, finds only the note, from (9,6) facing right, and the innkeeper, from (11,8). Beds, stove, toilet, shelf and
  fireplace say nothing.
- **B12** The note: `baseline/event/enforcers-flashback`. The maniac Wes at (8,3): `baseline/event/botbot-gift`.

## Every event of the map

| Event                                                                                                                                            | Fact                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| Go upstairs, Go to the other upstairs, Teleport to Route 3 (2)                                                                                   | B3                                        |
| Play Music, Environment                                                                                                                          | B5                                        |
| Make Shopkeeper, Talk Shopkeeper, Heal Tuxemon                                                                                                   | B6 to B9                                  |
| Create Nurse, Talk Nurse                                                                                                                         | B10                                       |
| Create Maniac, Talk Maniac (5)                                                                                                                   | `baseline/event/botbot-gift`              |
| Create, Talk and Post Talk for Morton, Jessie, Nightshade, Victor, Morningstar, Ratcher, Bismuth, with the second talk of Morningstar and Victor | `baseline/battle/spyder_wayfarer1_victor` |
| Guestbook, Trigger Flashback, Default Template                                                                                                   | `baseline/event/enforcers-flashback`      |

## Notes

- With `enforcers_response:yes`, the state that the story asks for, nobody can stand in the inn: the event takes the player away at once. With `enforcers_response:done` no
  step changes (exported both ways).
- The stairs also store the inn as the place to wake up (from the map's events; seen for the doors of Route 3).

## Assets

- `mods/tuxemon/maps/spyder_wayfarer_inn1.tmx`

## Reproduce

```bash
for part in room talk heal; do baseline/tools/run baseline/map/spyder_wayfarer_inn1/capture.py $part; done
baseline/tools/run baseline/tools/walkability.py spyder_wayfarer_inn1 --verify
```
