# QA: event engine

**Verdict: PASS, with battle-results B10 and B11 flagged and B7 deferred to STORY-0406**

- Baselines: baseline/mechanic/event-order and baseline/mechanic/battle-results (upstream c6b44db)
- Our commit: 546fe89 (rebased on main 39b81f7). The facts not named under "Second review" were checked at d3f2027
- QA by: reviewer agent, who did not write the change

## Second review

Only what changed since 0b6cebe. Todos 01 to 03 are fixed; the coordinator deferred 04 (B7) to STORY-0406.

| Check | Result | Evidence |
|-------|--------|----------|
| Seven nurses, each arrow held, SPACE and Z mashed | pass | 42 runs: healed before the lock, same pixel for all of it, controls free after |
| Lost battle afterwards | pass | wakes healed at the place that nurse set (six maps). `spyder_candy_cafe` never set one |
| Art shop fee | pass | 50, 60, 99, 100, 150 gold: 50 taken once, also mashed and with an arrow held; 40 and 49 refused |
| Held SPACE and Z (B11) | pass | sign, nurse, character, opening cutscene, through a door: one press; the next fresh press counts |
| Key released in the pause menu | pass | the first press after it opens the dialog |
| Page hangs 150 to 500 ms | pass, as main | one press closes one page, picks one choice, starts nothing again |
| `battle_last_trainer` (B8), stored fields (B9) | pass | old saves from main and May, a fought battle, save, reload: old results kept, new one with place, turns, time |
| Events without a lock met first | pass | Cotton Scoop both answers, Mom in Cotton Town left early or in her way, Billie on Route 2: nothing lost, nobody stuck |

Facts were checked with events added to the running game's engine, as in `capture.py`.

## event-order

| Fact | Result | Evidence |
|------|--------|----------|
| B1, B4, B5 | pass | A and B start on frame 1, "Sees A" on frame 2, the event without conditions never |
| B2, B3 | pass | 121 frames: "every frame" 121 starts, "always" 4 to 5 starts in 2 s |
| B6 | pass | the player moves 37 px while an event waits |
| B7 | deferred to STORY-0406 | the walk is not cancelled and ends at (25,14) |
| B8, B9 | pass | 109 starts in 109 frames with a dialog open; an arrow key moves the player 0 px |
| B10 | pass | 2 to 3 letters typed after the opening press |
| B11 | pass | tap, mash, held SPACE and held Z |
| B12, B13 | pass | qa/two-dialogs.png, qa/one-dialog.png: one press closes the top one, no variable set until both are closed |
| B14, B15, B16 | pass | locked until the second unlock; the press is not seen; the dialog below stays open until then |
| B17 | pass | still locked after the battle |
| B18 | differs | 0 starts during a battle. See below |
| B19 | pass | faces left on arrival; Cotton tunnel door with real keys: in, stays, out |
| B20, B21 | pass | one teleport; the action after `wait 5` never ran |
| B22 | differs | the lock ends with the map. See below |
| B23 | pass | upstream's two files put in the cache: one nurse, one of each billing event |
| B24, B26 | differs | one of each on visits 2 and 3; `init` on each entry. See below |
| B25 | pass | upstream's `init` event, read from its .tmx, starts once on a map entry. Our game has no such map until STORY-0314 |
| B27 | pass | 0 starts before the variable, 1 after |
| B28, B29 | pass | the rest of that event is skipped, both conditions are false, an error each, other events go on |
| B30 | pass | asked once, one choice shown, controls free |
| B31 | pass | `paper-town-blockers-test` |

## battle-results

| Fact | Result | Evidence |
|------|--------|----------|
| B1 to B6 | pass | win, loss, win against Graf: each condition as in the baseline; Marion stays false |
| B7 | pass | `fled` is false and logs an error |
| B8 | pass | all four variables, also after a reload |
| B9 | pass | opponent, outcome, location, turns and time, oldest first. See below for the fighter |
| B10, B11 | flagged | fleeing and a wild battle add nothing, as the source says |

## Walkability

No map.

## Side by side

two-dialogs.png: same stacking and same top dialog. Frame and font of the box differ, which this story does not touch.

## Deliberate differences

- B18, events pause in battles and menus: fine. Phaser pauses the scene, and no event was found that needs it.
- B22, a lock ends with the map: fine. A stuck player is the worse outcome, and no campaign event relies on it.
- B24, B26: fine. Both are side effects of upstream's map cache.
- B7: STORY-0406.
- B9: `fighter` is not stored, as it is always the player. The location has no `.tmx`.
- Whiteout after a lost trainer battle: fine until STORY-0239 replaces it. With a faint place the player wakes there, healed, with
  one "lost". Without one, Roddick, Confused and Cayden can fight again at once, without end until a win. The first fight
  with Billie sets the place before any battle, so only a save without it gets there. STORY-0239 should cover that case.

## Not checked

- The way the player faces after each of the 200 doors. `flashback:on` after its teleport.
- An exception thrown inside an action. The real length of upstream's "Threats" zones against ours.
- After the last rebase only the unit tests, old saves and the healing center were run again.
- Billie does not walk up on Route 2: no path from (3,15) to (1,10). Same on main.
