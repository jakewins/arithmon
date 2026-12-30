# QA: City Park

**Verdict: PASS**

- Baseline: baseline/map/spyder_citypark, baseline/battle/spyder_citypark_frances, baseline/event/citypark-boxes
- Our commit: STORY-0272 (25c4ae16), rebased on `main` 086ad14a (STORY-0271)
- QA by: the reviewer agent, who did not write the change

Headless Chromium, real keys. The unit tests, the static checks, qa/citypark-test.ts, the walkability check, the old saves and
the scenes in Cotton Town and the Scoop ran on the final base. All else ran on a73ef431, on `main` a7375dd8.

## What reaches outside the park

| Change | Result |
|---|---|
| Talking reaches one tile | Upstream's `char_facing_char` also takes the next tile only. No one on the way so far lost their words |
| Shops | They open by a tile event, not by talking to a person, so the change cannot reach them. All three counters of the Cotton Scoop open |
| Nurses | The healing center's keeps two tiles and answers. Leather, Flower, Candy and Timber go by tile and answer. So does the barmaid of the Cotton Cafe |
| People by geometry | Only four people besides the nurse can be reached from two tiles but not from one: Bayliss (datacenter), Broer and Gregor (Greenwash), Jake (Nimrod). Upstream has the same gap |
| `pathfind_to_char` turns whoever is already there | Billie put on each of the four tiles beside the player, with and without a side: 8 of 8 face the player. Hacker, Mom and the Scoop's assistant end beside the player and face them |
| Inventory: parties by event | All 64 changed parties are the ones in upstream's `.tmx`, not only a sample |

Silent in the key press run: 86 people, mostly trainers whose talk event exists only after a win, or whose sight battle had
begun. Next to a person the old and new code do the same, so these are not from this change. Not each was explained.

## The park

| Fact | Result |
|---|---|
| Map B2 | walkability: no differences, 40 and 24 live samples |
| Boxes | all five: there after a load, mashed keys give one item, gone after save and reload, the tile is free. A reload while the text is open, without a save, leaves the box |
| Bobette | sees on x=13, 14 and 15 from above and below. Mashed keys, four runs: one battle each. Saved on her line and loaded: her battle starts. Won: $100 and the line is free. Lost: wakes in the cafe, no money lost, challenges again. x=12 passes her with the key held |
| Nurse | heals a fainted monster, takes no money |
| Old saves | 19 places: the 13 tiles that now hold a person or box, her line, the exits. The player gets away from each. In her sight the battle starts at once. On the southern exit tile the player walks out to Route 2 |
| Pictures | nine places by day and at 21:00 beside map.png and map-night.png: the same. Trees, statue, boxes and signs overlap rightly |

The old saves were a save of the new version with its place changed, not files written by the old version.

## How hard it is

The game's own battle code, 600 battles for each of six starters and each way to play. No potions, no swaps.
"Random" picks any move, "strong" always the strongest one. Share of battles won, mean of the starters:

| Team | Frances | Bobette | Edith |
|---|---|---|---|
| starter 6 | 13 to 32% | 19 to 24% | 0 to 4% |
| starter 9 | 31 to 50% | 33 to 48% | 1 to 16% |
| starter 9, Cardiling 7 | 61 to 87% | 60 to 64% | 3 to 21% |
| starter 8, Cardiling 7, Aardorn 6 | 74 to 97% | 80 to 81% | 4 to 23% |

The starter matters much: with Budaye it is far below the mean, with Nut far above. Edith fights only when spoken to.

Wild monsters, one starter alone, any move (1500 battles each), lowest to highest starter:

| Level | Day (5 to 11) | Night, 18:00 to 5:59 (8 to 14) |
|---|---|---|
| 6 | 0 to 58% | 4 to 15% |
| 8 | 7 to 74% | 5 to 28% |
| 9 | 11 to 83% | 5 to 31% |

## Found, not from this story

- The Leather Scoop greets and then opens no shop: `src/game/data/shops.ts` has only the Cotton and Paper Scoops. The park leads to Leather Town.
- `qa/paper-rival-test.ts` fails on `main` too: the PC now opens a screen that the script does not close.
