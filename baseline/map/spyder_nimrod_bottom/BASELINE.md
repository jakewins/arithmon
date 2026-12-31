---
feature: Nimrod, ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_bottom.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_bottom
  tile: [9, 18]
  facing: down
  variables: driver default (`POST_INTRO`), with `dojothrimonster:yes`
  party: [[rockitten, 60]]
---

# Nimrod, ground floor

## Summary

Two halves that a guard keeps apart. In the hall: Dr. Elara, Rebel and the stairs. In the office behind the gate: Tru, the head of the firm, Bowie and Dirk. The player enters by the front door and gets to the office only over the upper floors.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png. Elara (4,11) facing down, Rebel (12,15) right, Bowie (1,15) down, Tru (1,18) right, Dirk (4,19) up, the guard Jake (7,19) right. All stand still.
- **B2** Walkability: 219 tiles in two parts, every step walked, no mismatch, no one-way step. 191 are the hall (from (8,19), (16,19) and (0,3)), 22 the office (from (0,17) and (2,15)); the other six are under the characters.
- **B3** Doors (outputs `press`):

  | From                   | Going | To                                        |
  | ---------------------- | ----- | ----------------------------------------- |
  | (8..10,19) front door  | down  | spyder_flower_city (19,10), facing down   |
  | (16..17,17..18) stairs | up    | spyder_nimrod_middle (15,18), facing left |
  | (0,3)                  | left  | spyder_nimrod_room (8,3), facing left     |
  | (0,16..18) gate        | left  | spyder_flower_city (11,4), facing left    |

  On the stairs the first tile, (16,18) or (17,18), already takes the player up. (17,17) and (16,17) can't be reached on foot without it.

- **B4** Who must be met (from the walkability and the tiles of sight):
  - From the front door to the stairs: **Rebel can't be avoided** (grimachin 25). Without the stairs: Elara and the room at (0,3).
  - From the stairs of the middle floor, which end at (2,15) in the office: **Tru can't be avoided**. Bowie, right beside, can: Bowie sees only (1,16) and (1,17).
- **B5** The guard says "Sorry bud, private meeting in progress." / "So buzz off!" and stands at (7,19) until Tru is beaten; then the office and the hall are joined at that tile (`baseline/battle/spyder_nimrod_tru` B4).
- **B6** Dirk: "Are you here for the investor presentation?" / "Nimrod shares are a great buy - armies always need weapons!"
- **B7** With A at the computer, from (4,15) down or (5,16) left: "E-mail from Bowie to Tru" / "'I need your help in locating the missing prototype. It was last seen in the testing room.'" and "E-mail from Maverick to Tru" / "'Are you up for a guitar jam session tonight? I'll bring my axe and we can rock out.'"
  At the notes, from (2,15) down or (1,16) right: "Note" / "'I've received an inquiry from the military about our hardware. Let's discuss how to proceed.'" and "Note" / "'We need to salvage what's left of the prototype and rebuild. Let's meet in the testing room to discuss.'" (output `press gate`; the texts from base.po).
- **B8** Music `music_10_empire`, environment `interior`. No wild monsters.
- **B9** Elara: `baseline/event/xeon-flashback`.

## Every event of the map

| Event                                                                     | Fact                                |
| ------------------------------------------------------------------------- | ----------------------------------- |
| Teleport to Flower City (2), to Nimrod Middle, to Nimrod Room             | B3                                  |
| Create Dirk, Guard, Rebel, Bowie, Tru, Dr Elara                           | B1, B5                              |
| Talk Dirk, Talk Guard                                                     | B5, B6                              |
| Talk Rebel (2), Talk Bowie (2), Talk Tru (2), Post Talk Rebel, Bowie, Tru | `baseline/battle/spyder_nimrod_tru` |
| Talk Elara, Talk Elara Yes, Talk Elara No, Flashback Xeon                 | `baseline/event/xeon-flashback`     |
| PC Email, Notes                                                           | B7                                  |
| Environment, Play Music                                                   | B8                                  |

## Notes

- The state after Tru can't be exported by a variable, as it is the number of wins over Tru. It changes one tile: (7,19) is free.

## Assets

- `mods/tuxemon/maps/spyder_nimrod_bottom.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_nimrod_bottom --verify
R="baseline/tools/run baseline/map/spyder_nimrod_bottom/capture.py"
$R map; $R press; $R press gate; $R talk gate 3,17 spyder_nimrod_dirk spyder_nimrod_jake
```
