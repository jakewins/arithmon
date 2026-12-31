---
feature: Bringing back a technique (Xiang)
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
  tile: [19, 10]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: [as given to capture.py, [nut, 10]]
---

# Bringing back a technique

## Summary

For $200 a monster forgets one technique and learns one that it could have learned by its level.

"Output `nut:2 1000 1 YES a a a`" is what `capture.py nut:2 1000 1 YES a a a` prints, and so on.

## Behavior

- **B1** After the first visit: "I have developed a potion that allows a tuxemon to re-learn a technique that it has forgotten." / "Shall I give the Re-Learner Potion to one of your tuxemon for $200?" / "Be cautious, young trainer, for the Re-Learner Potion is potent and may have unintended consequences on tuxemon that have not learned many techniques yet." / "I advise using it only on those who have reached a high level of mastery." YES or NO. NO: nothing more, no money goes.
- **B2** YES opens the party. Every monster can be chosen, and B does nothing there (output `nut:2:bullet,static_field 1000 1 YES b a a a`).
- **B3** A list of the techniques that the monster has (xiang-7.png). **The one that is chosen is forgotten**, also when the monster has fewer than four. The list has no headline that says so.
- **B4** Then a list of all techniques of its own up to its level that it doesn't have now, with the one just forgotten among them (xiang-8.png). The chosen one goes to the last place. Rockitten 20 with Boulder, Mudslide, Assault, Thunderball: gives up Boulder, may choose Ram, Boulder, Struggle.
- **B5** "The Re-Learner Potion has taken effect, your tuxemon's forgotten technique has been restored." $200 are gone, also when the same technique was chosen again (output `rockitten:20 1000 1 YES a a down a`).
- **B6** If the monster lacks nothing: no list, no payment, and "Unfortunately, the Re-Learner Potion had an unexpected side effect, and your tuxemon has now forgotten one of its current techniques." It has forgotten nothing (output `nut:2:struggle,bullet,static_field 1000 1 YES a`). Almost every monster lacks Struggle, so this is rare.
- **B7** If only one technique is left to learn, it is learned without a list (from source, not observed: `dojo_method.py` `get_tech`; after forgetting there are always two unless B6 holds).

## Looks like a fault upstream

- **Going back with B in the second list loses the technique**: nothing is learned, $200 are gone, and the text says that it worked (output `rockitten:20 1000 1 YES a a b`: three techniques left). **With one technique the monster has none left** (output `nut:2:bullet 1000 1 YES a a b`). Recommendation: B there gives the technique back and costs nothing.
- **Going back with B in the first list costs $200 for nothing**, with the same text (output `rockitten:20 1000 1 YES a b`). Recommendation: no payment, no text.
- **With less than $200 the game stops with an error**, after the technique was exchanged (output `rockitten:20 199 1 YES a a a`). `money_is` reads the "500" of the map as the name of a variable, finds none and compares with 0, so its answer is always "enough" (tuxemon/event/conditions/money_is.py). The payment then raises an error that nothing catches. The text that is meant for this: "Not enough to cover the cost of the Re-Learner Potion." (from source, not observed: "Talk Xiang No Money"). Recommendation: show it and take nothing.
- **The text of B6 is untrue.** Recommendation: keep upstream's text out, and say nothing, or show it to the user for a better one.

## Reproduce

```bash
R="baseline/tools/run baseline/event/dojo-relearn/capture.py"
$R rockitten:20 1000 1 YES a a a a @xiang; $R rockitten:20 1000 1 YES a a down a; $R nut:2 1000 1 YES a a a; $R nut:4 1000 2 YES a a a; $R nut:2:bullet,static_field 1000 1 YES b a a a
$R rockitten:20 1000 1 NO; $R rockitten:20 1000 1 YES a b; $R rockitten:20 1000 1 YES a a b; $R nut:2:bullet 1000 1 YES a a b; $R nut:2:struggle,bullet,static_field 1000 1 YES a; $R rockitten:20 199 1 YES a a a
```
