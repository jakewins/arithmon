# Journal: STORY-0281

## 2026-12-30: built

- A monster is healthy, infected or immune (`src/game/model/plague.ts`). Saves keep it.
- **In battle**: an infected monster that attacks sneezes on a foe that can catch it, 1 in 8. The foe is then ill, so against each foe
  at most one attack is lost.
- **Events**: `char_plague`, `quarantine`, `party_infected` and `char_healed` work as upstream's.
- **PC**: an infected monster cannot be stored. It says so in upstream's words.
- **The seizure at the entry of Candy Town stays out** until STORY-0303 (`left-out-events.yaml`). Until then nothing takes a monster: the café
  acts only after `confiscation_done:yes`, which only the seizure sets.

### Deliberate differences

- A shelter that was never made counts as empty (decided). Upstream's café locks the player in for good.
- The café's PC opens during Kernel's quest for a player without a monster. Upstream's never does, and the door lets nobody out without one.
- Who sneezes does not pay Dark Power. Upstream has none; here the technique did not happen.
- The cure makes the party immune just before Billie's battle, not after it. Our engine ends the event of a lost battle. So a loss,
  or leaving while Billie walks in, keeps the cure.

### Old saves

- Monsters in them are healthy, also those of a player who already has the Botbot.
- Whoever took the cure in an older version, where it did nothing, has an immune party after loading.

### What an ill monster means until the cure

- The child sees "Ah ... Ah. NUT held in a sneeze." after each attack of it that does harm, and now and then the sneeze itself. Nothing else shows it.
- It costs at most one attack against each foe, no health and no Dark Power.
- It cannot be put away at the PC. With six ill monsters, new ones go to the shelter and cannot join until the cure. A search of all
  events found none that needs a free place or a healthy monster to go on.
- The only cure within the maps is the hospital in Candy Town, behind the `aardant` of Greenwash.

### Result for each fact

| Baseline            | Same                       | Differs                                                                  | Not checked                                  |
| ------------------- | -------------------------- | ------------------------------------------------------------------------ | -------------------------------------------- |
| mechanic/plague     | B2 to B6, B8, B11, B12     | B10: the hospital's cure only, until STORY-0303                          | B1 and B9 from the code only; B7 the same    |
| mechanic/quarantine | B1 to B5, B7, B8, B10, B11 | B3 without a shelter (the Nudiflot); B9 the cure comes before the battle | B5 Trafford; B12; Henrik leaving, to the end |

### Evidence

- `plague.test.ts`: the dice on both sides of 1 in 8, ill, immune and healthy foes, the change only when it is told, quarantine with some, all, none
  and nobody, one back by chance, a full party, saves old and new, and the café with and without a shelter, also with a load in the middle.
- Running game, with upstream's own seizure put in for the check: some, none and all infected; no shelter, a monster in the shelter, and
  Kernel's quest. Each time the player saved and loaded in the café and walked out with a monster.
- The cure: lost with level 5, and won. Immune both times, also after a load. Garvan gives one back, once.
- A battle and the PC, by pictures.

### How to merge

Tried with `wip/moves` (85bdcfdb, which has STORY-0246 too): after the steps below `tsc` is clean and all 1502 tests pass. `wip/gym` was only
compared: it conflicts in the same three small files as `main`.

- **With STORY-0246, on `main`** (`save.ts`, `Monster.ts`, `evolution.ts`): take their side, then add our lines again: the field `plague`, its
  two lines in `save.ts`, `giveMissedCure`, and `evolved.plague`. Keeping both sides brings back `freshStatStages`, which is gone.
- **With STORY-0267 to 0270** (`machine.ts`): take their side. The sneeze goes below the block of `losesTurn`, above `if (isFree)`, with
  `!isFree` in place of `!gatesAction(attacker)`. `sneeze` sets `defender.plague` before `tell`, without `apply`. `plague` joins the values
  in `snapshot`. "held in a sneeze" is the last text of the attack's `tellPages`, if `result.damage`. Use their `isAimedAtFoe`.

## 2026-12-31: review passed

Rebased on `main` 33da34cb by the steps above. One fix: a sneeze now uses up charging, charged up and exhausted, as upstream's `apply_technique`.
Open for the user: a party of six ill monsters can take in no other until the cure. Details in QA.md.
