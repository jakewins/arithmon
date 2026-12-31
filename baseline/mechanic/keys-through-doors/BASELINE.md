---
feature: Arrow keys that stay down through a door
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/movement.py
  - tuxemon/world/transition.py
  - tuxemon/event/eventmiddleware.py
  - tuxemon/platform/events.py
setup:
  map: spyder_cotton_town
  tile: [38, 28]
  variables: { spokencottonhacker: "yes", visitedcottoncafe: "yes", spokenmomcotton: "yes" }
  party: [[rockitten, 5]]
---

# Arrow keys that stay down through a door

## Summary

A key that is down when the player gets control on the new map walks the player on, at each door. What the key did
before that does not count. Upstream has no list of doors that walk on and doors that do not.

Frames are 1/60 s and count from the frame on which the new map is there. The player gets control on frame 66.

## Behavior

A key held from the old map until long after the arrival (output of each case):

- **B1** The player walks on, with the first step on frame 66: `east-road`, `route2-north`, `citypark-south`,
  `route1-south`, `cafe-out`, `scoop-in`, `paper-scoop-out`. On the way up `tile_pos` is the next tile on frame 67,
  on the way right and down only when the step ends, on frame 82. There is no other difference between 67 and 82.
- **B2** `char_face` in the door's event changes nothing: `route1-south` and `paper-scoop-out` have none, the
  others do.
- **B3** The player stands where the way is shut (`stairs-up`) and where a scene starts on arrival
  (`omnichannel-in`). At the café's door that scene is Mom with the phone, on the first time out. Later the
  player walks on (`cafe-out`).

Doors that turn the player round, so that the key points another way than the player looks:

- **B4** `stairs-down`: the player arrives looking down, turns to the key's side and walks on to the right. With left
  (`stairs-down-left`) there is a wall, and the player only turns.
- **B5** `tunnel-in`: Cotton Town (2,35) leads up to Cotton Tunnel (35,3), where the player looks down. The held key turns
  the player up again, into the door back. It goes in and out without end.

The key comes up, or changes, on the way:

- **B6** The player stands if the key comes up during the fade out (`before=5`) or before control comes back
  (`until=30`, `until=65`, `until=66`). At `until=67` one step has begun, and the player ends it.
- **B7** Another key pressed during the fade counts instead (`until=30 then=down`).
- **B8** With the run key down too, the first step is a walk of 16 frames and the next are runs of 9 (`citypark-south run=1`).

## Assets

None.

## Reproduce

```bash
for case in east-road route2-north citypark-south route1-south cafe-out scoop-in paper-scoop-out stairs-down \
  stairs-down-left stairs-up tunnel-in omnichannel-in "east-road before=5" "east-road until=30" "east-road until=65" \
  "east-road until=66" "east-road until=67" "east-road until=30 then=down" "citypark-south run=1"; do
  baseline/tools/run baseline/mechanic/keys-through-doors/capture.py $case
done
```

The first time out of the café is the event `Nu Phone Mom`. It was seen with `spokenmomcotton` not set.
