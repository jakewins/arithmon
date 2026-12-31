---
feature: Undoing a morph (Fu's two students)
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo1.yaml
  - tuxemon/event/actions/dojo_method.py
  - tuxemon/event/conditions/money_is.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo1
  tile: [6, 10]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: as given to capture.py
---

# Undoing a morph

## Summary

For $500 a student turns a monster back into the form before. Student 1 at (1,7) takes monsters that have morphed twice, student 2 at (4,5) those that have morphed once.

"Output `2 rockat:20 1000 NO`" is what `capture.py 2 rockat:20 1000 NO` prints, and so on.

## Behavior

- **B1** Fu, after the first visit, tells whom to ask: "I have developed a potion that reverts a tuxemon back to its base form." and then (outputs `fu ...`):

  | In the party            | Text                                                                                                                                                                                                  |
  | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | nobody that has morphed | "I'm sorry, but I see you don't have any tuxemon that have evolved yet. This potion won't be of much use to you at the moment."                                                                       |
  | morphed once            | "Ah, I see you have a tuxemon that has reached its first evolution. Ask my student, if you're interested in the Button Potion." / "He's been studying the art of reversal."                           |
  | morphed twice           | "Impressive, you have a tuxemon that has reached its second evolution. Ask my student, if you're interested in the Button Potion." / "She's been researching the intricacies of advanced evolutions." |
  | both                    | "Feel free to ask my students, if you're interested in the Button Potion." / "Either of them might be prepared to apply it, depending on their current research."                                     |

- **B2** With no fitting monster. Student 1: "Do you have a tuxemon that has evolved twice?" / "Return when you do, and I can guide it back to its intermediate stage." Student 2: "Do you have a tuxemon that has evolved once?" / "Come back when it has, and I can restore it to its original form."
- **B3** With a fitting monster. Student 1: "I can return a monster in its second stage to its intermediary form." / "The insights from reversing evolution are invaluable to my research." Student 2: "I can return a monster in its first stage to its original form." / "A small price to pay for the knowledge that will be gained." / "To reverse the morphing process, it has its uses."
  Both go on: "You're interested in using the Button Potion on one of your tuxemon?" / "That'll be $500, if you're willing to part with it." YES or NO.
- **B4** NO, or going back with B: nothing more is said, no money goes, and the student can be asked again (outputs `2 rockat:20 1000 NO`, `... b`).
- **B5** YES opens the party. Only fitting monsters can be chosen (first-7.png: Rockitten and Jemuar are off, Rockat is on). Then a list of the form before, always with one entry (first-9.png). B does nothing in that list: whoever has chosen a monster has to go through with it (output `1 jemuar:36 1000 YES a b`).
- **B6** The monster has the form before, with **the same level and the same techniques**; only its stats are those of the other form. A sound (`sound_confirm`), no text. $500 are gone (outputs `2 rockitten:10,rockat:20,jemuar:36 1000 YES down a a`, `1 rockat:20,jemuar:36 1000 YES a Rockat`). A Jemuar 36 becomes a Rockat 36.
- **B7** At its next level-up the monster asks to morph again (again.png, output `2 rockat:30 500 YES a a @then`).
- **B8** Going back in the party menu: "I'm ready to assist you, but please, choose the tuxemon that will undergo the reversal process." No money is lost: it is taken and given back (outputs `1 jemuar:36 1000 YES b`, `2 rockat:20 1000 YES b`). With exactly $500 it works (output `2 rockat:20 500 YES a a`).

## Looks like a fault upstream

- **With less than $500 the game stops with an error** (outputs `2 rockat:20 499`, `1 jemuar:36 499`): the student offers the potion, the monster is chosen, and `modify_money` raises "Cannot remove 500 money: only 499 available". `money_is` reads the "500" of the map as the name of a variable, finds none and compares with 0, so its answer is always "enough" (tuxemon/event/conditions/money_is.py). The payment then raises an error that nothing catches.
  The text that is meant for this never comes: "I see. Well, if you're not interested or can't afford it, I won't pressure you. The Button Potion is a rare and valuable item, after all." / "Maybe another time, then?", after "You're interested ..." and "That'll be ..." (from source, not observed: "Talk Student1 No Money", "Talk Student2 No Money").
  Recommendation: show that text and take nothing.
- **Nobody says what happened.** Recommendation: keep.
- B7 can make the $500 useless at the next level. Recommendation: keep, the player can say NO.

## Reproduce

```bash
R="baseline/tools/run baseline/event/dojo-undo-morph/capture.py"
$R 2 rockitten:10,rockat:20,jemuar:36 1000 YES down a a @first; $R 1 rockat:20,jemuar:36 1000 YES a Rockat; $R 1 jemuar:36 1000 YES a b; $R 2 rockat:20 500 YES a a; $R 2 rockat:30 500 YES a a @then
$R 2 rockat:20 1000 NO; $R 2 rockat:20 1000 b; $R 2 rockat:20 1000 YES b; $R 1 jemuar:36 1000 YES b; $R 2 rockat:20 499; $R 1 jemuar:36 499; $R 1 rockat:20 499
$R fu rockitten:10 0; $R fu rockat:20 0; $R fu jemuar:36 0; $R fu jemuar:36,rockat:20 0
```
