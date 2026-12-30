---
feature: Cotton Town map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_town
  tile: [24, 30]
  variables: driver default, and spokencottonhacker, visitedcottoncafe, spokenmomcotton yes, so that no scene starts
  party: driver default
---

# Cotton Town

## Summary

A town of 40x40 tiles between Route 1, Route 2 and Dryad's Grove, with seven buildings and a tunnel to enter. Four scenes play in its streets. "Output
`day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** The town looks like map.png, at night like map-night.png, and after the Dragon's Cave like map-late.png.
- **B2** The steps the player may take are in walkability.json, each tried with a key (reach.json, `verified`: 832 tiles, 2790 steps). No variable
  changes a tile (dragonscavedrokoro/walkability.json has the same moves). Only characters close ways, see B5.
- **B3** The music is `music_town_theme`, by day and night. The backdrop for battles is `grass`, at night `night_grass`.

### Doors

- **B4** Every door, taken with a key (outputs `doors`, `far`). No door has a condition of its own. The last column is ours on 2026-12-30, from
  `qa/walkability.ts --live 24` and public/assets/events/spyder_cotton_town.yaml:

  | Door | Facing | Leads to | Arrives, facing | Ours |
  |---|---|---|---|---|
  | (21..27,39), seven tiles | down | spyder_route1 | same x, 0, down | same |
  | (39,28), (39,29) | right | spyder_route2 | (0,8), (0,9), right | same |
  | (0,7), (0,8) | left | spyder_dryadsgrove | (39,7), (39,8), left | **does not open**: we have no map by that name, but a `spyder_dryads_grove.json` |
  | (30,34) | up | spyder_cotton_scoop | (5,10) up | same |
  | (20,26) | up | spyder_healing_center | (6,10) up | same |
  | (31,16) | up | spyder_cotton_cafe | (8,11) up | same |
  | (16,16) | up | spyder_cotton_artshop | (2,10) up | same |
  | (27,26) | up | spyder_cotton_house1 | (6,7) up | **(6,6)** |
  | (25,8) | up | spyder_cotton_house2 | (6,7) up | **(6,6)** |
  | (27,5) | down | spyder_cotton_house2, back door | (5,2) down | same |
  | (17,9) | up | spyder_omnichannel1 | (2,12) up | same |
  | (2,35) | up | spyder_cotton_tunnel | (35,3) **down** | same |
  | (38,19) | left | spyder_test_map | (2,2), keeps left | **does not open**: event missing. To stay shut |

- **B5** When a door can be reached on foot (outputs `states`, `late`):

  | Door | Closed by | Until |
  |---|---|---|
  | Dryad's Grove | the statues at (3,7), (4,9), (6,9), (7,7), (5,5), with orange on the only way west | Benden of the Dragon's Cave is beaten |
  | Tunnel | the brute at (3,36), beside the only way to (2,36) | `dragonscavedrokoro:yes` |
  | Route 2 | the hacker's scene on (38,28), (38,29) | `visitedcottoncafe:yes`; `baseline/event/road-block-at-cotton` |
  | (27,5) | nothing; its garden (24..28,1..5) is entered only by the back door of house 2 | always open |
  | all others | nothing | always open |

- **B6** Omnichannel (17,9) opens always, but an enforcer waits inside: "Butt out of it, kid, this is private property!", and the player is
  walked out to (17,10), facing down. With `hospitalcure:yes` nobody comes and the player stays at (2,12) (outputs `far desk`, `far desk-cured`).

### Characters

- **B7** All face down unless noted (output `day`):

  | Who | Tile | There | Says |
  |---|---|---|---|
  | Monk, `spyder_cottontown_monk` | (5,7), wanders | until Benden is beaten | "I am assigned by the Dojo of the Elements to tend the statues here." / "But Omnichannel is planning to expand its offices into this space." / "I don't know what will happen to the statues when they do." |
  | Statues orange, blue, red, grey, green | (3,7), (4,9), (6,9), (7,7), (5,5) | until Benden is beaten | nothing |
  | Brute, `spyder_dragonscave_lazybrute` | (3,36) right | until `dragonscavedrokoro:yes` | "Buzz off, this tunnel is still under construction." from (4,36) only |
  | Confused Guy, `spyder_confusedperson` | (6,33), turned to the player when the map loads | until `dragonscavedrokoro:yes` | `baseline/battle/spyder_confusedperson` |

- **B8** The conditions are asked only when a character is made, so one who should be gone stays until the map is loaded anew (read).

### Signs

- **B9** The signs, and the sides from which A reads them (output `day`: 792 tiles, four directions; sign-*.png). The same later in the story
  (output `late`):

  | Sign | From, facing | Text |
  |---|---|---|
  | (17,26) | (17,25) down; (16,26) right; (17,27) up | "Cathedral Center: We Live to Serve." |
  | (22,9) | (23,9) left; (22,10) up | "Omnichannel HQ: We Make Headlines" |
  | (27,35) | (27,34) down; (26,35) right; (28,35) left; (27,36) up | "Buy things here" |
  | (24,37) | (24,36) down; (25,37) left; (24,38) up | "Welcome to Cotton Town: A growing force!", then "North: - / South: Route 1 / West: Dryad's Grove / East: Route 2" |
  | Fountain (8..10,23..24) | all ten tiles around it, facing it | "It's a fountain. A lot of coins are at the bottom." |
  | Locked doors (20,34), (35,26) | (20,35) up; (35,27) up | "The door is locked!" |

  Nothing else answers A, apart from the characters. The stone statues and the stump in the park are silent.

### Scenes in the street

- **B10** The hacker at the south gate, (25..27,37): `baseline/event/hacker-intro`.
- **B11** Mom before the café, (31,17): `baseline/event/mom-and-the-phone`.
- **B12** The hacker before Route 2: `baseline/event/road-block-at-cotton`.
- **B13** Mom and the hacker before the cathedral, (20,27): `baseline/event/kernel-quest-begins`.

## Every event of the map

The tmx has 48. Names are upstream's.

| Event | Fact |
|---|---|
| Teleport to Route 1 (7), Route 2 (2), Dryad's Grove (2), Cotton Mart, Cotton Cathedral, Cafe, Art Shop, Cotton House 1, Cotton House 2, House Back, Cotton Tunnel, Omnichannel HQ, Test Map | B4 |
| Sign: Cotton Scoop, Cathedral Centre, Omnichannel HQ, Cotton Town; fountain; Door locked (2) | B9 |
| Create Monk, Talk monk, Create Statue Orange, Blue, Red, Grey, Green, Create Brute, Talk Brute | B7 |
| Create confused, Talk to confused, Battle confused, Talk less confused later | `baseline/battle/spyder_confusedperson` |
| Talk hackerintro | B10 |
| Nu Phone Mom | B11 |
| Stop! Cotton | B12 |
| Kernel Quest | B13 |
| Play Music, Environment Day, Environment Night | B3 |

## Looks like a fault upstream

- **The door to the developers' test map is open to all**: walk up the strip at x=38 to (38,19) and press left (output `far test`, test-door.png). A sign
  there gives an Aardorn (read). It must not be copied.

## Notes

- `qa/walkability.ts` finds no step that differs. It names five doors (B4) and the monk, who wanders and may stand anywhere.
- Of ours, `Environment Day` and `Environment Night` are missing, and Mom's scene lacks the two `add_tracker`.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_cotton_town.tmx. Ours: public/assets/maps/spyder_cotton_town.json and
public/assets/events/spyder_cotton_town.yaml.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_cotton_town/capture.py"
for s in day night states late monk "doors 0 8" "doors 8 16" "doors 16 18"; do $R $s; done
for s in garden test desk desk-cured; do $R far $s; done
baseline/tools/run baseline/tools/walkability.py spyder_cotton_town --verify --var dragonscavedrokoro=yes \
  --var spokencottonhacker=yes --var visitedcottoncafe=yes --var spokenmomcotton=yes \
  --out baseline/map/spyder_cotton_town/dragonscavedrokoro
```
