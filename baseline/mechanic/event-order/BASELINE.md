---
feature: When map events start, run side by side and end
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/eventengine.py
  - tuxemon/event/running.py
  - tuxemon/platform/tools.py
  - tuxemon/event/eventmanager.py
  - tuxemon/map/loader.py
  - tuxemon/map/transition.py
  - tuxemon/event/actions/load_yaml.py
  - tuxemon/event/actions/pathfind.py
  - tuxemon/entity/path/controller.py
  - tuxemon/event/eventmiddleware.py
setup:
  map: spyder_paper_town
  tile: [25, 9]
  variables: {}
  party: [[rockitten, 5]]
---

# Event order

## Summary

On each frame upstream checks the conditions of every event, starts those that are true, and then gives
each running event a turn. The only event it does not start is one that still runs. Dialogs, menus and
locks hold back the keys, not the events.

`capture.py` adds small probe events, written as in a map file, to a campaign map and runs them on
upstream's engine. "Output `order`" is what `capture.py order` prints, and so on.

## Behavior

Start and repeat (output `order`):

- **B1** Two events whose conditions are true on the same frame both start on that frame.
- **B2** An event does not start again while it runs: `always` waits 0.5 s and starts 4 times in 2 s.
- **B3** An event whose conditions stay true starts again on the frame after it ends. `every frame` starts
  120 times in 120 frames.
- **B4** All conditions are checked before any action runs. `sees A` needs a variable that A sets on frame 1,
  and starts on frame 2.
- **B5** An event without conditions never starts.
- **B6** The player can walk while an event waits, if nothing locked the controls.
- **B7** An arrow key held and released while an unlocked event walks the player cancels that walk. The
  player stops at (25,12), not (25,14), and the event goes on.

Arrow keys while an event walks the player (outputs `walk`, `events`). The walk of the probe goes from (25,10)
to (25,14):

- **B32** Each arrow key cancels an unlocked walk when it comes up, also the one that points the way. The player
  finishes the step and the event goes on.
- **B33** A key that stays down does not cancel. The player gets to the goal, and then the key walks the player on
  from there. The event goes on only when the key is up and the player stands still.
- **B34** During a locked walk no key does anything. A key that is still down after the unlock walks the player on.
- **B35** `Afford Pay` (artshop) is a walk of one step, so a tap changes nothing. It takes the 50 gold in each case. With
  down held the player leaves through the door, and has paid.
- **B36** `No Pay` is one step onto the door. A tap changes nothing. With up held the player comes back and walks
  into the gallery to (2,4) without paying. The gate does not hold.
- **B37** `Cannot Affort` never starts and `Afford Pay` with less than 50 gold crashes the game, because `money_is`
  reads the "50" of the map file as the name of a variable, whose value is 0.
- **B38** `Devices, explain` (Cotton Scoop) walks the assistant and not the player. The player can walk away.
- **B39** `Reject Teleport to Dragon's Cave` (Cotton Tunnel, (3,16) to (3,14)): a tap stops the player at (3,15). A key
  that stays down walks on from (3,14); with down held the event comes again and again. No case gets past.
- **B40** `Spot Enforcer` (Omnichannel) is one step onto the door mat (2,13), which leads out. A tap changes
  nothing. With each key held the player gets out. With up held they go in and out again without end.

A key that turns the player on the tile where they stand (outputs `turn`, `doors`). The player rests on the tile and
looks another way:

- **B41** An event sees the player on the old tile and facing the new way, on frame 2 after the key press, in each
  of the four directions. If it takes control (`lock_controls`), the step does not happen.
- **B42** An event that takes no control (`wait`) does not hold the player, who walks on. On the way up and left
  its first frame already has the new tile in `tile_pos`, right and down not yet.
- **B43** So each door and question starts for a player who turns on it: the doors of the Scoop (30,34), the
  clinic (20,26) and the art shop (16,16) in Cotton Town, (19,9) and (10,27) in Flower City, and the lines of the
  art shop (1,9), (2,9) and the museum (1,9), (2,9).

Dialogs and keys (output `input`):

- **B8** Other events go on starting while a dialog is open: 60 times in 60 frames.
- **B9** The player cannot walk while a dialog is open.
- **B10** The key press that opens a dialog does nothing to its text, which still types itself out (36 more
  frames).
- **B11** The press that closes the last page does not start the event again. The next press does.
- **B12** Two events that open a dialog on the same frame show two dialogs, the later one on top
  (two-dialogs.png). One press closes the top one only.
- **B13** An event goes on after its dialog only when no dialog is open any more. After the first of two
  closes, neither event has gone on. After the second closes, both have.

Locks (output `locks`):

- **B14** `lock_controls` counts. When two events lock, the player is free after both unlock.
- **B15** No event sees a key press while the controls are locked.
- **B16** A lock that comes after a dialog opened takes the keys: a press does not close that dialog until
  the controls are unlocked.
- **B17** A battle does not touch the lock. Controls locked before `start_battle` are still locked after it.
- **B18** Events go on starting during a battle: 60 times in 60 frames.

Map change (output `teleport`):

- **B19** `transition_teleport` ends at once, so the event's next actions run during the fade. `char_face`
  after it sets the way the player faces on the new map.
- **B20** While a map change is on its way, a second `transition_teleport` does nothing.
- **B21** The map change drops each running event. What it had not done yet never happens.
- **B22** A lock outlives the map change. The event that would unlock is gone, so the player stays locked.
  No campaign event does this.

Choices (output `choice`):

- **B30** An event asks a question while a variable is set, and the answer starts an event that changes the
  variable (`Confirm Monster` in `spyder_paper_scoop.yaml`). The question opens once. Upstream gives the key
  press to the menu before it checks conditions, and the event that asked still counts as running then.
- **B31** `Stop 2!` in Paper Town repeats without end for a player without monsters on (1,14) to (1,17),
  because Dante stands in the only way out. No path from the town leads to these tiles, so no player
  sees this. Observed with `Game(map="spyder_paper_town", tile=(1, 14), party=[])`, not in capture.py.

`load_yaml` and `init` (output `reload`, `init`):

- **B23** `spyder_healing_center` has one nurse and one of each billing event on the first visit.
- **B24** On the second visit the nurse and the billing events are there too, but twice each. Talking to the
  nurse opens two dialogs (second-visit.png shows the top one). Upstream keeps the last 10 maps in
  memory with the events that `load_yaml` added (loader.py:101-117), so this looks like a bug.
- **B25** `spyder_timber_walledgarden1` runs its `init` event `Play Music` once on the first visit.
- **B26** On the second visit the `init` event does not run, for the same reason as B24: upstream removed
  it from the map it keeps in memory.
- **B27** An `init` event whose condition is false waits. It runs when the condition is true, and only once.

Mistakes in the data (output `unknown`):

- **B28** At an action that does not exist, such as `remove_noc` in `spyder_cotton_artshop.tmx`, the event
  stops: what came before is done, what comes after is not. It logs an error and other events go on.
- **B29** A condition that does not exist is false and logs an error, with `is` and with `not`.

## Assets

None.

## Reproduce

```bash
for part in order input choice locks teleport reload init unknown walk events; do
  baseline/tools/run baseline/mechanic/event-order/capture.py $part
done
baseline/tools/run baseline/mechanic/event-order/capture.py turn
for door in "town 0" "town 1" "town 2" "flower 0" "flower 1" "artshop 0" "artshop 1" "museum 0" "museum 1"; do
  baseline/tools/run baseline/mechanic/event-order/capture.py doors $door
done
```
