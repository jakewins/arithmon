# Journal: STORY-0292

## 2026-12-31: built

The three maps came with STORY-0238. Our engine already ended an event at a lost battle, so three of upstream's faults were never in our game. New here:

- **Thri's question has no way back** (`must_choose`). Whoever went back at it in the live game, and so lost the gift, is asked again when they speak to Thri.
- **Wan and Tu say what is still to do** until all five monks are beaten (`battle_outcome player,won,a:b:c`, for all of them).
- **Billie's encounter** is back. The win and the six entries of the Tuxepedia are noted right after the battle, not after Billie has walked away, because the player can save
  in between.

### Decided by the coordinator

Yangchen's monsters stay without the Fire techniques. The difficulty stays. No other monster can get those techniques: only the cheat name fills the same variables with the player's own.

### Losses

Lost twice to each of the twelve on the two floors and to Thri, and to Billie with two of the choices. Each time: at the last centre, all monsters healed, the same money, free to walk, no question,
no technique machine, and the same fight again on the next visit.

- **Healing**: each of the ten monks, Wan and Tu heal the whole party after they are beaten, free. So every one of the first twelve fights can be started at full health. Between Thri and Billie nobody heals.
  Down the stairs and to the centre of Flower City is always possible, except between Thri's gift and Billie, who bars the way.
- **To do again after a loss**: only the way back and that one fight. Beaten monks and masters stay beaten, and the experience stays. After a loss to Billie: up to the top floor and over the line, not Thri again.

### STORY-0282, held items

Only one thing touches it: Kataro gets a `wood_berry`. It goes into Kataro's bag, no monster holds it, and upstream's trainers use only items that `mods/ai_items.yaml` names. The berry is not there. So it does
nothing in upstream, and nothing in ours. Nothing is held back. The criterion of 0282 "Kataro's monster in the dojo uses its wood berry" is not what upstream does.

### How hard it is

60 battles for each number: one of the five first monsters at the level, helpers two levels lower (Cardiling, Aardorn; with five also Cairfrey, Polyrock, Pigabyte), full health, no items, always the
strongest technique that can be paid. In brackets the sums in one battle.

| Fight     | 2 helpers: 20 | 25       | 30        | 35       | 5 helpers: 20 | 25        | 30        | 35        |
| --------- | ------------- | -------- | --------- | -------- | ------------- | --------- | --------- | --------- |
| Iroh      | 8% (10)       | 42% (10) | 88% (11)  | 100% (8) | 100% (14)     | 100% (12) | 100% (10) | 100% (8)  |
| Yangchen  | 32% (8)       | 63% (8)  | 100% (9)  | 100% (7) | 100% (15)     | 100% (10) | 100% (9)  | 100% (6)  |
| Kataro    | 65% (5)       | 100% (3) | 100% (3)  | 100% (2) | 100% (5)      | 100% (3)  | 100% (3)  | 100% (2)  |
| Sokka     | 8% (6)        | 45% (7)  | 88% (8)   | 100% (6) | 62% (13)      | 100% (9)  | 100% (8)  | 100% (6)  |
| Toph      | 0% (9)        | 25% (8)  | 83% (14)  | 100% (7) | 5% (25)       | 73% (17)  | 100% (13) | 100% (7)  |
| Wan       | 22% (13)      | 52% (13) | 100% (10) | 100% (7) | 92% (18)      | 98% (15)  | 100% (11) | 100% (7)  |
| Saturn    | 0% (3)        | 0% (3)   | 32% (8)   | 80% (9)  | 0% (9)        | 3% (12)   | 57% (19)  | 98% (13)  |
| Hephastus | 0% (4)        | 5% (6)   | 28% (13)  | 95% (8)  | 5% (17)       | 32% (16)  | 100% (16) | 100% (9)  |
| Hermes    | 2% (6)        | 10% (8)  | 95% (9)   | 100% (7) | 78% (14)      | 98% (12)  | 100% (9)  | 100% (7)  |
| Orion     | 7% (6)        | 15% (7)  | 87% (11)  | 100% (7) | 83% (17)      | 100% (12) | 100% (12) | 100% (7)  |
| Ares      | 0% (5)        | 0% (5)   | 8% (8)    | 65% (10) | 0% (11)       | 3% (12)   | 70% (15)  | 95% (11)  |
| Tu        | 0% (5)        | 0% (7)   | 53% (12)  | 90% (10) | 8% (15)       | 87% (18)  | 100% (16) | 100% (11) |
| Thri      | 45% (2)       | 72% (3)  | 93% (4)   | 100% (3) | 100% (3)      | 100% (2)  | 100% (3)  | 100% (3)  |
| Billie    | 0% (2)        | 2% (3)   | 50% (8)   | 90% (9)  | 17% (9)       | 82% (13)  | 100% (14) | 100% (10) |

The dojo trains the party itself: its monsters give five times the plain experience, as every trainer's do. Wild ones give two or three times. The whole way, 30 runs each, with a new try after each loss and no other training:

| Start               | Losses (most runs) | Sums (most runs) | Turns | First monster after Wan, after Tu, at the end |
| ------------------- | ------------------ | ---------------- | ----- | --------------------------------------------- |
| level 20, 2 helpers | 9 (6 to 21)        | 205 (155 to 253) | 335   | 35, 46, 47                                    |
| level 20, 5 helpers | 5 (2 to 9)         | 256 (169 to 323) | 404   | 26, 39, 40                                    |
| level 25, 2 helpers | 5 (1 to 9)         | 162 (114 to 213) | 234   | 36, 46, 47                                    |
| level 25, 5 helpers | 2 (0 to 5)         | 162 (131 to 215) | 231   | 33, 42, 44                                    |
| level 30, 2 helpers | 2 (0 to 5)         | 134 (90 to 178)  | 177   | 40, 48, 48                                    |
| level 30, 5 helpers | 0 (0 to 0)         | 125 (88 to 152)  | 164   | 39, 45, 46                                    |

"Most runs" is the middle 80%. The runs take the fights in the order of the table and evolve only by level.

### Old saves

The four placeholders are in the journal of STORY-0291: without the Dojo Pass the save goes on at the clinic of Flower City. They had one trainer, Zhao on the top floor, whom no event asks about today.

### Result for each fact

| Baseline                | Same             | Differs                                                                                                                           |
| ----------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| map/spyder_dojo2        | B1 to B4, B6     | B5: with one to four beaten Wan speaks too                                                                                        |
| map/spyder_dojo3        | B1 to B4, B6     | B5: the same for Tu                                                                                                               |
| map/spyder_dojo4        | B1 to B7         |                                                                                                                                   |
| battle/spyder_dojo_wan  | B1 to B4, B6, B7 | B5: see above. B1: Hephastus paid $1,200 and Tu once $1,200. In both games a monster that nobody hurt before it fell pays nothing |
| battle/spyder_dojo_thri | B1 to B7         |                                                                                                                                   |
| event/thris-gift        | B1 to B6         | B at the question does nothing                                                                                                    |

Walkability: no differences in all seven states. All doors lead to upstream's tile and direction. Every fight was won for real once.

### Not checked

- The pathway of a child who trains elsewhere first. Where wild monsters are strong enough was not looked into.
- The simulation evolves by level only and uses no items, so real play is somewhat easier.

## 2026-12-31: reviewed, PASS

By an agent that did not write it, on `main` fd0d5b01.

- **Losses**: real battles with a Nut 6 and an ill Rockitten 5, after a load right in front of each of the twelve and Thri, and to Billie with the five choices other than Budaye. Each time healed, the same money and bag, free to walk, nothing asked or given.
- **Thri's gift**: a save made by today's `main` after B at the question is asked again, gets one monster, and Nimrod's guard is gone. Ten saves of that version, beside the masters and on the line, go on.
- **Between Thri and Billie** the menu opens, with the bag and the save. After a loss to Billie the player is free, and Billie comes again on the way up.
- **Money**: upstream's battle was traced. Hephastus' Mystikapi blows itself up in the first turn, with nobody having hurt it, and pays nothing. The other three pay $300 each. The explanation above is right.
- **Difficulty**: an own simulation, 400 battles each with two helpers, at level 25, 30 and 35: Toph 24%, 91%, 100%; Saturn 0%, 21%, 84%; Billie 2%, 40%, 90%. The table above has only 60 battles for each number, so its numbers can be off by 10 or more.
- Corrected above: every trainer gives five times the experience, not only the dojo's.
- Baselines: `qa/walkability.ts` finds no differences in all seven states.
