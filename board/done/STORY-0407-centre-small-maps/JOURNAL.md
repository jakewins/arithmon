# Journal

## 2026-12-30: built

- Upstream's rule is in `baseline/mechanic/small-map-camera`: in a direction in which the map is smaller than the
  screen it is in the middle and does not move, else the picture follows the player and stops at the edges.
- Ours: the camera's bounds are at least as large as the screen, with the map in the middle of them. This is one place
  in `OverworldScene.create()`. Everything drawn by map position moves along with it.
- `camera_position` took the size of the map from the camera's bounds. It now takes it from `ctx.collision`.
- Our screen is always 256x144 and is scaled by a whole number, so a large window shows no more tiles than upstream.
- Not built: the two maps without `edges: clamped`, `spyder_timber_walledgarden1` and `2` (B11). We don't have them yet.
- `qa/indoor-camera-follow.ts` now also checks that small maps are in the middle.

Checked against upstream with the camera and with the player on each tile of the 14 small maps that are real copies: no
difference. The 8 large ones have the same camera positions as before (every third tile, all tiles in the art shop).

## 2026-12-30: Review passed

`QA.md` has the evidence. Two checked-in QA scripts fail on `main` too and need an update.
