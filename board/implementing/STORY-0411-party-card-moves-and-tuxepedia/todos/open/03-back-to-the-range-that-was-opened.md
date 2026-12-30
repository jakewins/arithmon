# Todo: cancel on a page goes to the range that was opened

- Fact: `baseline/ui/journal` B7, "with the cursor on the range that was opened".
- Upstream: turning a page replaces only the page (`journal_state.py`, `replace_state`). The ranges below keep their cursor.
- Ours: open 1-20, press right twice, cancel: the cursor is on 41-60. `JournalScene.ts` takes the page shown last.
- If ours is meant, write it under "Deliberate differences" with the reason.
