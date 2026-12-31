# STORY-0416: journal

## 2026-12-30: built

When an arrow key turns the player, `OverworldScene` first shows the turn to the events with `char_facing` (`EventEngine.onTurn`), and
starts the step only if none of them took control. This happens in the frame of the key press, so no frame is added.

- **Upstream** (`baseline/mechanic/event-order` B41 to B43, new): the event starts on the old tile in all four directions. Also played: the
  clinic's door, which the story had open, the art shop's, two in Flower City, and the lines of the gallery and the museum.
- **Each door tile with `char_facing`, all maps** (397 tiles, each from the three other directions, with frames of 17, 100, 270 and 500 ms, on a
  clock of our own): 4728 of 4764 open from the tile, on `main` 4446. The other 36 are the rubble of Cotton Tunnel (3,16) and `spyder_dragonscave`
  (16,1), whose events have more conditions. The same 36 stay shut on `main`.
- **Real keys**, hangs of 0, 100, 300 and 500 ms: the doors of the Scoop, the clinic and (19,9) in Flower City open, the lines of the museum
  and the gallery ask.
- **Rhythm**: random arrow and run keys, on `main` and here, with the same frames (some of 50 to 500 ms), 234 runs on 16 maps, 122574 frames.
  226 runs are the same in each frame, to the pixel, up to a door or a scene. The other 8 are this change: 6 times the gallery's question, and
  2 doors that open one frame sooner. Moving characters started from other places in some runs, and then only the player was compared.
- `qa/walkability.ts --live 24`: no differences in Cotton Town, Flower City, the museum and the art shop.

### What starts from another tile now

Only events that have `char_facing` and no button can change: the doors in the story's list, and these questions.

- `spyder_cotton_artshop` "Pay Up" and `spyder_leather_museum` "Pay Option" and "Pay Requirement", (0..2,9): they start on the line for a player
  who turns up there. Before, that player walked past. As upstream.
- "Reject Dragons Cave" in Cotton Tunnel looks down, and `main` saw that already. Trainers look for the tile only (`char_at`), so none changes.

## 2026-12-31: review passed

See `QA.md`.
