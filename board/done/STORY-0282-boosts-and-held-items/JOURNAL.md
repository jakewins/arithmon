# STORY-0282: journal

## 2026-12-31: built

The seven items work: Boost Ranged, Raise Melee, Wood and Metal Berry, Tea, Mystery Tea, Imperial Tea. No item of the campaign says "has no effect yet"
now, so that case is gone, and `scripts/generate-items.ts` stops at an effect that it does not know.

### Nothing to hold

Upstream has 12 items that a monster can hold: antidote_grapes, cure_festering, die, feather, flute, horseshoe, marble, open_hand,
refreshing_slice, toy_bear, xp_feeder, xp_transmitter.

- `grep -rlw <slug>` over all yaml, tmx, json and py files below `upstream/mods` and `upstream/tuxemon`: each is only in its own file. That covers maps, characters,
  shops, encounters, items, techniques, missions, fishing and recipes. `xp_feeder` and `xp_transmitter` are also names in `db.py`, and `die` in the effect of the same name.
- `held_items`, `held_item`, `add_held_item`, `random_item`, `break_into_item`: only the two example encounters and the three empty lists of `fishing.yaml`.
- No `spyder` map gives an item by a rule with one of them. Eliane's draw is cureall, restoration, potion or tea.

So the coordinator dropped EQUIP, UNEQUIP, SWAP ITEM, holding and the immunities. `baseline/ui/party` B15 to B18 says so.

### Result for each fact

"Test" is `items.test.ts`. "Played" is with key presses in the browser, with keys that repeat.

| Baseline          | Fact           | Result                                                                                                                                 |
| ----------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| item/boost_ranged | B1             | same text (inventory)                                                                                                                  |
|                   | B2             | on the monster in battle (played); that the bench may have it is one rule for all items (test, potion)                                 |
|                   | B3, B4         | same two texts, the enemy attacks after it, one used up (test, played)                                                                 |
|                   | B5, B6         | differs by decision: 20% more Ranged for that monster until the battle ends (test)                                                     |
|                   | B7             | same text, not used up (test, played)                                                                                                  |
|                   | B8             | the parcel is there already (0285)                                                                                                     |
| item/wood_berry   | B1             | same texts (inventory)                                                                                                                 |
|                   | B2, B3         | earth becomes wood, same texts, one used up (test, played)                                                                             |
|                   | B4, B5, B6, B7 | refused for wood, metal on top, stays over a swap, own type after the battle (test; metal on top also played)                          |
|                   | B8             | same text, tried with the Metal Berry (test)                                                                                           |
|                   | B9             | our trainers use no items                                                                                                              |
|                   | B10            | not checked: the mansion is another story                                                                                              |
| item/raise_melee  | B1, B3, B4, B5 | upstream's numbers: 227, 238, 249, 261, then 301 at level 25; 331 to 349 with a salty taste (test)                                     |
|                   | B2             | "It worked!", back on the map (played)                                                                                                 |
|                   | B6             | kept by a save (test)                                                                                                                  |
|                   | B7             | differs by decision: kept by an evolution (test, played: 274 before and after, with 12 of the item)                                    |
|                   | B8             | not checked: the tunnel is another story                                                                                               |
| item/tea          | B1             | same texts (inventory)                                                                                                                 |
|                   | B2 to B5       | 8,125; 216 and level 6; 1,000 and level 10; 10,648 and level 22; no text; the summary; health stays (test; Tea and Mystery Tea played) |
|                   | B6             | summary, then the technique to forget, then the evolution (played, Nut)                                                                |
|                   | B7             | test                                                                                                                                   |
|                   | B8             | not in the bag in a battle: by its data, as for all items                                                                              |
|                   | B9             | not checked in play                                                                                                                    |

### Fights

No trainer and no wild monster has one of these items in a way that it uses. 1,000 fights each, two helpers two levels lower, random techniques, the same random numbers on
`main` be5de641 and on this branch: the output is the same to the last digit (rounds, sums and wins).

| Fight           | Level   | Wins on `main` | Wins here |
| --------------- | ------- | -------------- | --------- |
| Roddick         | 6 / 8   | 17% / 33%      | 17% / 33% |
| Marion          | 7 / 9   | 26% / 84%      | 26% / 84% |
| Billie, Route 2 | 7 / 9   | 35% / 82%      | 35% / 82% |
| Bobette         | 9 / 11  | 80% / 95%      | 80% / 95% |
| Billie, Route 4 | 16 / 18 | 14% / 39%      | 14% / 39% |

Random techniques make these low; they are for the comparison only.

### Saves

- A save of `main` with all these items loads here, and nothing is lost.
- A save from here loads in `main`. That version does not know the raised Melee: 199 is 189 there, and after it saves, the raise is gone for good. The items are all there.

## 2026-12-31: two decisions of the coordinator

- **Boost Ranged works as its text says.** Its share counts in `battleStat`, beside the changes by a status, so on the plain Ranged. It belongs to the monster, stays over a swap, and ends in
  `leaveBattle`. No screen of a battle shows changes of stats, so none shows this one.
- **Raise Melee stays after an evolution**, as the number that the item added. The page of the evolution counts it too.

1,000 fights each, level 16, 18 and 20, two helpers two levels lower, without and with a Boost Ranged on the first monster that has a ranged attack. The boost costs a turn, and that evens it out:

| Fight           | Random techniques | Strongest technique |
| --------------- | ----------------- | ------------------- |
| Rosamund        | 66% / 69%         | 66% / 68%           |
| Billie, Route 4 | 40% / 37%         | 60% / 59%           |
| Billie, Route A | 6% / 6%           | 29% / 29%           |

Without the item, the five fights of the first table are still the same as on `main`, to the last digit.

## 2026-12-31: review passed

By someone who did not build it, with key presses and keys that repeat. No code was changed.

- **Baselines**: all captures of the four items were run again on upstream, but for the world run of the berry. They print what the pages say. PASS for each, but for the two decisions.
- **On the map**: each tea and Raise Melee on a healthy, a hurt and poisoned, a fainted, an ill, a level 99 and a level 100 monster. A held key uses one, never two.
  A tea at level 100 is used up for nothing and nothing is said. Upstream does the same (tried there).
- **In a battle**: Boost Ranged takes Fledgling from 86 to 103, again after a change of monster and back, and not more with a second one. The monster beside it has none of it.
  It is gone after a win, an evolution, a capture and a loss. A berry cannot be given to a monster that has the type.
- **Boost Ranged and berries also work on a fainted monster**, and the item is used up. Upstream sets no condition either.
- **Teas**: 5 to 14, 8 to 10 and 10 to 16 in one go: one summary, then one question for each technique over four, then the evolution.
- **Raise Melee**: 261, 274 with it, 274 as Rockat, 274 when the dojo undoes the morph, 274 after the next evolution. It stays in a box and in a save. A trade gives a new monster, without it.
- **An older version** loads the save and loses the raise only.
- **Items to hold**: from the item records, 12 with `holdable`. None is named in any other file of the mod. All `held_items` of the campaign's wild monsters are empty lists.
- **Fights**: all 307 trainers and wild monsters, 12 fights each with the same random numbers, on `main` 355e9839 and here: every text and every number is the same.
