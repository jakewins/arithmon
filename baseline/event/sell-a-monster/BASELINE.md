---
feature: Selling a monster to the buyer in the cathedral
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cathedral.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_healing_center
  tile: [6, 7]
  party: [rockitten L5, nut L8, budaye L12]
  money: 500
  bill: 1000, 300 in the output over, 2000 in last
---

# Selling a monster

## Summary

While a bill is open, a stranger in the cathedral takes a monster and lowers the bill by $50 for each of its levels. No money changes
hands. The monster is gone for good. "Output `sell`" is what `capture.py sell` prints, and so on.

## Behavior

- **B1** `spyder_shady` stands at (11,9), facing left, when the bill is above 0 and the party has two monsters or more. With no bill, or with
  one monster, nobody is there (outputs `no-bill`, `alone`).
- **B2** Talking, in this order (output `sell`, sell-*.png):
  1. "Hey buddy, I couldn't help but notice those medical fees are building up. I work for Scoop, I know some guys."
  2. "Why don't you sell me one of your tuxemon so you can get out from under that debt?", with YES and NO
  3. YES: "Which one?", then the screen with the party. B does not close it: one must be picked.
  4. "I can give you $400.0, is it ok?", with YES and NO
  5. YES: "What, you thought you'd get cash back? Tuxemon are pets, not things to be bought and sold. I'm just helping you out with
     your debt."
- **B3** The price is level x 50: level 5 gives 250, level 8 gives 400, level 12 gives 600. Kind, HP and value do not count.
- **B4** After YES the monster has left the party, the bill is lower by the price (1000 to 600), and the purse is the same.
- **B5** NO at the first question, or at the price: "Let me know if you change your mind!" Nothing changes, and the player can ask again (outputs
  `no`, `disagree`).
- **B6** A price above the bill is not paid out: level 12 for a bill of 300 makes it 0, and the other 300 are lost (output `over`).
- **B7** With the bill at 0 the buyer stays until the player leaves, but no longer answers (output `over`).
- **B8** With the bill still open the buyer can be asked again at once.

## Every branch

Create Shady Guy B1; Talk Shady Guy, Selling Yes, Proceed Selling, Agree Yes B2 to B4; Selling No, Agree No B5.

## Looks like a fault upstream

- **The last monster can be sold.** The size of the party is checked only when the buyer appears. With two monsters the player can sell both in one
  visit and goes out with an empty party (output `last`).
- The price is shown as "$400.0".
- The rest of a price above the bill is lost (B6), without a word before.

## Notes

- STORY-0262 asks that the last one cannot be sold. That is a wish for ours, and upstream does otherwise.
- What the player can do afterwards with an empty party was not tried.

## Assets

- Sprite `spyder_shady`.

## Reproduce

```bash
for s in no-bill alone no disagree sell over last; do baseline/tools/run baseline/event/sell-a-monster/capture.py $s; done
```
