# QA: STORY-0313

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_routee`, `spyder_routeb`, `spyder_datacenter`, `baseline/event/data-centre-quiz` and `baseline/event/wild-kernel`. It lands together with STORY-0312 and STORY-0314.

## Changed in the review

- **The hacker says "south-east of Timber Town"**, as the coordinator asked. A deliberate difference: upstream says "north-east". Followed with keys: `qa/the-way-from-timber-town.png`.
- **Rebased on 23f1b365**, with STORY-0303 and STORY-0308. Route E was the last map in `SHUT_BY_WATER`, so that rule, its test and its arguments are gone. `SHUT` still holds the Dragon's Cave. The way from the river to Billie's last words was walked again after that, and the doors between Candy Town and Route C too.
- Route B's upstream walkability was not verified. Made again: 183 tiles, 540 steps, no mismatch.

## Facts

| Fact                     | Verdict | Seen                                                                                                                                         |
| ------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Route E B1 to B4, B7     | pass    | Map by day and by night beside upstream's (only animated flowers differ), tune, walkability on foot and swimming, doors, "Stop right there!" |
| Route E B5, B6           | pass    | Parties and words. Calliope lost to for real                                                                                                 |
| Route E B8               | pass    | From source: no such event                                                                                                                   |
| Route B B1 to B6, B8, B9 | pass    | As above, all five trainers' parties and words, Billie, the sign                                                                             |
| Route B B7               | pass    | Differs by choice: Electra fights again after a real loss                                                                                    |
| Data centre B1 to B6     | pass    | Map, tune, walkability, door, the way over computers 10, 8 and 5. All five trainers: party, words, beaten once (battles ended by script)     |
| Data centre B7           | pass    | By day Pythwire 49 and 50, Sockeserp 40; at night Ouroboutlet 45 to 50; nobody after the quest. The rate was not counted                     |
| Data centre B8 to B10    | pass    | `qa/interactables.ts`                                                                                                                        |
| Questions B1 to B4       | pass    | All seven: each wrong answer, Back, the right one, each again after a load. B2 to B4 differ by choice. An open computer asks no more         |
| Kernel B1, B3, B4, B6    | pass    | `qa/data-centre.png`, all of Billie's words before the first step                                                                            |
| Kernel B2, B5            | pass    | Differ by choice: only a win or a catch ends the quest                                                                                       |

## The whole end in one go

With keys, battles decided by script, wild monsters off: lift, last battle, announcement, four floors down, Cotton Town, the clinic, Mom and the hacker, Paper Town, the boat, Timber Town, the river, Route E, Billie and five trainers on Route B, three computers, the Kernel, Billie, and a working PC.

## Tried to break

- **The PCs**: all eight work before the last battle and after the quest, and all eight say "Kernel panic - not syncing: Fatal Machine check" in the four steps between, each after a load.
- **A seventh monster** caught meanwhile goes to the shelter, with 0 and with 30 in it, is there after a load, and can be fetched after the quest.
- **The Kernel**, for real: lost, fled from: the quest stays open, he fights again, also after a load. Won, caught with a full party, caught with a full shelter too: the quest is done, the PCs work.
- **Real losses at level 5 without money** to Calliope, Electra, Nephthys, Chomsky and Fermi: wakes healed in the stored café, and each fights again after a load.
- **Back by water** from the data centre to Timber Town, weak and poor, trainers beaten: open.
- **Old saves**: twelve cases on the three maps, each loaded twice.
- **My own simulation** (300 runs): Fermi at level 45 with 2 helpers, any technique 42 % (journal 40); Routes E and B in one go at level 45 with 5 helpers, strongest 66 % (journal 63).

## For the coordinator and the user

- **Without the surfboard** nothing is said at the river: A does nothing. Mom gives it on (17,20) after a win over Arachne; without that win she doesn't come, and nobody says why. As upstream, and Scoop stays open, so nothing is lost for good.
- **What tells a child what to do**: Dante speaks of a network problem, but only the five in Cotton Town's clinic lead on. They stay there until the quest is done.
- **The questions** are not for a first grader: three are numbers in binary, four ask for heights and weights that differ by one or two. But a wrong answer costs nothing, there are three names, and at the three computers on the way the first one is right.
