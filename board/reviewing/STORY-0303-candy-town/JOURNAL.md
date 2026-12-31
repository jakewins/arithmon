# STORY-0303: journal

## 2026-12-31: built

The maps came with STORY-0238. New are the events that were left out or changed (`scripts/campaign/left-out-events.yaml`), the water doors of the town
(`SHUT_BY_WATER`) and one key of our own, `spyder_enforcer_candy5`.

### No monster lost, nobody without one

Played with real keys, the arrows and Escape mashed between the texts. Each monster was compared before and after: level, experience, name, owner, raised values,
training points, traits, bond, origin, day, ball and techniques (HP was not). The party held RUFF with an owner, raised Melee and training points; one more was in the daycare.

| Party                         | Shelter                | Kernel's quest | Saved and loaded | After it                                                   |
| ----------------------------- | ---------------------- | -------------- | ---------------- | ---------------------------------------------------------- |
| healthy, or immune            | none                   | no             | no               | all kept                                                   |
| some ill                      | none, one ill          | no, yes        | no, yes          | the ill ones in the ward, the others kept                  |
| some ill, the rest fainted    | none                   | no             | no               | the player wakes at the last place of healing, all well    |
| all ill                       | none, empty            | no, yes        | no, yes          | Nora's Nudiflot 25                                         |
| all ill                       | one healthy or one ill | no, yes        | no, yes          | empty party, door shut, PC open; after PICK the door opens |
| all ill                       | full, and a second one | no             | no               | all 33 kept, the PC opens                                  |
| one ill                       | well or ill, let go    | yes            | no, yes          | Nora comes and gives the Nudiflot                          |
| all ill                       | none                   | no             | inside the scene | Henrik starts again after the load, all goes on as above   |
| ill only after Henrik's visit | none                   | no             | no               | left alone                                                 |

- **Older version, new save**, and that save again in the new one: some taken, all taken with and without a shelter. None lost, the player walks.
- **Old save, new version**: on the row, on (5,3) in the café with a healthy and an ill party, before Indiana with the old answer, before the guard with the old NO.
- **An old save from a town without its walls**: the town, its houses and the hospital are in `BEHIND_NIMROD` now. Nobody rightful is sent back: who comes by boat has
  `captainreturns`, over Route 6 a win by Nimrod or the boat, and over the water the surfboard. The runs with old saves above were made before that.
- **Ill in the shelter**: nobody takes it; it can be picked up. **In the daycare** there is none, ours refuses ill monsters.

### Deliberate differences

- **The controls stay locked** through Henrik's scene. Upstream lets the player walk off between the texts.
- **`confiscation_all`** is a variable of ours: only who lost the whole party gets Nora's scene on (5,3) (`baseline/event/confiscation` B7).
- **The last monster of the shelter released** with an empty party: Nora comes with the Nudiflot. Upstream has nothing for that.
- **`Seen Candy`** asks for `seencandy` and not for the town on the phone's map, as in Timber Town: an old save can have the town without the trip.
- **The soldier in the café asks again after a NO.** Upstream's NO, under the cursor, loses the tale for good. After the tale it is over, as upstream. An old save with
  the NO hears the answer once more and is then asked.
- As decided in STORY.md: Henrik's last line, the trades, Tillie's two paintings, "quiet".
- **`get_player_monster`** takes more than one value, for Joanie's two fossils.
- **The Achievement Maniac** gives his mission. NO and YES played: he gives the book and takes nothing, so nobody loses by it.

### What is behind the doors today

| Door                          | What a child finds                                                                                                | Way back                     |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Hospital (14,34)              | STORY-0309                                                                                                        | Yes                          |
| Greenwash's front (25,23)     | The guard stands before it until Looten is beaten                                                                 | -                            |
| Greenhouse (30,21)            | Greenwash, trainers of level 10 to 26 and Looten with four of 30. Gives the aardant. Not checked yet (0305, 0306) | Yes, before and after Looten |
| Route 6                       | STORY-0302. (14..19,0) lead down only, as upstream                                                                | From (30,0), and by swimming |
| Candy Port                    | The captain, the inn and Diamond Hill, not checked yet (STORY-0304)                                               | Yes, both doors              |
| Route C (39,28..35), by water | Shut until STORY-0308                                                                                             | -                            |

**The boat**: `seencandy` is set in the town, from any side, and Candy Port is on the captain's list from then on. Played from every town with
the captain. Who asks the captain while swimming hears "This way is not open yet.", until STORY-0304 opens the port for swimmers.

### Result for each baseline fact

| Baseline            | Pass               | Not checked, or not the same                                               |
| ------------------- | ------------------ | -------------------------------------------------------------------------- |
| spyder_candy_town   | B2 to B8           | B1: the look and the tune were not compared                                |
| spyder_candy_cafe   | B2 to B6           | B1 look; B7 changed as decided                                             |
| spyder_candy_scoop  | B2, B5             | B1 look; B3, B4: both shops open, their goods and prices were not compared |
| spyder_candy_house1 | B2 to B4           | B1 look                                                                    |
| spyder_candy_house2 | B2 to B4           | B1 look                                                                    |
| spyder_candy_house3 | B2 to B4           | B1 look                                                                    |
| confiscation        | B2, B3, B4, B6     | B1: the way in by the port was not played; B5, B7 changed: nobody is stuck |
| sell-the-paintings  | B1 to B4, B6 to B8 | B5 changed as decided: every pair played                                   |
| candy-trades        | B1, B3, B6, B7, B9 | B2, B4, B5, B8, B10 changed as decided                                     |
| candy-garden        | B1 to B5           |                                                                            |

Walkability: `qa/walkability.ts --live 12`, no differences in the six maps, `confiscated` and `swimming`. `qa/interactables.ts`: the one failure is "quiet", which is
ours. `qa/draw-order.ts`: no faults.
