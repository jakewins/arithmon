# Journal: STORY-0291

## 2026-12-31: built

The map came with STORY-0238. New here are the three services, `dojo_method` and `change_taste`.

- **`dojo_method`** turns a monster back into the form before, or exchanges one technique. **`change_taste`** draws another taste, never the one it has.
  Both take the price themselves, in the same step as the change, and only if the purse has it. So there is no way to pay without getting it.
- **The two lists of Xiang** are in `TechniquesScene`, with the headings "FORGET WHICH?" and "LEARN WHICH?", which upstream lacks. The monster changes only after
  the question "Forget Boulder and learn Ram?", where NO comes first. More than six lines scroll, with the place in the heading ("7/13").
- **The form before** is `evolvesFrom` in the monster data, from upstream's `history`. Name, level, experience, traits, bond, origin and techniques stay, also after a save
  between the morph and the way back. The form counts as caught in the Tuxepedia, as upstream.
- **Old saves**: the first dojo had no fights and stood open. A save on one of the four floors without the Dojo Pass goes on at the clinic of Flower City. Who has the pass
  stays: the pass can't be sold or lost.

### Deliberate differences

| What                     | Upstream                                                                                     | Ours                                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Too little money         | The game stops with an error                                                                 | The text written for it, nothing taken                                                                                  |
| YES or NO                | YES first                                                                                    | NO first, so that mashed keys buy nothing                                                                               |
| B in any list            | Costs money, a technique, or Zhu's voice, or is dead                                         | Ends the visit, costs nothing, all can be asked again                                                                   |
| B in the party menu      | Only the students allow it                                                                   | Everyone does                                                                                                           |
| First taste of the game  | Changes twice                                                                                | Once                                                                                                                    |
| Nothing left to learn    | Says that a technique was forgotten                                                          | Says nothing, takes nothing                                                                                             |
| One technique to learn   | Learned without a list                                                                       | The list has one line                                                                                                   |
| Fu, after the first talk | Says "second evolution" of a monster that morphed once, and "first" of one that did so twice | The right way round. The baseline's table (B1) shows what is meant; upstream's own game, played again, has them swapped |

Ten kinds that only trainers have (Coppi, Volconey, Cocrune and others) have a form before that our game lacks. The player can't own one: checked over all wild tables, shops,
gifts, trades and what comes of them.

A monster turned back asks to morph again at its next level, as upstream.

### Result for each fact

| Baseline              | Same               | Differs                                                                                                                |
| --------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| map/spyder_dojo1      | B1 to B8           |                                                                                                                        |
| event/dojo-undo-morph | B2 to B4, B6 to B8 | B1: as the baseline says, not as upstream plays. B5: B leaves the list. B8: nothing is taken, so nothing is given back |
| event/dojo-taste      | B1, B3 to B5       | B2: B leaves the party menu                                                                                            |
| event/dojo-relearn    | B1, B3 to B6       | B2: B leaves the party menu. B3 and B4: with headings and a question. B6: without the text. B7: the list has one line  |

Played in the browser: each service with enough money, with exactly enough, with too little (499, 10, 199), with B at each step, with NO, and with nothing that fits; 60 presses of
Enter and a held Enter at three of them change nothing. Walkability: no differences.

### Not checked

- The shares of the tastes (B4 of dojo-taste) come from the same weights as for a new monster, which `traits.test.ts` checks.
- The sounds were not listened to.

## 2026-12-31: reviewed, PASS

By an agent that did not write it, partly before and partly after the rebase onto `main` fd0d5b01.

- **Nothing is paid without the change.** About 1,000 random keys at the four sellers, some held with repeats, with the money and every value of each monster compared after each key: 8 sales, each with its one change, nothing else. On fixed paths: exactly enough, one too little, B and NO at each step.
- **A morph undone**: Rockitten, Rockat and Vivipere morphed and turned back, four times each. No stored value differs, with a nickname, an illness, a status, raised values, four techniques and 61 HP. A fainted monster stays fainted.
  A script did the same with every kind that can turn back, on `main` b12fef96 with its raised stats: only the HP of a hurt monster can differ, by 1, from rounding.
- **The page closed** at each step of three sellers: the game goes on as last saved. A save right after a sale keeps it, and nothing is asked or paid on loading.
- **Without the pass is a safe sign**: the pass can't be sold, no locker is in the dojo, and the monk bars the door without it. A script put a save on every tile of the first four floors and of today's: nobody is stuck.
- Baselines: `qa/walkability.ts` finds no differences. `dojo.test.ts` now gives `leaveClosedParts` the session.
