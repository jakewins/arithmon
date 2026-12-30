---
feature: The ten trainers of Route 3, with Zoolander and the rookie
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route3.tmx
  - mods/tuxemon/db/npc/spyder_route3_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
  - tuxemon/event/actions/pathfind_to_char.py
setup:
  map: spyder_route3
  tile: [7, 38]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]] to win, [[rockitten, 5]] otherwise
  money: 500
---

# The ten trainers of Route 3

## Summary

Five of them must be fought (`baseline/map/spyder_route3`, B6). Zoolander has four monsters and gives the sledgehammer, Wanda gives
the fishing rod. The rookie leaves after losing.

"Output `twig win`" is what `capture.py twig win` prints, and so on.

## Behavior

- **B1** Places and words (outputs `win`; \*-standing.png):

  | Trainer   | Tile, facing | Before the battle                                                                                                                | After a win                                                                                                | Talked to again                                                                                                                           |
  | --------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
  | Novak     | (12,29) down | "My Elofly is a genius! I'm going to collect as many as I can."                                                                  | "Hmm, not smart enough ..."                                                                                | the same                                                                                                                                  |
  | Curie     | (29,31) down | "Look at my magnificent invention!"                                                                                              | "Why did you do that?"                                                                                     | the same                                                                                                                                  |
  | Twig      | (26,15) left | "Some of the stuff we're digging up belongs in a museum! / Wait, you don't work here."                                           | "Don't mention that museum stuff to the boss, okay?"                                                       | two pages: "I will train more and become as strong as our Boss.", "She worked so hard to become the leader, I wanna be like her someday." |
  | Wanda     | (32,17) down | "All I ever seem to catch is boring Nudiflot!"                                                                                   | "The fishing's good in Flower City - but who wants to walk that far? / Here, you can have my Fishing Rod." | the same, but no second rod                                                                                                               |
  | Weaver    | (16,9) right | "Hey, butt out of it! This mine site belongs to Shaft!"                                                                          | "Go on, get out!"                                                                                          | the same                                                                                                                                  |
  | Roxby     | (15,18) down | "Bring that pile driver over here and be quick! Hey ... you don't look like a miner."                                            | "Scram!"                                                                                                   | two pages: "I hope Boss is not mad - she gets angry so fast,", "But she is a nice person and has a heart like a diamond."                 |
  | Surat     | (8,17) left  | "They call it the "dark artery" - the fossilized blood and bone of ancient tuxemon beneath the soil. / And we get to dig it up!" | "I knew you wouldn't understand."                                                                          | "Scram! You're getting in our way."                                                                                                       |
  | Zoolander | (5,20) down  | "A boulder is causing problems for travelers? / It's "our fault"? / Who cares? We've got urgent work to do!"                     | "Ah, I dropped my sledgehammer!"                                                                           | nothing                                                                                                                                   |
  | Connor    | (20,3) down  | "My Weavifly is fighting fit now - there was a while there where it couldn't fly."                                               | "Oh well, this will be a learning experience for them."                                                    | the same                                                                                                                                  |
  | ???       | (1,2) down   | "Ah, the Enforcers weren't meant to let anyone out!"                                                                             | "I'll reveal nothing about our plot! In fact, forget I said anything about a plot!"                        | gone                                                                                                                                      |

  A slash is a line break in one page.

- **B2** Parties, in order, with the HP seen (\*-menu.png; techniques in the output):

  | Trainer   | Party                                                                      | Money | XP to one monster, for each |
  | --------- | -------------------------------------------------------------------------- | ----- | --------------------------- |
  | Novak     | elofly 13 (95)                                                             | $130  | 845                         |
  | Curie     | propellercat 13 (95)                                                       | $130  | 845                         |
  | Twig      | aardorn 11 (123), foofle 11 (111)                                          | $220  | 605                         |
  | Wanda     | six nudiflot 8 (74 to 90), male and female in turn                         | $480  | 320                         |
  | Weaver    | pythwire 12 (129), squabbit 12 (117)                                       | $240  | 720                         |
  | Roxby     | rockitten 13 (115), ignibus 13 (103)                                       | $260  | 845                         |
  | Surat     | rockat 12 (110), foofle 12 (117)                                           | $240  | 720                         |
  | Zoolander | eruptibus 14 (183), rockat 14 (108), forturtle 16 (93), grinflare 16 (167) | $600  | 980, 980, 1280, 1280        |
  | Connor    | weavifly 12 (148), five cataspike 8 (103 to 113)                           | $520  | 720, then 320 each          |
  | ???       | cardiling 16 (107)                                                         | $160  | 1280                        |

- **B3** A works from each open side, and the trainer turns to the player (outputs `side`): Novak, Curie, Connor and Wanda tried from
  left, right and above; Surat right, above, below; Zoolander left, right, below; Weaver and Twig above and below; Roxby left and above.
- **B4** Five see the player on a tile. The controls lock (red disc), the trainer comes and speaks (outputs `sight`):

  | Trainer | Tiles            | Comes to       |
  | ------- | ---------------- | -------------- |
  | Novak   | (12,30), (12,31) | stays; (12,30) |
  | Twig    | (24,15), (25,15) | (25,15); stays |
  | Wanda   | (32,18)          | stays          |
  | Weaver  | (17,9)           | stays          |
  | ???     | (1,3)            | stays          |

  Next to the player the text is there after 1 frame, from two tiles away after 17. The player is not turned. After a win the
  tiles do nothing. The other five do nothing when the player walks past.

- **B5** **Zoolander's hammer**: "Ah, I dropped my sledgehammer!", then "Sledgehammer" in a box in the middle of the screen
  (zoolander-after-1.png, zoolander-after-2.png), and one `sledgehammer` in the bag.
- **B6** **Wanda's rod**: her line, then "Fishing Rod" in the middle, and one `fishing_rod` in the bag.
- **B7** **The rookie** walks one tile left to (0,2) after his line, about two seconds later, and is gone. He does not come back after leaving
  the map. The way to Route 4 is open (`baseline/map/spyder_route3`, output `west`).
- **B8** After a loss the trainer says nothing and no money is lost. The player wakes at the last stored place (here
  spyder_cotton_cafe (1,10)). The trainer has the same words and party again. Seen for the five of B4, Zoolander and Curie.
- **B9** All but the rookie are still there after another map, and stay beaten. Zoolander goes with `baseline/event/shaft-plan`.

## Looks like a fault upstream

- **Losing gives the prize too.** After a loss against Zoolander the hammer is in the bag, after a loss against Wanda the rod
  (outputs `zoolander loss`, `wanda loss`). The events go on after the battle without asking who won. The fight can be had again, and each one gives
  another: two losses gave two hammers, and two rods ("after a second loss").
- **Weaver and Twig don't look at the player** when they are next to them and see them: they turn down (weaver-sight-17.png,
  twig-sight-25.png). The same fault as Bobette's in `baseline/battle/spyder_citypark_frances`.

## Notes

- **How hard Zoolander is**: `odds.py` fights him 40 times each with four monsters at full health, always with the strongest ready move by upstream's formula. No item, no change of monster except
  after a faint, no evolved monsters. The computer drops the weakest move when a new one is learned.

  | All four at level | Budaye, Axolightl, Cardiling, Elofly | Dollfin, Shybulb, Cardiling, Elofly |
  | ----------------- | ------------------------------------ | ----------------------------------- |
  | 12                | 9 of 40                              | 13 of 40                            |
  | 15                | 12 of 40                             | 36 of 40                            |
  | 18                | 32 of 40                             | 39 of 40                            |

  His last monster, Grinflare 16 (earth and fire), was the only one left in 57 of the 99 lost fights. Water in front helps a lot, wood in front hardly at all. Who changes monsters and uses potions does better than this.

- The inventory gives the rookie, Weaver, Novak, Wanda and Twig twice their party, because it adds up two events, by A and by sight.
  Each battle has the party of B2.

## Decided

- Our game gives the sledgehammer and the rod after the first fight, also after a loss, but only once (STORY-0280).

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_route3_zoolander/capture.py"
for n in zoolander qqq weaver novak curie connor wanda twig surat roxby; do $R $n win; done
for n in zoolander qqq weaver novak curie wanda; do $R $n loss; done
for n in zoolander weaver novak curie connor wanda twig surat roxby; do for i in 0 1 2; do $R $n side $i; done; done  # some have two sides
$R weaver sight 17 10 u; $R weaver sight 17 8 d; $R novak sight 11 30 r; $R novak sight 11 31 r; $R wanda sight 32 19 u
$R twig sight 24 14 d; $R twig sight 25 14 d; $R qqq sight 2 3 l; $R qqq sight 0 3 r
O="baseline/tools/run baseline/battle/spyder_route3_zoolander/odds.py"  # level, fights, seed, seconds at most, team
for l in 12 15 18; do $O $l 40 1 165 budaye,axolightl,cardiling,elofly; $O $l 40 1 165 dollfin,shybulb,cardiling,elofly; done
```
