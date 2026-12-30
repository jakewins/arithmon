# Journal: STORY-0245

## 2026-12-30: built

### What upstream does

`baseline/mechanic/wandering` (B1 to B23) and `baseline/npc/spyder_papertown_mom` (B1 to B6) have the facts. In short: one
step each second in a random open direction, inside the box if the event gives one. A character stands still while the
player next to it looks at it, and while a dialog, a choice or the menu is open.

### What changed

- `src/game/world/wander.ts`: when a character takes a step and where to. `create_npc ...,wander` and `char_wander` set it.
- `src/game/world/walker.ts`: a walker now holds its walk (`walk`), and the scene moves it on each frame. Before, each
  `pathfind` action did that. The actions only start a walk and wait, as upstream. `char_move`, `char_run` and
  `char_stop` work on the same two fields, `walk` and `speed`.
- A walk to a ledge ends where the ledge puts the walker. Before, it never ended.
- `rescueTile` does not choose a tile where an event puts a character. If the player is already on one, they stay.
- A character that wanders has to be on the next tile for a talk. Others can still be two tiles away, because our nurse
  stands behind her counter (STORY-0262).
- QA: `pathfindNpcTo` sent the target to the walker. No script in `qa/` used it. New: `walkToNpc` in the harness and
  `window.A.setSuppressWander`.

### Where story and upstream disagree

- "A character stops during cutscenes": upstream's go on while the controls are locked (B11). So do ours. They stop for a text.
- "Bjorn starts to run": he never does upstream (B17), because he stands still when `char_run` comes.

### Differences from upstream, on purpose

- Upstream's characters can stand on a door: 34 of 43 can get to one (B5). Ours never choose a door, or a ledge that
  ends on one or outside the box.
- Upstream's can share a tile (B14). Ours cannot: a step keeps its tile.
- Ours stand still during a battle, because the map stops.

### Evidence

- `src/__tests__/wander.test.ts`: Mom visits the same 25 tiles as upstream, one step a second. 20 minutes on each of
  our maps with such characters: no door, no shared tile, none off the map.
- Real browser, `qa/local/wander-live.ts`: 31 places of Mom in 30 s, all in upstream's list. The talk with the Space key
  stops her and turns her. Still during the text, the menu, and while the player looks at her. A character goes round the
  player; with the player on the goal the event goes on; `char_move` into the player waits; `char_run` gives 7.35.
- `qa/draw-order.ts`: no faults on 22 maps and with real keys.
- `qa/walkability.ts --live 24`: downstairs and Paper Town have no differences. Cotton Town has 5, all doors, and the
  Cotton Cafe one, the place of the barmaid. These are in our event files, which this story did not change.
- 16 scripts of `qa/` pass. Two needed `walkToNpc`: `spyder-downstairs-test` and `campaign-intro-playthrough`.

`qa/walkability.ts` stops all characters from wandering before it starts, so none walks into a check with real keys.
For a character that wanders it checks that it exists, and not where, because its place in the export is chance. It
lists these characters.

### Bjorn on Route 1, for STORY-0256

He stays on (13,12) and does not wander: he is a fighter of ours. With `wander` he could stand on upstream's (13,11). A test
shows that he leaves as soon as the player above him looks away. Without `wander`, (13,11) still shuts the player in, as STORY-0400 found.
Once he wanders, he can take a one-way ledge and not come back up, as upstream.

### Not checked

- The maps of the other wandering characters in play (STORY-0256 and later stories). Only the 20 minute test ran them.

## 2026-12-30: reviewed, passed

`QA.md` has the evidence and the findings, none of which block. Rebased over STORY-0235, 0252, 0405, 0249 and 0407. The conflicts:

- `OverworldScene.ts`: the import of `collision`.
- `walker.ts`: `Walker` keeps `route`, `walk` and `speed`. `followRoute` calls `takeStep`, so that running still works.
- `engine.ts`: both `isWorldOnTop` and `showsText` stay.

Dante now wanders in the scoop, which closes map fact B8 of STORY-0252. The review changed one line of `qa/indoor-camera-follow.ts`.
