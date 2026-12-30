---
feature: Order of turns, damage, running, swapping, fainting and the ends of a battle
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/combat_state.py
  - tuxemon/combat/action_queue.py
  - tuxemon/combat/sort_manager.py
  - tuxemon/formula.py
  - tuxemon/ai.py
  - mods/config_combat.yaml
  - mods/range_map.yaml
setup:
  party: [[rockitten, 10]]
---

# Order of turns, damage, running, swapping, fainting and the ends of a battle

## Summary

Items come first, then running and swapping, then attacks. Of two attackers **the slower one goes first**. That
looks like a mistake upstream, but it is what the game does.

## Behavior

Evidence is the output of `capture.py` with the part in brackets.

### Order

- **B1** With the same technique, the monster with the lower speed acts first: with 50 against 200 the player
  was first in each turn that could tell, with 200 against 50 the foe was. With equal speed it is by chance [order].
- **B2** An item works before any attack, also that of a slow foe [item]. So do a swap [swap] and an attempt to run [run].
- **B3** From source, not observed: the order compares `int(max(speed * (1 + 0.25 * t), 1) + dodge * 0.01)`, with t from
  -3 (technique "extremely_slow") over 0 ("normal") to 3 ("extremely_fast"). So a fast technique makes a
  monster act later (tuxemon/combat/sort_manager.py).

### Damage

- **B4** Damage is `int(attacker's stat * (7 + level) * power * multiplier / target's stat)`, with no chance in it
  [damage]:

  | Level 10 Rockitten, melee 147 | Power | Types | Target's armour | Lost |
  |---|---|---|---|---|
  | Ram on Cataspike | 1.5 | 0.5 | 144 | 13 |
  | Ram on Rockitten | 1.5 | 1 | 91 | 41 |
  | Mudslide on Grintot | 2.25 | 1 | 128 | 43 |
  | Mudslide on Cataspike | 2.25 | 1 | 141 | 39 |
  | Assault on Rockitten | 1.7 | 1 | 75 | 56 |

- **B5** There are no critical hits. From source: nothing in the formula has one (tuxemon/formula.py).
- **B6** The result is a second line of the text: "The attack did extra damage!", "The attack was resisted!" or "It
  missed...". From source, not observed: for 4 times "The attack did a lot of extra damage!", for a quarter "The
  attack was strongly resisted!", and the multiplier stays from 0.25 to 4.

### The foe's choice

- **B7** A wild monster picks by chance among its techniques that are ready. Rockat with Ram (recharge 1) and Boulder
  (recharge 2) used Ram 41 times and Boulder 19 times in 60 turns, never Boulder twice in a row [choices].
- **B8** From source, not observed: trainers choose in the same way, and a monster with nothing ready uses Struggle
  (tuxemon/ai.py).

### Running

- **B9** A failed attempt says "Rockitten used Run!\nYour run attempt failed this time." and the foe then acts. A
  successful one says "Rockitten used Run!\nYou ran away!", and `battle_last_result` becomes `run` [run].
- **B10** The variable `run_attempts` counts failed attempts, and goes to 0 on success [run]. It stays for the next
  battle [run_carry].
- **B11** From source, not observed: the chance is `0.4 + 0.15 * (attempts so far + own level - foe's level)`
  (tuxemon/formula.py).
- **B12** In a trainer battle FORFEIT is in the place of RUN, and is grey (swap_menu.png).

### Swapping

- **B13** TUXEMON is grey when no other monster can fight [run, faint], and else opens the party, where the monster in
  battle is grey (swap_party.png). It is grey too with exactly two monsters that can both fight, and open with three
  [seen by the reviewer of STORY-0249]: `can_swap_any` counts the monsters of both sides in battle
  (tuxemon/states/combat_menus.py).
- **B14** The text is "Go Budaye!", then "Red sent out Budaye!". The foe's attack hits the new monster (`mechanic/experience`
  [share]). In the first turn the second text is left out [swap].

### Fainting

- **B15** "Rockitten fainted!", then the player must choose: the party opens, and cancel does nothing. Then "Red sent
  out Budaye!". The foe gets no attack for it [faint].
- **B16** A trainer sends the next monster by itself: "Graf sent out Cataspike!" (`mechanic/experience` [trainer]). The player
  is not asked to swap.
- **B17** A monster that fainted before its attack does not attack (`mechanic/experience` [trainer]).
- **B18** Statuses act after both attacks (`mechanic/experience` [trainer]).

### The end

| | Text |
|---|---|
| **B19** Wild, won | "Red has won!" (`battle/wild-route1`) |
| **B20** Wild, lost | "Grintot has won!" [faint] |
| **B21** Trainer, won | "Red has won and received $  70!\nGraf has been defeated!" (`mechanic/experience`) |
| **B22** Trainer, lost | "Billie has won!\nRed has been defeated!" (`battle/first_fight_billie`) |

- **B23** Only trainer battles and running set `battle_last_result` [run, faint].
- **B24** If both last monsters fall in the same turn, upstream stops with an error [both_fall]. From source: it
  means to say "All parties have fainted!" and to set `battle_last_result` to `draw` (tuxemon/combat/utils.py).

## Ours by design

Do not report these: techniques cost Dark Power and have no recharge for the player; RECHARGE in the menu and
the math problems. The foe has no Dark Power, and picks as in B7.
A party of two may swap: upstream's grey menu there is a slip (B13).

## Assets

None.

## Reproduce

`baseline/tools/run baseline/battle/battle-flow/capture.py <part>`, with order, damage, choices, run, run_carry, swap,
item, faint or both_fall.
