---
feature: The Scoop of Cotton Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_scoop.tmx
  - mods/tuxemon/db/economy/spyder_scoops.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_scoop
  tile: [6, 9]
  variables: visitcottonmart yes, so that the lesson does not start
  money: 20000
---

# The Scoop of Cotton Town

## Summary

A shop of 13x11 tiles with two counters and an assistant. "Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The shop looks like map.png. The music is `music_cathedral_theme`.
- **B2** The steps the player may take are in walkability.json (68 tiles in reach.json).
- **B3** The exits are (5,10) and (6,10), facing down, both to spyder_cotton_town (30,35), facing down. The door there arrives at (5,10), facing up.
- **B4** The people:

  | Who | Place, facing | A from, facing | What |
  |---|---|---|---|
  | `spyder_shopkeeper` | (1,6) right | (3,6) left over the counter; (1,8) up over the counter, then turns down | "Welcome!", then the shop of B5 |
  | `spyder_wayfarer1_norm` | (1,4) right | (3,4) left over the counter | "Welcome!", then the shop of B6 |
  | `spyder_shopassistant` | (7,7) down | (6,7) right; (8,7) left; (7,8) up | "Tuxeballs allow you to capture tuxemon and keep them as servants." / "They're most effective when used on injured and low-level tuxemon." / "Select them during battle from your Item menu." |

- **B5** `spyder_cotton_scoop` sells, in this order: Potion $20, Revive $100, Tuxeball $50. No limit.
- **B6** `spyder_cotton_tech` sells: Miaow Milk $2000, Pyramidion $2000, Ox Stick $2000, TM: Avalanche $2000 (one), TM: Blossom $1000 (one).
- **B7** The menu has BUY alone for a player with an empty bag (scoop-menu.png, tech-menu.png).
- **B8** Nothing else answers A: the shelves are silent (67 tiles, four directions).
- **B9** Stepping on the row y=8 the first time starts `baseline/event/capture-lesson`. No variable changes a tile.

## Every event of the map

The tmx has 12.

| Event | Fact |
|---|---|
| Teleport to Cotton Town | B3 |
| Route Music | B1 |
| Create Shopkeeper, Open Shop (2) | B4, B5 |
| Create Tech Shop, Open Tech | B4, B6 |
| Create Assistant, Assistant Talk | B4 |
| Receive capture device; Devices, no explain; Devices, explain | `baseline/event/capture-lesson` |

## Notes

- Buying itself was not tried here. The assistant is silent before the lesson (read: needs `visitcottonmart`).
- `spyder_wayfarer1_norm` is the same character as in the Wayfarer Inn.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_cotton_scoop.tmx, db/economy/spyder_scoops.yaml. Ours: public/assets/maps/spyder_cotton_scoop.json and
public/assets/events/spyder_cotton_scoop.yaml.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_cotton_scoop/capture.py"
$R room; $R scoop 3 6 left; $R scoop 1 8 up; $R tech
```
