# QA: STORY-0284 The Wayfarer Inn

**Verdict: PASS**

By a reviewer who did not write the change, on 2026-12-31, in headless Chromium with real keys. The player was put next to each person or door.

| Check | Result |
|---|---|
| All nine trainers, talked to from one side each, and beaten | the battle comes, they stay beaten, the player walks |
| Seen: Morningstar at (2,3), Victor at (11,2) and (12,2), Bravo at (13,3) | the battle comes. Bravo does not see (12,3) |
| Three doors of Route 3, all doors and stairs of both floors | the tile and direction of the baseline |
| A loss after the front door, after the back door, and upstairs | wakes at (11,9) with full HP, no money lost |
| Norm | heals, the illness stays |
| Botbot: NO; YES with 1, 5 and 6 monsters; mashed with A, and with A and B | once. All ill; with six the Botbot goes to the shelter healthy |
| The note: NO; YES calm (30 s) and mashed (20 s) | all pages, back to (9,6), the player walks |
| No internet at the note: Try again when it is back | goes on |
| No internet: Go back | the same screen again. A page reload brings him to his last save, also without internet |
| `qa/walkability.ts --live 24`, both floors | no differences |

## Not checked

Every other side from which a trainer can be talked to. A page reload in the middle of the flashback. Walkability after the note.
