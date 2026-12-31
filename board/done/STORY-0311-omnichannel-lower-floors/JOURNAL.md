# STORY-0311: journal

## 2026-12-31: built

The hall was made by hand, with texts of our own. It is upstream's now, by `scripts/import-maps.ts`. The second floor came with STORY-0238 and is unchanged.

- **The lift is held back** (`left-out-events.yaml`, for STORY-0312). Behind it is the last battle of the story, which nobody has played here, and a win shuts the PCs until Kernel's quest is
  done. With the pass the plates say "The pass is right but the lift is not ready. Come back another day!", and the lift goes nowhere. Without it they say upstream's "It requires the Spyder Pass!".
- **Old saves** (`leaveOmnichannel`): in the tower without the cure, the player goes on outside its door. In the radio tower without the pass, on the fourth floor by the lift.
  With both, a save loads where it was made.
- **The false cure**: until 2026-05-21 the hall set `hospitalcure:yes` when the Enforcer threw the player out. The real cure needs what Looten in Greenwash leaves, so a save without
  a win over them loses the variable (`takeBackFalseCure`).
- **The Enforcer** is called Marciano in the battle, as upstream.

### Result for each fact

| Baseline                           | Same              | Differs on purpose | Not checked                                                                                        |
| ---------------------------------- | ----------------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| map/spyder_omnichannel1            | B1 to B9          |                    |                                                                                                    |
| map/spyder_omnichannel2            | B1 to B10         |                    | B5: the places by keys, the ways from them by the map. B10: 157 steps counted, running, 9 machines |
| event/omnichannel-screens          | B1 to B4          | B5: see the lift   | B5: floors 3 and 4 with one forced wild monster each at most                                       |
| battle/spyder_omnichannel_enforcer | B1 to B4          |                    |                                                                                                    |

- **Waking after a loss**, as upstream: in a clinic without health, so the nurse has to heal; at any other stored place, such as the cafe of Cotton Town, healed. Played after a loss to the Enforcer (review).
- **Walkability**, `qa/walkability.ts --live 4`: no differences in both states of the hall and on the second floor. For the hall add `--from 2,12`: the check starts on the Enforcer's tile, and
  then counts him as one difference.
- **`qa/interactables.ts`**: hall 8 work, second floor 3, none fails; it named 8 failures before. The nurse is not checked by it, as the screen is up. She was played by keys.
- **Doors**: eleven, held and tapped, with the street and the third floor: upstream's tile and facing.
- **Trainers**, by keys: all seven won; the Enforcer, Schwartz, Tohei, Crane and Dempsey also lost (not William and Bettger). Silent after the win, gone on the next visit.
  The battles were ended by the test at once, but for a win over the Enforcer and a loss to a Dark Robo, which were fought.
- **The nurse**: out of reach before the PC, one pass after it, also with 999 of three things in the bag. Silent the second time, also when the pass is gone.

### Two events on one step

- A wild machine on the same step as Bettger's, Crane's or Dempsey's sight: first the machine, then the trainer. The Enforcer, Schwartz and Tohei are always beaten before the first machine.
- A wild machine on a step onto a door or stairs, eight places: first the machine, then the door. The player can walk after each.

### A weak party

- Nothing shuts behind the player, and the farthest tile is 28 steps from the stairs down on floors 2 and 3, 35 in the hall, 25 on floor 4. After the PC a loss leads to the last clinic. What is beaten stays beaten, the
  screens stay down, the money stays, and the door in Cotton Town stays open.
- Alone at level 30, out from the farthest tile of floor 2 (31 steps): 45 of 100 with the strongest technique, 54 running away. With two helpers 85 and 84. At 35 and above with two helpers, see below.

### How a child gets here

- The door in Cotton Town is open from the start, and the Enforcer throws the player out until the hospital in Candy Town has given its cure.
- On foot to the cure: Flower City, Nimrod, Timber Town, the tunnel, Route 6, Candy Town, Greenwash. Back the same way, or by the captain's boat from Timber Town to Paper Town. Both exist today, by our collision on all
  maps; the story's guards on the way were read, not played. Those towns are STORY-0302 to 0306 and 0309, not checked yet.
- By water it would be short, but Route C is shut until STORY-0308. The boat to Candy Town is shut until STORY-0303.
- In the story it is the step after the cure and Dragon's Cave.

### Simulated

One of the five first monsters at the level, helpers two levels lower (Cardiling, Aardorn; for five also Pigabyte, Polyrock, Cairfrey), evolved by level. No items. 600 runs each, full health at the start, in percent
(strongest technique / any one):

| Level | Helpers | Enforcer  | Schwartz  | Tohei     | One wild machine |
| ----- | ------- | --------- | --------- | --------- | ---------------- |
| 35    | 2       | 85 / 72   | 91 / 51   | 100 / 99  | 100 / 100        |
|       | 5       | 100 / 100 | 100 / 98  | 100 / 100 | 100 / 100        |
| 40    | 2       | 94 / 83   | 97 / 73   | 100 / 100 | 100 / 100        |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100        |
| 45    | 2       | 97 / 97   | 100 / 97  | 100 / 100 | 100 / 100        |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100        |
| 50    | 2       | 100 / 100 | 100 / 99  | 100 / 100 | 100 / 100        |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100        |

In one go without healing: the three trainers, then with the 50 steps from the PC to the nurse, and those 50 steps with a healed party (strongest / any / strongest, but runs from each machine):

| Level | Helpers | The three      | And to the nurse | PC to nurse, healed |
| ----- | ------- | -------------- | ---------------- | ------------------- |
| 35    | 2       | 22 / 3 / 17    | 9 / 1 / 17       | 91 / 67 / 100       |
|       | 5       | 82 / 33 / 83   | 56 / 18 / 81     | 100 / 100 / 100     |
| 40    | 2       | 59 / 13 / 64   | 46 / 3 / 66      | 99 / 85 / 100       |
|       | 5       | 100 / 94 / 100 | 100 / 73 / 100   | 100 / 100 / 100     |
| 45    | 2       | 83 / 54 / 83   | 74 / 29 / 83     | 100 / 97 / 100      |
|       | 5       | 100            | 100 / 98 / 100   | 100                 |
| 50    | 2       | 97 / 72 / 95   | 93 / 55 / 96     | 100 / 99 / 100      |
|       | 5       | 100            | 100              | 100                 |

Nobody must do it in one go: each trainer stays beaten, and the way out is open between them.

## 2026-12-31: review passed

See `QA.md`. The review corrected the lines on waking after a loss, and `takeBackFalseCure` uses `battleCount`.
