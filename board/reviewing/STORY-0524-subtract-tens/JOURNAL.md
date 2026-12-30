# STORY-0524 Journal

## 2026-12-30: Implemented

`1-nbt-c6.ts` takes tens from tens, 10 to 90.

- **Take away** (50%): "What is 70 - 30?"
- **In tens** (25%): "7 tens - 3 tens = ? tens"
- **Missing part** (25%): "80 - ? = 20"

The hints think in tens ("7 tens take away 3 tens is 4 tens."). There is no written method. Likely mistakes: the zero forgotten, added, and one to three tens off.

### Evidence

- `1-nbt-c6.test.ts`: multiples of 10, the three variants, nothing left in 2 to 10% (5.9% in 50,000 problems), and another multiple of 10 among the choices. `problems.test.ts` solves 1,000 problems from the shown text, and a local script solved 20,000 of this skill and 20,000 of 1.NBT.A.1 with no fault.
- Radio: the right answer is the smallest to the largest of four in 32, 25, 22 and 21%. Weakest variant: in tens, smallest in 38%.
- `qa/math-variants.ts`: 0 faults of 141 for all 19 skills. `qa/math-keys.ts`: PASS. Looked at `qa/screenshots/math-1.NBT.C.6-` `take_away`, `in_tens` and `missing_part`, `-numeric-input` and `-radio`, all also with `-hint` and `-wrong`, and at four sets of hints.
- Format, lint and types pass. 867 tests passed five times in a row.
- Ten saves from the game (five as on `main`, five older) load with nothing closed or changed, as do 57,960 simulated skill records.

### The mix of problems with 0546, 0523 and 0524

Kindergarten share of the next 60 problems from a save, `main` → now:

| Save | 85% right | 65% right |
| --- | --- | --- |
| start | 31 → 19% | 40 → 37% |
| 1.NBT.B.2 still closed | 29 → 15% | 37 → 33% |
| 1.NBT.B.2 just open | 27 → 10% | 32 → 23% |
| middle of grade 1 | 25 → 7% | 26 → 16% |
| nearly done | 31 → 12% | 32 → 21% |

The longest run of kindergarten problems is not longer in any of these. With 19 skills, a player who has mastered all gets 10.4% kindergarten problems.

Limits in `skilltree.test.ts`, worked out again for 19 skills: the struggling player's kindergarten share is above 18.5% (the old rules give 18.8%, the game 19.3%), and the master's is below 12%.
