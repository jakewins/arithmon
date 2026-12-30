---
feature: Bank app of the Nu Phone
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/phone_banking.py
  - tuxemon/states/number_picker.py
  - tuxemon/money/manager.py
setup:
  map: spyder_cotton_town
  tile: [31, 18]
  items: nu_phone, app_banking, app_map
  scale: 5
---

# Bank app of the Nu Phone

## Summary

A page with the money in the wallet and in the bank, the bills, and a button for each thing that can be done. Boxes are on the 256x144 screen.
Output `x` is what `capture.py x` prints.

## Behavior

- **B1** Heading "Bank App" on `gradient_blue`. In the middle, 8 pixels apart: "Wallet: $ 500", "Bank: $ 250", then "Cathedral Bill: 120" for each
  bill above 0. The amounts of wallet and bank are padded to four places. Below, 13 pixels apart: the buttons, in letters of 4 pixels (bills.png).
- **B2** The buttons: DEPOSIT with money in the wallet, WITHDRAW with money in the bank, PAY with a bill and money in the wallet, E-PAY with a
  bill and money in the bank (wallet, bank, bills). Without money there is no button, and only cancel does something (broke).
- **B3** The cursor is a thin black frame. Up and down go around the ends with the cursor sound. Left and right do nothing (keys).
- **B4** DEPOSIT and WITHDRAW ask for the amount in the window of `baseline/ui/item-storage`, with the title "Deposit" or "Withdraw". It starts at 0.
  Right and left change it by 100, never above what is there (picker.png, wallet). From 450 one can take 400 at most, from under 100 nothing.
- **B5** Confirm moves the money and closes the page: the phone is there again (wallet).
- **B6** PAY and E-PAY first ask which bill, in a small menu, "Cathedral Bill". Then comes the amount as in B4, from the wallet or the bank. Paying
  more than the bill takes only what the bill asks: 200 chosen for 120 took 120 (keys).
- **B7** Cancel in the amount or in the menu goes back to the page, and in the page to the phone (wallet, keys).

## Looks like a fault upstream

- After a payment the menu with the bill is still open, though the bill is paid (keys).
- "Right: increase", "Left: decrease" and "A: confirm" do not say that an amount goes in hundreds.

## Notes

- In the campaign the only bill is `bill_cathedral`, which starts at 0. From source, not observed: `grep _bill maps/spyder*.yaml`.

## Assets

None of its own.

## Reproduce

```bash
for part in wallet bank bills broke keys; do baseline/tools/run baseline/ui/phone-banking/capture.py $part; done
```
