---
feature: Bazaar Mansion, top floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_mansion_top.tmx
  - mods/tuxemon/db/encounter/spyder_mansion.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_mansion_top
  tile: [1, 16]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]]
---

# Bazaar Mansion, top floor

## Summary

Lenny, the magician, gives the Dojo Pass here. Jackson and Ricardo stand before Lenny. The technique behind Mickey can be **lost for good**.

"Output `talk`" is what `capture.py talk` prints, and so on.

## Behavior

- **B1** Look: map.png. Seven people and three parcels, all standing still.
- **B2** Walkability: 225 tiles, every step walked, no mismatch, no one-way step. The folder `all-taken` is the state with `mansion_berry`, `mansion_potion` and `mansion_tmubuntu` all `yes`: the same tiles without the parcels.
- **B3** Doors (output `press`): (1,17), (2,17) going down → spyder_mansion (1,2), (2,2). The two breaks in the wall at (7,18), (10,18) going down → spyder_routea (5,7), (8,7), the roof terrace, from which only the same breaks lead away (`baseline/map/spyder_routea` B4).
- **B4** **Jackson (Viviteel 26), then Ricardo (Lapinou 22, Squabbit 22), can't be avoided on the way to Lenny** (from walkability.json with their lines of sight closed). Mickey and Russell can be passed.
- **B5** Lenny at (5,2), from (4,2) or (6,2): "Have you ever been to the Dojo in Flower City?" / "No? A keen battler like you?" / "Dojo Pass" in the middle of the screen. The bag has `dojo_pass`, `dojomagician` is `yes`.
  After that: "Well, this should help." / "Head to the Dojo in Flower City and see how your battling skills stack up." (output `talk`).
- **B6** Maura (19,15): "The big corporations sell monsters that can only be morphed using their own proprietary technologies!" Penelope (20,3): "My parents think I'm paranoid, but I just don't trust Omnichannel." / "Or Scoop. Or Shaft. Or Greenwash. Or Nimrod, for that matter." The same each time (output `talk`).
- **B7** Three parcels, each once:

  | Parcel              | From         | Variable               |
  | ------------------- | ------------ | ---------------------- |
  | Potion (1,2)        | right, below | `mansion_potion:yes`   |
  | Metal Berry (21,18) | above, left  | `mansion_berry:yes`    |
  | TM: Ubuntu (1,9)    | B8           | `mansion_tmubuntu:yes` |

- **B8** **Mickey at (3,10) stands in the only opening to TM: Ubuntu.** Mickey leaves it only when the fight starts on (5,10) or (6,10), and goes back there as soon as the player leaves the floor. A fight that starts on (4,10) leaves Mickey where they are. There is no second fight, so the TM is then out of reach for good
  (outputs `ubuntu 4`, `5`, `6` of `baseline/battle/spyder_top_jackson/capture.py`).
- **B9** Wild monsters on every tile, one in about ten steps, as in the cellar: `baseline/map/spyder_mansion_basement` B9, B10 (output `grass`).
- **B10** Music `music_jester_theme`, environment `interior`; the same tune goes on after a battle (output `wild`).

## Every event of the map

| Event                                                            | Fact                                 |
| ---------------------------------------------------------------- | ------------------------------------ |
| Teleport to Middle (4)                                           | B3                                   |
| Play Music, Environment                                          | B10                                  |
| Create Magician, Talk Magician1, Talk Magician2                  | B5                                   |
| Create and Talk Barmaid, Dancer                                  | B6                                   |
| Create and take Metal Berry, Potion                              | B7                                   |
| Create and take TM Ubuntu                                        | B7, B8                               |
| Encounters                                                       | B9                                   |
| Create, Talk and Post Talk for Mickey, Russell, Ricardo, Jackson | `baseline/battle/spyder_top_jackson` |

## Looks like a fault upstream

- **TM: Ubuntu can be lost for good** (B8). Nothing tells the player that it matters where the fight starts, or that they have to take it at once. Recommendation: after the fight Mickey stays away from the opening, also on later visits.

## Assets

- `mods/tuxemon/maps/spyder_mansion_top.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_mansion_top --verify"
$W; $W --var mansion_berry=yes --var mansion_potion=yes --var mansion_tmubuntu=yes --out baseline/map/spyder_mansion_top/all-taken
R="baseline/tools/run baseline/map/spyder_mansion_top/capture.py"
$R map; $R press; $R talk; $R grass; $R wild
```
