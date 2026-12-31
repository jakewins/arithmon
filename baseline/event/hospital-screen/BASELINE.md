---
feature: The screen that keeps living things out
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_hospital3.tmx
  - mods/tuxemon/maps/spyder_greenwash.tmx
setup:
  map: spyder_candy_hospital3
  tile: [5, 17]
  items: none, then aardant 1
  party: [[rockitten, 100], [nut, 100]]
---

# The hospital's screen

## Summary

Without the aardant nobody gets through. With it the door is open and says so at every pass, but until the cure is taken it lets the player go only one way: up.

Pictures and output `screen`: `baseline/map/spyder_candy_hospital3`.

## Behavior

- **B1** Without the item `aardant`, on (5,15) or (6,15): the player stops, "Bzzzz. Lifeform detected." / "Doors remain closed." (without-5-1.png), and walks back to row 16. The same each time.
- **B2** With it: the door is not there. On (5,15) or (6,15): "\"Aardant\" is not a recognized lifeform." / "Shutting down." (with-5-1.png), and the player walks to row 14 of the same column.
- **B3** **The same happens from the other side.** Until `hospitalcure:yes` each step down onto row 15 ends on row 14 again. Tried twice in both columns. The way out is the cure, or a loss against Billie, which ends in the clinic.
- **B4** After the cure nothing happens on row 15, and the player walks out (output `cure won up`, "out").
- **B5** The door is looked at when the map loads. If the aardant came into the bag on this map, the door would stay in the picture until the next visit, and the way would be open at (5,14) and (6,14) only for the tiles (output `screen`, "got it here"). It can't happen in the campaign.
- **B6** The aardant comes from Looten in Greenwash, and nothing takes it away.

## Every event

Stop! (2) B1; Stop! 2 (2) B2, B3; Create Screen1, Remove Screen B2, B5.

## Looks like a fault upstream

- B3. It looks unintended: the text says that the screen shuts down.

## Reproduce

`baseline/tools/run baseline/map/spyder_candy_hospital3/capture.py screen`
