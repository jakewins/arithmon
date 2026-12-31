# QA of STORY-0299: PASS

By a reviewer who did not write the change, against `baseline/ui/daycare` and `baseline/map/spyder_paper_daycare`.
`capture.py train` was run again and prints what B3, B9, B11 and B12 say.

| Fact | Result | Evidence |
| --- | --- | --- |
| B1 to B4, B7, B14 | pass, with the differences in the story's "Decisions" | played with keys |
| B5, B6, B8, B9 | differ on purpose | Back works, a text says why somebody is refused, nobody loses the last one |
| B11, the rule | pass, but for the price of two, see below | walked: level 5 to 6 is 91 EXP, $91, 182 tiles; 7 to 8 is 169, $169, 338 |
| B12, B13, B15 to B17 | left out here | built later, in STORY-0419 |
| B18 | pass | saved with keys in two slots, tab closed, both loaded: same monsters, EXP and money |
| Map B5, B7, B8 and the flashback with Billie | pass | played to the end with somebody in care |

No monster was lost, doubled or changed: full party and shelter three times (then four boxes), a lost and a won battle,
a trade, a full party, Ruff in care with the boy, a box that had this name before with four inside, ten mashes with
the repeats of a keyboard. Three new techniques, from the shelter and after a load, are asked one by one, then the evolution once.

- With $1 and two in care the money ends at $0.
- A scripted walk counts, here and upstream (`tuxemon/entity/steps.py`, read).
- Frames with two in care and with nobody: median 16.7 ms, longest 16.8 ms.
- `qa/screens.ts daycare`: 0 faults. Seen at 256x144 and 1024x576, with names of 15 letters and level 100.
