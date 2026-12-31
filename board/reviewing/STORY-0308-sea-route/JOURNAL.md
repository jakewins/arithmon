# Journal: STORY-0308

## 2026-12-31: built

The map and its events came with STORY-0238, and swimming with STORY-0307. New here:

- **Doors** (`src/game/world/water.ts`): Route C is open. A door in the water is now shut on both sides while one of its two maps is not ready, so nobody comes out of Candy Town by sea either. `SHUT` holds the cave, whose door is on land.
- **A tune**: `music_18_nighttide_waltz`, by `left-out-events.yaml`. Upstream has none here.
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

### Proposal

`music_mystic_island` (Yubatake, CC BY 4.0), the tune of the grove next door, may fit the sea better than the waltz. It is one line.
