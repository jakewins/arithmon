# QA: STORY-0312

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_omnichannel3`, `spyder_omnichannel4`, `spyder_radiotower`, `baseline/battle/spyder_omnichannel_beaverbrook` and `baseline/event/radio-announcement`. It lands together with STORY-0313 and STORY-0314.

## Facts

| Fact                  | Verdict | Seen                                                                                                                                                     |
| --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Floor 3 B1 to B3      | pass    | Whole map beside upstream's, tune, walkability, the stairs walked down                                                                                   |
| Floor 3 B4, B5, B8    | pass    | Strauss, Carnegie and Byrne: sight, party, words, gone afterwards (battles ended by script). Wild Xeon-2 31 and Dark Robo 30                             |
| Floor 3 B6, B7        | pass    | `qa/interactables.ts`                                                                                                                                    |
| Floor 4 B1 to B5      | pass    | Map, tune, walkability, the lift, the plates from outside and from inside the lift, with and without the pass                                            |
| Floor 4 B6, B7        | pass    | `qa/interactables.ts`                                                                                                                                    |
| Floor 4 B8, B9        | pass    | Both films to the end, free after each. Wild Dark Robo 31 and Xeon-2 30                                                                                  |
| Tower B1 to B7        | pass    | Map, tune, walkability, both ways of the lift, everybody's place and words                                                                               |
| Beaverbrook B1 to B6  | pass    | `qa/tower.png`. Real win at level 100: 1100 money, all three texts, walks, `kernelquest:yes`. B3: 10 s with quick keys, the other two times not measured |
| Beaverbrook B7        | pass    | Differs by choice: after a real loss at level 5 nothing follows, he wakes in the clinic, and the scene comes again                                       |
| Beaverbrook B8        | pass    | With a fainted party he goes to the clinic, no scene                                                                                                     |
| Announcement B1 to B5 | pass    | All 21 pages, three times; also when he left the tower before it (B5 differs by choice: it runs to its end)                                              |

## Tried to break

- **A draw** (by script): as a loss. The battle can be fought again.
- **Right after the win**, all of the scene comes first, then the question. A technique too many: which one shall go. An evolution: "Allow evolution?", NO first, so mashed keys change nothing; YES evolves. With a full bag too.
- **Keys**: Space mashed, all keys in turn, Up and Space held: one battle, no other screen, free after it.
- **Saves** after the scene and after the announcement, each loaded: free to walk, nothing comes twice.
- **Afterwards**: Zoolander, Donald, Mom and Dante say their lines. Dante says that his PC is broken and asks for help. Worm and the Duke can't be reached behind their desk.
- **Old saves** in the tower and on floors 3 and 4, ten cases, each loaded twice: rows 16 and above without the win go on before the lift, with the board too.
- **My own simulation** (500 runs, strongest / any): Beaverbrook at level 45 with 2 helpers 85 % (journal 87), at level 40 with any technique 31 % (journal 34).

## Notes

- If the second machine falls by its own technique before anybody hurt it, the prize is 550 instead of 1100. That is the battle's rule for all trainers, not this story's. Not compared with upstream.
