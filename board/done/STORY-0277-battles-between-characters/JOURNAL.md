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

Not committed: the inventory, as agreed.

## 2026-12-31: rebased on STORY-0268, and reviewed: PASS

`wip/moves` came to `main` first. The six edits from the builder's notes are in the rebased commit of this story, and the notes are gone.

Checked by the reviewer, before the rebase if not said otherwise:

- `create_npc` drops the old party as upstream, which makes a new character. Of all 614 `add_monster` in the maps' events, none
  comes before the `create_npc` of the same character in its event, and all but the gym's two are used up by a battle in the same event. So
  only the gym changes. Billie, Roddick, Marion, Graf, Zoolander and a wild monster were each lost to twice (`qa/lost-battles-test.ts`).
- Ordinary battles: 2,000 with a fixed row of random numbers (wild, trainer, catch, run, swap, potion, loss) give the same events, sounds, health,
  XP, prize and Dark Power as on `main`, before and after the rebase.
- The player's whole session was compared before and after a watched fight, also without a monster. Only the variables of the fight and the points
  change. A player whose monsters have all fainted is brought away before a fight can start.
- On the merged code, a fight in the browser with techniques that hold, steal life, poison and find money, and 6,000 simulated fights
  of random monsters with random techniques: all end, and the player's party, money, bag and Dark Power stay. New test: the
  money of Gold Digger is not the player's.
- 60 turns in the browser: 365 s, "Nobody has won!", no point, both healed.

Not checked: the fights at Nimrod and in scoop3 in the game (STORY-0294, STORY-0300), only simulated.
