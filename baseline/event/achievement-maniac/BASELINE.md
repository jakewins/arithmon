---
feature: The Achievement Maniac gives his Book of Wishes
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_citypark_house1.tmx
  - mods/tuxemon/db/item/book_wishes.yaml
  - tuxemon/event/actions/set_mission.py
setup:
  map: spyder_citypark_house1 (6,6)
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# The Achievement Maniac gives his Book of Wishes

## Summary

He asks the player for help. YES gives the Book of Wishes, once. The mission that should come with it never arrives.

Output `yes` is what `capture.py yes` prints, and so on.

## Behavior

- **B1** Talking to him; he turns to the player. Five pages, then YES / NO with YES chosen (yes-ask-1.png to yes-ask-5.png):
  1. "I'm the Achievement Maniac! I'm young ... Well, at heart. My body is old and frail."
  2. "All my life, my dream has been to do the things that no one else has done."
  3. "Like ... giving a dog tuxemon to a Cat Girl."
  4. "I wrote down all the things I wanted to do in my Book of Wishes. But it's unfinished ..."
  5. "Do you want to help me? You can do all the challenges that I didn't get around to!"
- **B2** YES sets `maniac_achievements:yes`. "Book of Wishes" appears at once in a box in the middle of the screen
  (yes-1.png), the book is in the bag and `maniac_help` is `yes`. There is no sound and he says nothing (output `yes`).
- **B3** NO sets `maniac_achievements:no`. b sets nothing. Both close the talk without an answer, and the next talk is B1 again
  (outputs `no`, `cancel`).
- **B4** After YES he always says "Huh, nothing new. Well, keep working on it!" (again-ask-1.png). The book is not given again. He
  says the same when the wishes are done: with `got_shammer`, `got_both_fossils` and `catgirl_candy_hastraded` set to
  yes one after another (output `yes`; the variables were set by hand).
- **B5** The book in the bag: "The Achievement Maniac's list of achievements for you to attempt." (bag.png). Choosing it gives
  "Book of Wishes cannot be used here!".
- **B6** **No mission arrives.** After B2 the list of missions is empty and the pause menu has no MISSIONS (output `yes`, "pause menu").

## Looks like a fault upstream

- **The mission never arrives** (B6). `set_mission` only updates missions that the player has already, and nothing gives the first one
  (`baseline/ui/pause-menu`, B14). The screens are in `baseline/ui/missions`.
- **Nothing ever comes of it**: there is no word or reward when the wishes are done (B4). Two more texts exist for him,
  `spyder_citypark_house_maniac4` and `5`, and no event of his house uses them (read).

## Notes

- The book's own text names a list, but the player cannot read it.

## Assets

- `mods/tuxemon/gfx/items/book_wishes.png`

## Reproduce

```bash
for how in yes no cancel; do baseline/tools/run baseline/event/achievement-maniac/capture.py $how; done
```
