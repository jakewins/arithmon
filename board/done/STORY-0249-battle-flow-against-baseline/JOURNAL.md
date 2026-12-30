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

## Decided by the user, passed on by the coordinator

- Fights match the original's difficulty. The user had seen the table above.
- Catching gives no experience, as upstream. This replaces the user's own commit 8bf06e0.

## 2026-12-30: review, needs fix

Rebased on main 91eeeac. Turn order, damage, experience and money match the running upstream. See `QA.md` and three todos.
Catching without experience and the difficulty are the user's decisions, so they are not findings.

A second simulation, written from upstream's source and sharing only our data tables, 6000 fights each:

| Fight | Before | Only the order | Only the foe's choice | After |
|---|---|---|---|---|
| Billie, first | 73% | 66% | 73% | 66% |
| Route 1 wild, level 5, day and night | 79% | 74% | 89% | 84% |
| Billie, Route 2 | 89% | 76% | 87% | 75% |
| Roddick | 89% | 79% | 88% | 79% |
| Marion | 90% | 77% | 92% | 78% |
| Graf | 70% | 51% | 68% | 48% |

The order causes the drop. Damage did not change. With the faster one first, Graf would be at 51% too: what the player lost is
always being first.

With the levels that the new experience gives (starter / second monster), 3000 fights each:

| Wild fights won, Route 1 + 2 | Levels | Billie, Route 2 | Roddick | Marion | Graf |
|---|---|---|---|---|---|
| 0 | 5.7 / 3.3 | 31% | 38% | 39% | 12% |
| 5 | 6.5 / 3.9 | 46% | 50% | 51% | 24% |
| 10 | 7.2 / 4.6 | 57% | 62% | 61% | 34% |
| 10 + 5 | 8.4 / 5.6 | 77% | 80% | 80% | 50% |
| 15 + 10 | 9.9 / 6.8 | 90% | 93% | 94% | 71% |
| 25 + 15 | 11.3 / 7.9 | 97% | 98% | 99% | 84% |

Individual values on both sides, as upstream, change this by 3 points at most. On the foes only, Graf would be at 33%.

## 2026-12-30: fixes after the review

Rebased on `main` 12d11e2.

### Todo 01, a lost fight under a lock

Reproduced first, with real keys (`qa/lost-battles-test.ts` on the old code): Bjorn, Zoolander, the hiker, Zhao, Chad and Brad
left the party at 0 where it stood. The fights without a lock were right.

Now `src/game/event/whiteout.ts` holds the rule of upstream's "Teleport Faint": the whole party has fainted, no dialog, battle or
lock is open, and the map is not a clinic. The map scene tests it on each frame, before the events run. The three calls at the
end of a battle are gone. The healing did not change. A save without a stored place now wakes the player in the bedroom,
where every new game's first fight puts it. Before, it healed on the spot, and Billie on Route 2 then counted as beaten.

"No event is running" means upstream's test: nothing is open above the map. An event that only waits does not hold it back.

| Lost with real keys | Before | Now: wakes in the healing center, healed, walks, fight comes again |
|---|---|---|
| Wild, Route 1 | not reproduced, my script missed the grass | yes |
| Bjorn | stranded at 0 | yes |
| Billie, Route 2 | whiteout | yes |
| Roddick, Marion, Graf | whiteout | yes |
| Zoolander, hiker, Zhao, Chad, Brad | stranded at 0 | yes |
| Billie's first fight, in the whole intro | story goes on | the same: no new map start, healed, walks, 500 kept |

The party was two monsters of level 2 at 1 health, so the losses are quick. The player was put next to the trainer. In Billie's first
fight the player's attack was made harmless.

- A save that the old code left stranded on Route 1 opens healed, in the bedroom without a stored place and in the healing
  center with one.
- Nothing hurts a monster outside battle in our game. Health set to 0 while the player walked brought the whiteout.

### Todo 02, checks that see the faults

- Prize not paid: `route2-billie-test` ("expected a prize of 150, got 0") and `route2-trainers-test` (80, got 0) fail.
- No whiteout: `route2-billie-test` ("expected to wake at the healing center, got spyder_route2") and
  `lost-battles-test bjorn` ("the party is not healed: 0/45,0/72") fail.

- `playBattle` now answers every kind of problem, by keys that the game accepted as right. It stopped at a dropdown before.
- A QA script must not set the session through `import("/src/game/session.ts")` in the page: on a server whose source files changed
  that is a second session. `setWhiteoutPlace` in `qa/battle.ts` uses the game's own.

### Todo 03, swapping with two monsters

Kept, as decided by the coordinator. Upstream greys TUXEMON with two monsters and opens it with three, which is a slip. B13 and
"Ours by design" in `battle/battle-flow` say so.

### After the recorded whiteout (`baseline/event/whiteout`)

- The whiteout now clears statuses too (B3). Money stays.
- Nothing is won by a lost battle, unlike upstream (B15, B16), by decision of the coordinator. Without a lock the event stops before
  its next action. Under a lock it goes on, but in the ported events only `unlock_controls` follows, or in Billie's first fight two
  variables that lead to a scene that tests the result. A unit test reads the event files and fails if a new event gives more.
  Stopping an event under a lock is left to STORY-0239.
- `qa/lost-battles-test.ts` loses each of the 11 fights twice in a row, with real keys: all pass. So Billie on Route 2 comes again (B13).
- Still different: our whiteout heals in a clinic at once. Upstream leaves it to the nurse (B17). For STORY-0239.

## 2026-12-30: second review passed

Rebased on STORY-0235. The reviewer added `combat-scene.test.ts` for the prize. For STORY-0238 (maps): Beaverbrook's fight
in the radio tower runs under a lock and then sets `kernelquest:yes`, also after a loss. The guard in `whiteout.test.ts` fails there on
purpose. Decide what a loss must do before the count in that test is changed.
