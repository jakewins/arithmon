---
feature: Tillie buys paintings
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_house1.tmx
setup:
  map: spyder_candy_house1
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 30]]
---

# Tillie buys paintings

## Summary

Tillie buys one painting from Cotton Town for 2000, or all three for 6000, once. They cost 1000 each (`baseline/event/buy-a-painting`).

## Behavior

- **B1** Sawyer before a sale: "Simplistic and clumsy brushstrokes and a pedestrian theme. Bah! Another ruined canvas."
- **B2** Tillie without a painting: "He's so hard on himself, never happy with something he's painted. He's so forgetful, too. Perhaps I could buy a painting" (output `none`).
- **B3** With exactly one: the same, then "What? You have a painting. Oooh - would you let me buy it? I have $2,000.", YES and NO, YES under the cursor (starry-2.png). YES: the painting goes, 2000 come, without a word (outputs `starry yes`, `trepidation yes`, `monsters yes`).
- **B4** With all three: "What? You have all the paintings. Oooh - would you let me buy it? I have $6,000." YES: all go, 6000 come (output `all yes`).
- **B5** With two she says nothing at all, and nothing happens (output `two yes`).
- **B6** NO changes nothing, and she asks again next time (outputs `starry no`, `all no`).
- **B7** After a sale Sawyer says "Magnificent! I didn't know I had it in me." / "I don't know what those artist were complaining about - painting is easy!", and Tillie "Thank you, he's much better company now." / "Although ... he was saying something about taking up digital art!"
- **B8** **Only one sale in all.** With another painting in the bag she is silent, and it can't be sold any more (output `starry yes`, the end). So who sells one painting loses 4000 that all three would have brought.

## Every event

Talk Maniac Before and After B1, B7; Talk Picnicker B2 to B5; Talk Starry, Trepidation and the first Talk Monsters B3; the second Talk Monsters B4; Talk Picnicker Sold B7.

## Looks like a fault upstream

- B5 and the silence in B8.
- "those artist" should be "those artists".

## Notes

- The paintings were put in the bag by the script.

## Assets

- the sprites of the two

## Reproduce

```bash
R="baseline/tools/run baseline/event/sell-the-paintings/capture.py"
for a in none "starry yes" "starry no" "trepidation yes" "monsters yes" "two yes" "all yes" "all no"; do $R $a; done
```
