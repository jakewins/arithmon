---
feature: Statuses that hold a monster or strike back
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/status
  - mods/tuxemon/db/technique/swap.yaml
  - tuxemon/core/effects
  - tuxemon/combat/action_queue.py
  - tuxemon/states/combat_menus.py
setup:
  party: [[rockitten, 10], [budaye, 10], [budaye, 9]]
  foe: rockat of level 10
  both: 6000 of 8000 health, 100 in each stat, ours acts first
---

# Statuses that hold a monster or strike back

## Summary

Extends `battle/status-damage`. Some statuses cost a monster its turn, some hold it in battle. Those that should strike
back never do.

## Behavior

The part of `capture.py` is in brackets.

- **B1** Nodding Off: the monster says "Rockitten skips the turn!" and its technique is not used. After each lost turn it
  wakes with a chance of a half: "ROCKITTEN wakes up!". It lost 1 turn in five of six sleeps, 2 in the other. The code
  ends it after five turns at the latest. If it goes on, "Rockitten is asleep." comes at the end of the turn [sleep].
- **B2** Flinching: half of the time the monster skips the turn, and the status ends. Else it acts and keeps it: 6 of 16
  turns were skipped [chance flinching].
- **B3** Confused: half of the time it uses any of its ready techniques in place of the chosen one: "ROCKITTEN gets
  muddled and not RAM!". It can be the same one. The status stays [chance confused].
- **B4** Charmed: half of the time the technique misses: "Rockitten is too smitten!", "It missed...". The status stays
  [chance charmed].
- **B5** Wild: three of four times the monster skips the turn and loses an eighth of its health. The status stays: 15 of
  20 turns [chance wild].
- **B6** Grabbed halves power and potency of its ranged and reach techniques, Stuck of its melee and touch ones, from the
  end of the turn [held].
- **B7** A grabbed or stuck monster cannot go back: "Can't switch monsters. / ROCKITTEN is grabbed!" [held]
- **B8** Harpooned: the monster that goes back loses an eighth of its health, without a text, and keeps the status
  [harpooned].
- **B9** Lockdown: no item for this monster: "Items cannot be used on ROCKITTEN while it is locked down." The item is kept
  [lockdown].
- **B10** Prickly and Retaliate never struck back, at any range [back]. By the code the same is true of Feedback, Revenge
  and Elemental Shield.
- **B11** Die Hard did not save a monster with 20 health from a hit of 25. It fainted [diehard].
- **B12** Dreamwalk can be chosen only while the foe is asleep. Altitude cannot while the foe is grabbed or stuck. What
  our own monster has does not matter [conditions].

## Looks like a fault upstream

- B10: see B7 in `battle/status-damage`. The records say: Prickly takes an eighth of the holder's full health from who
  used a melee or touch technique, Feedback the same for ranged and reach. Retaliate gives the damage back to the user of
  any technique but a special one, and Revenge also heals the holder by it.
- B11: another check marks the monster as fainted first. The record says: it keeps 1 health and "fights through the pain."

## Ours by design

- By decision, the records count for B10 and B11, as these techniques would do nothing.
- Who loses a turn pays no Dark Power for it.

## Assets

None.

## Reproduce

`baseline/tools/run baseline/battle/status-control/capture.py <part>`: `sleep <times>`, `chance <status> <turns>`,
`back <statuses>`, diehard, held, harpooned, lockdown, conditions.
