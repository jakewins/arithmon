---
feature: Going to another map, and what a map says about itself
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/map/loader.py
  - tuxemon/map/transition.py
  - tuxemon/map/manager.py
  - tuxemon/teleporter.py
  - tuxemon/event/actions/transition_teleport.py
  - tuxemon/event/conditions/location_type.py
  - tuxemon/event/conditions/location_inside.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 5]]
---

# Map loading

## Summary

A door fades the screen to black, puts the player on the new map and fades back. Upstream reads its maps
from disk, so there is no message and no way to fail for a map that exists. The map file itself says if it
is a town or a shop, if it is indoors, and what lies in each direction.

A frame is 1/60 s. "Output `door`" is what `capture.py door` prints, and so on.

## Behavior

Through the door of the mart in Paper Town (output `door`, door-1-before, door-3-inside):

- **B1** The player steps up onto (19,12) and arrives at `spyder_paper_scoop` (6,10), still facing up.
- **B2** The player loses control on the frame after the step begins (frame 3). The new map is there 17 frames
  (0.3 s) later, on frame 20.
- **B3** The screen is black from frame 14 to frame 68, 0.9 s, and the player can walk again on frame 86: 1.4 s
  after the controls went. The key that opened the door may be held or not.

Teleports by an event:

- **B4** A second `transition_teleport` during the fade does nothing. The player arrives at the first map, and the
  event goes on with its next actions (output `second`).
- **B5** A `transition_teleport` to a map that does not exist breaks the game. The screen comes back, but the
  player is gone from the picture and no key moves them. The log has "Scheduled callback failed" (output
  `missing`, missing-map).
- **B6** A tile outside the target map stops the whole game with a `ValueError` (output `edges`).

What a map says about itself (output `types`). `location_type` holds for:

- **B7** `spyder_paper_town` `town`, `spyder_route1` `route`, `spyder_paper_scoop` `shop`, `spyder_healing_center`
  `clinic`, `spyder_omnichannel1` `dungeon`, `spyder_downstairs` `notype`.
- **B8** `location_type town:shop` holds in Paper Town and in the scoop, not on Route 1. `location_type all` holds
  on each map.
- **B9** `location_inside` holds in the scoop, the healing center, downstairs and omnichannel1. It does not in
  Paper Town and on Route 1.
- **B10** The names for the signs. Paper Town: north Route 1, east Brideswood, west Route C, south `-`. Route 1:
  north Cotton, south Paper, east Brideswood, west `-`.
- **B11** By day `environment_is grass` holds in Paper Town and on Route 1, and `interior` in omnichannel1. The
  scoop does not set one, so it keeps `grass` from the map before.

## Assets

None.

## Reproduce

```
baseline/tools/run baseline/mechanic/map-loading/capture.py door
baseline/tools/run baseline/mechanic/map-loading/capture.py second
baseline/tools/run baseline/mechanic/map-loading/capture.py missing
baseline/tools/run baseline/mechanic/map-loading/capture.py types
baseline/tools/run baseline/mechanic/map-loading/capture.py edges
```
