---
feature: Brideswood map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_brideswood.tmx
  - mods/tuxemon/maps/spyder.yaml
setup:
  map: spyder_brideswood
  tile: [3, 27]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# Brideswood

## Summary

A maze of trees, 40x40 tiles, between the east exits of Paper Town and Route 1 and the south of Route 2. It has no
characters, no signs, no grass and no wild monsters.

"Output `day`" is what `capture.py day` prints.

## Behavior

- **B1** The map looks like map.png, at night like map-night.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key: 448 tiles, all joined on
  foot, and no one-way step (reach.json).
- **B3** Exits. Each needs the player to face the edge (output `day`):

  | Exit | Facing | Leads to | Arrives at |
  |---|---|---|---|
  | (0,4), (0,5) | left | spyder_route1 | (39,4), (39,5) |
  | (0,26), (0,27) | left | spyder_paper_town | (39,6), (39,7) |
  | (36,0), (37,0) | up | spyder_route2 | (36,19), (37,19) |

- **B4** A does nothing anywhere: tried from all 448 tiles in four directions (output `day`).
- **B5** No characters, by day and by night (outputs `day`, `night`).
- **B6** The music is `music_the_wild_places`, as on both routes. To Paper Town it changes to `music_town_theme`.
- **B7** No event starts a battle or asks for a variable (spyder_brideswood.tmx). So the map is the same in each state.

## Every event of the map

The tmx has 7, and all ran in output `day`: Route Music (B6); Teleport to Paper Town A and B, Route 1A and 1B, Route
2A and 2B (B3).

## Notes

- reach.json lists (1,4) as `cut_off_by_npcs`, though there are no characters. It has a way on foot, as in output `day`.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_brideswood.tmx. Ours: public/assets/maps/spyder_brideswood.json and
public/assets/events/spyder_brideswood.yaml.

## Reproduce

```bash
for part in day night; do baseline/tools/run baseline/map/spyder_brideswood/capture.py $part; done
```
