---
feature: Intro and title screen
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/intro_state.py
  - tuxemon/states/start.py
  - tuxemon/states/difficulty_pick.py
  - tuxemon/states/minigame.py
  - tuxemon/launcher.py
setup:
  title: true
  saves: none
  scale: 5
---

# Intro and title screen

## Summary

An animated picture says "Press Any Key". Any key opens a plain list: New Game, Battle, Minigame, Options, Exit.
The title screen does not show the name of the game. The name "Tuxemon: Spyder and the Cathedral" appears only
after New Game, as the first of three campaigns.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

- **B1** The game starts with the intro: an animated park, and "Press Any Key" in its middle. `music_main_theme`
  plays, and it goes on when the title opens (intro.png; intro: "music").
- **B2** The intro waits for ever. Any key opens the title, arrows too, without a sound (intro: "20 s later", up).
- **B3** The title has five centred lines, 10 pixels apart, from y 49: New Game, Battle, Minigame, Options, Exit.
  The cursor is on New Game (title.png; intro: boxes).
- **B4** With saves, Load and Autosave come first: see `baseline/ui/save-and-load`, B20 to B23 (STORY-0405).
- **B5** Up and down go around and make the cursor sound, `sound_menu_select`. Left, right, cancel and menu do
  nothing (menus).
- **B6** After 15 seconds without a key on the title, the intro comes back. Each key starts the 15 seconds again
  (intro: "no key on the title", "a key each 10 s"; the output says 14.0 s because one second had passed).
- **B7** New Game opens a window with three campaigns: "TUXEMON: SPYDER AND THE CATHEDRAL", "TUXEMON: XERO",
  "TUXEMON: WAVES OF CHAOS". The first line fits, in a window 190 wide. Cancel does nothing: there is no way back
  to the title (campaign.png; new-game). The rest of the start is in `baseline/event/new-game`.
- **B8** Exit closes the program at once, without a question (exit: "exiting").
- **B9** Options opens the options without the last five lines: see `baseline/ui/options`.

### Battle

- **B10** Battle asks "Choose your difficulty level": Beginner, Easy, Normal, Hard, Expert. The chosen word has a
  box around it, and there is no arrow. Cancel goes back to the title with the cursor on Battle (battle-level.png).
- **B11** Then a trainer battle starts with a team that the game picks. With Expert it was a team of six against
  "Professor" at level 30, with ITEM and FORFEIT grey (battle.png; battle). It has nothing to do with the campaign
  or its saves.

### Minigame

- **B12** Minigame asks for Easy, Normal or Hard (minigame-level.png). Then "Name That Tuxemon" shows a picture and
  three names; Normal has five names; Hard has a description in place of the picture, and five names
  (minigame.png, minigame-hard.png; menus).
- **B13** Right and left move without a sound; up and down do the same with the cursor sound (menus).
- **B14** A right answer goes at once to the next question, with score and streak one higher (minigame-next.png).
  From source, not observed: Normal gives 2 points and Hard 3, and a streak of 10 shows a line in gold.
- **B15** A wrong answer says "Wrong!". Only confirm closes the box. The same question stays, so the player can try
  again (minigame-wrong.png). Cancel goes back to the levels, and the score is lost.

## Looks like a fault upstream

- After any screen was opened from the title, the intro never comes back by itself (intro: "a screen was opened and
  closed", still the title after 40 s).
- After a wrong answer the screen still shows the old streak, although it was set to 0 (minigame.py,
  `check_answer`; the text is not drawn again).
- The campaign window cannot be cancelled.

## Not usable or not wanted for `spyder`

Battle and Minigame are not part of the campaign. Xero and Waves of Chaos are other campaigns.

## Notes

- From source, not observed: with more than one mod installed, New Game first lists the mods.
- The end of a battle from the title was not played.

## Assets

- `mods/tuxemon/gfx/ui/background/gradient_blue.png`

## Reproduce

```bash
for part in intro menus battle new-game exit; do baseline/tools/run baseline/ui/title/capture.py $part; done
```
