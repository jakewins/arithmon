---
feature: Mom and the hacker before the cathedral
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_healing_center
  tile: [6, 9]
  variables: spokencottonhacker, kernelquest and bumpintomom yes
  party: driver default
---

# The kernel quest begins

## Summary

After the radio tower, a talk in the cathedral sets `bumpintomom` (`baseline/map/spyder_healing_center` B11). Outside, Mom and the hacker tell of the data center.
"Output `begin`" is what `capture.py begin` prints.

## Behavior

- **B1** It starts on (20,27), before the cathedral, when `bumpintomom` is `yes` and `kernelquestbegin` is not. Leaving the cathedral lands there.
- **B2** Mom appears at (18,33), the hacker at (24,33). They walk up at the same time, Mom to (20,28) below the player, the hacker to (21,27) at the right.
- **B3** Pages (kernel-1.png to kernel-9.png), with half a second between speakers:

  | Page | Player looks | Text |
  |---|---|---|
  | 1 | down, Mom | "Talk about a parting shot!" |
  | 2 | | "Omnichannel seems to have pulled the plug on the region's computer network." |
  | 3 | | "At least, I hope it's nothing more serious than that." |
  | 4 | right, hacker | "Great work on Tuxepedia, my friend." |
  | 5 | | "You're our top contributor." |
  | 6 | down, Mom | "!!!" |
  | 7 | right, hacker | "Right, right!" |
  | 8 | | "There's a data center along the river to the north-east of Timber Town." |
  | 9 | | "If Omnichannel's done anything to the computer network, they would have done it there." |

- **B4** The player turns down. Both walk back to where they came from and are gone. `kernelquestbegin` is `yes`, and the player is free.
- **B5** The town's music goes on. On the tile again: nothing.
- **B6** Without `bumpintomom` nothing happens (output `not`).

## Every branch

Event "Kernel Quest": B1 to B6. There is no choice.

## Assets

- Sprites of `spyder_papertown_mom` and `spyder_cottontown_hacker`.

## Reproduce

```bash
for s in begin not; do baseline/tools/run baseline/event/kernel-quest-begins/capture.py $s; done
```
