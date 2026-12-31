---
feature: Berys and the other four trainers of Scoop's ground floor
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop1.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_scoop1
  tile: [4, 3]
  variables: driver default (`POST_INTRO`), the two wandering animals taken away
  party: [[rockitten, 80], [nut, 80]], for a loss [[rockitten, 5]]
---

# Berys and the other trainers of the hall

## Summary

Five people of Scoop, each with two monsters of level 30 to 40, once each. Paine and Rubid must be fought to get to the stairs (`baseline/map/spyder_scoop1` B6). Berys guards the last steps but can be walked round.

## Behavior

| Trainer | Stands       | Sight            | Monsters                     | Money | Before / after                                                                                                                                                            |
| ------- | ------------ | ---------------- | ---------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lanth   | (0,4) down   | (0,5)            | Mrmoswitch 35, Picc 35       | 700   | "Look how happy the tuxemon are, living so close to one another!" / "Typical activist troublemaker."                                                                      |
| Paine   | (6,3) down   | (6,4), (6,5)     | Possessun 35, Cairfrey 30    | 650   | "I feel so terrible that the disease got out." / "If those Enforcers hadn't come in and exposed their pet tuxemon to the disease, it would never have left the facility!" |
| Rubid   | (13,10) left | (12,10)          | Birdling 35, Hatchling 30    | 650   | "This is actually the most humane way to keep tuxemon." / "Studies show that tuxemon find battling more stressful than living in these conditions."                       |
| Berys   | (19,4) left  | (17,4), (18,4)   | Propellercat 40, Embazook 35 | 750   | "You will notice that none of the tuxemon out here are sick - they were all kept in the containment unit." / "Scoop did not release the disease! I promise you."          |
| Turner  | (1,9) down   | (1,10) to (1,12) | Flacono 30, Squabbit 30      | 600   | "Some of these people will tell you that Enforcers let the disease get out. Don't believe them!" / "Remember, we had nothing to do with the disease getting out!"         |

- **B1** Sight, words, monsters, money and what they say later were seen in a won battle with each (outputs `win lanth`, `win paine`, `win rubid`, `win berys`, `turner`). The player had 500 money before Turner.
- **B2** Someone two or three tiles away walks up to the player first; next to the player they only turn.
- **B3** After a win they say the second text when spoken to, and don't fight again, by sight or by A.
- **B4** Speaking to them starts the fight too.
- **B5** After a loss nothing is given or taken, and they fight again (outputs `lose berys`, `lose paine`).

Techniques, as seen at the start of the battle:

| Monster         | Techniques                                            |
| --------------- | ----------------------------------------------------- |
| Mrmoswitch 35   | battery_discharge, wall_of_steel, shrapnel, glower    |
| Picc 35         | battery_discharge, wall_of_steel, shrapnel, constrict |
| Possessun 35    | quicksand, crystal, muck, amnesia                     |
| Cairfrey 30     | muddle, quicksand, crystal, muck                      |
| Birdling 35     | altitude, peregrine, air_chain, one_two               |
| Hatchling 30    | egg_smash, fluff_up, altitude, peregrine              |
| Propellercat 40 | tip, shrapnel, arcane_eye, meltdown                   |
| Embazook 35     | tinder, static_field, kindling_flame, flamethrower    |
| Flacono 30      | slice, one_two, amnesia, rust_bomb                    |
| Squabbit 30     | fledgling, one_two, stampede, electrical_storm        |

## Every event

Talk, Talk (2) and Post Talk of each of the five: the table and B1 to B5.

## Notes

- The inventory lists each team twice, because the event by sight and the one by A both add it. Only one of them runs, and there are two monsters.

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_scoop_berys/capture.py"
for a in list "win lanth" "win paine" "win rubid" "win berys" turner "lose berys" "lose paine"; do $R $a; done
```
