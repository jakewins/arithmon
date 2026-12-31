---
feature: Timber Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_town.tmx
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_town
  tile: [5, 3]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`; the states of each mode are in capture.py
  party: [[rockitten, 60]]
---

# Timber Town

## Summary

A town on a river. On foot: the clinic, the shop, a café, a house, the captain's landing, the head office of Scoop, Route 5 and the tunnel. Only over the water: Flower City, Route E and the Walled Garden, which also wants a gold pass. No trainers and no wild monsters on land.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

### The place

- **B1** Look: map.png, at night map-night.png, with the captain map-captain.png. Dante (24,31) and the garden's doorman stand still. Music `music_18_nighttide_waltz`, by day and night.
- **B2** Walkability: 662 tiles, every step walked, no mismatch. That counts every place where one can arrive, also the garden and a strip at the edge to Flower City, which can't be reached on foot from the rest. With the swim it is one part of 854 tiles (folder `swimming`, not walked), but for the 41 tiles behind the garden's doorman (B11). The captain takes two tiles, (8,22) and (8,23) behind them, and closes nothing (folder `captainreturns`). `timbermom` and `walledmidas` change no tile without the gold pass.
- **B3** Doors on foot (output `press`):

  | From             | Going | To                                        |
  | ---------------- | ----- | ----------------------------------------- |
  | (4,0)            | up    | spyder_route5 (4,19), facing up           |
  | (14,39), (15,39) | down  | spyder_tunnel (14,0), (15,0), facing down |
  | (29,22) Scoop    | up    | spyder_scoop1 (0,3), facing right         |
  | (8,6) clinic     | up    | spyder_timber_center (6,10), facing up    |
  | (14,11) shop     | up    | spyder_timber_scoop (5,10), facing up     |
  | (11,18) café     | up    | spyder_timber_cafe (8,11), facing up      |
  | (19,36) house    | up    | spyder_timber_house (6,7), facing up      |

- **B4** Doors over the water (outputs `swim`, `swim pass`):

  | From                      | Going | To                                                                     |
  | ------------------------- | ----- | ---------------------------------------------------------------------- |
  | (39,12), (39,13), (39,14) | right | spyder_flower_city (0,32), (0,33), (0,34), swimming                    |
  | (33,39), (34,39)          | down  | spyder_routee (13,0), (14,0), swimming                                 |
  | (31,7), (32,7) garden     | up    | spyder_timber_walledgarden1 (7,11), (8,11); back to (31,8) from (7,11) |

- **B5** Signs, with A:

  | Where              | From                                    | Text                                                                                                       |
  | ------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
  | (6,1) town         | (5,1) facing right, (6,2) up            | "Welcome to Timber Town: Breadbasket of Fondant!" and what lies in each direction (from the language file) |
  | (11,11) shop       | (11,10) down, (10,11) right, (11,12) up | "Buy things here"                                                                                          |
  | (30,23) Scoop      | (29,23) right, (31,23) left, (30,24) up | "Scoop HQ: Almost good enough to eat!"                                                                     |
  | (4,12) white house | (4,13) up                               | "The door is locked!"                                                                                      |

- **B6** Dante, from any side: "Hey buddy! Cool to see you again." (output `talk`). Their warning at the door of Scoop: `baseline/event/dante-warns`.

### What the town notes

- **B7** The captain's trip to Timber Town opens on (4,1), (5,1) and (38,11) to (38,14) only (output `seen`). So it opens on the first step from Route 5 or from the water of Flower City. **Someone who comes from the tunnel, from Route E or out of Scoop doesn't get it** until they walk up to the northern exit.

### The surfboard

- **B8** After a win over Arachne in Scoop, on the first visit to the town (outputs `mom`): Mom appears at (26,23) and walks to (17,21), below the side door of Scoop, where the player comes out at (17,20). The player can't move meanwhile. "Hey bojo, your BOARD doesn't work on water. Unless you've got power." (mom-1.png) / "Surfboard" / "What I mean to say is, here's a Surfboard! Ride it onto the river and see what happens!" (mom-3.png). Mom goes back and is gone. The bag has one surfboard, `timbermom` is `yes`, and it doesn't happen again.
- **B9** It asks only for the win, not for the place: someone who enters elsewhere, such as at (29,23), can't move and reads the same words, while Mom speaks to the empty tile (17,20) (output `mom 29,23`). They get the surfboard too.
- **B10** With the surfboard, A at the water's edge: "Do you want to swim?", YES or NO (swim-1.png). After YES the player steps in and swims. On land again it is over, and they are asked again the next time (output `swim`).

### The garden

- **B11** Without a gold pass the doorman stands at (33,14), in the only gap of the garden: no way to its door, not even over the water (output `doorman`). From (33,15): "Welcome to the Walled Garden. Gold Pass, please." / "Oh, I see." / "This is an exclusive venue for elite battlers. No amateurs."
- **B12** With one the doorman stands at (30,10), the gap is free (pass.png, garden.png), and they say "Welcome to the Walled Garden. Gold Pass, please." / "Please, come in. Let me take your coat." The pass stays in the bag (outputs `pass`, `swim pass`). The place is chosen when the map loads.
- **B13** **After Midas**: no event of the campaign sets `walledmidas`, so nothing ever changes here: the doorman says the same two lines, and the door stays open for whoever has the pass (from source: maps/spyder_timber_walledgarden2.tmx, event "Talk midas", sets nothing).
- **B14** With `walledmidas:yes` set by hand (map-midas.png, output `midas`): the doorman adds "Yeah, yeah, let a thousand cheap flowers bloom. In you go.", and Midas stands at (33,8) beside the door: "Welcome one and all to the Public Garden." / "Lovers of tuxemon and the sport of tuxemon battling are our honored guests."

## Every event of the map

| Event                                                                            | Fact                                            |
| -------------------------------------------------------------------------------- | ----------------------------------------------- |
| Teleport to Route 5, Tunnel (2), Scoop, Timber Centre, Scoop, Cafe, House        | B3                                              |
| Teleport to Flower City 1 to 3, Routee 1 and 2, Walled Garden (2)                | B4                                              |
| Sign: Timber Town, Scoop, Timber Scoop; Door locked                              | B5                                              |
| Create Dante, Talk Dante                                                         | B1, B6                                          |
| Stop! - Scoop                                                                    | `baseline/event/dante-warns`                    |
| Seen Timber 1, 2                                                                 | B7                                              |
| Surfboard                                                                        | B8, B9                                          |
| Create Rogue no pass, Talk Rogue no pass; Create Rogue pass, Talk Rogue pass (2) | B11; B12, B14                                   |
| Create Midas, Talk Midas                                                         | B13, B14                                        |
| Create Captain, Talk Captain (3), Destination (5)                                | `baseline/event/captains-boat`                  |
| Play Music, Environment Day, Environment Night                                   | B1; environment `grass`, at night `night_grass` |

## Looks like a fault upstream

- **`walledmidas` is read by four events and never set** (B13). The words for it exist: the garden was meant to become public after Midas is beaten.
- B7: three of the ways into the town don't open the boat.
- B9: Mom speaks to nobody if the player comes in by another door.

## Notes

- The swim itself, its monsters and the grass on the water belong to STORY-0307 and STORY-0308.
- Not tried: a loss to Arachne, and the real win. The win was noted with `set_battle`.

## Assets

- `mods/tuxemon/maps/spyder_timber_town.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_timber_town --var timberdantewarn=yes"
$W --verify; $W --verify --var captainreturns=yes --out baseline/map/spyder_timber_town/captainreturns
$W --var swimming=yes --start 5,3 --out baseline/map/spyder_timber_town/swimming
R="baseline/tools/run baseline/map/spyder_timber_town/capture.py"
for m in map night captain press talk seen doorman pass midas swim "swim pass" "mom 17,20" "mom 29,23"; do $R $m; done
```
