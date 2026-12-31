---
feature: Route B
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routeb.tmx
setup:
  map: spyder_routeb
  tile: [1, 37]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# Route B

## Summary

A winding road of 20x40 tiles from Route E up to the data centre, with five trainers, and none of them can be avoided. Billie walks past at the start.

## Behavior

- **B1** Look: map.png. Music `music_mystic_island`, background grass, `night_grass` at night (night from source, not observed: "Environment Night").
- **B2** Walkability: 183 tiles, every step walked, no mismatch, no one-way step.
- **B3** Doors, from source, not observed (`spyder_routeb.tmx`): (0,36), (0,37) going left to `spyder_routee` (19,16), (19,17); (6,3) going up to `spyder_datacenter` (2,19). The data centre leads back to (6,4), facing down.
- **B4** Billie, on (3,36) or (3,37), once: appears at (17,37), walks up to the player. "So you noticed the computer system is down too?" / "Fancy a battle to pass the time? ..." / "I guess there are more important things." (billie-1.png). Then walks off to (0,37) and is gone. `routebbillie:yes`. No fight (output `billie`).
- **B5** Trainers, by sight, once. They stay, and say their last words when spoken to (outputs `win`, `press beaten`):

  | Trainer  | Stands        | Sight            | Monsters                                                                                                                                                                                       | Money | Before / after                                                                                                            |
  | -------- | ------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------- |
  | Electra  | (16,35) down  | (16,36), (16,37) | Dracune 35 (tonguespear, sleeping_powder, venomous_tentacle, icicle_spear), Pantherafira 45 (all_in, eyebite, glower, flamethrower), Tumbleworm 40 (constrict, amnesia, overgrowth, whirlwind) | 1200  | "I'm much stronger." / "Twice the pride, double the fall."                                                                |
  | Cytherea | (15,25) right | (16,25), (17,25) | Fluttaflap 35 (as Dracune), Criniotherme 35 (as Pantherafira), Tumblebee 40 (as Tumbleworm)                                                                                                    | 1100  | "It's a glitch. A bug. A snafu. It's practically a feature." / "At least we developed the technology before anyone else." |
  | Nephthys | (5,23) down   | (5,24), (5,25)   | Conifrost 45 (biting_winds, goad, snowstorm, frostbite), Djinnbo 45 (wall_fire, flamethrower, thunderclap, shadow_blast)                                                                       | 900   | "Nothing to see here. Scram!" / "We've lost control. Please, you might just be powerful enough to help!"                  |
  | Sedna    | (16,17) down  | (16,18), (16,19) | Squabbit 40 (stampede, electrical_storm, snowstorm, energy_beam)                                                                                                                               | 400   | "Get out of here!" / "I mean it, you've got to get out of here!"                                                          |
  | Calypso  | (3,7) right   | (6,7)            | Ruption 40 (magma, berserk, fume, flamethrower), Puparmor 35 (lineage, viper, shuriken, eyebite), Sumchon 40 (fluff_up, wall_of_steel, invictus, blade)                                        | 1150  | "Why you?" / "I admire you."                                                                                              |

- **B6** None of the five can be avoided on the way to the data centre (output `ways`).
- **B7** Electra sets `routebelectra:yes`, also after a loss, and then never fights again (`baseline/event/whiteout`, output `electra`).
- **B8** The sign (7,6), from (7,5), (6,6) or (7,7): "Welcome to the GoodChat data center. An Omnichannel subsidiary."
- **B9** No wild monsters: the map has no such event.

## Every event of the map

| Event                                                    | Fact     |
| -------------------------------------------------------- | -------- |
| Teleport to Side Route E 1 and 2, Teleport to Datacenter | B3       |
| Sign: Datacenter                                         | B8       |
| Create, Talk and Post Talk of the five trainers          | B5 to B7 |
| Play Music, Environment Day, Environment Night           | B1       |
| Billie                                                   | B4       |

## Looks like a fault upstream

- B7.

## Assets

- `mods/tuxemon/maps/spyder_routeb.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_routeb --verify
R="baseline/tools/run baseline/map/spyder_routeb/capture.py"
for m in map ways "press beaten" billie sign; do $R $m; done
for t in electra cytherea nephthys sedna calypso; do $R win spyder_routeb_$t; done
```
