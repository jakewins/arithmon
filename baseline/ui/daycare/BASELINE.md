---
feature: The daycare's service
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/daycare.py
  - tuxemon/states/daycare.py
  - tuxemon/entity/daycare.py
  - tuxemon/entity/steps.py
  - mods/tuxemon/maps/spyder_paper_daycare.yaml
setup:
  map: spyder_paper_daycare
  tile: [3, 7]
  variables: seentimber:yes, introducedaycare:yes
  party: differs for each mode, see PARTIES in capture.py
  money: 1000
---

# The daycare's service

## Summary

Granny Piper keeps up to two monsters. She promises that they grow for a small fee, but in the running game they never do: no EXP, no levels, no price. Two monsters of opposite gender make a newborn after 10,000 steps, about 5,000 tiles, and **the two parents are then gone for good**. Someone who leaves all but one of their monsters can't get at them, because Granny speaks only of the "only tuxemon".

What Granny says, and when, is in `baseline/map/spyder_paper_daycare` B5 to B8.

## Behavior

"Output" is what `capture.py <mode>` prints.

### The screen

- **B1** With two or more monsters in the party, after "Would you like to put a tuxemon into my Daycare Center?" the screen opens without a YES or NO (empty.png).
- **B2** It is one long list that scrolls: "Daycare Summary", "Parents in Daycare (0/2)" with "No monsters stored." or a line for each monster such as "• Rockat (Lv 20, ♀)", "Mode: Empty", "Training Info" with six numbers, "Training Inactive", "Breeding Info", "No breeding possible.", then the buttons and "Thanks for using the Daycare!" (output `screen`; one.png, two.png, scroll-4.png).
- **B3** Buttons: "Add Tuxemon" while there is room, "Withdraw All" if somebody is inside, "Collect Newborn" when one is ready. The cursor starts at the top and also stops at four headings; from the top, "Add Tuxemon" is the fifth stop.
- **B4** Back closes the screen, and the player is free.

### Leaving monsters

- **B5** "Add Tuxemon" shows the party (choose.png). Back does nothing in this list: the player has to choose somebody (output `screen`, "back in the list").
- **B6** A monster of the stage `basic` isn't taken. The list closes and nothing says why (output `screen`, a Rockitten). Stages `stage1` and `standalone` are taken (output `train`). From source, not observed: `stage2` too (`daycare.py:155`).
- **B7** A monster that is taken leaves the party at once, and there is no question.
- **B8** Nothing keeps the last monster back. With a party of two, both can be left, and the party is empty (output `both`).
- **B9** Granny opens the screen only for a party of two or more. With one or none she says "Dearie, I can't take your only tuxemon! Come back when you have another.", also when it is the others that are in her care. The monsters stay out of reach until the party has two again (outputs `train`, `both`).
- **B10** With no monster the pause menu has no TUXEMON (output `both`).

### While they are inside

- **B11** One monster, or two that don't make a pair, "train": the screen says 0.25 EXP a step and 1.0 money a step for each. After 200 tiles nothing had changed: same EXP, same money, no variables (output `train`). From source: the EXP is worked out for each update and rounded down, and an update is far less than the 4 steps that make 1 EXP (`daycare.py:172`).
- **B12** A male and a female "breed": "Progress: 0/10000". It counts two steps for each tile walked (outputs `train`, `born`), so 10,000 are about 5,000 tiles. They gain no EXP either.
- **B13** Nobody tells the player when it is ready. From source: `daycare_halfway` and `daycare_ready` are published, and nothing listens.

### Collecting

- **B14** "Withdraw All" gives both back at once, for no money. What doesn't fit into a party of six goes into the box "Kennel", and nothing says so (output `full`). A pair's progress starts at 0 again.
- **B15** At 10,000 the list shows "Newborn Ready!" and "Collect Newborn" (output `born 2`; the count was set to 9,990 and the rest walked).
- **B16** "Collect Newborn" gives the child and **removes both parents**. They are in neither the party, the daycare nor a box (output `born 2`). Nothing warns of it. "Withdraw All" at that moment would have given the parents back and lost the child.
- **B17** The child of a Rockat (20) and a Propellercat (24) was a basic form named "Rockaercat", level 22, the middle of the two. With a full party it goes into the box.
- **B18** The monsters inside are in the save, with the progress (output `save`; loaded in the world).

From source, not observed: the child is of the kind of the parent with the higher stage, then the better values, in its first form; it learns one technique of the father at random; its tastes come from the parents and change now and then (`daycare.py:226`).

## Looks like a fault upstream

- **B16**: the parents are lost.
- **B9**: a player who left all but one can't get them back, and one who left both of two has no monster at all. From source, not observed: without a monster the way to Route C is shut by Dante (`spyder_paper_town.tmx:453`, "Stop 2!"). A box in the PC may still hold some.
- **B11**: the training that Granny, the pamphlet and the town's sign promise doesn't happen, and neither does the fee.
- B5: no way back from the list. B6: no word on why a monster isn't taken.

## Notes

- Not observed: a load from the title, running, and a loss with an empty party.
- `born` without a number leaves one monster in the party, so Granny refuses, and the script stops there with an error. That is B9.

## Assets

- `mods/tuxemon/gfx/ui/` for the background, as for the missions screen (`BG_MISSIONS`).

## Reproduce

```bash
R="baseline/tools/run baseline/ui/daycare/capture.py"
for m in screen train both full "born 2" save; do $R $m; done
```
