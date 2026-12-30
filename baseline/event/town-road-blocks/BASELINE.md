---
feature: The road blocks that keep a player without a monster in Paper Town
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [14, 3]
  variables: {dantefirst: "yes", dantebin: null, firstfightdue: null, firstfightend: null, mymonchoice: null}
  party: []
---

# Road blocks in Paper Town

## Summary

Without a monster, a player who goes north is stopped by Dante and walked back to (13,3). A second block guards
the west edge, but a player on foot cannot get to it. In the original that second block never ends.

"Output `north`" is what `capture.py north` prints, and so on.

## Behavior

North, `Stop!` on (13,1) and (14,1) (output `north`):

- **B1** The event starts on the step onto (13,1) or (14,1), if the party is empty. The player cannot move during it.
- **B2** From (14,1): Dante appears at (15,8), walks straight up to (15,1) and looks left at the player. The player
  still looks up (north-1.png).
- **B3** From (13,1): Dante goes to (14,1), next to the player, and looks left.
- **B4** Three pages: "Hey! What do you think you're doing?", "It's not safe to go into the wilds unless you have a
  tuxemon.", "Come buy one from our shop." (north-1.png to north-3.png).
- **B5** Then the player walks to (13,3) and looks down. Only then does Dante walk down column 13 to (13,14) and
  disappear. The player gets control when he is gone, about 5 seconds after the last page.
- **B6** The player can then walk on in each direction. The next step onto the row starts it again, with the same
  words.
- **B7** With a monster in the party nothing happens on the row (output `open`).
- **B8** With a monster and `firstfightdue` not set, (14,0) does nothing: the player stands on it and is free. With
  `firstfightdue` `no` it leads to Route 1 (14,19), facing up (output `open`).

West, `Stop 2!` on (1,14) to (1,17) (output `west`):

- **B9** There is no path on foot. (2,14) is the last tile, and `left` held there for a second does not move the
  player. Only a swimmer gets onto x=1, and the surfboard comes from Timber Town.
- **B10** For the record, with the player put on (1,14): Dante appears at (19,13), walks to (2,14) and says the same three
  pages (west-1.png to west-3.png).

## Looks like a fault upstream

- `Stop 2!` never ends. Dante stands on (2,14), the only way out, so `pathfind player,4,12` does not move the player.
  Dante leaves, the player is still on (1,14), and it starts again: three rounds of three were recorded, and the
  player never got control. Do not copy the loop. As nobody gets there without a monster, it does no harm upstream.

## Assets

- mods/tuxemon/sprites of `spyder_dante`: see `baseline/event/scoop-queue`.

## Reproduce

```bash
for part in north west open; do baseline/tools/run baseline/event/town-road-blocks/capture.py $part; done
```
