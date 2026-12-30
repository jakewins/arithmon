---
feature: The queue in the scoop, the first scene of the campaign
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_scoop.yaml
setup:
  map: the title screen, then a new game with the intro skipped
---

# The queue in the scoop

## Summary

Six people wait in a row, the player last. Dante hands out forms, the player gives a name and wishes for a
monster. The five others go to the clerk and out, one by one. The player is sent home without a monster.

## Behavior

"Output" is what `capture.py` prints: a line for each move, turn and text, with the frame since the player came
in (60 a second). A step takes 16 frames. A character that walks right or down is listed on the new tile when it
gets there, one that walks left or up when it leaves the old one.

### At the start

- **B1** The player is at (4,8), facing right. The controls lock at once and the music is
  `music_cathedral_theme` (output "arrives"; queue.png).
- **B2** The others are there from the first frame (output "arrives", "sprites"):

  | Character | Tile | Faces | Sprite |
  |---|---|---|---|
  | `spyder_billie` | (4,3) | right | fashionista |
  | `spyder_papermart_harith` | (4,4) | right | beachcomber_copper |
  | `spyder_route2_roddick` | (4,5) | right | tennisplayer_fiery |
  | `spyder_papermart_shirley` | (4,6) | right | picnicker |
  | `spyder_papermart_miles` | (4,7) | right | tennisplayer_green |
  | `spyder_shopkeeper` | (7,6) | left | shopkeeper |
  | `spyder_dante` | (7,7) | left | shopassistant |

### The forms

- **B3** Text: "What a great presentation from our CEO! All Gold members are being offered a free tuxemon." It
  comes also when the player skipped the presentation (queue.png).
- **B4** Dante walks (6,7), (6,6), (6,5), (5,5), (5,4), (5,3) and faces left, to Billie. Text: "Just fill in this
  form." (form.png).
- **B5** Dante walks down the row, one tile at a time: (5,4), (5,5), (5,6), (5,7). At each Dante faces left and
  waits half a second, with no text.
- **B6** At (5,8) Dante faces left, to the player. No wait. Text: "Just fill in this form."
- **B7** Dante faces right, walks (6,8), (6,7), (7,7) and faces left. Text: "What is your name?"
- **B8** The name entry opens: `baseline/ui/name-entry`. In it, a press on a letter counts from the first one.

### The wish

- **B9** The screen with the five monsters opens as soon as the name entry closes, with no text:
  `baseline/ui/choose-monster`.
- **B10** After Pick a menu with YES and NO opens in the middle of the screen, also with no text. YES is chosen
  first (output "picked"; `baseline/ui/choose-monster`, sure.png).
- **B11** NO goes back to the five monsters. The cancel key opens the same YES and NO again (output "after no",
  "cancel at yes/no").
- **B12** Billie gets the monster that the player picked: `billie_choice` is the slug in `myintrochoice`, for each
  of the five (`baseline/ui/choose-monster` B9).
- **B13** `billie_choice` is set at the first Pick, before YES or NO, and does not change after that. A player who
  picks Budaye, says NO, and picks Dollfin and says YES has `myintrochoice` at `dollfin`, while `billie_choice` is
  still `budaye` (output "picked another", "after yes", "back at").

### The row goes out

- **B14** Text: "Please, now return the form to the Shop Assistant, so we can give you the tuxemon."
- **B15** One after the other, in this order, each starting when the one before is gone: Billie, Harith,
  Roddick, Shirley, Miles. Each walks right onto column 5, down it to (5,7), right to (6,7), faces right for half
  a second, walks down (6,8), (6,9), (6,10) and disappears there (billie-leaves.png). Nobody closes up the row.
- **B16** The player then walks by itself (4,7), (5,7), (6,7) and faces right.
- **B17** Half a second between each: Dante faces up; the shopkeeper faces down; the shopkeeper walks left to
  (6,6); the shopkeeper faces down and the player up; Dante faces left.
- **B18** Half a second later the text: "I'm sorry, you are not a Gold member. This offer is for Gold members
  only." and "Please go home now." (turned-away.png, go-home.png).
- **B19** One second later Dante faces down and the player walks (6,8), (6,9), (6,10).
- **B20** The map changes to `spyder_bedroom`, (3,4). The player faces down, as in the last step, and the music
  is `music_home` (output "back at"; home.png).

- **B24** While the controls are locked a red dot shows in the bottom right corner of the screen (queue.png).

### Afterwards

- **B21** `intro_scoop` is `done` and `choice_phase` is `progress`. The player can walk, has the new name, 500
  money and no monster (output "back at", "2 s later").
- **B22** Neither the question of the bedroom nor the scene comes again. No event but the music and the clock
  runs in the bedroom, and the stairs lead down (output "events", "stairs"). What the scoop is like from then on is
  in `baseline/map/spyder_paper_scoop`.
- **B23** The scene has no sound but `sound_menu_select` in its menus (output "sounds").

## Looks like a fault upstream

- B13: Billie gets the first pick and not the one that was confirmed. The "Are you sure?" that its variable
  (`areyousure`) stands for is not on the screen either (B10).
- In the last frames, while the screen fades, Dante and the shopkeeper disappear and appear again at (11,6) and
  (0,4), because `intro_scoop` is `done` before the map changes (output, the last lines before "back at").

## Reproduce

`baseline/tools/run baseline/event/scoop-queue/capture.py`
