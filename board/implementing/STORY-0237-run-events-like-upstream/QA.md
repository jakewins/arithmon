# QA: event engine

**Verdict: NEEDS FIX**

- Baselines: baseline/mechanic/event-order and baseline/mechanic/battle-results (upstream c6b44db)
- Our commit: d3f2027 (rebased on main 0ad9a5c)
- QA by: reviewer agent, who did not write the change

Blocking: todo 01 (the player walks away from a nurse unhealed; new on this branch). Todos 02 and 03 are small. Todo 04 needs a decision.

Facts were checked with events added to the running game's engine, as in `capture.py`.

## event-order

| Fact | Result | Evidence |
|------|--------|----------|
| B1, B4, B5 | pass | A and B start on frame 1, "Sees A" on frame 2, the event without conditions never |
| B2, B3 | pass | 121 frames: "every frame" 121 starts, "always" 4 to 5 starts in 2 s |
| B6 | pass, but see todo 01 | the player moves 37 px while an event waits. Our nurse events relied on the opposite |
| B7 | fail | the walk is not cancelled and ends at (25,14). Todo 04 |
| B8, B9 | pass | 109 starts in 109 frames with a dialog open; an arrow key moves the player 0 px |
| B10 | pass | 2 to 3 letters typed after the opening press |
| B11 | pass for tap, mash, held SPACE; fail for held Z | todo 02 |
| B12, B13 | pass | qa/two-dialogs.png, qa/one-dialog.png: one press closes the top one, no variable set until both are closed |
| B14, B15, B16 | pass | locked until the second unlock; the press is not seen; the dialog below stays open until then |
| B17 | pass | still locked after the battle |
| B18 | differs | 0 starts during a battle. See below |
| B19 | pass | faces left on arrival; Cotton tunnel door with real keys: in, stays, out |
| B20, B21 | pass | one teleport; the action after `wait 5` never ran |
| B22 | differs | the lock ends with the map. See below |
| B23 | pass | upstream's two files put in the cache: one nurse, one of each billing event |
| B24, B26 | differs | one of each on visits 2 and 3; `init` on each entry. See below |
| B25 | not checked | our game has no `spyder_timber_walledgarden1` yet (STORY-0238). A probe `init` event ran once |
| B27 | pass | 0 starts before the variable, 1 after |
| B28, B29 | pass | the rest of that event is skipped, both conditions are false, an error each, other events go on |
| B30 | pass | asked once, one choice shown, controls free |
| B31 | pass | `paper-town-blockers-test` |

## battle-results

| Fact | Result | Evidence |
|------|--------|----------|
| B1 to B6 | pass | win, loss, win against Graf: each condition as in the baseline; Marion stays false |
| B7 | pass | `fled` is false and logs an error |
| B8 | fail | `battle_last_trainer` is missing, the other three are right. Todo 03 |
| B9 | fail | the save has opponent and outcome only, oldest first. Todo 03 |
| B10, B11 | flagged | fleeing and a wild battle add nothing, as the source says |

## Walkability

No map.

## Side by side

two-dialogs.png: same stacking and same top dialog. Frame and font of the box differ, which this story does not touch.

## Deliberate differences

- B18, events pause in battles and menus: fine. Phaser pauses the scene, and no event was found that needs it.
- B22, a lock ends with the map: fine. A stuck player is the worse outcome, and no campaign event relies on it.
- B24, B26: fine. Both are side effects of upstream's map cache.
- B7: not forced by the browser. Todo 04.
- Whiteout after a lost trainer battle: fine until STORY-0239 replaces it. With a faint place the player wakes there, healed, with
  one "lost". Without one, Roddick, Confused and Cayden can fight again at once, without end until a win. The first fight
  with Billie sets the place before any battle, so only a save without it gets there. STORY-0239 should cover that case.

## Not checked

- B25 on its own map. The way the player faces after each of the 200 doors. `flashback:on` after its teleport.
- An exception thrown inside an action. The real length of upstream's "Threats" zones against ours.
- After the last rebase the 200 doors, old saves and the `qa/` scripts were not run again.
