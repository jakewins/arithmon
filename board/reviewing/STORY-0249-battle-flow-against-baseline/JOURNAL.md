# Journal

## 2026-12-30: numbers, flow and texts built, ready for review

The story was too big for one review. The picture of the battle is STORY-0408. Individual values and training
points, which no story had, are STORY-0409.

### Evidence for each criterion

- **Worked examples**: `formula.test.ts` has five hits and six rewards that upstream's running game gave
  (battle-flow B4, experience B1 to B8, first_fight_billie B9). `capture.test.ts` has the catches, from 0257.
- **Billie and Route 1 match**: not ticked. Order, texts, experience, money and reading times match. The picture
  does not (0408), and without individual values our health and damage are a few points lower (0409).
- **Wild experience**: the averages over the tables are 29 / 50 on Route 1, 67 / 104 on Route 2 and
  1161 / 1338 on Route 5, as in the story.
- **Trainers' reward**: by real keys, Billie on Route 2 paid 150, Roddick 80, Marion 140, Graf 170.
- **qa skill**: for the reviewer.
- **Inventory**: run, but not committed, as TEAM.md says. `engine-audit.yaml` is updated.

### What changed for the player

- Of two attackers the slower one acts first. Until now the player always did.
- A wild monster picks among its techniques. Until now it always used the first. Both kinds of foe wait for
  upstream's recharge, and use Struggle when nothing is ready.
- All monsters that hurt the loser share its experience. A new level gives no health, and what is over is lost.
- Catching gives no experience any more. Commit 8bf06e0 had added it on purpose.
- The summary of a new level opens at once, for each monster, not at the end of the battle.
- Trainers pay by the level of their monsters, not a sum that we made up.
- Texts stay for upstream's 2 to 3 seconds. They were 1 second.

### Simulation

6000 fights each on the code before (ec0298f) and after. The player has a starter from the bins, picks the best
technique 7 times out of 10 and starts with a random amount of Dark Power, full health and no items. In the Route
2 fights the starter is level 8 and a second monster level 6. "Problems" are math problems for one fight. The share
of right answers changes only those, because a problem costs no turn.

| Fight | Won before | Won after | Turns before | Turns after | Problems, 80% right | Problems, 50% right |
|---|---|---|---|---|---|---|
| Billie, first (5 v 5) | 74% | 65% | 3.7 | 3.6 | 2.0 → 1.9 | 3.2 → 3.1 |
| Route 1 wild, level 5 | 86% | 88% | 3.0 | 3.1 | 1.7 → 1.8 | 2.8 → 2.8 |
| Route 1 wild, level 6 | 94% | 94% | 2.7 | 2.8 | 1.5 → 1.5 | 2.4 → 2.5 |
| Bjorn (6 v 3) | 100% | 100% | 2.9 | 2.9 | 1.5 → 1.5 | 2.4 → 2.3 |
| Billie, Route 2 | 89% | 72% | 9.0 | 9.4 | 5.0 → 5.0 | 8.1 → 8.0 |
| Roddick | 88% | 77% | 6.8 | 6.8 | 3.9 → 3.6 | 6.4 → 5.8 |
| Marion | 88% | 74% | 8.2 | 8.6 | 4.7 → 4.6 | 7.5 → 7.5 |
| Graf | 74% | 49% | 12.3 | 12.6 | 7.4 → 7.2 | 11.7 → 11.3 |

### Where we differ from upstream

- Dark Power and math problems, by design. "2 Dark Power spent!" stays as a text of its own.
- When both last monsters fall together, upstream stops with an error. Ours says what upstream means to say, and
  sets `battle_last_result` to `draw`.
- More than three lines of experience are split over two texts, because our box holds three.
- After a whiteout, upstream takes half of a prize for the cathedral's bill. Our `set_bill` ignores that share.
- No factor on experience for traded, bred, gifted, rescued or purchased monsters.
- A fifth technique (0259), statuses and their texts (0268), power and range of techniques (0267).
