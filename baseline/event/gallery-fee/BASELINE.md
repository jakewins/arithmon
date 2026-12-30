---
feature: The fee at the door of the art shop
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_artshop.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_town (16,17), then through the door
  variables: artshop_billie yes
  money: 500, in the output poor 49
---

# The fee of the art shop

## Summary

One step inside, the shop asks for $50. YES pays and leads in, NO leads out. "Output `yes`" is what `capture.py yes` prints.

## Behavior

- **B1** It starts on (0,9), (1,9) and (2,9) when the player faces up, which everyone does who comes in. No other way leads in.
- **B2** Pages (fee-1.png to fee-4.png): "Welcome to the Cotton Town Art Gallery. Ah - I mean Art Shop!" / "Ever since they cut our funding, we've had to sell the artworks instead of just displaying
  them." / "Entry is $50. It goes toward the company's annual dividend." / "Red's wallet: $ 500", with YES and NO, the mark on YES (fee-choice.png).
- **B3** YES: the player is walked to (2,8), also from (1,9), and has $50 less.
- **B4** NO: the player is walked to (2,10) and, as that is the door, lands in the town at (16,17), facing down. Nothing is paid.
- **B5** B closes the question, and the whole text starts anew at once (output `cancel`). Only YES or NO ends it.
- **B6** It is asked at every visit, and again within a visit when the player stands on the row y=9 and turns up (output `back`: the wallet shows $450).
- **B7** Once the player has bought a painting or the set, it is asked no more (read: `bought_monsters_eyes`, `bought_starry`, `bought_trepidation`, `bought_bundle`; in the output `room` of
  `baseline/map/spyder_cotton_artshop` with `bought_bundle` it did not come).

## Every branch

Pay Up B1, B2; Afford Pay B3; No Pay B4; Cannot Affort never runs, see below.

## Looks like a fault upstream

- **YES with less than $50 stops the whole game** with "Cannot remove 50 money: only 49 available" (output `poor`). The reason is in `baseline/event/buy-a-painting`. Upstream means to send the
  player out as with NO (read, "Cannot Affort": walk to (2,10)). A port should do that.

## Reproduce

```bash
for s in yes no left back cancel poor; do baseline/tools/run baseline/event/gallery-fee/capture.py $s; done
```
