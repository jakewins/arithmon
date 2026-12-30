---
feature: Statuses that hurt, heal or change stats
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/status
  - tuxemon/status
  - tuxemon/monster/status.py
  - tuxemon/monster/stat_utils.py
  - tuxemon/core/effects
  - tuxemon/combat/session.py
setup:
  party: [[rockitten, 10], [budaye, 10], [budaye, 9]]
  foe: rockat of level 10
  both: 600 of 800 health, 100 in each stat, our speed 100 and theirs 200, so ours acts first
  technique: Scope, which takes no health and shows the stats of its target
---

# Statuses that hurt, heal or change stats

## Summary

A monster has one status at most. At the end of each turn the statuses act and say their text, until something ends them.
The statuses that only change stats show their icon and their text, but **the stats never change**.

## Behavior

The part of `capture.py` is in brackets.

- **B1** Health after each of five turns, from 600 of 800 [five]:

  | status    | whose       | after five turns         | text each turn                             |
  | --------- | ----------- | ------------------------ | ------------------------------------------ |
  | poison    | own         | 500, 400, 300, 200, 100  | {target} takes damage from the poison.     |
  | burn      | own         | 500, 400, 300, 200, 100  | {target} takes damage from burns.          |
  | recover   | own         | 650, 700, 750, 800, gone | {target} recovers its lifeforce.           |
  | lifeleech | own         | 550, 500, 450, 400, 400  | {target} is having their lifeforce stolen. |
  | lifeleech | the giver's | 650, 700, 750, 800, 800  |                                            |
  | festering | own         | no change                | {target}'s wounds fester.                  |

  So an eighth of full health for poison and burn, a sixteenth for the others, rounded down. Lifeleech takes no more than
  the giver lacks. When Recover has filled the health it ends: "ROCKITTEN can't heal any further."

- **B2** They have no end by time. Poison was still there after five turns.
- **B3** The text of getting it ("is poisoned.") does not show. The first text is the one at the end of the turn [five].
- **B4** A new status replaces the old one. Hardshell and Focused on a negative status end it, and do not come themselves.
  The same status again changes nothing [replace].
- **B5** Exhausted ends when its monster has used a technique. Charging turns into Charged Up when its monster has used a
  technique, and that into Exhausted. As the giver has just used one, its own Charging is Charged Up at once, and its own
  Charged Up (Life Surge) is Exhausted at once. A monster that exhausts itself is over it at once [charge; `strong` in
  `battle/technique-special-effects`].
- **B6** Ram took 25 and Splinter 42 with every one of hardshell, softened, enraged, sniping, exhausted, chargedup, slow,
  blinded and focused, on either side, as without one. Upstream works out the changes from its records and never uses the
  result [stats].
- **B7** Elemental Shield never struck back, at any range [elemental].
- **B8** A potion does nothing for a monster with Festering: "The healing fails. The wound festers." With poison it heals,
  and the poison stays. Charging ends with an item [items].
- **B9** A monster that goes back keeps its status, and it does not act there. Lifeleech ends when a monster comes in
  [swap].
- **B10** After the battle only poison and burn are left [after].
- **B11** Poison and burn take 1 health at the monster's tenth step of its life, and never again: 0 more in 220 steps.
  From step 1003 on they took nothing [after].

## Looks like a fault upstream

- B6: `get_combat_stats` has the right numbers, and its only caller throws them away.
- B7: an action leaves the history when it is taken from the queue, so nothing is found to strike back at.
- B11: the record says 1 health for each 10 steps. The rule against a double count drops each whole ten after the first.
- Fire monsters should be immune to burn, venom ones to poison, and frost ones take double. All took an eighth: the code
  compares "Fire" with "fire" [weak].
- Wasting takes nothing, as its turns are not counted. No technique of the campaign gives it.

## Ours by design

- Stats change by upstream's records from the end of the turn in which the status came (B6), and Elemental Shield strikes
  back by its record (B7). Otherwise techniques such as Boulder or Fume would do nothing.
- Types count as the records say: no burn on a fire monster, no poison on a venom one, and twice the harm of a burn on a frost
  one. Of all records of statuses only burn and poison name types.
- Walking is as upstream plays: no loss of health on the way (B11).

## Assets

None. For the icons see `ui/status-icons`.

## Reproduce

`baseline/tools/run baseline/battle/status-damage/capture.py <part>`. `five` and `stats` take names of statuses, `after`
one status and the steps before.
