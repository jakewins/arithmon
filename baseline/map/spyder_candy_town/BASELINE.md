---
feature: Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_town.tmx
setup:
  map: spyder_candy_town
  tile: [16, 6]
  variables: `confiscation_candy:yes`, `confiscation_done:yes`
  party: [[rockitten, 60], [nut, 30]]
---

# Candy Town

## Summary

A town of 40x40 tiles between Route 6, the sea and Candy Port, with a café, a shop, three houses, the hospital and Greenwash's headquarters. No trainer fights here. An enforcer stops who comes from the north.

"Output `route`" is what `capture.py town route` prints, and so on.

## Behavior

- **B1** Look: map.png, at night map-night.png. Music `music_town_theme`, background `grass`, at night `night_grass`.
- **B2** Walkability: 800 tiles, every step walked, no mismatch (walkability.json, reach.json); the same after the enforcer (folder `confiscated`).
- **B3** Doors (output `doors`):

  | Exit                         | Facing | Leads to                                                               |
  | ---------------------------- | ------ | ---------------------------------------------------------------------- |
  | (30,0)                       | up     | `spyder_route6` (30,19)                                                |
  | (14,0) to (19,0)             | up     | `spyder_route6` (14,19) to (19,19). Not taken; reached only from there |
  | (33,0), (34,0), in water     | up     | `spyder_route6` (33,19), (34,19). From source                          |
  | (39,28) to (39,35), in water | right  | `spyder_routec`, on (0,y). From source                                 |
  | (11,39), (37,39)             | down   | `spyder_candy_port` (11,0), (37,0)                                     |
  | (2,6), house 3               | up     | `spyder_candy_house3` (6,7)                                            |
  | (2,3), its back door         | down   | `spyder_candy_house3` (3,2)                                            |
  | (3,12)                       | up     | `spyder_candy_scoop` (5,10)                                            |
  | (4,18)                       | up     | `spyder_candy_cafe` (8,11)                                             |
  | (2,24), house 2              | up     | `spyder_candy_house2` (6,7)                                            |
  | (4,30), house 1              | up     | `spyder_candy_house1` (6,7)                                            |
  | (14,34)                      | up     | `spyder_candy_center` (6,10)                                           |
  | (30,21)                      | up     | `spyder_greenwash_greenhouse` (25,15)                                  |
  | (25,23), behind the guard    | up     | `spyder_greenwash` (6,31). Taken by a player put there                 |

- **B4** On foot all of them but those in the north-west, those in water and Greenwash's front door are joined (output `route`, computed). Who comes in by (14..19,0) gets down into the town, but not up again. From every tile a door can be reached.
- **B5** The guard stands on (25,24), before Greenwash: "Alright, alright, nothing to see here." every time (output `talk`). From source: gone once Looten is beaten.
- **B6** `seencandy` is `yes` as soon as the town is entered, from any side. It adds Candy Port to the captain's list (`baseline/event/captains-boat`).
- **B7** The enforcer: `baseline/event/confiscation`. The gardener Eliane at (5,1), reached only through house 3: `baseline/event/candy-garden`.
- **B8** The sign (8,14), from four sides, is the shop's. Only it and the guard answer to A in the town on foot (output `press`).

## Every event of the map

| Event                                                                                | Fact                          |
| ------------------------------------------------------------------------------------ | ----------------------------- |
| Play Music, Environment Day, Environment Night                                       | B1                            |
| The Teleports                                                                        | B3                            |
| Create Guard, Talk Guard                                                             | B5                            |
| Seen Candy                                                                           | B6                            |
| Entry Candy, Seen Candy + Not Infected, Seen Candy + Infected, Teleport all infected | `baseline/event/confiscation` |
| Create Eliane, Talk Eliane 1 and 2, Get cureall, restoration, potion, tea            | B7                            |
| Mart Sign                                                                            | B8                            |

## Looks like a fault upstream

None of its own; see the events.

## Notes

- Wild monsters of the water: `baseline/mechanic/surfing`.

## Assets

- `mods/tuxemon/maps/spyder_candy_town.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_candy_town --verify"
$W; $W --var confiscation_candy=yes --var confiscation_done=yes --out baseline/map/spyder_candy_town/confiscated
R="baseline/tools/run baseline/map/spyder_candy_town/capture.py town"
for m in map night press doors route talk; do $R $m; done
```
