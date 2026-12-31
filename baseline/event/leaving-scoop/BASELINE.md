---
feature: The ways out of Scoop, and where a loss leads
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop1.tmx
  - mods/tuxemon/maps/spyder_scoop2.tmx
  - mods/tuxemon/maps/spyder_scoop3.tmx
  - tuxemon/event/actions/teleport_faint.py
setup:
  map: spyder_scoop2
  tile: [1, 4]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`
  party: [[rockitten, 80]], for the losses level 5
---

# The ways out of Scoop

## Summary

Nobody is trapped. From the office a door leads to Timber Town without a fight, after a question. Who loses on the floors above wakes in the office, healed, and can walk out. Who loses in the hall wakes at the place stored before, mostly a clinic.

## Behavior

### The question

- **B1** On (3,3), the tile before the door, each time: "Are you sure you want to leave Scoop HQ?", then YES and NO, YES under the cursor (leave-1.png). Reese turns to the player and back.
- **B2** YES walks the player to (4,3) and out to Timber Town (17,20), facing right (output `yes`).
- **B3** NO walks them to (4,4) (output `no`). `leavescoophq` is cleared after both, so the question comes again next time.
- **B4** Back closes the menu and the question comes again at once (output `cancel`). Only YES or NO ends it.

### Losses

- **B5** The stairs from the office up to floor 3 store the office, (4,4), as the place to wake (output `upstairs`).
- **B6** A level 5 party lost to Alyssa on floor 3, the first trainer there. The player woke at (4,4) with full HP and all their money. Two steps on the question came, YES led to the town, with no fight on the way (output `upstairs`). The office isn't a clinic, so the party isn't at 0 HP there.
- **B7** A level 5 party lost to Paine in the hall. The player woke in the clinic that was stored before, with 0 HP, as in every clinic (output `weak`; `baseline/event/whiteout` B17).
- **B8** The office stays the place to wake after leaving. A loss on Route 5 led back into it, healed (output `upstairs`). That lasts until another place is stored, such as by entering a clinic.

## Every event

| Event                   | Fact   |
| ----------------------- | ------ |
| Leaving Scoop HQ        | B1, B4 |
| Leaving Yes, Leaving no | B2, B3 |

## Looks like a fault upstream

- B8: a player beaten on a road wakes up in an office of the people they fight.

## Notes

- Not observed: a loss on the top floor that ends in the office. Its doors store the same place (`spyder_scoop4.tmx`, "Teleport to Scoop 3").

## Assets

None of its own.

## Reproduce

```bash
for m in yes no cancel weak upstairs; do baseline/tools/run baseline/event/leaving-scoop/capture.py $m; done
```
