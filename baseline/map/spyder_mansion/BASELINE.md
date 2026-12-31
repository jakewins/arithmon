---
feature: Bazaar Mansion, ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_mansion.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_mansion
  tile: [10, 16]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]]
---

# Bazaar Mansion, ground floor

## Summary

The hall of Team Bazaar's house. The captain's two friends stand in the only opening between the hall and the west corridor with the stairs. Until the captain is back, **the way on is a hole in the floor**.

"Output `talk`" is what `capture.py talk` prints, and so on.

## Behavior

- **B1** Look: map.png. Ten people, all standing still. No difference at night: no event asks for the time (from source, not observed: spyder_mansion.tmx).
- **B2** Walkability: 180 tiles, every step walked (`walkability.py --verify`, no mismatch, no one-way step). The same tiles for `captainreturns:yes` and `foundcaptain:yes` (folders of those names).
- **B3** With the friends there, the map is two parts: the west corridor with the four stair tiles (33 tiles), and the hall (137 tiles). They touch only at (3,8) and (3,9), where the friends stand. With `captainreturns:yes` they are gone (map-back.png) and the parts are one.
- **B4** Doors (output `press`):

  | From                           | To                                                       |
  | ------------------------------ | -------------------------------------------------------- |
  | (9..11,17) going down          | spyder_routea (6,13), (7,13), (7,13), facing down        |
  | (15,3), (16,3) going up, holes | spyder_mansion_basement (13,3), facing down, **one way** |
  | (1,16), (2,16) going down      | spyder_mansion_basement (6,20), (7,20), facing down      |
  | (1,1), (2,1) going up          | spyder_mansion_top (1,16), (2,16), facing up             |

- **B5** The nurse at (9,12), from above, right or below: "Hey, you look tired. Let me help you feel better!", the screen goes dark for a moment, "Feeling better already? I'm glad I could lend a hand." All monsters at full HP, free, as often as one likes (output `talk "" spyder_mansion_reed spyder_mansion_nurse`). **She is the last free healing before the hole.** She can be reached without a fight.
- **B6** The others say the same each time (output `talk`):

  | Who                    | Text                                                                                                                         |
  | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
  | Drinking Buddy A       | "I wonder where our drinking buddy has gotten to?"                                                                           |
  | Drinking Buddy B       | "We started singing an old sea shanty, and by the time we'd done the Captain was missing!"                                   |
  | Reed (9,15)            | "Welcome to the Bazaar Mansion." / "Please look past the mildew and creaky staircases; we've only just moved in."            |
  | Lainey (15,12)         | "We're going to claim squatters' rights on this mansion." / "Just another thirteen and a half years to go!"                  |
  | Tamara (4,12)          | "In Team Bazaar, we love to hang out in out-of-the-way places so Omnichannel can't spy on us."                               |
  | Wayne (4,5)            | "Whoever owns this mansion seems to have forgotten about it." / "Can you imagine owning so many homes you forget about one?" |
  | the painting at (11,7) | "The eyes seem to follow you around the room." from (10,7) and (11,8)                                                        |

- **B7** The friends can be spoken to from (4,8) and (4,9). To get there one has to fight Gillette.
- **B8** No wild monsters on this floor. Music `music_jester_theme`, environment `interior`.

## Every event of the map

| Event                                                                     | Fact                                 |
| ------------------------------------------------------------------------- | ------------------------------------ |
| Teleport to Top (2), Teleport to Basement (4), Teleport to Side Route (3) | B4                                   |
| Play Music, Environment                                                   | B8                                   |
| Create and Talk Buddy A, Buddy B                                          | B3, B6                               |
| Captain Returns                                                           | `baseline/event/lost-captain`        |
| Create and Talk Barmaid, Picnicker, Magician1, Magician2, Painting        | B6                                   |
| Create and Talk Nurse                                                     | B5                                   |
| Create, Talk and Post Talk for Gillette, Lucy, Lyle; Talk Lucy Tea        | `baseline/battle/spyder_top_jackson` |

## Assets

- `mods/tuxemon/maps/spyder_mansion.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_mansion --verify"
$W; $W --var captainreturns=yes --out baseline/map/spyder_mansion/captainreturns; $W --var foundcaptain=yes --out baseline/map/spyder_mansion/foundcaptain
R="baseline/tools/run baseline/map/spyder_mansion/capture.py"
$R map; $R map back; $R map found; $R press; $R talk; $R talk "" spyder_mansion_reed spyder_mansion_nurse
```
