# Journal

## 2026-12-30: built

`start_battle a,b` without the player shows a battle that the computer plays on both sides.

- `startBattle.ts` has a second path, `startWatched`. It sets only `battle_last_winner`, `battle_last_loser` and `battle_last_trainer`. The
  parties stay in `session.npcParties` with their wounds, for the event to heal.
- `CombatMachine.isWatched`: `watchTurn()` lets the computer choose for the first character too, by the same rule as for the second. No Dark
  Power, no experience, no prize, no closing tune, and the next monster comes out by itself.
- `CombatScene` takes `watchedName`. It then opens no menu, so no key does anything, hides the Dark Power, notes no monster as seen and
  writes nothing back to the player.
- `EventAction.isWatched`: an event does not stop as after a lost battle, if the player's own party happens to have fainted.
- `create_npc` drops the old party of that character. Before, Chad had one more Boxali on each visit. This holds for all characters whose monsters come
  with `create_npc`.
- `set_monster_health iid_slot_0` was right already: it finds the monster by its id in any party. The story text is out of date.

### Decisions

- **Draw**: upstream crashes. Here the winner and the loser are cleared, so that no old name counts, and both parties are healed.
- **A battle ends as a draw after 60 turns** ("Nobody has won!"). Upstream has no limit. 10,000 simulated gym fights took 39 turns at most.

### Length

Simulated from the reading times, both ways round (10,000 fights in the gym, 3,000 of each of the others):

| Fight                 | Half are over after | 9 of 10 | Longest | Most turns |
| --------------------- | ------------------- | ------- | ------- | ---------- |
| gym                   | 109 s               | 184 s   | 403 s   | 39         |
| gym, with `wip/moves` | 64 s                | 97 s    | 175 s   | 19         |
| Nimrod (one each)     | 34 s                | 43 s    | 61 s    | 9          |
| Scoop (one against 3) | 30 s                | 57 s    | 113 s   | 13         |

Upstream's five gym fights took 54 to 203 s. One full fight in the game took 61 s.

### Result for each fact of `baseline/battle/character-versus-character`

| Fact | Result                                                                                                     |
| ---- | ---------------------------------------------------------------------------------------------------------- |
| B1   | The gym's fight played. Nimrod and scoop3 only simulated: their events wait for STORY-0294 and 0300.       |
| B2   | Same, both ways round. The player's own battles are as before.                                             |
| B3   | Same.                                                                                                      |
| B4   | Same, with two monsters on each side. We show "sent out" for both.                                         |
| B5   | Same.                                                                                                      |
| B6   | Same.                                                                                                      |
| B7   | Same: party, health, experience, Dark Power, money, bag, seen, skills, results, last result compared.      |
| B8   | Same, but `battle_last_monster_*` are not set, as in all our battles. No event of the campaign reads them. |
| B9   | Differs by decision: 60 turns.                                                                             |
| B10  | Same (test).                                                                                               |
| B11  | Same.                                                                                                      |

### How to merge with `wip/moves`

Tried with `git merge`, then types and tests of the battles passed. In the conflicts of `combat/machine.ts` and `data/techniques.ts` take
the side of `wip/moves`, then:

1. `chooseEnemyTechnique()` becomes `chooseTechnique(monster)` and asks `readyTechniques(monster)`. `resolveTurn` calls it with `this.enemy`.
2. In `readyTechniques`, `isPlayer ? this.canAfford(t)` becomes `this.paysDarkPower(monster) ? this.canAfford(t)`.
3. In `attack`, `else if (isPlayer)` before the Dark Power becomes `else if (this.paysDarkPower(attacker))`.
4. In `attack`, `if (isPlayer) this.foundMoney` becomes `if (isPlayer && !this.isWatched) this.foundMoney`. Else the player gets the money.
5. In `recharge`, `if (user !== this.player)` becomes `if (!this.paysDarkPower(user))`.
6. In `startBattle.ts`, `monster.status = []` becomes `monster.status = null`.

`CombatScene.ts` merges by itself. `BagScene.ts` and `generate-monsters.ts` conflict too, but with Route 3 on `main`, not with this story.

Not committed: the inventory, as agreed.
