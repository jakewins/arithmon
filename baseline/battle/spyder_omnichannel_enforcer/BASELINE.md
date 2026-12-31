---
feature: The Enforcer in Omnichannel's hall
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_omnichannel1.tmx
setup:
  map: spyder_omnichannel1
  tile: [2, 12]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes`, and without it for B1
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]] with 1 HP
---

# The Enforcer in the hall

## Summary

Before the cure he throws the player out at the door. After it he comes once more, and loses. He can't be avoided on the way up.

## Behavior

- **B1** Without `hospitalcure:yes`, on (1,12) or (2,12), so right behind the door: he appears at (8,7), walks up to (3,12), "Butt out of it, kid, this is private property!". The player turns, walks to (2,13) and is on the street at (17,10), facing down. It comes each time (output `enter --early`; also `baseline/map/spyder_cotton_town`).
- **B2** With it, on (1,10) or (2,10), before the stairs: he appears at (4,3), walks up to (3,10), "I told you before - scram!" (`baseline/map/spyder_omnichannel1/enforcer-1.png`), and fights with Rabbitosaur 35 (one_two, stampede, electrical_storm, snowstorm).
- **B3** Won: 350 money, "It is I who must scram!", he walks to (2,12) and is gone. He never comes again (output `enforcer`).
- **B4** Lost: the player wakes at the place stored before, here the cafe of Cotton Town, healed. He says nothing after it, and comes again at the next try (output `weak`; that he comes again is from source, not observed: "Battle Enforcer", cond1).

## Every event

| Event           | Fact     |
| --------------- | -------- |
| Spot Enforcer   | B1       |
| Battle Enforcer | B2 to B4 |

## Assets

None of its own.

## Reproduce

```bash
for a in "enter --early" enforcer weak; do baseline/tools/run baseline/map/spyder_omnichannel1/capture.py $a; done
```
