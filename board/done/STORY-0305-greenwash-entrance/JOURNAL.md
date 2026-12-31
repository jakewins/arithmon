# STORY-0305: journal

## 2026-12-31: built, together with STORY-0306

The maps came with STORY-0238. New here, all in `left-out-events.yaml` but for the last:

- **"Move Right" is back**: `char_move` exists by now, and (9,29) pushes the player out of the hall.
- **The front door** opens from inside with the win over Looten.
- **Candy Town's tune** plays in all of Greenwash, also after a battle and a load.
- **Old saves** (`rescue.ts`): the first Greenwash, four empty rooms that everybody could enter, had other places. Its saves follow the rule of the tunnel and Route 6:
  who has neither beaten a trainer behind Nimrod nor the captain's boat goes on in front of Flower City's clinic. A win in Greenwash counts as well.

### Result for each fact

| Baseline                        | Same           | Differs on purpose                                | Not checked                                                                     |
| ------------------------------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------- |
| map/spyder_greenwash_greenhouse | B2 to B5, B7   | B1: the tune                                      | B4: one in 9 steps is not counted. B6: the long way is not walked               |
| map/spyder_greenwash            | B2 to B4, B6   | B1: the tune. B5: the inner side is put right     | B8: a loss there with a centre in Candy Town stored                             |
| battle/spyder_greenwash_looten  | B1, B2, B3, B4 | B5: no aardant after a loss. B6 can't happen here | B2: the HP go up and down by a few points with the traits, as for every monster |

- **Walkability**, `qa/walkability.ts --live 24`: greenhouse no differences. The hall has 3: the front door at (5..7,31), shut until Looten is beaten, as decided. So the
  check exits 1 there.
- **`qa/interactables.ts`**: greenhouse 23 work, hall 21 work, none fails. One is not checked: Looten from (7,31), the door's tile.
- **`qa/draw-order.ts`**: no faults.
- **Doors** with a held key: all of the greenhouse, both ways; the stairs; the front door shut at each of its three tiles before the win and after each loss, open at each after it,
  in and out. The guard stands at (25,24) in the town before and is gone after.
- **(9,29)**: from (8,29) the player ends at (10,29) or (11,29). Held left or mashed keys never lead back. A save on the step or on the tile goes on at (10,29).
- **Trainers**, all eleven: each won once and spoken to on the tile again, with Hunt, Gluck and Lewis from both of their sights; each lost twice, and they fight again. Lines, teams and
  money as upstream. The wins were played with keys, the losses ended by the script.
- **Lewie sometimes pays nothing.** Agnite can use Tooth for Tooth, which fells both. Then nobody is left who earned the money. That is upstream's rule (`reward_system.py`) and
  not new.
- **Looten**: lost twice with a weak party: awake at the stored place, no aardant, same money, a save and a load each time, and the door still shut. Won: 1200 money, all of the
  words, one aardant. Afterwards one sentence and nothing more. Saved in front of Looten, right after the win and outside the door: each load goes on there, and the win stays in the save.
- **Grass**: by day Cateye and Sclairus, by night Bursa and Nut, 15 to 25. Six battles each; Cochini did not come.
- **Old saves**: 17 tiles of the four floors, also walls and holes, with the captain's boat: the player can walk from each. Without a win: Flower City.

- **On foot in one go**, with real keys for the fights and a save on each floor: Candy Town, the greenhouse (Hunt, Louis), the hall (Lewie, Broer), the second floor (Dippel,
  Dempsey, Heidenstam), the hole, Looten, and out by the front door. Those seven are the ones that upstream says can't be avoided.

### Simulated

One of the five first monsters at the level, helpers two levels lower (Cardiling, Aardorn; for five also Pigabyte, Polyrock, Cairfrey). No items, no evolution. "Strong" takes the
strongest technique that can be paid, "any" one at random. At full health, 200 battles each, in percent (strong / any):

| Trainer  | Helpers | Level 25  | Level 30  | Level 35  | Level 40  |
| -------- | ------- | --------- | --------- | --------- | --------- |
| Looten   | 2       | 4 / 0     | 50 / 12   | 91 / 72   | 93 / 87   |
|          | 5       | 96 / 41   | 100 / 97  | 100 / 100 | 100 / 100 |
| Chip     | 2       | 63 / 69   | 98 / 99   | 100 / 100 | 100 / 100 |
|          | 5       | 100 / 99  | 100 / 100 | 100 / 100 | 100 / 100 |
| Clarence | 2       | 69 / 53   | 99 / 94   | 100 / 100 | 100 / 100 |
|          | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| Dippel   | 2       | 75 / 74   | 99 / 99   | 100 / 100 | 100 / 100 |
|          | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |

Chip and Clarence are the hardest after Looten, and can be avoided. Dippel is the hardest who can't. Each fight starts at full health here. On foot nobody heals between the
greenhouse and Looten, so it is harder than the table says. That was not simulated.

## 2026-12-31: review passed

See `QA.md`. It has the simulation of all fights in one row.
