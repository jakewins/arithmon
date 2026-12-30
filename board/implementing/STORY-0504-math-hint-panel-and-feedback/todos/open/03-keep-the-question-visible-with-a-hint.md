# Todo: Keep the question visible while a hint is open

The panel covers the question. A 6-year-old must remember "12 green stickers and 3 yellow stickers" while reading the hint, and go back and forth. "Cover the ? and think about what number makes both sides equal." talks about something the panel hides. Nothing on the panel says how to close it.

This changes point 1 of "What to build", which asked for a panel over the question. The builder did what the story said.

## Fix

Start the panel below the question, over the widget only. It fits all of today's problems: in 280,000 sampled ones the largest are a four-line question with a three-line hint and a two-line question with a four-line hint. Under a four-line question there are 64 px. If a hint is too long, `qa/math-variants.ts` must report it.

## Done when

- With any hint of the 14 skills open, the whole question is visible, and `qa/math-variants.ts` checks it.
- The panel shows how to close it, for example a small "OK" at the bottom, if there is room.
- Clicks and keys work as now.
