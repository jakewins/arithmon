---
feature: Route 6
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route6.tmx
  - mods/tuxemon/db/encounter/spyder_route6.yaml
setup:
  map: spyder_route6
  tile: [1, 14]
  variables: driver default (`POST_INTRO`), with `route6billie:yes` where Billie would be in the way
  party: [[propellercat, 90], [possessun, 90]]
---

# Route 6

## Summary

A route of 40x20 tiles between the tunnel and Candy Town, cut by a river with two bridges. On foot it is a loop past seven fights that can't be avoided. A log closes the short way for good, but swimming goes around it, and then only Billie must be fought.

## Behavior

- **B1** Look: map.png, at night map-night.png. The map starts no music. After a battle the battle's music stays (output `grass`).
- **B2** Walkability: 331 tiles, every step walked, no mismatch.
- **B3** Doors (output `doors`):

  | Exit                       | Facing | Leads to                                                      |
  | -------------------------- | ------ | ------------------------------------------------------------- |
  | (0,13), (0,14), (0,15)     | left   | `spyder_tunnel` (19,33), (19,34), (19,35), facing left        |
  | (30,19)                    | down   | `spyder_candy_town` (30,0), facing down                       |
  | (14,19) to (19,19)         | down   | `spyder_candy_town` (14,0) to (19,0), facing down             |
  | (33,19), (34,19), in water | down   | `spyder_candy_town` (33,0), (34,0). From source, not observed |
  | (0,9), (0,10), in water    | left   | `spyder_tunnel` (19,29), (19,30). From source, not observed   |

- **B4** On foot from the tunnel only (30,19) can be reached, over the west bridge, along the north and over the east bridge. Every way crosses Billie, Maxwell, Orion, Mungo, Blair and Richard, and ends at Gunner, who must be beaten (output `route`, computed).
- **B5** On foot from (14,19) to (19,19) only the grass south of the river can be reached, 38 tiles. The log closes it.
- **B6** Swimming joins everything but the two tiles behind Gunner. From the tunnel to Candy Town only Billie can't be avoided then.
- **B7** From every tile a door can be reached, on foot and swimming. Nobody is shut in (output `route`). Who comes up from Candy Town at (30,19) before Gunner is beaten can speak to them from (30,18), or go back.
- **B8** Wild monsters come on the 24 tiles of tall grass only, 69 in 599 steps (outputs `grass`, `grassnight`). By day Capiti 19 to 22 (40%), Dandicub 19 to 20 (40%), Dandylion 21 to 23 (20%). At night Capiti 20 to 24, Dandicub 20 to 24, Dandylion 22 to 24, with the same shares.
- **B9** Billie: `baseline/battle/spyder_billie-route6`. The nine trainers: `baseline/battle/spyder_route6_gunner`. The log, Gunner and Rigel as things in the way: `baseline/event/route6-log`.
- **B10** Nothing else answers to A (output `press`).

## Every event of the map

| Event                                              | Fact                                            |
| -------------------------------------------------- | ----------------------------------------------- |
| Teleport to Tunnel, Tunnel 1, Tunnel 2, Candy Town | B3                                              |
| encounter 3                                        | B8                                              |
| Environment Day, Environment Night                 | `grass`, `night_grass` (outputs `map`, `night`) |
| Create Log, Billie1, Billie2                       | B9                                              |
| Create, Talk and Post Talk of the nine             | B9                                              |

## Looks like a fault upstream

- B1: no music of its own.

## Notes

- Frances and Ping wander widely, and can stand in the way for a moment.

## Assets

- `mods/tuxemon/maps/spyder_route6.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_route6 --verify
R="baseline/tools/run baseline/map/spyder_route6/capture.py"
for m in map night press route doors grass grassnight; do $R $m; done
```
