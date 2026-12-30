---
feature: Healing at the cathedral for money or on a bill
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cathedral.yaml
  - mods/tuxemon/maps/spyder.yaml
  - tuxemon/event/actions/set_party_status.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_healing_center
  tile: [6, 7]
  party: [rockitten L5, nut L5]
  money: 500, or 30 / 29 in the outputs exact / short and bill
---

# Healing at the cathedral

## Summary

The nurse takes $1 for each missing HP. With less money than that she takes nothing, puts the price and a tenth on a bill,
and heals all the same. She never refuses. All runs are one clean visit, the first in a fresh process, so that upstream's
doubling fault (`baseline/event/whiteout`, "The clinic breaks") is not in them. "Output `pay`" is what `capture.py pay`
prints, and so on.

## Behavior

- **B1** A at (5,6), facing up: "Welcome to the Cathedral Center!", then "Would you like to heal your monsters?", then YES and
  NO with the mark on YES (pay-ask-1.png, pay-ask-2.png, pay-choice.png). The same words come always: with nothing hurt, with
  a bill open.
- **B2** The price is the sum of missing HP of the whole party. No fee and no charge by level. A fainted monster costs its full HP (read).
- **B3** YES with enough money. "Enough" includes the exact sum. Frames after the choice, 60 a second (output `pay`: 27 missing):

  | Frame | What happens |
  |---|---|
  | 52 or before | $27 is taken (500 to 473), every monster has full HP and no status, the nurse turns up to the machine |
  | about 60 later | sound `coinecho`, the nurse turns down |
  | 137 | "All done. That will be $-27." (the minus is upstream's; pay-1.png) |
  | 220 | "Thank you for choosing Cathedral! Have a wonderful day!" (pay-2.png) |
  | 228 | the player can walk |

- **B4** With $30 and 30 missing the purse is at 0 and no bill is made (output `exact`).
- **B5** YES with $29 and 30 missing (output `short`). Pages, in this order, before anything is healed:
  1. "Oh, you can't afford to pay? No problem. We'll add it to your bill, plus 10.0% interest."
  2. "Plus a $100 call-out fee if we had to send the ambulance to collect you."
  3. "When you win money, we'll take a share [50.0%] until you've paid us back. Easy peasy!"

  Then the bill `bill_cathedral` goes from 0 to 33, the party is healed, the nurse turns up and after a second down with
  `coinecho`, and "Thank you for choosing Cathedral! Have a wonderful day!" comes. The $29 stay (short-1.png to short-4.png).
- **B6** The $100 are only talked about. They are never added.
- **B7** Too little money again, with 33 on the bill and 45 missing: the same pages, and the bill is 85. That is 33 + 45 = 78, and a
  tenth **of the whole**, 7, rounded down (output `bill`).
- **B8** A visit with enough money leaves an open bill as it is: nothing is paid off, and nobody speaks of it (output `bill`, third visit:
  price 0, bill stays 85).
- **B9** With nothing hurt the visit runs as B3 and says "All done. That will be $0." (output `well`).
- **B10** NO, or B, ends the talk at once without a word. Nothing changes, and she can be asked again (outputs `no`, `cancel`).
- **B11** With a bill and two monsters or more the buyer appears at once, during the same visit: `baseline/event/sell-a-monster`.
- **B12** What the bill does afterwards: `baseline/event/hospital-bill`.

## Every branch

Talk Nurse B1; Heal Yes and Heal Afford B3, B4, B9; Heal Cannot Afford B5 to B7; Heal No B10. Cancelling leaves
`billcathedral` unset.

## Looks like a fault upstream

- **The price can be old.** `party_lost_hp` is counted only while the main menu or the battle menu is open (`spyder.yaml`, "Set
  Party Status"). Opening the menu before the visit gives the true price. Without that, the last hits of the last battle
  are missing from it (`whiteout` B21). If it was never counted, healing is free and the text is
  "All done. That will be $${{var:party_lost_hp}}." (output `stale`, stale-1.png). A port should count at the visit.
- **A page too many**: the text about the call-out fee (B6).
- **"$-27"** in the text (B3). The variable is turned negative to take the money and then shown.
- **The interest is on the whole bill** at each unpaid visit (B7), not on the new part. Upstream may mean this.
- The doubling of the events at each visit, as above.

## Notes

- The party in the runs was hurt by setting HP, then the menu was opened and closed, except in `stale`.

## Assets

- Sound `coinecho`. Sprite `spyder_cathedral_nurse`.

## Reproduce

```bash
for s in pay exact short bill well no cancel stale; do baseline/tools/run baseline/event/heal-at-the-cathedral/capture.py $s; done
```
