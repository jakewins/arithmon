# STORY-0546 Journal

## 2026-12-30: Implemented

One factor on the wait of a known skill (box 2 or higher) in `skilltree.ts`:

`wait = BOX_WEIGHT[box] * (1 + 30 * share ^ 9)`

`share` is how many of the asked skills above it are known now, divided by one more than all of them. "Above" means every skill that needs this one, directly or not. So a skill fades only while the harder skills go well, and a skill with nothing above it never fades. It names no grade. After a wrong answer the skill is in box 0 and has no factor.

`BOX_WEIGHT`, the pass mark and the saves are unchanged.

### Results

Simulated with 1,500-3,000 players for each row. "Mastered" is 85% right, 150 problems done, all Kindergarten skills passed. "Struggling" is 85% right in Kindergarten and 40% in grade 1, 500 problems.

| | Before | Now | Criterion |
| --- | --- | --- | --- |
| Mastered: Kindergarten in the next 60, save from `main` | 29.4% | **11.6%** | 12% |
| Mastered: every Kindergarten skill in the next 150 | 100% | 100% | yes |
| Mastered: the same share if the player had this rule from the start | 29.4% | 13.7% | - |
| Struggling: Kindergarten share | 21.8% | 21.0% | within 1 point |
| Struggling: longest run without an easy problem | 18.2 | **18.7** | not longer |
| Problems until a missed easy skill comes back (median, 90%) | 7, 8 | 5, 7 | 10 |
| Problems until all skills were seen, 80% right | 71 | 65 | not later |

**One criterion is missed by a little:** the longest run is half a problem longer. The next table shows the choices. No setting met everything.

| 1 + F * share ^ P | Mastered, next 60 | Every one in 150 | Struggling share | Run (18.2 before) |
| --- | --- | --- | --- | --- |
| F 40, P 8 | 10.6% (from the start) | 100% | 20.1% | 19.6 |
| F 45, P 9 | 11.5% (from the start) | 100% | 20.6% | 18.8 |
| **F 30, P 9** | 11.6% (13.7% from the start) | 100% | 21.0% | 18.6 |
| F 40, P 10 | 11.6% | 100% | 21.1% | 18.5 |
| F 100, P 12 | 11.8% (from the start) | 94% | 21.1% | 18.4 |

A share of all skills above, asked or not, keeps the run at 18.1. But then Kindergarten would stop fading as soon as grade 2 skills are added, because those are not asked yet.

With two more grade 1 skills (STORY-0523 and 0524) the shares are 8.5% and 10.6%.

### Watch with grade 2

With the 42 planned skills, a known easy skill of a player who is right 97% of the time can wait about 500 problems. Look at `FADE` again when the grade 2 skills are in.

### Evidence

- `skilltree.test.ts` plays the game's own skills: under 15% Kindergarten for a player who mastered them, every one still asked within 150, and a missed one back within 10 problems. The two tests of STORY-0545 pass. The limit for the struggling player is 20%, what the rules before STORY-0502 give with 17 skills.
- `save.test.ts` asked 28 problems without an answer and expected all skills. Faded skills come later, so it now asks 300.
- Ten saves made in the running game and 57,960 simulated skill records load without any change.

## 2026-12-30: Review passed

Own simulation. Kindergarten in the next 60 problems of a save from `main` (17 skills), on `main` and with this rule and the two new skills of STORY-0523 and 0524:

| Problems done | 95% right | 85% right | 60% right |
| --- | --- | --- | --- |
| 6 | 29 to 13% | 32 to 22% | 49 to 48% |
| 35 | 28 to 5% | 28 to 9% | 39 to 35% |
| 150 | 30 to 4% | 29 to 8% | 30 to 22% |

- **He forgets a skill:** it comes back 5 problems after the miss (7 in 90%), and 12 times in the next 60. But it takes longer until he is asked and can miss it: 60 problems for K.OA.A.5 (181 in 90%), before 14 (32).
- **Never asked again:** does not happen. The longest wait at 97% right is 173 problems with 19 skills.
- **Stuck on one skill:** no. No skill came twice in a row. One forgotten skill takes at most 25% of the problems, before 14%.
- **Good in one branch, weak in the other:** this player pays for the fading. With 90% right in OA and 35% in NBT, 55% of all answers are right, before 62%. Weak skills are 64% of the problems, before 52%. The longest run of wrong answers is about the same (5.1, before 4.7). Accepted, but not good to let it grow.
- **Struggling player:** see the note on the limit in the journal of STORY-0524.
- **Longest wait with grade 2:** a cap of 60 on `waitOf` keeps it at 166 problems with 35 skills, and 353 without. Kindergarten is 4% at 85% right with the cap. Better do it together with the first grade 2 skill.
- 20,000 random skill trees with old saves: nothing closes, no record changes, every new skill is asked.
