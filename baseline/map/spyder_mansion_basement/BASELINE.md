---
feature: Bazaar Mansion, cellar
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_mansion_basement.tmx
  - mods/tuxemon/db/encounter/spyder_mansion.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_mansion_basement
  tile: [7, 20]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]]
---

# Bazaar Mansion, cellar

## Summary

Where the player lands after the hole. The captain is here. The only stairs are behind Catholi, and **wild monsters come on every tile**.

"Output `talk`" is what `capture.py talk` prints, and so on.

## Behavior

- **B1** Look: map.png. Eight people and three parcels, all standing still.
- **B2** Walkability: 266 tiles, every step walked, no mismatch, no one-way step. The thin walls hold from both sides. The folder `all-done` is the state with `captainreturns`, `mansion_grandtux`, `mansion_tea` and `mansion_tmiceshield` all `yes`: the same tiles, and those four characters gone.
- **B3** Doors: (6,19), (7,19) going up → spyder_mansion (1,15), (2,15), facing up (output `press`). **The arrival (13,3) from the hole is no door: nobody gets back up there.**
- **B4** From (13,3) one reaches the captain without a fight. **The stairs can be reached only past Catholi (Foofle 20, Rosarin 24), who can't be avoided** (from walkability.json with the line of sight closed). Bobby guards the Grand Tuxeball, Roger the TM. Coralli guards nothing. The fights: `baseline/battle/spyder_top_jackson`.
- **B5** Garret (14,8): "They really should patch up that hole in the floor." Josh (21,11): "Brrr, it's cold down here." The same each time (output `talk`).
- **B6** Josephine at (12,20), behind Catholi for those who fell: "Never mind my bellicose friend." / "Do you want to heal your Tuxemon?" YES or NO. YES: the screen goes dark for a moment, all at full HP, "I hope the healing helped." **Only once in the whole game**; after that she says only the last line. After NO she asks again next time
  (outputs of `baseline/event/lost-captain/capture.py josephine yes`, `no`).
- **B7** Three parcels, each once. The text is only the name, in the middle of the screen, no sound (output `talk`):

  | Parcel                 | From         | Variable                  |
  | ---------------------- | ------------ | ------------------------- |
  | Tea (1,2)              | right, below | `mansion_tea:yes`         |
  | Grand Tuxeball (10,2)  | left, below  | `mansion_grandtux:yes`    |
  | TM: Ice Shield (21,14) | below        | `mansion_tmiceshield:yes` |

- **B8** Music `music_jester_theme`, environment `interior`; the same tune goes on after a battle (output `wild`).

### Wild monsters

- **B9** On every tile of the floor. In 1,499 real steps 147 came: about one in ten steps (output `grass`). There is no way round.
- **B10** 40,000 rolls of upstream's table: Cairfrey 30%, Polyrock 30%, Pigabyte 30%, Djinnbo 10%. By day the first three at 13 to 16, Djinnbo 14 to 17; at night all 14 to 18. Each level is as likely as the others (outputs `grass`, `grass night`). Picture: wild.png.

## Every event of the map

| Event                                                         | Fact                                 |
| ------------------------------------------------------------- | ------------------------------------ |
| Teleport to Middle (2)                                        | B3                                   |
| Play Music, Environment                                       | B8                                   |
| Create and Talk Captain                                       | `baseline/event/lost-captain`        |
| Create and Talk Rogue, Baller                                 | B5                                   |
| Create Josephine, Talk Josephine before, Healed, after        | B6                                   |
| Create and take TM Ice Shield, Grand Tuxeball, Tea            | B7                                   |
| Encounters                                                    | B9, B10                              |
| Create, Talk and Post Talk for Coralli, Bobby, Roger, Catholi | `baseline/battle/spyder_top_jackson` |

## Assets

- `mods/tuxemon/maps/spyder_mansion_basement.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_mansion_basement --verify"
$W; $W --var captainreturns=yes --var mansion_grandtux=yes --var mansion_tea=yes --var mansion_tmiceshield=yes --out baseline/map/spyder_mansion_basement/all-done
R="baseline/tools/run baseline/map/spyder_mansion_basement/capture.py"
$R map; $R press; $R talk; $R talk "" spyder_mansion_tmiceshield spyder_mansion_grandtux spyder_mansion_tea; $R grass; $R grass night; $R wild
```
