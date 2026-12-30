# QA: The scoop in Paper Town and its first scene

**Verdict: PASS**

- Baseline: baseline/map/spyder_paper_scoop, baseline/event/scoop-queue, baseline/ui/name-entry, baseline/ui/choose-monster
- Our commit: STORY-0252, rebased on main 2d0c317
- QA by: the reviewer agent, who did not write the change

Checks marked (before) ran on main 1265cc1, before STORY-0235 landed.

| Check | Result | Evidence |
|-------|--------|----------|
| New Game to the bedroom, real keys, each of the five monsters | pass | tapped, mashed, SPACE held, and with hangs of 150 to 500 ms (before); again on 2d0c317 with hangs and mashed. The wanted name and monster each time, the player is free at (3,4) |
| NO first, and the cancel key at YES/NO | pass | cancel opens the question again. `billie_choice` keeps the first pick (scoop-queue B11 to B13) |
| Random keys, 23 different ones, on the production build (before) | pass | 5 runs: 3 to the end, 1 still in the name entry after 150 s, 1 in another campaign, see Found |
| Slow line, production build, 60 KB/s and 400 ms | pass | tapped and mashed to the end |
| Name entry: every letter, 23 keys that are no letters, 15 letters, empty, held keys (before) | pass | nothing opens or closes by a stray key. Held BACKSPACE takes one letter, as upstream |
| scoop-queue B1 to B7, B14 to B20 (before) | pass | own log of each tile and facing next to the output of `capture.py`: same tiles, order and waits |
| choose-monster B4 to B9, B12 (before) | pass | 12 moves in each direction. Seven keys close the page, the choice stays on its name, the journal stays empty. SPACE held on Pick does not answer YES |
| Both screens against upstream at 1280x720 (before) | pass | name entry 0.04 %, five monsters 0.02 %, last pick 0.02 % of the pixels. YES/NO by eye: qa/sure-upstream-left.png |
| Both screens in other windows (before) | pass | 390x844, 844x390, 1024x600, 1920x1080, and a change of size: qa/name-entry-phone.png |
| The five info pages (before) | pass | no text over other text or a border, by eye: qa/info-pages.png |
| Dante in all six states (before) | pass | texts, order and variables; two pages by eye: qa/dante-upstream-left.png |
| Paths | pass | 4380 random walks on 73 maps, the same as upstream's algorithm in Python 3.13 |
| Walks of other scenes (before) | pass | `Stop!` and the first monster in Paper Town turn on the same tiles as upstream. Both flashbacks tapped and mashed |
| Name in dialog, save and load (before) | pass | 15 letters. Old saves keep their name. A save inside the scene starts it again. New Game gives Red |
| Checked-in scripts | pass | 17 (before), with campaign-intro-playthrough, bins, blockers, daycare, rival, manor and draw-order. 7 of them again on 2d0c317 |

## Walkability

`npx tsx qa/walkability.ts baseline/map/spyder_paper_scoop --live 24` exits 1 for one difference, Dante's place. The
coordinator accepted that until STORY-0245 lands. No step differs.

## Found

- **A name of only spaces is possible**, as upstream. Here it is easier, because SPACE also confirms: a letter,
  BACKSPACE and SPACE give a name that nobody can see.
- After typing a name, ENTER adds the letter at the arrow, as upstream, and SPACE adds a space that is not visible.
  Only END closes the screen.
- ENTER confirms names, choices and purchases, but does not turn the page of a dialog. Upstream's RETURN does. Not new.
- The first menu offers two campaigns that are not finished. Not new.

## Deliberate differences

As in the journal.

## Not checked

- Real phones and touch. There is no way to use either screen without a keyboard.
- The name in the text of a battle.
- That the shopkeeper cannot be reached, the 22 places that react, and the sound of the name entry: the builder's results.
