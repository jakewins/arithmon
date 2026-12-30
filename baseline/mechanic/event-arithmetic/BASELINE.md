---
feature: Counting with variables and money in events
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/variable_math.py
  - tuxemon/event/actions/copy_variable.py
  - tuxemon/event/actions/format_variable.py
  - tuxemon/event/actions/modify_money.py
  - tuxemon/event/conditions/money_is.py
  - tuxemon/tools.py (number_or_variable)
setup:
  map: spyder_paper_town
  tile: [25, 9]
  variables: each line with each start in cases.json
  money: around the number of the line, and 0
---

# Counting with variables and money in events

## Summary

`capture.py` takes every different line of the campaign with one of these five names, 40 in all, and runs it on upstream's own code from
several starts: 258 runs. `cases.json` has the start and the result of each. Our unit test reads that file.

## Behavior

- **B1** `variable_math a,+,1` changes `a`. With a fourth name the result goes there, and `a` stays. Operands are numbers or
  names of variables.
- **B2** `copy_variable a,b` writes `b` to `a`. If `b` is not set, `a` has no value afterwards.
- **B3** `format_variable a,int` cuts the fraction off, `-int` also turns the sign, `float` changes only the kind of number. If `a` is not
  set, nothing happens.
- **B4** `modify_money player,-50` takes $50, `modify_money player,,a` adds the value of `a`.
- **B5** `money_is player,greater_or_equal,a` compares with the value of `a`, or with 0 if `a` is not set.

## Every line of the campaign

`capture.py` prints them with their files and the number of runs.

## Looks like a fault upstream

- **`money_is` with a written number compares with 0.** It takes "100" for the name of a variable. So "at least 100" is
  always true, and "less than 3000" never (seen with every such line).
- **Taking more money than there is ends the game**: "Cannot remove 100 money: only 99 available". Money never goes below 0.
- **`variable_math` with a variable that is not set ends the game.** The campaign sets each of its variables first: the gym sets the points
  to 0, and the cathedral copies the share before it counts.

## Notes

- `modify_money` with a variable that is a fraction adds that part of the purse (read, modify_money.py:62). No line of the campaign does it.

## Reproduce

```bash
baseline/tools/run baseline/mechanic/event-arithmetic/capture.py
```
