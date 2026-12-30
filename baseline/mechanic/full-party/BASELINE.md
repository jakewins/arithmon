---
feature: A full party, and the boxes behind it
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/boxes.py
  - tuxemon/states/combat_state.py
  - tuxemon/event/actions/create_kennel.py
  - tuxemon/event/actions/set_kennel_visible.py
  - tuxemon/event/conditions/kennel.py
  - tuxemon/event/conditions/has_kennel.py
  - mods/tuxemon/maps/spyder.yaml
setup:
  party: rockitten 30, budaye 12, lambert 20, nut 7, agnite 9, tweesher 3
  items: tuxeball 40
---

# A full party, and the boxes behind it

## Summary

A party holds six. The seventh monster goes by itself to the box "Kennel", which the player sees as SHELTER. A full
box is renamed and a new one takes its place, so there is always room.

Output `x` is what `capture.py x` prints. The screens are in `baseline/ui/pc` and `baseline/ui/monster-storage`.

## Behavior

- **B1** Catching a seventh monster works as with a smaller party. The text differs: "Gotcha!" and "Pairagrin has
  been put in the kennel!" (caught.png; catch). With room it is "Pairagrin has joined the team!"
  (`baseline/item/tuxeball`, B4).
- **B2** It is in the shelter at its level, with the health it had when it was caught, and counts as caught in the
  Tuxepedia. The player is not asked anything (catch).
- **B3** A seventh monster from an event, `add_monster`, goes there too, without a word and without a sound (give).
  The event's own dialog is the only sign.
- **B4** The box does not need to exist: storing the first monster makes it, also when the PC was never used
  (conditions).
- **B5** At the PC the player finds "SHELTER: 1/30" (give).
- **B6** To get the seventh into the party the player puts one away and picks the other up. That takes two visits to
  the PC's menu, because each ends in the world (swap).
- **B7** The new one becomes the last in the party. Party and boxes are the same after a save and a load (swap).
- **B8** The shelter holds 30. The 31st monster goes in as well, and then the box gets the name "KENNEL_1" and
  shows "31/30". The next monster opens a new SHELTER. The time after that it is "KENNEL_2" (shelter-full).

### Hidden boxes

- **B9** The campaign makes the box "quarantine" at the start, on any map, hidden. It is shown while the variable
  `hospitalcure` is `yes` (maps/spyder.yaml, events Create, Show and Hide Quarantine Kennel; hidden: it is there in
  every output). The quarantine story itself is 0281.
- **B10** A hidden box is in no list, and a monster in it does not bring the line PICK UP TUXEMON to the PC. It is
  saved with its monsters and is still hidden after a load (hidden).
- **B11** `set_kennel_visible` shows and hides a box at once. The shelter can't be hidden: that is an error. A box
  that does not exist is ignored. `create_kennel` for a box that exists changes nothing, also not whether it is hidden (hidden).

### Conditions

- **B12** `kennel player,<box>,exist|visible|hidden` is false in all three for a box that does not exist
  (conditions).
- **B13** `has_kennel player,<box>,less_than,1` compares the number of monsters. For a box that does not exist it is
  an error, not false (conditions).

## Looks like a fault upstream

- The renamed box shows upstream's internal name, "KENNEL_1", beside "SHELTER", and "31/30" (shelter-full).
- When the 31st monster renames the box, there is no box "Kennel" until the next monster comes or the PC is opened.
  A map that asks `has_kennel player,Kennel` in between would raise the error of B13 (read; the next monster or PC
  visit makes the box again in shelter-full).

## Notes

- What a catch gives in experience is in `baseline/item/tuxeball`, not here.

## Reproduce

```bash
for a in catch swap give shelter-full hidden conditions; do
  baseline/tools/run baseline/mechanic/full-party/capture.py $a
done
```
