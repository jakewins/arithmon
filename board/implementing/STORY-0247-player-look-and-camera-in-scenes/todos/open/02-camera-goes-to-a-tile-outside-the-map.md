# Todo: camera_position accepts a tile outside the map

Fact B16 of `baseline/mechanic/flashback`. Map `spyder_paper_town`, 40x20, player at (14,8).

- Upstream refuses the tile with an error in the log. The camera stays with the player.
- Ours stops following and goes to the edge of the map. `camera_position 99,99` moves the scroll from (104,56) to (384,176), `-1,3` to (0,0) and `40,5` to (384,16). Nothing is logged.

The journal says that `camera_position` needed no change. No campaign scene names such a tile, so no player sees this today.

Shown by `ARITHMON_PORT=8092 npx tsx qa/local/scenes-review/bg.mts cam` (not in git): call the action through the registry and read `cameras.main.scrollX`, `scrollY` and `_follow`.
