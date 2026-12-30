---
feature: Speed and recharge of techniques
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/combat/sort_manager.py
  - tuxemon/combat/action_queue.py
  - tuxemon/formula.py
  - tuxemon/technique/cooldown.py
  - tuxemon/states/combat_menus.py
  - mods/config_combat.yaml
setup:
  party: [[rockitten, 10]]
  foe: rockat of level 10
  stats of both: speed 100, dodge 100
---

# Speed and recharge of techniques

## Summary

Extends `battle/battle-flow` B1 and B3. The lower number acts first, so a slow technique goes **before** a fast one. That
looks like a mistake upstream, but it is what the game does.

## Behavior

The part of `capture.py` is in brackets. Each case ran for 8 turns, and gave the same first monster in all of them.

- **B1** With equal monsters, against Ram (normal) the user of a slower technique acts first: Mudslide (extremely slow),
  Overgrowth and Adamantine (very slow). The user of a faster one acts second: Gnaw (fast), Whirlwind (very fast),
  Bullet (extremely fast) [speeds].
- **B2** It is the same when the foe uses the slow or the fast technique [foe].
- **B3** The number is `int(max(speed * (1 + 0.25 * t), 1) + dodge * 0.01)`, with t from -3 to 3. A monster of speed 160
  with Mudslide (40) acts before one of speed 100 with Ram; one of speed 410 (102) acts after it [together].
- **B4** With equal speed and technique the lower dodge acts first: 100 before 300 [together].
- **B5** Upstream only: a technique that recharges is grey in the menu. It can be used again in the next turn with
  recharge 1 (Ram), after one other turn with 2 (Boulder), after two with 3 (Clamp On) [recharge].

## Ours by design

Do not report these: our player pays Dark Power instead of waiting (B5). The cost comes from power and recharge by the
rule in `src/game/data/techniques.ts`. The other side waits as upstream: `battle/battle-flow` B7.

## Assets

None.

## Reproduce

`baseline/tools/run baseline/battle/technique-order/capture.py <part>`, with speeds, foe, together or recharge.
