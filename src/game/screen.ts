// Native viewport (logical canvas) dimensions. Matches upstream Tuxemon's
// NATIVE_RESOLUTION (see upstream/tuxemon/platform/const/sizes.py:42),
// which sizes the game's internal coordinate system at 16:9 = 256 × 144 px
// (16 × 9 = 144 tiles of 16 px). Phaser's scale manager then upscales by
// the largest integer that fits the browser window — see src/game/main.ts.
//
// Every UI scene draws against this logical surface, so layout offsets in
// scenes can reference SCREEN_W / SCREEN_H directly and remain pixel-stable
// regardless of window size.
export const SCREEN_W = 256;
export const SCREEN_H = 144;

/** Room that the line with the credits needs at one side of the game, in CSS pixels. */
const CREDIT_COLUMN_W = 112;

export interface GamePlace {
  /** Always whole, so that pixel art lands on whole pixels. */
  zoom: number;
  creditLine: "below" | "beside";
}

/**
 * The largest game that leaves the line with the credits free. The line goes below the game, or
 * beside it where only the sides have room. With no room at all the game gets smaller.
 */
export function gamePlaceIn(windowW: number, windowH: number, creditLineH: number): GamePlace {
  const zoomIn = (w: number, h: number) =>
    Math.max(1, Math.floor(Math.min(w / SCREEN_W, h / SCREEN_H)));
  const zoom = zoomIn(windowW, windowH);
  const hasRoomBelow = windowH - zoom * SCREEN_H >= creditLineH;
  const hasRoomBeside = (windowW - zoom * SCREEN_W) / 2 >= CREDIT_COLUMN_W;
  if (!hasRoomBelow && hasRoomBeside) return { zoom, creditLine: "beside" };
  return { zoom: zoomIn(windowW, windowH - creditLineH), creditLine: "below" };
}
