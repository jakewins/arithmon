# STORY-0311 QA

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_omnichannel1`, `baseline/map/spyder_omnichannel2`, `baseline/event/omnichannel-screens`
and `baseline/battle/spyder_omnichannel_enforcer`. Real browser and real keys; the player was mostly put near the place first.

| Fact | Result | Evidence |
| --- | --- | --- |
| hall B1, floor 2 B1 look, music | pass | eight pictures compared, four of them below. `music_omnichannel` heard in the hall only; floor 2 has the same event |
| hall B2, floor 2 B2 walking | pass | see Walkability |
| hall B3, floor 2 B3 doors | pass | walked: street to hall, floor 4 down to the street on the right-hand stairs, two of the left-hand ones, up to floors 2 and 4. The rest by data |
| hall B4 Ethan, Talbot | pass | `qa/interactables.ts`: hall 8 work, 0 fail; floor 2 3 work, 0 fail. Texts from upstream's keys |
| hall B5 William | pass | won and lost for real: words, Elowind 36 and Cardiwing 36, 720, gone on the next visit |
| hall B6, Enforcer B1 | pass | thrown out to (17,10) facing down, with taps, up held 9 s, up and A held 12 s, three ways of mashing. Free to walk each time |
| Enforcer B2 to B4 | pass | won (350, "It is I who must scram!", gone) and lost (comes again). After a loss healed in the cafe, 0 health in two clinics |
| hall B7, B8, screens B1 | pass | no way to the nurse before the PC, "Screen active!" |
| floor 2 B3 to B8, trainers | pass | all five won for real; Schwartz, Tohei and Bettger lost for real: words, teams, prizes, gone on the next visit. Techniques not compared |
| floor 3, Strauss, Carnegie, Byrne | pass | won and lost for real, against the baseline of STORY-0312: words, teams, 760 each, gone on the next visit |
| screens B2 to B4, floor 2 B9 | pass | the PC from all three tiles and with A held. The nurse: out of reach, then one pass with 999 of three things in the bag, silent the second time, also when the pass is gone |
| floor 2 B10, screens B5 wild machines | pass | 29 machines in 316 steps on the four floors, Dark Robo and Xeon-2, 30 and 31 |

## Walkability

`qa/walkability.ts --live 4`: no differences in the hall (`--from 2,12`) with the screen up and down, nor on floor 2. Floors 3 and 4 against the baselines of STORY-0312, computed only: no differences.
`qa/draw-order.ts`: no faults in the hall and on floor 2.

## Side by side

![The Enforcer](qa/enforcer-1.png)
![The screen](qa/shut-1.png)
![The PC](qa/pc-1.png)
![The pass](qa/nurse-4.png)

Only the letters differ, also in the nurse's three pages. In the one with the glass gone the player stands elsewhere.

## The false cure

Nobody can lose the real cure. It is set in one event, upstream and here. That stands behind the hospital's screen, on (5,15) and (6,15), and there is no way round those two tiles. The screen asks for
the aardant, which only Looten gives, only after a win; a loss and a draw give nothing (played). How the player got to the town, by land or water, does not matter. Results are only ever added, so the win
stays. Cure taken, saved and loaded twice: still there. The screen held against held and mashed keys.

For STORY-0305 and 0309: if the aardant or the cure ever comes without a win over Looten, `takeBackFalseCure` has to go.

## Old saves, each loaded twice

| Where | Without the real cure | With it |
| --- | --- | --- |
| floors 1 to 4 | on the street at (17,10) | where it was; from a tile with furniture, on the next free one |
| radio tower, no pass | on the street at (17,10) | floor 4 at (10,2) |
| radio tower, pass | | where it was |

The second load leaves everybody where they are. All can walk; at Schwartz's sight he fights at once, as he should.
With the surfboard the rule does not apply: from floor 4 without the cure the way down is open, past one fight with the Enforcer.

**In the radio tower with the pass**: from row 17 the way out is free, down all stairs to the street. Above row 16 are Beaverbrook, Zoolander and Donald, and the way out crosses row 16, where Dante and
Billie come and the last battle starts (mk01 Alpha and Beta 55). A loss leads to the last clinic, and the tower is shut until STORY-0312. A win was not played.

## The lift

All four sides of the two plates, with and without the pass: the right sentence. Ours fits in two lines at 512x288 and 1024x600 ([picture](qa/lift-512.png)). Held and mashed keys at the plate and in the lift: nothing
happens, and the player can walk on.

## Two events on one step

- Machine, then trainer: Bettger, Dempsey, Strauss, Byrne. After a loss to the machine the trainer does not come.
- Machine, then door: stairs of floors 1 to 4, the street, the lift. The player arrives and can walk.

## A weak party

One monster of level 3 from a far corner of each floor: it lost to the first machine and woke in the clinic, free to walk. The builder's odds for level 30 were not repeated.

Own simulation, 600 runs, two helpers, in percent (strongest / any): Enforcer at 35 87 / 72 (journal 85 / 72), Schwartz at 35 91 / 50 (91 / 51) and at 40 any 72 (73), Tohei at 35 any 99 (99).

## The way here today

By our collision on all maps there is a way on foot from Cotton Town to Greenwash and back: Route 2, City Park, Leather Town, Routes 3 and 4, Flower City, Nimrod, Route 5, Timber Town, the tunnel, Route 6, Candy Town.
The story's guards on it were not played.

## Deliberate differences

- The lift is held back until STORY-0312.

## Fixed in the review

- The journal said that a loser wakes without health in the whole game. Only in a clinic.
- `takeBackFalseCure` uses `battleCount`.

## Not checked

- A win in the radio tower, and what follows it.
- The way here with the story's guards, played.
- Live keys on floors 3 and 4 for walkability, and their pictures: STORY-0312.
- The techniques of the trainers' monsters; Ethan's and Talbot's pages by eye.
