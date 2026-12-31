---
feature: The café of Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_cafe.yaml
setup:
  map: spyder_candy_cafe
  tile: [8, 10]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# The café of Candy Town

## Summary

A room with a barmaid who heals for nothing, a PC and a guard with a story. Who lost all monsters to the enforcer wakes here.

"Output `cafe heal`" is what `capture.py cafe heal` of `baseline/map/spyder_candy_town` prints, and so on.

## Behavior

- **B1** Look: map.png, music `music_home`. 77 tiles, every step walked, no mismatch.
- **B2** (8,11), going down, leads to `spyder_candy_town` (4,19), facing down. **It opens only for a party of one or more** (`baseline/event/confiscation` B4).
- **B3** The barmaid at (1,4), from (1,6) facing up: "Welcome back. Shall I chuck your tuxemon in the healing unit?", YES and NO. YES: "Okay! Just give me a second and I'll heal your Tuxemon!" / "Well, it looks like your Tuxemon are all better now!" / "Have a wonderful day!" Full HP, no money, and (1,10) here is the place to wake (output `cafe heal`). Only this stores it, not the way in.
- **B4** The PC at (10,3), from (9,3) or (10,4). With `kernelquest:yes` it only says "Kernel panic - not syncing: Fatal Machine check".
- **B5** The guard at (3,7): "I've been having trouble sleeping, and it's all because of something I witnessed on a security monitor when I was working as a security officer." / "It's a story that's been weighing on my mind, and I'm not sure if I should share it." / "But if you're willing to listen, I'll tell you what happened." Then NO and YES, NO under the cursor.
- **B6** YES: a scene of 14 pages in Greenwash that ends with "Oh God... what have we done?", about 25 seconds. The player is back at (4,7), and `incident_greenwash` is `done` (output `cafe guard`). The scene itself belongs to STORY-0306. Afterwards the guard says "I'm glad I could share that with you. It's been a burden to carry this secret."
- **B7** NO, from source: "It's probably for the best. It's not a story I like to think about, and I'm not sure I'm ready to relive it.", from then on every time, and the scene can't be seen any more.

## Every event of the map

| Event                                                    | Fact                          |
| -------------------------------------------------------- | ----------------------------- |
| Play Music, Create Owner, Create Soldier                 | B1, B3, B5                    |
| Go Outside                                               | B2                            |
| Talk Barmaid, Heal Tuxemon                               | B3                            |
| Use Computer, Use Computer Kernel                        | B4                            |
| Talk Soldier 1, Yes, No, Flashback Yes, Default Template | B5 to B7                      |
| Quarantine, Box Empty, Box Not Empty                     | `baseline/event/confiscation` |

## Looks like a fault upstream

- B2 with B4: see `baseline/event/confiscation` B5.
- B7: one NO, which lies under the cursor, loses the scene for good.

## Notes

- Upstream logs an error at each frame while the player has no shelter yet.

## Assets

- `mods/tuxemon/maps/spyder_candy_cafe.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_cafe --verify
R="baseline/tools/run baseline/map/spyder_candy_town/capture.py cafe"
for m in map press doors heal guard; do $R $m; done
```
