---
feature: Experience and money from battles, and gaining levels
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/combat/reward_system.py
  - tuxemon/monster/monster.py
  - tuxemon/states/level_up.py
  - mods/tuxemon/db/encounter/
setup:
  party: [[rockitten, 5]]
---

# Experience and money from battles, and gaining levels

## Summary

Experience is `loser's experience // loser's level * factor`, shared by the monsters that hurt the loser. The
factor is 3 in most wild tables and 5 for most trainers' monsters. A new monster has level³ experience, so
the first part is its level squared.

## Behavior

Evidence is the output of `capture.py` with the part in brackets.

- **B1** Wild: a level 3 Cataspike from Route 1's table (factor 3) gives 27: 27 // 3 * 3 [wild]. A level 4 Pairagrin
  gives 48 (`battle/wild-route1`).
- **B2** Trainer: a level 7 Cardiling with factor 5 gives 245, a level 5 Cataspike 125 [trainer]. Billie's level 5
  monster gives 125 (`battle/first_fight_billie`).
- **B3** Two monsters that both hurt the loser each get half, rounded down: 245 gives "Budaye gains
  122xp\nRockitten gains 122xp" in one text. The third monster, which only watched, gets none [share].
- **B4** A monster that hurt the loser but has fainted since gets nothing, and the other one gets all [share_fainted].
- **B5** Money is the loser's level times the money factor (10 for most), and each winner gets it: a level 7 loser
  pays 70 with one winner [share_fainted] and 140 with two [share].
- **B6** Money of all losers is added up and paid at the end: 70 + 50 + 50 gives "Red has won and received $ 170!"
  [trainer]. The number is padded to four places. Wild battles pay nothing [wild].
- **B7** Experience comes after "... fainted!" and before the trainer's next monster [trainer].
- **B8** A new technique is a second line of the same text: "Rockitten gains 1200xp\nRockitten learned technique
  Assault!" [levels].
- **B9** Levels are gained at once, several if there is enough: 125 + 1200 is 1325, level 10 [levels]. But the monster
  is left with 1000, the least for its new level: what is over is lost [levels]. In [trainer], 1728 + 245 +
  125 + 125 is 2223, and the monster has 2197.
- **B10** A summary opens for each monster that gained a level, right after the experience text and before the
  battle goes on: name, "Lv.5 → Lv.10", six stats as "HP: 60 → 85 (+25)", OK (levels.png).
- **B11** A new level gives no health: Rockitten had 40 of 60 and has 40 of 85 [levels].
- **B12** A caught monster keeps its table's factor and also multiplies what it gains itself: Cataspike "gains
  9xp" and gets 27. The factor is not in the save: after a load it is 1 [caught].
- **B13** A winner gets one training point in each stat where the loser's was higher [all parts, "training"]. More in
  `baseline/mechanic/training-points`.
- **B14** Catching gives no experience (`item/tuxeball` B4).
- **B15** From source, not observed: a monster at level 100 gains nothing; traded monsters gain 1.5 times as much,
  bred and gifted ones 1.2, rescued ones 1.3, purchased ones 0.9 (tuxemon/combat/reward_system.py).

## Ours by design

Math problems fill Dark Power and give no experience.

## Assets

None.

## Reproduce

`baseline/tools/run baseline/mechanic/experience/capture.py <part>`, with wild, caught, share, share_fainted,
trainer or levels.
