# QA: the sledgehammer, fishing and obstacles, 2026-12-30: PASS

Real browser, real keys. "After" was run on the last code, rebased on `main` 84f13e42; the rest on the same code before that rebase.

| Baseline | Checked | Result |
|---|---|---|
| item/sledgehammer, event/route3-boulder | from below (after), left and right: push, text without and with the hammer, use with mashed Enter, use again | as B1 to B6. One text, the hammer stays, the tile is free. Saved and loaded beside the boulder and on its tile |
| item/fishing_rod B2, B3 | Flower City, all keys mashed during the wait | the line shows, no menu, no step. A battle after about 5 seconds, or "The water ripples, but nothing bites." |
| B5 | caught, ran (after), won, lost | back on the same tile with the map's music and backdrop. After a loss at the stored place |
| B6 | Nudiflot 5 gave 50, Nebufin 15 gave 450 | factor 2 |
| B7 | Paper Town and Leather Town, each beside a door, and Route 1 | works. Nobody goes through the door |
| B9 | the bag in a battle with both tools and Tuxeballs | only the Tuxeballs |
| mechanic/obstacles B1 to B3 | Drokoro and Volcoli, each tile from each side, before and after the fight, after another map, after a load (after) | closed, then all open. Won, lost, ran; Volcoli also caught |
| B4, B5, B7 | both glass screens, closed and open, saved and loaded behind them | as upstream |

## Found

- The comment of `CUT_OFF_MAPS` said that tools open these maps. They don't: worked out from the maps' steps and doors, only surfing does.
  Corrected.
- For surfing, noted in STORY-0307: Volcoli's islet has no exit on foot, so with `CUT_OFF_MAPS` emptied a save on it opens at (18,18).
  The tiles of Drokoro are fine.

## Not checked

- City Park, Route 6, Candy Town and the port with the rod. The chance of 60 in 100 in the browser (a unit test has it).
- A loss against Drokoro, and catching him. Both monsters use the same kind of event.
