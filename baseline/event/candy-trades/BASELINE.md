---
feature: The trades of Candy Town
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_house2.tmx
  - mods/tuxemon/maps/spyder_candy_house3.tmx
setup:
  map: spyder_candy_house2, spyder_candy_house3
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 30], [cateye, 21]] and so on, see capture.py
---

# The trades of Candy Town

## Summary

Indiana gives a Zunna for a Cateye. Joanie gives a Propellercat for a revived fossil, Shammer or Rhincus. Once each. The trade itself is in `baseline/mechanic/trading`.

"Output `cateye yes`" is what `capture.py cateye yes` prints, and so on.

## Behavior

### Indiana, house 2, (4,2)

- **B1** Without a Cateye: "ZUNNA! This darn tuxemon is eating me out of house and home." / "I wish I could trade it for a nice quite tuxemon, like a CATEYE." (output `cateye without`).
- **B2** With one: the first text, then YES and NO at once, **without a word of what is asked**. NO changes nothing, and Indiana asks again next time (output `cateye no`).
- **B3** YES: "I'm the luckiest professor in the region of Fondent.", then the party, in which only a Cateye can be chosen. Then the trade: Zunna, at the same level (output `cateye yes`).
- **B4** **Back at the party counts as a trade.** The player keeps the Cateye, but `prof_candy_hastraded` is `yes`, Indiana never says a word again, and the Zunna can't be had any more (output `cateye back`).
- **B5** After the trade Indiana is silent too: there is no event for it.

### Joanie, house 3, (1,5)

- **B6** Without either: "You know, I'm just fascinated by fossils. You know - SHAMMER, RHINCUS, that kind of thing." / "No? Well, you know where you can find me." (the second from source).
- **B7** With one: the first text, "Do you have a fossil tuxemon?", YES and NO. YES: "You do? Want to trade it for a PROPELLERCAT?", then the party, then the trade without a further question (outputs `rhincus yes`, `shammer yes`).
- **B8** With both: every text and the question come twice, one after the other, and after YES nothing happens (output `both yes`). `catgirl_candy_willtrade` stays `yes`.
- **B9** Afterwards Joanie says the first text only (from source).
- **B10** Back at the party ends it for good, as in B4 (output `shammer back`).

## Every event

House 2: Create Prof, Talk Prof - No Cateye B1, Has Cateye B2, Will Trade Cateye B3, B4. House 3: Create Catgirl, Talk Catgirl - No Fossil (2) B6, B9, Has Rhincus and Has Shammer B7, B8, Will Trade Rhincus and Shammer B7, B10.

## Looks like a fault upstream

- B2, B4, B5, B8, B10.
- "quite" should be "quiet".

## Notes

- From source, not observed: after B8, the trade starts by itself as soon as only one of the two is left in the party.
- Fossils come to life in Greenwash (STORY-0306).

## Assets

- the sprites of the two

## Reproduce

```bash
R="baseline/tools/run baseline/event/candy-trades/capture.py"
for a in "cateye without" "cateye yes" "cateye no" "cateye back" "rhincus yes" "shammer yes" "shammer back" "both yes"; do $R $a; done
```
