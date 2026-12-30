# Journal

## 2026-12-30: the random part and the tastes

- `src/game/model/traits.ts` draws a random part and two tastes for each new monster and computes its stats, in upstream's
  order: random part, cold taste, warm taste, with Python's rounding. `traits.test.ts` compares with the 14 values that
  upstream's running game gave (`baseline/mechanic/taste`, B1 and B2) and checks the shares of the draws (B3, B4).
- Health changes by 5 percent for a taste, up and down, as measured in B1.
- Upstream draws a new random part when a monster evolves. B3 and this story say that the part is for life, so ours stays.
- Old saves: a saved monster has no id, because our ids are new on each page load. The traits come from the name of the
  player, the kind of monster, and how many of the kind come before it in the save. So another order of the party gives
  the same traits, except among monsters of one kind.
- A cold taste that would lower a value is lifted by a random part of up to 15. Where 15 is too little, the monster
  has only a warm taste. This is common from about level 10.
- The page of a monster has the tastes with a plus and a minus, drawn by us: upstream names no source for its pictures.
  Its types are now icons without a word beside the tastes, where upstream has them.
- Tests that need fixed stats use `PLAIN_TRAITS`. The tests with monsters ran ten times without a failure.

A check of old saves with six kinds of monster: up to level 9 all of them get a cold taste, at level 12 one in five has
none, at level 20 half.

## 2026-12-30: bond, gender and steps

- `src/game/model/bond.ts` has upstream's numbers. A fight won gives 3, a faint takes 10 with the scroll. These changes are
  events of their own (`bond_loss`, `level_up`), so that they also work with the battle code of `wip/moves`, which puts the whole state
  back with each event.
- `src/game/model/steps.ts` counts each tile in each direction: for the player, for the party, and for the trackers of
  events. The scroll's counter reaches 0 after 1000 steps, the campaign's own event raises the bond, and the counter starts again.
- An older version in another tab saves `start_bonding` but no counter. Then no event would ever add one, so the load
  takes the variable away.
- How a monster came changes its experience: bought ones gain 0.9, gifted 1.2, traded 1.5 times as much. It is
  saved and kept in an evolution. The line about it on the page is STORY-0412.
- The types' names went from the page of a monster, and the party page of the card moved up and left, to make room.
- Deliberate differences: the faults of upstream's counter and the lost bond after a load are not copied. Height and
  weight keep their share when a monster evolves; upstream draws them again.

### Checked

| Fact                               | Result                                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| taste B1, B2                       | 14 values at levels 5 and 50, the same as upstream's (test)                                             |
| taste B3, B4                       | 0 to 15, and the shares in 6000 draws (test)                                                            |
| taste B5                           | The dojo: STORY-0291                                                                                    |
| taste B6, monster-info B11         | Plus and minus beside the taste and the value (browser)                                                 |
| taste B7, B8                       | Half and half, none for Nut (test); signs in party, battle and page (browser)                           |
| taste B9                           | Route 2: male, female, female (test and browser). The first fight has the same action; not played       |
| taste B10, bond B13, B14           | Evolutions: STORY-0258                                                                                  |
| taste B11, B12                     | Name, gender, acquisition, unknown ones ignored (test)                                                  |
| bond B1, B2                        | Start values and factors (test). The purchase in the shop itself was not tried. Trades do not exist yet |
| bond B3 to B6                      | Test                                                                                                    |
| bond B7 to B10                     | Test; B7 and B8 also in the browser                                                                     |
| bond B11                           | The limits (test), a third red and red (browser)                                                        |
| bond B12, player-card B5, B9, B10  | Browser, six monsters with long names. Miles by test                                                    |
| bond B15                           | Bond is not used in battle                                                                              |
| monster-info B8, B9, B13, B15, B16 | Browser; tonnes and imperial units not looked at                                                        |
| monster-info B12                   | STORY-0412                                                                                              |
| party B2                           | Browser                                                                                                 |

An old save was loaded twice in the browser: the same monsters both times, the same
health, and the save did not change.

### With `wip/moves`

A trial merge has conflicts in `Monster.ts`, `save.ts`, `save.test.ts` and `formula.test.ts`. Both sides are wanted, except the old
status fields and the old `calculateDamage` tests. `techniques.test.ts` needs `PLAIN_TRAITS` for its fixed stats. After that
all 1368 tests passed four times.

## 2026-12-30: review passed

`QA.md` has the evidence. Rebased on `main` 28a543b3: `save.ts` keeps both the corrections of `main` and the steps. The review
generated the monsters again for the 14 kinds of Route 3 and shortened three comments.
