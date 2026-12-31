# QA: Route 4, 2026-12-31

**Verdict: PASS, after one fix in the review**

By a reviewer who did not write the change. Real browser unless it says otherwise. The checks were run on `main` 2d4963d0, 33da34cb and 2ef1c7cb.
Run on the last of these: the old saves' 78 records, mashed keys, `smoke`, `lost-battles-test billie4`, and all unit tests.

## Fixed in the review: the game froze

When the player pressed A on the frame that they stepped in front of a trainer, both the trainer's talk and their line of sight started.
The text of the talk lay below the lock, no key could close it, and only a reload helped. Seen with Rosamund here and with Weaver of
Route 3 on `main` d3af51d7. 55 trainers on 16 maps have both events. Upstream freezes too: played, on one frame of the 31 tried.
Now such a press starts nothing (`src/game/event/engine.ts`, with a test that failed before). Rosamund 8 of 8, Weaver 6 of 6 after it.

## Facts

| Baseline | Fact | Result |
|---|---|---|
| map/spyder_route4 | B1 | the seven characters and both parcels were met by day. Night: read only, no event places a character by the hour |
| | B2 | `qa/walkability.ts` exits 0 in the normal state, and against three new, verified exports with `route4_boost`, `route4_super`, `route4billie` |
| | B3 | same, four doors, both ways |
| | B4 | same: each of the four stands in the only way |
| | B5 | same, from three sides; also cures poison. The place to wake up does not change |
| | B6 | same, each parcel once, also after another map |
| | B7 | not observed again; the builder pressed A on 362 tiles |
| | B8, B9 | wild battles met near (8,6). Shares and levels not observed again |
| | B10 | same: `grass`, `night_grass`, the tune of the map before. After a battle see below |
| spyder_route4_rosamund | B1, B2 | same parties, lines and prizes, all six |
| | B3 | same tiles, from 16 approaches. The trainer looks at the player, on purpose |
| | B4 | same, all six |
| | B5 | same for the four with a line of sight, two losses each. Roger and Rincewind not observed again |
| | B6 | not observed again |
| spyder_billie-route4 | B1 to B5 | same from all four tiles and from above, with each of the five first monsters; 500 as prize. The two turn to each other, on purpose |

## Also checked

| What | Result |
|---|---|
| Saves of six versions (7ced48b3, ad884c7a, 5da5dc6d, 8f5455aa, two of `main`), 13 records each: each first monster with and without `billie_choice`, none, an evolved one, an unknown one. Loaded twice, saved, loaded | a choice that is there never changes; else `myintrochoice`, else Budaye. Loading writes nothing |
| A save between Beck and Billie, one Nut at level 3: lost to Billie, lost to Beck, and without a stored place | wakes healed in the café or the bedroom, walks away, and a save made there loads |
| A draw; a team that has fainted already | wakes healed, no battle, no loop |
| Billie left right after the win | beaten for good |
| Mashed keys at all seven | one battle each, and the player walks on |
| Tune after a win, a run, a catch | after a win the route's. After a run or a catch the one from before the battle, which is the town's for who came from there |
| Route 3, the inn on both floors, the way behind it, a loss to "???" | leads to Route 4; wakes in the inn |
| Flower City | both ways back to Route 4 are open on foot |

## Is Billie too hard?

Billie is as hard as upstream: team, levels, techniques, the formula of the values, a technique chosen at random, no items. Nothing to change.
Won in a simulation of 2000 battles, the first monster at the level shown and a Cardiling and an Aardorn two below:
10% at level 12, 26 to 28% at 14, 46 to 49% at 16, 69 to 71% at 18, 86% at 20.
Worked out from the experience of the trainers, not played: who beats each trainer once reaches Billie with three monsters at about 18 to 20, with two
at 21 to 24, with one at 27 to 30.

## Not checked

- Characters at night, wild shares by day and night, B7 and the walks of Roger and Rincewind: the builder's results stand.
- Losses to Roger and Rincewind.
- The levels of a real child. The number is an estimate.
- The frozen game at the other 53 trainers. They run the same code.
- Flower City beyond the ways back.
