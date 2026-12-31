# Journal

## 2026-12-30: built

The two events that start the fights came back from `left-out-events.yaml`, and the map was converted again. All 21 events are upstream's.
The rest is STORY-0277.

### Result for each baseline fact

`baseline/map/spyder_leather_gym`

| Fact   | Result                                                      |
| ------ | ----------------------------------------------------------- |
| B1     | Same: `qa/walkability.ts --live 24`, no differences.        |
| B2, B3 | Same, both ways, tile, facing and music.                    |
| B4     | Same words and places, everyone asked twice (Chadine once). |
| B5     | Same.                                                       |
| B6     | Not checked. No event is on them.                           |

`baseline/event/chad-versus-brad`

| Fact | Result                                                                                                      |
| ---- | ----------------------------------------------------------------------------------------------------------- |
| B1   | Same for Chad's words. Asked again and again.                                                               |
| B2   | Same monsters and music. The backdrop is the grass one, a known gap of `interior` (see `environments.ts`).  |
| B3   | Same, both ways round.                                                                                      |
| B4   | Same: space, enter, escape, x and an arrow pressed all through a fight of 61 s changed nothing.             |
| B5   | A full fight took 61 s in the game. Simulated: half are over after 109 s, the longest of 10,000 took 403 s. |
| B6   | Same.                                                                                                       |
| B7   | Same.                                                                                                       |
| B8   | Same.                                                                                                       |
| B9   | Same.                                                                                                       |
| B10  | "Chad 0 vs Brad 0", after three fights "Chad 1 vs Brad 2", in whole numbers by decision.                    |
| B11  | Same: the points stay, and each has one monster again.                                                      |
| B12  | Data only.                                                                                                  |

### Also checked

- A draw, forced with poison: no point, both healed, and the next fight gives one point, not two (also a test).
- Space held down over the end of a fight: no new fight starts.
- Saves on (1,9), (2,8), on Chad's tile (9,9) and on (7,12), which is outside the new room: the player can walk to the door. For all 195 tiles
  of the old room, and for the town around the old and the new gym door, the loader finds a tile with a way out.

### Known

- One fight was watched in full. For the others the monsters' health, and for most their techniques, were changed to make them short.
- A fight can take minutes, and nothing ends it early, by decision. `wip/moves` makes it about half as long.

## 2026-12-31: reviewed: PASS

- Two whole fights with nothing shortened, before the rebase on STORY-0268: Chad asked, keys pressed all the time, 104 s; Brad asked, 88 s.
  On the merged code Chad again with keys, 83 s. Nothing of the player changed.
- Brad's words are upstream's (`baseline/event/chad-versus-brad`, B1).
- Map B6: A was pressed against every wall and machine from all 135 tiles. Only the paper and the counter say something.
- `qa/walkability.ts --live 24`: no differences.
- Saves without points, taste, gender and bond, on five tiles of the gym and three around its door: the player can walk on. A save after a
  fight keeps the points, each fighter has one monster after the load, and the next fight gives one point.

For a child: the screen never says which monster is whose. "Chad wants to battle!" names the one at the top, and the names come again at the end. As upstream.
