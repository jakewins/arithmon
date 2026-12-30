/**
 * What covers what on the map. Characters, objects and the tiles that can cover them are sorted by
 * their lowest edge: the one further down the screen is in front.
 */

/** From back to front. Text boxes and menus are at 100 and up. */
const GROUND_DEPTH = 0;
const STANDING_DEPTH = 1;
/** An animation on a tile covers all who stand on the map. */
export const ANIMATION_DEPTH = 3;
export const BUBBLE_DEPTH = 40;
export const TINT_DEPTH = 50;
export const FADE_DEPTH = 55;
export const PICTURE_DEPTH = 60;

/** As upstream, by position and not by name (map/tuxemon.py, SPRITE_LAYER_INDEX). */
const GROUND_LAYERS = 3;

/** More pixels than any map has, to keep the depth of all that stands on a map below 2. */
const MAX_PIXELS = 10_000;

/** For equal feet, the one further right is in front, as upstream. */
function standingDepth(feetY: number, x: number): number {
  return STANDING_DEPTH + (feetY + x / MAX_PIXELS) / MAX_PIXELS;
}

/** Call this when the character has moved or has a new picture. */
export function sortByFeet(character: Phaser.GameObjects.Sprite): void {
  const { x, y, height, originY } = character;
  character.setDepth(standingDepth(y + height * (1 - originY), x));
}

/**
 * Create the tile layers. Each row of the upper layers covers characters whose feet are in that row
 * or above it, but not the head of someone who stands in front of it.
 */
export function createMapLayers(
  map: Phaser.Tilemaps.Tilemap,
  tilesets: Phaser.Tilemaps.Tileset[],
): void {
  // Each row that we create is added to `map.layers`.
  for (const [index, { data }] of [...map.layers].entries()) {
    if (index < GROUND_LAYERS) {
      map.createLayer(index, tilesets)!.setDepth(GROUND_DEPTH);
      continue;
    }
    for (const [y, tiles] of data.entries()) {
      const covers = tiles.filter((tile) => tile.index !== -1);
      if (covers.length === 0) continue;
      const top = y * map.tileHeight;
      const row = map.createBlankLayer(`${index}, row ${y}`, tilesets, 0, top, map.width, 1)!;
      for (const tile of covers) row.putTileAt(tile, tile.x, 0, false);
      // Half a pixel, so that it covers feet on its lower edge.
      row.setDepth(standingDepth(top + map.tileHeight + 0.5, 0));
    }
  }
}
