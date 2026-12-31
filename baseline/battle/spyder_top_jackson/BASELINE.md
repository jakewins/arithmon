---
feature: The eleven trainers of the mansion
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_mansion.tmx
  - mods/tuxemon/maps/spyder_mansion_basement.tmx
  - mods/tuxemon/maps/spyder_mansion_top.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_mansion, spyder_mansion_basement, spyder_mansion_top
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 70], [nut, 70]], for the losses [[rockitten, 5]]
---

# Jackson and the other trainers of the mansion

## Summary

Eleven trainers who fight when the player steps into their sight. **Lucy, Catholi, Jackson, Ricardo and Gillette can't be avoided**, in that order (`baseline/event/lost-captain` B1).

"Output `win spyder_top_jackson`" is what `capture.py win spyder_top_jackson` prints, and so on.

## Behavior

- **B1** Who, where, with what, and the money for a win (outputs `win`):

  | Trainer      | Stands at    | Sees        | Team                          | Money |
  | ------------ | ------------ | ----------- | ----------------------------- | ----- |
  | **Lucy**     | (16,5) down  | (15..16,7)  | Elofly 15, Budaye 15          | $300  |
  | **Gillette** | (6,8) down   | (8,8..9)    | Djinnbo 22, Ghosteeth 22      | $440  |
  | Lyle         | (1,3) down   | (1,4..6)    | Foofle 20, Shybulb 20         | $400  |
  | **Catholi**  | (13,18) down | (13,19..21) | Foofle 20, Rosarin 24         | $440  |
  | Coralli      | (21,2) down  | (21,3..5)   | Tumbleworm 22, Elofly 22      | $440  |
  | Bobby        | (6,6) down   | (7..9,6)    | Capiti 26                     | $260  |
  | Roger        | (20,15) down | (20,16..19) | Polyrock 22                   | $220  |
  | **Jackson**  | (15,9) down  | (15,10..12) | Viviteel 26                   | $260  |
  | **Ricardo**  | (15,3) down  | (15,6)      | Lapinou 22, Squabbit 22       | $440  |
  | Mickey       | (3,10) right | (4..6,10)   | Gectile 25, Cardiwing 25      | $500  |
  | Russell      | (7,13) left  | (3..6,13)   | AV8R 22, mRmOswitch 22, K9 22 | $660  |

- **B2** Stepping onto such a tile locks the controls. The trainer walks up to the player, turns to them and speaks, then the battle starts. The player keeps looking the way they went. Tried on every tile of every trainer.
- **B3** What they say (jackson-before-1.png, jackson-battle.png, jackson-after-1.png):

  | Trainer  | Before                                                                                                              | After a win                                                      |
  | -------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
  | Lucy     | "Have you ever tried drinking Imperial Tea? Well, I did - and I learned so much!"                                   | "Maybe I should have shared the tea with my tuxemon."            |
  | Gillette | "Ah-ha, finally - a worthy adversary."                                                                              | "I've gotten rusty."                                             |
  | Lyle     | "Arrr, hand over ye money and ye tuxeballs."                                                                        | "Don't be alarmed! I'm not a real pirate, just a fan of piracy." |
  | Catholi  | "The scalpel can cut to save a life or to end it."                                                                  | "There you go, no need to be scared."                            |
  | Coralli  | "I've always loved the thrill of a tuxemon battle."                                                                 | "The comedown from an intense battle is hard."                   |
  | Bobby    | "Do you like tuxemon? / I've been obsessed since I was just eight years old." (one page)                            | "Yep, I've been obsessed with tuxemon for one year."             |
  | Roger    | "Hello. I am a human child."                                                                                        | "Drat, I still have a lot to learn!"                             |
  | Jackson  | "Tuxemon are what you make of them. Weak trainers raise weak tuxemon."                                              | "I got unlucky that time."                                       |
  | Ricardo  | "I used to be just like you, full of enthusiasm but light on talent."                                               | "I see myself in you."                                           |
  | Mickey   | "Do you ever wonder if life is one big illusion, / playing on a screen for someone in another universe?" (one page) | "Well, I'm going to reload."                                     |
  | Russell  | "Have you heard of Botbot? It's the most versatile tuxemon."                                                        | "Just because it is versatile, does not mean it is powerful."    |

- **B4** After a win the text comes at once, and again each time the player speaks to them. Their sight does nothing any more. They stay where they walked to until the player leaves the floor, then they are back at their place. No variable is set but the battle's own (outputs `win`).
- **B5** Lucy, spoken to once after the win: "Hey, give this a try!" / "Mystery Tea" in the middle of the screen. The bag has one `mystery_tea`, `tealucy` is `yes`. After that she says her text from B3 (the last from source, not observed: spyder_mansion.tmx "Post Talk Lucy").
- **B6** Speaking to one of them from beside before the fight does nothing: tried with Lucy from (15,5) and Jackson from (14,9) (outputs `talk` of the maps). The others have no event for it either (from source, not observed).
- **B7** After a loss there are no words. The player wakes at the last place with the same money (outputs `lose` for Jackson; tried also with Gillette, Catholi and Ricardo).
- **B8** Mickey blocks TM: Ubuntu, for good if the fight starts on (4,10) (ubuntu-4.png, against ubuntu-6.png): `baseline/map/spyder_mansion_top` B8 (outputs `ubuntu 4`, `5`, `6`).
- **B9** The tune is `music_jester_theme` again after a win.

## Notes

- The techniques of each monster are in the outputs `win` ("team").
- `capture.py` uses `baseline/tools/trainers.py`, which reads the trainers and their sight from the map's events.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_top_jackson/capture.py"
for n in mansion_lucy mansion_gillette mansion_lyle basement_catholi basement_coralli basement_bobby basement_roger top_ricardo top_mickey top_russell top_jackson; do $R win spyder_$n; done
for n in top_jackson top_ricardo mansion_gillette basement_catholi; do $R lose spyder_$n; done
for x in 4 5 6; do $R ubuntu $x; done
```
