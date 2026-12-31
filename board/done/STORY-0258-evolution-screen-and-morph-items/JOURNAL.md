# Journal: STORY-0258

## 2026-12-31: built

- A monster that won a level in battle is looked at on the map: `src/game/model/evolution.ts`. All causes of the data count: level, item, bond,
  gender, element, stats, place, technique, variables and other monsters of the party.
- `EvolutionScene` asks, and shows the change with upstream's times. `Monster.evolveInto` changes the kind and leaves everything else.
- 20 more items work: those that make a monster evolve.
- "Evolution all" of the campaign file is no longer held back. `check_party_parameter` counts by the stage too.

### What the player's monsters do now

No monster ever evolved in play before: the event was held back since STORY-0239, and nothing called the action before that. So nobody
changes back, and nobody evolves later than today.

| Monster                                                                            | Asked                                           |
| ---------------------------------------------------------------------------------- | ----------------------------------------------- |
| Nut, Cataspike                                                                     | level 9 (Puparmor 12)                           |
| Cardiling, Eyenemy, Aardorn, Squabbit, Elofly, Shybulb, Baoby, Imbrickcile, Selket | level 18                                        |
| Seirein                                                                            | level 20                                        |
| Rockitten, Lambert, Tweesher, Agnite                                               | level 24                                        |
| Pairagrin / Axolightl, Tumblequill                                                 | level 26 / 32                                   |
| Memnomnom (Miaow Milk or Pyramidion), Pawsand (Pyramidion)                         | item, Cotton Town's Scoop, second counter, 2000 |
| Budaye (Lucky Bamboo or Peace Lily)                                                | item, Candy Town's Scoop only                   |
| Dollfin                                                                            | bond 100. Its items are nowhere                 |
| Grintot, Ignibus                                                                   | item, but no shop or person has it, as upstream |

### Old saves

- A monster past its level is asked at its next level, as upstream (Cataspike 20: at 21). Nothing happens at the load itself.
- That a monster waits for an answer is not saved, as upstream. A tab closed at the question asks again at the next level.

### Deliberate differences

- NO is first, and the back key is a NO. Mashed keys only refuse, and the next level asks again. Upstream starts at YES.
- A NO keeps the item. Upstream uses it up.
- The question is about the kind that the item or the cause means. Upstream takes the first of the list: a Peace Lily gives Bamboon.
- The origin stays, with its factor on the experience. Upstream forgets it.
- The share of health stays. Upstream keeps the number, at most the new maximum.
- The stats stand in two columns, and the question is in our windows. The page is white without lines.

### Result for each fact

| Baseline                    | Same                         | Differs                                      | Not checked                               |
| --------------------------- | ---------------------------- | -------------------------------------------- | ----------------------------------------- |
| ui/evolution                | B1, B3 to B10, B12, B13, B15 | B2 NO first, back is NO; B11 share of health | B8 the sound was not heard; B14 with 0259 |
| monster/rockitten-to-rockat | B1 to B4                     |                                              | B5 with STORY-0259                        |
| item/lucky_bamboo           | B1 to B3, B5                 | B4 a NO keeps the item                       | B2: the text by a test                    |

Played in the browser: yes, no, 25 mashed keys (nothing evolved), Enter and an arrow held since before the page, two monsters, after a real
battle, a key in the change, the item with NO and YES, a save after it, and an infected Rockitten: still infected as Rockat, also after a load.
By tests only: the fainted monster, B5 of the bamboo, and the causes besides level and item.

### For a merge

- `wip/flower` conflicts in `generate-monsters.ts`, `data/monsters.ts` and `generated/monsters.ts` (tried 2026-12-31): keep the new fields of both sides,
  then generate again. `wip/keys` has no conflict.
- `wip/flower` adds the same `pauseMusic` and `resumeMusic` to `audio.ts`, and changes `generated/monsters.ts`: run
  `scripts/campaign/generate-monsters.ts` after the merge. The data now has `stage` and `tags`.
- `wip/keys` touches only `ui/keys.ts`. The page uses `onMenuKey` and `askYesNo`.

## 2026-12-31: review passed

Tests for three more causes. `generated/monsters.ts` was generated again on `main` d08eb897. Details in QA.md.
