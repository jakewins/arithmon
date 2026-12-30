---
feature: The hacker presents Tuxepedia
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_cafe.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_cafe
  tile: [8, 11]
  variables: spokencottonhacker, spokenmomcotton yes
  party: driver default
---

# The talk in the café

## Summary

Speaking to the hacker for the first time starts the talk, gives the Tuxepedia app and opens the way to Route 2. "Output `10 5 up`" speaks from (10,5), facing up.

## Behavior

- **B1** It starts by A on the hacker at (10,4), from any side, not by walking in.
- **B2** The order, with the pages (talk-1.png to talk-10.png):

  | Page | Who moves before it | Text |
  |---|---|---|
  | 1 | | "Good to see you. You're just in time." |
  | 2 | the hacker walks to (7,3), looks down | "Ahem." |
  | 3 | the player walks to (7,5), looks up; Lotus, Cayden, Wilford, Juliana and Hillary look up | "Currently, the only reliable information about tuxemon is from the expensive and incomplete Encyclopaedia Tuxemon!" |
  | 4 | | "That's not cool; information should be freely available. That's why we're introducing Tuxepedia." |
  | 5 | | "It's open source, it's free, it's available for everyone to read, write and edit. How cool is that?" |
  | 6 | | "You can open Tuxepedia from the menu." |
  | 7 | | "All it takes to add information is for you to catch that particular tuxemon. It's so cool." |
  | 8 | the screen fades out and in; `visitedcottoncafe` is `yes`; the player gets `app_tuxepedia` | "Tuxepedia App", alone in the middle of the screen |
  | 9 | the hacker walks to (6,5), looks right; the player looks left | "It's so cool that you came. There's still so many tuxemon to be added - over a hundred, I think." |
  | 10 | | "You could really get into it, and make a difference to the world." |

- **B3** Then the player is free on (7,5), and the barmaid walks from (2,3) to (0,4) and looks down.
- **B4** There is no choice, no sound and no other music. Cayden goes on wandering meanwhile.
- **B5** The hacker stays at (6,5) and the others look up until the player leaves. On the next visit all are at their places, the barmaid at (0,4).
- **B6** Talking to the hacker again gives the words of `baseline/map/spyder_cotton_cafe` B5, and nothing is given twice.

## Every branch

Event "First Visit to Cotton Cafe": B1 to B6.

## Notes

- What the app shows belongs to the story of Tuxepedia.

## Assets

- Item `app_tuxepedia`.

## Reproduce

```bash
for s in "10 5 up" "9 4 right" "11 4 left"; do baseline/tools/run baseline/event/cafe-talk/capture.py $s; done
```
