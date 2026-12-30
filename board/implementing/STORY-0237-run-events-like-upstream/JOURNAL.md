# Journal

## 2026-12-30, builder

The engine now follows `upstream/tuxemon/event/eventengine.py`: the open screen gets the key press, all
conditions are checked, true events start, running events step. Baselines: `baseline/mechanic/event-order`
(B1 to B31) and `baseline/mechanic/battle-results`.

Evidence:

- Loop, locks, keys, teleport, `init`, `load_yaml`, unknown names, Tiled `behav1`, battle results:
  `src/__tests__/event-loop.test.ts`. Old saves: `save.test.ts`.
- Healing center, three visits in the browser with upstream's `spyder_cathedral.yaml` put in the text cache:
  one nurse, one of each billing event, one dialog for each talk. Our own healing center file has no
  `load_yaml` until STORY-0262, which must also preload `spyder_cathedral`.
- Won, then lost against Roddick in the browser: both results are stored and only `Post Talk Roddick` runs.
- 73 spyder maps, 2 s each at tile (3,3): no event started twice.
- All scripts at the top of `qa/`, before and after. Five fail on both sides: `campaign-intro-playthrough`
  (phase 9 only), `combat-recharge-math`, `paper-town-bins-test`, `route2-billie-test`,
  `route2-trainers-test`. `indoor-camera-follow` failed twice before and passed after.

Left unticked:

- Intro, first monster and Paper Town scripts: `paper-town-bins-test` and phase 9 of
  `campaign-intro-playthrough` fail as on main. In the first, `walkTo` finds no path from (13,5) to (23,13).
  With the player put on the trigger the first monster scene runs to its end.
- Inventory: it was run and `engine-audit.yaml` is updated. The output is left for the landing, as TEAM.md says.

Differs from upstream on purpose:

- `load_yaml` events exist once on a second visit, not twice (B24). `init` runs on each entry (B26).
- Locks end when the map changes (B22). Events pause during battles and menus (B18).
- The arrow keys do nothing while an event walks the player (B7).
- A trainer battle that faints the whole party calls the whiteout we already had, unless controls are
  locked. Without it `Battle Confused` in Cotton Town starts again without end. STORY-0239 replaces this.

Event files that relied on the old engine, now as upstream: `Talk William Pre Battle` (omnichannel1) locked
and never unlocked; `Reject Dragons Cave` (cotton_tunnel) lacked `pathfind player,3,14`.
`qa/paper-town-blockers-test.ts` expected `Stop 2!` to run once on a tile where upstream repeats it (B31).

## 2026-12-30, reviewer

Changes requested. See `QA.md` and `todos/open/`. Todo 01 blocks: the player can walk away from a nurse and is not healed.

Rebased on main 0ad9a5c. Conflicts in `running.ts` and `types.ts` (main passes the event to `start`) and in
`save.test.ts` (kept both tests).

Fixed here: `create-npc.test.ts` used `engine.blocking` to see that the event waits for a picture. `blocking` now means that
an event holds the keys. Upstream creates characters at once and never holds the player, so the engine is right. The test now
checks that the next action has not run.

`loadEventsFromTiled` on all 99 `spyder_*.tmx` files: 2045 events, none different from a separate reading of the XML.
