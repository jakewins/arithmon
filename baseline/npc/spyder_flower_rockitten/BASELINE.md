---
feature: The Rockitten in the garden of Flower City
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_city.tmx
  - mods/tuxemon/db/npc/spyder_flower_city_npcs.yaml
setup:
  map: spyder_flower_city
  tile: [6, 24]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# The Rockitten in Flower City (`spyder_flower_rockitten`)

## Summary

A monster that walks around a fenced garden and is a character like any other. It has no lines of its own.

## Behavior

"Output" is what `capture.py` prints.

- **B1** It appears at (3,21) facing down (output "appears").
- **B2** The sprite is `rockitten`: a small grey animal with a different picture for each of the four facings
  (facing_down.png, facing_left.png, facing_right.png, facing_up.png). It is not a person.
- **B3** It wanders. In 60 seconds it was seen on 16 tiles, all from (3,21) to (6,25) (output "tiles in 60 s").
- **B4** The player talks to it from (6,24) while it is at (6,25). It turns up to face the player, and a dialog
  with the one word "Rockitten" opens (output "player" and "says"; talk-1.png).
- **B5** The second conversation is the same (output "again").
- **B6** `char_talk` for a line that it does not have opens no dialog and logs one error (output "missing line").

## Assets

- upstream/mods/tuxemon/sprites/rockitten.png: public/assets/sprites/rockitten.png

## Reproduce

`baseline/tools/run baseline/npc/spyder_flower_rockitten/capture.py`
