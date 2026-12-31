# Journal: STORY-0284

## 2026-12-31: played, no change needed

The maps, people and events came with STORY-0238, and the illness with STORY-0281. Everything below was played in the running game. No code or data
had to change, so this commit has only the board.

### Result for each fact

| Baseline                       | Same                     | Differs                                                 | Not checked                               |
| ------------------------------ | ------------------------ | ------------------------------------------------------- | ----------------------------------------- |
| map/spyder_wayfarer_inn1       | B1 to B4, B6 to B10, B12 | none                                                    | B5, B7: the music and sound by ear        |
|                                |                          |                                                         | B11: only (10,8) was tried, not each tile |
| map/spyder_wayfarer_inn2       | B1 to B7                 | none                                                    | B8: the music by ear                      |
| event/enforcers-flashback      | B1 to B6, B8             | none                                                    | B7: by ear                                |
| event/botbot-gift              | B1 to B8                 | B2: 119 HP, not 134                                     |                                           |
| battle/spyder_wayfarer1_victor | B1, B3 to B7             | B2: 1 to 15 HP less. Parties, money and XP are the same | B2: the techniques one by one             |

The HP differ because our monsters have no individual values yet (STORY-0409).

### The flashback

- It takes about 80 seconds with pages turned slowly, and ends at (9,6), visible, with the controls free. The note asks again after NO and after YES.
- **The menu cannot be opened in it.** Escape was pressed in each moment without an event; during events the code refuses it. So no save can be made in the middle.
- Made by hand all the same, a save in the room or in the inn with the answer `yes` plays the scene from the start and comes back. With `yes` on Route 3
  the scene would come at the next visit.
- A save in the room with `done` would leave the player there. Upstream's event sets `done` and leaves in one go, so the game cannot make it.
- **Without internet**: if the room's files do not load, the child sees "This place did not load." with "Try again" and "Go back". "Go back" leads to the
  same screen, because the answer is still `yes`. With the internet back, "Try again" plays the scene and returns. A reload of the page returns to the last save.
  The files are fetched ahead when the player enters the inn, so this needs a break before that.

### The trainers

- All nine: won, spoken to again, lost twice, and talked to from each side of B3. After a loss the player wakes at the stored place, no money is lost, and
  words and party are the same again.
- Morningstar, Bravo and Victor: seen on each of their tiles, also after a win (nothing happens). Victor's and Bravo's monsters are ill or healthy as in B6.
- Through the back door with a Rockitten 3: Victor sees the player at once, the loss leads to (11,9), and the player walks, saves, loads and leaves by the front door.

### Evidence

- `qa/walkability.ts` for both floors with `--live 24`, and for the ground floor also with `enforcers_response:done`: no differences.
- All seven doors and stairs of the inn, and both doors of Route 3, from each of their tiles that can be reached.
- Pictures of the choice, the meeting and the return beside upstream's.

## 2026-12-31: review passed

Nothing to change. Details in QA.md.
