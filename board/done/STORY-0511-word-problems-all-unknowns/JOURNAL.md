# STORY-0511 Journal

## 2026-12-30: Implemented

- `src/game/data/word-problems.ts` tells one story for a situation and two numbers: `makeWordProblem(situation, a, b)` gives the text, the answer, three hints and likely mistakes. It has no range of its own, so other skills can use it.
- 14 things, each with its own verbs and with colors or sizes. Children find, get, pick, bake, lose, use or give away things. Birds, ducks, frogs, fish and sheep come and go in a place. Nobody eats.
- One question per story. Names are repeated, no pronouns. The question always has the noun, and "4 of them" or "5 more" follows a sentence with the noun.
- 1.OA.A.1 tells all 11 situations. An unknown result (add to, take from, total) comes in 12.5% each, the others in 8.3% each.

### Choices

- The bigger number is unknown only with "more", the smaller one only with "fewer". The other way round ("Leo has 3 fewer than Mia. Leo has 9.") is the hardest kind and is not in the story's examples.
- "The rest are blue" is never about 1 thing, so that answer is 2 or more.

### Evidence

- `word-problems.test.ts` goes through every situation, thing and verb, with 1 in each place and totals up to 100: the answer worked out from the text is right, no hint is false, at most five lines of 28 characters, a singular noun after 1 and a plural after other numbers. It lists all pairs of verbs, so a new one shows in review.
- `1-oa-a1.test.ts`: all numbers and answers are 1-20, and the shares of the 11 situations.
- `problems.test.ts` solves 1,000 problems from the shown text. The solver also checks that the question asks for the number that is missing.
- Of four sizes, the right answer holds each rank in 21-32% of the problems, and 15-43% within one situation.
- `qa/math-variants.ts`: 0 faults of 103 for all skills, 22 of them for 1.OA.A.1. `qa/math-keys.ts`: PASS.
- Looked at `qa/screenshots/math-1.OA.A.1-<situation>-numeric-input.png` and `-radio.png`, also with `-hint` and `-wrong`, for all 11 situations, and at every hint of each.
- Read 88 different generated stories, 8 for each situation. "Used 5 apples" sounded wrong and is gone.

### Sample

- Ben had 2 gems. Ben found 12 more. How many gems does Ben have now? (14)
- Leo had 5 apples. Leo picked some more. Now Leo has 9. How many more apples did Leo pick? (4)
- There were some sheep on a hill. 9 more came. Now there are 11. How many sheep were there at first? (2)
- There were 9 fish in a lake. 1 of them swam away. How many fish are there now? (8)
- Leo had 17 flowers. Leo gave away some of them. Now Leo has 4. How many flowers did Leo give away? (13)
- Ivy had some marbles. Ivy gave away 12 of them. Now Ivy has 5. How many marbles did Ivy have at first? (17)
- Ana has 16 green apples and 1 red apple. How many apples does Ana have in all? (17)
- There are 12 ducks on a lake. 5 are brown. The rest are white. How many ducks are white? (7)
- Sam has 13 apples. Leo has 11 apples. How many fewer apples does Leo have than Sam? (2)
- Ivy has 1 more shell than Max. Max has 4 shells. How many shells does Ivy have? (5)
- Max has 1 fewer gem than Ana. Ana has 3 gems. How many gems does Max have? (2)

## 2026-12-30: Review passed

- Read 163 generated stories: every situation with every thing and verb. No odd, unkind or unclear story, no wrong plural, and one answer to each question.
- Own solver that reads only the shown text: 20,000 problems, all answers right, one choice right, all numbers 1-20, all hints lead to the answer. Best simple size rule: 29-33% for four choices.
- `qa/math-variants.ts`: 0 faults of 103. `qa/math-keys.ts`: PASS. Looked at the pictures of all 11 situations with hint and wrong answer. Old saves load as on `main`.
- Fixed in review: "Some more came" and "had some shells" could mean 1 thing (3% of the problems). Now "some" is 2 or more, with a test.
- **Is 1.OA.A.1 complete?** Yes for "unknowns in all positions". Table 1 also has a second wording for the bigger and the smaller unknown, and says that it is more difficult. STORY-0535 (grade 2, the same table) now has a criterion for it, and `SKILLTREE.md` says so.
- **Module:** STORY-0512 can use it as it is, with its own hints. STORY-0522 needs a new function for three numbers next to `makeWordProblem`; the things, names and `count()` can be shared.
