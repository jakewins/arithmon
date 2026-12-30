---
feature: The bill of the cathedral after the visit
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - tuxemon/money/manager.py
  - tuxemon/combat/utils.py
  - tuxemon/states/phone_banking.py
  - tuxemon/states/number_picker.py
setup:
  map: spyder_route2, or spyder_cotton_town (24,30) in the output bank
  party: [rockitten L40]
  money: 500
  items: nu_phone, app_banking
  bill: 190, or 20 in the output over (set by `modify_bill`)
---

# The bill of the cathedral

## Summary

A bill does not grow with time. Half of each prize goes to it until it is paid. It can also be paid by the phone, or by selling a
monster. How it is made is in `baseline/event/heal-at-the-cathedral`. "Output `share`" is what `capture.py share` prints.

## Behavior

- **B1** A new game has `bill_cathedral` at 0, with interest 0.1, late fee 100 and share 0.5 (all outputs, "at the start").
- **B2** Time adds nothing: after 60 s of play the bill is the same (output `share`). In the source no event or clock adds interest
  or the late fee. Only an unpaid visit to the nurse adds, once. There is no limit to the bill and no date to pay by.
- **B3** A won trainer battle, with 190 on the bill (output `share`). Roddick's prize is $80:

  | After | Text | Purse | Bill |
  |---|---|---|---|
  | at first | | 500 | 190 |
  | Roddick, prize 80 | "Red has won and received $  40!" | 540 | 150 |
  | Marion, prize 140 | "Red has won and received $  70!" | 610 | 80 |

  The text gives the sum that is left for the player, and does not name the bill.
- **B4** With 20 on the bill and a prize of 80 the player still gets only 40. The bill is 0, and the other 20 are lost (output `over`).
- **B5** A bill at 0 does nothing: the whole prize is paid.
- **B6** Paying by phone (output `bank`): menu, NU PHONE, BANK APP. It shows the wallet, the bank and "Cathedral Bill: 190", and the buttons
  DEPOSIT and PAY (phone-bank.png). PAY asks which bill (phone-bills.png), then a number from 0 in steps of 100: right
  is more, left is less, A confirms, B leaves (phone-raised.png). 100 made the purse 400 and the bill 90. Then 200 took only the 90 that
  were open.
- **B7** The bank app opens only where the phone has a network: in Cotton Town it does, on Route 2 it says "No Signal" (seen in a trial, not in an output). The phone and the app
  come from Mom: `baseline/event/mom-and-the-phone`.
- **B8** The bill is saved and loaded with its amount (output `load`).
- **B9** The bill closes nothing: with it the player can heal, fight and walk as before.

## Looks like a fault upstream

- **A loaded save forgets the share** (output `load`): share is `None`, and the player gets the whole $80 while the bill stays 190. The save
  has the amount, the interest and the fee, but not the share. After the first load the bill is never taken from
  prizes again.
- **Money vanishes** when half of the prize is more than the bill (B4).
- **PAY by phone needs $100 in the purse**, as the steps are 100 (read; the highest number is what the purse holds). A smaller
  purse can choose only 0.
- After paying, the box with the bill's name stays open over the phone, and offers a bill that may be paid already (B6).

## Notes

- E-PAY, the same from money in the bank, is there only when the bank holds something. Read, not seen.
- Wild battles were not tried with a bill.

## Assets

- None of its own.

## Reproduce

```bash
for s in share over load bank; do baseline/tools/run baseline/event/hospital-bill/capture.py $s; done
```
