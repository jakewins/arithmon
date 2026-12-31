---
feature: Changing a taste (Zhu)
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo1.yaml
  - tuxemon/event/actions/change_taste.py
  - tuxemon/event/conditions/money_is.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo1
  tile: [16, 10]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: as given to capture.py
---

# Changing a taste

## Summary

For $50 Zhu gives a monster another warm or cold taste, by chance.

"Output `rockitten:20 1000 1 NO`" is what `capture.py rockitten:20 1000 1 NO` prints, and so on.

## Behavior

- **B1** After the first visit: "I have developed a potion that changes a tuxemon's taste." / "Shall I give the Taste-Changer Potion to one of your tuxemon for $50?" YES or NO. NO: nothing more, no money goes, and Zhu asks again next time.
- **B2** YES opens the party. Every monster can be chosen, and B does nothing there (output `rockitten:20 1000 1 YES b a "TASTE WARM"`). Then "TASTE COLD" or "TASTE WARM" (zhu-5.png).
- **B3** The monster gets another taste of that kind, never the one it had, and its stats change at once: 10 percent up for the warm one, 10 percent down for the cold one, in the stat that Zhu names. The other taste stays (output `rockitten:20 1000 4 YES a "TASTE WARM"`: Hearty, Zesty, Salty, Hearty, Zesty). $50 are gone.
- **B4** Which taste, by chance: the five that Zhu names are equally likely, a sixth of each kind (Savory, Bland) comes 0.4 times as often (from source, not observed: `db/taste/taste.yaml`, `change_taste.py`).
- **B5** There is no text and no sound at the end. The player sees the new taste only in the monster's own page.

## Looks like a fault upstream

- **Going back with B at COLD or WARM takes $50, changes nothing, and Zhu never speaks again** (output `rockitten:20 1000 2 YES a b`): `zhu_yn` and `zhu_taste_choice` stay `yes` for good. Recommendation: B there ends the visit without payment, and Zhu can be asked again.
- **The first purchase of the game changes the taste twice**, two frames apart, because "Talk Zhu Cold" or "Talk Zhu Warm" runs again before `which_taste` is cleared. The second change can bring the old taste back, and it did in three runs of three with COLD (outputs `rockitten:20 1000 0`, `1`, `2`, where the last number is the seed): the player paid for nothing. Later purchases change it once. Recommendation: once, always.
- **With less than $50 the game stops with an error** (output `rockitten:20 49 1 YES a a`). `money_is` reads the "500" of the map as the name of a variable, finds none and compares with 0, so its answer is always "enough" (tuxemon/event/conditions/money_is.py). The payment then raises an error that nothing catches. The text that is meant for this: "I'm afraid you don't have enough funds to afford the Taste-Changer Potion." (from source, not observed: "Talk Zhu No Money"). Recommendation: show it and take nothing.
- Nobody says which taste it is now (B5). Recommendation: keep.

## Reproduce

```bash
R="baseline/tools/run baseline/event/dojo-taste/capture.py"
$R rockitten:20,rockat:20 1000 2 YES a a @zhu; $R rockitten:20 1000 4 YES a "TASTE WARM"; $R rockitten:20 1000 4 YES a "TASTE COLD"; $R rockitten:20 1000 1 YES b a "TASTE WARM"; for s in 0 1 2; do $R rockitten:20 1000 $s; done
$R rockitten:20 1000 1 NO; $R rockitten:20 1000 2 YES a b; $R rockitten:20 49 1 YES a a
```
