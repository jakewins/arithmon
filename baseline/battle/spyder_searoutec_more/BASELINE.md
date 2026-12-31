---
feature: The twelve trainers of Route C
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routec.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_routec
  tile: differs for each trainer, see capture.py
  variables: driver default (`POST_INTRO`), `swimming:yes`; `hospitalcure:yes` for Nigel
  party: [[propellercat, 90], [possessun, 90]], for a loss [[rockitten, 5]]
---

# More and the other trainers of Route C

## Summary

Swimmers and people on islands, with monsters of level 19 to 27, and Nigel with one of 36. Only More can't be avoided, on the way from or to Paper Town.

## Behavior

| Trainer               | Stands           | Sight              | Monsters                                                     | Money | Before / after                                                                                                                                                            |
| --------------------- | ---------------- | ------------------ | ------------------------------------------------------------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| More                  | (33,30) right    | (34,30) to (37,30) | Picc 26, Incandesfin 25, Nudimind 24, Nudikill 23, Bigfin 19 | 1170  | "You're going the wrong way...Turn around." / "Ouch, my bad!"                                                                                                             |
| Rutherford            | (34,12) up       | (34,9) to (34,11)  | Incandesfin 26                                               | 260   | "Water water everywhere, it really makes you think!" / "... but not a drop to drink."                                                                                     |
| Gil                   | (24,15) down     | (24,16), (24,17)   | 2 Nudiflot (female) 22, Nudimind 24                          | 680   | "If you're stung by a Manosting, Nudiflot can suck the poison out." / "Of course, sucking out the poison makes Nudiflot poisonous itself!"                                |
| Sandy                 | (5,14) down      | (5,15) to (5,17)   | 2 Sharpfin 22, Bigfin 22                                     | 660   | "Sharpfin are great! But don't give one a bath ..." / "I took the bait."                                                                                                  |
| Leek                  | (30,10), wanders | none               | Nudikill 27                                                  | 270   | "Let me win - don't be \_shellfish\_!" / "I lost on \_porpoise\_."                                                                                                        |
| Carstair              | (25,6) left      | none               | Axolightl 24                                                 | 240   | "I dig this beach!" / "I couldn't keep my head above water."                                                                                                              |
| Wade                  | (14,11)          | none               | 6 Picc 20                                                    | 1200  | "I'm the world-record holder for holding your breath! Hold onto your hats ..." / "\*splutter\*"                                                                           |
| River                 | (5,7), wanders   | none               | Manosting 24                                                 | 240   | "Manosting was wrapped around me ... I couldn't swim ... My last hope ... The Tuxeball I stashed in my swimming costume!" / "Suffice to say, it worked!"                  |
| Beech                 | (8,14), wanders  | none               | Nostray 26                                                   | 260   | "Hey, did you do something in the water?" / "Okay, I believe you."                                                                                                        |
| Maurice               | (6,30) up        | none               | Brewdin 22, Fancair 22                                       | 440   | "Just because one is on a remote island doesn't mean one must forgo creature comforts." / "Ah, a battle is just the thing to wind up a lazy day off work."                |
| Stafford              | (27,33) up       | none               | Medushock 22                                                 | 220   | "It's relaxing sitting on the shore and watching the waves go by." / "Nope, not even losing another battle is going to ruin my afternoon."                                |
| Nigel, after the cure | (13,24) down     | none               | Agnigon 36                                                   | 360   | "This is Dragon's Cave! I'm standing outside because ... uh, because I'm guarding it." / "Okay I'm not standing guard! The other dragonriders wouldn't let me join them!" |

- **B1** A trainer with sight comes to the tile next to the player, speaks and fights. All twelve fight when spoken to.
- **B2** After a win they stay, say the second text when spoken to, and don't fight again (outputs `win …`).
- **B3** After a loss they fight again (outputs `lose more`, `lose nigel`).
- **B4** Techniques: Picc of More battery_discharge, wall_of_steel, shrapnel, constrict; of Wade radiance, battery_discharge, wall_of_steel, shrapnel. Incandesfin grinding, geyser, glower, goad. Nudimind and Nudiflot muck, fiery, suck_poison, sleep_bomb. Nudikill of More muck, fiery, suck_poison, rot; of Leek fiery, suck_poison, rot, bubble_trap. Bigfin grinding, flow, refresh, font. Axolightl frostbite, snowstorm, torch, flood. Manosting flow, spit_poison, poison_courtship, font. Nostray font, goad, flood, flow. Brewdin constrict, changeling, platinum, ruby. Fancair bullet, muddle, wall_of_steel, bubble_trap. Sharpfin grinding, flow, splinter, web. Medushock surge, fire_shield, energy_claws, one_two. Agnigon energy_claws, all_in, supernova, shadow_blast.

## Every event

Create, Talk and Post Talk of the twelve: the table and B1 to B3.

## Looks like a fault upstream

None.

## Notes

- The underscores in Leek's words stand on the screen as they are.

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_searoutec_more/capture.py"
for a in more rutherford gil sandy leek carstair wade river beech maurice stafford nigel; do $R win $a; done
$R lose more; $R lose nigel
```
