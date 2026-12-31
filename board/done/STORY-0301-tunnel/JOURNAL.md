# STORY-0301: journal

## 2026-12-31: built

Both maps came with STORY-0238. New here:

- **Day and night** of the battle backgrounds are the right way round, and both maps play `music_18_nighttide_waltz`, also after a battle, a load
  and from Route 6's side (`left-out-events.yaml`).
- **Old saves**: the tunnel, the caves and Route 6 follow the rule of Route 5 and Timber Town (`leaveNimrod`). Who has neither beaten a trainer there
  nor the captain's boat goes on in front of Flower City's clinic. The first maps let everybody in there.

### Result for each fact

| Baseline                    | Same                          | Differs on purpose                                         | Not checked                                                              |
| --------------------------- | ----------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| map/spyder_tunnel           | B2 to B4, B6 to B9            | B1: the tune starts here too. B10: put right               | B5, the swimming part of B6 and the four doors in water: STORY-0307      |
| map/spyder_tunnel_below     | B1 to B6, B8 to B11           | B7, B12: the town's tune, also after a battle              | B11: how often and which only from our table and rule, not counted       |
| event/fossils               | B1 to B5                      |                                                            | B4 by the map, not walked in one go                                      |
| battle/spyder_tunnelb_greta | B1 to B4, B5 but for the bats | B5: Noctula and Noctalo know `rot`, goad, font, take_cover | B1: Iris and Tommy were spoken to where they started, not after a wander |

- **Walkability**, `qa/walkability.ts --live 6`: no differences in the two maps, and in the caves with both fossils taken.
- **`qa/interactables.ts`**: tunnel 24 work, caves 13 work, none fails. One is not checked: Greta from below, where her sight is.
- **Doors**: 16 with a held key, both ways, with Timber Town and Route 6: upstream's tile and facing, and the player can walk.
- **Trainers**, by keys: each lost once and won once; Greta from (13,36), Beryll from both tiles, Meitner from three of four. After a loss the player wakes at the last centre, with the same
  money. A wild monster on the same step as Meitner's sight: only Meitner fights.
- **The caves are not dark**, upstream's neither.

### For the coordinator: the bats

Upstream's list has `font` for Noctula and Noctalo at level 7 and again at 28. It takes both as soon as the first is learned, so they know `font` twice and not `rot`. Ours counts
each entry at its own level. That is so for every Noctula and Noctalo in the game, so nothing was changed here.

### The fossils

- Each is there once: from every side, with six monsters and a bag of eight things at 999. After a load and on the next visit it is gone. The bag has no limit.
- It can't be sold or thrown away. Two things take it: Selby in Greenwash (STORY-0306), and a Vivipere, which becomes a Vividactil with either fossil (read, not played), as upstream.
  The child is asked before that. The fossil's own monster is then gone for good.

### Behind the tunnel: Route 6 (STORY-0302, not checked yet)

- The three doors on land are open, as upstream. The nurse is in front of them.
- Three tiles in, Billie stops the player with four monsters of level 35. Nobody can go round. Played: a win, and a loss that ends at the last centre.
- By our map there is a way to a door from each of the 327 tiles that can be reached on foot, in the tunnel and in the caves too. Further on is Candy Town (STORY-0303).

### Simulated

One of the five first monsters at the level, helpers two levels lower (Cardiling, Aardorn; for five also Pigabyte, Polyrock, Cairfrey). No items, no evolution. "Strong" takes the
strongest technique that can be paid, "any" one at random. At full health, 200 battles each, in percent (strong / any):

| Trainer          | Helpers | Level 25  | Level 30  | Level 35  |
| ---------------- | ------- | --------- | --------- | --------- |
| Meitner          | 2       | 100 / 100 | 100 / 100 | 100 / 100 |
|                  | 5       | 100 / 100 | 100 / 100 | 100 / 100 |
| Greta            | 2       | 87 / 98   | 100 / 100 | 100 / 100 |
|                  | 5       | 100 / 100 | 100 / 100 | 100 / 100 |
| Billie (Route 6) | 2       | 2 / 0     | 21 / 2    | 81 / 34   |
|                  | 5       | 58 / 14   | 98 / 59   | 100 / 100 |

The way through in one go: 23 tiles of cave, Meitner, 17 tiles, Greta, with 9.2% for a wild monster on each tile, which is 3 to 4 of them. Nobody heals on the way. 150 ways each. "Runs" leaves
each wild fight and takes the strongest technique against the trainers. In percent, out of the cave, and in brackets also past Greta:

| Level | Helpers | Day: strong | Day: any  | Day: runs | Night: strong | Night: any | Night: runs |
| ----- | ------- | ----------- | --------- | --------- | ------------- | ---------- | ----------- |
| 25    | 2       | 53 (16)     | 35 (31)   | 81 (29)   | 11 (3)        | 11 (11)    | 19 (7)      |
|       | 5       | 98 (85)     | 90 (88)   | 99 (97)   | 65 (49)       | 33 (31)    | 65 (46)     |
| 30    | 2       | 90 (80)     | 86 (85)   | 100 (99)  | 57 (43)       | 26 (26)    | 97 (92)     |
|       | 5       | 100 (99)    | 99 (99)   | 100 (100) | 97 (96)       | 75 (69)    | 100 (100)   |
| 35    | 2       | 99 (97)     | 93 (90)   | 100 (100) | 83 (78)       | 65 (52)    | 100 (100)   |
|       | 5       | 100 (100)   | 100 (100) | 100 (100) | 100 (100)     | 97 (97)    | 100 (100)   |

So the wild monsters are the hard part, above all at night, when they have level 26 to 30. From the caves back to the nurse in Timber Town is a short way.

## 2026-12-31: reviewed, passed

See `QA.md`. Small things put right: the bats stand in `engine-audit.yaml` with their source, a long comment in `rescue.ts`, and a tile in
`nimrod.test.ts` that was a wall. More exactly than above, our bats know `font` once from level 7 to 27 and keep `rot` up to 24. From 28 to 30 they know
`font` twice, as upstream.

**To decide:** a fossil spent on a Vivipere is gone without a word, and with it the Maniac's mission. Recommendation: when an item starts the evolution, the
question says "The Rhincus Fossil will be used up." That changes no rule.
