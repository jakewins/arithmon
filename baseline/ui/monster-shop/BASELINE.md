---
feature: Buying a monster in the pet shop of Flower City
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_petshop.yaml
  - mods/tuxemon/db/economy/spyder_scoops.yaml
  - tuxemon/states/shop_monster.py
  - tuxemon/economy/
  - tuxemon/entity/party.py
setup:
  map: spyder_flower_petshop
  tile: [7, 6] facing up, or [9, 4] facing left
  variables: driver default
  party: [[rockitten, 5]], six of them for "full-party"
  scale: 5
---

# The pet shop

## Summary

As `baseline/ui/shop`, with monsters. There is no BUY or SELL: the list opens after two texts.

## Behavior

Names in parentheses are parts of `capture.py`.

- **B1** Confirm at (7,6) facing up or at (9,4) facing left: Titus turns to the player and says "Hello - we are the
  Pet Shop Boys.", then "Are you interested in buying a tuxemon?" (buy, side).
- **B2** Then the list opens: "$ 500 lv.10" and Fuzzlet, Potturmeist, Squink, Woodoor and Ziggurat, in this order
  (buy; buy-full.png). The front of the chosen monster and its description are shown.
- **B3** Confirm opens "Select number" with $ 500. The number stays at 1 (buy).
- **B4** Confirm there buys it: $500 less, and the monster is at the end of the party at level 10 with full HP. No
  text, and no question for a name (buy).
- **B5** With six in the party it goes to the box "Kennel". No text says so (full-party).
- **B6** The shop has one of each. A bought one leaves the list, also after the player went out and came back (buy).
- **B7** Too little money: "You can't afford that yet", and confirm buys nothing (poor, buy).
- **B8** Cancel in the list closes the shop (buy).
- **B9** With all five bought the list is empty and stays open. Titus still says both texts and opens it (full-party;
  sold-out.png, empty.png).

## Looks like a fault upstream

- A bought monster is not marked as caught in the Tuxepedia, in the party or in the box (buy, full-party).
- After a purchase the picture is still that of the bought monster (sold-out.png).

## Notes

- The player cannot sell monsters here: the map only has `buy_monster`.

## Reproduce

`for p in buy side poor full-party; do baseline/tools/run baseline/ui/monster-shop/capture.py $p; done`
