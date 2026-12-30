---
feature: Gail and Roger's house in Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_house1.tmx
  - mods/tuxemon/db/npc/spyder_leather_town_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
  - mods/radio_data.yaml
  - mods/radio_map_lists.yaml
setup:
  map: spyder_leather_house1
  tile: [4, 5]
  variables: driver default (`POST_INTRO`), listed in walkability.json
---

# Gail and Roger's house

## Summary

A room of 10x8 tiles with two people and a radio. "Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The room looks like map.png. It has no music of its own, so the town's `music_town_theme` goes on (output `radio`).
- **B2** The steps the player may take are in walkability.json (52 tiles in reach.json, each step tried with a key).
- **B3** The exits are (4,7) and (5,7), facing down, both to spyder_leather_town (19,35), facing down. The door there, (19,34),
  arrives at (4,7), facing up.
- **B4** Gail (1,5) stands still, facing down, and turns to the player. A from all four sides: "There used to be several TV and
  radio stations operating, but Omnichannel ran them out of business." / "Now we don't have to worry about different
  journalists contradicting each other." (gail-1.png)
- **B5** Roger starts at (9,3) and wanders about the room.
- **B6** A at Roger: "Is Grinflare an Earth element tuxemon or a Fire element tuxemon?", then EARTH and FIRE, with the mark on
  EARTH (roger-1.png, roger-menu.png). Whatever the answer, also with B: "Trick question - it's both!" (roger-end-1.png). He asks again
  each time. EARTH or FIRE is stored in `grinflaretype`, B stores nothing (output `talk`).
- **B7** The radio is the laptop on the table, (7,5) and (7,6). A from (7,4), (6,5), (6,6) and (7,7). The screen is the one of
  `baseline/map/spyder_paper_rival_bedroom`, B6 to B11, tuned to the same 94.7 (radio.png). Play Radio says, by the time of day
  (output `radio <hour>`):

  | Time | Text |
  |---|---|
  | dawn | A Country song is playing. It's called "Heavyhearted At Losing My Rockat". |
  | morning | An R&B song is playing. It's called "Possessuns, Part I". |
  | afternoon | The signal fades into static... |
  | dusk | An Electronic song is playing. It's called "Beats Of BotBot". |
  | night | A song is playing. It's called "Fondent Tango". |

- **B8** Nothing else answers A (51 tiles, four directions).

## Every event of the map

The tmx has 6.

| Event | Fact |
|---|---|
| Go outside | B3 |
| Create Florist, Talk Florist | B4 |
| Create Tennis Player, Talk Tennis Player | B5, B6 |
| Radio | B7 |

## Looks like a fault upstream

- **In the afternoon the radio has only static**, while it shows full signal (radio-static-1.png). The text for it is there,
  `spyder_leatherhouse1_radio`: "An R&B song is playing. It's called "Possessuns, Part II"." The list in radio_data.yaml leaves it out.

## Notes

- No upstream map reads `grinflaretype`.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_leather_house1/capture.py"
$R room; $R talk; for hour in 5 9 12 17 22; do $R radio $hour; done
```
