---
feature: The two fossils below the tunnel
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_tunnel_below.tmx
setup:
  map: spyder_tunnel_below
  tile: [16, 34]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60]]
---

# The two fossils

## Summary

Two things lie in the cave. A picks one up, once.

## Behavior

- **B1** The shammer fossil lies at (2,38) and answers from (1,38), (2,37) and (2,39). The rhincus fossil lies at (16,33) and answers from (15,33), (17,33) and (16,34) (output `press` of `baseline/map/spyder_tunnel_below`). See shammer.png, rhincus.png.
- **B2** A shows "Shammer Fossil" or "Rhincus Fossil", puts one `shammer_fossil` or `rhincus_fossil` in the bag, sets `tunnelb_shammer:yes` or `tunnelb_rhincus:yes`, and the thing is gone. No sound (outputs `shammer`, `rhincus`).
- **B3** A on the empty tile does nothing, and the fossil stays away on the next visit.
- **B4** On the way to the rhincus from Timber Town only Meitner must be fought; to the shammer also Beryll and Lute (output `route` of `baseline/map/spyder_tunnel`, computed).
- **B5** Both can be fetched at any later time.

## Every event

Create Shammer, Create Rhincus, Shammer, Rhincus: B1 to B3.

## Looks like a fault upstream

None.

## Notes

- From source, not observed here: `spyder_candy_house3` and Greenwash ask for the fossils.

## Assets

- the sprites of the two fossils

## Reproduce

```bash
for a in shammer rhincus; do baseline/tools/run baseline/event/fossils/capture.py $a; done
```
