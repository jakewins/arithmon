# STORY-0262: journal

## 2026-12-30: built with upstream's money

Commit `3c168378`: price, bill, share of the prizes and buyer, as upstream. Its journal has what was measured.

## 2026-12-30: healing stays free

A decision of the user: healing stays free for now. The money was taken out again, with its code.

### What is there now

- `spyder_cathedral.yaml` is our own file: the nurse and the computer of all five clinics. The healing center has upstream's
  13 events. The clinics of Leather Town, Flower City, Timber Town and Candy Town are converted without a left-out event.
- The nurse asks with upstream's words. After YES the party is healed, she turns to the machine for a second, `coinecho`
  sounds, she turns back and says "Thank you for choosing Cathedral! Have a wonderful day!".
- The game loads the file with the campaign's events, before the first map. A clinic never waits for it.
- For other stories: `variable_math` and `copy_variable` read upstream's order, `modify_money` and `money_is` take a variable,
  `format_variable` knows `-int`, and `set_monster_health` and `set_monster_status` find the named monster, also a trainer's.
- `char_facing_char` reaches one tile, as upstream. The second tile was for our old nurse, and let two people talk at once. A check
  of all maps found no character that only the second tile could reach, apart from those in the sea of Route C.
- The inventory compares `spyder.yaml` and `spyder_cathedral.yaml` with ours. It always called them missing.

### Different from upstream on purpose, by the decision

- No price, so "All done. That will be $27." is not said. No bill, no share of a prize, no buyer.
- The sign at (1,2) says how to pay by phone. Ours says nothing.
- An old bill in a save stays there as a number. Nothing reads it.

It is also written in `spyder_cathedral.yaml`, `left-out-events.yaml`, the inventory's report and the engine audit. No script writes
`spyder_cathedral.yaml`, so an import cannot bring the money back. A unit test fails if a visit changes money, bill or party.

### If the nurse should speak first after a loss

One event in `spyder_cathedral.yaml` with the condition `is char_defeated player`. Not built: it is a question to the
user.

### Evidence, with keys in the browser

- $500 and an old bill of $300: NO and B change nothing, YES heals health and status, nothing hurt runs the same. Money and bill
  stay. No buyer comes. The two questions and the thanks differ from upstream's pictures by 0.7% of the pixels or less.
- A real loss to Roddick on Route 2: the party wakes here at 0, and is healed for free.
- `qa/clinic-whiteout-test.ts`, in all five clinics with $0 and an old bill: leaving brings back, NO, then YES, then out.
- Won against Roddick with an old bill of $190: the whole $80 comes, and the bill is not touched.
- Eight saves made by `main` (df664389) on the Load screen: healthy and beaten, with and without a bill, on the tiles of the old
  buyer and of Davis, in Flower City's clinic, and outside. All were healed once for free and got out.
- `kernelquest:yes`: the computer, and five residents with their own lines. Each sets `bumpintomom`, and Mom comes outside.
- Walkability of the healing center, without and with `kernelquest:yes`: no differences.
- After the rebase on City Park (eaaae020), A in all four directions: in each clinic from the tiles near the nurse, and in the
  healing center from every tile. Only (5,6) facing up asks, as upstream. With the five residents there, each answers from
  each side that can be reached, and never two at once.
- `qa/walkability.ts` can fail in its first run after the server starts ("40x40 here, but 13x11 upstream"). `main` does the same.

## 2026-12-30: review passed

See QA.md. No code was changed in the review, one note in the engine audit was. Since STORY-0265 part 2 "nothing reads it"
is no longer true of an old bill: the bank app shows a bill above 0. The game never makes one.
