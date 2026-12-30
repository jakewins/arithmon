# STORY-0236: journal

## 2026-12-30: built

### How some tiles already moved

Phaser 4 plays the frames of a tileset by itself, for each tile layer (`Tileset.getAnimatedTileId`). Each layer counts
its own time, but all are made on the same frame and get the same steps, so they stay in step. This includes the rows
that `createMapLayers` makes of the upper layers, so depth is right too. Flowers moved on each map whose file has the
frames. The story and the audit said that nothing plays them, which was wrong. We keep this one way, and add no player
of our own.

### Changed

- `public/assets/maps/spyder_paper_town.json` has the frames of the 7 animated tiles that it uses, from upstream's
  tilesets. This is the rule of STORY-0238's `convert.ts`: other tile data is not read by anything.
- `src/game/world/tileAnimation.ts`: a menu pauses the scene, and with it the tiles. Upstream's go on, so ours do too.
- `qa/side-by-side.ts` holds the tiles at their first frame, or at `--tile-time <ms>`. Scripts can call `freezeTiles`.
- `maps.test.ts`: a tile that is animated in one map must have its frames in each map that uses it.

### Evidence

Real browser, `qa/local/downstairs/tiles.ts`. It reads the pixels of a tile on each frame, as the baseline does.

| Fact | Result |
|---|---|
| B1 mart sign | same four pictures, 150 ms each. sign-1 to sign-4: 0 pixels differ in the whole screen |
| B2 flowers | same pictures, 250 ms each. flower-1 to flower-5: 0 pixels differ |
| B3 Route 1 | all nine move |
| B4 late changes | deliberate difference, see below |
| B5 in step | same: sign halves together, flowers together |
| B6 first change | same: one full time after the map opens, by the code: the time starts at 0 |
| B7 screens | dialog and menu: same, played. Lock: by the code, a lock does not pause the scene |
| B8 after a battle | same, after a battle won with real keys. After a door: a map always starts anew |
| B9 depth | same: player behind the sign on (16,10) and (16,11), the sign goes on |
| B10 under the roof | same: (20,9) shows no change |

With the maps of STORY-0238 (`git merge-tree` of this branch and wip/maps, in a scratch directory):

- The 16 maps have the same number of animated tiles as upstream's, 263 in all. 257 move on the screen. The other 6 are
  under a tile of a higher layer: (20,9) in Paper Town and 5 in Leather Town.
- Speed with the CPU slowed 4 times, time for one frame of the game in the middle case, with moving tiles and without:

  | Map | Moving | Still |
  |---|---|---|
  | water_end_of_desert, 50x40, 1488 animated tiles | 3.0 to 3.5 ms | 3.0 to 4.4 ms |
  | Cotton Town, 40x40, 28 | 4.4 to 4.5 ms | 4.1 to 4.5 ms |
  | City Park, 40x40, 62 | 3.3 to 6.2 ms | 3.5 to 6.2 ms |

  The machine was busy, so the spread is noise. A frame has 16.7 ms.

### Deliberate differences

- Upstream's changes come up to one frame late, and the delays add up (B4). Ours keep the times of the tileset.
- Nine tiles of Route 3 are not the first frame of their own list. Upstream shows them as drawn until the first change,
  250 ms after the map opens. Ours start with the first frame. From the files, not observed.

### Not checked

- Tiles behind the shop and the other full screens: the same code, not played.
- Speed on a real slow computer.
