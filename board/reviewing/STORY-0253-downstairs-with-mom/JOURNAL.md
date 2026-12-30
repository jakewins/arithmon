# STORY-0253: journal

## 2026-12-30: built

Almost all of the room was right already. Two changes:

- `Talk mom3` is now the last of Mom's events, as in upstream's map. Where two of her texts hold at once, the later event
  is on top and the player reads it first. Ours had the two texts in the wrong order.
- `walkToNpc` in `qa/harness.ts` never steps onto an exit. `walkTo` has a new argument, `avoidDoors`, that puts
  something in the way on each door. Before, the path to Mom could cross (4,6) facing down, and the player left the house.
  `qa/spyder-downstairs-test.ts` passed 12 of 12 runs, and 2 of 2 after the rebase on STORY-0239.

### Evidence

Real browser, real keys, scripts in `qa/local/downstairs/`. In `lines.ts` the arrow keys take the player to Mom.
"Placed" means that the script put the player on the tile, and the key press was real.

`baseline/map/spyder_downstairs`

| Fact | Result |
|---|---|
| B1 the room | same: 0 tiles differ (inventory), and no difference in the room in the pictures of the sign and Mom's text |
| B2 steps | same: `qa/walkability.ts --live 24`, 63 tiles, 46 live keys agree, 0 disagree, 4 not checked because Mom or an event was in the way |
| B3 music | same: no music starts or stops on the way from and to the bedroom |
| B4 stairs | same: (8,2) facing down; arrival at (0,2) facing down; no way on from (1,2) |
| B5 front door | same: from (3,6) and (5,6) the player stays, then down leads to (10,7) facing down; arrival at (4,6) facing up |
| B6 Mom | same: at (5,5) on each of 3 arrivals |
| Sign, TV | same words, twice each |
| B7, B8 | same: 310 presses, SPACE and ENTER, placed on each tile in 4 directions, Mom away. Only (1,2) up and (1,5) up react |

`baseline/npc/spyder_papertown_mom`

| Fact | Result |
|---|---|
| B1 first step at once | same: seen on (5,5), one tile on 0.9 s later |
| B2 pace and tiles | same: 29 steps in 30 s, 12 tiles, all in upstream's 25. All 25 in 20 minutes: `wander.test.ts` |
| B3 talk | same tile, facing and words. Placed |
| B4 she stands still | same: 0 steps in 10 s of text, and in 10 s after it |
| B5 second talk | same |
| B6 talk in mid-step | same, 3 times: she turns, ends her step on (3,4) and stands still |

`baseline/event/mom-later-lines`

| Fact | Result |
|---|---|
| B1 | same: she turns to the player; both pages compared with first-1.png and first-2.png |
| B2 six texts | same words. All but the captain's text were asked for twice |
| B3 `spokenmom` | same: only the first text sets it, and it comes first also at the very end |
| B4 radio alone | same |
| B5, B6 two texts | same, in upstream's order after the change |

The battle and the variables were set by the script, as in the baseline.

The doors, the music and Mom's arrival (B3 to B6 of the map) were played again after the rebase on STORY-0239, with
its fades: the same.

### Deliberate differences

None. The two texts at once (B5, B6) look like a fault upstream, but are harmless, so we keep them.

### Not checked

- Whether a player can get into the odd states of B5 and B6.
- No engine rule changed, so `engine-audit.yaml` is as it was.
