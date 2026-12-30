---
feature: The hacker keeps the player from Route 2
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_town
  tile: beside (38,28) or (38,29)
  variables: spokencottonhacker yes
  party: driver default
---

# The road block at Cotton Town

## Summary

Until the player has been to the talk in the café, the hacker brings them back from the way to Route 2. "Output `37 28 r`" starts on (37,28) and
steps right.

## Behavior

- **B1** It starts on (38,28) and (38,29), from the left, from above and from below, as long as `visitedcottoncafe` is not `yes`.
- **B2** The player is locked. The hacker appears at (31,23), walks to the tile left of the player, (37,28) or (37,29), and says: "Hey, that's not cool! You have to come to
  my talk at the cafe before you run off!" (stop-1.png)
- **B3** The player is walked to (36,28), the hacker to (35,28): "The Cafe is located on the other side of these houses." (stop-2.png)
- **B4** The hacker walks back to (31,23) and is gone. The player is free on (36,28). From (38,28) the player walks around the hacker by y=29 and ends facing up;
  from (38,29) by y=28 and ends facing left.
- **B5** No variable is set. The scene comes again each time (outputs, "again").
- **B6** With `visitedcottoncafe:yes` nothing happens, and the player gets to Route 2 (0,8) (output `open`).
- **B7** It comes in the same way for a player who comes from Route 2 without having been in the café. They stand on (38,28) after one step
  (output `back`).

## Every branch

Event "Stop! Cotton": B1 to B7. There is no choice.

## Notes

- The two walks may cross in other ways when somebody stands in the road. Not seen.

## Assets

- Sprite of `spyder_cottontown_hacker`.

## Reproduce

```bash
for s in "37 28 r" "37 29 r" "38 27 d" "38 30 u" open back; do baseline/tools/run baseline/event/road-block-at-cotton/capture.py $s; done
```
