# STORY-0260: journal

## 2026-12-30: built

- `baseline/mechanic/event-arithmetic`: all 40 different lines of the campaign ran on upstream's code, 258 runs with different starts.
- `src/__tests__/event-arithmetic.test.ts` runs the lines outside the cathedral in our engine and compares variables and money. It also
  checks that our event files have no other line of these five names.
- No event file of ours uses the old argument order any more.

## 2026-12-30: code for the cathedral's money taken out

The review of STORY-0262 found that only the cathedral's money events use a part of this. A search through all `spyder*` files in upstream's `maps`
(99 tmx, 30 yaml) shows the same. STORY.md, "Taken out again", lists what went and what stays. The baseline keeps the lines of the
cathedral, for the day when somebody wants them.

Before that, `copy_variable` was corrected: from a variable that is not set, upstream leaves none, ours kept the old value. The version
on `keep/clinic-with-money` still has that fault.

`variable_math` still knows a fourth argument for the result, which only the cathedral uses. It is one word of the code.

### Different from upstream on purpose

- `money_is` with a written number compares with that number. Upstream compares with 0, by mistake. All shops and tickets of the
  campaign mean the number.
- Taking more than there is leaves $0. Upstream ends the game. No line should come to that, because `money_is` now asks first.
- `variable_math` counts a variable that is not set as 0. Upstream ends the game. No event comes to that.

The art shop of ours is still an older port with three lines of its own ("You can't afford it right now"): STORY-0266.

## 2026-12-30: review, pass

`QA.md` has what was checked. Nothing was changed.
