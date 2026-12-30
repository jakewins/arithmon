# Journal: STORY-0406

## 2026-12-30: built

### What upstream does

New facts B32 to B40 in `baseline/mechanic/event-order` (`capture.py walk` and `events`). The story says that an arrow key
cancels the walk. More exactly, the key cancels when it comes up. One that stays down does not cancel: the player gets
to the goal, the key walks the player on from there, and the event waits until the key is up and the player stands still.

### What changed

- `OverworldScene.letKeysEndWalk` ends the player's walk when an arrow key comes up, or when one is down while the player has
  to wait. It does nothing during a lock, a text or a map change. Escape ends the walk too and opens the menu
  (upstream from source: `WorldState.pause`).
- `engine.blocking` is only about open screens now. `movesPlayer` is gone.
- `isOnWalk` in `src/game/event/walkers.ts` lets the event wait while an arrow key is down (`ctx.walkKey`).

### Evidence, in the browser with real keys (`qa/local/event-walk.ts`)

The walk of B7, (25,10) to (25,14):

| Keys             | Tapped in mid-walk     | Held                                                         |
| ---------------- | ---------------------- | ------------------------------------------------------------ |
| Unlocked         | (25,12), event goes on | to (25,14) and on from there, event goes on after the key is up |
| `lock_controls`  | (25,14)                | (25,14), and on from there after the unlock                  |

Both rows are the same upstream, for left, down and up.

The listed events, each with no key, up and left tapped, and all four held:

| Event                | Here                                                                                    | Upstream |
| -------------------- | --------------------------------------------------------------------------------------- | -------- |
| Afford Pay           | One step to (2,8). Taps change nothing. Always 50 gold. Held down: out by the door, paid | the same |
| No Pay               | One step onto the door (2,10), and out, with each key                                   | out, but held up goes on into the gallery without paying, held left or right stays inside |
| Cannot Afford        | As No Pay, after a text                                                                 | never starts: with less than 50 gold the game crashes (B37) |
| Devices, explain     | The player does not walk, the assistant does. Held right walks away after the text       | the same |
| Reject Dragons Cave  | Tap: stops on (3,15). Held: on from (3,14). Held down: the text comes again              | the same |
| Spot Enforcer        | One step onto (2,13), and out, with each key                                            | the same; held up goes in and out again without end |

No event leaves the player stuck or past a gate.

### Difference from upstream

At the end of a walk the events of the tile come first here, then the held key. So the door of the art shop always opens after
`No Pay`, and no one gets into the gallery for free.

### Not checked

- An unlocked walk that a text of another event interrupts. Upstream ends the walk (from source), ours goes on. No
  campaign event was seen to do this.
- Shift during an event's walk. Upstream lets the player run then (from source, `MovementMiddleware`), ours walks.

## 2026-12-30: reviewed, passed

Rebased on `main` 0fe94cf, on top of STORY-0245. `QA.md` has the evidence. Upstream was run again for B37: it does crash.
