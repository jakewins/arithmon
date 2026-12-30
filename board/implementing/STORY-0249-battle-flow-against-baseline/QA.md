# QA: Battle flow against upstream

**Verdict: NEEDS FIX**

- Baselines: baseline/battle/{battle-flow,wild-route1,first_fight_billie}, baseline/mechanic/experience (upstream c6b44db1)
- Our commit: the branch rebased on main 91eeeac
- QA by: the reviewer agent, who did not write the change

## Problems

1. A fight lost under locked controls (Bjorn) leaves the party at 0, with no whiteout. Also on `main`. Todo 01.
2. No check sees an unpaid prize or a missing whiteout. Todo 02.
3. Upstream does not let a party of exactly two swap. Ours does, and B13 does not say so. Todo 03.

## Against the running upstream, with my own scripts

| Checked | Result |
|---|---|
| Who acts first: Cataspike (speed 89) and Pairagrin (140), level 10, both ways round, wild and trainer, no stat changed | the slower one in 142 of 142 turns that could tell |
| The line | `action_queue.py` `sort()` sorts with `reverse=True`, then `handle_action_queue` in `combat_state.py` takes `pop()`, the last |
| 54 hits from three trainer battles, same stats given to our `calculateDamage` | 42 equal. The other 12 differ by technique data only: range touch or reach, a second type (0267) |
| Experience | equal: 245 and 125 for one winner; 202 each for two. What is over a level is lost: 974 + 125 became 1000 |
| Money | equal: 170, 120, and 180 for a level 9 that two had hurt |
| New level | no health in both |
| Running | two runs only: away at the 3rd and 4th try. The formula is from source |
| Individual values | 0 to 15 for each stat, for the player's and the trainers' monsters. Training points only for the player's |
| A key during the texts | does not skip: 347 frames with presses, 350 without. Ours ignores keys there too |

## Our game, with real keys

| Checked | Result |
|---|---|
| Lost to Billie on Route 2 and to Roddick, twice each | healed, at the healing centre, money and items kept, fight can be tried again |
| Lost to Graf without a place for a whiteout | healed, stays; a new game always has a place |
| Lost Billie's first fight, in the whole intro | the story goes on, healed, 500 kept, the player walks |
| Lost to Bjorn | **fail**, todo 01 |
| 60 random fights with random keys, double presses and hangs of 150 to 500 ms | 44 played to the end. 11 stopped at a kind of problem my script cannot answer, 5 because `playBattle` cannot get from ITEM to FIGHT. None of these 16 shows a fault of the game, but they were not finished |
| Two winners, each up six levels | two summaries, one after the other, then the battle goes on |
| Both last monsters fall by poison | "All parties have fainted!", back to the map |
| No Dark Power | "Not enough Dark Power!", RECHARGE opens a problem |
| Saves from `main` before and after a battle | open with the same levels, health, experience and money, and a battle can be won |

## Planted faults

Unit tests catch: order, recharge, the foe's choice, shared experience, healing by a level, experience that is over, the prize,
the chance to run. QA scripts catch: a win that is not recorded, a level-up summary that does not open. Nothing catches
an unpaid prize or a missing whiteout: route2-billie-test passes its "loss whiteout" part without one.

## Not checked

The picture (0408), sound, touch, Marion's loss, Graf's and Marion's loss in the real place for a whiteout, a draw through
`start_battle`, how long texts stay, and the locked fights other than Bjorn's.
