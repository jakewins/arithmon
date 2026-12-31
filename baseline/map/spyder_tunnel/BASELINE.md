---
feature: The tunnel south of Timber Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_tunnel.tmx
setup:
  map: spyder_tunnel
  tile: [14, 0]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`
  party: [[rockitten, 60]]
---

# The tunnel

## Summary

An open-air map of 20x40 tiles between Timber Town and Route 6, cut up by cliffs. On foot the way south leads through the caves below, past Meitner there and Greta here. By water there is a way past both. A nurse near the south door heals for nothing.

## Behavior

- **B1** Look: map.png, at night map-night.png. The map starts no music: Timber Town's goes on (`music_18_nighttide_waltz`).
- **B2** Walkability: 319 tiles, every step walked, no mismatch. walkability.json also holds the steps of the parts that the check couldn't reach.
- **B3** Doors (output `doors`):

  | Exit                       | Facing | Leads to                                                 |
  | -------------------------- | ------ | -------------------------------------------------------- |
  | (14,0), (15,0)             | up     | `spyder_timber_town` (14,39), (15,39), facing up         |
  | (12,2)                     | up     | `spyder_tunnel_below` (7,2), facing up                   |
  | (6,15)                     | up     | `spyder_tunnel_below` (13,14), facing up                 |
  | (5,26)                     | up     | `spyder_tunnel_below` (14,25), facing up                 |
  | (19,33), (19,34), (19,35)  | right  | `spyder_route6` (0,13), (0,14), (0,15), facing right     |
  | (19,29), (19,30), in water | right  | `spyder_route6` (0,9), (0,10). From source, not observed |
  | (19,3), (19,4), in water   | right  | `spyder_routee`. From source, not observed               |

  (14,0) was entered from Timber Town, but not taken back.

- **B4** On foot from Timber Town to Route 6: in at (12,2), out of the cave at (5,26), 74 steps. Every such way crosses Meitner's sight below and Greta's here (output `route`, computed). Back the same.
- **B5** Swimming, Timber Town and Route 6 are joined without Meitner and without Greta: through the caves to (6,15), then over the water. The doors to Route E open only by water.
- **B6** From every tile that can be reached, on foot or swimming, a door out of the tunnel can be reached (output `route`). Nobody is shut in.
- **B7** The nurse at (17,32), from three sides: "Hey, you look tired. Let me help you feel better!" / "There we go! You're all fixed up. Don't worry about it, it's all part of the service." Full HP and no status, no money, as often as wanted, no question first. It doesn't become the place to wake (output `nurse`).
- **B8** Iris, Tommy and Greta: `baseline/battle/spyder_tunnelb_greta`. Nothing else answers to A (outputs `press`, `press 18 34`).
- **B9** There are no wild monsters on this map.
- **B10** The background of battles is `night_grass` by day and `grass` at night (outputs `map`, `night`).

## Every event of the map

| Event                                                                   | Fact |
| ----------------------------------------------------------------------- | ---- |
| Teleport to Timber Town, Below, Route 6, Route6 1 and 2, Routee 1 and 2 | B3   |
| Environment Day, Environment Night                                      | B10  |
| Create Nurse, Talk Nurse                                                | B7   |
| Create, Talk and Post Talk of Iris, Tommy, Greta                        | B8   |

## Looks like a fault upstream

- B10: day and night are swapped.

## Notes

- Iris and Tommy wander, and can stand in the way for a moment.
- The first press of A at the nurse gave no text in the capture, where the party had just fainted from poison. The second did.

## Assets

- `mods/tuxemon/maps/spyder_tunnel.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_tunnel --verify
R="baseline/tools/run baseline/map/spyder_tunnel/capture.py"
for m in map night doors route nurse press "press 18 34"; do $R $m; done
```
