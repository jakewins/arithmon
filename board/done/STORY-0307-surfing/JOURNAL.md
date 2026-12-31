# Journal: STORY-0307

## 2026-12-31: built

The eleven events of the water were in `spyder.yaml` already, but nothing behind them worked. New:

- **The water** is a state of the map (`isWaterOpen` in `world/collision.ts`), so steps, paths and the rescue on arrival all follow one rule. It is set from the saved variable
  `swimming` on each new map and after each frame. In the frame that the player comes ashore it is shut, so a held key can't lead back in.
- **`char_in`, `char_facing_tile ...,surfable`, `tile_property_updated` and `update_tile_properties`** do what they say.
- **Battles**: `battleEnvironment` shows the sea to a swimmer, by night the night's, also with trainers. The backgrounds themselves change as upstream's do.
- **Rolls**: where two events change the background on each frame, a step rolls 8 times instead of 16 (`shareOfFrames`). Before, a whole walk could roll always or never.
- **Saves**: with the board in the bag a save loads where it was made. The board only exists since the walls work, so such a save is never an old one. Without it all old rules hold
  (`CUT_OFF_MAPS`, Nimrod, the pier). Whoever is in the water without a board is put on the nearest land with a way out.
- **`qa/walkability.ts`** checks a baseline with `swimming: yes` with the board and open water. Upstream's exports are there for all sixteen maps, all verified by key presses.

### Played, against the baseline

| Fact | Result |
| ---- | ------ |
| B1 to B6 | As upstream, in Paper Town by day and at 23:00, and Leather Town. YES, NO, back, no board |
| B7 | A step takes the same time as on land. Running in the water not looked at |
| B8 | On purpose no question, at (10,27) in Leather Town |
| B9 | Table and levels are upstream's data. Battles seen: Nudiflot 22, 22, 24 by day, 26 by night |
| B10, B12 | One roll event for each step in the water, on a fixed clock: 374 steps on each of Paper Town, Dryad's Grove, Flower City and Leather Town, day and night. By the formula 3.9% a step by day (one in 25; upstream measured one in 30) and 11.3% by night (one in 8.8); half on the maps that change |
| B11 | The sea, also in the grove, where upstream shows the meadow at times. The player still swims after it |
| B13 | Flower City, Timber Town, Leather Town, Route D, the grove, the tunnel, Route 6: the player swims on. The doors in the story are shut |
| B14 | As upstream. Also on a tile with a shut door |
| B15 | Own look, `swimming:no`, the sea stays as background |
| B16 | As upstream, computed: the water tiles that a swimmer gets to are the same number on each map as in the baseline's table |
| B17 | Shut for now |

### Also tried

- **Walking without the board** against `main`, with the script of STORY-0414's review, frame by frame: 54 runs on 11 maps, 28,197 frames, all the same (12 of the runs after Timber Town landed).
- **Walkability with the board**, by the probe and by live keys: no difference on fifteen maps. Route C: five doors differ, because the player who comes to Route 1 or the grove
  from there is put on land that has a way out while Route C is shut. That ends with STORY-0308.
- **All six looks** change to the swimmer and back, and the music goes on.
- **Saves without the board** in the water of Leather Town, Flower City, Route 1, Paper Town, the grove and Route D, in the garden, and on the pier: all on land that has a way out.
  With it: the grove, Route D and the pier load on their tile. The gardens go to the town (changed in the review).
- **Billie on Route 6** meets a swimmer at (3,9), as upstream's tiles have it; the sea behind the battle, and she goes. Other trainers see nobody in the water: no zone covers any.

### Differs on purpose

- The tunnel's corner tiles (11,24) and (12,25) are land. Upstream takes them for water, so somebody on foot without a board would turn into a swimmer there.
- Characters who wander don't walk into open water. In a scene they may, as upstream.

## 2026-12-31: reviewed

PASS, see QA.md. The doors to the Walled Garden are held back until STORY-0314. Flower City and Route D are not joined by water: rocks close the canal, as upstream.
