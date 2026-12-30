# STORY-0548: skill-tree-screen

## Description

Asked for and approved by the user, who wants to see their child's progress. This is ours, not upstream's.

A **SKILLS** line in the pause menu opens a map of his math skills, for you to look at. It only shows progress. It never changes which problems he gets.

## What you see

- Each skill is a small box, with lines from the skills it builds on. Easy ones are on the left and harder ones on the right.
- **Complete** (filled, with a tick): he has passed it, which today means about two right answers in a row.
- **Complete, being refreshed** (tick, different border): passed before, but missed lately. It would be misleading to show these as simply done.
- **Working on** (bright border): open now and not passed yet, including open skills he hasn't been asked yet.
- **Ahead** (grey): something before it isn't passed yet.
- A count at the top, such as "12 of 20 complete".
- Arrow keys move between boxes, and the view scrolls. The bottom shows the chosen skill's plain name, its state, an example such as "8 + 7 = ?", and for a skill ahead, what it waits for.
- Escape goes back to the pause menu.

## How it is built

1. Add a short plain name and a fixed example to every skill, next to its definition. A skill without them won't compile, so new ones can't be forgotten.
2. Add one read-only function to `src/game/skilltree.ts` that gives each skill's state. It uses the same rule that picks problems, so the screen and the game can't disagree.
3. Work out each box's place from the prerequisites, so new second grade skills appear by themselves.
4. Add `SkillTreeScene`, using the window and key helpers from the new menus, and the line in `PauseMenuScene`.

## Checks

- Unit tests for each state, a new game, old saves, and layout with today's 20 skills and all 36 planned.
- In the browser with real keys: no overlapping or cut-off text in the smallest window, and opening the screen changes nothing in the save.
- Review by an agent that didn't build it, as for the other stories.

## Left out for now

- Right and wrong counts, dates and history. The save only keeps the current level of each skill, so these need new data.
- Choosing which skill to practise, rewards, and skills that are planned but not built.

## Decided

- The line is in the pause menu, not in Options.
- The five kindergarten skills in the game are shown. No new ones are added.

Depends on: STORY-0250 (popup helpers, pause menu), STORY-0526 (the first grade 2 skill)
Touches: src/game/skilltree.ts, src/game/data/skills/, src/game/scenes/PauseMenuScene.ts, src/game/main.ts

## Acceptance criteria

- [x] SKILLS in the pause menu opens the screen, and Escape returns to the same line.
- [x] Every registered skill is shown once, with the right state, plain name and example.
- [x] The states come from the same rule that picks problems.
- [x] Opening and using the screen changes nothing in the session or a save.
- [x] No overlap and no cut-off text in the smallest window, with 20 and with 36 skills. (The plan has 35 skills in scope, not 36.)
- [x] Unit tests cover the states, a new game, old saves and the layout.
- [x] Format, lint, tsc and all tests pass.
