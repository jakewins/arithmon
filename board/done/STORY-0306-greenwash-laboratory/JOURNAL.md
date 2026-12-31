# STORY-0306: journal

## 2026-12-31: built, together with STORY-0305

New here, all in `left-out-events.yaml`:

- **The four events of the Shammer Fossil and of both fossils** are back.
- **The Maniac's mission can be finished**: "Talk Got Both" marks each monster too, and "Both Fossils Revived" sets `got_both_fossils` once both monsters are there. A save with
  only the Rhincus is put right by the Shammer.
- **Selby's flashback** looks at (10,10), where the three talk.
- **Candy Town's tune**, as in STORY-0305. The rule for old saves is there too.

### Result for each fact

| Baseline                    | Same         | Differs on purpose                                     | Not checked                                                        |
| --------------------------- | ------------ | ------------------------------------------------------ | ------------------------------------------------------------------ |
| map/spyder_greenwash_level2 | B2 to B4, B6 | B1: the tune                                           | B5: that Moreau and Aissa can be avoided. B7: with a centre stored |
| map/spyder_greenwash_level3 | B2 to B5     | B1: the tune                                           |                                                                    |
| event/revive-fossils        | B1 to B4     | B5, B7: the marks, so the mission can be done          | B6                                                                 |
| event/greenwash-flashbacks  | B1 to B3, B5 | B4: the camera. B6: the soldier asks again, STORY-0303 | B6: only the scene and the way back were played, not the soldier   |

- **Walkability**, `--live 24`: no differences in both maps, in the default state. With `unveildefossilator:yes` or `incident_greenwash:yes` the scene starts and takes the player
  away. They change no tile. The tool was not run with them, and there is no baseline of them.
- **`qa/interactables.ts`**: 36 and 11 work, none fails. Two tiles beside PC3, (11,10) and (12,10), look like a sign and have no event, upstream neither.
- **`qa/draw-order.ts`**: no faults.
- **Doors and holes**: all eight ways over the stairs, and each of the five holes, land on upstream's tile.
- **Trainers**, all five, won and lost twice, as in STORY-0305.

### The fossils

`greenwash.test.ts` has nine orders. Played with keys, with these saves (NO first each time):

| Order                 | Party and shelter      | Save                    |
| --------------------- | ---------------------- | ----------------------- |
| Rhincus, then Shammer | room                   | before each talk        |
| Rhincus, then Shammer | six                    | after NO                |
| Shammer, then Rhincus | six, and 29 in the box | between the two         |
| both                  | six, and 29 in the box | after NO, and after YES |
| both                  | room                   |                         |

Each time one Rhincus and one Shammer of 30, an empty bag, the three marks, and Selby offers nothing more. With the party full they go to the shelter; a full box gets another name
and a new one opens, so none is lost. The mission stands at 67 percent, and leaves the list once `catgirl_candy_hastraded` is set. That was set by the script: the trade itself is
STORY-0303's.

### The flashbacks

- Selby's three times, Dempsey's twice, with calm and with mashed keys: back on the same tile, facing up, visible, and the player can walk. NO three times: nothing.
- **A save inside a scene**: the menu does not open there. A save made by the script goes on in the scene from its start, and ends as it should, for both.
- The soldier's scene was started by its variable. It ends in the cafe at (4,7), left, visible and free to walk.

## 2026-12-31: review passed

See `QA.md`. The top floor plays the tune too now.
