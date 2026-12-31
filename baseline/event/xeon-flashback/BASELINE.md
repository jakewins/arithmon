---
feature: Dr. Elara's flashback: the presentation of Xeon
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_bottom.tmx
  - mods/tuxemon/maps/spyder_flower_house2.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_bottom
  tile: [5, 11]
  facing: left
  variables: driver default (`POST_INTRO`), with `dojothrimonster:yes`
  party: [[rockitten, 60]]
---

# Dr. Elara's flashback: the presentation of Xeon

## Summary

Dr. Elara in the hall of Nimrod asks if the player wants to hear how Xeon was presented. The scene plays in the same hall, with the player standing by. It isn't needed for the story.

"Output `yes`" is what `capture.py yes` prints, and so on.

## Behavior

- **B1** Elara, spoken to: "I was just thinking about Xeon's creation. I have to admit, I'm still trying to process everything that's happened." / "I would have never imagined that the real reason behind Xeon's financial support was to use him for..." / "other purposes. I'm deeply disappointed, to say the least. Would you like to hear the story of how Xeon was officially presented?" Then "NO" or "YES", in this order (question.png).
- **B2** YES: the picture is tinted brown (scene-1.png), "I was exactly in that spot when I first presented Xeon to the world." The camera goes to (9,8). Elara walks there, facing up; Zircon comes from below to (10,7), Argon to (8,7); Xeon comes from (9,3) down to (9,7) (scene-2.png, scene-5.png, scene-11.png). 19 more pages, from "Dr. Elara: Ladies and gentlemen, I present to you: Xeon, a name that reflects the artificial yet distinct nature of this being." to "I'm excited to see where this technology takes us." Argon's are at the bottom left, Zircon's at the bottom right.
  Argon and Zircon leave downwards, Xeon upwards, Elara goes back to (4,11).
- **B3** Then the tint is gone, **the camera is back on the player**, who is free, and `xeon_creation` is `done`. About 70 seconds, with each page read at once. It ends the same from all four sides of Elara (outputs `yes 4,10`, `yes 3,11`, `yes 4,12`); Elara walks round the player.
- **B4** Spoken to after it: "I'm sorry you had to see that. It's hard for me to believe that my creation has been used for such... nefarious purposes." / "I can only hope that one day, Xeon will be able to fulfill his true potential, free from the influence of those who seek to exploit him."
- **B5** NO: nothing is said, `xeon_creation` is `no`. From then on: "I understand. It's not an easy story to hear. I just wish things had turned out differently." **There is no second chance** (output `no`). See the faults.
- **B6** B at the question closes it and sets nothing: Elara asks again the next time (output `back`).
- **B7** The soldier Pip in spyder_flower_house2 at (4,5), after `xeon_creation:done`: "You met Dr. Elara? Damn it..." / "Xeon isn't just a machine; it's a threat that could haunt us all." / "I need to visit some old friends." `soldier_on_mission` is `on`; Pip stays until the player leaves the house, and is gone on the next visit (output `soldier`).

## Looks like a fault upstream

- **NO is for good** (B5), and NO is the first of the two, under the cursor: a child who presses A through the text never sees the scene, and Pip never goes. Recommendation: Elara asks again each time until the scene was seen. Nothing hangs on it, so it can also stay as upstream.

## Notes

- **For the user**: Pip says "Damn it...".

## Reproduce

```bash
R="baseline/tools/run baseline/event/xeon-flashback/capture.py"
$R yes; $R yes 4,10; $R yes 3,11; $R yes 4,12; $R no; $R back; $R soldier
```
