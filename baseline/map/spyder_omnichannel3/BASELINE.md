---
feature: Omnichannel's third floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_omnichannel3.tmx
  - mods/tuxemon/db/npc/spyder_omnichannel_npcs.yaml
setup:
  map: spyder_omnichannel3
  tile: [1, 12]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes`
  party: [[rockitten, 90], [nut, 90]]
---

# Omnichannel's third floor

## Summary

14x21 tiles with three trainers and a talker. All of them can be avoided: the stairs up are three steps from the stairs down.

## Behavior

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 148 tiles, every step walked, no mismatch, no one-way step.
- **B3** Doors, from source, not observed (`spyder_omnichannel3.tmx`): (1,9) and (2,9) to `spyder_omnichannel4` (1,12) and (2,12), facing up; (1,13) and (2,13) to `spyder_omnichannel2` (1,10) and (2,10), facing down.
- **B4** The trainers fight by sight only, once. They walk up beside the player, stay there without a word until the player leaves the map, and are gone the next time (outputs `win`).

  | Trainer  | Stands       | Sight   | Monsters                                                                                                            | Money | Before / after                                                                                             |
  | -------- | ------------ | ------- | ------------------------------------------------------------------------------------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------- |
  | Strauss  | (3,2) down   | (6,5)   | Budaye 36 (stabilo, overgrowth, all_in, flower_bloom), Frondly 40 (lantern, divinity_beam, woodsmash, flower_bloom) | 760   | "I have to shake a lot of hands in my line of work." / "Down low. Too slow!"                               |
  | Carnegie | (10,8) down  | (10,12) | Elofly 38, Elostorm 38 (both fume, altitude, flood, flow)                                                           | 760   | "I run three-week online self-improvement course: Lead Like Elostorm!" / "Hey, you should take my course!" |
  | Byrne    | (12,18) down | (9,20)  | Rockat 36, Jemuar 40 (both thunderball, glower, ice_claw, surge)                                                    | 760   | "My Jemuar comes from a town where there is nothing but quartz." / "What a disappointment."                |

- **B5** Nobody of them stands on the way to the stairs or to Gore (output `ways`).
- **B6** Gore ("Spyder Rookie"), (4,17) down, from (3,17) or (5,17): "All my tuxemon passed out fighting the dragons. This is a bad time to forget to pack any potions!" The same each time. Turns to the player.
- **B7** Nothing else answers to A (output `press`).
- **B8** Wild monsters after `omnichannel1wall:yes`: `baseline/map/spyder_omnichannel2` B10. From source, not observed here: "Threats".

## Every event of the map

| Event                                                            | Fact   |
| ---------------------------------------------------------------- | ------ |
| Teleport to Omnichannel 2 (two), Teleport to Omnichannel 4 (two) | B3     |
| Play Music, Environment                                          | B1     |
| Create and Talk of Strauss, Carnegie, Byrne                      | B4, B5 |
| Create Spyder Rookie, Talk Spyder Rookie                         | B6     |
| Threats                                                          | B8     |

## Assets

- `mods/tuxemon/maps/spyder_omnichannel3.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_omnichannel3 --verify
R="baseline/tools/run baseline/map/spyder_omnichannel3/capture.py"
for m in map ways "press beaten" "talk spyder_omnichannel_gore"; do $R $m; done
for t in strauss carnegie byrne; do $R win spyder_omnichannel_$t; done
```
