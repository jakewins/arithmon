# QA: STORY-0260 variables and money in events

**Verdict: PASS**, against `baseline/mechanic/event-arithmetic`.

By a reviewer who did not write the change, on 2026-12-30.

| Check | Result |
|---|---|
| Own search in all `spyder*` maps and event files of upstream and in all of ours | `copy_variable`, `modify_bill`, `bill_is`, `-int` and amounts from a variable are only in `spyder_cathedral.yaml` of upstream. None in our events, the clinics included |
| B1 `variable_math`, B3 `format_variable` in the gym | a win for Brad gives him a point, and the board says "Chad 0 vs Brad 1". The win was set by hand, as the battle is left out (STORY-0278) |
| B4 `modify_money` | candy house: $2000 for one painting, $6000 for three. Art shop: $1000 for a painting. Dojo: $500 back after "no choice", set by hand |
| B5 `money_is` | dojo: Xiang with $199 and Zhu with $49 say it is too little. Art shop: $999 is too little for a painting, $1000 is enough. Museum: see STORY-0276 |
| Bank app: deposit, withdraw, pay a bill from the wallet and from the bank | pass |
| Our copy of upstream's runs, `src/__tests__/event-arithmetic.test.ts` | passes |

The four paid services of the dojo are left out until STORY-0291, so their lines that take money cannot be reached.
