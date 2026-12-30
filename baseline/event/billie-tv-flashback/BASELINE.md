---
feature: The TV in Billie's house and its flashback
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_rival_downstairs.yaml
  - mods/tuxemon/maps/spyder.yaml
setup:
  map: spyder_paper_rival_downstairs
  tile: [4, 8]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# The TV and its flashback

## Summary

The TV offers a recorded match, and Billie is seen watching it. It offers it each time. The scene itself is in
`baseline/mechanic/flashback` B11 to B13 and B19. This adds the texts, the answers and what is left.

## Behavior

"Output" is what `capture.py no|cancel|yes [hour]` prints.

- **B1** From (4,8) or (5,8) facing up, or (6,7) facing left, the TV says "A group of schoolboys stranded on a
  deserted island, and of their struggles to overcome adversity." and "Watch something else? A recorded episode of
  Tuxemon League is available.", then NO and YES, with NO chosen (tv-1.png, tv-2.png, question.png).
- **B2** YES plays the scene. Its nine pages (output yes):
  1. "Reporter: Wow, what a clash! Crimson's Agnigon is really putting the pressure on Sapphire's Fribbit!"
  2. "Look at that! Agnigon unleashed a devastating Breathe Fire!"
  3. "Billie: Overrated. Agnigon's moves are predictable. Any decent trainer could see that coming."
  4. "Reporter: Fribbit is taking a beating! But look at that! Fribbit counters with a powerful Ice Storm! It's a
     direct hit!"
  5. "Billie: Ice Storm? Weak."
  6. "Reporter: This is getting intense! Agnigon is down! Fribbit wins! What a stunning upset!"
  7. "Billie: Amateur. Agnigon should have used Supernova. A direct hit would have ended the fight in seconds."
  8. "Reporter: This was an incredible display of skill and strategy from Sapphire."
  9. "Billie: Skill? Luck. Any decent trainer could have predicted Agnigon's downfall."
- **B3** Afterwards the player is at (6,8), facing left, also after watching from (4,8). `billie_tv` is cleared and
  `flashback` is `off` (output yes, "after yes").
- **B4** The TV asks again at the next press, after YES, NO and cancel. A second YES plays the same nine pages
  (output "second YES", "asked again").
- **B5** NO sets `billie_tv` to `no`, cancel leaves it unset. In both the player can walk at once (output no,
  cancel).
- **B6** The music stays `music_home`, and there is no sound effect (output "music", "sounds").

## Looks like a fault upstream

- **B7** NO and cancel leave `flashback` at `on`. The events of night and day in maps/spyder.yaml wait while it is `on`,
  so outside it no longer gets dark: at 22:00 Paper Town has no tint after a NO (night-after-no.png), and the tint
  0:0:128:128 is back as soon as `flashback` is `off` (night.png; output of `no 22`). In play it lasts until the
  player watches a flashback to the end: this one, the package, or a later one of the campaign (`grep -rn "flashback:off"
  mods/tuxemon/maps/spyder*`, from source, not observed).

## Reproduce

```bash
C="baseline/tools/run baseline/event/billie-tv-flashback/capture.py"
$C no; $C cancel; $C yes; $C no 22
```
