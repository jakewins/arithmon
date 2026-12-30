# STORY-0267 journal

## 2026-12-30: techniques from upstream

`npx tsx scripts/campaign/generate-monsters.ts` writes all 235 techniques. Two baselines are new: `mechanic/damage-ranges`
and `battle/technique-order`.

### The Dark Power rule

**A point for each started point of power, at least one, and a point for each turn of recharge after the first. No more than 5.**
`darkPowerCost` in `src/game/data/techniques.ts`. Full Dark Power is 5, so after a sum the player can always pay for any technique.
The other side pays nothing and waits as upstream.

Techniques that a starter knows at level 5 to 10 come first, then those of the other monsters from Route 1 to City Park.
"Power" and "Accuracy" are today and new.

| Technique | Known by | Power today | New | Accuracy today | New | Cost today | New | What it does now |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Assault | rockitten | 1.7 | 1.7 | 90 | 90 | 3 | 3 | damage |
| Blossom | lambert | 1.25 | 1.25 | 85 | 85 | 2 | 3 (+1) | damage+healShare |
| Boulder | rockitten | - | - | 100 | 100 | 2 | 2 | nothing yet |
| Bullet | nut | 1.25 | 1.25 | 85 | 85 | 2 | 2 | damage |
| Clamp On | nut | - | - | 100 | 100 | 2 | 3 (+1) | nothing yet |
| Fire Ball | agnite | 1.2 | 1.2 | 90 | 90 | 2 | 2 | damage |
| Fire Claw | agnite | 1.75 | 1.75 | 75 | 75 | 3 | 3 | status+damage |
| Flow | tweesher | 1.5 | 1.5 | 60 | 60 | 2 | 2 | splash |
| Fume | agnite | - | - | 100 | 100 | 2 | 1 (-1) | nothing yet |
| Gnaw | agnite | 1 | 1 | 100 | 100 | 1 | 1 | damage |
| Ice Claw | tweesher | 1.25 | 1.25 | 80 | 80 | 2 | 2 | damage |
| Muddle | nut | 1 | 1 | 100 | 100 | 1 | 1 | damage |
| Mudslide | rockitten | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Orbs | tweesher | 2 | 2 | 100 | 100 | 3 | 4 (+1) | damage |
| Peck | tweesher | 1.1 | 1.25 | 95 | 100 | 1 | 2 (+1) | damage |
| Poison Courtship | lambert | - | - | 100 | 100 | 2 | 1 (-1) | status |
| Ram | rockitten | 1.5 | 1.5 | 85 | 85 | 2 | 2 | damage |
| Shuriken | nut | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Splinter | lambert | 1.25 | 1.25 | 80 | 80 | 2 | 2 | damage |
| Static Field | nut | - | - | 100 | 100 | 3 | 3 | nothing yet |
| Sting | lambert | 1.25 | 1.25 | 80 | 80 | 2 | 2 | status+damage |
| Amnesia | eyenemy | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Ants | shybulb | 1.5 | - | 100 | 100 | 3 | 4 (+1) | nothing yet |
| Arcane Eye | cardiling, cardiwing | - | - | 100 | 100 | 3 | 1 (-2) | nothing yet |
| Assault | aardorn, pairagrin | 1.7 | 1.7 | 90 | 90 | 3 | 3 | damage |
| Blossom | spighter | 1.25 | 1.25 | 85 | 85 | 2 | 3 (+1) | damage+healShare |
| Boulder | grintot, ignibus | - | - | 100 | 100 | 2 | 2 | nothing yet |
| Breathe Fire | cardiling, cardiwing | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Bullet | eyenemy, cataspike, puparmor | 1.25 | 1.25 | 85 | 85 | 2 | 2 | damage |
| Buzz | cataspike, puparmor | 1.2 | 1.2 | 100 | 100 | 2 | 2 | damage |
| Clamp On | budaye | - | - | 100 | 100 | 2 | 3 (+1) | nothing yet |
| Electroplate | grintot | 1.5 | - | 100 | 100 | 3 | 4 (+1) | nothing yet |
| Evasion | aardorn | - | - | 100 | 100 | 2 | 2 | nothing yet |
| Eyebite | memnomnom | - | - | 100 | 100 | 2 | 3 (+1) | nothing yet |
| Feint | memnomnom | 1 | 1 | 100 | 100 | 2 | 1 (-1) | damage |
| Fire Ball | ignibus | 1.2 | 1.2 | 90 | 90 | 2 | 2 | damage |
| Fire Claw | ignibus | 1.75 | 1.75 | 75 | 75 | 3 | 3 | status+damage |
| Fledgling | squabbit | 1.7 | 1.7 | 75 | 75 | 3 | 2 (-1) | damage |
| Flood | dollfin | 1.5 | 1.5 | 60 | 60 | 2 | 2 | splash |
| Fluff Up | spighter, capiti | - | - | 100 | 100 | 3 | 3 | nothing yet |
| Frighten | cataspike, puparmor | - | - | 100 | 100 | 2 | 2 | nothing yet |
| Frostbite | axolightl | 3 | 3 | 80 | 80 | 5 | 5 | status+splash |
| Geyser | dollfin | 1.5 | - | 100 | 100 | 3 | 4 (+1) | nothing yet |
| Gnaw | aardorn | 1 | 1 | 100 | 100 | 1 | 1 | damage |
| Goad | dollfin | 1.75 | 1.75 | 80 | 80 | 3 | 3 | damage |
| Grinding | dollfin | 2.2 | 2.2 | 75 | 75 | 4 | 4 | damage |
| Hibernate | cataspike, puparmor | - | - | 100 | 100 | 5 | 3 (-2) | status+healShare |
| Lick Lash | aardorn | 1.5 | 1.5 | 80 | 80 | 2 | 4 (+2) | damage |
| Mending | budaye | - | - | 100 | 100 | 3 | 1 (-2) | heal |
| Midnight Mantle | axolightl | 1.25 | 1.25 | 60 | 60 | 2 | 2 | damage |
| Negation | pairagrin | - | - | 100 | 100 | 2 | 2 | nothing yet |
| One-Two | ignibus | 3 | 3 | 100 | 100 | 5 | 4 (-1) | damage |
| Overgrowth | capiti | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Peck | pairagrin | 1.1 | 1.25 | 95 | 100 | 1 | 2 (+1) | damage |
| Perfect Cut | cataspike, puparmor | 2 | 2 | 80 | 80 | 3 | 3 | damage |
| Pollen Blast | tourbidi | 1.5 | 1.5 | 80 | 80 | 2 | 3 (+1) | damage |
| Pseudopod | shybulb | 1.25 | 1.25 | 100 | 100 | 2 | 2 | damage |
| Punch | capiti | 1.5 | 1.5 | 90 | 90 | 2 | 2 | damage |
| Quicksand | squabbit | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Sand Spray | grintot | 1.25 | 1.25 | 80 | 80 | 2 | 2 | damage |
| Shadow Boxing | squabbit | 1.25 | 1.25 | 100 | 100 | 2 | 2 | damage |
| Shuriken | memnomnom | 2.25 | 2.25 | 80 | 80 | 4 | 4 | damage |
| Sleep Bomb | eyenemy | 2.25 | 2.25 | 75 | 75 | 4 | 4 | status+damage |
| Sleeping Powder | tourbidi | - | - | 100 | 100 | 3 | 3 | status |
| Slice | memnomnom | 1.2 | 1.2 | 90 | 90 | 1 | 2 (+1) | damage |
| Solar Synthesis | shybulb, tourbidi | - | - | 100 | 100 | 3 | 2 (-1) | nothing yet |
| Spit Poison | eyenemy, axolightl | 1.25 | 1.25 | 80 | 80 | 2 | 2 | status+damage |
| Splinter | spighter | 1.25 | 1.25 | 80 | 80 | 2 | 2 | damage |
| Starfall | axolightl | 1.25 | 1.25 | 80 | 80 | 2 | 3 (+1) | damage |
| Stick | budaye | 1.4 | 1.4 | 95 | 95 | 2 | 2 | damage |
| Sting | spighter, capiti | 1.25 | 1.25 | 80 | 80 | 2 | 2 | status+damage |
| Stonehenge | grintot | 2.6 | 2.6 | 80 | 80 | 4 | 4 | splash |
| Tail Lash | budaye | 1.2 | 1.2 | 100 | 100 | 1 | 2 (+1) | damage |
| Take Cover | shybulb | - | - | 100 | 100 | 2 | 1 (-1) | nothing yet |
| Thunderball | squabbit | 2.25 | 2.25 | 100 | 100 | 4 | 4 | damage |
| Tinder | cardiling, cardiwing | - | - | 100 | 100 | 2 | 1 (-1) | status |
| Walls | tourbidi | 1 | 1 | 80 | 80 | 2 | 2 | damage |
| Whirlwind | pairagrin | 1.25 | 1.25 | 100 | 100 | 2 | 2 | damage |
| Wing Tip | cardiling, cardiwing | 1.25 | 1.25 | 80 | 80 | 2 | 2 | damage |

### Effects

- What we had stays, with upstream's numbers: damage, healing, and poison, burn and sleep (upstream's `noddingoff`).
- `splash`, damage that is halved on a miss, is new and belongs to STORY-0270. Without it Tweesher's Flow would do nothing.
- All else is in `unbuilt`, does nothing, and no text speaks of it. `techniques.test.ts` lists it: 27 statuses, 14 other effects and three
  conditions, and the 14 techniques that have power but do no damage yet. Their power is not shown in battle nor on the page.
- The stat stages were our own, and no technique of upstream uses them, so they are gone.
- Sleeping Powder puts the foe to sleep. Upstream's puts its user to sleep when the player uses it; see the baseline.
- Dreamwalk works on a foe that is awake, until STORY-0269.

### Pictures

Upstream's credits do not name a source for the icons of ranges and speeds. `src/game/ui/techniqueIcons.ts` draws our own, also in
place of the two that we had. The speed is next to the accuracy, because our costs stand where upstream has it.

### Old names

`OLD_TECHNIQUES` in `techniques.ts` has the 20 names with a reason for each. A save made with the version before this story, with
all 20 on six monsters: all came with a move, loading wrote nothing, and the older game can read the new save.

### Difficulty

Wins in 100 at level 6/7/8/9, by simulation: 1000 battles for each level, the five starters in equal parts. "With two" adds
Cardiling and Aardorn, two levels lower. "Strong" always uses the technique with most power, "random" any that can be paid.
No battle got stuck.

| Fight | Party | Moves | Wins today -> new | Sums per fight |
| --- | --- | --- | --- | --- |
| Billie, Route 2 | alone | strong | 30/39/45/58 -> 28/32/40/48 | 4.7 -> 4.3 |
| Billie, Route 2 | alone | random | 17/20/25/37 -> 8/9/15/23 | 3 -> 2.6 |
| Billie, Route 2 | with two | strong | 53/71/85/98 -> 45/57/82/95 | 6.4 -> 5.6 |
| Billie, Route 2 | with two | random | 30/45/64/90 -> 13/24/42/75 | 6.3 -> 4.1 |
| Roddick | alone | strong | 47/53/62/72 -> 37/44/52/65 | 2.6 -> 2.5 |
| Roddick | alone | random | 11/16/24/38 -> 12/15/26/35 | 1.8 -> 1.7 |
| Roddick | with two | strong | 62/84/95/100 -> 53/76/93/98 | 3.3 -> 3.4 |
| Roddick | with two | random | 20/32/61/97 -> 14/28/41/90 | 3.9 -> 3 |
| Marion | alone | strong | 40/43/58/65 -> 33/45/56/65 | 4.1 -> 4 |
| Marion | alone | random | 25/32/36/43 -> 9/16/23/33 | 4.6 -> 2.7 |
| Marion | with two | strong | 67/73/92/100 -> 67/78/98/100 | 4.8 -> 4.7 |
| Marion | with two | random | 37/54/78/99 -> 23/33/59/91 | 6.6 -> 4.1 |
| Graf | alone | strong | 30/40/51/59 -> 30/42/60/64 | 6 -> 5.6 |
| Graf | alone | random | 1/3/5/8 -> 3/4/8/13 | 3.1 -> 3.1 |
| Graf | with two | strong | 38/51/69/87 -> 49/67/89/96 | 8 -> 7.6 |
| Graf | with two | random | 5/10/23/65 -> 4/13/29/65 | 8.7 -> 6.4 |
| Bobette | alone | strong | 31/39/45/59 -> 28/40/44/59 | 2.2 -> 2 |
| Bobette | alone | random | 23/24/29/38 -> 10/16/23/29 | 2.9 -> 1.3 |
| Bobette | with two | strong | 61/75/83/95 -> 50/69/84/96 | 2.8 -> 2.8 |
| Bobette | with two | random | 35/47/61/93 -> 23/35/44/84 | 4.3 -> 2.3 |
| Wild, City Park | alone | strong | 43/48/58/61 -> 39/49/54/63 | 2.3 -> 2.3 |
| Wild, City Park | alone | random | 28/31/38/48 -> 21/27/34/43 | 1.8 -> 1.5 |
| Wild, City Park | with two | strong | 69/79/83/90 -> 63/74/82/91 | 2.9 -> 2.9 |
| Wild, City Park | with two | random | 46/54/63/80 -> 37/47/56/73 | 3.2 -> 2.6 |

Two changes work together, and were not measured apart: the stats by range, and the effects that do nothing until STORY-0268
to 0270, for the foes too. The second goes away with those stories, so the numbers will change again.

### Not checked

- The effects that do nothing, in the browser one by one. Boulder was: "Rockitten used Boulder!", and the turn goes on.
- Trainers after City Park.

## 2026-12-30: review, passed

By an agent that did not build it, with its own reading of upstream's records and code.

- Records: all 236 techniques compared field by field with `db/technique` and `base.po`. Nine differ in spelling only.
- Damage, order and effects: an own model of one turn, 235 techniques on both sides with four dice, with and without poison:
  3760 cases, none different. A model broken on purpose gave 1610. Dreamwalk was watched apart from it, by its texts and health.
- Saves: all 20 old names on a party and in the kennel, written by the version of `main`, load here, and that version loads our new save.
  Loading writes nothing.
- The page of the techniques, all of them: no text is cut off or lies on another.
- Changed: an old Tackle becomes Gnaw, not Ram. Aardorn knew it together with Horn Attack, and lost one of its three techniques.

### Difficulty with all four stories

Own simulation, wins in 100 at level 7/9, 2000 battles each, today -> new. It replaces the table above, which was made before the
statuses. The starters are Rockitten, Lambert, Nut, Tweesher and Agnite in equal parts.

| Fight | Party | Strong | Random |
| --- | --- | --- | --- |
| Billie, Route 2 | alone | 35/47 -> 31/44 | 16/31 -> 13/24 |
| Billie, Route 2 | with two | 63/93 -> 51/89 | 37/89 -> 26/71 |
| Marion | alone | 36/61 -> 34/47 | 30/42 -> 11/26 |
| Marion | with two | 70/100 -> 49/97 | 51/98 -> 21/74 |
| Bobette | alone | 34/58 -> 30/42 | 24/39 -> 12/26 |
| Bobette | with two | 72/93 -> 49/88 | 48/94 -> 24/68 |

The starter counts for more than the level. Billie at level 7, alone, strong: Nut 99, Rockitten 47, Agnite 8, Lambert and Tweesher 0.
