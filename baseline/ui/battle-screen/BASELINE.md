---
feature: What a battle and the level-up box look like
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/combat_animations.py
  - tuxemon/states/combat_menus.py
  - tuxemon/states/level_up.py
  - tuxemon/ui/combat_bars.py
  - mods/tuxemon/combat_layouts.yaml
  - mods/config_combat.yaml
setup:
  map: spyder_paper_town
  party: [[rockitten, 5]]
---

# What a battle and the level-up box look like

## Summary

The player and the foe slide in on their islands. The player leaves, a ball falls, and the monster comes out of it. Bars have a frame, a
green part and a red rest. A fallen monster leaves the picture, and its panel goes after the text. Text is typed. Frames are at 60 a second,
and the number in a picture's name is the frame from the start of its part.

## Behavior

### Opening

- **B1** The islands slide in for 3 seconds, the foe's from the left and the player's from the right. They cross in the middle. The player
  stands on the front island, seen from behind (open-120.png, open-180.png, open-240.png). The six looks are in `event/new-game` B6.
- **B2** Both face the other way for the first 1.5 seconds (open-120.png, open-240.png).
- **B3** After that the player leaves to the left, a ball falls on the island and opens, and the monster comes up from below
  (open-300.png, open-360.png, open-390.png). The menu comes 356 frames after the first text (`battle/wild-route1` B1).
- **B4** A trainer stands on the back island and leaves to the right as the player leaves to the left. Then both balls fall at once
  (trainer-060.png, trainer-120.png, trainer-180.png, trainer-210.png, trainer-270.png).

### Panels

- **B5** The foe's panel is at the top left, the player's at the right above the text. Both slide in from their side (open-180.png, open-390.png).
- **B6** The health bar has a frame with a red end at the left. What is lost is red, the rest is green at any health (turn-060.png).
- **B7** The player's panel has "XP" and a light blue bar. It fills while "fainted!" is still there (win-160.png, win-200.png, win-260.png).
- **B8** The icon of a status is at the left of the health bar (next-390.png).
- **B9** Below the player's panel are six small balls, from left to right. A trainer has them below their panel, from right to left, with
  the first monster farthest to the left of those that they have. A wild monster has none (menu.png, trainer-menu.png). They come in one
  after the other (trainer-180.png). A fainted monster's ball is dark, one with a status is violet (next-480.png).
- **B10** Upstream loses both bars of the player's panel after a foe fainted, until the next change of health (win-300.png, next-480.png,
  next-690.png). That looks like a mistake.

### A turn

- **B11** The text is typed, 50 letters a second, also "What will Rockitten do?" beside the open menu (menu.png, turn-020.png). From source, not
  observed: `letter_time: 0.02` in mods/config_combat.yaml.
- **B12** An attack has a small animation on its target, and the target is gone for some frames, as it blinks (turn-020.png, turn-060.png, turn-220.png).
- **B13** With a menu open, the text has the left 154 pixels and the menu the right 102. Without one, the text box is as wide as the screen
  (menu.png, turn-060.png). Boxes have a dark line, a violet band and a lighter line. FIGHT opens a small box above the menu, and the
  left box tells about the technique (techniques.png).

### Fainting, swapping, catching

- **B14** A fallen monster has left the picture as "fainted!" starts to be typed. Its panel stays until that text is over (win-180.png,
  win-260.png, win-300.png; the player's: own-faint-560.png). Then the party opens (own-faint-660.png).
- **B15** For a swap the old monster is gone at once, a ball falls, and the new one comes up with its panel from the right (swap-000.png, swap-080.png,
  swap-120.png, swap-160.png).
- **B16** A thrown ball flies from the top left. The monster is gone as it lands, with a white flash, and the ball hangs in the air at the
  height of the monster's middle (caught-040.png, caught-060.png, caught-100.png). Caught, the panel goes with "Gotcha!" and the ball stays (caught-400.png). Not
  caught, the monster is back with the text (free-300.png).

### Level-up

- **B17** The level in the panel changes as the text about the experience starts, and 20 frames later the box opens (level-up.png). The box is
  about half as wide as the screen and white with light lines. All its lines are centred: the name, "Lv.5 → Lv.6", six values such as
  "ARMOUR: 45 → 49 (+4)", and OK with the arrow. The battle behind it does not get darker.

## Ours by design

Do not report these: Dark Power, its marks below the player's panel and in the list of techniques, and RECHARGE.

## Assets

`gfx/ui/combat`, `gfx/ui/monster/hp_bar.png` and `exp_bar.png`, `gfx/ui/icons/party`, `gfx/sprites/player`, `gfx/borders/borders.png`.
Upstream's ATTRIBUTIONS.md names none of the pictures of the six looks.

## Reproduce

`baseline/tools/run baseline/ui/battle-screen/capture.py <part>`, with wild, level, trainer, swap, caught or free. It saves more pictures than are kept here.
