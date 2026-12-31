---
feature: The radio announcement
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_radiotower.tmx
setup:
  map: spyder_radiotower
  tile: [2, 17]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes` and `omnichannel1wall:yes`, the item `spyder_pass`
  party: [[rockitten, 100], [nut, 100]], for the loss [[rockitten, 5]]
---

# The radio announcement

Pictures and script: `baseline/map/spyder_radiotower`.

## Summary

After the last battle the player walks up to the studio, and the two hosts tell the plot on the air by asking. It is the last scene of the main story. The player is free afterwards.

## Behavior

- **B1** It starts on any tile of (1..12,5), as long as `omnichannelradioannounce` is not `yes`. Its conditions ask for no win, but the line at y=16 can't be passed without one.
- **B2** 21 pages, the player stands still (radio-1.png, radio-21.png): "This is FUD Radio, DJ Worm here and my co-host, "The Duke of Dead Air", broadcasting live from the Omnichannel Radio Studios." / "We've got a full hour of lolly-pop, soft rock and accessible hip hop for you - but first, an interview with the head of Omnichannel!" / "Ah, it looks like Sir Beaverbrook couldn't make it, but in his place has sent a small child. Well, small child, what do you have to say?" / "..." / "Speak up! You're on live radio!" / "..." / "Huh, a conspiracy, you say?" / "..." / "The Pillars were going to use Greenwash fusion technology, Nimrod killer robos and dragons dug up by Shaft ..." / "And they were going to use those fusions to take control of the entire region?" / "..." / "And they deliberately spread the Virus to everyone's tuxemon using food from Scoop?" / "..." / "And the Enforcers are in on it?" / "..." / "And Omnichannel was behind the whole thing, using the media to keep people confused and distracted?" / "..." / "You know we work for Omnichannel, right? Doc, please tell me you stopped broadcasting. Doc?!" / "..." / "Ouch! Man I really wish Radio FUD didn't go out live." / "I don't think people are going to be very happy with us."
- **B3** Zoolander and Donald are gone, Beaverbrook walks from (9,4) to (9,12) and is gone. `omnichannelradioannounce:yes`. The player is free (end.png). No credits, no picture, the same music.
- **B4** Mom at home speaks of it later: `baseline/event/mom-later-lines`.
- **B5** If the player leaves the map between the battle and the announcement, Beaverbrook is not there when they come back. The pages come all the same, and after the last one the game crashes: AssertionError in `pathfind.py`, `assert self.moving_entity` (output `later 9`). The variable is not set. That it crashes at each later try is from source, not observed.

## Every event

"Stop!" at y=5: B1 to B3, B5. There is no choice.

## Looks like a fault upstream

- B5.

## Assets

None of its own.

## Reproduce

`baseline/tools/run baseline/map/spyder_radiotower/capture.py last`, the same with `later 9`.
