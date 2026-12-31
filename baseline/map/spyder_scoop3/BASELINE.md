---
feature: Scoop's floor 3, the containment unit
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop3.tmx
setup:
  map: spyder_scoop3
  tile: [1, 11]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`
  party: [[propellercat, 90], [possessun, 90]]
---

# Scoop's floor 3

## Summary

A sick bay of 12x12 tiles, cut in two by a wall of glass. Three trainers guard the lower half, and none can be avoided. A belt leads up; there is no way back down. In the upper half are the stairs to the top floor and a PC with a security tape.

"Output `ways`" is what `capture.py ways` prints, and so on.

## Behavior

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 84 tiles, every step walked, no mismatch. `cctv_scoop` changes no tile: it is set only while the tape runs.
- **B3** Doors:

  | Exit         | Facing | Leads to                                                                                                 |
  | ------------ | ------ | -------------------------------------------------------------------------------------------------------- |
  | (1,11)       | down   | `spyder_scoop2` (7,4), facing down (output `donald 10,11 u again`)                                       |
  | (5,2), (6,2) | up     | `spyder_scoop4` (9,21), facing up. From source, not observed: `spyder_scoop3.tmx`, "Teleport to Scoop 4" |

  Both ways in store the office as the place to wake (`baseline/event/leaving-scoop` B5).

- **B4** **One way.** The belt at (10,9) to (10,6) leads from the lower half to the upper. From (5,3) no way leads back to (1,11), with or without the trainers (output `ways`, computed). From there it is on through the top floor, or a loss, which leads to the office.
- **B5** Every way from (1,11) to the stairs up crosses the sight of Alyssa, Taggart and Donald (output `ways`).

### Trainers

| Trainer | Stands      | Sight            | Monsters                           | Money | Before / after                                                                                                                                                                                                                  |
| ------- | ----------- | ---------------- | ---------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alyssa  | (5,9) down  | (4,9) to (4,11)  | Possessun 40                       | 400   | "As soon as disease was detected, we moved the infected tuxemon to this containment unit." / "I'm telling you, we kept the disease under control!"                                                                              |
| Taggart | (7,11) up   | (6,9) to (6,11)  | Elofly 30, Elowind 35, Lapinou 30  | 950   | "Someone stole the Extreme Restraints we invented to keep tuxemon in the containment unit! Was it you?" / "If you didn't steal the Extreme Restraints, who did?"                                                                |
| Donald  | (11,9) down | (10,10), (11,10) | Birdling 35, Pigabyte 35, Zunna 35 | 1050  | "The sick tuxemon we were keeping here in quarantine got out and broke into the storeroom beyond! How will we secure the storeroom?" / "You might just be strong enough to contain the escaped tuxemon. Please - do it for us." |

- **B6** All three fight by sight only; before the fight A does nothing. Afterwards they say the second text when spoken to (outputs `through`, `press`).
- **B7** Techniques, in the order of the table: muck, amnesia, bubble_trap, constrict. Elofly chill_mist, fume, altitude, flood; Elowind fume, altitude, flood, flow; Lapinou sunburst, bubble_trap, time_crisis, platinum. Birdling altitude, peregrine, air_chain, one_two; Pigabyte beam, bullet, bubble_trap, rift_dash; Zunna sleep_bomb, shrapnel, crystal, battery_discharge.
- **B8** Alyssa walks to (4,9) for a player at (4,10), Taggart to (6,11) for one at (6,10), and both stay there.
- **B9** Donald, for a player who comes to (10,10): they walk to (10,9), are carried up by the belt to (10,6), and speak and fight from there (donald10-11-1.png). They stay on (10,6), **where the belt ends, so there is no way up any more** (output `donald 10,11 u`). Down to the office and up again puts Donald back on (11,9), beaten, and the way is free (output `donald 10,11 u again`).
- **B10** For a player at (11,10) Donald stays at (11,9), and the way up stays free (output `donald 11,11 u`). The shortest way to the stairs leads over (10,10).

### Things

- **B11** The PC at (10,3), from (10,4): `baseline/event/scoop-security-tape`. Nothing else answers to A, in either half (output `press`).

## Every event of the map

| Event                                                 | Fact      |
| ----------------------------------------------------- | --------- |
| Play Music, Environment                               | B1        |
| Teleport to Scoop 2, Teleport to Scoop 4              | B3        |
| Create, Talk and Post Talk of Alyssa, Taggart, Donald | B6 to B10 |
| Intro, Watch                                          | B11       |

## Looks like a fault upstream

- B9: Donald blocks the way that they send the player on.

## Notes

- After Alyssa has walked to (4,9) and Taggart to (6,11) the way is still free (output `through`).

## Assets

- `mods/tuxemon/maps/spyder_scoop3.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_scoop3 --verify
R="baseline/tools/run baseline/map/spyder_scoop3/capture.py"
for m in map press ways through "donald 10,11 u again" "donald 11,11 u again"; do $R $m; done
```
