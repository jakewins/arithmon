---
feature: Conversation with the homemaker in Paper Town
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/db/npc/spyder_paper_town_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [14, 8]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
  name: Red
---

# The homemaker (`spyder_papertown_silver`)

## Summary

A person by the water in the south-west of Paper Town who says the same two lines each time.

## Behavior

"Output" is what `capture.py` prints.

- **B1** The NPC stands at (10,14) facing down when the map loads (output "npc").
- **B2** The sprite is `florist`: long yellow hair, a red flower and a green dress (from_10_13.png; the name
  is from source, spyder_paper_town_npcs.yaml:88).
- **B3** The player can talk to the NPC with A from all four sides: (11,14), (9,14), (10,13) and (10,15)
  (output "from").
- **B4** The NPC turns to face the player when addressed (output "npc now"; talk_11_14-1.png,
  talk_9_14-1.png, talk_10_13-1.png, talk_10_15-1.png).
- **B5** The dialog has two pages: "How are you, Red?" and "Quiet and solemn as always, I see." "Red" is the
  player's name (talk_11_14-1.png, talk_11_14-2.png).
- **B6** The text is the same on each of four conversations in a row (output "from").
- **B7** The NPC does not walk: 10 seconds after the last conversation it is still at (10,14)
  (output "after 10 s").
- **B8** The NPC blocks the player: a step from (11,14) to the left does not happen (output "walk into").

## Assets

- upstream/mods/tuxemon/sprites/florist.png: public/assets/sprites/florist.png

## Reproduce

`baseline/tools/run baseline/npc/spyder_papertown_silver/capture.py`
