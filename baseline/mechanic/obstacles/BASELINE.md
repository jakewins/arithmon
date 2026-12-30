---
feature: Obstacles that open with a variable or an item
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/remove_collision.py
  - mods/tuxemon/maps/spyder_dragonscave.tmx
  - mods/tuxemon/maps/spyder_dryadsgrove.tmx
  - mods/tuxemon/maps/spyder_omnichannel1.tmx
  - mods/tuxemon/maps/spyder_candy_hospital3.tmx
setup:
  map: spyder_dragonscave, spyder_dryadsgrove, spyder_omnichannel1, spyder_candy_hospital3
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 100]], for the loss 30
---

# Obstacles

## Summary

Four places have a rectangle of closed tiles with a name. `remove_collision <name>` opens all of it. The picture on it is a character that is created only
while the obstacle is there. The boulder and the log work without this: `baseline/item/sledgehammer`.

"Output `wall`" is what `capture.py wall` prints, and so on.

## Behavior

- **B1** The four:

  | Map                      | Name, closed tiles                      | Picture                                | Opens when                                                                                   |
  | ------------------------ | --------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------- |
  | `spyder_dragonscave`     | `drokoro`: (12..17,2) and (13..16,3..4) | Drokoro at (12,4) (drokoro-closed.png) | `dragonscavedrokoro:yes`, B3                                                                 |
  | `spyder_dryadsgrove`     | `volcoli`: (6..7,18..19)                | Volcoli at (6,19) (volcoli-closed.png) | `dryadsgrovevolcoli:yes`, B3                                                                 |
  | `spyder_omnichannel1`    | `screen`: (7..8,17..18)                 | glass at (7,18) (wall-closed.png)      | `omnichannel1wall:yes`, set by the computer in `spyder_omnichannel2` (from the map's events) |
  | `spyder_candy_hospital3` | `screen`: (5..6,14)                     | glass at (5,14) (hospital-closed.png)  | an Aardant in the bag                                                                        |

- **B2** Closed: no step leads in from any side. Open: every side is free (each output, "ways in").
- **B3** Drokoro and Volcoli: A beside them, on any of the closed tiles: "Rawr!" or "Bree! Bree!" (drokoro-says-1.png, volcoli-says-1.png), then a wild battle at level 50, Drokoro on the
  backdrop `cave`, Volcoli on `grass`. **The monster is gone afterwards for good, whether the player won, lost or ran away** (outputs `won`, `lost`, `run`), and for Volcoli also when caught (output `volcoli caught`).
  After a loss the player wakes at the last place.
- **B4** The wall in the studio: A at its right end, from (10,18) or (9,19): "Screen active!" (wall-says-10-1.png). A from below, at (7,19), says nothing (output `wall`).
- **B5** The screen in the hospital: walking up to it is enough: "Bzzzz. Lifeform detected.", "Doors remain closed." (hospital-says-1.png, -2.png), and the player is sent back to row 16. With the Aardant
  the way is free.
- **B6** Opened while the player is on the map: the tiles are free at once, but **the glass can still be seen** until the map is entered again (outputs `wall`, `hospital`: "still on the map"). In play the computer is on
  another floor and the Aardant comes from another map, so nobody sees this.
- **B7** The state is not stored in the map: the event runs again on each visit, from the variable or the bag. Without the Aardant in the bag the hospital's screen is closed again (from source).

## Looks like a fault upstream

- One can lose Drokoro and Volcoli, the only ones in the game's story, by running away (B3).

## Notes

- `play_tile_animation` is used once in the campaign, for the dragon in `baseline/event/shaft-plan`.
- Drokoro was not caught in the test: the run took too long. The event sets the variable without asking how the battle ended.

## Reproduce

```bash
R="baseline/tools/run baseline/mechanic/obstacles/capture.py"
for m in drokoro volcoli; do for how in won lost run; do $R $m $how; done; done
$R volcoli caught; $R wall; $R hospital
```
