---
feature: Damage of a technique by its range, its multiplier, a miss, and healing
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/range_map.yaml
  - tuxemon/formula.py
  - tuxemon/core/effects/damage.py
  - tuxemon/core/effects/splash.py
  - tuxemon/core/effects/give.py
  - tuxemon/core/effects/healing.py
  - tuxemon/core/effects/prop_healing.py
  - tuxemon/states/combat_state.py
setup:
  party: [[rockitten, 10]]
  foe: rockitten of level 7
  stats of both: melee 110, ranged 70, armour 50, dodge 90, health 50000
---

# Damage of a technique by its range, its multiplier, a miss, and healing

## Summary

The range chooses the two stats. The rest of the formula is the same for all: `battle/battle-flow` B4.

## Behavior

The part of `capture.py` is in brackets. Each of the four stats has its own number, so the loss names its pair.

- **B1** Damage is `int(user's stat * (7 + user's level) * power * multiplier / target's stat)`, with these stats [ranges]:

  | Range | User's | Target's | Technique | Power | Multiplier | Lost |
  |---|---|---|---|---|---|---|
  | melee | melee | armour | Ram | 1.5 | 1 | 56 |
  | touch | melee | dodge | Gnaw | 1 | 1 | 20 |
  | ranged | ranged | dodge | Whirlwind | 1.25 | 2 | 33 |
  | reach | ranged | armour | Muddle | 1 | 1 | 23 |
  | reliable | none, only the level | none | Perfect Cut | 2 | 2 | 68 |

- **B2** `reliable` is `int((7 + level) * power * multiplier)`. No stat of either side counts [ranges].
- **B3** `special` does no damage: Boulder takes nothing [special]. The only technique of this range with the effect
  `damage` is Magic Spell, which no campaign monster learns. It gives an error, takes nothing and says "It missed...".
- **B4** A technique hits if a random number from 0 to 1 is at most its accuracy. A technique with `damage` takes
  nothing on a miss, and says "It missed..." [miss].
- **B5** A technique with `splash 2` always takes health: on a miss half of it, rounded down, and it does not say
  "It missed...". Flow, accuracy 0.6: 56 in 9 turns and 28 in 7 turns of 16 [miss].
- **B6** `give` rolls a second time: the status takes hold if the technique hits and another random number is at
  most its potency. A technique with nothing but a status says "It missed..." if that fails: Sleeping Powder,
  accuracy 1 and potency 0.8. One that also does damage says nothing about it: Sting, potency 0.4 [potency].
- **B7** Sleep Bomb puts both monsters to sleep, its user too: after a turn the foe slept 5 times of 6, and the user, who
  may wake at once, said "ROCKITTEN wakes up!" 4 times and slept once [potency].
- **B8** `healing` gives `int(7 + level * healing power)`: Mending (2) gives 27 at level 10, Gourmet (3) gives 37.
  The text is only "Rockitten used Mending!" [healing].
- **B9** At full health it says "But it's already at full health." on a second line [healing].
- **B10** `prop_healing` gives that share of the user's full health. Blossom (0.2) filled 3005 lost of 50000 [healing].
- **B11** From source, not observed: the multiplier of a technique with two types is the product over all pairs, and
  stays from 0.25 to 4 (tuxemon/element.py, mods/config_combat.yaml).

## Looks like a fault upstream

- Range `special` has no entry in the table of stats, so Magic Spell can never hurt (B3).
- Sleeping Powder puts the player's own monster to sleep, never the foe [potency]. Its text is "causing the opponent to
  fall asleep". Its record names `own_monster` as target, and the menu then aims it at the user
  (tuxemon/states/combat_menus.py `choose_target`). From source, not observed: a foe that uses it does hit the player,
  and Levitate, Mystic Blending, Revenge Stance, Static Field, Energy Field and Sudden Glow have the same mark.

## Ours by design

Do not report these: in our game the player's Sleeping Powder puts the foe to sleep, as its text says. Our sleep, burn and
poison last a fixed number of turns until STORY-0268 and STORY-0269.

## Assets

None.

## Reproduce

`baseline/tools/run baseline/mechanic/damage-ranges/capture.py <part>`, with ranges, special, miss, healing or potency.
