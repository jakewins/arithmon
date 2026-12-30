---
feature: Route 2 map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route2.tmx
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route2
  tile: [6, 3]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: driver default
---

# Route 2

## Summary

A route of 40x20 tiles between Cotton Town and the City Park, with grass, a ledge, four signs and three trainers. Billie
comes once. A second part in the south belongs to Brideswood and has no way on foot to the rest.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** The map looks like map.png, at night like map-night.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key (reach.json, `verified`).
- **B3** Cotton Town and the City Park are joined on foot. From Brideswood the player gets to 75 tiles, and to neither of the
  other two (worked out from walkability.json). So the way from the north to Brideswood is by other maps.
- **B4** Exits. Each needs the player to face the edge, and keeps the facing (output `day`):

  | Exit | Facing | Leads to | Arrives at |
  |---|---|---|---|
  | (10,0), (11,0) | up | spyder_citypark | (10,39), (11,39) |
  | (0,8), (0,9) | left | spyder_cotton_town | (39,28), (39,29) |
  | (36,19), (37,19) | down | spyder_brideswood | (36,0), (37,0) |

- **B5** The ledge is at (20,6), (21,6) and (22,6). A player goes down over it, from y=5 to y=7, and never up (output `events`).
- **B6** The signs, and the sides from which A reads them (output `day`: 431 tiles, four directions; sign-*.png):

  | Sign | From, facing | Text |
  |---|---|---|
  | (9,2) | (8,2) right; (10,2) left; (9,3) up | "From Route 2 to City Park" |
  | (11,7) | (11,6) down; (10,7) right; (11,8) up | "A rare ancient column. This was once part of a temple building." |
  | (15,5) | (15,4) down; (14,5) right; (15,6) up | "A rare ancient column. Other ruins from the same culture can be found in Route 3." |
  | (1,7) | (2,7) left; (1,8) up | "Welcome to Route 2: The historic path!", then "North: City Park / South: Brideswood / West: Cotton / East: -" |

  Nothing else answers A, apart from the trainers.
- **B7** The characters: Roddick (5,3), Marion (22,9) and Graf (29,3), all facing down, by day and by night. See
  `baseline/battle/spyder_route2_roddick`.
- **B8** Billie comes when the player steps on (1,8) or (1,9), until beaten: `baseline/battle/spyder_billie-route2`. Every way
  to or from Cotton Town goes over these tiles.
- **B9** With `route2billie` at `yes` nothing happens on the two tiles (output `events`). It opens and closes no tile.
- **B10** The music is `music_the_wild_places`. The City Park has `music_city_park`, Cotton Town `music_town_theme`, and Brideswood
  keeps the route's.
- **B11** The backdrop for battles is `grass` by day and `night_grass` at night (events in outputs `day`, `night`).
- **B12** The three trainers can be avoided: the way between Cotton Town and the City Park needs none of their tiles
  (worked out from walkability.json).

## Every event of the map

The tmx has 59. Names are upstream's.

| Event | Fact |
|---|---|
| Teleport to City Park (2), Teleport to Cotton Town (2), Teleport to Brideswood A and B | B4 |
| Sign: City Park, Column 1, Column 2, Route 2 | B6 |
| Billie encounter | `baseline/battle/spyder_billie-route2` |
| Create, Talk (by A), Talk (by sight), Post Talk, each for roddick, marion and graf (12) | `baseline/battle/spyder_route2_roddick` |
| Route Music; Environment Day, Environment Night | B10, B11 |
| random battle, 33 zones | `spyder_route2` at 11, by the kind of zone in `baseline/mechanic/random-encounters`; not walked here |

## Notes

- reach.json lists the tiles of the three trainers and (1,4) as `cut_off_by_npcs`.
- The wild monsters of this route were not recorded. They are in db/encounter/spyder_route2.yaml.
- (1,8) is both grass and a tile where Billie comes. If a wild battle can start in the same step was not observed.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_route2.tmx. Ours: public/assets/maps/spyder_route2.json and
public/assets/events/spyder_route2.yaml.

## Reproduce

```bash
for part in day night events; do baseline/tools/run baseline/map/spyder_route2/capture.py $part; done
```
