---
feature: Omnichannel's fourth floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_omnichannel4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_omnichannel4
  tile: [2, 12]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes`, with and without the item `spyder_pass`
  party: [[rockitten, 90]]
---

# Omnichannel's fourth floor

## Summary

Beaverbrook's office, 14x21 tiles, with nobody in it. The lift to the radio tower needs the Spyder Pass. Two PCs show unused takes of the intro film.

## Behavior

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 152 tiles, every step walked, no mismatch, no one-way step. Nobody is there.
- **B3** Doors:

  | Exit           | Leads to                                          |                                                                          |
  | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------ |
  | (1,13), (2,13) | `spyder_omnichannel3` (1,10), (2,10), facing down | from source, not observed: `spyder_omnichannel4.tmx`                     |
  | (10,1), (11,1) | `spyder_radiotower` (2,17), (3,17), facing up     | only with the pass, by walking in, without a text (output `lift --pass`) |

- **B4** Without the pass the lift stands open: the player walks through it to (10,0) or (11,0) and back, and nothing happens (output `lift`).
- **B5** The plates beside the lift, (9,1) from (9,2) up or (10,1) left, and (12,1) from (12,2) up or (11,1) right. Without the pass "It requires the Spyder Pass!", with it "Spyder Pass scanned, elevator activated!" (outputs `press`; the words from source, not observed: `base.po`).
- **B6** The note (2,3), from (3,3) left or (2,4) up: "Haha, suckers - you'll never find me." / "It's on the Omnichannel CEO's letterhead." (the words from source, not observed: `base.po`).
- **B7** The PCs (12,6), from (12,7) up, and (12,16), from (12,17) up: "The PC contains a file named 'Cut Intro'. Would you like to watch the cut scenes?" with YES and NO, YES first (ask-1.png). NO, or B: nothing.
- **B8** YES: Beaverbrook on a pale blue ground (film1-1.png), then the map again. It can be seen again and again (outputs `film`).

  | PC      | Pages                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
  | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | (12,6)  | "Alright, let's get this over with. This is the tenth take. Can we please just nail this already?" / "I swear, if I have to say 'deluxe Tuxemon' one more time, I'm going to lose it. Can't we come up with something more original?" / "We're just going to end up with a bunch of cheesy, over-the-top marketing nonsense. Can't we aim higher than that?" / "I'm starting to think that our marketing team has no idea what they're doing. 'Deluxe Tuxemon'? That's the best we can come up with?" / "Okay, fine. Let's just get this done. But can we please, for the love of all things, try to sound at least somewhat sincere?"                                                                                                                                                                        |
  | (12,16) | "Well, that's a wrap. I hope that spot will bring in the sales we need." / "To be honest, I'm not entirely convinced that this 'deluxe Tuxemon' angle is going to fly." / "I mean, are people really going to pay a premium for a creature that can evolve instantly?" / "And what's to stop them from just buying the tokens and evolving their own Tuxemon?" / "And, the Tuxemon themselves are just a bunch of cute, marketable creatures designed to separate kids from their parents' money." / "I mean, we're creating a whole ecosystem around these things, and it's all just a big cash grab." / "We're exploiting people's desire for novelty and their willingness to spend money on anything that's trendy." / "But hey, it's a lucrative business, and we're just giving people what they want." |

- **B9** Wild monsters after `omnichannel1wall:yes`: `baseline/map/spyder_omnichannel2` B10. From source, not observed here: "Threats".

## Every event of the map

| Event                                                          | Fact   |
| -------------------------------------------------------------- | ------ |
| Teleport to Omnichannel 3 (two), Teleport to Radio Tower (two) | B3, B4 |
| Play Music, Environment                                        | B1     |
| No Pass 1, No Pass 2, Pass 1, Pass 2                           | B5     |
| Note                                                           | B6     |
| Intro 1, Intro 2, Watch 1, Watch 2                             | B7, B8 |
| Threats                                                        | B9     |

## Looks like a fault upstream

- The lift has no door: without the pass the player stands in it and nothing tells why it doesn't go. Only A at a plate does.

## Assets

- `mods/tuxemon/maps/spyder_omnichannel4.tmx`
- `mods/tuxemon/gfx/ui/background/gradient_blue.png`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_omnichannel4 --verify
R="baseline/tools/run baseline/map/spyder_omnichannel4/capture.py"
for m in map ways press "press --pass" lift "lift --pass" "film 1 yes" "film 1 no" "film 2 yes" "film 2 cancel"; do $R $m; done
```
