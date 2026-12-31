---
feature: Looten, the head of Greenwash
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash.tmx
setup:
  map: spyder_greenwash
  tile: [7, 29]
  variables: driver default (`POST_INTRO`)
  background: grass, as it comes along from Candy Town
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# Looten

## Summary

The head of Greenwash stands at the front door and fights only when spoken to. The aardant comes from here, without which the hospital's screen does not open. Pictures and outputs `looten`: `baseline/map/spyder_greenwash`.

## Behavior

- **B1** Looten stands at (7,30) facing down, and never sees the player. A from beside starts it: "Prepare to face the power of my fusion tuxemon!" (looten-1.png)
- **B2** The team, all level 30:

  | Monster  | HP  | Techniques                                        |
  | -------- | --- | ------------------------------------------------- |
  | Bearloch | 274 | undertaker, overfeed, radiance, battery_discharge |
  | Rocktot  | 262 | fester, stonehenge, meltdown, evasion             |
  | Foxko    | 223 | negation, salamander, berserk, shadow_boxing      |
  | Agnsher  | 154 | invictus, shapechange, berserk, fiery             |

- **B3** Won: 1200 money, "Well, I guess fusion technology isn't quite there yet. We've been working on it for years!" / "Here's the closest we've come -- it's a cute fusion of an ant and an Aardorn." / "Not exactly the ultimate killing machine Omnichannel wanted us to create." / "I mean … uh! You didn't hear that from me." / "The funny thing is, because of its fusion DNA, it makes DNA screeners behave all funny." / "Aardant" in the middle of the screen (looten-after-6.png), and the item `aardant` is in the bag.
- **B4** Afterwards A gives only the last sentence. No second battle, no second aardant.
- **B5** Lost: the player wakes at the stored place, **with an aardant**, but without having read a word of it. Looten fights again, and gives another one each time.
- **B6** Without a background no battle starts, but the talk goes on to the end: the aardant without a fight, as often as asked (output `looten bare`). Upstream does not save the background, so this is what happens after the game was closed and opened again inside Greenwash (the start of the program itself was not tried; a load within the same run keeps it, output `looten loaded`).

## Looks like a fault upstream

- B5, B6.

## Reproduce

`baseline/tools/run baseline/map/spyder_greenwash/capture.py looten`, the same with `lost`, `bare`, `loaded`
