---
feature: The caves below the tunnel
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_tunnel_below.tmx
  - mods/tuxemon/maps/spyder.yaml
setup:
  map: spyder_tunnel_below
  tile: [7, 1]
  variables: driver default (`POST_INTRO`)
  party: [[nut, 50]]
---

# Tunnel below

## Summary

A cave of 20x40 tiles below spyder_tunnel, with three stairs, three trainers who stop the player, and two fossils.

## Behavior

- **B1** The map looks like map.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key (reach.json, `verified`).
- **B3** Stairs, going down (output `doors`): (7,2) leads to spyder_tunnel (12,3), (13,14) to (6,16), (14,25) to (5,27).
- **B4** Characters (output `look`): beryll (9,31) facing down, lute (2,36) up, meitner (15,19) up. Two things: the shammer fossil
  (2,38) and the rhincus fossil (16,33).
- **B5** Meitner sees a player who comes down to (15,15), walks to (15,16) and says "Masknake is great fun. Just give it a poke and
  its tail puts on a light show!" Then a battle starts against one Masknake of level 22 (output `trainer`, meitner-1.png).
- **B6** A on the shammer fossil shows "Shammer Fossil", puts `shammer_fossil` in the bag and removes the thing (output `fossil`,
  fossil-1.png).
- **B7** The map starts no music of its own (output `look`).

- **B8** Beryll and Lute: `baseline/battle/spyder_tunnelb_greta`. The rhincus fossil: `baseline/event/fossils`.
- **B9** Only the two fossils answer to A before a trainer is beaten (output `press`).
- **B10** With both fossils taken 353 tiles can be reached, every step walked, no mismatch (folder `fossils-taken`).
- **B11** Wild monsters come on every tile of the cave: 67 in 9600 rolls, one in about 9 steps (output `wild`). By day Noctula and Pipis 20 to 25 (30% each), Toufigel 25 to 28 (30%), Strella 25 to 28 (10%). At night Cairfrey 26 to 30 (50%), Noctalo, Possessun and Rockat 26 to 30 (17% each) (output `night`). They are stronger than the trainers here.
- **B12** After a battle `music_battle_loop` stays, since the map has no music of its own (output `wild`).

## Every event of the map

| Event                                               | Fact       |
| --------------------------------------------------- | ---------- |
| Teleport to Aboveground                             | B3         |
| Environment                                         | `cave`     |
| Encounters                                          | B11        |
| Create, Talk and Post Talk of Beryll, Lute, Meitner | B4, B5, B8 |
| Create Shammer, Create Rhincus, Shammer, Rhincus    | B6, B8     |

## Looks like a fault upstream

- B12.

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_tunnel_below --verify"
$W; $W --var tunnelb_rhincus=yes --var tunnelb_shammer=yes --out baseline/map/spyder_tunnel_below/fossils-taken
for m in look trainer fossil doors press wild night; do baseline/tools/run baseline/map/spyder_tunnel_below/capture.py $m; done
```
