---
feature: Candy Town's clinic
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_center.yaml
  - mods/tuxemon/maps/spyder_cathedral.yaml
setup:
  map: spyder_candy_center
  tile: [6, 8]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 90], [nut, 90]]
---

# Candy Town's clinic

## Summary

20x11 tiles, the ground floor of the hospital: a nurse, a PC, and two lifts to the floors above. The lifts work at once, without a condition. Whoever comes in wakes here after a loss.

## Behavior

- **B1** Look: map.png. Music `music_cathedral_theme`.
- **B2** Walkability: 119 tiles, every step walked, no mismatch.
- **B3** Door: (6,10) down leads to `spyder_candy_town` (14,35), down. From source, not observed.
- **B4** A below a lift opens a choice of "1° FLOOR", "2° FLOOR" and "NO", with the first chosen (lift.png). There is no text. Both lifts do the same, played with each answer on each tile:

| Lift at                                   | Answer   | Leads to                                 |
| ----------------------------------------- | -------- | ---------------------------------------- |
| (13,5), (14,5), (17,5), (18,5), facing up | 1° FLOOR | `spyder_candy_hospital1` (7,15), up      |
|                                           | 2° FLOOR | `spyder_candy_hospital2` (11,15), up     |
|                                           | NO       | the player stays. `choice_floor` is `no` |

- **B5** The nurse stands at (5,4). The clinic and its bill are `spyder_cathedral.yaml`, as in the other clinics (`baseline/event/heal-at-the-cathedral`, `baseline/event/hospital-bill`). A at (5,6) facing up reaches the nurse over the counter (output `press`).
- **B6** The PC is used from (10,4), up, and the sign from (1,3), up: "SCAN TO PAY. You can scan the QR code and make payment to the Cathedral by using the Bank App." (text from source).
- **B7** Coming in stores (6,7) as the place to wake (`Create Nurse`; a loss on the third floor ends here, `baseline/battle/spyder_billie-hospital` B6).

## Every event of the map

| Event                                                    | Fact   |
| -------------------------------------------------------- | ------ |
| Create Nurse                                             | B5, B7 |
| Elevator1, Elevator2, Choice Floor 1st, Choice Floor 2nd | B4     |
| Go Outside                                               | B3     |
| Route Music                                              | B1     |

## Looks like a fault upstream

- Nothing tells the player that the hospital above is full of trainers of level 27 to 40, and a lift takes them there at once. The nurses upstairs say it too late.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_center --verify
R="baseline/tools/run baseline/map/spyder_candy_center/capture.py"; $R map; $R press; $R lifts
```
