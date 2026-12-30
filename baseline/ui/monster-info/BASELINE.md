---
feature: The info page of a monster, from the bins in Paper Town and the scoop
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/journal_info.py
  - tuxemon/event/actions/open_journal.py
  - mods/tuxemon/gfx/ui/background/tux_info.png
setup:
  map: spyder_paper_town
  tile: [22, 9]
  variables: {}
---

# Monster info page

## Summary

One page about one monster: picture, name, facts, description and evolutions. `open_journal <slug>` opens it
with every field shown. Any of the three buttons closes it.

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

## Faults upstream

Not to be copied:

- A description of five lines or more covers the evolutions and leaves the screen (ampystoma.png, kernel.png,
  tetrchimp.png).
- Wide lines run over the right border (nut.png).
- A long list of evolutions leaves the screen: Vivipere's seven (vivipere.png), Pawsand's three (pawsand.png).

## From source, not observed

- Left, right, up and down show the next monster only if the page was opened from the journal
  (journal_info.py, `process_event`).
- A monster that was not caught shows "-----" if the page was opened from the journal.

## Assets

- `gfx/ui/background/tux_info.png`; ours was `tux_info_old.png`, an earlier version.
- `font/Minimal3x5.ttf`, by kheftel, CC BY 3.0.

## Reproduce

```bash
baseline/tools/run baseline/ui/monster-info/capture.py rockitten lambert nut tweesher agnite ampystoma \
  vivipere kernel gladiatorbug tetrchimp fuzzlet pawsand
```
