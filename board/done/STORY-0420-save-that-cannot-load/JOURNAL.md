# Journal

## 2026-12-31: built

Upstream first (`baseline/ui/save-and-load` B19, B25, played): it stops with an error for damaged text, a missing part and
an unknown map, and loads a newer version as if it were its own. So the message and the safe question are ours.

Before, with one field of a save damaged at a time, in six ways each:

- 80 cases: the slot looked good, and ENTER did nothing. An unknown map and a missing party are among them.
- 10 cases (damaged version, no player, no place): the slot said only "Slot 1", and the cursor went past it.
- 7 cases: an error after the running game was already wiped.
- 26 cases: loaded, with a monster without level or health.
- With only damaged saves the title had no Load, as if the game was gone.
- On the save screen ENTER, ENTER saved over the damaged game.

Now `readSlot` builds the same parts as `loadGame`, so the slot and the load always agree, and all that can fail
comes before the running game is replaced. A test damages each field of a save and checks that.

- A save whose monsters are all unknown does not load: the player would stand there without a party, and the next save
  would lose them for good. If only some are unknown, the rest still loads, as before.
- A wrong facing is not worth a lost game: the player looks down.
- On the save screen the text comes first and then OVERWRITE, KEEP, DELETE with the cursor on KEEP.

Played with real keys at 256x144 and 1024x576, with slots 1, 2, 4, 5 and the autosave each damaged in another way.
40 quick ENTERs on the save screen changed nothing. Slot 3 loaded, and New Game started.

Not covered: numbers outside the party that are text, such as the money, still load as they are. An `autosave` action
would replace a damaged autosave, but the campaign has none.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). One fix: a slot is read again when it is chosen, because another tab can have saved there.
