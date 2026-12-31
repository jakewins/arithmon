---
feature: What closes the ways of Route 6
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route6.tmx
setup:
  map: spyder_route6
  tile: [30, 15]
  variables: driver default (`POST_INTRO`) and `route6billie:yes`
  party: [[propellercat, 90], [possessun, 90]]
---

# The log, Gunner and Rigel

## Summary

Three things stand in narrow places. Gunner opens the only way on foot into Candy Town, for good. The log never goes, because the hatchet can't be had. Rigel stays, and closes nothing.

## Behavior

- **B1** The log lies at (13,13). It can't be walked over, and A does nothing (log.png, output `log`). Only the hatchet takes it away, and nobody gives one (`baseline/item/sledgehammer`).
- **B2** Gunner stands on (30,17), the only way to (30,19) (gunner-before.png). After the win Gunner walks to (28,17), and the way is free, from the north and from the south (outputs `gunner`, `gunner south`). On the next visit Gunner isn't there.
- **B3** Rigel stands on (28,16), also after the win and on the next visit (output `rigel`). The event asks for `route6rigel`, which nothing sets. No way leads past that needs the tile (`baseline/map/spyder_route6` B7).

## Every event

Create Log, Create Gunner, Create Rigel, and the end of Talk Gunner: B1 to B3.

## Looks like a fault upstream

- B1: the hatchet is in no shop and with no character.
- B3: `route6rigel` is never set.

## Notes

- With the log gone the short way joins the tunnel and (14,19) to (19,19) on foot (output `route` of the map).

## Assets

- `mods/tuxemon/sprites_obj/log.png`

## Reproduce

```bash
R="baseline/tools/run baseline/event/route6-log/capture.py"
$R log; $R gunner; $R gunner south; $R rigel
```
