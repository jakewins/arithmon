---
feature: Mom gives the Nu Phone
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_cafe (8,10), or spyder_cotton_town (29,17)
  variables: spokencottonhacker yes
  party: driver default
---

# Mom and the phone

## Summary

Mom meets the player before the café and gives the phone with two apps. "Output `street`" is what `capture.py street` prints.

## Behavior

- **B1** It starts on (31,17), the tile before the café's door. Whoever wants to go in or comes out stands on it, so it comes before the first visit to the café
  (output `street`); it would come on the way out too (output `door`).
- **B2** The player is locked. Mom (`spyder_papertown_mom`) appears at (22,18) and walks right to (31,18). They look at each other, player down, Mom up.
- **B3** Pages (mom-1.png to mom-9.png):
  1. "Well hello stranger! What are you doing going into a Cafe?"
  2. "You know caffeine is bad for you. I'm kidding!"
  3. "You're a grown up of 12 years old, you can do whatever you like! ... No alcohol ...."
  4. "But you should call home more often. I want someone to tell about my inventions."
  5. "... Oh, I forget, you haven't got a phone yet. Here's one I invented. I call it the Nu Phone!"
  6. "You can install all sorts of apps on it. It already has the Map App, so you'll never get lost!"
  7. "Nu Phone", 8. "Bank App", 9. "Map App", each alone in a box in the middle of the screen
- **B4** The player has `nu_phone`, `app_banking` and `app_map`, one each. Each is given just before its page.
- **B5** Mom walks back to (22,18) and is gone. `spokenmomcotton` is `yes`. Cotton Town and Paper Town are marked as visited for the map app (`add_tracker`).
- **B6** No choice, no sound, no other music.
- **B7** On the tile again: nothing.
- **B8** With any one of the three items in the bag the scene never comes, and `spokenmomcotton` stays unset (output `have`, with the phone).
- **B9** After the last page the player is free while Mom walks away: the menu opens, and the café's door works. Whoever goes in has the three items, but
  `spokenmomcotton` stays unset. The scene does not come again (output `leave`).

## Every branch

Event "Nu Phone Mom": B1 to B9.

## Looks like a fault upstream

- The controls are given back when Mom has arrived (`unlock_controls` before the talk). While she walks away at the end the player is not locked, so
  `spokenmomcotton` can stay unset for good (B9). No other event reads it.

## Notes

- What the phone does belongs to STORY-0265.

## Assets

- Sprite of `spyder_papertown_mom`.

## Reproduce

```bash
for s in door street have leave; do baseline/tools/run baseline/event/mom-and-the-phone/capture.py $s; done
```
