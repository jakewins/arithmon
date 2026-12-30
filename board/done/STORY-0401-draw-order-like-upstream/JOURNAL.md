# Journal: STORY-0401

## 2026-12-30: built

### What upstream does

`baseline/mechanic/draw-order` has the facts, read from the list that pyscroll gives to pygame. The story's facts
from source hold: tile layers 4 and up cover characters, characters sort by x and then y, and a tile covers only
at the feet. New: `tall_sprites=2` counts screen pixels, so at the size players get it is less than one pixel.

### The rule

`src/game/world/drawOrder.ts` sorts characters, objects and covering tiles by their lowest edge. For equal feet
the one further right is in front, as upstream. The layers from the fourth up are cut into rows, one Phaser layer
for each row that has tiles, so that a row covers feet behind it but not a head in front of it.

`drawWalker` calls `sortByFeet` for each character on each frame. `createNpc` calls it when a late picture
arrives, because the height can change. Bubbles (40), tint (50) and full-screen pictures (60) have their depths in
the same file. Text stays at 100.

### Deliberate differences from upstream

We sort by the feet where upstream looks wrong. Pictures are in `qa/` here, and in the baseline.

- B4, B5 and B16: passing below or above someone. Upstream puts feet over a head for half of the way.
- B17 and B18: behind the right part of a wide object, upstream draws the player on top of it.
- B19: with someone behind a fence, upstream draws the fence over the head of the player in front of it.
- B20: a 16 pixel high object covers the hat of a player below it.

Kept, because upstream does it and sorting by the feet gives the same: the hat shows on the roof when the player
walks inside a roof in Paper Town (B11, `roof-inside`). Before, the roof hid the whole player.

### Evidence

- `qa/draw-order.ts` on the new code: 22 of 22 copied maps and the live part without faults, in 26 s.
- The same script on the old code (2484be8): 5,126 faults, on 20 of the 22 maps and in the live part. The two without
  faults, paper_rival_bedroom and cotton_tunnel, have no character and no tile on a covering layer.
- The live part uses arrow keys around Granny Piper after a map change and after a loaded save, an NPC on a
  scripted walk around her, and then bubbles, tint, picture and text on top of each other.
- Each look is done with the character first and last in the display list, so the order of creation cannot decide.
- Pictures at 22 spots of the baseline: `qa/daycare.png`, `qa/tree-roof-doorway.png`, `qa/fence-and-objects.png`. The
  rest differs only in flowers, which upstream animates, the Cotton Town monk, who walks around upstream, the
  frame of the walk, and the differences above.
- A 96x64 picture that arrives 1.5 s late sorts by its real height once it shows (throwaway script).
- 200 frames of Cotton Town: 36 objects, 0.5 ms a frame.

### Not checked

- `spyder_healing_center_nurse` is not in `npcs.json`, so she is a placeholder picture. The check covers her only as that.
- The Drokoro, the Flower City barrier and B7 on the 51 stand-in maps: their real maps come with STORY-0238.
- `play_map_animation` (grass) is a stub here. Upstream sorts it with the characters.

### Left as it is

- Rooms narrower than the screen are 16 pixels further left than upstream, which centres them. The pictures here are shifted for that.
- `pathfindNpcTo` of the QA harness passes the walker and the target in the wrong order, so no one walks.

## 2026-12-30: reviewed, passed

Rebased on `main` ec0298f. `QA.md` has the evidence. Notes for later stories:

- Flowers do animate in our game: Phaser plays the tile animations of the map file. It did before this story too. The
  note above that said they stand still is gone. The rows are layers of their own, each with its own timer.
- `sortByFeet` in `showNpc` can be removed without a fault from `qa/draw-order.ts`: `drawWalkers` sorts on the next
  frame. It stays, for the first frame of a late picture.
