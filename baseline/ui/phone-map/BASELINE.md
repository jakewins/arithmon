---
feature: Map App of the Nu Phone
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/phone_map.py
  - mods/nu_phone_map.yaml
  - tuxemon/event/actions/add_tracker.py
  - tuxemon/event/conditions/tracker.py
setup:
  map: spyder_cotton_town, or spyder_route1 (elsewhere)
  tile: [31, 18]
  items: nu_phone, app_banking, app_map
  scale: 5
---

# Map App

## Summary

A picture of the land with the names of the towns that the player has seen. The town in which the player stands is underlined.

Nobody is named as the artist of the picture, so we may not copy it. In the screenshots a grey block has its place and size.

## Behavior

- **B1** Background `gradient_blue`, heading "Map App" (mom.png). The picture is 112x128 and stands at (75,11). It shows land, a sea in the
  south, roads between the towns, and a red square for each town, also for those not seen yet.
- **B2** The names, in letters of 4 pixels, with their left edge and top (all): Paper 172,101; Cotton 170,86; Leather 168,72; Flower 81,57; Timber
  81,72; Candy 83,101. So each is centered at x 182 or 93. Those on the right reach over the edge of the picture.
- **B3** Only marked towns have a name. `add_tracker` marks one, once. Mom marks Cotton Town, then Paper Town.
- **B4** Leather Town, Flower City and Timber Town are marked on the first tiles of their entrances, (38,32) and (38,33), (38,4) and (38,5), (4,1) and
  others, not elsewhere in the town. Candy Town is marked anywhere on its map (visits). Paper Town and Cotton Town do not mark themselves.
- **B5** In a marked town its name is underlined and the cursor skips it (mom.png, all.png). On a road no name is underlined (elsewhere.png). Houses
  are maps of their own, so inside them no name is underlined either. From source, not observed: phone_map.py:91.
- **B6** The cursor is the arrow to the left of a name. It starts on the name that was marked first. Up and down go through the names in the order in which
  they were marked, with the cursor sound. With one name to choose, and with left and right, nothing happens (elsewhere, all).
- **B7** Confirm does nothing. Cancel goes back to the phone, on MAP APP (elsewhere).
- **B8** Without a marked town the app does not open: `baseline/ui/phone` B7.
- **B9** Marks are saved. From source, not observed: entity/npc.py:259 and 301.

## Looks like a fault upstream

- In a town, all names that were marked after it are underlined and skipped too, because the flag is never taken back. After Mom, in Cotton Town, both
  Cotton and Paper are underlined (mom.png); in all.png only Paper is not. The comment in phone_map.py says that only the town of the player should be.

## Reproduce

```bash
for part in mom all elsewhere visits; do baseline/tools/run baseline/ui/phone-map/capture.py $part; done
```
