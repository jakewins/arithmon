---
feature: The runaway animals on Scoop's top floor
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_scoop4
  tile: [9, 21]
  variables: differ for each mode, see capture.py
  party: [[propellercat, 90], [possessun, 90]], for a loss [[rockitten, 5]]
---

# The runaway animals

## Summary

Seven sick animals got out. Speaking to one starts a wild battle, once each, and however it ends, the animal is gone afterwards. After the landrace Weaver and Arachne flee through the door, also when Arachne was never beaten.

## Behavior

| Animal   | Place                                            | Wild battle  | Words                   |
| -------- | ------------------------------------------------ | ------------ | ----------------------- |
| LapinouA | (2,4), wanders                                   | Lapinou 30   | "Aiya!" / "Mhm ah!"     |
| LapinouB | (2,4), wanders, though the event lies at (10,16) | Lapinou 30   | as above                |
| LapinouC | (2,16), wanders                                  | Lapinou 30   | as above                |
| CochiniA | (5,10), wanders                                  | Cochini 30   | "Oink! Oink!" / "Oink." |
| CochiniB | (2,19), wanders                                  | Cochini 30   | as above                |
| CochiniC | (10,18), wanders                                 | Cochini 30   | as above                |
| Landrace | (10,8), stands still                             | Sludgehog 40 | "Graar!" / "Ufff."      |

- **B1** They fight only when spoken to, and nobody has to speak to them: none closes the way out for good (`baseline/map/spyder_scoop4` B5).
- **B2** After a win the second word comes, the animal is gone and its variable is `yes` (output `animal cochinia`).
- **B3** The same after running away (output `animal cochinib run`).
- **B4** After a loss the player wakes in the office, and the animal is gone all the same (output `animal lapinouc lose`).
- **B5** `scooplapinoua`, `scoopcochinia` and `scooplandrace` also take away the animals of the ground floor (`baseline/map/spyder_scoop1` B9).
- **B6** LapinouA and LapinouB start on the same tile and walk apart (output `twins`). One battle took away only the one that was spoken to; they stood on two tiles then.

### The landrace

- **B7** After the battle, won or run from: "Ufff.", the landrace is gone, Weaver walks past Arachne and out at (11,3). Arachne comes to (10,4) and says "Thanks for getting rid of that brute that was blocking the way!" / "Now we can escape with the Extreme Restraints!" (gone-2.png, gone-3.png), goes to (10,3) and is gone. Both stay away for good (outputs `landrace`, `landrace run`).
- **B8** **Nothing asks whether Arachne was beaten.** The landrace can be reached without meeting them. The player then walks towards the door, and at (9,5) upstream's game ends with an AssertionError (output `landrace first`, played). A win over Arachne can't be had any more, so the surfboard would be lost too.
- **B9** After a loss to the landrace the player wakes in the office, and Weaver, Arachne and the landrace are gone on the next visit (output `landrace lose`). The two leave without the scene.

## Every event

Create and Talk of the seven: the table, B1 to B9.

## Looks like a fault upstream

- B8, B9. The landrace is said to block the way, but doesn't.
- The Create event of LapinouB has the first one's tile.

## Notes

- Not observed: an animal that is caught, and the two Lapinou spoken to while on one tile. STORY-0273 found that in our game one battle then sometimes takes both away.

## Assets

- `mods/tuxemon/db/monster` for Lapinou, Cochini and Sludgehog

## Reproduce

```bash
R="baseline/tools/run baseline/event/runaway-animals/capture.py"
for a in landrace "landrace first" "landrace lose" "landrace run" "animal cochinia" "animal cochinib run" "animal lapinouc lose" twins; do $R $a; done
```
