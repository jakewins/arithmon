# STORY-0285: journal

## 2026-12-31: checked and built

STORY-0238 imported the map and its events, so most of the route was right already. What changed:

- **Billie and the player look at each other.** Upstream turns `spyder_spyder_billie`, who does not exist.
- **The win over Billie counts at once.** Upstream notes it after the walk back, so whoever left before that had to fight again.
- **The route's music comes back after a battle**, by one extra event, `Route Music After a Battle`.
- **Old saves without `billie_choice`** get it on loading, if the player has a monster: `myintrochoice`, or else Budaye. Billie had only two monsters without it.
- `qa/lost-battles-test.ts billie4` loses to Billie twice.

Marshall and Beck look at the player without a change here: `pathfind_to_char` turns a trainer who is next to the player.

The extra event only waits for the battle's tune. So B10 stays as upstream: the town's tune goes on when one comes from Flower City. After a load on the route there is silence until the first battle.

### Result for each fact

Played in the game with key presses, unless it says otherwise. The rows of Billie and Beck, the losses to Roger and Rincewind, and the walkability check were run on `main` 24ec9bd4. The rest was run on e100dbe8.

| Baseline               | Fact   | Result                                                                                                                                                        |
| ---------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| map/spyder_route4      | B1     | same characters by day. Night: only the backdrop was checked                                                                                                  |
|                        | B2     | no differences, also with `route4_boost`, `route4_super` and `route4billie` set, against new exports from upstream                                            |
|                        | B3     | same, all four tiles, both ways                                                                                                                               |
|                        | B4     | same. A walk from Route 3 to Flower City met Rosamund, Marshall, Beck and Billie, and nobody else on Route 4                                                  |
|                        | B5     | same, from three sides. She does not change the place to wake up                                                                                              |
|                        | B6     | same, the boost from three sides. Once, also after another map                                                                                                |
|                        | B7     | A on 362 tiles in four directions: only Roger and Rincewind, who had walked there, spoke. Tiles in a line of sight, next to a character and at doors left out |
|                        | B8, B9 | same zones and chances in the data; 40,000 rolls by day and by night give the same shares and levels                                                          |
|                        | B10    | same, both doors. Differs on purpose after a battle: after a win, a wild win and running away the route's tune plays                                          |
| spyder_route4_rosamund | B1, B2 | same, all six                                                                                                                                                 |
|                        | B3     | same, from every tile next to a line of sight. The trainer looks at the player each time, on purpose                                                          |
|                        | B4     | same, also after another map                                                                                                                                  |
|                        | B5     | same, all six, two losses each                                                                                                                                |
|                        | B6     | they walk about as upstream's do. In one minute Roger was in (10..17,19..23) and Rincewind in (7..18,2..6)                                                    |
| spyder_billie-route4   | B1     | same, all four tiles, and from above                                                                                                                          |
|                        | B2     | same, but the player turns to Billie, on purpose                                                                                                              |
|                        | B3     | same, with each of the five choices of the Scoop                                                                                                              |
|                        | B4     | same. Also after leaving the map while Billie walks back                                                                                                      |
|                        | B5     | same                                                                                                                                                          |

### Old saves

21 saves were written by ad884c7a, which had the placeholder maps: 14 on Route 4 and 7 in Timber Town. Loaded through the title screen, each puts the player on a tile that they can leave. One wakes in front of Wulf and has that battle.
A script did the same for every tile of the placeholders of Route 4, Route A, Flower City, Route 5, Route 6 and Candy Town. Nobody was stuck. The placeholder knew no `route4` variable, so both parcels are still there.

### Wins in a simulation

On 24ec9bd4, 1000 battles each. One of the five first monsters at the level shown, with a Cardiling and an Aardorn two levels lower. It always uses the strongest technique and solves problems until it can pay. No items.

| Trainer   | Level 12 | Level 14 | Level 16 |
| --------- | -------- | -------- | -------- |
| Rosamund  | 40%      | 51%      | 70%      |
| Marshall  | 44%      | 55%      | 81%      |
| Beck      | 32%      | 58%      | 88%      |
| Billie    | 9%       | 26%      | 46%      |
| Wulf      | 82%      | 92%      | 99%      |
| Roger     | 40%      | 54%      | 76%      |
| Rincewind | 38%      | 40%      | 74%      |

### Not checked

- The route's music after a catch.
- Wild battles in the game in other grass than the zone near (8,6).
- Old saves on Route A and in Flower City from a real old version. Only the script covered them.

## 2026-12-31: review, PASS

See QA.md. One fix: a press of A on the frame that a trainer sees the player froze the game, here, on `main` and upstream.
The new exports and all walks agree. A catch or a run brings back the tune from before the battle, because only a win plays a tune of its own in between.
The inventory shows Route 4 as `differs`, for the extra music event and for Billie. Both are in `scripts/campaign/left-out-events.yaml`.
