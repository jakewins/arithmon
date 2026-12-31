---
feature: Arachne, Weaver and Orba in Scoop
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_scoop4
  tile: [9, 21]
  variables: driver default (`POST_INTRO`), the six wandering animals taken away
  party: [[rockitten, 80], [nut, 80]], for a loss [[rockitten, 5]]
---

# Arachne, Weaver and Orba in Scoop

## Summary

Arachne, with three monsters of level 35, is the last fight in Scoop, and a win brings Mom with the surfboard to Timber Town. Weaver is on the way there, Orba can be left out. The trainers of floor 3 are in `baseline/map/spyder_scoop3`.

## Behavior

| Trainer | Stands      | Sight           | Monsters                               | Money | Before / after                                                                                                                                            |
| ------- | ----------- | --------------- | -------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Orba    | (2,12) left | none, by A only | Abesnaki 30, Spighter 30               | 600   | "Yikes! What are you doing here?" / "What am I doing here, for that matter?"                                                                              |
| Weaver  | (7,6) down  | (7,7), (7,8)    | Cardiling 30, Spighter 30              | 600   | "I would never have taken the Restraints off those coughing tuxemon if I knew they'd chase us in here!" / "Yikes! It turns out crime doesn't pay!"        |
| Arachne | (11,4) left | (9,5), (11,6)   | Cardiwing 35, Spighter 35, Abesnaki 35 | 1050  | "Oi! Can't you see we're in the middle of a villainous scheme?" / "It's too late! I have the Extreme Restraints and there's nothing you can do about it." |

- **B1** Weaver walks to (7,7) for a player at (7,8). Arachne walks to (10,5) for a player at (9,5), and to (11,5) for one at (11,6).
- **B2** Arachne also fights when spoken to; Weaver only by sight.
- **B3** After a win they stay, say the second text when spoken to, and don't fight again (outputs `win arachne`, `win weaver`, `win orba`).
- **B4** After a loss they fight again (outputs `lose arachne`, `lose weaver`).
- **B5** Techniques: Cardiwing saber, kindling_flame, peregrine, ten_thousand_feathers. Spighter 35 wing_tip, pseudopod, whirlwind, phantasmal_force. Abesnaki 35 magma, surge, chameleon, salamander. Weaver's Cardiling fire_claw, saber, kindling_flame, peregrine; Spighter 30 (also Orba's) shadow_boxing, wing_tip, pseudopod, whirlwind. Orba's Abesnaki nest, magma, surge, chameleon.
- **B6** Once Arachne is gone but was never beaten (the landrace fought first), a step onto (9,5) or (11,6) stops upstream's game with an AssertionError in `pathfind_to_char` (outputs `early 9,5`, `early 11,6`). See `baseline/event/runaway-animals` B8.

## Every event

Create, Talk (also "Talk Arachne 1" and "2") and Post Talk of the three: the table and B1 to B6.

## Looks like a fault upstream

- B6.

## Notes

- The surfboard after the win: `baseline/map/spyder_timber_town` B8, B9.

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_scoop_arachne/capture.py"
for a in "win arachne" "win weaver" "win orba" "lose arachne" "lose weaver" "early 9,5" "early 11,6"; do $R $a; done
```
