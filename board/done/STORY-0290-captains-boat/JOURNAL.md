# Journal: STORY-0290

## 2026-12-31: built

The captain's events were there. New here:

- **The captain asks once in each state**, in Paper Town and Timber Town as already in Leather Town and Flower City: three places, four with `seentimber`, five with `seencandy`. In Timber Town
  without either note it is the list of three.
- `captains-boat.test.ts` checks the lists of all five towns in the four states, and that all five land on the same tiles.

Paper Town's events are not written by `import-maps.ts`, so that change is in `spyder_paper_town.yaml` itself, with a comment.

### Still open

Only the flashback in the Scoop of Flower City, which waits for the user's answer about the drinking.

### How the two unfinished towns are held back

The maps of Timber Town and Candy Port are there and can be walked. **Nobody can choose them today**: what sets `seentimber` (`Seen Timber 1` and `2`) and `seencandy` (`Seen Candy`) is in
`left-out-events.yaml`, for STORY-0297 and STORY-0303. Until then every list has three places. In Candy Port the captain stands but says nothing without `seencandy`, as upstream.
So a player who walks to the port before STORY-0303 must walk back.

### Can the player get stranded?

No case found.

- All 37 trips that were played land on upstream's tile, facing upstream's way, and the player can walk: all 25 pairs with the list of five, and the 12 of the list of three, but for Candy Port, where the captain is
  silent in that state. The list of four was opened and closed in the four towns that have it, not travelled with. The notes were set by hand.
- Cancel sets nothing and asks nothing again, in any town and state.
- Without money: the trips are free. Tried only for the question.
- A save on each landing loads there, and the captain asks again.
- **A loss after landing wakes the player at the last centre**: the boat does not change it. Tried after trips to Timber Town and Candy Port. With no centre stored it is the bedroom in Paper Town,
  where a captain is.
- Mashed keys lead to Paper Town from every town, as upstream. With Enter held for six seconds the player stayed in the town.
- From the captain in the mansion's cellar to the first trip: played with `foundcaptain` and `captainreturns` set by the story's own events.

### Old saves and `leaveNimrod` (wip/nimrod)

It takes `captainreturns:yes` as the sign of the boat. The mansion sets that when the captain is back, not the boat, and no trip sets anything. It fits: there is no captain in any town without it, so
nobody who came by boat is ever moved. It is also true for players who never took the boat, but those can't be behind Nimrod: Timber Town is offered only after a visit on foot, and the way there from the city needs a win over Tru.

### Result for each fact

| Baseline            | Same     | Differs                                  | Not checked                                                      |
| ------------------- | -------- | ---------------------------------------- | ---------------------------------------------------------------- |
| event/captains-boat | B2 to B8 | B1: one list for each state, as decided. | B3: the time was not measured. B8: both notes are left out today |

## 2026-12-31: review passed

See `QA.md`. The flashback in the Scoop is now STORY-0418.
