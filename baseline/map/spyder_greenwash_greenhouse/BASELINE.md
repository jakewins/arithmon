---
feature: Greenwash's greenhouse
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash_greenhouse.tmx
  - mods/tuxemon/db/encounter/spyder_greenwash.yaml
setup:
  map: spyder_greenwash_greenhouse
  tile: [25, 14]
  variables: driver default (`POST_INTRO`)
  background: grass, as it comes along from Candy Town
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# Greenwash's greenhouse

## Summary

32x16 tiles, the back way into Greenwash: grass with wild monsters, thin hedges, six trainers and a firefighter who doesn't fight.

## Behavior

- **B1** Look: map.png. It sets no music and no background of its own: a battle has the background of the map before, grass from the town.
- **B2** Walkability: 366 tiles, every step walked, no mismatch. The hedges and the umbrellas are thin: they shut the edge between two tiles, not a tile.
- **B3** Doors (output `doors`): (25,15) down leads to `spyder_candy_town` (30,22), down; (24,15) and (26,15) as well, from source. (0,7) left leads to `spyder_greenwash` (14,19), (0,8) left to (14,20), both left.
- **B4** Grass: about one monster in 9 steps (output `grass`): by day Cateye, Cochini, Sclairus, 15 to 25, a third each; by night Bursa and Nut, 20 to 25 (night from source). The path between has none.
- **B5** Trainers, by sight only; once, stay, repeat their last words (outputs `win`, `talk`):

  | Trainer | Stands        | Sees                                   | Team                       | Money | Before / after                                                                                                                                                                                                     |
  | ------- | ------------- | -------------------------------------- | -------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Hunt    | (19,12) right | (21,12) to (21,15), (17,12) to (17,15) | Cateye 25, Propellercat 25 | 500   | "Come work at Greenwash, they said." / "Perform experiments that blur the line between science and madness, they said." / "Look where that got me!" // "There's no future in STEM, kid."                           |
  | Louis   | (4,3) down    | (9,3) to (9,7)                         | Cateye 24                  | 240   | "The rules of this battle are the simple laws of natural selection: only the strong survive!" // "May I introduce you to the Gaia Hypothesis?"                                                                     |
  | Gluck   | (30,14) left  | (28,12) to (28,15), (29,11), (30,11)   | Narcileaf 25               | 250   | "Say what you will about genetic engineering, hydroponics and chemical fertilizers, but you can't argue with the results." // "That settles it, I'm giving Narcileaf another dose of fertilizer when we get home." |
  | Lewis   | (18,8) right  | (21,9), (21,10), (16,3), (16,4)        | Pharfan 24                 | 240   | "Hey, this is an active emergency. Get out of here!" // "Great, now I've got nothing to fight the fires with."                                                                                                     |
  | Gregor  | (23,2) down   | (22,2) to (22,4)                       | Sclairus 22, Cateye 22     | 440   | "I spend all day watching my CATEYE - I'm going to catch it blinking!" // "Ugh, it didn't even blink when it fainted!"                                                                                             |
  | Alex    | (5,14) right  | (9,14), (9,15)                         | Shybulb 25                 | 250   | "I order all my flowers from Greenwash. They have varieties that I've never seen before!" // "Here's my card in case you ever need a flower arrangement. I do weddings, funerals, birthdays..."                    |

- **B6** Louis can't be avoided. Nor can Hunt, but by the long way, which meets Gluck and Lewis (outputs `ways`, `long`). Gregor and Alex can.
- **B7** The firefighter Norton, (3,10), each time: "I could battle you, but I prefer to appeal to your reason and common sense." / "If you don't get out of here, the building might fall on you!"

## Every event of the map

| Event                                                                           | Fact |
| ------------------------------------------------------------------------------- | ---- |
| Teleport to Candy Town, Teleport to Next Level (2)                              | B3   |
| encounter 1 (15)                                                                | B4   |
| Create, Talk and Post Talk: Gregor, Alex, Hunt (2), Lewis (2), Louis, Gluck (2) | B5   |
| Create Firefighter, Talk Firefighter                                            | B7   |

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_greenwash_greenhouse --verify
R="baseline/tools/run baseline/map/spyder_greenwash_greenhouse/capture.py"
$R map; $R ways; $R long; $R doors; $R grass; $R talk; $R press beaten
for t in gregor alex hunt lewis louis gluck; do $R win spyder_greenwash_$t; done
```
