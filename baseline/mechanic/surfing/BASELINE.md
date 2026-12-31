---
feature: Swimming with the surfboard
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/db/item/surfboard.yaml
  - mods/tuxemon/db/encounter/spyder_routec.yaml
  - tuxemon/event/actions/update_tile_properties.py
  - tuxemon/event/conditions/char_in.py
  - tuxemon/event/conditions/char_facing_tile.py
  - tuxemon/map/terrain.py
  - tuxemon/entity/appearance.py
setup:
  map: spyder_paper_town
  tile: [6, 14]
  variables: driver default (`POST_INTRO`)
  items: surfboard
  party: [[rockitten, 80]]
---

# Swimming with the surfboard

## Summary

With the surfboard in the bag, the A button at the water's edge asks "Do you want to swim?". YES opens all water; the player then steps in themselves. In the water they wear the swimmer's sprite, and wild monsters come without any grass. On land it ends, and the next time they are asked again.

## Behavior

### In and out

- **B1** Without the surfboard, water is shut and A does nothing there (output `ask`).
- **B2** With it, water is still shut before the question. A at the edge: "Do you want to swim?", then YES and NO, YES under the cursor (ask-1.png, output `ask board`).
- **B3** YES sets `swimming` to `yes`. The player stays on land, in their own look, and must step in. NO sets `no`. Back (B) closes the menu and changes nothing. After NO or back the water is shut.
- **B4** On the first water tile the player gets the swimmer's sprite, on every tile and in every direction (swim.png). A in the water does nothing.
- **B5** On the first land tile the player has their own look again, `swimming` is `no`, and the water is shut. To go back in they are asked again.
- **B6** After YES, someone who walks away without a swim keeps `swimming:yes`: water is open without a question, on other maps too, until they have been in the water and out again (output `stay`).
- **B7** Walking takes 16 updates a tile in the water, as on land (output `speed`). The item's text says "It lets you travel faster", which isn't so.
- **B8** Beside a bridge the question comes too, though there is no way in from there: at (10,27) in Leather Town, facing left, YES and then the step is blocked (output `bridge`). `waters` counts such places: 48 in Candy Port, 35 in Dryad's Grove, 18 in Candy Town, 17 on Route C, 8 each in Leather Town and Route 6, 6 in Paper Town, 4 in Timber Town, 2 each in Flower City and the tunnel, 1 on Diamond Hill.

### Wild monsters

- **B9** Everywhere the same seven, of Route C, a seventh each: manosting, nostray, nudiflot_female, nudiflot_male, nudikill, nudimind and tweesher. By day levels 22 to 26, by night 25 to 29, each level a fifth (outputs `wild 12`, `wild 23`).
- **B10** The event rolls on every update while the player moves, 16 times a step, at 0.25 in 100 by day and 0.75 by night. 1,500 steps gave 50 monsters by day, one in 30 steps, and 173 by night, one in 8.7.
- **B11** The battle has the picture of the sea (wild-12.png, wild-23.png). After it the player is still in the water, with the swimmer's sprite.
- **B12** On nine of the fourteen maps tried, the map's own background event (`grass`, or `night_grass` in the tunnel) and the swim's (`ocean`) undo each other: each holds for half of the updates (output `flip`). There the monsters roll 8 times a step, half as often. Seen on Route 1, Leather Town, Flower City, Timber Town, Dryad's Grove, the tunnel, Route E, Route 6 and Route A. In Paper Town, Candy Town, Candy Port and on Routes C and D `ocean` stays; Paper Town and Candy Town have `not char_sprite player,swimmer` in their events.

### Maps, saves, a loss

- **B13** Doors in the water work, and the player swims on at the other side: Paper Town (0,15) to Route C (39,35), Route 1 (0,6) to Route C (39,6) (output `cross`).
- **B14** A save in the water keeps place, look and `swimming`, loaded from the world and from the title. The water is open and the player can go back to land (output `save`).
- **B15** A loss in the water leads to the last faint point, healed, in the player's own look, with `swimming` at `no` (output `lose cafe`). The background stays `ocean` in the café, because nothing there sets one.
- **B16** No trap was found: from every water tile that can be reached there is a way back to a door, on all sixteen maps (output `waters`, computed from upstream's movement rules, not walked).

### Where the water leads

Output `doors`; how much water a swimmer can reach is in `waters`.

| Map                            | Water tiles reached | Doors in the water                                         |
| ------------------------------ | ------------------- | ---------------------------------------------------------- |
| spyder_paper_town              | 38 of 59            | Route C                                                    |
| spyder_route1                  | 18 of 40            | Route C                                                    |
| spyder_routec                  | 1102 of 1409        | Paper Town, Route 1, Candy Town, Candy Port, Dryad's Grove |
| spyder_dryadsgrove             | 219 of 318          | Route D, Route C                                           |
| spyder_routed                  | 183 of 183          | Dryad's Grove, Flower City, Leather Town                   |
| spyder_leather_town            | 128 of 128          | Route D                                                    |
| spyder_flower_city             | 104 of 107          | Route D, Timber Town                                       |
| spyder_timber_town             | 144 of 144          | Flower City, Route E                                       |
| spyder_routee                  | 56 of 56            | Timber Town, the tunnel                                    |
| spyder_tunnel                  | 96 of 98            | Route E, Route 6                                           |
| spyder_route6                  | 83 of 84            | the tunnel, Candy Town                                     |
| spyder_candy_town              | 234 of 250          | Route 6, Route C                                           |
| spyder_candy_port              | 268 of 348          | Route C, Diamond Hill                                      |
| spyder_diamond_hill            | 29 of 48            | Candy Port                                                 |
| spyder_routea, spyder_citypark | 20 of 20, 23 of 23  | none                                                       |

- **B17** So the board opens the way from Paper Town over Route C to Candy Town and Candy Port, past the tunnel and Route 6. Only the doors were looked at; whether an event on those maps stops the player is for their own stories.

## Every event

All in `maps/spyder.yaml`.

| Event                                        | Fact         |
| -------------------------------------------- | ------------ |
| Choice Surf                                  | B2, B3, B8   |
| Allow Swim, Forbid Swim                      | B3, B5, B6   |
| Surfable, Not surfable                       | B4, B5       |
| Swim Day Environment, Swim Night Environment | B11, B12     |
| Swim Encounters Day, Swim Encounters Night   | B9, B10, B12 |

## Looks like a fault upstream

- B12: two events undo each other for as long as the player swims, and the monsters come half as often there, by accident.
- B8: the question at places without a way in.
- B7: the item's text.

## Notes

- From source, not observed: the player's own look comes from `race_choice` (`appearance.py:120`), so any chosen look should come back; only the default one was seen.
- From source, not observed: the only surfboard is Mom's in Timber Town (`spyder_timber_town.tmx:369`).
- Not measured: running in the water, and B12 by night.
- The driver's "asks" lines show the text and the menu before the answer.

## Assets

- `mods/tuxemon/sprites/swimmer*.png`, `mods/tuxemon/gfx/items/surfboard.png`

## Reproduce

```bash
R="baseline/tools/run baseline/mechanic/surfing/capture.py"
for m in ask "ask board" stay speed save "lose cafe" "wild 12" "wild 23"; do $R $m; done
$R bridge spyder_leather_town 10,27 l
$R cross spyder_paper_town 1,15 l; $R cross spyder_route1 1,6 l
for m in paper_town route1 leather_town flower_city timber_town routed dryadsgrove tunnel routee route6 candy_town routec routea candy_port; do $R flip spyder_$m; done
$R waters spyder_paper_town   # and each other map of the table; all at once takes longer than the alarm allows
$R doors spyder_paper_town    # and the others
```
