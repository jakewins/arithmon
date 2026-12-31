# STORY-0255: journal

## 2026-12-31: played against the baselines

Nothing in the game differs from upstream on these five maps, so no game code, map or event changed. All was played with real keys.

- **The 6 tiles that upstream blocks**: closed since STORY-0400. `qa/walkability.ts --live 24` gives no differences on all five maps.
- **`qa/walkability.ts`**: it reported the door (3,3) downstairs as wrong. That door needs a player who faces right. The check came from the
  right with the key held, walked over the door and through the next one, to the office. If a push leads through another door of the map, the
  check now tries the other sides.
- **Doors**: all 15 passages, each with the tile, the facing and the music of the baseline, the daycare's also with `seentimber:yes`.
- **A on every tile**, in four directions: only the things in the baselines answer. Princeton and Granny Piper turn and stay turned.
- **Package**: cancel sets nothing and it asks again. NO sets `no`, and then there is only the text. YES plays the scene, path by path as in
  `baseline/mechanic/flashback` B2 to B10, and ends at (7,9), facing right.
- **TV**: asks after cancel, NO and YES. The scene ends at (6,8), facing left. After the package it has no tint and the player is seen (B19).
- **Pages**: 17 for the package and 9 for the TV, each at the top or bottom as upstream.
- **Mashed**: eight different keys in turn, among them Escape and the arrows, through both scenes: no menu opens, the player is hidden to the end
  and free after it. An arrow held over the end of the package scene walks on from (7,9).
- **Saves**: before and after the package. Older versions saved at each door, so a save can be in the middle of a scene: in the daycare at (0,3), and
  with `billie_grandma:yes` or `billie_tv:yes`, seen or invisible. Each plays the scene from its start and frees the player.
- **Old tiles**: from each tile of the oldest maps (3df288ff) and of the maps of May 21 (b993d7f1), `rescueTile` leads to a tile with a way out.
- **Radio**: the five texts by hour, the steps, "The signal fades into static...", and the way out, as B6 to B12.
- **Daycare**: Granny Piper's texts for one, two and three monsters. The party is the same after each. Her screen is STORY-0299.
- **Drawing order**: `qa/draw-order.ts` has no faults on the five maps, with Granny, Princeton and Billie.

### As upstream, and strange

- At night (20 to 3) the TV scene has no tint. `Night Day Cycle Inside` starts in the same frame as the scene, before `flashback` is `on`.
  Played in upstream at 22: no tint either. The package scene has its tint at night, in both games.
- After NO or cancel at the TV, it does not get dark outside until a flashback ends (`billie-tv-flashback` B7).

### Events that a player cannot start

- `Return Monster No` in the daycare: nothing sets `return_monster:no`. With the variable set by hand it becomes `null`.

## 2026-12-31: review, passed

- All facts are in `QA.md`. The game is right on all five maps.
- **Corrected: `qa/walkability.ts`** did not see two swapped doors, on this story's own map. The other doors of a map no longer count.
- **Granny after Timber Town**: "Would you like to put a tuxemon into my Daycare Center?", and then nothing opens. The party, the money and the
  bag are the same after four times, and the player can walk and leave. So nobody is stuck, but nothing says so, and a child may think
  that a monster is gone or that a key is broken. STORY-0299 ends this. If it takes long, one page in the meantime would help.
