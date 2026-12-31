# STORY-0293 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Nothing on this floor was changed in the review.

Real browser and real keys unless it says otherwise. Fights were played to the end, problems included.

| Fact | Result | Evidence |
| --- | --- | --- |
| Map, `spyder_nimrod_bottom` and `spyder_nimrod_room` | PASS | `qa/walkability.ts --live 24`: no differences. `qa/draw-order.ts`: no faults |
| Rebel, Bowie, Tru: sight, team, words, prize | PASS | From each tile of sight: as the baselines ($250, $700, $1200) |
| A loss to each, and another try | PASS | Wakes at the last centre, the money stays, the trainer fights again |
| Tru, lost at level 14, won at level 42 | PASS | A loss after 7 problems. A win with two monsters after 5 problems |
| Tru opens the way | PASS | The guard goes, (7,19) is free. In Flower City the two signs stop the player without a win; both are gone after one win, two wins, a load and another visit |
| Goliath behind the west door | PASS | Lost, back through the door, won, back into town, to Timber Town and back |
| Dr. Elara | PASS | NO, B, NO, YES: asks each time, then the memory once, then "I'm sorry you had to see that" |
| The room as the inn's stage | PASS | From the guestbook. The menu does not open there, so nobody can save there |
| Events | PASS | `scripts/import-maps.ts` writes the same files again |

## Remark

In a clinic a beaten party wakes with no health, and the nurse beside it heals. That is upstream's way and older than this story.

## Not checked

- Elara's memory beside upstream's pictures, step by step. The builder's comparison stands.
- The tile (3,18), where Jake vanishes at once. Read in the journal only.
