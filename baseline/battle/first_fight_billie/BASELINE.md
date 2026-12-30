---
feature: First fight against Billie
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/maps/spyder_paper_scoop.yaml
  - mods/tuxemon/db/npc/spyder_unique_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [25, 9]
  variables: {firstfightdue: "yes", firstfightend: null, billie_choice: budaye}
  party: [[tweesher, 5]] to win, [[rockitten, 5]] to lose
  money: 500
  seed: 0
---

# First fight against Billie

## Summary

Right after the player takes a tuxemon from the bins, Billie walks up, mocks it and starts a trainer
battle. The story goes on whether the player wins or loses.

## Behavior

"Output" is what `capture.py` prints; "lose output" is from the run with `lose`.

- **B1** The event starts by itself when `firstfightdue` is `yes`. Billie appears at (13,14) and walks to the
  player (output "billie appears"; intro-1.png).
- **B2** Billie stops below the player, and they face each other (intro-1.png).
- **B3** Billie says six pages, in this order (intro-1.png to intro-6.png):
  1. "Hey, what are you doing rummaging in bins? That's gross - and it's against the rules!"
  2. "..."
  3. "What, they were throwing out perfectly good tuxemon?"
  4. "..."
  5. "Well, if they were perfectly good, they wouldn't throw them out, would they?"
  6. "They must be inferior to the new models. Here, I'll show you!"
- **B4** The battle opens with "Billie wants to battle!" (output "log").
- **B5** Billie has one tuxemon at level 5, of the species in `billie_choice`: here a Budaye with 63 HP that
  knows Stick and Clamp On (output "combat"; menu.png).
- **B6** The menu shows FIGHT, TUXEMON, ITEM and FORFEIT. With one tuxemon, TUXEMON is grey, and
  FORFEIT is grey too (output "combat"; menu.png).
- **B7** The backdrop is a forest with grass platforms (menu.png).
- **B8** The player gets one `friendship_scroll` at the start of the event (output "before" and "end").
- **B9** On a win: "Tweesher gains 125xp", then "Red has won and received $  50! Billie has been defeated!".
  Money goes from 500 to 550 and Tweesher reaches level 6 (output "log" and "end").
- **B10** After a win Billie says "Huh, must be a fluke. There's no way the new model would be worse than the
  old!", then "...", then "I'll heal you up this time, but I'm not a charity. Rest up at home next time
  your monsters get worn out." (after-1.png to after-3.png).
- **B11** On a loss: "Billie has won! Red has been defeated!". Money stays at 500, and the player stays in
  Paper Town at (25,9) (lose output "log" and "end").
- **B12** After a loss Billie says "As expected! Old models can't compare to new ones!", then the same line
  about healing (lose_after-1.png, lose_after-2.png).
- **B13** In both cases Billie leaves and is gone, the party is healed to full HP, and the player can walk
  again (output and lose output "end"; end.png, lose_end.png).
- **B14** Afterwards `firstfightdue` and `firstfightend` are `no` and `battle_last_result` is `won` or `lost`
  (output and lose output "variables").
- **B15** `billie_choice` is the monster that the player picked in the mart (`myintrochoice`): budaye,
  dollfin, grintot, ignibus or memnomnom. Each one was seen in battle: `baseline/event/first-monster` B10.
- **B16** The talk after a loss depends on "not won" (spyder_paper_town.tmx:340). By that rule a draw would
  lead there too, but see below.

The red disc beside the dialog box is upstream's sign that the controls are locked. At this scale it looks
five times larger than players see it.

## Looks like a fault upstream

- A draw stops the game. With the HP of both monsters set to 0 by the driver, so that both faint in one turn, upstream
  ends with `ValueError: list.remove(x): x not in list` in `_handle_draw` (tuxemon/combat/utils.py:246), and
  `battle_last_result` is not set (`capture.py draw`). `track_battles` has taken the player out of the list just before
  (utils.py:145), so each draw against a trainer ends so. Nothing shows what a draw should do.

## Assets

Under upstream/mods/tuxemon/:

- sprites/fashionista.png (Billie): public/assets/sprites/fashionista.png
- gfx/sprites/battle/budaye-sheet.png, rockitten-sheet.png: public/assets/sprites/battle/, same names
- gfx/sprites/battle/tweesher-sheet.png: public/assets/sprites/battle/, same name

## Reproduce

```bash
baseline/tools/run baseline/battle/first_fight_billie/capture.py
baseline/tools/run baseline/battle/first_fight_billie/capture.py lose
baseline/tools/run baseline/battle/first_fight_billie/capture.py draw
```
