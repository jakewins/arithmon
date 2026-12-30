
## 2026-12-30: Implemented

- `? HINT` is in the title row for every widget, and `H` does the same. The hint opens in a panel that covers all below the title row. The next press shows the next hint, and after the last comes the first again.
- Any other key or a click anywhere closes the panel and does nothing else, with one exception: a digit also goes into the answer. Without this, a child who starts to type "12" would get "2". A held key that closed the panel does not go on to submit.
- Feedback: "Not quite. It is 45.", or only "Not quite." for radio, comparison and text over 28 characters.
- The gap between question and widget is 8 px instead of 10, so that four choices under a three-line question end at y = 120.
- An answer closes an open hint, so the two never show together.

### Evidence

- `qa/math-variants.ts`, all 14 skills, 69 variant and widget pairs: 68 pass. The other is the four-line radio question of 1.OA.A.1 `put_together` (STORY-0505). The tool now opens every hint with a real mouse click and again with `H`, checks that a click in the middle closes it without an answer, that the question is visible again, that the widget ends by y = 120, and takes `-wrong` after one hint and a wrong answer. With the 10 px gap it reported nine three-line radio pairs.
- The tool compared text with the smallest box around it. It now takes the box drawn last, or a hint would be compared with the input box behind the panel.
- `qa/math-keys.ts`: PASS, with two new cases. "2", `H`, held Enter, "9", Enter gives 29; "2", `H`, "9", Enter gives 29.
- 568,673 hints from 20,000 problems per skill: at most 4 lines. A hint of 8 lines with 28 characters fits (y 34 to 126).
- `qa/combat-recharge-math.ts`: PASS. All pictures of the 14 skills looked at.
- This story changes no skill, so the bulk tests stay as they are, and pass.

### For later

- A miss on the dropdown "greater than" shows only "Not quite.", so the right answer does not show (30 characters; about 8% of 1.NBT.B.3 problems have this answer).
- The four-line radio question still has "Not quite." over its last choice, until STORY-0505.
- Some hints break inside a sum: "Find the difference: 18 -" / "12.". The hint texts are in STORY-0511 and the other skill stories.

## 2026-12-30: Review: NEEDS FIX

Three todos. The first is worse than on `main`: after a miss on "greater than" the right answer shows nowhere. Reviewed by an agent who did not write the change. Scripts: `qa/local/math-review/`.

What is right:

- **Keys:** 180 random key plans on the six widgets, with `H`, held keys, Backspace, Enter, Tab, arrows and digits on open hints. Sent at normal speed, in one burst and with slow frames: 540 answers, none different from my own model. No press is lost or counted twice.
- **The digit exception** is right: "2", `H`, "9", Enter gives 29, and a held digit counts once.
- **Mouse:** on every widget, real clicks open all hints in turn, a click on a button behind the panel only closes it, and the answer then works. An open dropdown list is still open after the hint.
- **Pictures:** looked at the question, longest hint and wrong answer of all 69 pairs. All fit, except the four-line radio question (STORY-0505).
- `qa/math-variants.ts`: 68 of 69. `qa/math-keys.ts` and `qa/combat-recharge-math.ts`: PASS. My own recharge test in combat found no wrong answer.

## 2026-12-30: The three todos are done

- **Right answer:** every widget says "Not quite. It is X.", or "It is X." over 28 characters ("It is greater than.", "It is 5 tens 7 ones."). A longer answer wraps to a second line above the first. No answer of the 14 skills needs that: the longest in 280,000 problems is "9 tens 6 ones". Tried with a made-up answer of 26 characters.
- **Tab:** the scene stops the browser's Tab for every widget, open hint or not.
- **Hint panel:** it starts 3 px below the question. Its last line says "H: Next  ENTER: Close", or only "ENTER: Close" with one hint. It does not say "H: Close", because `H` shows the next hint.

### Evidence

- `qa/math-variants.ts` now fails if an open hint covers the question, is higher than its panel or names no key to close, and if the feedback after a miss lacks the right answer. 68 of 69 pairs pass; the other is still the four-line radio question (STORY-0505). With the panel 12 px higher it reports "panel covers the question".
- `qa/math-keys.ts`: PASS, with a held Tab on an open hint, and a check that no Tab reaches the browser. Without the fix it fails in all three ways of sending keys.
- 568,000 hints with their questions: the largest pairs are four lines of question with three of hint, and two with four. Both fit, so no hint text had to change. A five-line question with a three-line hint fits too. Four lines of hint under five of question would be tight.
- `qa/combat-recharge-math.ts`: PASS. Looked at the pictures of all 14 skills again.

## 2026-12-30: Second review: PASS

Reviewed by an agent who did not write the change, with STORY-0505 on top. Scripts: `qa/local/math-review/`.

- **Right answer:** in the pictures of all 69 pairs the feedback says it in words, also "It is greater than."
- **Tab:** never reaches the browser, with and without an open hint.
- **Hint panel:** the whole question is visible in all 69 pictures.
- **Key line:** a child who can't read it still gets out: every key except `H` closes the hint, and so does a click anywhere except on `? HINT`. `H` and `? HINT` go round the hints.
- **Planted faults:** panel 12 px higher, hint too tall, no key to close, no panel background, answer missing when long, wrong answer said, click that does not close, Tab not stopped. `qa/math-variants.ts` or `qa/math-keys.ts` fails for each. For the click it stops with a timeout and prints no report.
- **Keys and mouse again:** 675 answers from random keys, with hints opened and closed by all kinds of keys, held too: none wrong. Clicks on all six widgets never go through the panel. `qa/combat-recharge-math.ts`: PASS.
