---
feature: The free tuxeballs in the Scoop
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_scoop.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_scoop
  tile: [5, 10]
  variables: driver default
  money: 500
---

# The capture lesson

## Summary

On the way into the shop the shopkeeper offers five free tuxeballs, with or without an explanation. "Output `yes 5`" answers YES on the column x=5.

## Behavior

- **B1** It starts on any tile of the row y=8, once. From the door every way crosses that row. Tried at x=1, 5 and 9.
- **B2** The player is stopped. The shopkeeper turns down: "Welcome customer. Today, we're promoting Tuxeballs. Do you know what those are?", with YES and NO, the mark on YES
  (yes-ask-1.png, choice.png).
- **B3** YES: "Okay, well here's five as a free sample." / "If you have any questions about how Tuxeballs work, just ask my assistant!" / "Tuxeball", alone in the middle of the
  screen (yes-1.png to yes-3.png).
- **B4** NO (no-1.png to no-5.png): "Let my assistant introduce you."; the assistant walks from (7,7) to the player, and they look at each other; "Tuxeballs allow you to capture tuxemon and keep them as
  servants." / "They're most effective when used on injured and low-level tuxemon. Select them during battle from your Item menu." / "Thank you for listening. Here's five Tuxeballs as a free
  sample." / "Tuxeball".
- **B5** Both give 5 tuxeballs, for nothing. No sound, no other music.
- **B6** `visitcottonmart` is `yes`, and the lesson never comes again. The assistant then says the words of `baseline/map/spyder_cotton_scoop` B4.
- **B7** After NO the assistant stays beside the player, and is back at (7,7) on the next visit (read).

## Every branch

Receive capture device B1, B2; Devices, no explain B3; Devices, explain B4.

## Looks like a fault upstream

- **B at the question loses the gift.** The menu closes, nothing is said, `visitcottonmart` is `yes` all the same, and the five tuxeballs never come (output `cancel 5`). A port should not
  let the question be closed, or take B for NO.

## Assets

- Item `tuxeball`.

## Reproduce

```bash
for s in "yes 5" "no 5" "yes 1" "no 9" "cancel 5"; do baseline/tools/run baseline/event/capture-lesson/capture.py $s; done
```
