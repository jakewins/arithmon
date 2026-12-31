---
feature: The shop of Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_scoop.tmx
  - mods/tuxemon/db/economy/spyder_scoops.yaml
setup:
  map: spyder_candy_scoop
  tile: [5, 9]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# The shop of Candy Town

## Summary

A shop with two sellers: one for medicine and balls, one for techniques.

"Output `cafe heal`" is what `capture.py cafe heal` of `baseline/map/spyder_candy_town` prints, and so on.

## Behavior

- **B1** Look: map.png, music `music_cathedral_theme`. 68 tiles, every step walked, no mismatch.
- **B2** (5,10) and (6,10), going down, lead to `spyder_candy_town` (3,13), facing down.
- **B3** The assistant at (1,6), from (3,6) facing left or (1,8) facing up: "Welcome!", then BUY (buy-6.png): Cureall 250, Imperial Potion 500, Majestic Tuxeball 400, Mega Potion 200, Revive 100. By day also a Diurnal, at night a Nocturnal Tuxeball, 300 each (from source; how it is settled: `baseline/ui/shop` B19).
- **B4** The second seller at (1,4), from (3,4) facing left: "Welcome!", then BUY (buy-4.png): Lucky Bamboo, Peace Lily, TM: Acid, TM: Frostbite, TM: Supernova, TM: Vorpal, 2000 each. From source: one of each TM.
- **B5** Nothing else answers to A (output `scoop press`).

## Every event of the map

| Event                               | Fact   |
| ----------------------------------- | ------ |
| Teleport to Candy City, Route Music | B1, B2 |
| Create Shopkeeper, Open Shop (2)    | B3     |
| Create Tech Shop, Open Tech         | B4     |

## Looks like a fault upstream

None.

## Notes

- The prices are from the data, the lists from the screen.

## Assets

- `mods/tuxemon/maps/spyder_candy_scoop.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_scoop --verify
R="baseline/tools/run baseline/map/spyder_candy_town/capture.py scoop"
for m in map press doors shop; do $R $m; done
```
