# STORY-0256: journal

## 2026-12-30: built

Brideswood was right already: its 7 events and all tiles match, so only checks were done there. All baselines were there.

- Route 1 comes from the importer now. No event differs. The doors to Paper Town landed on y=0 already, on `main`.
- Bjorn's fight, with a party and lines that somebody made up, is gone: the events, his entry in `npcParties.ts` and his
  case in `qa/lost-battles-test.ts`.
- `play_map_animation` is no stub any more. It also moves the grass on the other nine maps that use it.

### The leaves are our own drawing

Upstream's `animations/tileset/grass.png` has no artist and no licence in ATTRIBUTIONS.md, so it is not copied. Ours are
small light green leaves, drawn in code, on both sides of the feet, further out in the second picture. Place, time and
order are upstream's. They are smaller than upstream's.

### Old saves

Made by changing a new save, and loaded through the title screen. Loading wrote nothing, and the player could walk.

| Save                                                                                                                                                            | Result                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| on (13,11), Bjorn beaten or lost to                                                                                                                             | the player stays there, Bjorn wanders, no fight                                                     |
| on (13,12), Bjorn's old tile, or (13,13)                                                                                                                        | stays                                                                                               |
| on the ledge (13,10)                                                                                                                                            | stays, and gets down                                                                                |
| on the door tiles to Paper Town (14,19) and Cotton Town (21,0)                                                                                                  | the first goes on through the door when facing down, the second stays                               |
| on tiles that are shut now: the trees at the north edge (13,0), the grass in the west (5,14), (6,13), the sea (0,6), the east (35,15), (39,4), the sign (24,17) | moved to the nearest tile of the middle: (13,1), (10,14), (10,13), (10,6), (27,15), (27,4), (24,16) |
| in Brideswood (0,4), (36,0), (20,20)                                                                                                                            | moved to Paper Town (33,6), as before this story (`CUT_OFF_MAPS`)                                   |

### Result for each fact

| Baseline                | Same                                                 | Differs on purpose | Not checked                                                                                 |
| ----------------------- | ---------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------- |
| map/spyder_route1       | B2, B5, B10, B11, B14, and B8 at (13,9). `--live 24` |                    | B1, B12, B13 in the picture or sound; B6 and B7, a swimmer in the west                      |
| map/spyder_brideswood   | B2, B3. `--live 24`                                  |                    | B1, B4 to B7 while playing. The events and tiles match by data                              |
| npc/spyder_route1_bjorn | B1 to B9, B11 to B13. For B3, only that he wanders   |                    | B10; B14 on other ledges                                                                    |
| mechanic/grass          | B1, B3 to B6                                         | our own leaves     | B2 to the frame; B7, B9 and B10 by code only; B8: four spots tried, the zones match by data |

- Doors with a held key: both to Paper Town, all seven to Cotton Town and two back, both ways to Brideswood, Brideswood to
  Paper Town and Route 2, and one back. The two to the sea are on water. No step on foot leads there.
- A new game was played to Cotton Town with keys only (`qa/local/play.ts`): the long intro, the shop, Dante, a Lambert from
  the bin, Billie, Route 1. In an earlier run a Lambert at level 6 lost on Route 1 and woke in the bedroom each time.

### For other stories

- STORY-0246: nothing on these two maps asks for bond or gender.
- STORY-0308: "Environment Day" here and the swim event undo each other in the west, as upstream (B7).

## 2026-12-30: review passed

- Bjorn: December's version really fought him, won and lost. Both saves load, he only talks, and no fight comes. Two pages
  in upstream's words. When he stands below a ledge, turning away frees the player.
- Ledges: down over each open tile of the three, and up only by the gaps that upstream has.
- Doors: all seven to Cotton Town and back, Brideswood both ways, Paper Town and Route 2 from Brideswood.
- Leaves: 30 to 32 steps in 9 seconds on Route 1, Route 2 and in the park, as many as off the grass. 17 ms a frame at the
  median, at most 23 ms for 99 of 100 on Route 2 and in the park, 31 on Route 1. Nothing is left after a walk, a battle or a change of map. The player
  is in front of them.
- `qa/lost-battles-test.ts` passes in all six fights. Sign, backdrop by day and at night, and music are right.

### Is Route 1 as hard as upstream?

Species, levels and chance are upstream's. A fresh Lambert against each species at levels 2 to 4, with the best move:

| | Won | Health lost |
|---|---|---|
| Upstream, level 6 | 34 of 36 | 40% |
| Ours, level 6 | 81% of 1800 | 55% |
| Ours, level 6, Frighten as upstream, roughly | 94% of 1800 | 40% |

The cause is Cataspike's Frighten (STORY-0267). Upstream it gives `sniping`: half melee, double ranged. Ours lowers dodge, more each
time, so Bullet hits harder. Individual values (STORY-0409) make no real difference. With Lambert ours loses more than
upstream, and that is since 20 May, not since this story.

Not checked by anyone: Route 1 B1 in the picture, B6 and B7 (a swimmer), grass B2 to the frame, B7, B9 and B10.
