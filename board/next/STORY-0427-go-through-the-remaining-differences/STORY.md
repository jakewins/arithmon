# STORY-0427: go-through-the-remaining-differences

## Description

Of upstream's 2,449 campaign events, 140 differ from ours and 18 are missing (`board/campaign/INVENTORY.md`). Many are on purpose (`scripts/campaign/left-out-events.yaml`). Sort them all, so that what is left is on purpose and explained.

## Acceptance Criteria

- [ ] Each of the 158 has one of: fixed; on purpose, with the reason; waits for the user (such as STORY-0418).
- [ ] The inventory can tell "on purpose" from "not yet looked at", and shows none of the latter.
