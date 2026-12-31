# Journal: STORY-0259

## 2026-12-31: built

- A level-up teaches a fifth technique on top of four. Before, our game left it out without a word.
- On the map the campaign's event "Check Max Moves" then opens the techniques page of that monster, with NEW at the last one. The player chooses which
  one goes, and a second question names it: "Forget Static Field and learn Muddle?" or "Forget the new Muddle?".
- The 13 technique machines work, for the kinds that upstream allows.

### Nothing is lost by mashing

- The second question has NO first, and NO goes back to the list. 60 mashed keys and a held Enter dropped nothing.
- The back key asks if the new one goes. That is the way out: the monster stays as it was.

### Old saves

- Nobody knows more than four: our game never taught a fifth. So nothing is asked after the first load, and nothing is taken away.
- A monster that does know five or more keeps them all in a save. On the map the game asks, once for each one too many, until it knows four.
- A technique that was left out in the past is not offered again.

### Deliberate differences

- The second question. Upstream drops the technique at the first press of A, and has no way back.
- A machine is used up only if the monster keeps its technique. Upstream uses it up in any case. There is no "It worked!" before the question.
- One monster after the other. Upstream opens all pages at once and mixes up the answers.
- After the battle, not at the battle's next menu. Until then the monster can use all five.

### Result for each fact

| Baseline           | Same                        | Differs                                                 | Not checked                        |
| ------------------ | --------------------------- | ------------------------------------------------------- | ---------------------------------- |
| ui/learn-technique | B1, B2, B4, B5, B7, B9, B11 | B3 back asks; B6 a second question; B8 after the battle | B10 by a test only                 |
| item/tm_avalanche  | B1 to B4                    | B5 kept in the bag if the technique is not learned      | B1 and B4 by tests; B2 by the tags |

B5 of `baseline/monster/rockitten-to-rockat`, open since STORY-0258, is the same: Puparmor learns Perfect Cut at 10, Bolt learns Muddle.

Played in the browser: an old one and the new one, NO first each time, a save and a load after it, a save with five, two monsters, after a real battle with the
evolution next, Avalanche on a Rockitten of level 30 with both answers, and the battle menu with five techniques and RECHARGE.

### For a merge

- `src/game/data/items.json` and `generated/monsters.ts` are generated: run `scripts/generate-items.ts` and `scripts/campaign/generate-monsters.ts`.
- `campaignEvents.ts` has no `WAITING_EVENTS` any more. All 25 events of the campaign's file run.

## 2026-12-31: review passed

One fix: a technique learned in the middle of a trainer's battle was never asked about. Details in QA.md.
