# STORY-0300: journal

## 2026-12-31: decided

By the coordinator, all as recommended in the story: Weaver and Arachne leave right after Arachne's battle if the landrace is gone already, else after the landrace. An animal is gone
after a loss or a flight. LapinouB starts at (10,16). The top floor gets `music_omnichannel`. The tape is built with its battle. The words stay.

## 2026-12-31: built

Before: with the landrace first, Weaver and Arachne left for good, and (9,5) started Arachne's words and battle with nobody there. Our game did not stop, as upstream's does.

- **Weaver and Arachne** stay until Arachne is beaten and the landrace is gone. `Escape` is upstream's scene as an event of its own. It was played in both orders, from (9,5) and (11,6), with
  the landrace won, lost and run from. The controls are locked during it, and Arachne steps to (11,4) first: from (10,5) upstream's Weaver has no way past and is gone on the spot.
- **After a loss to the landrace** with Arachne beaten the two are gone on the next visit, without the scene, as upstream.
- **Security tape**: `Intro` and `Watch` are back. YES, NO, Back, twice in a row, and a game saved on its first page: the tape starts again after loading and ends well.
- **Animals**: each of the seven won, lost, run from and caught (the battles cut short): once each, and gone on the next visit and in the hall.
- **Walkability**, `qa/walkability.ts --live 24`: no differences on both floors. In the folder `animals-gone` one difference, on purpose: Weaver and Arachne are still there.
- **Trainers**: the six were met on sight or by A, lost to (cut short) and beaten (fought out). Donald also from (10,10): Donald stays below, and the way up is free.
- **`qa/interactables.ts`**: 41 work. One for Donald "fails": the check stands on the belt at (10,9), which carries the player up.
- **`qa/draw-order.ts`**: no faults.

### Mom's surfboard

The whole way from the town through all four floors was walked, the seven battles fought out (healed between them, level 85), and Mom came with the surfboard.

Mom came with it, once, after: Arachne, landrace won, door; Arachne, landrace lost, office, side door; Arachne, saved and loaded, door. Landrace first ends with the same win.

### Nobody is trapped

- Beyond Donald's belt there is no way down, as upstream: only on, or a loss. A loss on floor 3 or 4 wakes in the office at (4,4), healed, with all money. Played with one monster and no
  money, also to Weaver after coming up by the stairs from floor 3; saved and loaded there; out by the side door without a fight.
- After Arachne's battle from (9,5) Arachne stands in the way to the door. The landrace opens it, won or lost, and so does a save and load. The same upstream.
- An animal can stand in a gap of one tile. It stands still while the player looks at it, moves on when they look away, and can be fought.
- Loaded games on both floors, in the lower, middle and upper parts, go on where they were. A save from before with the landrace gone finds Arachne and Weaver back.

### How hard it is

Won of 100, by our battle machine, 400 battles each, one of the five first monsters at that level and 2 or 5 helpers two levels below. "Strong" plays the strongest technique that Dark Power
allows, "any" a random one. No items, no experience. In brackets: can be left out.

|                                            | Helpers | Level 30: strong / any | Level 35   | Level 40  | Level 45  |
| ------------------------------------------ | ------- | ---------------------- | ---------- | --------- | --------- |
| Paine                                      | 2       | 22 / 10                | 75 / 42    | 98 / 77   | 99 / 98   |
|                                            | 5       | 88 / 86                | 100 / 100  | 100 / 100 | 100 / 100 |
| Rubid                                      | 2       | 96 / 84                | 100 / 97   | 100 / 100 | 100 / 100 |
|                                            | 5       | 100 / 100              | 100 / 100  | 100 / 100 | 100 / 100 |
| Alyssa                                     | 2       | 29 / 14                | 59 / 41    | 88 / 61   | 95 / 92   |
|                                            | 5       | 80 / 81                | 97 / 99    | 100 / 100 | 100 / 100 |
| Taggart                                    | 2       | 93 / 85                | 100 / 98   | 100 / 100 | 100 / 100 |
|                                            | 5       | 100 / 100              | 100 / 100  | 100 / 100 | 100 / 100 |
| Donald                                     | 2       | 11 / 3                 | 52 / 23    | 83 / 43   | 96 / 80   |
|                                            | 5       | 30 / 32                | 93 / 84    | 100 / 98  | 100 / 100 |
| Weaver                                     | 2       | 88 / 72                | 100 / 95   | 100 / 100 | 100 / 100 |
|                                            | 5       | 100 / 100              | 100 / 100  | 100 / 100 | 100 / 100 |
| Arachne                                    | 2       | 46 / 20                | 93 / 56    | 97 / 85   | 100 / 99  |
|                                            | 5       | 94 / 90                | 100 / 100  | 100 / 100 | 100 / 100 |
| (Lanth)                                    | 2       | 46 / 20                | 98 / 64    | 100 / 88  | 100 / 100 |
|                                            | 5       | 95 / 66                | 100 / 97   | 100 / 100 | 100 / 100 |
| (Berys)                                    | 2       | 79 / 61                | 100 / 95   | 100 / 99  | 100 / 100 |
|                                            | 5       | 100 / 100              | 100 / 100  | 100 / 100 | 100 / 100 |
| (Turner)                                   | 2       | 77 / 50                | 98 / 84    | 100 / 97  | 100 / 100 |
|                                            | 5       | 100 / 99               | 100 / 100  | 100 / 100 | 100 / 100 |
| (Orba)                                     | 2       | 88 / 70                | 100 / 98   | 100 / 100 | 100 / 100 |
|                                            | 5       | 100 / 99               | 100 / 100  | 100 / 100 | 100 / 100 |
| (Landrace)                                 | 2       | 93 / 78                | 100 / 99   | 100 / 100 | 100 / 100 |
|                                            | 5       | 100 / 99               | 100 / 100  | 100 / 100 | 100 / 100 |
| **Hall in one go** (Paine, Rubid)          | 2       | 14 / 2                 | 58 / 27    | 91 / 58   | 98 / 90   |
|                                            | 5       | 34 / 27                | 92 / 91    | 100 / 100 | 100 / 100 |
| **Floors 3 and 4 in one go** (five fights) | 2       | 1 / 0                  | 3 / 0      | 11 / 1    | 22 / 14   |
|                                            | 5       | 1 / 0                  | 8 / 1      | 59 / 18   | 100 / 90  |
| **All seven in one go**                    | 2       | 0 / 0                  | 1 / 0      | 4 / 0     | 12 / 2    |
|                                            | 5       | 0 / 0                  | 1 / 0      | 39 / 4    | 100 / 73  |
| Losses on the way through, average         | 2       | 48.6 / 80.2            | 5.3 / 24.9 | 2.5 / 7.6 | 1.7 / 2.5 |
|                                            | 5       | 8.2 / 9.0              | 2.2 / 2.7  | 0.7 / 1.5 | 0.0 / 0.3 |

"In one go" is without healing. "Losses" counts how often a team that is healed after each loss wakes up somewhere until all seven are beaten. Who is beaten stays beaten, so each try gets further.
A fight counts at most 40 losses, so the numbers for level 30 with two helpers are too low.

### Words for the user

Nothing was changed.

| Key                      | Who           | Avoidable | Now                                                                                                        | Milder, if wanted                                                                      |
| ------------------------ | ------------- | --------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `spyder_scoop_alyssa1`   | Alyssa        | no        | "As soon as disease was detected, we moved the infected tuxemon to this containment unit."                 | "As soon as some got sick, we moved the sick tuxemon to this room."                    |
| `spyder_scoop_donald1`   | Donald        | no        | "The sick tuxemon we were keeping here in quarantine got out and broke into the storeroom beyond!"         | "The sick tuxemon that were resting here got out and ran into the storeroom!"          |
| `spyder_scoop_weaver1`   | Weaver        | no        | "I would never have taken the Restraints off those coughing tuxemon if I knew they'd chase us in here!"    | "I would never have let those coughing tuxemon out if I knew they'd chase us in here!" |
| `spyder_scoop_weaver2`   | Weaver        | no        | "Yikes! It turns out crime doesn't pay!"                                                                   | "Yikes! It turns out stealing is a bad idea!"                                          |
| `spyder_scoop_arachne1`  | Arachne       | no        | "Oi! Can't you see we're in the middle of a villainous scheme?"                                            | keep                                                                                   |
| `..._arachne_flashback1` | Nash, tape    | yes       | "With these manacles, even the strongest tuxemon won't be able to break free from the containment unit."   | "With this cage, even the strongest tuxemon won't be able to get out."                 |
| `..._arachne_flashback3` | Nash, tape    | yes       | "As long as we keep the tuxemon locked up tight in these Restraints, the disease won't be going anywhere." | "As long as the sick tuxemon stay in here, nobody else gets sick."                     |
| `..._arachne_flashback8` | Arachne, tape | yes       | "And I don't really care about your little tuxemon problem. These Restraints are mine now."                | "And that is not my problem. These Restraints are mine now."                           |

## 2026-12-31: review passed

See `QA.md`. Rebased on `main` with the tunnel and surfing. Correction to "Nobody is trapped": after Arachne's battle the way to the door is not shut. The player can walk round past the landrace,
here and upstream, both played.
