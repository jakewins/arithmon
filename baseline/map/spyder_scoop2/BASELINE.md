---
feature: The office in Scoop
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop2.tmx
setup:
  map: spyder_scoop2
  tile: [1, 4]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`
  party: [[rockitten, 80]]
---

# The office in Scoop

## Summary

A room of 8x5 tiles between the floors, with nobody to fight: stairs down to the hall, stairs up to floor 3, a door to Timber Town, and Reese, who invented the Extreme Restraints. A loss upstairs ends here. The door's question and the losses are in `baseline/event/leaving-scoop`.

## Behavior

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 12 tiles, every step walked, no mismatch. `leavescoophq` changes no tile: it is set for a moment and cleared again.
- **B3** Doors (output `doors`):

  | Exit  | Facing | Leads to                                                                  |
  | ----- | ------ | ------------------------------------------------------------------------- |
  | (0,4) | down   | `spyder_scoop1` (19,3), facing left                                       |
  | (7,3) | up     | `spyder_scoop3` (1,11), facing up. Stores (4,4) here as the place to wake |
  | (4,3) | right  | `spyder_timber_town` (17,20), facing right                                |

- **B4** Reese stands at (2,3) and can be spoken to from (2,4) and (3,3), as often as one likes: "Why yes, I am the inventor of the Extreme Restraints." / "What are they, I hear you ask?" / "Only a set of manacles so powerful that even a dragon could not escape them." / "They are being used in the containment unit to make sure none of the infected tuxemon escape." (output `talk`)
- **B5** Nothing else answers to A (output `press`; the doors are taken out there).

## Every event of the map

| Event                                                             | Fact                                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Play Music, Environment                                           | B1                                                                       |
| Teleport to Scoop 1, Teleport to Scoop 3, Teleport to Timber Town | B3                                                                       |
| Create Asta, Talk Asta                                            | B4. The events and texts say Asta, the character is `spyder_scoop_reese` |
| Leaving Scoop HQ, Leaving Yes, Leaving no                         | `baseline/event/leaving-scoop`                                           |

## Notes

- `press` and `doors` hold `leavescoophq` at `ask`, so that the question stays away.

## Assets

- `mods/tuxemon/maps/spyder_scoop2.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_scoop2 --verify
for m in map press doors talk; do baseline/tools/run baseline/map/spyder_scoop2/capture.py $m; done
```
