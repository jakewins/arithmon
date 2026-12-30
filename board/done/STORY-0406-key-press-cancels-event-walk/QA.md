# QA: a key press ends an event's walk

**Verdict: PASS**

- Baseline: `baseline/mechanic/event-order`, B7 and B32-B40
- Our commit: on top of STORY-0245, on `main` 0fe94cf. Rows say which `main` a run was on, if another.
- QA by: a reviewer agent, who did not write the change

The game was stepped by hand, frame by frame, with key events in the browser.

| Fact | Result | Evidence |
| --- | --- | --- |
| B7 | pass | Left held for 20 frames from the start of the walk (25,10) to (25,14): the player stops at (25,12), and the event goes on |
| B32 | pass, before the last rebases | Up, down and right tapped: the step ends, then the event goes on |
| B33 | pass, before the last rebases | Left stays down: the player gets to (25,14) and walks on, and the event goes on when the key is up |
| B34 | pass, before the last rebases | Locked walk, left tapped or held: to (25,14). A key that is still down walks on after the unlock |
| B35-B40, the listed events | pass, on 0429a2f | Each with no key, tapped, held and mashed keys, 60 and 12 frames a second: all end, the player is free |
| B36 | differs, accepted | `No Pay` always leaves by the door. Upstream lets a held key into the gallery for free |
| B37 | differs, ours works | Upstream run again with 10 gold: `ValueError: Cannot remove 50 money`. The game crashes. With 500 gold: 450 after. Ours with 10 gold leads the player to the door and keeps the 10 gold |
| All event walks of the copied maps | pass, on 0429a2f | 20 scenes: scoop queue, bins, first fight, Billie, both flashbacks, blockers, Cotton Town, café, art shop, tunnel, Omnichannel. 304 runs, none stuck. 114 more on 8f2b843, after the battle story |
| Gates | pass, before the last rebases | A key held at the gate and mashed keys, 60, 30 and 12 frames a second, without the confirm key at the gallery: the gallery, both blockers of Paper Town, Stop Cotton. 132 runs, no one gets past |

## Notes, as upstream

- `Nu Phone Mom` unlocks the keys before Mom walks away. A child can leave the map then, and `spokenmomcotton` is never set. Nothing
  else reads it, and she does not come again, because the player has the phone.
- If a character stands on (2,8) when the player pays, the 50 gold is gone and the player stays outside the gallery. The guard
  can then ask again. Upstream by B19 does the same, from source.

## Not checked

- The two points under "Not checked" in the journal.
- Real phones and touch.
