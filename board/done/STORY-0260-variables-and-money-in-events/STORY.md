# STORY-0260: variables-and-money-in-events

## Description

Several actions read their arguments in an old order. The campaign writes `variable_math brad_points,+,1` and `copy_variable a,b`, ours skip the first argument. Amounts cannot come from a variable, which the hospital bill needs.

Covers: action:variable_math, action:copy_variable, action:format_variable, action:modify_money, condition:money_is
Depends on: STORY-0237
Touches: src/game/event/actions/variableMath.ts, src/game/event/actions/copyVariable.ts, src/game/event/actions/formatVariable.ts, src/game/event/actions/modifyMoney.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/variable_math.py
- tuxemon/event/actions/copy_variable.py
- tuxemon/event/actions/format_variable.py
- tuxemon/event/actions/modify_money.py
- tuxemon/event/conditions/money_is.py

## Our files

- `src/game/event/actions/variableMath.ts`
- `src/game/event/actions/copyVariable.ts`
- `src/game/event/actions/formatVariable.ts`
- `src/game/event/actions/modifyMoney.ts`

## What to build

- Upstream's argument order everywhere, with variables as operands and an optional result name.
- `format_variable` with int, -int and float.
- Find our own event files which use the old order and change them.

## Taken out again

Only the money events of the cathedral (`spyder_cathedral.yaml`) use these, of all `spyder*` map and event files of upstream. We leave those events
out, because healing is free (STORY-0262). So this code is gone, with its tests:

- `copy_variable`, `modify_bill` and `bill_is`
- `format_variable` with `-int`
- an amount from a variable in `modify_money` and `money_is`

All of it is still on the branch `keep/clinic-with-money`. These stay: `format_variable` with `int` and `float` (Leather gym, `spyder.yaml`),
`variable_math` (the gym), `set_bill` and `bill_exists` (`spyder.yaml`), and the bills in the bank app, which upstream's app shows.

## Baselines to capture

- `baseline/mechanic/event-arithmetic`

## Out of scope

- The bill itself (0262).

## Acceptance Criteria

- [x] Tests run every line of the campaign that uses these five names, except the money events of the cathedral (see "Taken out again"), and compare the result with what upstream's code gives.
- [x] Money never drops below what upstream allows.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
