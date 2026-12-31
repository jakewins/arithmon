# STORY-0542 Journal

## 2026-12-31: Implemented

A new skill, "Stories about money" (2.MD.C.8), after "Stories to 100" and "Count to 1000".

| Kind | Share | Example |
| --- | --- | --- |
| one_coin | 30% | You have 5 dimes. A dime is 10 cents. How many cents is that? |
| two_coins | 33% | You have 2 dimes and 3 pennies. A dime is 10 cents. A penny is 1 cent. How many cents is that? |
| quarters | 6% | You have 2 quarters and 1 dime. ... |
| dollars_for_both | 11% | A hat costs $12. A ball costs $7. How many dollars for both? |
| dollars_back | 11% | A ball costs $4. You pay with a $20 bill. How many dollars do you get back? |
| cents_back | 9% | A sticker costs 8¢. You pay with 20¢. How many cents do you get back? |

- **The problem says what each coin is worth.** The story had this in the first hint. A child who does not know American coins would then need a hint for each problem, and the name of a coin must never be the difficulty.
- **One skill, not two.** With the worth in the problem, the coins are counting by tens and fives, which he knows. Quarters are rare, and $ and ¢ are never in one problem.
- **Signs:** the first hint of a price problem says "The sign $ means dollars." or "The sign ¢ means cents."
- **Left out:** the example with a price and quarters, because it has two steps.
- The hints for two kinds of coins have at most 3 lines. With 4, the last line touched the line with the keys.

### Checks

- The test makes the answer again from the shown text. Nine faults put into the generator on purpose were all found.
- `qa/math-variants.ts 2.MD.C.8`: 0 of 12 have layout faults. All pictures were looked at (`qa/screenshots/math-2.MD.C.8-*.png`), and also the skill screen.
- A child has not read the stories yet.

## 2026-12-31: Review passed

The checks are in `QA.md`. The generator was not changed.

**Added to the tests:** "Count by tens" for nickels was not found before. In STORY-0540, two older gaps are closed too: "First jump 5" before a sum with 20, and "It lands at" another number than in the picture.
