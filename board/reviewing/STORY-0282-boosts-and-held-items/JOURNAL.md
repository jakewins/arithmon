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

| Baseline | Fact | Result |
| --- | --- | --- |
| item/boost_ranged | B1 | same text (inventory) |
| | B2 | on the monster in battle (played); that the bench may have it is one rule for all items (test, potion) |
| | B3, B4 | same two texts, the enemy attacks after it, one used up (test, played) |
| | B5, B6 | Ranged stays the same (test) |
| | B7 | same text, not used up (test, played) |
| | B8 | the parcel is there already (0285) |
| item/wood_berry | B1 | same texts (inventory) |
| | B2, B3 | earth becomes wood, same texts, one used up (test, played) |
| | B4, B5, B6, B7 | refused for wood, metal on top, stays over a swap, own type after the battle (test; metal on top also played) |
| | B8 | same text, tried with the Metal Berry (test) |
| | B9 | our trainers use no items |
| | B10 | not checked: the mansion is another story |
| item/raise_melee | B1, B3, B4, B5 | upstream's numbers: 227, 238, 249, 261, then 301 at level 25; 331 to 349 with a salty taste (test) |
| | B2 | "It worked!", back on the map (played) |
| | B6, B7 | kept by a save, lost by an evolution: 259 (test) |
| | B8 | not checked: the tunnel is another story |
| item/tea | B1 | same texts (inventory) |
| | B2 to B5 | 8,125; 216 and level 6; 1,000 and level 10; 10,648 and level 22; no text; the summary; health stays (test; Tea and Mystery Tea played) |
| | B6 | summary, then the technique to forget, then the evolution (played, Nut) |
| | B7 | test |
| | B8 | not in the bag in a battle: by its data, as for all items |
| | B9 | not checked in play |

### Fights

No trainer and no wild monster has one of these items in a way that it uses. 1,000 fights each, two helpers two levels lower, random techniques, the same random numbers on
`main` be5de641 and on this branch: the output is the same to the last digit (rounds, sums and wins).

| Fight | Level | Wins on `main` | Wins here |
| --- | --- | --- | --- |
| Roddick | 6 / 8 | 17% / 33% | 17% / 33% |
| Marion | 7 / 9 | 26% / 84% | 26% / 84% |
| Billie, Route 2 | 7 / 9 | 35% / 82% | 35% / 82% |
| Bobette | 9 / 11 | 80% / 95% | 80% / 95% |
| Billie, Route 4 | 16 / 18 | 14% / 39% | 14% / 39% |

Random techniques make these low; they are for the comparison only.

### Saves

- A save of `main` with all these items loads here, and nothing is lost.
- A save from here loads in `main`. That version does not know the raised Melee: 199 is 189 there, and after it saves, the raise is gone for good. The items are all there.

### Upstream's faults that we keep

- Boost Ranged is used up, says "It worked!" and does nothing. (Statuses that change stats are the other way round in our game: they work by decision, though upstream never uses them.)
- An evolution takes away what Raise Melee gave.
