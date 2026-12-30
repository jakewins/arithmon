---
feature: The question about the intro, and what each answer does
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_bedroom.yaml
setup:
  map: the title screen, then a new game
  scale: 5
---

# The question about the intro

## Summary

"Do you want to skip the intro?" YES goes to the scoop. NO shows the advert first and then goes to the same
place. The pictures of the advert are in `baseline/event/spyder_intro`; this adds the question, the keys, the
music and the way out.

## Behavior

"Output" is what `capture.py yes|no|cancel` prints.

- **B1** The question comes by itself when the bedroom opens. It covers the room (`baseline/event/new-game` B7).
  Arrow keys, cancel and menu do nothing to it (output "after down, cancel and menu").
- **B2** After the confirm key the text goes and a choice menu opens: NO, YES, with NO chosen (menu.png).
- **B3** The cancel key closes the menu and leaves `question_intro` unset, so the question comes again from its
  text (output cancel).
- **B4** YES sets `question_intro` and `spyder_intro` to `yes` and leads to `spyder_paper_scoop`, (4,8), facing
  right (output yes).
- **B5** NO sets `question_intro` to `no` and starts the advert, 18 pages (output no):

  | Pages | Picture | Text |
  |---|---|---|
  | 1 | CEO | "Hello, I am the CEO of Omnichannel. We run the newspapers, TV channels and radio stations for this region." |
  | 2 | CEO | "It is my duty to inform you." |
  | 3 | `spyder_tumble` | "Tuxemon are the animals that inhabit this world." |
  | 4 | `spyder_tumble` | "They love to be captured so their masters can battle them for fun and profit." |
  | 5 | `spyder_tumble` | "The strongest win, just like in the world of business." |
  | 6 | `spyder_tumble` | "Most monsters are found in the wild. They morph into more advanced forms when they gain experience." |
  | 7 | `spyder_tumble` | "But the five Pillars that make up the Cathedral, that is, the five allied companies that operate in this region," |
  | 8 | `spyder_tumble` | "have improved on nature. This season, we offer five deluxe Tuxemon!" |
  | 9 to 13 | the monster | "Dollfin", "Ignibus", "Memnomnom", "Budaye", "Grintot" |
  | 14 | `spyder_monsters` | "These tuxemon morph immediately when exposed to a token - that's instant gratification!" |
  | 15 | `spyder_monsters` | "What's more, they let you choose which form they morph into." |
  | 16 | `spyder_morph` | "Tokens are available for a modest fee from all Pillars!" |
  | 17 | `spyder_morph` | "Ahem, what was I talking about?" |
  | 18 | `spyder_morph` | "Oh yes, each Pillar offers one of these exclusive Tuxemon." |

- **B6** Each page waits for the confirm key. Cancel and menu do not leave the advert (output "leave it open").
- **B7** The music is `music_home` from the question to the last page. There are no sound effects. In the scoop
  it changes to `music_cathedral_theme` (output "music", "sounds").
- **B8** After the last page `spyder_intro` is `yes`, `question_intro` stays `no`, and the player is in the scoop at
  (4,8), facing right, as after YES (output "no, first frame of the scoop"). The scene there starts at once
  (after-yes.png; `baseline/event/scoop-queue`).
- **B9** The question and the advert come once. When the player is back in the bedroom after the scoop, neither
  runs (`baseline/event/scoop-queue`, B22).

## Reproduce

`for a in yes no cancel; do baseline/tools/run baseline/event/bedroom-advert/capture.py $a; done`
