# Journal: STORY-0308

## 2026-12-31: built

The map and its events came with STORY-0238, and swimming with STORY-0307. New here:

- **Doors** (`src/game/world/water.ts`): Route C is open. A door in the water is now shut on both sides while one of its two maps is not ready, so nobody comes out of Candy Town by sea either. `SHUT` holds the cave, whose door is on land.
- **A tune**: `music_mystic_island`, by `left-out-events.yaml`. Upstream has none here. (The waltz at first, changed in the review.)
- **Swimmers who wander stay in the water** (`wander.ts`). Upstream lets them ashore, and ours could not go back once the water was shut.
- **`qa/interactables.ts --swimming`** checks a map with the surfboard, by the baseline in the folder `swimming`.
- **`qa/walkability.ts`** opened the water in a check on foot as soon as the player had touched it once. That gave seven false differences here.

### Played, against `baseline/map/spyder_routec`

| Fact | Result |
| ---- | ------ |
| B1 | The whole map by day and at 23:00 against upstream's pictures: only tiles with people differ. `ocean`, `night_ocean`. The tune is ours |
| B2 | On foot and with the board: no difference, the five doors of STORY-0307 too. By keys 11 and 37 moves agree, none disagree. After the cure too (`hospitalcure/`, new; 172 steps walked upstream) |
| B3 | Every door to and from Paper Town, Route 1 and the grove, with held keys. Candy Town, Candy Port and the cave say that they are shut. (39,7) is reached only from (39,6), as upstream |
| B4 | Computed in `surfing.test.ts`: every tile has a way out |
| B5 | More fought on the way from Paper Town |
| B6 | See Nigel |
| B7 | Both speak from all sides. That they start in the water and stay there is a test |
| B8 | See the trainers. Wild monsters by day 23 in 745 steps (one in 32), level 22 to 26, at night 14 in 162 (one in 12), 25 to 29 |
| B9 | The interactables check finds nothing but people |

### `baseline/battle/spyder_searoutec_more`

| Fact | Result |
| ---- | ------ |
| Table | Party and words of all twelve, from every sight tile and every side |
| B1 | As upstream. More comes through the water. The battle shows the sea, also for trainers on land |
| B2 | They stay, say the second text and are silent after a win. More's 1170 in a real win |
| B3 | More and Nigel, real losses: both fight again. The player wakes in the last clinic, in their own look |
| B4 | Upstream's data, not compared in battle |

### `baseline/npc/spyder_searoutec_nigel`

| Fact | Result |
| ---- | ------ |
| B1 | The words, no fight, no way in |
| B2, B3 | (13,24), the fight, and the words after it |
| B4 | The door says that it is not open yet |
| B5 | The place is chosen on arrival, as upstream |

### Also tried

- **Ruff, from the start**: Paper Town, the question at the water, More, Route C, the grove from the south, Dad, the boy with a hurt party, NO, YES, off to sea with Ruff and back, NO, YES. Ruff is home, and the boy asks no more.
- **Saves by keys** in the water and on an island load there. Without the board, on the big island, on a small one and in the water, they load at Leather Town's gate.
- **A weak party**: nobody can be shut in. From Route 1 and the grove no fight is needed. A loss to More leads to the last clinic.

- **Again on the merged code**, with the new battle screen of STORY-0408: the way past More to Route 1 and the grove, both losses, and Ruff.

The inventory says "differs" for the map because of the tune. All 58 events match.

### Simulated

The share of battles won, in percent: always the strongest technique / any technique. 150 battles each, More 200. The party is a starter and helpers two levels lower.

| Trainer | Helpers | Level 20 | 25 | 30 | 35 |
| ------- | ------- | -------- | -- | -- | -- |
| More | 2 | 4 / 1 | 34 / 16 | 92 / 63 | 100 / 92 |
| More | 5 | 54 / 8 | 99 / 71 | 100 / 99 | 100 / 100 |
| Nigel | 2 | 7 / 2 | 18 / 7 | 43 / 21 | 91 / 53 |
| Nigel | 5 | 39 / 9 | 97 / 38 | 99 / 78 | 100 / 96 |
| Wade | 2 | 1 / 0 | 15 / 1 | 41 / 15 | 99 / 67 |
| Wade | 5 | 1 / 0 | 45 / 5 | 97 / 63 | 100 / 100 |
| Sandy | 2 | 21 / 3 | 52 / 37 | 100 / 91 | 100 / 100 |
| Sandy | 5 | 89 / 29 | 100 / 97 | 100 / 100 | 100 / 100 |

Gil is a little easier than Sandy. The other seven have one or two monsters.

## 2026-12-31: review: PASS

By someone who did not write the change. Changed here:

- The tune is `music_mystic_island`. Its credit is in CREDITS.md.
- `baseline/map/spyder_routec/hospitalcure` was not verified, so the walkability check gave exit code 2. Exported again with `--verify`: 172 steps, no mismatch, the same moves. Now 0.
- The test of shut doors uses Timber Town and Route E, so it still holds after Candy Town and Candy Port open.
- STORY-0310 names the second door that is shut to the cave: from the Cotton Tunnel, (3,16). It needs `dragonscavedrokoro:yes`, so nobody can use it yet.

Tried, all as it should be:

- **Doors**: each open one both ways, with a held, a mashed and a running key: one map change each. 16 pushes against shut doors here and on Candy Town, Candy Port, Timber Town, the tunnel and Route 6: the text, one step back, free to leave. All 528 door tiles of the game compared with the rule before: only the doors of this story differ, and those out of Candy Town and Route E over water.
- **Shut in**: without people every tile has a way out, and with those who stand still too, but for the way to the cave before the cure. A swimmer can stand before an alcove of one to a few tiles: 2.4 s at most in 20 simulated hours. As everywhere, nobody walks on while the player looks at them, so the player must turn away.
- **Losses** with levels 14 and 11 to More, Sandy and River: home, healed, in their own look, money kept.
- **Saves** on 13 kinds of tile load there. Without the board they load at Leather Town's gate (tried on six of them).
- **Trainers**: all twelve from every sight tile and side. The techniques of all 14 kinds of monster are the baseline's. Six real wins with the right prizes: More, Wade, Gil, Nigel, Leek, Maurice.
- **Ruff** from the south, from start to end, and seven saves in the middle of it. A RUFF from an old save, without the mark, stays with the player.
- **Wild monsters by night**: 78 in 742 steps, with the builder's 92 in 904, one in 10. Upstream one in 9.
- **Pictures**: by day and night only tiles with people differ.
- **The scripts** find a planted wall in the water and a trainer who says nothing. Flower City, Dryad's Grove, Candy Town and Paper Town: no differences.
- **Simulated** by an own program, 300 battles each, strongest / any: More, 5 helpers, level 25: 100 / 75. Nigel, 2 helpers, 30: 54 / 22. Wade, 5 helpers, 30: 99 / 71. A little above the table.

### After STORY-0304 landed

Rebased on it, so the sea doors to Candy Port are open: `SHUT_BY_WATER` holds Candy Town and Route E.

- **Doors** between Route C, the port and Diamond Hill, by land and by water, both ways, held and mashed: one map change each, on upstream's tiles.
- **Too early, from the sea** (levels 14 and 11): nobody fights in the port. There is the monk, the inn, and Candy Town by land. The captain with the boat is there only with `captainreturns:yes`. Before that the way home is the sea, to Route 1 or the grove without a fight, past wild monsters of level 22 and more. A real loss in the port's water leads to the last clinic, or home.
- The walkability of port, hill and Route C, on foot and with the board: no differences. (Route C with the board before the rebase.)

### For the merge with STORY-0303

- `water.ts`: take out `spyder_candy_town`. `isShutInWater` is now `isShutDoor(collision, tile, from, to)`, and `withoutShutDoors` takes the map as a third argument.
- `surfing.test.ts`, "joins Route C with ...": add `spyder_candy_town.tmx`. Nothing else of this story breaks (tried in a trial merge with 0303 and 0304).
- Then swim from Route C to the town and back, and from the town to Route 6.
