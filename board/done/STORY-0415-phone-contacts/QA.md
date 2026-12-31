# STORY-0415 QA

**Verdict: PASS** (2026-12-31). QA by: a reviewer who did not write the change. Real browser and real keys unless it says otherwise.

| Fact | Result | Evidence |
| --- | --- | --- |
| Dante's warning: words, both items, controls locked | pass | `qa/dante.png`; two texts, `app_contacts`, Mom 100 and Dante 80 |
| UP held from (29,26): plain, with ENTER mashed, with hangs of 400 ms | pass | The scene each time, then the door, never before the last page |
| Along the row (27,23) to the east, ENTER mashed, UP held too | pass | Dante spoke at (29,23), contacts came once |
| Round the corner from the east, walking and running | pass | Two texts, then the door. From the west the player walked past the corner in my test, so that side was not reached |
| Save before and after, a loss in Scoop after it | pass | Before: the scene still comes. After: no second one |
| Contacts page, B2 to B4, B7 | pass | `qa/choice.png` beside the baseline's choice.png. Without contacts only the heading, and keys do nothing |
| Six contacts with long names | pass | `qa/six-long.png`: nothing overlaps. The campaign has two |
| A call from a town, a route, a room and the tunnel (B5) | pass | "Phone keeps ringing but no answer!" each time |
| B8, the action run twice in the page, not by an event | pass | Without kind and strength: unknown, 50. The second call changed nothing |
| Save and load, three slots | pass | Each slot has its own contacts, an empty one stays empty |
| An older version (`main` fdc6e938) and back | pass | It drops the field. Back here: Mom 100 and Dante 80, with the steps of now |
| An old save with the app and no contacts, then Dante | pass | Both contacts, each once |
| B9, B10 | not checked | Unit tests and the builder's picture only |

## Walkability

Nothing changed. See STORY-0297.

## Deliberate differences

As in the journal: the lock in Dante's scene, and the variable before the walk back.
