# QA: characters that move

**Verdict: PASS**

- Baselines: `baseline/mechanic/wandering`, `baseline/npc/spyder_papertown_mom`
- Our commit: a47196a, alone on `main` 182327f (STORY-0407). `main` moved often during this review, so rows say where they ran:
  (alone) that commit; (0406) with STORY-0406 on top, on `main` 8f2b843 (STORY-0249); (early) with STORY-0406 on top, before the maps, save slots, scoop
  and battle stories came to `main`, and not run again.
- QA by: a reviewer agent, who did not write the change

## What was checked

| Fact | Result | Evidence |
| --- | --- | --- |
| Pace (B1, B3) | pass (0406) | Mom free in the browser: a step each 1016 ms, wall clock. (early) With `char_wander` 0.3 a step each 19 frames, with 8 each 481 |
| Looked at, looked away (B8, B9) | pass (0406) | Player beside Mom and facing her: no step in 4 s. She moves again when the player looks away |
| Screens (B11, B12) | pass (0406) | Still in a dialog, a choice, the pause menu and (early) a shop, and she goes on after each. She goes on during a lock. (early) A dialog or choice opened in mid-step, 6 times: she finishes the step and stands on a whole tile |
| Battle (B13) | differs, accepted | Ours stand still, because the map stops. They go on after it |
| Map change, save and load | pass (alone) | Mom in mid-step beside the player, Save in the pause menu, walk away, then Load, from the menu and from the title, 4 times: right place, the player can walk. (early) Out by the door and back 3 times with her in mid-step. (early) A save on the tile where an event puts a wanderer, 4 places: the player can walk away |
| A map that loads slowly | pass, on 2d0c317 | The next map's files held back 3.5 s, 4 doors. Characters start at the normal pace, without a burst of steps. The first gap can be 0.87 s on a loaded machine |
| Mom's talk (npc B3-B5) | pass | Real Space key, 4 talks (0406): she turns to the player each time. The words: `qa/spyder-downstairs-test.ts` |
| No shared tile (B14 differs, accepted) | pass (0406) | All characters of 5 maps made to wander 20 times as fast, with the player walking at random and slow frames, 2400 frames each: none |
| Order of drawing | pass (0406) | A second checker read each drawn frame of those runs: 0 faults. (early) The same on 6 maps, about 5000 overlaps: 0 faults. `qa/draw-order.ts` on `main` 0fe94cf: no faults |
| Event walks still end | pass | 20 scenes, 60 and 12 frames a second, with no key and with mashed keys: 152 runs (alone), none stuck |
| Dante in the scoop, `baseline/map/spyder_paper_scoop` B8 | pass | He starts on (11,6), a step a second, 9 to 29 different tiles a minute in 3 runs, x 3-12 and y 3-7. `qa/walkability.ts --live 24` for the scoop: no differences. This was the last open fact of STORY-0252 |

## Can a player be shut in?

These runs are (early), except the event walks.

- Not for good. For one wanderer at a time, with and without the characters that stand still, each pair of tiles on all 7 maps
  can still get the player out (up to 650,000 pairs on Cotton Town).
- For a time, yes, as upstream: a character that is looked at stands still. A simulated child who tries another key
  after 2 s of pushing always got out, 200 walks a map. The longest hold was 44 s in the art shop and at most 26 s
  elsewhere. In the art shop 5% of the walks were held for more than 15 s. A child who only ever pushes one key waits for ever (61 of
  194 walks in the art shop, 17 of 197 downstairs). Characters that stand still were left out of this simulation.
- A character on the goal of an event walk, or in its way: 12 cases, each with a character that moves on. All events end (0406).
  With a character that never moves, Stop Cotton repeats for as long as the way is shut. No character there does that.

## Findings, not blocking

- `walkToNpc` in `qa/harness.ts` can walk out by a door. Downstairs, (4,6) is the front door and the way to the tiles beside it.
  4 of 8 tries left the map. `qa/spyder-downstairs-test.ts` uses it and failed once in this review for this reason. To skip door tiles as goals
  is not enough, because the path also goes over them.
- `qa/indoor-camera-follow.ts` failed once because a character of the art shop stood in the way. It now holds the characters still (fixed in the review).
- `rescueTile` always gives a tile on the map, never one where an event puts a character, for all 24,073 tiles. A few are shut in
  behind characters that stand still, such as (4,16) behind the sign in Paper Town. Only a save in such a closed part gets there.
- `qa/walkability.ts`: the 5 doors of Cotton Town and the barmaid of the Cotton Cafe are the same on `main`. Not from this story.
