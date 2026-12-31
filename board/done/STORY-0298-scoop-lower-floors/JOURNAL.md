# STORY-0298: journal

## 2026-12-31: built

The two maps came with STORY-0238. New is the question at the side door (`left-out-events.yaml`), the rule for old saves, and a longer wait in the walkability check:
the hall has belts of 20 tiles, and the check gave up on them after 2 seconds.

- **Walkability**, `qa/walkability.ts --live 24`: no differences on both floors, and in the hall also with the animals gone. `leavescoophq` changes no tile.
- **Doors**: hall to office and back, office to floor 3, side door to Timber Town (17,20), town to hall (0,3): upstream's tile and side.
- **Trainers**: the five were met on sight, lost to (cut short) and beaten (fought out). Teams, words, money and techniques are those of the baseline. They fight once.
- **Question**: YES, NO and Back, each more than once.
- **`qa/interactables.ts`**: 26 work. Two for Turner "fail": the check stands on the belt at (0,9), which carries the player up to Lanth.
- **`qa/draw-order.ts`**: no faults.

### Deliberate differences

- **Back at the question is NO.** Upstream asks again at once, without end.
- **A from (0,3) starts Lanth's words and fight.** Upstream gives no word there. Nothing was changed for it: our engine does what the event says.

### Nobody is trapped

Lanth stays on the front door, as upstream. One monster and no money: a defeat in the hall ends at the last clinic or café, or in the bedroom without one. Who gets to the
office walks out by the side door without a fight. From every tile of both maps a loaded game can walk to an exit other than Lanth's.

### Old saves

The four floors open with Timber Town, so `leaveNimrod` now counts them too. Who came by boat or has beaten somebody on the way stays where they are. Others go on in front of the
clinic of Flower City, and stay there from the next save on.

### How hard it is

In STORY-0300, with the floors above.

### Words for the user

Nothing was changed. "Avoidable" is about the text on the way through.

| Key                   | Who   | Avoidable | Now                                                                                                                                      | Milder, if wanted                                                                                               |
| --------------------- | ----- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `spyder_scoop_asta1`  | Reese | yes       | "Only a set of manacles so powerful that even a dragon could not escape them." / "... to make sure none of the infected tuxemon escape." | "Only a cage so strong that even a dragon could not get out." / "... so that none of the sick tuxemon get out." |
| `spyder_scoop_paine1` | Paine | no        | "I feel so terrible that the disease got out."                                                                                           | "I feel so bad that the sick tuxemon got out."                                                                  |
| `spyder_scoop_paine2` | Paine | no        | "If those Enforcers hadn't come in and exposed their pet tuxemon to the disease, it would never have left the facility!"                 | "If those Enforcers hadn't come in with their pets, nobody outside would be sick!"                              |
| `spyder_scoop_rubid1` | Rubid | no        | "This is actually the most humane way to keep tuxemon."                                                                                  | "This is actually a very nice way to keep tuxemon."                                                             |
| `spyder_scoop_berys1` | Berys | yes       | "none of the tuxemon out here are sick - they were all kept in the containment unit."                                                    | "none of the tuxemon out here are sick - those are all upstairs."                                               |
| `spyder_scoop_lanth2` | Lanth | yes       | "Typical activist troublemaker."                                                                                                         | "Typical troublemaker."                                                                                         |

## 2026-12-31: review passed

See `QA.md`. Rebased on `main` with the tunnel and surfing: `BEHIND_NIMROD` has the maps of both sides. `qa/interactables.ts` now says when a belt leaves no place to stand.
