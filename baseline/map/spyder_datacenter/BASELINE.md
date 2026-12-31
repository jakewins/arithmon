---
feature: The data centre
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_datacenter.tmx
  - mods/tuxemon/db/encounter/spyder_datacenter.yaml
setup:
  map: spyder_datacenter
  tile: [2, 18]
  variables: driver default (`POST_INTRO`), kernelquest, bumpintomom, kernelquestbegin and routebbillie yes
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The data centre

## Summary

A maze of 20x20 tiles. Seven glass screens shut it, and seven computers with a question open one each. Behind three of them is the Kernel. The gold pass for the Walled Garden lies in the open room at the entrance.

## Behavior

- **B1** Look: map.png. Music `music_cathedral_theme`, background `interior`.
- **B2** Walkability: 156 tiles, every step walked, no mismatch, no one-way step. The check counts the screens as characters, so they are not in it. With them shut the player reaches only the corridor below and the room with the box (output `press`, 51 tiles).
- **B3** Door: (2,19), going down, to `spyder_routeb` (6,4), facing down. From source, not observed (`spyder_datacenter.tmx`).
- **B4** The way to the Kernel at (7,3) (output `way`): computer 10 opens (14,17), computer 8 opens (17,12), computer 5 opens (8,7). Onnes and Chomsky can't be avoided on it (output `open`).
- **B5** The other four are not needed: 9 opens (8,17), 7 opens (5,12) and 4 opens (2,7), behind which are Fermi, Lagrange and PC1; 6 opens (14,7), behind it Bayliss and PC3.
- **B6** Trainers, by sight, once. They stay, and say their last words when spoken to (outputs `win`):

  | Trainer  | Stands        | Sight   | Monsters                                                                                                                        | Money | Before / after                                                                                             |
  | -------- | ------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------- |
  | Onnes    | (13,14) right | (14,14) | Ouroboutlet 45 (constrict, amnesia, shuriken, electrical_storm), Angrito 40 (wall_of_steel, fire_ball, fire_claw, flamethrower) | 850   | "Omnichannel claimed that encryption keys purportedly belonging to them." / "Fake news."                   |
  | Chomsky  | (9,4) left    | (8,4)   | Fancair 45 (muddle, wall_of_steel, bubble_trap, constrict), Happito 40 (wall_of_steel, mudslide, ram, rock)                     | 850   | "The kernel will be rebased." / "New long-term stable releases."                                           |
  | Fermi    | (9,14) left   | (8,14)  | Chromeye (bullet, blade, strike, wall_of_steel), Angrito, Sadito, Happito, Neutrito, all 35                                     | 1750  | "The vulnerabilities were discovered by me." / "Omnichannel took advantage."                               |
  | Bayliss  | (13,4) right  | (14,4)  | Sockeserp 45 (constrict, perfect_cut, rust_bomb, blade), Sadito 40 (wall_of_steel, shuriken, frostbite, shrapnel)               | 850   | "You could do a lot of work in the kernel." / "But it would again be a security issue."                    |
  | Lagrange | (3,4) left    | (2,4)   | Windeye 45 (wall_of_steel, bubble_trap, adamantine, constrict), Neutrito 45 (wall_of_steel, amnesia, peregrine, whirlwind)      | 900   | "Kernel vulnerability?" / "The kernel vulnerability was fixed in a supplemental update for OmniOS 6.20.4." |

- **B7** Wild monsters on every tile until `kernelquest` is `done`: by day Pythwire 45 to 50 and Sockeserp 40 to 45, about one every 9 steps (12 in 103, output `wild`). At night Ouroboutlet 45 to 50 (from source, not observed: `spyder_datacenter.yaml`).
- **B8** The box (1,14), from (1,13), (0,14) or (2,14), 6 steps from (2,18), before any screen and trainer: "It looks like someone has lost this." / "Obtained Gold Pass." / "Gold Pass". One `gold_pass`, the box is gone, also later (output `box`). From source, not observed: it is there whenever the player has no gold pass.
- **B9** PC1 (1,3) and PC3 (15,3), behind the screens: "Kernel panic - not syncing: Fatal Machine check", as every broken PC. From source, not observed.
- **B10** The questions: `baseline/event/data-centre-quiz`. The Kernel and Billie: `baseline/event/wild-kernel`.

## Every event of the map

| Event                                              | Fact                              |
| -------------------------------------------------- | --------------------------------- |
| Route Music, Environment                           | B1                                |
| Teleport to Route B                                | B3                                |
| PC1, PC3                                           | B9                                |
| PC2, Billie                                        | `baseline/event/wild-kernel`      |
| PC4 to PC10, their Yes and No, Create Screen1 to 7 | `baseline/event/data-centre-quiz` |
| Create Gold Pass, Open Box                         | B8                                |
| Create and Talk (two each) of the five trainers    | B6                                |
| Wild                                               | B7                                |

## Assets

- `mods/tuxemon/maps/spyder_datacenter.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_datacenter --verify
R="baseline/tools/run baseline/map/spyder_datacenter/capture.py"
for m in map press open way box wild; do $R $m; done
for t in fermi onnes bayliss chomsky lagrange; do $R win spyder_datacenter_$t; done
```
