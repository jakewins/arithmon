---
feature: The info page of a monster, from the bins in Paper Town and the scoop, and the page of a monster in the party
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/journal_info.py
  - tuxemon/event/actions/open_journal.py
  - tuxemon/states/monster_info.py
  - mods/tuxemon/gfx/ui/background/tux_info.png
  - mods/tuxemon/gfx/ui/background/passportbackground.png
setup:
  map: spyder_paper_town
  tile: [22, 9]
  variables: {}
---

# Monster info page

## Summary

One page about one monster: picture, name, facts, description and evolutions. `open_journal <slug>` opens it
with every field shown. Any of the three buttons closes it.

INFO in the party opens another page, about the player's own monster: values, tastes, experience, and where it came
from. It is described below, from B8.

## Behavior

Places are in the 256x144 screen, left and top, as measured in the running game at scale 5.

- **B1** Fonts: PressStart2P 8 for the name, description and evolutions; Pizel 8 for species and shape;
  Minimal3x5 8 for the number, weight, height and types. Minimal3x5 has capitals only.
- **B2** On the right, from x 119: name at y 8 with a blue line under it, species at 21, weight at 32, height
  at 39, shape at 66 ("Hunter Shape").
- **B3** Weight and height are whole numbers. A half goes to the even number, so Fuzzlet weighs 0 kg.
- **B4** One type: icon at 119,48 and "EARTH-TYPE" at 132,51 (rockitten.png). Two: the first at 119,45 and
  132,48, the second lower and to the right at 150,53 and 164,57 (ampystoma.png).
- **B5** The number has three digits, at 14,68 in the plate on the left. The arrows beside it are part of the
  background.
- **B6** The description starts at 8,85, with 10 between lines. The evolutions are at 22,128: "Evolution:
  Rockat", "Evolutions: A, B" or "No evolution: " with nothing after it.
- **B7** Confirm, cancel and menu each close the page (13 pages closed, `capture.py`).

## The page of a monster in the party

"plain", "long" and "origins" are the outputs of `party.py`.

- **B8** A card like a passport: gender in the corner, the name in capitals, "Lv. 5", the picture, "Height" 52cm and
  "Weight" 9kg, "Tastes" with the warm one above the cold one, "Exp. to Next Level" as "0/" and "91" on two lines, and
  HP, Armor, Dodge, Melee, Ranged and Speed (party-first-full.png; plain: boxes).
- **B9** Height and weight are the monster's own: this Rockitten has 52 cm, and the tuxepedia says 55 (plain).
- **B10** The first number of the experience is what was earned since the last level; the second is what the whole level
  needs (long: 29,700 of 29,701).
- **B11** A green plus stands beside the warm taste and before the value it raises, a red minus beside the cold taste and
  the value it lowers. For Hearty and Dry these are Armor and Dodge (party-first-full.png).
- **B12** At the bottom are the ball that caught it and "Acquired November 14". The word depends on how it came: Captured,
  Traded, Bred, Gifted, Purchased, Rescued, Created, and Acquired if it is not known (origins).
- **B13** With the friendship scroll in the bag, a heart for the bond is in the corner of the picture
  (party-long-full.png). `baseline/mechanic/bond` has the four hearts.
- **B14** Right shows the next monster of the party and left the one before, around at the ends. Up and down do nothing.
  Confirm, cancel and menu go back to the party, with the cursor where it was before. All is silent (plain).
- **B15** From 100 cm the height is in metres ("10.0m"), and from 1000 kg the weight in tonnes ("10.0t"). With imperial
  units they are "2ft" and "20lb" (long).
- **B16** A monster without gender has no sign in the corner (from source, not observed).

## Faults upstream

Not to be copied:

- A description of five lines or more covers the evolutions and leaves the screen (ampystoma.png, kernel.png,
  tetrchimp.png).
- Wide lines run over the right border (nut.png).
- On the party page "10.0m" and "10.0t" touch, so large monsters are hard to read (party-long-full.png).
- On the party page the icons of the types are so pale that they can hardly be seen: beside the tastes of Cardiwing
  there are two (party-two-types-full.png).
- A long list of evolutions leaves the screen: Vivipere's seven (vivipere.png), Pawsand's three (pawsand.png).

## Opened from the tuxepedia

The arrows and the "-----" of a monster that was not caught are in `baseline/ui/journal`, B8 to B12.

## Assets

- `gfx/ui/background/tux_info.png`; ours was `tux_info_old.png`, an earlier version.
- `font/Minimal3x5.ttf`, by kheftel, CC BY 3.0.

## Reproduce

```bash
baseline/tools/run baseline/ui/monster-info/capture.py rockitten lambert nut tweesher agnite ampystoma \
  vivipere kernel gladiatorbug tetrchimp fuzzlet pawsand
for part in plain long origins; do baseline/tools/run baseline/ui/monster-info/party.py $part; done
```
