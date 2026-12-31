---
feature: The screens of Omnichannel and the Spyder Pass
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_omnichannel1.tmx
  - mods/tuxemon/maps/spyder_omnichannel2.tmx
  - mods/tuxemon/db/item/spyder_pass.yaml
setup:
  map: spyder_omnichannel1
  tile: [9, 20]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes`
  party: [[rockitten, 90]]
---

# The screens and the pass

## Summary

A pass is needed for the lift on the fourth floor. The nurse in the hall has it, behind a glass screen. The PC on the second floor lowers the screen, and lets wild machines loose on all floors. So the player goes up, down and up again.

## Behavior

- **B1** Before: glass over (7,18) and (8,18) (shut-1.png). (7,18), (8,18) and (9,18) can't be walked on. A at (9,19) facing up says "Screen active!". The nurse can't be reached.
- **B2** The PC on the second floor, from (1,18): "You have lowered the protective screens on all floors." (pc-1.png). It asks nothing. `omnichannel1wall:yes`. It says the same again each time (`baseline/map/spyder_omnichannel2`, output `pc`).
- **B3** Down the stairs: the glass is gone for good (open.png), and the way from (2,10) to the nurse is 30 steps.
- **B4** The nurse, from (3,17): "If that coward Beaverbrook thinks I'm going to risk my skin looking out for him," "with mechanical dragons roaming the office," "he's got another thing coming." (nurse-1.png to nurse-3.png), then "Spyder Pass" in a box of its own (nurse-4.png). One `spyder_pass`, once. `nurse_spyder:yes`. After it they say nothing.
- **B5** From B2 on wild monsters come on the first four floors (`baseline/map/spyder_omnichannel2` B10; from source, not observed, for the other three: `spyder_omnichannel1.tmx`, `3` and `4`, "Threats").

## Every event

| Event                                                       | Fact   |
| ----------------------------------------------------------- | ------ |
| Create Screen, Remove Screen, Pass1 (`spyder_omnichannel1`) | B1, B3 |
| Create Nurse, Talk Nurse (`spyder_omnichannel1`)            | B4     |
| PC (`spyder_omnichannel2`)                                  | B2     |

## Looks like a fault upstream

- "On all floors": only the hall has a screen.

## Assets

- `mods/tuxemon/gfx/items/spyder_pass.png`, ours: `public/assets/items/spyder_pass.png`

## Reproduce

```bash
baseline/tools/run baseline/event/omnichannel-screens/capture.py
```
