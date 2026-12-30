---
feature: Buying a painting in the art shop
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_artshop.tmx
  - tuxemon/event/conditions/money_is.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_artshop
  tile: [6, 7]
  variables: artshop_billie yes
  money: 5000, 999 in the output poor, 2999 in bundle-poor
---

# Buying a painting

## Summary

Three paintings are for sale, at $1000 each from the wall or $3000 together from the barmaid. "Output `monsters yes`" is what `capture.py monsters yes` prints.

## Behavior

### One painting

- **B1** A before the painting (places in `baseline/map/spyder_cotton_artshop` B6) gives the description, the price, the wallet, then YES and NO with the mark on YES:

  | Painting | Item | Page 1 |
  |---|---|---|
  | `p_one` | `p_monsters_eyes` | "Painting 'Monsters' Eyes Meet', medium: oil on canvas. Hand-signed by the artist." |
  | `p_two` | `p_starry_night` | "Painting 'Starry, Starry, Starry Night', medium: oil on canvas. Hand-signed by the artist." |
  | `p_three` | `p_trepidation` | "Painting 'Trepidation', medium: oil on canvas. Hand-signed by the artist." |

  Page 2: "Do you want to buy this painting for $1,000?" Page 3: "Red's wallet: $5000".
- **B2** YES: the item is in the bag, its name stands alone in the middle of the screen ("Eyes Meet", "Starry Night", "Trepidation"), and $1000 are gone. No sound, nobody says a word.
- **B3** **The small painting stays on the wall** until the player leaves (monsters-wall.png). Upstream calls `remove_noc`, which does not exist; an error is logged, nothing is seen. A on it does
  nothing now. On the next visit it is gone (monsters-next-visit.png, starry-next-visit.png, trepidation-next-visit.png).
- **B4** With Monsters' Eyes Meet a big picture appears at (5,2) at once, partly under the small one that still hangs. With both others a big one appears at (9,2) at once, behind the two small ones. Starry Night
  or Trepidation alone leaves a gap on the next visit.
- **B5** NO: nothing changes, no word, and it can be asked again.
- **B6** Each can be bought once.

### The set

- **B7** The barmaid, while the player has none of the three (bundle-1.png to bundle-6.png): "Do you like my set?" / "They capture my early days as a professional tuxemon trainer, before I retired on
  my winnings." / "I call them: 'Monsters' Eyes Meet', 'Starry, Starry, Starry Night' and 'Trepidation'. They're for sale!" / "Get them while they're hot! Just 1,000 each." / "Do you want
  to buy all three paintings for $3,000?" / "Red's wallet: $5000", with YES and NO.
- **B8** YES: "Starry Night", "Trepidation", "Eyes Meet", one after the other in the middle of the screen. The small paintings vanish at once here, both big ones appear, and $3000 are gone.
- **B9** NO: nothing changes, and she can be asked again.
- **B10** With one or two of the paintings she says nothing at all (output `one-then-talk`).
- **B11** With all three, however bought: "It looks like you're my collector now! I'll replace the original with copies!"

## Every branch

Barmaid Sell Monsters, Starry, Trepidation B1; their "Op" B2 to B4; Barmaid Sell Bundle Op B7; Barmaid Sell Bundle B8; Barmaid Sold Bundle B11. Barmaid Sold Nothing never runs, see
below.

## Looks like a fault upstream

- **Buying without the money stops the whole game.** With $999 the painting is asked for, YES puts it in the bag, and then the program ends with "Cannot remove 1000 money: only 999 available"
  (output `poor`; `bundle-poor` the same with $2999). `money_is` takes a written number such as 1000 for the name of a variable, finds none and compares with 0
  (tuxemon/event/conditions/money_is.py). So "at least 1000" is always true and "less than 3000" never. The price of the cathedral is a variable, and there the check works.
- What upstream means (read): with less than $1000 the paintings do not answer, and with less than $3000 the barmaid says only the first four pages of B7, without a question.
- `remove_noc` (B3).
- The money is taken last, after the item is given.

## Notes

- The paintings can be sold in Candy Town: STORY-0303.
- For STORY-0266, which asks to keep what the player sees: that is B3 and B4.

## Assets

- Items `p_monsters_eyes`, `p_starry_night`, `p_trepidation`; sprites of `p_one` to `p_five`.

## Reproduce

```bash
R="baseline/tools/run baseline/event/buy-a-painting/capture.py"
for s in "monsters yes" "monsters no" "starry yes" "trepidation yes" "bundle yes" "bundle no" all one-then-talk poor bundle-poor; do $R $s; done
```
