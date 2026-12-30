# QA: draw order

**Verdict: PASS**

- Baseline: `baseline/mechanic/draw-order` (upstream c6b44db1)
- Our commit: 1bff8c2, rebased on `main` ec0298f. Rows marked (before) ran on 760acf3, before the rebase, and were not run again.
- QA by: a reviewer agent, who did not write the change

## What was checked

| Fact | Result | Evidence |
| --- | --- | --- |
| B1-B5, the daycare with real keys | pass | In by the door, then around Granny Piper from all sides, after a map change, the pause menu, a battle (ended by the test) and a loaded save. Each drawn frame was read by a second checker, written for this review: 0 faults. The same run on the old code: 428 lines of faults |
| B1-B8, B10, B11 by pixels | pass | A picture made from the map file, the characters and the rule, against the game's own pixels: 22 maps, 80 places each, half of them in mid-step, and 200 each on 6 maps (before); 60 each on 5 maps after the rebase. The only differences: animated tiles, and the player put on the same tile as a character |
| B10-B12 against upstream | pass (before) | 48 places that a player can walk to and where the head is on a covering tile, on 7 maps. 41 compared by pixels: at most 1.28% differ, 18 of them 0.00%. In the café and the office the pictures are shifted; three of those 7 were compared by eye |
| B7, layers by position | pass | In all upstream `spyder` maps the tile layers come before the objects and none is hidden |
| B13, B14 | pass | `qa/draw-order.ts`, live part |
| Characters that events make, move, hide and remove | pass (before) | The second checker watched each frame of the scripts for the campaign intro, bedroom, scoop, Dante, bins, blockers, rival, daycare, manor, omnichannel, the east road and the TV flashback: 0 faults |
| `qa/draw-order.ts` | pass | 22 maps and the live part, no faults |
| Speed | pass (before) | 30 more characters, 260 frames, old and new twice each. Cotton Town 3.6-4.0 ms before, 2.9-3.8 ms after; Paper Town 3.0-3.5 and 3.5-4.0; Citypark 2.8-2.9 and 2.9-3.3. At most 24 rows on a real map |

## The check

Eleven of twelve planted faults were found: the same depth for all, rows a tile too high, rows without the half pixel, two and four
ground layers, a lost row, a depth that waits for the end of the step, sorting by the top, sorting by x first, bubbles
under the map, and the tint under the bubbles. The twelfth, no sorting when a late picture arrives, changes one frame at most.

## Differences from upstream, looked at in upstream

- B4, B5, B16: her feet are on the player's hat, and the player's feet on her hair. Wrong in upstream.
- B17: the player stands on the glass counter. Wrong. B18: the player is in front of the wing while the feet are behind it. Wrong.
- B19: the fence cuts the hat as soon as someone stands behind it. Wrong.
- B20: `small-sign-below.png` does not show it, because nothing visible overlaps. `painting-below.png` does. No player can
  walk there, so this difference is not seen in play.

## The hat on the roof

It is the same in upstream, to the pixel, in the roof of Paper Town, the pillars of Route 2 and the shop signs. A look at all 165
kinds of place where a head meets a covering tile shows no other odd cut that is ours.

## Not checked

- The nurse of the healing center, who has no picture yet.
- Real maps that are not imported yet. The live game was not looked at on the Drokoro and the Flower City barrier.
- The two animated tiles on the covering layer of Cotton Town.
- Real phones and tablets: speed was measured on this machine, which was busy.
