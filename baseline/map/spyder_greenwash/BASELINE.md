---
feature: Greenwash's ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash.tmx
  - mods/tuxemon/maps/spyder_candy_town.tmx
setup:
  map: spyder_greenwash
  tile: [14, 19]
  variables: driver default (`POST_INTRO`)
  background: grass, as it comes along from Candy Town
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# Greenwash's ground floor

## Summary

16x32 tiles in two parts. The office is entered from the greenhouse and leads to the stairs. The hall by the front door, where Looten stands, can be reached only by falling through the floor above. From the hall one gets back into the office, never the other way.

**The front door works from inside only until Looten is beaten, and from outside only after it (B5).**

## Behavior

- **B1** Look: map.png. No music and no background of its own.
- **B2** Walkability: 303 tiles, every step walked, no mismatch.
- **B3** Doors: (15,19) and (15,20) right lead to the greenhouse, (1,7) and (1,8), right (from source). The stairs (1,2..3) and (2,2..3) up lead to `spyder_greenwash_level2` (1,4) and (2,4), down (from source). Who falls lands on (1..5,27) (`baseline/map/spyder_greenwash_level2` B3).
- **B4** **One way**: (9,29), the tile with the arrows. Whoever steps on it is moved right, to (10,29) or (11,29), and from there no step left is possible (output `lobby`). So Looten is reached only over the holes.
- **B5** The front door:

  |                             | Looten not beaten                                                                      | beaten                                                |
  | --------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------- |
  | From inside, (5..7,31) down | leads to `spyder_candy_town` (25,24), onto the tile of the guard; the player walks off | **nothing happens**                                   |
  | From the town, (25,23) up   | the guard stands before it (front.png)                                                 | leads to (6,31); the guard is gone (front-beaten.png) |

  Outputs `front`, `front beaten`; the step in from the town from source. So after the win over Looten, right beside the door, it is shut, and the way out is over (9,29) and through the greenhouse. Whoever comes in by the front has to go out that way too. Nobody is stuck.

- **B6** Trainers, by sight only; once, stay, repeat their last words (outputs `win`, `ways`):

  | Trainer   | Stands        | Sees               | Team                           | Money                  | Avoidable | Before / after                                                                                                                                               |
  | --------- | ------------- | ------------------ | ------------------------------ | ---------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Lewie     | (10,11) right | (10,13) to (14,13) | Agnite 26                      | 260                    | **no**    | "Just some broken glass and escaped monsters. I was hoping for a fire." / "I like fire a normal amount."                                                     |
  | Broer     | (9,2) down    | (7,6) to (9,6)     | Coleorus 26                    | 260, and a Potion once | **no**    | "Every day, I sedate all the monsters so they can be observed safely. I forget ONE TIME, and everyone makes a huge fuss." / "Whatever. Here, have a potion." |
  | Morehouse | (7,20) right  | (9,20) to (9,23)   | Eyenemy 20, Eyesore 20         | 400                    | yes       | "They said to get out, but I'm not leaving without my notebook of scientific observations." / "I'm sure my notebook is around here somewhere."               |
  | Chip      | (5,13) down   | (4,17), (5,17)     | Av8r, Criniotherme, Tikorch 22 | 660                    | yes       | "I have developed unmatched computing power!" / "Needs more power!"                                                                                          |
  | Clarence  | (13,2) down   | (12,7) to (14,7)   | Pigabyte 25, Cochini 23        | 480                    | yes       | "My tuxemon are unstoppable in the sunlight!" / "There was a cloud!"                                                                                         |

- **B7** Looten: `baseline/battle/spyder_greenwash_looten`.
- **B8** A loss wakes the player at the place stored last; the building stores none.

## Every event of the map

| Event                                                               | Fact                                      |
| ------------------------------------------------------------------- | ----------------------------------------- |
| Create, Talk, Post Talk Looten                                      | `baseline/battle/spyder_greenwash_looten` |
| Teleport to Greenhouse (2), Teleport to Level 2 (2)                 | B3                                        |
| Teleport to Candy Town                                              | B5                                        |
| Move Right                                                          | B4                                        |
| Create, Talk and Post Talk: Chip, Clarence, Broer, Lewie, Morehouse | B6                                        |

## Looks like a fault upstream

- **B5**: the condition of the inner side reads `not battle_outcome player,won,spyder_greenwash_looten`, plainly the wrong way round.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_greenwash --verify
R="baseline/tools/run baseline/map/spyder_greenwash/capture.py"
$R map; $R ways; $R front; $R front beaten; $R lobby
for t in chip clarence broer lewie morehouse; do $R win spyder_greenwash_$t; done
```
