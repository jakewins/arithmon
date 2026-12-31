# Journal

## 2026-12-31: built

- `PickMonsterScene`: the party, to choose one monster. `get_player_monster` opens it, with the filters `slug` and `evolution_stage` or none, and
  stores the id, `no_choice` or `no_options`. Before, it wrote "0" into a wrong variable.
- `TradeScene`: the question, then upstream's pictures. `trading` opens it and swaps the monster at the YES.
- Each monster has its `stage` now, from `scripts/campaign/generate-monsters.ts`. A test also checks this filter.
- `pauseMusic` and `resumeMusic` in `audio.ts`.
- `remove_monster` and `has_monster` were right already for what the campaign asks of them.

Both baselines were missing, so they were captured first.

### Decisions

- **The question**: "Trade BUDAYE, level 7, for CONILEAF?" with pictures of both. Upstream does not ask. NO comes first. A monster with a name of
  its own is asked for by that name.
- **No trade ends the event** (`endsEvent`), so a line such as `set_variable mieke_hastraded:yes` does not run. The event that asks must forget the
  answer itself, or it starts again: see the traders of Flower City (0286). Timber Town (0297) and Candy Town (0303) need the same.
- If nothing fits, the party does not open. Upstream opens it, and the player can only go back.

### Result for each fact

`baseline/ui/monster-picker`

| Fact | Result                                                                                     |
| ---- | ------------------------------------------------------------------------------------------ |
| B1   | Same, but only two that fit were tried in the browser. Sounds not listened to.             |
| B2   | Same. For a trade, the question comes next.                                                |
| B3   | Same.                                                                                      |
| B4   | Differs: the party does not open. Same `no_options` (test).                                |
| B5   | Same in the test. Not played in the browser: no event of the campaign that is open has it. |
| B6   | Same by the code: the filter does not look at the health. Not played.                      |
| B7   | Same, but `trading` ends the event after `no_choice`.                                      |

`baseline/mechanic/trading`

| Fact | Result                                                                                                                  |
| ---- | ----------------------------------------------------------------------------------------------------------------------- |
| B1   | Same. Also after a save and a load: traits, bond 10, origin, techniques, health. Experience x 1.5.                      |
| B2   | Same (test).                                                                                                            |
| B3   | Same: no status, own techniques, full health (test, with a poisoned Budaye). The name of its own goes too, by the code. |
| B4   | Same parts at the same times (pictures at 0.6, 2.1, 3.5, 3.7 and 7.1 s).                                                |
| B5   | Same text. One press closes the text and the picture. Ours shows the text in a smaller window.                          |
| B6   | Same.                                                                                                                   |
| B7   | Same.                                                                                                                   |
| B8   | Differs by decision: the event ends.                                                                                    |

Played in the browser with Mieke of Flower City (0286): the second of two Budayes traded and the other kept, back, NO, and 260
presses of Space and Enter in a row, which traded nothing.

### For whoever merges

- Rebased onto `wip/moves`, which is on `main` now, without conflicts. The test and the trade in the browser ran again after it.
- `wip/keys`: both new scenes take their keys from `onMenuKey`, and `popup.ts` gets them from there.
- `wip/route4` does not touch these files.
- For 0291: `check_party_parameter player,stage,...` still finds no monster, because `Monster` has no `stage`. `MONSTERS[slug].stage` has it. I left it, as the
  students of the dojo would then say nothing until that story brings their services back.

## 2026-12-31: reviewed: PASS

- The reviewer took out the rule that the last fighter stays: B7 is upstream's now.
- All four traders in the browser, with a party of one at 1 HP and a name of its own ("Trade BOBO, level 23, for CONILEAF?"), without the monster, and
  after a save and a load. With a party of six: two poisoned, one fainted, three Budayes, the cursor around, back, NO, cancel at the question, each
  with a load after it.
- The new monsters of levels 7 and 23 were compared with upstream's: same level, experience, techniques, origin and bond, and health in the same
  range.
- Space or Enter held for 14 s: nothing opens. Space and Enter mashed for 45 s: nothing is traded. With the arrows too, a trade can happen.
- Picker B5 (no filter) and trading B5's sounds were not checked in the browser.
