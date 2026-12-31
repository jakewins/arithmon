# STORY-0313: journal

## 2026-12-31: built

Route E, Route B and the data centre came with STORY-0238. New: the doors in the water to Route E are open (`water.ts`), the seven computers have events of our own, and the Kernel uses `wild_encounter_to_win`.
**Lands together with STORY-0312.**

### Result for each fact

| Baseline               | Same             | Differs on purpose                                                                | Not checked                                      |
| ---------------------- | ---------------- | --------------------------------------------------------------------------------- | ------------------------------------------------ |
| map/spyder_routee      | B1 to B8         |                                                                                   | B1: the look at night                            |
| map/spyder_routeb      | B1 to B6, B8, B9 | B7: after a loss Electra does not count as beaten, and fights again               | B1: the look at night                            |
| map/spyder_datacenter  | B1 to B10        |                                                                                   | B7: the rate of wild monsters was not counted    |
| event/data-centre-quiz | B1               | B2: "Correct!" once, then free. B3: "Wrong!", then ask again. B4: only "Correct!" |                                                  |
| event/wild-kernel      | B1, B3, B4, B6   | B2: a loss and a flight leave `kernelquest:yes`. B5: so Billie doesn't come then  | A catch in the browser (in the code it is a win) |

- **Played by keys** in one go in parts: clinic, Mom and the hacker, over the river, Calliope, Aiolos, Billie, the five of Route B, the five of the data centre, the box, the Kernel. All prizes, last words and parties as recorded.
- **Real battles**: all twelve trainers and the Kernel won at level 100. The Kernel and Electra lost at level 5: the player wakes in the stored café, and can fight again. The flight from the Kernel was ended by the test.
- **Computers**: at all seven B, a wrong and the right answer. Tests with the real events for all seven, and for the Kernel with win, flight, loss and draw.
- **Saves**, saved and loaded at each step, with a try at Timber Café's PC: after the last battle, told in the clinic, sent off, south bank, after Calliope, Aiolos, Billie and Electra, at the door, after the computers, before the
  Kernel, after a loss, after a flight, right after the win (Billie's words then come in full) and after Billie. The place is the same each time.
- **PCs**: all eight broken with `yes`, all eight work with `done`. Billie's works all the time. After the win no wild monsters come in the data centre.
- **Two events on one step**: a wild monster, then Onnes or Chomsky, by day and at night (Ouroboutlet).
- **Keys**: a direction held, and the same with mashed Space, at seven triggers; at Chomsky only held. One scene each, the player is free after it.
- **Old saves**: without the board, a save on Route E, Route B or in the data centre goes on in Leather Town. Route E was missing in that list, and nobody could leave it. With the board the place stays.
- `qa/walkability.ts --live` on the three maps, on Route E, Timber Town and the tunnel also with the board: no differences but the garden's two doors (STORY-0314). There are baselines for the first state of each map only; the later
  states differ in characters. `qa/interactables.ts`: Route E 6, Route B 15, data centre 35 work, 0 fail; Electra from (16,36) and computer 8 from (14,14) not by the script, but both were played.

### How hard

60 fights each, a party of level L and helpers two levels lower. "In one go" is without healing.

| Strongest attack / any attack, % won     | L45, 2  | L45, 5  | L50, 2  | L50, 5  | L55, 2  | L55, 5  | L60, 2  | L60, 5  |
| ---------------------------------------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Calliope                                 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| Aiolos                                   | 100/98  | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| Electra                                  | 85/53   | 100/100 | 98/90   | 100/100 | 100/97  | 100/100 | 100/100 | 100/100 |
| Cytherea                                 | 98/97   | 100/100 | 100/95  | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| Nephthys                                 | 90/72   | 100/100 | 97/88   | 100/100 | 98/98   | 100/100 | 98/100  | 100/100 |
| Sedna                                    | 100/95  | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| Calypso                                  | 93/68   | 100/100 | 98/90   | 100/100 | 100/100 | 100/100 | 98/100  | 100/100 |
| Onnes                                    | 85/52   | 100/97  | 97/78   | 100/100 | 95/92   | 100/100 | 100/98  | 100/100 |
| Chomsky                                  | 100/95  | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| Fermi                                    | 85/40   | 100/98  | 95/82   | 100/100 | 98/87   | 100/100 | 100/93  | 100/100 |
| Bayliss                                  | 98/73   | 100/100 | 100/83  | 100/100 | 100/88  | 100/100 | 100/98  | 100/100 |
| Lagrange                                 | 98/70   | 100/100 | 100/88  | 100/100 | 98/98   | 100/100 | 100/100 | 100/100 |
| Kernel                                   | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| Route E+B in one go                      | 2/0     | 63/12   | 8/0     | 95/50   | 17/0    | 100/83  | 25/0    | 100/90  |
| centre with wild, Onnes, Chomsky, Kernel | 8/5     | 80/27   | 48/2    | 95/52   | 73/7    | 100/68  | 80/10   | 100/88  |

### Open

- **Finding the way.** The hint comes only after a talk with one of the five in Cotton Town's clinic. It said "north-east of Timber Town", but the way is in the water at the town's south-east edge, (33,39) going down. Changed to "south-east" in the review.
- **The surfboard** is needed. Mom gives it on (17,20) in Timber Town after a win over Arachne. The story can be finished without that win, and nothing then says what is missing. Scoop stays open, and its upper door leads onto Mom's tile.
- **The garden.** With the gold pass the doorman says "Please, come in", and the doors behind do nothing. Smallest fix once STORY-0308 has landed: take the two doors out of `left-out-events.yaml` and put
  `spyder_timber_walledgarden1` into `SHUT` in `water.ts`. Then the door says "This way is not open yet.".
- **STORY-0308** changes the same list in `water.ts`: on a conflict take its version without the line for `spyder_routee`.
- Calliope's "little squirt" waits for the user.

## 2026-12-31: review passed

See `QA.md`. The hacker now says "south-east". Rebased on STORY-0308: both routes are out of the list in `water.ts`, and the test of shut doors uses Candy Town. Lands together with STORY-0312 and STORY-0314.
