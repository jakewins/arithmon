# LOAD in the pause menu loses unsaved play without a question

LOAD, then confirm on a used slot, loads at once. Two fast presses of a confirm key are enough, and LOAD is the line
below SAVE. The player was at (16,13), unsaved; after ENTER, ENTER he stood at the saved (20,13). Mashing the confirm
keys on LOAD lost the play in every run with a save.

Upstream loads at once too, and we have done so since STORY-0405. The coordinator's rule for this story is that mashing
never loses unsaved play, from LOAD too.

- Ask before the load as EXIT does: `askYesNo`, starting on NO. NO goes back to the list of slots.
- Only from the pause menu. From the title nothing can be lost, so no question there.
- Test: mash each confirm key on LOAD, fast, held and with hangs of 150 to 500 ms. The play stays.
- Write it in the journal as our choice, against baseline/ui/save-and-load.
