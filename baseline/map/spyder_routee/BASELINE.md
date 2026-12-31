---
feature: Route E
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routee.tmx
setup:
  map: spyder_routee
  tile: [6, 10]
  variables: driver default (`POST_INTRO`); with `--begin` also kernelquest and kernelquestbegin yes
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# Route E

## Summary

20x20 tiles below Timber Town: a river between the town and the tunnel, and on its south bank a short road to Route B. Calliope shuts it until Mom and the hacker have told of the data centre, and fights after that.

## Behavior

- **B1** Look: map.png. Music `music_mystic_island`, background grass, `night_grass` at night (night from source, not observed: "Environment Night").
- **B2** Walkability on foot: 44 tiles in three parts, every step walked, no mismatch, no one-way step. The parts are the tunnel's end, the doors to the town, which are water, and the south bank. Only a swim joins them: with `swimming:yes` there is a way from (13,1) to (6,9) on the south bank and to (0,3) at the tunnel (output `swim`, computed from the steps that the game allows). `reach.json` counts every place of arrival as a start.
- **B3** Doors, from source, not observed (`spyder_routee.tmx`):

  | Exit             | Going | Leads to                              |
  | ---------------- | ----- | ------------------------------------- |
  | (13,0), (14,0)   | up    | `spyder_timber_town` (33,39), (34,39) |
  | (0,3), (0,4)     | left  | `spyder_tunnel` (19,3), (19,4)        |
  | (19,16), (19,17) | right | `spyder_routeb` (0,36), (0,37)        |

- **B4** Before `kernelquestbegin:yes`, on (6,12) or (7,12), the whole width: "Stop right there! This place is off limits." (stop-1.png). The player turns up, walks to (6,10) and is free. The same each time (output `stop`).
- **B5** Calliope, (6,14) up, with `kernelquestbegin:yes`, on (6,13) or (7,13): "So you're the little squirt who crashed Omnichannel and blew up all our plans?", Tumblebee 40 (constrict, amnesia, overgrowth, whirlwind) and Windeye 35 (wall_of_steel, bubble_trap, adamantine, constrict), 750 money, "Mercy, please!".
- **B6** Aiolos, (8,16) left, on (6,16) or (7,16): "I was just about to start eating.", Dune Pincher 35 (spit_poison, chill_mist, muck, kraken) and Dinoflop 40 (clamp_on, electroplate, breathe_fire, stonehenge), 750 money, "My lunchtime is gone!".
- **B7** Both can't be avoided (output `ways --begin`). They fight once, stay, and say their last words when spoken to (outputs `win`, `press beaten`). Aiolos does not close the way after it (output `seen aiolos 7,17 u`).
- **B8** No wild monsters on the south bank: the map has no such event. The water's: STORY-0308.

## Every event of the map

| Event                                                                 | Fact       |
| --------------------------------------------------------------------- | ---------- |
| Teleport to Timber Town 1 and 2, Tunnel 1 and 2, Side Route B 1 and 2 | B3         |
| Play Music, Environment Day, Environment Night                        | B1         |
| Create Calliope, Talk Calliope, Battle Calliope, Post Talk Calliope   | B4, B5, B7 |
| Create Aiolos, Talk Aiolos, Post Talk Aiolos                          | B6, B7     |

## Assets

- `mods/tuxemon/maps/spyder_routee.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_routee --verify
R="baseline/tools/run baseline/map/spyder_routee/capture.py"
for m in map stop swim "ways --begin" "press beaten" "win spyder_routee_calliope --begin" "win spyder_routee_aiolos" "seen aiolos 7,17 u"; do $R $m; done
```
