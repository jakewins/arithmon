---
feature: Tunnel below Route E map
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

## Not covered

Beryll and Lute (the same kind of event), the rhincus fossil, and wild battles.

## Reproduce

`baseline/tools/run baseline/map/spyder_tunnel_below/capture.py look|trainer|fossil|doors`
