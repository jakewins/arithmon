# QA: New game and bedroom

**Verdict: PASS**

- Baseline: baseline/event/new-game, baseline/event/bedroom-advert, baseline/map/spyder_bedroom
- Our commit: STORY-0251, rebased on `main` 00a0dc3 (small maps in the middle, characters that move, the capture lesson)
- QA by: the reviewer agent, who did not write the change

Real keys in headless Chromium. "Hangs" are stops of 150 to 500 ms, about one each 0.8 s. New games, failed loads, ENTER in
menus and the tune ran before the rebase. After it: the scripts below, the bedroom's walkability, a whiteout into the bedroom,
the bed, ENTER with a second key in one hang, and the pictures.

| Fact                          | Result      | Evidence                                                                                                     |
| ----------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------ |
| new-game B1 tune              | pass        | `music_main_theme` on the title and through the questions. The screen itself is STORY-0250                   |
| new-game B2, B3 questions     | pass        | qa/new-game.png                                                                                              |
| new-game B4 cancel            | pass        | ESC, X and BACKSPACE at both questions: the same question comes back                                         |
| new-game B5 looks             | pass        | all six give upstream's sprite name                                                                          |
| new-game B6 on the map        | not checked | pixels: the builder compared them. In battle: moved to STORY-0408                                            |
| new-game B7 background        | pass        | the room is in no drawn frame, in seven new games                                                            |
| new-game B8 start             | pass        | Red, 500 money, no monsters, no items                                                                        |
| bedroom-advert B1 to B4, B7   | pass        | NO first, YES and NO, cancel asks again, scoop (4,8) facing right, `music_home` then `music_cathedral_theme` |
| bedroom-advert B5, B6, B8, B9 | pass        | NO shows all pages one by one and ends in the scoop. The texts of each page were not compared again          |
| spyder_bedroom B2             | pass        | `qa/walkability.ts --live 24`: no differences                                                                |
| spyder_bedroom B6 to B9       | pass        | the bed heals after the text                                                                                 |
| spyder_bedroom B10 to B14     | not checked | the computer is STORY-0248                                                                                   |

## New Game

| Keys                | Look, answer                       |
| ------------------- | ---------------------------------- |
| tapped, with cancel | black male, NO                     |
| ENTER only          | white male, YES                    |
| mashed              | black female, NO; white female YES |
| held                | nonbinary, NO                      |
| with hangs          | whatever, NO; black male, YES      |

All end in the scoop at (4,8), in the spyder campaign. No page was skipped, and the stored saves did not change.

Edited saves of Xero and Waves of Chaos load, in Paper Town, in the bedroom and on their own first maps. On Waves of Chaos' own
map a text is open after the load, as its story has it. An old save with 3 potions and 5 tuxeballs keeps them.

## Map does not load

The bedroom and the scoop were blocked during a new game (qa/map-does-not-load.png). "Try again" fails again while blocked and works
afterwards, with the background still there. "Title screen" is offered before the bedroom only, and keeps the saves. After a reload
and a load, nothing of the background is left.

## ENTER

One press is one action: sign, shop, bed, pause menu, wild battle, and the whole first fight, won and lost, with hangs. Held down
it counts once. ENTER on "Close" with another key in the same hang does not read the sign behind. In the shop each press buys one
item without asking, as before.

## Tune

After the first key it plays, one source at a time: title, list of saves and back, load, reload, new game. With the music off or at 0
its volume is 0, on the title too. The line in CREDITS.md has the same author, work and licence as the other tunes of the JRPG Collection.

## An empty bag

- **First tuxeballs:** five from the shopkeeper of Cotton Town's Scoop, in upstream and in ours. Before that nobody gives or
  sells one. Walked from Paper Town in ours: the five come, with YES and with NO, and the shop sells potions ($20) and tuxeballs ($50).
- **First potions:** that shop. The first free ones upstream are in the City Park.
- **Battle and bag:** ITEM is grey, as upstream, and the cursor goes past it (qa/battle-empty-bag.png). The empty bag opens and closes.
- **First loss:** Billie heals the party on the spot, won or lost. On Route 1 the player wakes at (3,4) in the bedroom, healed,
  with nothing lost. The bed heals too.

## Found

- ESC, X or BACKSPACE at the shopkeeper's question lost the five tuxeballs for good. Corrected on `main` in 00a0dc3: played with ESC,
  it asks again and the five come.
- The City Park gives none of upstream's five item boxes (two potions, a restoration, two tuxeballs): STORY-0272.
- `qa/spyder-downstairs-test.ts` can fail or hang now that Mom moves: once in the last six runs, with "Mom is not on the map". It
  looks as if the script's walk to Mom crosses the exit at (4,6) and leaves the house. It is a fault of the script: with keys the talk works.

## Repeated scripts

campaign-intro-playthrough, shop-purchase, paper-town-bins, bedroom-intro, character-creation, title-screen and lost-battles (wild, bjorn)
pass. spyder-downstairs passes, but not each time: see above.

## The opening after the merge

Played on `main` 61d9fa9 with this story: four new games up to the scoop, and one from the title to the talk with Dante, with the
name, the choice of a monster, Mom and Paper Town (keys for all answers and texts, the debug command for the longer walks).

- The picture covers the centred room. Points on the whole width and the upper two thirds of 625 drawn frames were read: only the background and
  the advert's own pictures are there.
- Dante wanders in the scoop, stands still when the player looks, and talks. The player can walk on (qa/opening-after-the-merge.png).

## Deliberate differences

- No question about the campaign, no name that starts with a space, and the gender is stored.

## Not checked

- A real save from Xero or Waves of Chaos: only edited ones.
- Sound by ear, a touch screen, and other browsers.
