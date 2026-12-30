---
feature: The ticket line in the museum of Leather Town
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_museum.yaml
  - tuxemon/event/conditions/money_is.py
  - tuxemon/event/actions/modify_money.py
setup:
  map: spyder_leather_town (25,15), below the door
  variables: driver default; notpaidmuseum yes for `poor-required` and `poor-refuse`
  money: 500; 49 for `poor`; 99 for `poor-required` and `poor-refuse`
---

# The ticket line in the museum of Leather Town

## Summary

At first the museum asks for a donation of $50, and NO lets the player in free. After that NO a ticket costs $100 for good, and
NO leads out of the door.

Output `yes` is what `capture.py yes` prints, and so on.

## Behavior

- **B1** The question comes on (0,9), (1,9) and (2,9) when the player faces up. Everyone who comes in crosses that line (outputs
  `yes`, `side 1`, `side 3`).
- **B2** While `notpaidmuseum` is not yes: "Welcome to the museum of natural history! It's free, but depends on your generous
  donations. Would you consider a donation of $50?" / "Red's wallet: $ 500", then YES / NO with YES chosen (yes-1.png, yes-2.png,
  yes-choice.png).
- **B3** YES: the player walks to (1,8), also from the sides; "Please explore our five sections, and make sure to read about our five
  sponsors." (yes-yes-1.png); $50 less.
- **B4** NO: the player walks to (1,8) and is **in, free**, without a word. `notpaidmuseum` is `yes` from now on (output `no`).
- **B5** While `notpaidmuseum` is yes: "Unfortunately we now need to charge for tickets. $100 please." / the wallet / YES / NO
  (required-1.png, required-choice.png).
  - YES: as B3, for $100.
  - NO: the player walks to (1,10), which is the door, and stands in the town at (25,15), facing down (outputs `twice`, `poor-refuse`).
    From (0,9) and (2,9) the player also walks to (1,10), but comes there sideways, and the door works only for one who faces down.
    So the player stays in the museum, free, before the line (outputs `side-refuse 1`, `side-refuse 3`).
- **B6** Paying does not last. The question comes at every visit, and paying the $100 does not bring back the $50 (output `twice`).
  It also comes within a visit, when the player goes back to the line and turns up: after the free NO that is $100 or out (output `line`).
- **B7** b closes the question, and it starts anew at once, from the first page. Only YES or NO ends it (output `cancel`).
- **B8** There is no sound with any of it.

## Every branch

| Event                                              | Seen                 |
| -------------------------------------------------- | -------------------- |
| Pay Option, Pay                                    | B2, B3               |
| No Pay (Not Required)                              | B4                   |
| Pay Requirement, Pay (Required), No Pay (Required) | B5                   |
| Cannot Afford 50, Cannot Afford 100                | never run, see below |

## Looks like a fault upstream

- **YES with too little money stops the whole game**: "Cannot remove 50 money: only 49 available", and the same with $99 of $100. The
  player has been walked in and has read the thanks by then (outputs `poor`, `poor-required`). It is the fault of
  `baseline/event/gallery-fee`: `money_is` takes the amount for the name of a variable and compares with 0.
- What is meant (read): with less than $50, YES walks the player to (1,10) and out, and sets `notpaidmuseum:yes`, so the next visit
  costs $100, which is harsher than NO. With less than $100, YES walks the player out.

## Reproduce

```bash
for s in yes no cancel poor poor-required poor-refuse twice line "side 1" "side 3" "side-refuse 1" "side-refuse 3"; do
  baseline/tools/run baseline/event/museum-ticket/capture.py $s
done
```
