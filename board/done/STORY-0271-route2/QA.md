# QA: Route 2

**Verdict: NEEDS FIX. A load can bring Billie back for a player who has won (todos/open/01).** Nothing else was found.

- Baselines: baseline/map/spyder_route2, baseline/battle/spyder_billie-route2, baseline/battle/spyder_route2_roddick.
- Our commit: 2d714cc0 on `main` a7375dd8. Real keys in headless Chromium.
- QA by: a reviewer who did not write the change.

## Old saves

| Save | Result |
|---|---|
| 32 saves of all versions, loaded here and on `main` | the same session in every field, apart from the random ids |
| Eight of the builder's saves, May and `main`: won, lost, not met | right |
| Won, then lost to Billie on Route 4, A, 6 or in the hospital | Billie stays beaten |
| No record at all, with and without the variable | not changed |
| Old loss on Route 2 that counted as a win | Billie comes again |
| **Won on Route 2, left early, came back and lost: a real save** | **fail: Billie comes again** |
| **Won on Route 2, then a draw** (made by hand) | **fail: Billie comes again** |

In saves of May and this morning only the last result is kept. Who won there, left early and then lost cannot be told from who only lost.

## Billie

| Check | Result |
|---|---|
| Win, then out by (0,8) with the key held, by (0,9) with mashed keys, by (0,8) with hangs of 400 and 500 ms | the win counts, also after a load |
| Win, then to the City Park | the win counts |
| Saved during the last words, and 0, 700 and 1500 ms after them | after the load Billie is gone, the player is free, the win counts |
| Held keys, mashed keys, hangs of 450 ms from the door to the end | one battle, one win |
| Loss from Cotton Town's side at (1,9), and from the other side | wakes healed at the stored place, no win, also after a load. On the way back Billie comes with the same three |
| Wild monster on the same step, won | first the wild battle, then Billie |
| Wild monster on the same step, lost | wakes at the stored place, no fight with Billie, no win. Billie waits on the way back |
| All monsters at 0 HP on the tile | wakes at the stored place, no win |

## Baseline facts

| Fact | Result |
|---|---|
| Map B2, B3 | pass: walkability.ts, no differences (without live keys) |
| Map B5, B6, B7, B10, B11 | pass |
| Map B4 | north and west exits pass. Brideswood not checked |
| Map B1 pictures, B9, B12 | not checked by the reviewer |
| Billie B1, B4, B6 to B9 | pass (qa/route2-billie-test.ts and the checks above) |
| Billie B2 way, B3 pictures, B5 other starters | not checked by the reviewer |
| Billie B10, B11 | differ on purpose, accepted |
| Trainers B1, B2, B6 | words after a win, party and prize pass. XP not checked |
| Trainers B3 | at 12:00 and 23:00: the last tile of the sight starts the battle, one past it does nothing |
| Trainers B4, B5, B7, B8 | not checked by the reviewer |

A key held through a door: STORY-0414. The checks (format, lint, tsc, 1175 tests, build) pass.

## Second look, by the coordinator

PASS. The fault above is fixed in the commit "a win over Billie on Route 2 counts for good". Read, not played again:
a recorded win on Route 2 always sets `route2billie`; a loss removes it only if no win that may be from Route 2 is
recorded. The builder of the fix loaded the reviewer's save (won, left early, lost) through the Load screen, and Billie
stays away. Still open: the points under "Not checked".
