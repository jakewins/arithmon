---
feature: Omnichannel's hall
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_omnichannel1.tmx
  - mods/tuxemon/db/encounter/spyder_omnichannel.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_omnichannel1
  tile: [2, 12]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes`
  party: [[rockitten, 90], [nut, 90]]
---

# Omnichannel's hall

## Summary

The ground floor of the tower in Cotton Town, 14x21 tiles. Before the hospital's cure an Enforcer throws the player out. After it he fights at the foot of the stairs, and nobody can walk round him. A glass screen shuts off the nurse, who has the pass for the lift on the fourth floor.

"Output `ways`" is what `capture.py ways` prints, and so on.

## Behavior

- **B1** Look: map.png, with the glass at (7,18) and (8,18). Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 122 tiles with the screen, 154 without (screens-lowered/). Every step was walked, no mismatch.
- **B3** Doors:

  | Exit           | Leads to                                  |
  | -------------- | ----------------------------------------- |
  | (1,13), (2,13) | `spyder_cotton_town` (17,10), facing down |
  | (1,9)          | `spyder_omnichannel2` (1,12), facing up   |
  | (2,9)          | `spyder_omnichannel2` (2,12), facing up   |

  The door of the town leads to (2,12), facing up (output `enter`). The map stores no place to wake: after `enter` it is still the one from before.

### People

| Who     | Stands       | What they say                                                                            |
| ------- | ------------ | ---------------------------------------------------------------------------------------- |
| Ethan   | (2,2) down   | "Mondays, am I right?"                                                                   |
| Talbot  | (12,11) left | "So, how do I apply for the witness protection program?" "Is there a form or something?" |
| Danita  | (2,17) down  | the nurse with the pass: `baseline/event/omnichannel-screens`                            |
| William | (9,4) down   | fights, only when spoken to (B5)                                                         |

- **B4** Ethan and Talbot say the same each time and stay (output `talk`). Nobody walks about.
- **B5** William, spoken to: "Nothing to see here. No sir.", Elowind 36 (fume, altitude, flood, flow) and Cardiwing 36 (saber, kindling_flame, peregrine, ten_thousand_feathers), 720 money, "I gotta scram!" (output `win spyder_omnichannel_william`). They stay until the player leaves the map, and say nothing more. Nobody has to fight them.
- **B6** The Enforcer: `baseline/battle/spyder_omnichannel_enforcer`. Every way from the door to the stairs crosses (1,10) or (2,10) (output `ways`).
- **B7** The stairs, Ethan, William and Talbot can be reached with the screen up, the nurse can't (output `ways`).

### Things

- **B8** A at (9,19), facing up: "Screen active!", as long as the screens are up. Nothing else answers (output `press`).
- **B9** After the screens are lowered wild monsters come here: `baseline/map/spyder_omnichannel2` B10. Before, none.

## Every event of the map

| Event                                                    | Fact                                 |
| -------------------------------------------------------- | ------------------------------------ |
| Teleport to Omnichannel 2 (two), Teleport to Cotton Town | B3                                   |
| Play Music, Environment                                  | B1                                   |
| Create William, Talk William                             | B5                                   |
| Spot Enforcer, Battle Enforcer                           | B6                                   |
| Create and Talk Maniac, Create and Talk Spyder Rookie    | B4                                   |
| Create Nurse, Talk Nurse, Create Screen, Remove Screen   | `baseline/event/omnichannel-screens` |
| Pass1                                                    | B8                                   |
| Threats                                                  | B9                                   |

## Notes

- Only read, not seen: Threats needs `omnichannel1wall:yes` and a moving player. The wild monsters were counted on the second floor.

## Assets

- `mods/tuxemon/maps/spyder_omnichannel1.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_omnichannel1 --verify --var hospitalcure=yes"
$W; $W --var omnichannel1wall=yes --out baseline/map/spyder_omnichannel1/screens-lowered
R="baseline/tools/run baseline/map/spyder_omnichannel1/capture.py"
for m in map ways enter "press beaten" "press beaten --screens" "talk spyder_omnichannel_ethan spyder_omnichannel_talbot" "win spyder_omnichannel_william"; do $R $m; done
```
