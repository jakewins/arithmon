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

## 2026-12-30, builder, after the review

- Todo 01: the seven nurse events heal, set the faint place, then lock around the fade and the wait, as upstream's
  `Heal Afford`. Checked in the browser with real keys at 1 HP, twice for each: Down held, and Space and Z mashed.
  Healed, no step and no extra dialog during the wait, controls free after it. A test guards the order.
- The same search over all 638 events, against upstream (events that wait or walk somebody without a lock):
  - Changed: `Afford Pay` (cotton_artshop) took the money before the walk. With 50 to 99 gold `Cannot Afford` could then
    start next to it. Now in upstream's order. 60 gold leaves 10, 150 leaves 100, 40 is refused, one dialog each.
  - Same as upstream, unlocked there too: `No Pay` (cotton_artshop), `Devices, no explain` and `Devices, explain`
    (cotton_scoop), `Nu Phone Mom` (cotton_town), `Spot Enforcer` and `Battle Enforcer` (omnichannel1), `Billie encounter`
    (route2), `Reject Dragons Cave` (cotton_tunnel). `First Fight - Win` and `- Lose` hold the lock of `- Start`.
  - `Cannot Afford` (cotton_artshop): our own dialog before upstream's walk. Nothing is lost.
  - Overlaps, where one event makes another's conditions true while it still runs: only `Afford Pay`.
- Todo 02: a repeated key is ignored for Space and Z in `OverworldScene` and `CutsceneScene`. Held for 3 s in front of a nurse
  (about 80 repeats sent): one dialog opened, none closed, for both keys. Other screens are STORY-0404.
- Todo 03: `battle_last_trainer` is set. A battle also stores location, turns and time. They are optional, so old saves load.
  `fighter` is not stored: it is always the player. The location is our map key, without upstream's `.tmx`.
- Todo 04: B7 is deferred to STORY-0406 by the coordinator, because STORY-0400 is rewriting movement.
- Scripts at the top of `qa/`: `campaign-intro-playthrough` (phase 4), `cotton-omnichannel-kickout`, `indoor-camera-follow` and
  `spyder-downstairs-test` fail with the same errors on a clean copy of main 0ad9a5c, without this story. They read the player
  after the map key changes and before the new scene has one. `paper-town-bins-test`, `route2-billie-test` and
  `route2-trainers-test` fail as noted above. `math-variants` needs arguments and was not run.

## 2026-12-30, reviewer, second review: PASS

See "Second review" in `QA.md`. The builder's table of events that wait without a lock holds for the ones a player meets
first. Those left alone match upstream. Rebased on main 39b81f7 (import lines in `save.ts` and `save.test.ts`).

The criterion on the `qa/` scripts stays open: `paper-town-bins-test` and `campaign-intro-playthrough` fail on main too. The same
scenes, played with real keys from New Game to Route 1, passed in the first review.
