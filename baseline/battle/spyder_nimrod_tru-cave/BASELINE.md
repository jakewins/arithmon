---
feature: Tru in the Dragon's Cave
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dragonscave.tmx
setup:
  map: spyder_dragonscave
  tile: [11, 4]
  variables: driver default (`POST_INTRO`), dragonscavebenden2 yes, dragonscavemal yes
  battles won: spyder_nimrod_tru once (then none), spyder_dragonscave_benden, spyder_dragonscave_ray
  party: [[rockitten, 100], [nut, 100]]
---

# Tru in the Dragon's Cave

## Summary

The head of Nimrod stands in front of Drokoro, for a second battle. It comes only if Tru was beaten exactly once before, at Nimrod. Pictures and outputs `tru`: `baseline/map/spyder_dragonscave`.

## Behavior

- **B1** Tru stands at (10,6) facing up, below the corridor, and sees one tile, (10,4), the only way to Drokoro. Tru steps to (10,5) first (tru-1.png).
- **B2** "This is for your own good, okay?" Then, all level 40:

  | Monster    | HP  | Techniques                                         |
  | ---------- | --- | -------------------------------------------------- |
  | Embazook   | 250 | tinder, static_field, kindling_flame, flamethrower |
  | Arthrobolt | 191 | beam, surge, thunderclap, magnetic_body            |
  | Hydrone    | 189 | viper, shrapnel, electrical_storm, lineage         |

  1200 money (output `to-drokoro` of the map). The run `tru 1` gave 800; why was not looked for.

- **B3** Won: "Whatever. We already took the DNA sample." / "We just wanted to capture Drokoro as a backup." / "You'll never stop them back at Omnichannel HQ." No third battle; Tru is gone when the map loads again.
- **B4** Without the win at Nimrod Tru stands there and does nothing: no words on sight nor with A, and the way is free (output `tru 0`). It can't happen in play, for Tru can't be avoided at Nimrod (`baseline/map/spyder_nimrod_bottom`).
- **B5** After a loss the condition is unchanged, so Tru fights again. From source, not observed.

## Reproduce

`baseline/tools/run baseline/map/spyder_dragonscave/capture.py tru 1`, the same with `tru 0`, and `to-drokoro`
