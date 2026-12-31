# STORY-0305 QA

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_greenwash_greenhouse`, `baseline/map/spyder_greenwash` and
`baseline/battle/spyder_greenwash_looten`. Real browser and real keys; the player was mostly put near the place first, and most foes were set to 1 HP.

| Fact | Result | Evidence |
| --- | --- | --- |
| greenhouse B1, hall B1 | pass | four pictures below. `music_town_theme` on both after a load, and in the hall again after Looten's battle |
| greenhouse B2, hall B2 | pass | see Walkability |
| greenhouse B3, hall B3 | pass | walked: the front door both ways, the stairs, the hole to (3,27), the hall to the greenhouse and out to (30,22). The other tiles by `qa/interactables.ts` or data |
| greenhouse B4, grass | pass | 39 monsters in 319 steps, 1 in 8 (upstream about 1 in 9). Day: Cateye, Cochini, Sclairus. Night: Bursa, Nut. Levels 15 to 25 by day, 20 to 25 by night |
| greenhouse B5, hall B6, eleven trainers | pass | each won: teams, levels, money and first and last words as in the tables. Broer's potion once, also after a save and a load. Gluck, Lewis and Hunt from one of their sights each |
| greenhouse B6 | pass | Hunt and Louis met on the way; at least 1 step of grass. The long way by Gluck and Lewis not walked |
| greenhouse B7, Norton | pass | `qa/interactables.ts`: 23 work, 0 fail |
| hall B4, one way | pass | (8,30) over (9,29) to (10,29), and on to the greenhouse |
| hall B5, the front door | pass | shut before the win and after two losses, open after it; the guard gone. Decided difference |
| hall B8, Looten B5, a loss | pass | twice for real: awake in Candy Town's clinic (6,7), no aardant, same money, the same after a load |
| Looten B1 to B4 | pass | words, money 1200, one aardant, one last sentence afterwards. HP and techniques not compared |
| Looten B6, no background | pass | environment set to "" and to undefined: the battle starts, no aardant without it. After a load it is "grass" |

**The aardant** was counted after a win, two losses, a draw, a talk with a fainted party, mashed Space, Escape, Down and Enter, 999 of every item, a level-up with a new technique to choose and an
evolution, each with a save and a load: one after a win, none otherwise. The menu does not open during the talk.

**Old saves** on seven tiles of the greenhouse and the hall: with the boat the player goes on there and can walk. Six of them without boat or win: Flower City. Four saves made in `main`'s Greenwash, half way,
before Looten, after Looten and on the shut door's tile, go on and get out with one aardant.

## The row of fights

Louis, Hunt, Lewie, Broer, Dippel, Dempsey, Heidenstam, Looten without healing, 200 rows each, in percent (strongest technique / any). "Looten alone" is at full health, "from the second floor" is healed
before Dippel. The party is that of the journal.

| Helpers | Level | All in one go | Looten alone | From the second floor |
| --- | --- | --- | --- | --- |
| 2 | 25 | 0 / 0 | 3 / 0 | 0 / 0 |
| 2 | 30 | 1 / 0 | 46 / 11 | 9 / 1 |
| 2 | 35 | 25 / 3 | 94 / 74 | 74 / 25 |
| 2 | 40 | 44 / 14 | 96 / 84 | 85 / 58 |
| 5 | 25 | 7 / 0 | 98 / 48 | 44 / 7 |
| 5 | 30 | 31 / 6 | 100 / 97 | 99 / 78 |
| 5 | 35 | 100 / 73 | 100 / 100 | 100 / 100 |
| 5 | 40 | 100 / 98 | 100 / 100 | 100 / 100 |

Played at level 40 with five helpers, in three parts with saves: won, two fainted. The player can turn round everywhere and heal in Candy Town, 50 to 113 steps from the points walked, and beaten
trainers stay beaten. So the row need not be done in one go. The difficulty is upstream's.

## Walkability

`qa/walkability.ts --live 6`: greenhouse no differences. Hall 3 differences, (5..7,31) down, the front door before the win, as decided; so the tool exits 1 there and that criterion stays open by design.
`qa/draw-order.ts`: no faults. `qa/interactables.ts`: greenhouse 23 work, hall 21 work, 0 fail; Looten from the door's tile (7,31) not checked.

## Side by side

![Looten](qa/looten-1.png)
![The aardant](qa/looten-after-6.png)
![The front door, shut](qa/front.png)
![The front door, open](qa/front-beaten.png)

The players stand on other tiles than upstream's; nothing else differs.

## Deliberate differences

The front door, no aardant after a loss, the tune, and the rule for old saves (STORY.md, JOURNAL.md).

## Not checked

- The long way by Gluck and Lewis on foot, and their second sights.
- Walkability with Looten beaten, by the tool. The door was walked.
- The HP and techniques of the trainers' monsters.
- The simulation counts no items and no evolution during the row.
