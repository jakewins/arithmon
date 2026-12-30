---
feature: The sledgehammer and the hatchet
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/sledgehammer.yaml
  - mods/tuxemon/db/item/hatchet.yaml
  - tuxemon/core/effects/remove_entity.py
  - tuxemon/core/conditions/facing_sprite.py
  - mods/tuxemon/maps/spyder_route6.tmx
setup:
  map: spyder_route3, spyder_route6
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40]]
  items: { sledgehammer: 1, hatchet: 1 }
---

# The sledgehammer and the hatchet

## Summary

Two tools that work the same way: the sledgehammer breaks a boulder, the hatchet a log. Everything about the only boulder is in
`baseline/event/route3-boulder`; here are the log, and what each tool refuses.

"Output `world`" is what `capture.py world` prints, and so on.

## Behavior

- **B1** Texts in the bag: "Smash apart gray boulders.", "Cut down pesky logs with the Hatchet."
- **B2** What each does, from the next tile and facing it (output `world`):

  | On                                     | Sledgehammer                                               | Hatchet                                                        |
  | -------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
  | the boulder, Route 3 (32,7)            | "The sledgehammer smashes the boulder apart."              | "Hatchet cannot be used here!"                                 |
  | the log, Route 6 (13,13), from (12,13) | "Sledgehammer cannot be used here!" (sledgehammer-log.png) | "Your mighty hatchet slices the log in two." (hatchet-log.png) |
  | a miner                                | "Sledgehammer cannot be used here!"                        | "Hatchet cannot be used here!"                                 |

- **B3** The thing is gone at once, the tile is free, and the tool stays in the bag. The variable is named after the thing: `spyder_boulder` or `spyder_log` is
  `remove_entity`. The log is still gone after saving and loading, and after another map (output `world`).
- **B4** In a battle neither tool is in the bag (output `battle`).
- **B5** The tool asks for the picture of the character in front (`boulder`, `log`), not for its name (from source: facing_sprite.py).

## Looks like a fault upstream

- **The hatchet can't be had.** No map, shop or character gives it (searched in all of the game's data and code), so in the campaign the log on Route 6 stays for good. It closes the way
  from the tunnel to the six wide doors of Candy Town, (14..19,19). The door at (30,19) is reached without it (from the walkability of Route 6), so nobody gets stuck.

## Notes

- Sides, sound and other refusals of the sledgehammer: `baseline/event/route3-boulder`. How it is got: `baseline/battle/spyder_route3_zoolander`.
- The tools were put in the bag by the script.

## Assets

- `mods/tuxemon/gfx/items/sledgehammer.png`
- `mods/tuxemon/gfx/items/hatchet.png`

## Reproduce

```bash
R="baseline/tools/run baseline/item/sledgehammer/capture.py"
$R world; $R battle
```
