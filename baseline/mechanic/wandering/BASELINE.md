---
feature: Characters that wander, run and wait
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/entity/behavior/base.py
  - tuxemon/entity/path/controller.py
  - tuxemon/entity/path/policies/reroute.py
  - tuxemon/entity/entity.py
  - tuxemon/movement.py
  - tuxemon/event/actions/create_npc.py
  - tuxemon/event/actions/char_wander.py
  - tuxemon/event/actions/char_run.py
  - tuxemon/event/actions/char_move.py
  - tuxemon/event/actions/pathfind.py
setup:
  map: spyder_route1, spyder_paper_town
  tile: [20, 13]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# Wandering

## Summary

A character that wanders takes one step a second in a random direction. It uses only steps that are open, so
it never turns to a wall. It stands still while the player next to it looks at it, and while a dialog, a choice
or the world menu is open. It goes on during a lock and during a battle.

"Output `pace`" is what `capture.py pace` prints, and so on.

## Behavior

Pace (output `pace`, Bjorn on Route 1, no box):

- **B1** 600 steps in 600 seconds. From one start to the next is 60 frames, each time. A step is one tile and takes
  16 frames at walking speed, 3.75 tiles a second.
- **B2** The four directions are about equally frequent (157, 157, 144 and 142). It can go straight back.
- **B3** `char_wander` with 0.3 gives a step each 19 frames, 0 means the default of one second, 8 means eight
  seconds. The limits of 0.5 and 5 in the action's description do not exist.

Where (outputs `reach`, `pace`):

- **B4** With a box, all four numbers, a character stays in the box. Without one it can get to each tile that the
  walking rules allow: Bjorn 284 tiles of Route 1, the monk 807 tiles of Cotton Town.
- **B5** These tiles include doors. 34 of the campaign's 43 characters that wander can get onto one. Nothing in the
  code keeps them off. No character can leave the map.
- **B6** `char_wander spyder_cottoncafe_cayden,1,7,10,10` has one number too few, so Cayden has no box.
- **B7** Seven characters, two on the first floor of the Scoop HQ and five on Route C, start on a tile without an open side, and
  stand still.

The player (output `look`):

- **B8** Next to the character and looking at it: no step in 20 seconds.
- **B9** Next to it and looking elsewhere: 20 steps in 20 seconds, none onto the player's tile.
- **B10** Two tiles away and looking its way: it moves.

Screens (output `screens`, one step each half second, so 19 in 10 seconds):

- **B11** `lock_controls`: it goes on, 17 steps in 9 seconds.
- **B12** A dialog, a choice, the world menu: no step in 10 seconds. A step that has begun when the screen opens
  is finished.
- **B13** A battle: it goes on behind the battle.

Two characters (output `blocked`):

- **B14** Two characters in a box of 2 by 2 stand still on the same tile in 224 of 3600 frames. Upstream does not
  reserve the tile that a step goes to, so this looks like a bug.

`char_run` (output `run`):

- **B15** On a character that stands still it does nothing.
- **B16** On one in mid-step, the next tiles go at 7.35 tiles a second, the player's running speed. That lasts until
  it stops. The next walk is slow again.
- **B17** Bjorn does not run after his text. He stands still while the player talks to him and looks at him, so
  `char_run` comes too early. In 20 seconds after it, all his steps are at 3.75.

A walk by an event, `pathfind` (output `blocked`):

- **B18** The player stands on the way: the character goes round, and the event goes on when it is there.
- **B19** The goal is the player's tile: the character stays, and the event goes on at once.
- **B20** The player takes the goal during the walk: the character stops where it sees that, next to the
  player, and the event goes on.

`char_move` (output `move`):

- **B21** `char_move x,down,left 2,up` takes exactly these steps and then the event goes on.
- **B22** With the player in the way it waits, for 5 seconds and more, and the event waits too. When the player is
  gone it takes the steps.
- **B23** The campaign uses it once: `Move Right` in Greenwash moves the player from (9,29) to (10,29).

## Where upstream allows what a player would call a fault

A character can stand on a door (B5) and two can share a tile (B14). A character in a narrow way never shuts the
player in for good: when the player looks away or steps back, it moves on within a second.

## Assets

None.

## Reproduce

```bash
for part in pace look screens run blocked move reach; do
  baseline/tools/run baseline/mechanic/wandering/capture.py $part
done
```

`reach` starts one game for each character and takes about 3 minutes.
