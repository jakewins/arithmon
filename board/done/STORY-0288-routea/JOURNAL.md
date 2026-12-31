# STORY-0288: journal

## 2026-12-31: checked and built

STORY-0238 imported the map and its events, so the route was right already. What changed:

- **The route's music comes back after a battle**, by one extra event, `Route Music After a Battle`, as on Route 4. The tune is `music_the_wild_places`, which Routes 1, 2, 3 and 5 play.
- **The win over Billie counts at once.** Upstream notes it after Billie has walked away, so whoever left before that had to fight again. The coordinator's decisions do not name this. It is the same change as on Route 4: the lines are upstream's, one of them earlier.
- `qa/lost-battles-test.ts billieA` loses to Billie twice.

Both are in `scripts/campaign/left-out-events.yaml`. In the inventory they are the only two differences: `Billie`, "same lines, other order", and the extra event. The engine did not change.

### Result for each fact

Played in the game with key presses, unless it says otherwise. Walks and doors with a key that repeats, like a real keyboard.

| Baseline                | Fact     | Result                                                                                                                                                 |
| ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| map/spyder_routea       | B1       | same twelve people and three parcels, by day and at night                                                                                              |
|                         | B2       | no differences, with 24 live moves. Also none with each of the four variables set, and all four, against new exports from upstream, without live moves |
|                         | B3       | same, all doors both ways. The player can walk on after each                                                                                           |
|                         | B4       | same: two parts that do not touch, from the walkability check                                                                                          |
|                         | B5       | same, from the walkability check                                                                                                                       |
|                         | B6       | same. A walk from Flower City to the mansion by the shortest way met Koan, Joe, Billie and Rosy. Joe can be avoided                                    |
|                         | B7       | same, from three sides. She does not change the place to wake up                                                                                       |
|                         | B8       | same, both from four sides                                                                                                                             |
|                         | B9       | same, the Super Potion from three sides. Once, also after another map                                                                                  |
|                         | B10      | A on 256 tiles in four directions: nothing. 62 tiles left out: next to a character, in a line of sight, and doors                                      |
|                         | B11, B12 | a battle in each of the seven zones by day and at night. 40,000 rolls each give the same shares and levels, and the chance is 11 in the data           |
|                         | B13      | same backdrops. The town's tune goes on, as upstream. Differs on purpose after a battle, see below                                                     |
| spyder_routea_doris     | B1 to B3 | same, all eight, from every tile of sight                                                                                                              |
|                         | B4       | same, also after another map                                                                                                                           |
|                         | B5       | same: Rosy, Connie, Doris, Lotu, Joe                                                                                                                   |
|                         | B6       | same, all eight, two losses each                                                                                                                       |
| spyder_billie-routea    | B1, B2   | same, both tiles                                                                                                                                       |
|                         | B3       | same, with Budaye, Ignibus and Rockitten as Billie's choice                                                                                            |
|                         | B4       | same. Also after leaving the map while Billie speaks: no second battle                                                                                 |
|                         | B5       | same, two losses                                                                                                                                       |
| npc/spyder_routea_vince | B1 to B5 | same                                                                                                                                                   |

**Music.** After a won battle the route's tune plays, also after a wild one. After running away or a catch, the tune from before the battle plays again: that is the town's until the first win, then the route's. A loss ends at the place to wake up, with its tune.

### The doors

- **Flower City:** the player walked through both tiles both ways and nothing stopped them. Koan stands just inside Route A.
- **The mansion:** its three floors are imported, but not checked (STORY-0289). The front door leads into the hall with its nurse. Lucy (15, 15) and Gillette (22, 22) fight there, and both can be passed. The holes in the roof lead to the top floor, where the trainers have levels 22 to 26.
- **Nobody is trapped.** A script looked at every way in on all three floors, and at each trainer of the mansion standing where they stop: there is always a way out. It did the same on Route A, with 20,000 random mixes of moved trainers. Money stayed the same through every door.

### Old saves

17 saves were written by ad884c7a, which had the placeholder maps: 15 on Route A and 2 in the mansion. Loaded through the title screen, each puts the player on a tile that they can leave, except one: it wakes in front of Gillette in the mansion, whose battle starts at once.
A script did the same for all 500 tiles of Route A's placeholder. Nobody was stuck. The placeholder knew no `routea` variable, so all three parcels are still there.
A save can wake north of Koan or Billie. They are met on the way back.

### Wins in a simulation

1000 battles each. One of the five first monsters at the level shown, with a Cardiling and an Aardorn two levels lower. It always uses the strongest technique and solves problems until it can pay. No items.

| Trainer | Level 14 | Level 16 | Level 18 |
| ------- | -------- | -------- | -------- |
| Koan    | 100%     | 100%     | 100%     |
| Joe     | 94%      | 99%      | 100%     |
| Lexi    | 60%      | 61%      | 72%      |
| Lotu    | 100%     | 100%     | 100%     |
| Connie  | 77%      | 94%      | 99%      |
| Dagger  | 100%     | 100%     | 100%     |
| Doris   | 83%      | 97%      | 100%     |
| Vince   | 42%      | 63%      | 87%      |
| Billie  | 2%       | 9%       | 20%      |
| Rosy    | 92%      | 98%      | 100%     |

- **Billie is hard, and cannot be avoided.** With Lambert or Tweesher as the first monster it is 0% to 4%, even at level 18.
- **Lexi's battle can go on without end.** 14 to 20 in 100 battles were not over after 3000 turns, all of them with Lambert as the first monster (a second run of 500): Lambert's Blossom heals Lambert, and Vamporm heals itself. With techniques picked at random every battle ended, within 139 turns. Lexi guards only the Cureall.

### After Flower City and Route 4 landed

The work was played on 2ef1c7cb, then put on `main` 9ae0ca3e. Played again there: the walk from Flower City to the mansion, all doors both ways, the walkability check, and Billie with a save that has no `billie_choice` (Billie has four monsters).

### Not checked

- The mansion in play, beyond its doors to Route A.
- Speaking to Koan, Dagger and Lexi from beside.

## 2026-12-31: Review passed

The checks are in `QA.md`. **Changed in the review:** the question which technique to forget waits until a trainer who comes up has fought. An old save in front of Gillette showed the list on top of the battle.

The wins against Billie in the table above are too low for a team that has evolved, and Billie had monsters there that Billie never picks. `QA.md` has new numbers.
