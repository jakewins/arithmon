# STORY-0297: journal

## 2026-12-31: built

The five maps came with STORY-0238. New are the events that were left out or changed (`left-out-events.yaml`).

- **Walkability**, `qa/walkability.ts --live 6`: no differences in the five maps, and in the town with `captainreturns`, `timbermom` and `walledmidas`.
  The folder `swimming` waits for STORY-0307, and so do the doors over the water.
- **Doors**: each door on foot, both ways, on upstream's tile and facing upstream's way.
- **Played**: signs, Dante, the doorman with and without the pass, Midas by hand, the shop by day and night, the nurse's room, the barmaid (YES, NO, and
  waking there after a defeat), the computer with and without `kernelquest`, Grady.
- **Trip to Timber Town**: opens on the first step from Route 5; not from the tunnel or from Scoop's side door.

### Deliberate differences

- **Dante's warning**: STORY-0415.
- **Mom's surfboard** is noted as given (`timbermom`) at once and not when Mom is gone. Upstream gives a second one to whoever leaves or saves meanwhile.
- **Hillary** says the text for NO at once and forgets the answer. An old save with the NO hears it once when the player faces Hillary, and is then asked again.
- **Zed** makes the offer before YES or NO. A step back from the list leaves the trade open.
- **Seen Timber** asks for `seentimber` and not for the town on the phone's map. An old save can have the town without the variable, and would never get the trip.

### Old saves in the town

They go to the nearest free tile on foot: never on the water, the strip to Flower City or behind the doorman. Played with saves of `main` from 13 places. A save in
the Walled Garden goes to (31,24) in the town, as nobody gets out of there on foot. `leaveNimrod` comes after that, so who has not come so far is in Flower City.
When STORY-0307 is built, the two garden maps leave `CUT_OFF_MAPS`.

### What is behind the doors today

| Door            | What a child finds                                                                      | Way back                                                                                                              |
| --------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Scoop (29,22)   | Its four floors with trainers of level 30 to 40, not checked yet (STORY-0298 to 0300)   | Not by the same door: Lanth stands on it, also when beaten. By the side door upstairs, after two fights, or by losing |
| Tunnel          | The tunnel, the floor below with trainers of level 16 to 22, Route 6 (STORY-0301, 0302) | Yes, all the way                                                                                                      |
| Route 5         | STORY-0296                                                                              | Yes                                                                                                                   |
| Garden, Route E | Can't be reached without swimming                                                       | -                                                                                                                     |

Scoop is hard to leave, as upstream, and Dante says so. It is not a trap. A defeat on the two lower floors ends at the last clinic or
café, one on the two upper floors on floor 2 at (4,4), beside the side door. The money stays the same.

## 2026-12-31: reviewed

PASS, see QA.md. Rebased on Route 5 and the boat; the town was imported again. Corrected above: where a defeat in Scoop ends. The surfboard does nothing until STORY-0307.
